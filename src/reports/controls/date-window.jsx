import React from 'react';
import { dateFields, withinDates } from '../tools/dates.js';

export default {
  id: 'date-window',
  order: 20,
  initial: { key: '', start: '', end: '' },
  supports: (report) => dateFields(report).length > 0,
  Panel({ report, value, change }) {
    const fields = dateFields(report);
    const key = value.key || fields[0].key;
    const invalid = value.start && value.end && value.start > value.end;
    return (
      <details>
        <summary>Filter by date</summary>
        <fieldset>
          <legend>Date range</legend>
          <label>
            Date field
            <select
              value={key}
              onChange={(event) =>
                change({ ...value, key: event.target.value })
              }
            >
              {fields.map((field) => (
                <option key={field.key} value={field.key}>
                  {field.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            From
            <input
              type="date"
              value={value.start}
              max={value.end || undefined}
              onChange={(event) =>
                change({ ...value, start: event.target.value })
              }
            />
          </label>
          <label>
            Through
            <input
              type="date"
              value={value.end}
              min={value.start || undefined}
              onChange={(event) =>
                change({ ...value, end: event.target.value })
              }
            />
          </label>
          {invalid && (
            <p role="alert">Choose an end date on or after the start date.</p>
          )}
          <button
            type="button"
            className="secondary"
            onClick={() => change({ key, start: '', end: '' })}
          >
            Clear dates
          </button>
        </fieldset>
      </details>
    );
  },
  apply(view, value, report) {
    const key = value.key || dateFields(report)[0].key;
    return {
      ...view,
      rows: withinDates(view.rows, key, value.start, value.end),
    };
  },
};
