// All conversions use the appointment instant, so DST is resolved by Intl for that date.
const suggestedZones = [
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Dubai',
  'Europe/London',
  'Europe/Paris',
  'Australia/Sydney',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'UTC',
];

export function supportedZones(localZone) {
  const candidates = new Set([localZone, ...suggestedZones].filter(Boolean));
  if (typeof Intl.supportedValuesOf === 'function') {
    for (const zone of Intl.supportedValuesOf('timeZone')) candidates.add(zone);
  }
  return [...candidates]
    .filter((zone) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: zone });
        return true;
      } catch {
        return false;
      }
    })
    .sort();
}

function calendarParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );
  return Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
  );
}

export function convertVisit(visit, localZone, otherZone) {
  const date = new Date(visit.when);
  if (!Number.isFinite(date.getTime())) return null;
  const end = new Date(date.getTime() + 30 * 60000);
  const describe = (timeZone) => {
    const formatter = new Intl.DateTimeFormat('en-IN', {
      timeZone,
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });
    return {
      zone: timeZone,
      start: formatter.format(date),
      end: formatter.format(end),
    };
  };
  const dayDifference =
    (calendarParts(date, otherZone) - calendarParts(date, localZone)) /
    86400000;
  return {
    local: describe(localZone),
    other: describe(otherZone),
    dayDifference,
    utc: date.toISOString(),
  };
}
