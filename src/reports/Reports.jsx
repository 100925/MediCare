import React, { useEffect, useState } from 'react';

import ReportExplorer from './ReportExplorer.jsx';

const modules = import.meta.glob('./definitions/*.js', {
  eager: true,
  import: 'default',
});
const catalog = Object.values(modules).sort((left, right) =>
  left.title.localeCompare(right.title),
);

function ReportTable({ report, rows }) {
  if (!rows.length) return <p>{report.empty}</p>;
  return (
    <div className="tablewrap">
      <table>
        <caption>{report.title}</caption>
        <thead>
          <tr>
            {report.columns.map((column) => (
              <th scope="col" key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {report.columns.map((column) => {
                const value = row[column.key];
                const display =
                  column.format && value != null ? column.format(value) : value;
                return <td key={column.key}>{display ?? '—'}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Reports({ data, now }) {
  const visible = catalog.filter((report) =>
    report.roles.includes(data.user.role),
  );
  const [selection, setSelection] = useState('');
  const report = visible.find((item) => item.id === selection) || visible[0];
  useEffect(() => {
    if (report) setSelection(report.id);
  }, [report]);
  if (!report) return <p>No reports are available for this account.</p>;
  const rows = report.rows(data, now);
  return (
    <section aria-label="Workspace reports">
      <label>
        Report
        <select
          value={report.id}
          onChange={(event) => setSelection(event.target.value)}
        >
          {visible.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <article key={report.id}>
        <h2>{report.title}</h2>
        <p>{report.description}</p>
        <ReportExplorer report={report} rows={rows}>
          {(view) =>
            rows.length > 0 && !view.rows.length ? (
              <p role="status">No rows match the current filters.</p>
            ) : (
              <ReportTable
                report={{ ...report, columns: view.columns }}
                rows={view.rows}
              />
            )
          }
        </ReportExplorer>
      </article>
    </section>
  );
}
