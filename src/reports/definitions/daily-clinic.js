import { column, instant, localDay } from '../format.js';

export default {
  id: 'daily-clinic',
  title: 'Clinic day sheet',
  roles: ['doctor', 'admin'],
  description:
    'A daily count of booked, cancelled and completed appointments, with the first and last appointment time.',
  empty: 'No clinic days have been recorded.',
  columns: [
    column('day', 'Local date'),
    column('booked', 'Booked'),
    column('completed', 'Completed'),
    column('cancelled', 'Cancelled'),
    column('first', 'First visit', instant),
    column('last', 'Last visit', instant),
  ],
  rows(data, now) {
    const days = new Map();
    for (const visit of data.visits) {
      const day = localDay(visit.when);
      const row = days.get(day) || {
        id: day,
        day,
        booked: 0,
        completed: 0,
        cancelled: 0,
        first: visit.when,
        last: visit.when,
      };
      if (visit.status === 'Booked') row.booked++;
      if (visit.status === 'Completed') row.completed++;
      if (visit.status === 'Cancelled') row.cancelled++;
      if (Date.parse(visit.when) < Date.parse(row.first))
        row.first = visit.when;
      if (Date.parse(visit.when) > Date.parse(row.last)) row.last = visit.when;
      days.set(day, row);
    }
    return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
  },
};
