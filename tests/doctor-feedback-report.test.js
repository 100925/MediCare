import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/doctor-feedback.js';

test('report the number and range of valid completed reviews', () => {
  const visit = { doctor: 'd', doctorName: 'Doctor', status: 'Completed' };
  const visits = [1, 5, 4, null, 0].map((rating) => ({
    ...visit,
    feedback: { rating },
  }));
  visits.push({ ...visit, status: 'Booked', feedback: { rating: 1 } });
  assert.deepEqual(report.rows({ visits }), [
    { id: 'd', name: 'Doctor', count: 3, low: 1, high: 5, average: 3.3 },
  ]);
});
