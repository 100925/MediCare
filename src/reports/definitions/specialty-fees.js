import { column, currency } from '../format.js';

export default {
  id: 'specialty-fees',
  title: 'Specialty fee comparison',
  roles: ['patient', 'admin'],
  description:
    'Compare the minimum, median and maximum advertised consultation fees within each specialty.',
  empty: 'No specialties have advertised fees.',
  columns: [
    column('specialty', 'Specialty'),
    column('count', 'Doctors'),
    column('low', 'Lowest', currency),
    column('median', 'Median', currency),
    column('high', 'Highest', currency),
  ],
  rows(data, now) {
    const groups = new Map();
    for (const doctor of data.doctors) {
      if (!Number.isFinite(doctor.fee)) continue;
      const specialty = doctor.specialty || 'Unspecified';
      const group = groups.get(specialty) || [];
      group.push(doctor.fee);
      groups.set(specialty, group);
    }
    return [...groups]
      .map(([specialty, fees]) => {
        fees.sort((a, b) => a - b);
        const lower = Math.floor((fees.length - 1) / 2);
        const upper = Math.floor(fees.length / 2);
        return {
          id: specialty,
          specialty,
          count: fees.length,
          low: fees[0],
          high: fees.at(-1),
          median: (fees[lower] + fees[upper]) / 2,
        };
      })
      .sort((a, b) => a.specialty.localeCompare(b.specialty));
  },
};
