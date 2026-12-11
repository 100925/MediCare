import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('health is available before sign-in and reports the configured demo mode', async (t) => {
  const app = await portal(t);
  const response = await app.request('health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, demo: false });
  assert.equal(response.headers.get('cache-control'), 'no-store');
});
