import { column, currency, instant } from '../format.js';

export default {
  id: 'booking-fee-changes',
  title: 'Bookings with a changed directory fee',
  roles: ['patient', 'admin'],
  description:
    'Compare the agreed fee on upcoming bookings with the current advertised fee.',
  empty: 'No matching records.',
  columns: [
    column('doctorName', 'Doctor'),
    column('when', 'Appointment', instant),
    column('fee', 'Agreed fee', currency),
    column('current', 'Directory fee', currency),
  ],
  rows(data, now) {
    const fees = new Map(data.doctors.map((doctor) => [doctor.id, doctor.fee]));
    return data.visits
      .filter(
        (visit) =>
          visit.status === 'Booked' &&
          Date.parse(visit.when) >= now &&
          Number.isFinite(fees.get(visit.doctor)) &&
          fees.get(visit.doctor) !== visit.fee,
      )
      .map((visit) => ({ ...visit, current: fees.get(visit.doctor) }));
  },
};
