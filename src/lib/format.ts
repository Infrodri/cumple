export const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export const WEEKDAYS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export type Remaining = { days: number; hours: number; minutes: number; seconds: number };

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function parseLocal(iso: string): Date {
  return new Date(iso);
}

export function formatCoverDate(date: Date): { month: string; day: string; year: string } {
  return {
    month: MONTHS_ES[date.getMonth()].toUpperCase(),
    day: String(date.getDate()),
    year: String(date.getFullYear()),
  };
}

export function formatWeekday(date: Date): string {
  return WEEKDAYS_ES[date.getDay()];
}

export function formatTime24(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())} hrs`;
}

export function formatLongDate(date: Date): string {
  return `${date.getDate()} de ${MONTHS_ES[date.getMonth()]} de ${date.getFullYear()}`;
}

export function getRemaining(targetIso: string, nowMs: number): Remaining {
  const target = new Date(targetIso).getTime();
  if (!Number.isFinite(target)) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diffMs = Math.max(0, target - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
