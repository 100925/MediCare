import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appointmentCalendar,
  escapeCalendarText,
  foldCalendarLine,
} from '../src/calendar/ical.js';

const generatedAt = '2029-12-01T10:05:00Z';
const visit = {
  id: 'unique-visit',
  patient: 'Fictional patient',
  doctor: 'Example doctor',
  when: '2030-01-01T01:00:00+05:30',
  status: 'Booked',
};

test('export a 30-minute event in UTC, including across a date boundary', () => {
  const calendar = appointmentCalendar([visit], { generatedAt });
  const lines = calendar.split('\r\n');
  assert.ok(lines.includes('DTSTART:20291231T193000Z'));
  assert.ok(lines.includes('DTEND:20291231T200000Z'));
  assert.ok(lines.includes('DTSTAMP:20291201T100500Z'));
  assert.ok(lines.includes('UID:unique-visit@medicare.local'));
  assert.ok(lines.includes('CLASS:PRIVATE'));
  assert.ok(lines.includes('SUMMARY:Consultation'));
  assert.ok(!calendar.includes(visit.patient));
  assert.ok(!calendar.includes(visit.doctor));
  assert.ok(calendar.endsWith('END:VCALENDAR\r\n'));
});

test('include only unique valid active bookings', () => {
  const rows = [
    visit,
    visit,
    { ...visit, id: 'cancelled', status: 'Cancelled' },
    { ...visit, id: 'closed', status: 'Completed' },
    { ...visit, id: 'bad', when: 'unknown' },
  ];
  const result = appointmentCalendar(rows, {
    generatedAt,
    includeDoctor: true,
  });
  assert.equal(result.split('BEGIN:VEVENT').length - 1, 1);
  assert.ok(result.includes('SUMMARY:Consultation with Example doctor'));
});

test('escape clinical display names as single calendar text values', () => {
  assert.equal(escapeCalendarText('A, B; C\r\nD\\E'), 'A\\, B\\; C\\nD\\\\E');
});

test('fold UTF-8 text without splitting characters or exceeding 75 bytes', () => {
  const line = 'SUMMARY:' + '₹🩺'.repeat(30);
  const physical = foldCalendarLine(line).split('\r\n');
  assert.ok(physical.length > 1);
  for (const part of physical) assert.ok(Buffer.byteLength(part) <= 75);
  assert.ok(physical.slice(1).every((part) => part.startsWith(' ')));
  assert.equal(physical.join('').replaceAll(' ', ''), line);
});
