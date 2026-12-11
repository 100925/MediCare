import { column, currency, instant } from '../format.js';

export default {
  id: 'open-slots',
  title: 'Open appointments',
  roles: ['patient', 'doctor', 'admin'],
  description:
    'Available consultations grouped by doctor, with the earliest opening and the advertised fee.',
  empty: 'No future openings are available.',
  columns: [
    column('name', 'Doctor'),
    column('specialty', 'Specialty'),
    column('first', 'First opening', instant),
    column('count', 'Open slots'),
    column('fee', 'Consultation fee', currency),
  ],
  rows(data, now) {
    const byDoctor = new Map();
    for (const slot of data.slots) {
      if (!slot.open || Date.parse(slot.when) <= now) continue;
      const entry = byDoctor.get(slot.doctor) || { count: 0, first: slot.when };
      entry.count += 1;
      if (Date.parse(slot.when) < Date.parse(entry.first))
        entry.first = slot.when;
      byDoctor.set(slot.doctor, entry);
    }
    return data.doctors
      .flatMap((doctor) => {
        const entry = byDoctor.get(doctor.id);
        if (!entry) return [];
        return [
          {
            id: doctor.id,
            name: doctor.name,
            specialty: doctor.specialty,
            fee: doctor.fee,
            ...entry,
          },
        ];
      })
      .sort((a, b) => Date.parse(a.first) - Date.parse(b.first));
  },
};
