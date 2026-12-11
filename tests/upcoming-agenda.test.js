import test from 'node:test';
import assert from 'node:assert/strict';
import {
  nextVisits,
  localAgenda,
} from '../src/workspace-tools/scheduling/next.js';

test('show booked visits in a half-open rolling window', () => {
  const now = new Date(2030, 5, 1, 10);
  const end = new Date(2030, 5, 8, 10);
  const visit = (id, date, status = 'Booked') => ({
    id,
    when: date.toISOString(),
    status,
  });
  const visits = [
    visit('end', end),
    visit('late', new Date(2030, 5, 5)),
    visit('start', now),
    visit('closed', now, 'Completed'),
    visit('old', new Date(now.getTime() - 1)),
  ];
  const result = nextVisits(visits, now.getTime(), 7);
  assert.deepEqual(
    result.map((visit) => visit.id),
    ['start', 'late'],
  );
  assert.equal(visits[0].id, 'end');
});

test('group appointments by day while retaining individual visits', () => {
  const visit = (hour) => ({
    id: hour,
    when: new Date(2030, 6, 5, hour).toISOString(),
  });
  const other = { id: 'tomorrow', when: new Date(2030, 6, 6).toISOString() };
  const groups = localAgenda([visit(8), visit(16), other]);
  assert.equal(groups.length, 2);
  assert.deepEqual(
    groups[0][1].map((item) => item.id),
    [8, 16],
  );
  assert.deepEqual(groups[1][1], [other]);
});
