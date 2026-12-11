import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/visit-continuity.js';

test('associate a doctor by identifier across historical names and skip cancellations', () => {
  const past = '2030-01-01T10:00:00Z';
  const next = '2030-01-07T10:00:00Z';
  const visit = { doctor: 'd1', doctorName: 'Example doctor', fee: 450 };
  const visits = [
    { ...visit, status: 'Completed', when: past, invoice: { paid: true } },
    { ...visit, status: 'Booked', when: next },
    { ...visit, doctor: 'd2', status: 'Cancelled', when: next },
  ];
  assert.deepEqual(report.rows({ visits }, Date.parse(next)), [
    {
      id: 'd1',
      doctor: 'Example doctor',
      completed: 1,
      last: past,
      next,
      paid: 450,
    },
  ]);
});
