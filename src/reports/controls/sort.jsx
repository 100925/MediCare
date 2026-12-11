import React from 'react';
import { orderRows } from '../tools/sort.js';

export default {
  id: 'sort',
  order: 60,
  initial: { key: '', direction: 'asc' },
  Panel({ value, change, report }) {
    return (
      <fieldset>
        <legend>Report order</legend>
        <label>
          Sort by
          <select
            value={value.key}
            onChange={(e) => change({ ...value, key: e.target.value })}
          >
            <option value="">Default order</option>
            {report.columns.map((column) => (
              <option key={column.key} value={column.key}>
                {column.label}
              </option>
            ))}
          </select>
        </label>
        {value.key && (
          <label>
            Direction
            <select
              value={value.direction}
              onChange={(event) =>
                change({ ...value, direction: event.target.value })
              }
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
        )}
      </fieldset>
    );
  },
  apply(view, value) {
    return { ...view, rows: orderRows(view.rows, value.key, value.direction) };
  },
};
