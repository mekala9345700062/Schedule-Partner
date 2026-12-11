const pad = (value) => String(value).padStart(2, '0');

function escapeText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** "2026-12-10T09:30" -> "20261210T093000" (floating local time) */
function toLocalStamp(iso) {
  const [datePart, timePart = '00:00'] = String(iso || '').split('T');
  const [year, month, day] = datePart.split('-');
  const [hour, minute] = timePart.split(':');
  if (!year || !month || !day) return '';
  return `${year}${month}${day}T${hour || '00'}${minute || '00'}00`;
}

function toUtcStamp(date) {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

export function buildEventICS(event) {
  const start = toLocalStamp(event.start);
  const end = toLocalStamp(event.deadline);
  if (!start || !end) throw new Error('Event is missing a valid start or deadline.');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Schedule Partner//React UI//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${escapeText(event.id)}@schedule-partner.local`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(
      `Target: ${event.target}. Status: ${event.status === 'complete' ? 'Completed' : 'Incomplete'}.`
    )}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];

  return lines.join('\r\n');
}

export function downloadEventICS(event) {
  const ics = buildEventICS(event);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.title.replace(/[^\w\-]+/g, '_').slice(0, 60) || 'event'}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoking immediately can cancel the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
