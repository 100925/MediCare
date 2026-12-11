import { instant, localDay } from '../format.js';

export function dateFields(report) {
  return report.columns.filter(
    (column) => column.format === instant || column.key === 'day',
  );
}

export function withinDates(rows, key, start, end) {
  if (!key || (!start && !end)) return rows;
  return rows.filter((row) => {
    const raw = row[key];
    if (!raw) return false;
    const text = String(raw);
    // A local day string must not be converted through UTC midnight.
    let day = text;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      if (!Number.isFinite(Date.parse(text))) return false;
      day = localDay(text);
    }
    return (!start || day >= start) && (!end || day <= end);
  });
}
