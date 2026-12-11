import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { createApp } from '../../server/app.js';
import { reportStorage } from '../../server/reports.js';
import { openStore } from '../../server/store.js';

// Create a separate SQLite database and HTTP server for each scenario.
export async function portal(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'medicare-scenario-'));
  const store = await openStore(null, directory);
  const secret = randomUUID();
  const files = reportStorage(directory, secret, false);
  const app = createApp({ store, secret, files });
  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    listener.once('error', reject);
  });
  // A single cleanup owns the resources in dependency order.
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await store.close();
    await rm(directory, { recursive: true, force: true });
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const people = {};
  for (const [alias, role] of Object.entries({
    patient: 'patient',
    otherPatient: 'patient',
    doctor: 'doctor',
    otherDoctor: 'doctor',
    admin: 'admin',
  })) {
    const id = 'user:' + alias + '@example.test';
    await store.create({
      _id: id,
      type: 'user',
      role,
      name: alias,
      ...(role === 'doctor' ? { specialty: 'General medicine', fee: 650 } : {}),
    });
    people[alias] = jwt.sign({ sub: id }, secret, { expiresIn: '5m' });
  }

  function request(route, actor, body) {
    const headers = {};
    if (actor) headers.Authorization = 'Bearer ' + people[actor];
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    return fetch(origin + '/api/' + route, {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      body: JSON.stringify(body),
    });
  }

  async function success(route, actor, body) {
    const response = await request(route, actor, body);
    const result = await response.json();
    assert.ok(response.ok, route + ': ' + JSON.stringify(result));
    return result;
  }

  async function slot(actor = 'doctor', offsetDays = 2) {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() + offsetDays);
    start.setUTCHours(9, 30, 0, 0);
    const when = start.toISOString();
    await success('slots', actor, { when });
    const workspace = await success('workspace', actor);
    return workspace.slots.find(
      (row) => row.doctor === workspace.user.id && row.when === when,
    ).id;
  }

  async function booking() {
    const id = await slot();
    await success('book', 'patient', { slot: id });
    const workspace = await success('workspace', 'patient');
    const visit = workspace.visits.find((row) => row.slot === id);
    return { slot: id, visit: visit.id };
  }

  async function complete(ids) {
    await success('complete', 'doctor', {
      ...ids,
      notes: 'Fictional visit summary',
      prescription: 'Fictional follow-up',
    });
  }

  return { request, success, slot, booking, complete, store, files };
}
