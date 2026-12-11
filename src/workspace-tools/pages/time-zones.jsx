import React, { useMemo, useState } from 'react';
import { convertVisit, supportedZones } from '../time/zones.js';
import { time } from '../../api.js';

function ZoneDetails({ label, result }) {
  return (
    <section>
      <h3>{label}</h3>
      <p>{result.zone}</p>
      <dl>
        <dt>Starts</dt>
        <dd>{result.start}</dd>
        <dt>Ends</dt>
        <dd>{result.end}</dd>
      </dl>
    </section>
  );
}

function ZoneConverter({ data }) {
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const zones = useMemo(() => supportedZones(localZone), [localZone]);
  const [other, setOther] = useState(
    localZone === 'UTC' ? 'Asia/Kolkata' : 'UTC',
  );
  const [chosen, setChosen] = useState('');
  const bookings = data.visits.filter((visit) => visit.status === 'Booked');
  const visit = bookings.find((row) => row.id === chosen) || bookings[0];
  if (!visit)
    return <p>Book an appointment to compare its time across locations.</p>;
  const comparison = convertVisit(visit, localZone, other);
  return (
    <>
      <label>
        Appointment
        <select
          value={visit.id}
          onChange={(event) => setChosen(event.target.value)}
        >
          {bookings.map((row) => (
            <option key={row.id} value={row.id}>
              {time(row.when)} · {row.doctorName} · {row.patientName}
            </option>
          ))}
        </select>
      </label>
      <label>
        Compare with time zone
        <select
          value={other}
          onChange={(event) => setOther(event.target.value)}
        >
          {zones.map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </select>
      </label>
      {comparison && (
        <div aria-live="polite">
          <p>
            UTC appointment time:{' '}
            <time dateTime={comparison.utc}>{comparison.utc}</time>
          </p>
          <ZoneDetails label="Your local time" result={comparison.local} />
          <ZoneDetails label="Comparison time" result={comparison.other} />
          <p>
            {comparison.dayDifference === 0
              ? 'Both start on the same calendar date.'
              : comparison.dayDifference < 0
                ? 'The comparison location is on an earlier date.'
                : 'The comparison location is on a later date.'}
          </p>
        </div>
      )}
    </>
  );
}

export default {
  id: 'time-zones',
  title: 'Appointment time zone converter',
  roles: ['patient', 'doctor', 'admin'],
  Screen: ZoneConverter,
};
