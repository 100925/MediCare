import test from 'node:test';
import assert from 'node:assert/strict';
import { portal } from './support/portal.js';

test('Check that the directory lists doctor profiles with fees and specialties', async (t) => {
  const app = await portal(t);
  const workspace = await app.success('workspace', 'patient');
  assert.equal(workspace.doctors.length, 2);
  for (const profile of workspace.doctors) {
    assert.equal(profile.role, 'doctor');
    assert.equal(profile.fee, 650);
    assert.equal(profile.specialty, 'General medicine');
    assert.equal(profile.rating, null);
    assert.ok(profile.id);
  }
  assert.equal(workspace.user.role, 'patient');
});
