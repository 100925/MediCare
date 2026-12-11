import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('Check payment eligibility before and after appointment completion', async (t) => {
  const app = await portal(t);
  const ids = await app.booking();
  const early = await app.request('paid', 'admin', ids);
  assert.equal(early.status, 409);
  await app.complete(ids);
  await app.success('paid', 'admin', ids);
  const recorded = await app.success('workspace', 'admin');
  await app.success('paid', 'admin', ids);
  const retried = await app.success('workspace', 'admin');
  assert.deepEqual(recorded.visits[0].invoice, retried.visits[0].invoice);
  assert.equal(retried.visits[0].invoice.paid, true);
});
