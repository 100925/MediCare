import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/booking-fee-changes.js';

test('Bookings with a changed directory fee', () => {
  const visit = {
    id: 'v',
    doctor: 'd',
    status: 'Booked',
    when: '2030-01-01',
    fee: 500,
  };
  const data = {
    doctors: [{ id: 'd', fee: 0 }],
    visits: [visit, { ...visit, doctor: 'retired' }],
  };
  assert.deepEqual(report.rows(data, 0), [{ ...visit, current: 0 }]);
  assert.equal(visit.fee, 500);
});
