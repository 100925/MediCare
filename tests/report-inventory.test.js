import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../src/reports/definitions/report-inventory.js';

test('Uploaded report inventory', () => {
  const visit = {
    when: '2030-01-01',
    doctorName: 'A',
    patientName: 'B',
    reports: [{ id: 'f', name: 'sample.pdf' }],
  };
  assert.deepEqual(report.rows({ visits: [{}, visit] }), [
    {
      id: 'f',
      name: 'sample.pdf',
      when: visit.when,
      doctorName: 'A',
      patientName: 'B',
    },
  ]);
  assert.ok(!report.roles.includes('admin'));
});
