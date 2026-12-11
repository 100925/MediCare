import React, { useState } from 'react';

const modules = import.meta.glob('./controls/*.jsx', {
  eager: true,
  import: 'default',
});
const controls = Object.values(modules).sort((a, b) => a.order - b.order);

export function displayValue(column, row) {
  const raw = row[column.key];
  if (raw == null) return '';
  return String(column.format ? column.format(raw) : raw);
}

export default function ReportExplorer({ report, rows, children }) {
  const available = controls.filter(
    (control) => !control.supports || control.supports(report),
  );
  const [settings, setSettings] = useState({});
  function update(id, value) {
    setSettings((current) => ({ ...current, [id]: value }));
  }
  let view = { rows, columns: report.columns };
  const panels = [];
  for (const control of available) {
    const value = settings[control.id] ?? control.initial;
    const change = (next) => update(control.id, next);
    const Panel = control.Panel;
    panels.push(
      <Panel
        key={control.id}
        report={report}
        source={rows}
        view={view}
        value={value}
        change={change}
      />,
    );
    if (control.apply) view = control.apply(view, value, report);
  }
  return (
    <>
      <div className="report-controls">{panels}</div>
      {Object.keys(settings).length > 0 && (
        <button
          type="button"
          className="secondary"
          onClick={() => setSettings({})}
        >
          Reset report controls
        </button>
      )}
      {children(view)}
    </>
  );
}
