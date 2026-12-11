import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('Keep unfinished appointments out of directory ratings', async (t) => {
  const app = await portal(t);
  const ids = await app.booking();
  const body = { ...ids, rating: 5, comment: 'Sample feedback' };
  const booked = await app.request('feedback', 'patient', body);
  assert.equal(booked.status, 400);
  await app.success('cancel', 'patient', ids);
  const cancelled = await app.request('feedback', 'patient', body);
  assert.equal(cancelled.status, 400);
  const workspace = await app.success('workspace', 'patient');
  assert.equal(workspace.visits[0].feedback, null);
  assert.equal(
    workspace.doctors.find((row) => row.name === 'doctor').rating,
    null,
  );
});
