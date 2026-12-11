import { column, instant } from '../format.js';

export default {
  id: 'specialty-capacity',
  title: 'Specialty availability',
  roles: ['patient', 'admin'],
  description:
    'Compare future openings across specialties and see how many doctors currently offer appointments.',
  empty: 'No specialties are listed in the doctor directory.',
  columns: [
    column('specialty', 'Specialty'),
    column('doctors', 'Listed doctors'),
    column('available', 'Doctors with openings'),
    column('open', 'Open slots'),
    column('first', 'Earliest opening', instant),
  ],
  rows(data, now) {
    const groups = new Map();
    const specialties = new Map();
    for (const doctor of data.doctors) {
      const specialty = doctor.specialty || 'Unspecified';
      specialties.set(doctor.id, specialty);
      const row = groups.get(specialty) || {
        id: specialty,
        specialty,
        doctors: 0,
        active: new Set(),
        open: 0,
        first: null,
      };
      row.doctors++;
      groups.set(specialty, row);
    }
    for (const slot of data.slots) {
      if (!slot.open || Date.parse(slot.when) <= now) continue;
      const row = groups.get(specialties.get(slot.doctor));
      if (!row) continue;
      row.active.add(slot.doctor);
      row.open++;
      if (!row.first || Date.parse(slot.when) < Date.parse(row.first))
        row.first = slot.when;
    }
    return [...groups.values()]
      .map(({ active, ...row }) => ({
        ...row,
        available: active.size,
      }))
      .sort(
        (a, b) => b.open - a.open || a.specialty.localeCompare(b.specialty),
      );
  },
};
