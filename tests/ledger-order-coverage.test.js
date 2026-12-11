import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/appointment-ledger.js';

test('Verify ledger chronology across time offsets', () => {
  const visits = [
    { id: 'later', when: '2030-01-08T00:30:00Z', fee: 0 },
    { id: 'earlier', when: '2030-01-08T04:00:00+05:30', fee: 500 },
  ];
  assert.deepEqual(
    report.rows({ visits }).map((row) => [row.id, row.fee]),
    [
      ['earlier', 500],
      ['later', 0],
    ],
  );
  assert.equal(visits[0].id, 'later');
});
