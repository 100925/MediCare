import { localDay } from '../reports/format.js';

export function startOfMonth(value) {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
}

export function shiftMonth(value, count) {
  const date = startOfMonth(value);
  date.setMonth(date.getMonth() + count);
  return date;
}

export function monthGrid(value, weekStartsOn = 1) {
  const month = startOfMonth(value);
  const start = new Date(month);
  const offset = (start.getDay() - weekStartsOn + 7) % 7;
  start.setDate(start.getDate() - offset);
  const end = shiftMonth(month, 1);
  const weeks = [];
  const cursor = new Date(start);
  do {
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push({
        key: localDay(cursor),
        day: cursor.getDate(),
        inMonth: cursor.getMonth() === month.getMonth(),
      });
      // Advance the local calendar, including across time zone offset changes.
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(days);
  } while (cursor < end);
  return weeks;
}

export function groupAppointments(rows) {
  const byDay = new Map();
  for (const row of rows) {
    if (!Number.isFinite(Date.parse(row.when))) continue;
    const key = localDay(row.when);
    const day = byDay.get(key) || [];
    day.push(row);
    byDay.set(key, day);
  }
  for (const day of byDay.values()) {
    day.sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
  }
  return byDay;
}

export function monthLabel(date) {
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}
