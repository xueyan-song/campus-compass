// Builds an .ics calendar file. Only verified, day-precision dates are included.
import type { Resource } from './types';

function esc(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function ymd(iso: string) {
  return iso.replace(/-/g, '');
}

function nextDay(iso: string) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function exportableWindows(resources: Resource[], today: string) {
  return resources.flatMap((r) =>
    r.windows
      .filter((w) => w.verified && w.date_precision === 'day' && (w.end_at ?? w.start_at) >= today)
      .map((w) => ({ resource: r, window: w })),
  );
}

export function buildIcs(resources: Resource[], today: string, stamp = new Date()): string {
  const dtstamp = stamp.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Campus Compass//Pilot//EN', 'CALSCALE:GREGORIAN'];
  for (const { resource, window: w } of exportableWindows(resources, today)) {
    const source = resource.sources[0];
    lines.push(
      'BEGIN:VEVENT',
      `UID:${w.id}@campus-compass`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${ymd(w.start_at)}`,
      `DTEND;VALUE=DATE:${ymd(nextDay(w.end_at ?? w.start_at))}`,
      `SUMMARY:${esc(w.label)}`,
      `DESCRIPTION:${esc(`${resource.title}. Verify on the official page: ${source?.url ?? ''}`)}`,
      `URL:${source?.url ?? ''}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcs(content: string, filename = 'campus-compass-dates.ics') {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
