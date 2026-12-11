import { column } from '../format.js';

export default {
  id: 'doctor-feedback',
  title: 'Patient feedback by doctor',
  roles: ['doctor', 'admin'],
  description:
    'Review rating count, average score and rating range for completed visits with feedback.',
  empty: 'No completed visits have received ratings.',
  columns: [
    column('name', 'Doctor'),
    column('count', 'Reviews'),
    column('average', 'Mean rating'),
    column('low', 'Lowest rating'),
    column('high', 'Highest rating'),
  ],
  rows(data, now) {
    const groups = new Map();
    for (const visit of data.visits) {
      const rating = visit.feedback?.rating;
      if (
        visit.status !== 'Completed' ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5
      )
        continue;
      const group = groups.get(visit.doctor) || {
        id: visit.doctor,
        name: visit.doctorName,
        sum: 0,
        count: 0,
        low: 5,
        high: 1,
      };
      group.count++;
      group.sum += rating;
      group.low = Math.min(group.low, rating);
      group.high = Math.max(group.high, rating);
      groups.set(visit.doctor, group);
    }
    return [...groups.values()]
      .map(({ sum, ...row }) => ({
        ...row,
        average: Math.round((sum / row.count) * 10) / 10,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  },
};
