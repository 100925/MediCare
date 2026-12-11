import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completedPrescriptions,
  prescriptionDocument,
} from '../src/workspace-tools/documents/prescription.js';

test('Verify prescription eligibility and optional note inclusion', () => {
  const visit = {
    status: 'Completed',
    when: '2030-01-01',
    prescription: 'Example',
    notes: 'Optional text',
  };
  const visits = [
    visit,
    { ...visit, status: 'Booked' },
    { ...visit, prescription: ' ' },
  ];
  assert.deepEqual(completedPrescriptions(visits), [visit]);
  assert.deepEqual(
    prescriptionDocument(visit, false).sections.map((row) => row.id),
    ['prescription'],
  );
  assert.deepEqual(
    prescriptionDocument(visit, true).sections.map((row) => row.id),
    ['prescription', 'notes'],
  );
});
