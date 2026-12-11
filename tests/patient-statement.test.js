import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createStatement,
  statementPatients,
  statementPeriods,
} from '../src/workspace-tools/billing/statement.js';

function visit(id, patient, month, fee, paid) {
  const day = new Date(2030, month - 1, 15, 9).toISOString();
  return {
    id,
    patient,
    patientName: 'Example patient',
    doctorName: 'Example doctor',
    fee,
    when: new Date(2029, 11, 1).toISOString(),
    invoice: { number: 'MC-' + id, date: day, paid },
  };
}

test('separate same-name patient accounts and use invoice month for statements', () => {
  const visits = [
    visit('a', 'one', 1, 400, true),
    visit('b', 'one', 2, 600, false),
    visit('c', 'two', 2, 900, false),
    visit('d', 'one', 2, 200, true),
  ];
  const result = createStatement(visits, 'one', '2030-02');
  assert.deepEqual(
    result.items.map((row) => row.number),
    ['MC-b', 'MC-d'],
  );
  assert.equal(result.billed, 800);
  assert.equal(result.paid, 200);
  assert.equal(result.outstanding, 600);
  assert.equal(result.items[1].due, 0);
  assert.deepEqual(
    statementPatients(visits).map((row) => row.id),
    ['one', 'two'],
  );
  assert.deepEqual(statementPeriods(visits), ['2030-02', '2030-01']);
});

test('empty statements carry zero totals and skip appointments without invoices', () => {
  const result = createStatement(
    [{ patient: 'one', invoice: null }],
    'one',
    '',
  );
  assert.deepEqual(result, { items: [], billed: 0, paid: 0, outstanding: 0 });
});

test('include free consultations and handle malformed legacy invoice dates', () => {
  const free = visit('free', 'one', 1, 0, false);
  const invalid = {
    ...free,
    id: 'invalid',
    invoice: { ...free.invoice, date: 'invalid' },
  };
  const result = createStatement([free, invalid], 'one', '');
  assert.deepEqual(
    result.items.map((row) => row.id),
    ['free'],
  );
  assert.deepEqual(statementPeriods([invalid]), []);
});
