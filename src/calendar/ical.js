// Calendar files are generated locally from the signed-in user's visible rows.
const encoder = new TextEncoder();
const minute = 60000;

export function escapeCalendarText(value) {
  return String(value ?? '')
    .replaceAll('\\', '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replaceAll(',', '\\,')
    .replaceAll(';', '\\;');
}

export function foldCalendarLine(line) {
  const parts = [];
  let part = '';
  let length = 0;
  for (const point of line) {
    const bytes = encoder.encode(point).length;
    if (length + bytes > 75) {
      parts.push(part);
      part = ' ';
      length = 1;
    }
    part += point;
    length += bytes;
  }
  parts.push(part);
  return parts.join('\r\n');
}

function timestamp(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()))
    throw new RangeError('Invalid calendar date');
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

function eventLines(visit, stamp, includeDoctor) {
  const start = Date.parse(visit.when);
  if (!Number.isFinite(start) || !visit.id) return [];
  const title =
    includeDoctor && visit.doctor
      ? 'Consultation with ' + visit.doctor
      : 'Consultation';
  const uid = escapeCalendarText(visit.id) + '@medicare.local';
  return [
    'BEGIN:VEVENT',
    'UID:' + uid,
    'DTSTAMP:' + stamp,
    'DTSTART:' + timestamp(start),
    'DTEND:' + timestamp(start + 30 * minute),
    'SUMMARY:' + escapeCalendarText(title),
    'CLASS:PRIVATE',
    'STATUS:CONFIRMED',
    'END:VEVENT',
  ];
}

export function appointmentCalendar(rows, options = {}) {
  const stamp = timestamp(options.generatedAt ?? Date.now());
  const emitted = new Set();
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MediCare//Appointment calendar//EN',
    'CALSCALE:GREGORIAN',
  ];
  for (const visit of rows) {
    if (visit.status !== 'Booked' || emitted.has(visit.id)) continue;
    const event = eventLines(visit, stamp, options.includeDoctor === true);
    if (!event.length) continue;
    emitted.add(visit.id);
    lines.push(...event);
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldCalendarLine).join('\r\n') + '\r\n';
}
