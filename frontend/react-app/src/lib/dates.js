const pad = (value) => String(value).padStart(2, '0');

/** Local calendar day key, e.g. 2026-12-10 */
export function toDayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function shiftDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

/** Value compatible with <input type="datetime-local"> */
export function atTime(hour, minute = 0, date = new Date()) {
  const target = new Date(date);
  target.setHours(hour, minute, 0, 0);
  return `${toDayKey(target)}T${pad(hour)}:${pad(minute)}`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDeadline(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function weekdayShort(dayKey) {
  return new Date(`${dayKey}T00:00:00`).toLocaleDateString([], { weekday: 'short' });
}

export function shortDate(dayKey) {
  return new Date(`${dayKey}T00:00:00`).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function recentDayKeys(count, from = new Date()) {
  return Array.from({ length: count }, (_, index) => toDayKey(shiftDays(from, index - (count - 1))));
}

export function isPastDeadline(iso, now = Date.now()) {
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && date.getTime() < now;
}
