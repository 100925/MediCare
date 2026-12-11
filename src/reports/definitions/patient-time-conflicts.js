import { column, instant } from '../format.js';

export default {
  id: 'patient-time-conflicts',
  title: 'Overlapping patient appointments',
  roles: ['patient', 'admin'],
  description:
    'Identify upcoming half-hour bookings where the same patient also has another appointment.',
  empty: 'No matching records.',
  columns: [
    column('patientName', 'Patient'),
    column('when', 'Start', instant),
    column('doctorName', 'Doctor'),
  ],
  rows(data, now) {
    const groups = new Map();
    const overlaps = new Map();
    for (const visit of data.visits) {
      if (visit.status !== 'Booked' || !(Date.parse(visit.when) >= now))
        continue;
      const bookings = groups.get(visit.patient) || [];
      bookings.push(visit);
      groups.set(visit.patient, bookings);
    }
    for (const bookings of groups.values()) {
      bookings.sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
      for (let i = 1; i < bookings.length; i++) {
        const previous = bookings[i - 1];
        const visit = bookings[i];
        if (Date.parse(visit.when) - Date.parse(previous.when) < 1800000) {
          overlaps.set(previous.id, previous);
          overlaps.set(visit.id, visit);
        }
      }
    }
    return [...overlaps.values()].sort(
      (a, b) => Date.parse(a.when) - Date.parse(b.when),
    );
  },
};
