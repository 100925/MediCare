import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/patient-balances.js';

test('Outstanding balance by patient', () => {
  const visit = {
    patient: 'p',
    patientName: 'Patient',
    invoice: { paid: false },
    fee: 100,
  };
  const visits = [
    visit,
    visit,
    { ...visit, invoice: { paid: true } },
    { ...visit, invoice: null },
  ];
  assert.deepEqual(report.rows({ visits }), [
    { id: 'p', patientName: 'Patient', count: 2, total: 200 },
  ]);
});
