export function pageWindow(total, requested, size) {
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, Math.max(1, requested));
  const offset = (page - 1) * size;
  return {
    page,
    pages,
    offset,
    first: total ? offset + 1 : 0,
    last: Math.min(total, offset + size),
  };
}
