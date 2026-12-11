import { column } from '../format.js';

export default {
  id: 'doctor-utilization',
  title: 'Doctor schedule utilization',
  roles: ['doctor', 'admin'],
  description:
    'Compare upcoming booked consultations with published open slots. Closed and past slots are excluded.',
  empty: 'There are no scheduled future consultations or openings.',
  columns: [
    column('name', 'Doctor'),
    column('booked', 'Booked'),
    column('open', 'Open'),
    column('capacity', 'Published capacity'),
    column('percent', 'Booked (%)'),
  ],
  rows(data, now) {
    const doctors = new Map(
      data.doctors.map((doctor) => [
        doctor.id,
        { id: doctor.id, name: doctor.name, booked: 0, open: 0 },
      ]),
    );
    for (const visit of data.visits) {
      if (visit.status !== 'Booked' || Date.parse(visit.when) <= now) continue;
      const row = doctors.get(visit.doctor);
      if (row) row.booked++;
    }
    for (const slot of data.slots) {
      if (!slot.open || Date.parse(slot.when) <= now) continue;
      const row = doctors.get(slot.doctor);
      if (row) row.open++;
    }
    return [...doctors.values()]
      .filter(
        (row) =>
          (data.user.role === 'admin' || row.id === data.user.id) &&
          row.booked + row.open > 0,
      )
      .map((row) => {
        const capacity = row.booked + row.open;
        return {
          ...row,
          capacity,
          percent: Math.round((100 * row.booked) / capacity),
        };
      })
      .sort((a, b) => b.percent - a.percent || a.name.localeCompare(b.name));
  },
};
