const base = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
export async function api(route, data, download = false) {
  const token = sessionStorage.getItem('medicare-token');
  const res = await fetch(base + '/api/' + route, {
    method: data ? 'POST' : 'GET',
    headers: {
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!res.ok) {
    const result = await res.json().catch(() => ({}));
    throw Object.assign(new Error(result.error || 'Request failed.'), {
      status: res.status,
    });
  }
  return download ? res.blob() : res.json();
}
export const time = (iso) =>
  new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
export const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
