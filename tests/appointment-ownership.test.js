import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('Check which workspaces receive a new appointment', async (t) => {
  const app = await portal(t);
  const ids = await app.booking();
  for (const role of ['patient', 'doctor', 'admin']) {
    const workspace = await app.success('workspace', role);
    const visit = workspace.visits.find((row) => row.id === ids.visit);
    assert.equal(visit.status, 'Booked');
    assert.equal(visit.slot, ids.slot);
    assert.ok(!workspace.slots.some((row) => row.id === ids.slot));
  }
  for (const role of ['otherPatient', 'otherDoctor']) {
    const workspace = await app.success('workspace', role);
    assert.deepEqual(workspace.visits, []);
  }
});
