import React from 'react';
import { downloadCsv } from '../tools/csv.js';

export default {
  id: 'export-csv',
  order: 85,
  Panel({ report, view }) {
    return (
      <button
        type="button"
        className="secondary"
        disabled={!view.rows.length}
        onClick={() => downloadCsv(report, view)}
      >
        Download filtered CSV
      </button>
    );
  },
};
