import { column, currency, localDay } from '../format.js';

export default {
  id: 'invoice-months',
  title: 'Monthly billing',
  roles: ['admin', 'patient'],
  description:
    'Invoice totals by local issue month, including received fees and the remaining balance.',
  empty: 'No invoices have been issued.',
  columns: [
    column('month', 'Issue month'),
    column('count', 'Invoices'),
    column('gross', 'Billed', currency),
    column('received', 'Received', currency),
    column('due', 'Outstanding', currency),
  ],
  rows(data, now) {
    const months = new Map();
    for (const visit of data.visits) {
      if (!visit.invoice || !Number.isFinite(Date.parse(visit.invoice.date)))
        continue;
      const month = localDay(visit.invoice.date).slice(0, 7);
      const row = months.get(month) || {
        id: month,
        month,
        count: 0,
        gross: 0,
        received: 0,
        due: 0,
      };
      row.count++;
      row.gross += visit.fee;
      if (visit.invoice.paid) row.received += visit.fee;
      else row.due += visit.fee;
      months.set(month, row);
    }
    return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
  },
};
