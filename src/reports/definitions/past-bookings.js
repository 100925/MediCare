import { column, instant } from '../format.js';

export default {
  id: 'past-bookings',
  title: 'Bookings awaiting closure',
  roles: ['doctor', 'admin'],
  description:
    'Find appointments whose half-hour has ended but whose booking is still open.',
  empty: 'No matching records.',
  columns: [
    column('when', 'Scheduled', instant),
    column('patientName', 'Patient'),
    column('doctorName', 'Doctor'),
  ],
  rows(data, now) {
    return data.visits
      .filter(
        (visit) =>
          visit.status === 'Booked' &&
          Date.parse(visit.when) + 30 * 60000 <= now,
      )
      .sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
  },
};
