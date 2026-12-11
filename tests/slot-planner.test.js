import test from 'node:test';
import assert from 'node:assert/strict';
import {
  previewSlots,
  publishPreview,
} from '../src/workspace-tools/scheduling/publish.js';

const form = {
  first: '2030-01-07',
  last: '2030-01-08',
  weekdays: [1, 2],
  start: '09:00',
  end: '10:00',
};
const data = { user: { id: 'me' }, visits: [], slots: [] };
const when = (day, hour, minutes = 0) =>
  new Date(2030, 0, day, hour, minutes).toISOString();

test('preview half-hour slots including both selected dates and excluding the end time', () => {
  const result = previewSlots(form, data, 0);
  assert.equal(result.message, '');
  assert.deepEqual(
    result.rows.map((row) => row.when),
    [when(7, 9), when(7, 9, 30), when(8, 9), when(8, 9, 30)],
  );
});

test('exclude a doctor’s existing slots and bookings while allowing simultaneous schedules', () => {
  const workspace = {
    ...data,
    slots: [
      { doctor: 'me', when: when(7, 9, 30), open: false },
      { doctor: 'another', when: when(8, 9), open: true },
    ],
    visits: [{ doctor: 'me', when: when(8, 9, 30), status: 'Booked' }],
  };
  const result = previewSlots(form, workspace, Date.parse(when(7, 9)));
  assert.deepEqual(
    result.rows.map((row) => row.state),
    ['Past', 'Already scheduled', 'Available to publish', 'Already scheduled'],
  );
});

test('reject impossible dates, backwards ranges and off-grid times', () => {
  for (const change of [
    { first: '2030-02-31' },
    { last: '2029-12-31' },
    { last: '2031-01-01' },
    { start: '09:15' },
    { end: '08:30' },
    { weekdays: [] },
  ]) {
    const result = previewSlots({ ...form, ...change }, data, 0);
    assert.ok(result.message, JSON.stringify(change));
    assert.deepEqual(result.rows, []);
  }
});

test('stop on a failed write and report every successful or competing write for safe retry', async () => {
  const { rows } = previewSlots(form, data, 0);
  const attempted = [];
  const progress = [];
  const result = await publishPreview(
    rows,
    async (start) => {
      attempted.push(start);
      if (attempted.length === 2)
        throw Object.assign(new Error('Duplicate'), { status: 409 });
      if (attempted.length === 3) throw new Error('Unavailable');
    },
    (batch) => progress.push(batch),
  );
  assert.equal(attempted.length, 3);
  assert.deepEqual(
    result.map((row) => row.state),
    ['Published', 'Already scheduled', 'Failed'],
  );
  assert.equal(result[2].message, 'Unavailable');
  assert.deepEqual(
    progress.map((batch) => batch.length),
    [1, 2, 3],
  );
});
