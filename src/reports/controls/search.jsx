import React from 'react';
import { displayValue } from '../ReportExplorer.jsx';

function normalize(value) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

function matches(row, columns, terms) {
  const values = columns.map((column) => normalize(displayValue(column, row)));
  return terms.every((term) => values.some((value) => value.includes(term)));
}

export default {
  id: 'search',
  order: 10,
  initial: '',
  Panel({ value, change }) {
    return (
      <label>
        Search this report
        <input
          type="search"
          placeholder="Enter names, dates or amounts"
          value={value}
          onChange={(event) => change(event.target.value)}
        />
      </label>
    );
  },
  apply(view, query) {
    const terms = normalize(query.trim()).split(/\s+/u).filter(Boolean);
    if (!terms.length) return view;
    return {
      ...view,
      rows: view.rows.filter((row) => matches(row, view.columns, terms)),
    };
  },
};
