import { column, currency } from '../format.js';

export default {
  id: 'patient-balances',
  title: 'Outstanding balance by patient',
  roles: ['admin'],
  description:
    'Summarize unpaid consultation fees per patient, highest outstanding balance first.',
  empty: 'No matching records.',
  columns: [
    column('patientName', 'Patient'),
    column('count', 'Unpaid invoices'),
    column('total', 'Balance', currency),
  ],
  rows(data, now) {
    const accounts = new Map();
    for (const visit of data.visits) {
      if (!visit.invoice || visit.invoice.paid) continue;
      const row = accounts.get(visit.patient) || {
        id: visit.patient,
        patientName: visit.patientName,
        count: 0,
        total: 0,
      };
      row.count++;
      row.total += visit.fee;
      accounts.set(row.id, row);
    }
    return [...accounts.values()].sort(
      (a, b) => b.total - a.total || a.id.localeCompare(b.id),
    );
  },
};
