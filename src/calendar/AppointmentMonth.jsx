import React, { useMemo, useState } from 'react';
import { localDay, instant } from '../reports/format.js';
import {
  groupAppointments,
  monthGrid,
  monthLabel,
  shiftMonth,
  startOfMonth,
} from './month.js';
import './month.css';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function DayAgenda({ day, appointments }) {
  return (
    <section aria-label={'Appointments on ' + day}>
      <h4>{day}</h4>
      {!appointments.length ? (
        <p>No appointments for this date.</p>
      ) : (
        <ul className="calendar-agenda">
          {appointments.map((visit) => (
            <li key={visit.id}>
              <time dateTime={visit.when}>{instant(visit.when)}</time>
              <span>
                {visit.patient} · {visit.doctor}
              </span>
              <span>{visit.status}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AppointmentMonth({ rows }) {
  const [month, setMonth] = useState(() => startOfMonth(Date.now()));
  const [selected, setSelected] = useState(() => localDay(Date.now()));
  const byDay = useMemo(() => groupAppointments(rows), [rows]);
  const weeks = monthGrid(month);
  const today = localDay(Date.now());

  function navigate(next, nextSelection) {
    setMonth(startOfMonth(next));
    setSelected(nextSelection || localDay(startOfMonth(next)));
  }

  return (
    <details className="appointment-month">
      <summary>Appointment calendar</summary>
      <div className="actions">
        <button
          type="button"
          className="secondary"
          onClick={() => navigate(shiftMonth(month, -1))}
        >
          Previous month
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => navigate(Date.now(), today)}
        >
          Today
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => navigate(shiftMonth(month, 1))}
        >
          Next month
        </button>
      </div>
      <table className="month-grid">
        <caption aria-live="polite">{monthLabel(month)}</caption>
        <thead>
          <tr>
            {weekdays.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0].key}>
              {week.map((day) => (
                <td key={day.key}>
                  {day.inMonth && (
                    <button
                      type="button"
                      aria-current={day.key === today ? 'date' : undefined}
                      aria-pressed={day.key === selected}
                      aria-label={
                        day.key +
                        ', ' +
                        (byDay.get(day.key)?.length || 0) +
                        ' appointments'
                      }
                      onClick={() => setSelected(day.key)}
                    >
                      {day.day}
                      {byDay.has(day.key) && (
                        <small>{byDay.get(day.key).length}</small>
                      )}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <DayAgenda day={selected} appointments={byDay.get(selected) || []} />
    </details>
  );
}
