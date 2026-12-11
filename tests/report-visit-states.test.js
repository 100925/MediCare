import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('Allow reports after completion and keep cancelled visits closed', async (t) => {
  const app = await portal(t);
  const ids = await app.booking();
  await app.complete(ids);
  const upload = {
    name: 'follow-up.pdf',
    content: Buffer.from('%PDF-1.4 Test').toString('base64'),
  };
  await app.success('reports', 'patient', { ...ids, ...upload });
  const slot = await app.slot('doctor', 5);
  await app.success('book', 'patient', { slot });
  const workspace = await app.success('workspace', 'patient');
  const second = workspace.visits.find((row) => row.slot === slot);
  const cancelled = { slot, visit: second.id };
  await app.success('cancel', 'patient', cancelled);
  const response = await app.request('reports', 'patient', {
    ...cancelled,
    ...upload,
  });
  assert.equal(response.status, 400);
  const updated = await app.success('workspace', 'patient');
  assert.deepEqual(
    updated.visits.map((row) => row.reports.length),
    [1, 0],
  );
});
