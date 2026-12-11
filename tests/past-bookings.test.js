import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/past-bookings.js';

test('Bookings awaiting closure', () => {
  const visit = { id: 'v', status: 'Booked', when: '2026-10-01T10:00:00Z' };
  const data = { visits: [visit, { ...visit, status: 'Completed' }] };
  assert.deepEqual(report.rows(data, Date.parse(visit.when) + 1799999), []);
  assert.deepEqual(report.rows(data, Date.parse(visit.when) + 1800000), [
    visit,
  ]);
});
