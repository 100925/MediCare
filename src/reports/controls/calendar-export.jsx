import React, { useState } from 'react';
import { appointmentCalendar } from '../../calendar/ical.js';

function CalendarExport({ view }) {
  const [includeDoctor, setIncludeDoctor] = useState(false);
  const bookings = view.rows.filter((row) => row.status === 'Booked');
  function download() {
    const content = appointmentCalendar(bookings, { includeDoctor });
    const url = URL.createObjectURL(
      new Blob([content], { type: 'text/calendar;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download =
      'medicare-appointments-' + new Date().toISOString().slice(0, 10) + '.ics';
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
  return (
    <details>
      <summary>Export appointments to a calendar</summary>
      <p>
        Import this file into your calendar app. It includes booked visits in
        the filtered report.
      </p>
      <label>
        <input
          type="checkbox"
          checked={includeDoctor}
          onChange={(event) => setIncludeDoctor(event.target.checked)}
        />
        Include doctor names in event titles
      </label>
      <button
        className="secondary"
        type="button"
        disabled={!bookings.length}
        onClick={download}
      >
        Download calendar ({bookings.length})
      </button>
    </details>
  );
}

export default {
  id: 'calendar-export',
  order: 80,
  supports: (report) => report.id === 'appointment-ledger',
  Panel: CalendarExport,
};
