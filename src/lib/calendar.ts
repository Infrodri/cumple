import type { InvitationConfig } from '../types/invitation';
import { pad2 } from './format';

const DEFAULT_DURATION_MS = 3 * 60 * 60 * 1000;

function toUtcBasic(ms: number): string {
  const d = new Date(ms);
  return (
    `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}` +
    `T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`
  );
}

export function buildGoogleCalendarUrl(config: InvitationConfig): string {
  const startMs = new Date(config.event.dateTime).getTime();
  const parsedEnd = config.event.endDateTime ? new Date(config.event.endDateTime).getTime() : NaN;
  const endMs =
    Number.isFinite(parsedEnd) && Number.isFinite(startMs) && parsedEnd > startMs
      ? parsedEnd
      : (Number.isFinite(startMs) ? startMs : Date.now()) + DEFAULT_DURATION_MS;
  const safeStart = Number.isFinite(startMs) ? startMs : Date.now();

  const firstVenue = config.venues[0];
  const location = firstVenue ? `${firstVenue.name}, ${firstVenue.address}` : '';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${config.event.motive} · ${config.event.honoreeName}`,
    dates: `${toUtcBasic(safeStart)}/${toUtcBasic(endMs)}`,
    details: config.event.coverMessage,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
