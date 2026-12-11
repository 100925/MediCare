import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { openStore } from '../server/store.js';
import { seed } from '../server/accounts.js';
import { createApp } from '../server/app.js';
import { reportStorage } from '../server/reports.js';

let store, server, dir, url, patient, doctor, admin;
const password = 'MediCareDemo1!';
async function request(route, token, data) {
  return fetch(url + '/api/' + route, {
    method: data ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (token || ''),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
}
async function ok(route, token, data) {
  const res = await request(route, token, data);
  const result = await res.json();
  assert.ok(res.ok, JSON.stringify(result));
  return result;
}
before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'medicare-test-'));
  store = await openStore(null, dir);
  await seed(store, true);
  const secret = 'temporary key for integration tests';
  const app = createApp({
    store,
    secret,
    files: reportStorage(dir, secret, false),
  });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  url = 'http://127.0.0.1:' + server.address().port;
  [patient, doctor, admin] = await Promise.all(
    ['patient', 'doctor', 'admin'].map(
      async (role) =>
        (await ok('login', null, { email: role + '@medicare.test', password }))
          .token,
    ),
  );
});
after(async () => {
  await new Promise((r) => server.close(r));
  await store.close();
  await rm(dir, { recursive: true, force: true });
});
test('registration assigns patient privileges and admin creates doctors', async () => {
  assert.equal((await request('workspace')).status, 401);
  const input = {
    email: 'new@medicare.test',
    password,
    name: 'New Patient',
    role: 'admin',
  };
  await ok('register', null, input);
  const login = await ok('login', null, input);
  assert.equal(login.user.role, 'patient');
  assert.equal((await request('register', null, input)).status, 409);
  assert.equal((await request('doctors', patient, input)).status, 403);
  await ok('doctors', admin, {
    ...input,
    email: 'newdoc@medicare.test',
    specialty: 'Dermatology',
    fee: 700,
  });
});
test('availability, concurrent booking, cancellation and rebooking', async () => {
  const when = new Date(Date.now() + 8 * 86400000);
  when.setUTCMinutes(30, 0, 0);
  await ok('slots', doctor, { when });
  const slot = (await ok('workspace', doctor)).slots.find(
    (s) => s.when === when.toISOString(),
  ).id;
  await ok('availability', doctor, { slot, open: false });
  assert.equal((await request('book', patient, { slot })).status, 409);
  await ok('availability', doctor, { slot, open: true });
  const results = await Promise.all([
    request('book', patient, { slot }),
    request('book', patient, { slot }),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  const v = (await ok('workspace', patient)).visits.find(
    (v) => v.slot === slot,
  );
  await ok('cancel', patient, { slot, visit: v.id });
  await ok('book', patient, { slot });
  assert.equal(
    (await ok('workspace', patient)).visits.filter((v) => v.slot === slot)
      .length,
    2,
  );
});
test('private reports, history, prescription, invoice, payment and review', async () => {
  const slot = (await ok('workspace', patient)).slots[0].id;
  await ok('book', patient, { slot });
  const visit = (await ok('workspace', patient)).visits.find(
    (v) => v.slot === slot,
  ).id;
  const ids = { slot, visit };
  const bytes = Buffer.from('%PDF-1.4\nFictional report\n%%EOF');
  await ok('reports', patient, {
    ...ids,
    name: 'demo.pdf',
    content: bytes.toString('base64'),
  });
  const disk = await readdir(path.join(dir, 'reports'));
  assert.ok(
    !(await readFile(path.join(dir, 'reports', disk[0]))).includes(bytes),
  );
  const report = (await ok('workspace', doctor)).visits.find(
    (v) => v.id === visit,
  ).reports[0].id;
  const params = { ...ids, report };
  assert.deepEqual(
    Buffer.from(
      await (await request('download', doctor, params)).arrayBuffer(),
    ),
    bytes,
  );
  assert.equal((await request('download', admin, params)).status, 403);
  const stranger = (
    await ok('login', null, { email: 'new@medicare.test', password })
  ).token;
  assert.equal((await request('download', stranger, params)).status, 404);
  assert.equal((await ok('workspace', stranger)).visits.length, 0);
  await ok('complete', doctor, {
    ...ids,
    notes: 'Fictional visit summary',
    prescription: 'Demo follow-up note',
  });
  assert.equal((await request('cancel', patient, ids)).status, 409);
  await ok('feedback', patient, { ...ids, rating: 5, comment: 'Easy to book' });
  await ok('paid', admin, ids);
  const v = (await ok('workspace', patient)).visits.find((v) => v.id === visit);
  assert.equal(v.invoice.paid, true);
  assert.equal(v.feedback.rating, 5);
  assert.equal(v.prescription, 'Demo follow-up note');
  const adminVisit = (await ok('workspace', admin)).visits.find(
    (v) => v.id === visit,
  );
  assert.ok(!('notes' in adminVisit));
  assert.ok(!('reports' in adminVisit));
  const reader = await openStore(null, dir);
  try {
    assert.ok(
      (await reader.get(slot)).visits.find((row) => row.id === visit).invoice
        .paid,
    );
  } finally {
    reader.close();
  }
});
