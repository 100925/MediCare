import { column, currency, instant } from '../format.js';

export default {
  id: 'visit-continuity',
  title: 'Patient visit history by doctor',
  roles: ['patient'],
  description:
    'See how often you have seen each doctor, your most recent completed visit and your next appointment.',
  empty: 'No care relationships have been recorded.',
  columns: [
    column('doctor', 'Doctor'),
    column('completed', 'Completed visits'),
    column('last', 'Last completed', instant),
    column('next', 'Next booking', instant),
    column('paid', 'Fees paid', currency),
  ],
  rows(data, now) {
    const groups = new Map();
    for (const visit of data.visits) {
      if (visit.status === 'Cancelled') continue;
      const group = groups.get(visit.doctor) || {
        id: visit.doctor,
        doctor: visit.doctorName,
        completed: 0,
        last: null,
        next: null,
        paid: 0,
      };
      if (visit.status === 'Completed') {
        group.completed++;
        if (!group.last || Date.parse(visit.when) > Date.parse(group.last))
          group.last = visit.when;
      }
      if (
        visit.status === 'Booked' &&
        Date.parse(visit.when) >= now &&
        (!group.next || Date.parse(visit.when) < Date.parse(group.next))
      )
        group.next = visit.when;
      if (visit.invoice?.paid) group.paid += visit.fee;
      groups.set(visit.doctor, group);
    }
    return [...groups.values()].sort(
      (a, b) => b.completed - a.completed || a.doctor.localeCompare(b.doctor),
    );
  },
};
