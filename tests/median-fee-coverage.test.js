import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/specialty-fees.js';

test('Verify specialty medians for even and odd group sizes', () => {
  const doctors = [0, 300, 100, 800].map((fee) => ({
    specialty: 'General',
    fee,
  }));
  const [even] = report.rows({ doctors });
  assert.deepEqual([even.low, even.median, even.high], [0, 200, 800]);
  const [odd] = report.rows({ doctors: doctors.slice(0, 3) });
  assert.equal(odd.median, 100);
});
