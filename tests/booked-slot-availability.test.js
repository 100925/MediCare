import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('Keep a booked slot intact when a doctor edits availability', async (t) => {
  const app = await portal(t);
  const ids = await app.booking();
  const response = await app.request('availability', 'doctor', {
    slot: ids.slot,
    open: false,
  });
  assert.equal(response.status, 409);
  const workspace = await app.success('workspace', 'doctor');
  assert.equal(
    workspace.visits.find((row) => row.id === ids.visit).status,
    'Booked',
  );
  await app.success('cancel', 'doctor', ids);
  await app.success('availability', 'doctor', { slot: ids.slot, open: false });
  const refreshed = await app.success('workspace', 'doctor');
  assert.equal(refreshed.slots.find((row) => row.id === ids.slot).open, false);
});
