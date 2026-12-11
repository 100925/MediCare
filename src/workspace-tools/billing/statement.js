import { localDay } from '../../reports/format.js';

export function statementPeriods(visits) {
  const periods = new Set();
  for (const visit of visits) {
    if (visit.invoice && Number.isFinite(Date.parse(visit.invoice.date))) {
      periods.add(localDay(visit.invoice.date).slice(0, 7));
    }
  }
  return [...periods].sort().reverse();
}

export function statementPatients(visits) {
  const patients = new Map();
  for (const visit of visits) {
    if (!visit.invoice) continue;
    patients.set(visit.patient, visit.patientName);
  }
  return [...patients]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function createStatement(visits, patient, period) {
  const items = [];
  let billed = 0;
  let paid = 0;
  let outstanding = 0;
  for (const visit of visits) {
    const invoice = visit.invoice;
    if (!invoice || visit.patient !== patient) continue;
    if (!Number.isFinite(Date.parse(invoice.date))) continue;
    if (period && !localDay(invoice.date).startsWith(period + '-')) continue;
    const item = {
      id: visit.id,
      number: invoice.number,
      issued: invoice.date,
      appointment: visit.when,
      doctor: visit.doctorName,
      fee: visit.fee,
      paid: invoice.paid,
      due: invoice.paid ? 0 : visit.fee,
    };
    items.push(item);
    billed += item.fee;
    if (item.paid) paid += item.fee;
    else outstanding += item.fee;
  }
  items.sort(
    (a, b) =>
      Date.parse(a.issued) - Date.parse(b.issued) ||
      a.number.localeCompare(b.number),
  );
  return { items, billed, paid, outstanding };
}
