import { column, currency, instant } from '../format.js';

export default {
  id: 'missing-feedback',
  title: 'Visits awaiting feedback',
  roles: ['patient'],
  description: 'Completed visits you can still rate from your appointments.',
  empty:
    'All completed visits have feedback, or you have no completed visits yet.',
  columns: [
    column('when', 'Visit time', instant),
    column('doctor', 'Doctor'),
    column('fee', 'Consultation fee', currency),
    column('days', 'Days since visit'),
  ],
  rows(data, now) {
    return data.visits
      .filter((visit) => visit.status === 'Completed' && !visit.feedback)
      .map((visit) => ({
        id: visit.id,
        when: visit.when,
        doctor: visit.doctorName,
        fee: visit.fee,
        days: Math.max(
          0,
          Math.floor((now - Date.parse(visit.when)) / 86400000),
        ),
      }))
      .sort((a, b) => Date.parse(b.when) - Date.parse(a.when));
  },
};
