export function fragmentId(href) {
  if (!href?.startsWith('#')) return null;
  try {
    const id = decodeURIComponent(href.slice(1));
    return id && !/[\s\u0000-\u001f\u007f]/u.test(id) ? id : null;
  } catch {
    return null;
  }
}
