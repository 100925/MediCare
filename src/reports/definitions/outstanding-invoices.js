import { column, currency, instant } from '../format.js';

export default {
  id: 'outstanding-invoices',
  title: 'Outstanding invoices',
  roles: ['patient', 'admin'],
  description:
    'Unpaid invoices in issue order, with the original visit fee and whole days since issue.',
  empty: 'There are no outstanding invoices.',
  columns: [
    column('number', 'Invoice'),
    column('patient', 'Patient'),
    column('issued', 'Issued', instant),
    column('days', 'Days since issue'),
    column('balance', 'Amount due', currency),
  ],
  rows(data, now) {
    return data.visits
      .flatMap((visit) => {
        const invoice = visit.invoice;
        if (!invoice || invoice.paid) return [];
        return [
          {
            id: visit.id,
            number: invoice.number,
            patient: visit.patientName,
            issued: invoice.date,
            days: Math.max(
              0,
              Math.floor((now - Date.parse(invoice.date)) / 86400000),
            ),
            balance: visit.fee,
          },
        ];
      })
      .sort((a, b) => Date.parse(a.issued) - Date.parse(b.issued));
  },
};
