import { column, currency } from '../format.js';

export default {
  id: 'unused-doctor-capacity',
  title: 'Doctors without upcoming openings',
  roles: ['admin'],
  description:
    'List directory doctors who currently have no bookable future slot.',
  empty: 'No matching records.',
  columns: [
    column('name', 'Doctor'),
    column('specialty', 'Specialty'),
    column('fee', 'Consultation fee', currency),
  ],
  rows(data, now) {
    const available = new Set(
      data.slots
        .filter((slot) => slot.open && Date.parse(slot.when) > now)
        .map((slot) => slot.doctor),
    );
    return data.doctors
      .filter((doctor) => !available.has(doctor.id))
      .sort((a, b) => a.name.localeCompare(b.name));
  },
};
