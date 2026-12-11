import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { accountView, newAccount, value } from './accounts.js';
import { fail } from './store.js';

const visible = (user, v, s) =>
  user.role === 'admin' || v.patient === user._id || s.doctor === user._id;
const active = (s) => s.visits.some((v) => v.status !== 'Cancelled');
function present(v, s, admin) {
  const { notes, prescription, reports, ...rest } = v;
  return {
    ...rest,
    slot: s._id,
    doctor: s.doctor,
    when: s.when,
    ...(admin
      ? {}
      : {
          notes,
          prescription,
          reports: reports.map(({ id, name }) => ({ id, name })),
        }),
  };
}
export function createApp({ store, secret, files, demo = false, origin }) {
  const app = express();
  app.disable('x-powered-by');
  if (origin) app.use(cors({ origin }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use(express.json({ limit: '3mb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, demo }));
  const loginLimit = rateLimit({
    windowMs: 60000,
    limit: 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Try again in a minute.' },
  });
  app.post('/api/register', loginLimit, async (req, res) => {
    await newAccount(store, req.body, 'patient');
    res.status(201).json({ ok: true });
  });
  app.post('/api/login', loginLimit, async (req, res) => {
    const u = await store.get('user:' + value(req.body.email).toLowerCase());
    if (!u || !(await bcrypt.compare(value(req.body.password, 72), u.hash)))
      throw fail(401, 'Check your email and password.');
    res.json({
      token: jwt.sign({ sub: u._id }, secret, {
        expiresIn: '8h',
        algorithm: 'HS256',
      }),
      user: accountView(u),
    });
  });
  app.use('/api', async (req, _res, next) => {
    let claims;
    try {
      claims = jwt.verify(
        (req.headers.authorization || '').replace(/^Bearer /, ''),
        secret,
        { algorithms: ['HS256'] },
      );
    } catch {
      throw fail(401, 'Please sign in again.');
    }
    req.user = await store.get(claims.sub);
    if (!req.user) throw fail(401, 'Please sign in again.');
    next();
  });
  const requireRole = (req, role) => {
    if (req.user.role !== role)
      throw fail(403, 'Your account cannot perform this action.');
  };
  app.get('/api/workspace', async (req, res) => {
    const [users, slots] = await Promise.all([
      store.all('user'),
      store.all('slot'),
    ]);
    const visits = slots
      .flatMap((s) =>
        s.visits
          .filter((v) => visible(req.user, v, s))
          .map((v) => present(v, s, req.user.role === 'admin')),
      )
      .sort((a, b) => a.when.localeCompare(b.when));
    const doctors = users
      .filter((u) => u.role === 'doctor')
      .map((u) => {
        const ratings = slots
          .filter((s) => s.doctor === u._id)
          .flatMap((s) =>
            s.visits.map((v) => v.feedback?.rating).filter(Boolean),
          );
        return {
          ...accountView(u),
          rating: ratings.length
            ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
            : null,
        };
      });
    const available = slots
      .filter(
        (s) =>
          new Date(s.when) > new Date() &&
          !active(s) &&
          (s.open || s.doctor === req.user._id),
      )
      .map((s) => ({ id: s._id, doctor: s.doctor, when: s.when, open: s.open }))
      .sort((a, b) => a.when.localeCompare(b.when));
    res.json({
      user: accountView(req.user),
      doctors,
      slots: available,
      visits,
    });
  });
  app.post('/api/doctors', async (req, res) => {
    requireRole(req, 'admin');
    res
      .status(201)
      .json(accountView(await newAccount(store, req.body, 'doctor')));
  });
  app.post('/api/slots', async (req, res) => {
    requireRole(req, 'doctor');
    const when = new Date(req.body.when);
    if (
      !Number.isFinite(when.getTime()) ||
      when <= new Date() ||
      when.getMinutes() % 30 ||
      when.getSeconds() ||
      when.getMilliseconds()
    )
      throw fail(400, 'Choose a future time on the hour or half hour.');
    await store.create({
      _id: 'slot:' + req.user._id.slice(5) + ':' + when.toISOString(),
      type: 'slot',
      doctor: req.user._id,
      when: when.toISOString(),
      open: true,
      visits: [],
    });
    res.status(201).json({ ok: true });
  });
  async function getSlot(req) {
    const s = await store.get(value(req.body.slot, 400));
    if (s?.type !== 'slot') throw fail(404, 'Slot not found.');
    return s;
  }
  app.post('/api/availability', async (req, res) => {
    requireRole(req, 'doctor');
    const s = await getSlot(req);
    if (s.doctor !== req.user._id) throw fail(403, 'Choose your own slot.');
    if (active(s) || new Date(s.when) <= new Date())
      throw fail(409, 'Only unused future slots can change.');
    if (typeof req.body.open !== 'boolean')
      throw fail(400, 'Choose an availability status.');
    s.open = req.body.open;
    await store.replace(s);
    res.json({ ok: true });
  });
  app.post('/api/book', async (req, res) => {
    requireRole(req, 'patient');
    const s = await getSlot(req);
    if (!s.open || active(s) || new Date(s.when) <= new Date())
      throw fail(409, 'This slot is unavailable.');
    const doctor = await store.get(s.doctor);
    s.visits.push({
      id: randomUUID(),
      patient: req.user._id,
      patientName: req.user.name,
      doctorName: doctor.name,
      fee: doctor.fee,
      status: 'Booked',
      notes: '',
      prescription: '',
      reports: [],
      feedback: null,
      invoice: null,
    });
    await store.replace(s);
    res.status(201).json({ ok: true });
  });
  async function findVisit(req) {
    const s = await getSlot(req);
    const v = s.visits.find((item) => item.id === req.body.visit);
    if (!v || !visible(req.user, v, s)) throw fail(404, 'Visit not found.');
    return { s, v };
  }
  app.post('/api/cancel', async (req, res) => {
    const { s, v } = await findVisit(req);
    if (v.status !== 'Booked')
      throw fail(409, 'Only booked visits can be cancelled.');
    v.status = 'Cancelled';
    await store.replace(s);
    res.json({ ok: true });
  });
  app.post('/api/complete', async (req, res) => {
    requireRole(req, 'doctor');
    const { s, v } = await findVisit(req);
    if (v.status !== 'Booked') throw fail(409, 'This visit is already closed.');
    v.notes = value(req.body.notes, 3000);
    v.prescription = value(req.body.prescription, 3000);
    v.status = 'Completed';
    v.invoice = {
      number: 'MC-' + v.id.toUpperCase(),
      date: new Date().toISOString(),
      paid: false,
    };
    await store.replace(s);
    res.json({ ok: true });
  });
  app.post('/api/paid', async (req, res) => {
    requireRole(req, 'admin');
    const { s, v } = await findVisit(req);
    if (!v.invoice) throw fail(409, 'Complete the visit first.');
    v.invoice.paid = true;
    await store.replace(s);
    res.json({ ok: true });
  });
  app.post('/api/feedback', async (req, res) => {
    requireRole(req, 'patient');
    const { s, v } = await findVisit(req);
    const rating = Number(req.body.rating);
    if (
      v.status !== 'Completed' ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    )
      throw fail(400, 'Rate a completed visit from 1 to 5.');
    v.feedback = { rating, comment: value(req.body.comment, 600) };
    await store.replace(s);
    res.json({ ok: true });
  });
  app.post('/api/reports', async (req, res) => {
    requireRole(req, 'patient');
    const { s, v } = await findVisit(req);
    if (v.status === 'Cancelled' || v.reports.length >= 5)
      throw fail(
        400,
        'Use an active or completed visit with fewer than five reports.',
      );
    const name = value(req.body.name, 120);
    const ref = await files.save(value(req.body.content, 2800000));
    v.reports.push({ id: randomUUID(), name, ref });
    try {
      await store.replace(s);
    } catch (e) {
      await files.remove(ref);
      throw e;
    }
    res.status(201).json({ ok: true });
  });
  app.post('/api/download', async (req, res) => {
    if (req.user.role === 'admin')
      throw fail(
        403,
        'Reports are available to the patient and assigned doctor.',
      );
    const { v } = await findVisit(req);
    const report = v.reports.find((r) => r.id === req.body.report);
    if (!report) throw fail(404, 'Report not found.');
    res
      .set('X-Content-Type-Options', 'nosniff')
      .attachment('medical-report.pdf')
      .send(await files.read(report.ref));
  });
  app.use('/api', (_req, res) =>
    res.status(404).json({ error: 'Unknown API route.' }),
  );
  app.use((e, _req, res, _next) => {
    if (!e.status) console.error(e.message);
    res
      .status(e.status || 500)
      .json({
        error: e.status ? e.message : 'Request failed. Check the server log.',
      });
  });
  return app;
}
