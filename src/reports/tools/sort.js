const compareText = new Intl.Collator(undefined, {
  sensitivity: 'base',
  numeric: true,
});

function missing(value) {
  return (
    value == null ||
    value === '' ||
    (typeof value === 'number' && !Number.isFinite(value))
  );
}

export function orderRows(rows, key, direction) {
  if (!key) return rows;
  const ascending = direction !== 'desc';
  return [...rows].sort((left, right) => {
    const a = left[key];
    const b = right[key];
    // Leave missing values at the end in both directions.
    if (missing(a)) return missing(b) ? 0 : 1;
    if (missing(b)) return -1;
    const difference =
      typeof a === 'number' && typeof b === 'number'
        ? a - b
        : compareText.compare(String(a), String(b));
    return ascending ? difference : -difference;
  });
}
