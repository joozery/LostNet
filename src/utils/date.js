export function toDate(val) {
  if (!val) return null;

  if (typeof val === 'object' && val.seconds) {
    return new Date(val.seconds * 1000);
  }

  if (typeof val === 'number') {
    return new Date(val);
  }

  const d = new Date(val);
  return isNaN(d) ? null : d;
}

export function formatDMY(date) {
  if (!date) return '—';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}
