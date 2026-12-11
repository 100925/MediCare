import { column, instant } from '../format.js';

export default {
  id: 'visit-closeout',
  title: 'Appointments awaiting closeout',
  roles: ['doctor', 'admin'],
  description:
    'Booked appointments whose scheduled half hour has ended and whose visit record is still open.',
  empty: 'No appointments are awaiting closeout.',
  columns: [
    column('when', 'Appointment', instant),
    column('doctor', 'Doctor'),
    column('patient', 'Patient'),
    column('minutes', 'Minutes since scheduled end'),
  ],
  rows(data, now) {
    const duration = 30 * 60000;
    return data.visits
      .flatMap((visit) => {
        const end = Date.parse(visit.when) + duration;
        if (visit.status !== 'Booked' || !Number.isFinite(end) || end > now)
          return [];
        return [
          {
            id: visit.id,
            when: visit.when,
            patient: visit.patientName,
            doctor: visit.doctorName,
            minutes: Math.floor((now - end) / 60000),
          },
        ];
      })
      .sort((a, b) => b.minutes - a.minutes);
  },
};
