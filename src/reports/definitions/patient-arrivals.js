import { column, instant } from '../format.js';

export default {
  id: 'patient-arrivals',
  title: 'Upcoming patient arrivals',
  roles: ['doctor', 'admin'],
  description:
    'The next booked arrival per patient, with their doctor and the number of later bookings.',
  empty: 'There are no upcoming patient arrivals.',
  columns: [
    column('patient', 'Patient'),
    column('when', 'Next arrival', instant),
    column('doctor', 'Doctor'),
    column('later', 'Later bookings'),
  ],
  rows(data, now) {
    const patients = new Map();
    for (const visit of data.visits) {
      if (visit.status !== 'Booked' || Date.parse(visit.when) < now) continue;
      const group = patients.get(visit.patient) || [];
      group.push(visit);
      patients.set(visit.patient, group);
    }
    return [...patients.entries()]
      .map(([id, group]) => {
        group.sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
        const next = group[0];
        return {
          id,
          patient: next.patientName,
          doctor: next.doctorName,
          when: next.when,
          later: group.length - 1,
        };
      })
      .sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
  },
};
