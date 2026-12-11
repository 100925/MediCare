import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/unused-doctor-capacity.js';

test('Doctors without upcoming openings', () => {
  const doctors = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
  ];
  const slots = [
    { doctor: 'a', open: true, when: '2030-01-01' },
    { doctor: 'b', open: false, when: '2030-01-01' },
  ];
  assert.deepEqual(report.rows({ doctors, slots }, 0), [doctors[1]]);
});
