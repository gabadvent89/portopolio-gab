export function escapeHTML(value = '') {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

export function safeExternalUrl(value = '') {
  if (!value || typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) return '';
    return url.href;
  } catch {
    return '';
  }
}

export function splitLines(value = '') {
  return String(value ?? '').split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' }).format(date);
}

export function formatDateRange(startDate, endDate, isCurrent = false) {
  const start = formatDate(startDate);
  const end = isCurrent ? 'Sekarang' : formatDate(endDate);
  if (!start && !end) return 'Periode belum diisi';
  if (!start) return end;
  if (!end) return start;
  return `${start} – ${end}`;
}

export function getInitials(value = '') {
  return String(value).trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'P';
}

export function safeFileName(value = '') {
  return String(value).normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'file';
}
