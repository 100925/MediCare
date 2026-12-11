function cell(value) {
  let text = value == null ? '' : String(value);
  // Spreadsheet software interprets leading formula operators when opening CSV.
  if (typeof value !== 'number' && /^[\s]*[=+@-]/.test(text)) text = "'" + text;
  if (/[",\r\n]/.test(text)) return '"' + text.replaceAll('"', '""') + '"';
  return text;
}

export function reportCsv(columns, rows) {
  const header = columns.map((column) => cell(column.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((column) => cell(row[column.key])).join(','),
  );
  return '\uFEFF' + [header, ...lines].join('\r\n') + '\r\n';
}

export function downloadCsv(report, view) {
  const text = reportCsv(view.columns, view.rows);
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = report.id + '.csv';
  link.href = url;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
