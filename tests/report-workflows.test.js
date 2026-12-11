import assert from 'node:assert/strict';
import test from 'node:test';
import { portal } from './support/portal.js';
import billing from '../src/reports/definitions/doctor-billing.js';
import unpaid from '../src/reports/definitions/outstanding-invoices.js';
import capacity from '../src/reports/definitions/doctor-utilization.js';
import openings from '../src/reports/definitions/open-slots.js';
import ledger from '../src/reports/definitions/appointment-ledger.js';
import { reportCsv } from '../src/reports/tools/csv.js';
import { withinDates, dateFields } from '../src/reports/tools/dates.js';
import { orderRows } from '../src/reports/tools/sort.js';

test('billing and outstanding balances reconcile across account views', async (t) => {
  const app = await portal(t);
  const ids = await app.booking();
  const workspace = (role) => app.success('workspace', role);
  const before = await workspace('admin');
  assert.deepEqual(billing.rows(before), []);
  await app.complete(ids);
  const admin = await workspace('admin');
  const patient = await workspace('patient');
  const other = await workspace('otherPatient');
  const now = Date.now();
  const invoices = unpaid.rows(patient, now);
  assert.equal(invoices.length, 1);
  assert.deepEqual(invoices, unpaid.rows(admin, now));
  assert.deepEqual(unpaid.rows(other, now), []);
  const [summary] = billing.rows(admin);
  assert.equal(summary.due, invoices[0].balance);
  assert.equal(summary.billed, 650);
  assert.equal(summary.received, 0);
  await app.success('paid', 'admin', ids);
  const updated = await workspace('admin');
  assert.deepEqual(unpaid.rows(updated, now), []);
  assert.deepEqual(unpaid.rows(await workspace('patient'), now), []);
  assert.deepEqual(billing.rows(updated), [
    { ...summary, received: summary.billed, due: 0, outstanding: 0 },
  ]);
});

test('booking uses one opening and utilization stays scoped to the doctor', async (t) => {
  const app = await portal(t);
  const id = await app.slot('doctor', 2);
  await app.slot('doctor', 3);
  await app.slot('otherDoctor', 4);
  const now = Date.now();
  const before = await app.success('workspace', 'patient');
  assert.deepEqual(
    openings.rows(before, now).map((row) => row.count),
    [2, 1],
  );
  await app.success('book', 'patient', { slot: id });
  const admin = await app.success('workspace', 'admin');
  const doctor = await app.success('workspace', 'doctor');
  const rows = capacity.rows(admin, now);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].percent, 50);
  assert.equal(rows[1].percent, 0);
  assert.deepEqual(capacity.rows(doctor, now), [rows[0]]);
  assert.deepEqual(
    openings.rows(admin, now).map((row) => row.count),
    [1, 1],
  );
});

test('local-day filtering includes both endpoints and sorts without mutating the ledger', () => {
  const times = [
    new Date(2028, 1, 28, 23, 59),
    new Date(2028, 1, 29, 0, 0),
    new Date(2028, 1, 29, 23, 59),
    new Date(2028, 2, 1, 0, 0),
  ];
  const visits = times.map((time, id) => ({
    id,
    when: time.toISOString(),
    fee: [90, 30, 210, 50][id],
  }));
  const rows = ledger.rows({ visits });
  const [field] = dateFields(ledger);
  const selected = withinDates(rows, field.key, '2028-02-29', '2028-02-29');
  const sorted = orderRows(selected, 'fee', 'desc');
  assert.deepEqual(
    sorted.map((row) => row.id),
    [2, 1],
  );
  assert.deepEqual(
    selected.map((row) => row.id),
    [1, 2],
  );
  assert.deepEqual(
    rows.map((row) => row.id),
    [0, 1, 2, 3],
  );
});

test('CSV preserves quoting and exports only the chosen fields', () => {
  const columns = [
    { key: 'name', label: 'Display name' },
    { key: 'fee', label: 'Fee' },
  ];
  const csv = reportCsv(columns, [
    { name: 'A, "B"\nC', fee: -10, notes: 'omitted' },
    { name: '  =1+1', fee: 0 },
    { name: '@example', fee: null },
  ]);
  assert.equal(
    csv,
    [
      '\uFEFFDisplay name,Fee',
      '"A, ""B""\nC",-10',
      "'  =1+1,0",
      "'@example,",
      '',
    ].join('\r\n'),
  );
});
