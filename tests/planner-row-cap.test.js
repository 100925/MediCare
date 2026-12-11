import test from 'node:test';
import assert from 'node:assert/strict';
import { previewSlots } from '../src/workspace-tools/scheduling/publish.js';

test('Verify the boundary of a 100-slot availability preview', () => {
  const form = {
    first: '2030-01-07',
    last: '2030-01-11',
    weekdays: [1, 2, 3, 4, 5],
    start: '08:00',
    end: '18:00',
  };
  const data = { user: { id: 'doctor' }, slots: [], visits: [] };
  assert.equal(previewSlots(form, data, 0).rows.length, 100);
  const oversized = previewSlots({ ...form, end: '18:30' }, data, 0);
  assert.deepEqual(oversized.rows, []);
  assert.match(oversized.message, /100 slots/);
});
