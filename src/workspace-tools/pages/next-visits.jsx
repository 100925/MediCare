import React, { useState } from 'react';
import { nextVisits, localAgenda } from '../scheduling/next.js';
import { time, money } from '../../api.js';

function Agenda({ data, now }) {
  const [days, setDays] = useState(7);
  const upcoming = nextVisits(data.visits, now, days);
  const groups = localAgenda(upcoming);
  return (
    <>
      <label>
        Show appointments in the next
        <select
          value={days}
          onChange={(event) => setDays(Number(event.target.value))}
        >
          <option value={1}>24 hours by local clock</option>
          <option value={2}>2 days</option>
          <option value={7}>7 days</option>
          <option value={14}>14 days</option>
          <option value={30}>30 days</option>
        </select>
      </label>
      {!groups.length && <p>No booked appointments in this period.</p>}
      {groups.map(([label, visits]) => (
        <section key={label}>
          <h3>{label}</h3>
          <ol>
            {visits.map((visit) => (
              <li key={visit.id}>
                <strong>{time(visit.when)}</strong>
                <p>
                  {visit.patientName} · {visit.doctorName} · {money(visit.fee)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

export default {
  id: 'next-visits',
  title: 'Upcoming visit agenda',
  roles: ['patient', 'doctor', 'admin'],
  Screen: Agenda,
};
