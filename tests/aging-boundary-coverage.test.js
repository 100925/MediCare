import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/billing-age.js';

test('Verify receivables buckets on each cutoff day', () => {
  const now = Date.UTC(2030, 3, 15);
  const visits = [0, 7, 8, 14, 15, 30, 31].map((days) => ({
    invoice: {
      paid: false,
      date: new Date(now - days * 86400000).toISOString(),
    },
    fee: 100,
  }));
  const rows = report.rows({ visits }, now);
  assert.deepEqual(
    rows.map((row) => [row.id, row.count, row.amount]),
    [
      ['current', 2, 200],
      ['fortnight', 2, 200],
      ['month', 2, 200],
      ['older', 1, 100],
    ],
  );
});
