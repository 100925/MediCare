import { column, currency, instant } from '../format.js';

export default {
  id: 'billing-age',
  title: 'Receivables aging',
  roles: ['admin'],
  description:
    'Group unpaid invoices by elapsed days since issue and identify the oldest invoice in each band.',
  empty: 'There are no outstanding balances.',
  columns: [
    column('label', 'Age band'),
    column('count', 'Invoices'),
    column('amount', 'Outstanding', currency),
    column('oldest', 'Oldest issue', instant),
  ],
  rows(data, now) {
    const bands = [
      { id: 'current', label: '0–7 days', limit: 7 },
      { id: 'fortnight', label: '8–14 days', limit: 14 },
      { id: 'month', label: '15–30 days', limit: 30 },
      { id: 'older', label: '31+ days', limit: Infinity },
    ].map((band) => ({ ...band, count: 0, amount: 0, oldest: null }));
    for (const visit of data.visits) {
      if (!visit.invoice || visit.invoice.paid) continue;
      const issued = Date.parse(visit.invoice.date);
      if (!Number.isFinite(issued)) continue;
      const elapsed = Math.max(0, Math.floor((now - issued) / 86400000));
      const band = bands.find((item) => elapsed <= item.limit);
      band.count++;
      band.amount += visit.fee;
      if (!band.oldest || issued < Date.parse(band.oldest))
        band.oldest = visit.invoice.date;
    }
    return bands.filter((band) => band.count).map(({ limit, ...row }) => row);
  },
};
