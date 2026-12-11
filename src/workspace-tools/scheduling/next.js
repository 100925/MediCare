export function nextVisits(visits, now, horizonDays) {
  const end = new Date(now);
  end.setDate(end.getDate() + horizonDays);
  return visits
    .filter((visit) => {
      const timestamp = Date.parse(visit.when);
      return (
        visit.status === 'Booked' &&
        timestamp >= now &&
        timestamp < end.getTime()
      );
    })
    .sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
}

export function localAgenda(visits) {
  const groups = new Map();
  for (const visit of visits) {
    const label = new Date(visit.when).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(visit);
  }
  return [...groups];
}
