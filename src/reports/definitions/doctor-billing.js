import { column, currency } from '../format.js';

export default {
  id: 'doctor-billing',
  title: 'Billing by doctor',
  roles: ['admin'],
  description:
    'Reconcile each doctor\u2019s billed fees, settled fees and remaining invoice count.',
  empty: 'No doctor has issued an invoice yet.',
  columns: [
    column('name', 'Doctor'),
    column('invoices', 'Invoices'),
    column('outstanding', 'Unpaid invoices'),
    column('billed', 'Billed', currency),
    column('received', 'Received', currency),
    column('due', 'Due', currency),
  ],
  rows(data, now) {
    const groups = new Map();
    for (const visit of data.visits) {
      if (!visit.invoice) continue;
      const row = groups.get(visit.doctor) || {
        id: visit.doctor,
        name: visit.doctorName,
        invoices: 0,
        outstanding: 0,
        billed: 0,
        received: 0,
        due: 0,
      };
      row.invoices++;
      row.billed += visit.fee;
      if (visit.invoice.paid) row.received += visit.fee;
      else {
        row.outstanding++;
        row.due += visit.fee;
      }
      groups.set(visit.doctor, row);
    }
    return [...groups.values()].sort(
      (a, b) => b.due - a.due || a.name.localeCompare(b.name),
    );
  },
};
