import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/patient-time-conflicts.js';

test('Overlapping patient appointments', () => {
  const first = {
    id: 'a',
    patient: 'p',
    status: 'Booked',
    when: '2030-01-01T09:00Z',
  };
  const second = { ...first, id: 'b' };
  const next = { ...first, id: 'c', when: '2030-01-01T09:30Z' };
  const other = { ...first, id: 'd', patient: 'q' };
  assert.deepEqual(report.rows({ visits: [first, second, next, other] }, 0), [
    first,
    second,
  ]);
});
