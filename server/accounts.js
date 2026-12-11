import bcrypt from 'bcryptjs';
import { fail } from './store.js';
export function value(input, max = 160) {
  if (typeof input !== 'string' || !input.trim() || input.trim().length > max)
    throw fail(400, 'Complete each field within its length limit.');
  return input.trim();
}
export function accountView(u) {
  return {
    id: u._id,
    name: u.name,
    role: u.role,
    specialty: u.specialty,
    fee: u.fee,
  };
}
export async function newAccount(store, input, role) {
  const email = value(input.email).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw fail(400, 'Enter a valid email address.');
  const password = value(input.password, 72);
  if (password.length < 10 || Buffer.byteLength(password) > 72)
    throw fail(
      400,
      'Use a password of at least 10 characters and at most 72 bytes.',
    );
  const u = {
    _id: 'user:' + email,
    type: 'user',
    name: value(input.name, 80),
    role,
    hash: await bcrypt.hash(password, 10),
  };
  if (role === 'doctor') {
    u.specialty = value(input.specialty, 80);
    u.fee = Number(input.fee);
    if (
      input.fee === '' ||
      !Number.isSafeInteger(u.fee) ||
      u.fee < 0 ||
      u.fee > 100000
    )
      throw fail(400, 'Enter a consultation fee between ₹0 and ₹100000.');
  }
  await store.create(u);
  return u;
}
export async function seed(store, demo) {
  const password = demo ? 'MediCareDemo1!' : process.env.ADMIN_PASSWORD;
  const email = demo ? 'admin@medicare.test' : process.env.ADMIN_EMAIL;
  if (!email || !password)
    throw Error(
      'Set ADMIN_EMAIL and ADMIN_PASSWORD to initialize an administrator.',
    );
  const users = [{ name: 'Portal Admin', email, role: 'admin' }];
  if (demo)
    users.push(
      { name: 'Mira Sen', email: 'patient@medicare.test', role: 'patient' },
      {
        name: 'Dr Asha Rao',
        email: 'doctor@medicare.test',
        role: 'doctor',
        specialty: 'General medicine',
        fee: 500,
      },
    );
  for (const u of users) {
    if (await store.get('user:' + u.email.toLowerCase())) continue;
    try {
      await newAccount(store, { ...u, password }, u.role);
      if (u.role === 'doctor') {
        for (let i = 1; i <= 4; i++) {
          const when = new Date(Date.now() + i * 8 * 3600000);
          when.setUTCMinutes(0, 0, 0);
          await store.create({
            _id: 'slot:' + u.email + ':' + when.toISOString(),
            type: 'slot',
            doctor: 'user:' + u.email,
            when: when.toISOString(),
            open: true,
            visits: [],
          });
        }
      }
    } catch (e) {
      if (e.status !== 409) throw e;
    }
  }
}
