import { localDay } from '../../reports/format.js';

const maxDays = 35;
const maxSlots = 100;
const halfHour = 30;

function readDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const [year, month, day] = text.split('-').map(Number);
  const value = new Date(year, month - 1, day, 12);
  return localDay(value) === text ? value : null;
}

function readMinutes(text) {
  if (!/^([01]\d|2[0-3]):(00|30)$/.test(text)) return null;
  const [hour, minute] = text.split(':').map(Number);
  return hour * 60 + minute;
}

function occupiedTimes(data) {
  const occupied = new Set();
  for (const slot of data.slots) {
    if (slot.doctor === data.user.id) occupied.add(Date.parse(slot.when));
  }
  for (const visit of data.visits) {
    if (visit.doctor === data.user.id && visit.status !== 'Cancelled') {
      occupied.add(Date.parse(visit.when));
    }
  }
  return occupied;
}

export function previewSlots(form, data, now) {
  const first = readDate(form.first);
  const last = readDate(form.last);
  const start = readMinutes(form.start);
  const end = readMinutes(form.end);
  const invalid = (message) => ({ message, rows: [] });
  if (!first || !last || last < first) {
    return invalid('Choose a valid start date and an end date on or after it.');
  }
  const limit = new Date(first);
  limit.setDate(limit.getDate() + maxDays - 1);
  if (last > limit) return invalid('Choose a range of up to 35 days.');
  if (start == null || end == null || end <= start) {
    return invalid('Choose a half-hour start and a later half-hour end.');
  }
  if (!form.weekdays.length) return invalid('Select at least one weekday.');
  const occupied = occupiedTimes(data);
  const rows = [];
  for (
    const day = new Date(first);
    day <= last;
    day.setDate(day.getDate() + 1)
  ) {
    if (!form.weekdays.includes(day.getDay())) continue;
    for (let minutes = start; minutes < end; minutes += halfHour) {
      const date = new Date(day);
      date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
      if (date.getHours() * 60 + date.getMinutes() !== minutes) continue;
      const when = date.toISOString();
      const state =
        date.getTime() <= now
          ? 'Past'
          : occupied.has(date.getTime())
            ? 'Already scheduled'
            : 'Available to publish';
      rows.push({ when, state });
      if (rows.length > maxSlots)
        return invalid('Reduce the range to at most 100 slots per preview.');
    }
  }
  if (!rows.length)
    return invalid('The selected dates contain none of the selected weekdays.');
  return { message: '', rows };
}

export async function publishPreview(rows, publish, onProgress) {
  const results = [];
  for (const row of rows) {
    if (row.state !== 'Available to publish') continue;
    let state;
    try {
      await publish(row.when);
      state = 'Published';
    } catch (error) {
      if (error.status === 409) state = 'Already scheduled';
      else {
        results.push({ ...row, state: 'Failed', message: error.message });
        onProgress([...results]);
        break;
      }
    }
    results.push({ ...row, state });
    onProgress([...results]);
  }
  return results;
}
