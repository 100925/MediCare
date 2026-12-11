import test from 'node:test';
import assert from 'node:assert/strict';
import {
  groupAppointments,
  monthGrid,
  shiftMonth,
  startOfMonth,
} from '../src/calendar/month.js';

test('build exactly four weeks for a 28-day February starting on Monday', () => {
  const weeks = monthGrid(new Date(2021, 1, 14));
  assert.equal(weeks.length, 4);
  assert.equal(weeks[0][0].key, '2021-02-01');
  assert.equal(weeks.at(-1).at(-1).key, '2021-02-28');
  assert.ok(weeks.flat().every((day) => day.inMonth));
});

test('include leap day and align the last row with the following month', () => {
  const days = monthGrid(new Date(2024, 1, 1)).flat();
  assert.ok(days.some((day) => day.key === '2024-02-29' && day.inMonth));
  assert.equal(days.at(-1).key, '2024-03-03');
  assert.equal(days.at(-1).inMonth, false);
  assert.equal(new Set(days.map((day) => day.key)).size, days.length);
});

test('navigate months across a year without rolling over from the 31st', () => {
  const january = shiftMonth(new Date(2029, 11, 31), 1);
  assert.equal(january.getFullYear(), 2030);
  assert.equal(january.getMonth(), 0);
  assert.equal(january.getDate(), 1);
  assert.equal(startOfMonth(january).getTime(), january.getTime());
});

test('sort the agenda by actual time and group by local date', () => {
  const early = { id: 'early', when: new Date(2030, 1, 12, 7).toISOString() };
  const late = { id: 'late', when: new Date(2030, 1, 12, 18).toISOString() };
  const rows = [late, { when: 'invalid' }, early];
  const groups = groupAppointments(rows);
  assert.deepEqual(groups.get('2030-02-12'), [early, late]);
  assert.equal(groups.size, 1);
  assert.equal(rows[0], late);
});
