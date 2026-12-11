import { column, instant } from '../format.js';

export default {
  id: 'slot-blocks',
  title: 'Consecutive openings',
  roles: ['patient', 'doctor', 'admin'],
  description:
    'Find uninterrupted runs of half-hour openings for the same doctor.',
  empty: 'No future open appointment blocks are available.',
  columns: [
    column('doctor', 'Doctor'),
    column('start', 'From', instant),
    column('end', 'Through', instant),
    column('count', 'Slots'),
    column('minutes', 'Minutes available'),
  ],
  rows(data, now) {
    const names = new Map(
      data.doctors.map((doctor) => [doctor.id, doctor.name]),
    );
    const doctors = new Map();
    for (const slot of data.slots) {
      if (!slot.open || Date.parse(slot.when) <= now) continue;
      const starts = doctors.get(slot.doctor) || new Set();
      starts.add(Date.parse(slot.when));
      doctors.set(slot.doctor, starts);
    }
    const blocks = [];
    const duration = 30 * 60000;
    for (const [doctor, starts] of doctors) {
      let block;
      for (const start of [...starts].sort((a, b) => a - b)) {
        if (!block || Date.parse(block.end) !== start) {
          block = {
            id: doctor + '/' + start,
            doctor: names.get(doctor) || doctor,
            start: new Date(start).toISOString(),
            count: 0,
            minutes: 0,
          };
          blocks.push(block);
        }
        block.count++;
        block.minutes += 30;
        block.end = new Date(start + duration).toISOString();
      }
    }
    return blocks.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  },
};
