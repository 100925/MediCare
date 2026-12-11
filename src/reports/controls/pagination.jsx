import React from 'react';
import { pageWindow } from '../tools/paging.js';

export default {
  id: 'pagination',
  order: 100,
  initial: { page: 1, size: 25 },
  Panel({ view, value, change }) {
    const total = view.rows.length;
    if (!total) return null;
    const window = pageWindow(total, value.page, value.size);
    return (
      <nav aria-label="Report pages">
        <label>
          Rows per page
          <select
            value={value.size}
            onChange={(event) =>
              change({ page: 1, size: Number(event.target.value) })
            }
          >
            {[10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <span aria-live="polite">
          {window.first}–{window.last} of {total}
        </span>
        {window.pages > 1 && (
          <div className="actions">
            <button
              type="button"
              disabled={window.page === 1}
              onClick={() => change({ ...value, page: 1 })}
            >
              First page
            </button>
            <button
              type="button"
              disabled={window.page === window.pages}
              onClick={() => change({ ...value, page: window.pages })}
            >
              Last page
            </button>
            <button
              type="button"
              className="secondary"
              disabled={window.page === 1}
              onClick={() => change({ ...value, page: window.page - 1 })}
            >
              Previous page
            </button>
            <button
              type="button"
              className="secondary"
              disabled={window.page === window.pages}
              onClick={() => change({ ...value, page: window.page + 1 })}
            >
              Next page
            </button>
          </div>
        )}
      </nav>
    );
  },
  apply(view, value) {
    const window = pageWindow(view.rows.length, value.page, value.size);
    return { ...view, rows: view.rows.slice(window.offset, window.last) };
  },
};
