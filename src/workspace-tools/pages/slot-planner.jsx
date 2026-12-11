import React, { useState } from 'react';
import { api, time } from '../../api.js';
import { localDay } from '../../reports/format.js';
import { previewSlots, publishPreview } from '../scheduling/publish.js';

const days = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function Planner({ data, now, reload }) {
  const today = localDay(now);
  const [form, setForm] = useState({
    first: today,
    last: today,
    weekdays: [1, 2, 3, 4, 5],
    start: '09:00',
    end: '12:00',
  });
  const [preview, setPreview] = useState(null);
  const [submitted, setSubmitted] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setPreview(null);
    setSubmitted([]);
    setError('');
  }
  function toggle(day) {
    change(
      'weekdays',
      form.weekdays.includes(day)
        ? form.weekdays.filter((value) => value !== day)
        : [...form.weekdays, day],
    );
  }
  async function publish() {
    if (busy || !preview) return;
    setBusy(true);
    setError('');
    try {
      const done = new Set(
        submitted
          .filter((row) => row.state !== 'Failed')
          .map((row) => row.when),
      );
      const remaining = preview.rows.filter((row) => !done.has(row.when));
      const prior = submitted.filter((row) => row.state !== 'Failed');
      await publishPreview(
        remaining,
        (when) => api('slots', { when }),
        (batch) => setSubmitted([...prior, ...batch]),
      );
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  const updates = new Map(submitted.map((row) => [row.when, row]));
  const rows = (preview?.rows || []).map((row) => updates.get(row.when) || row);
  const count = rows.filter((row) =>
    ['Available to publish', 'Failed'].includes(row.state),
  ).length;
  return (
    <>
      <p>
        Preview recurring half-hour slots in local time before adding them to
        your availability.
      </p>
      <fieldset disabled={busy}>
        <legend>Schedule</legend>
        <label>
          First date
          <input
            type="date"
            value={form.first}
            onChange={(e) => change('first', e.target.value)}
          />
        </label>
        <label>
          Last date
          <input
            type="date"
            min={form.first || today}
            value={form.last}
            onChange={(e) => change('last', e.target.value)}
          />
        </label>
        <div className="actions">
          {days.map((day, index) => (
            <label key={day}>
              <input
                type="checkbox"
                checked={form.weekdays.includes(index)}
                onChange={() => toggle(index)}
              />
              {day}
            </label>
          ))}
        </div>
        <label>
          Start time
          <input
            type="time"
            step="1800"
            value={form.start}
            onChange={(e) => change('start', e.target.value)}
          />
        </label>
        <label>
          End time
          <input
            type="time"
            step="1800"
            value={form.end}
            onChange={(e) => change('end', e.target.value)}
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setSubmitted([]);
            setPreview(previewSlots(form, data, Date.now()));
          }}
        >
          Preview slots
        </button>
      </fieldset>
      {preview?.message && <p role="alert">{preview.message}</p>}
      {error && <p role="alert">{error}</p>}
      {rows.length > 0 && (
        <>
          <p role="status">{count} slots remaining to publish.</p>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Local start</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.when}>
                    <td>{time(row.when)}</td>
                    <td>
                      {row.state}
                      {row.message && ' · ' + row.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" disabled={busy || !count} onClick={publish}>
            {busy ? 'Publishing…' : 'Publish available slots'}
          </button>
        </>
      )}
    </>
  );
}

export default {
  id: 'slot-planner',
  title: 'Publish recurring availability',
  roles: ['doctor'],
  Screen: Planner,
};
