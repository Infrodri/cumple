import { describe, expect, it } from 'vitest';
import {
  formatCoverDate,
  formatLongDate,
  formatTime24,
  formatWeekday,
  getRemaining,
  pad2,
  parseLocal,
} from '../../src/lib/format';

describe('format helpers', () => {
  const sample = new Date(2027, 3, 17, 19, 5, 0);

  it('pads numbers to two digits', () => {
    expect(pad2(3)).toBe('03');
    expect(pad2(12)).toBe('12');
  });

  it('formats the cover date in Spanish', () => {
    expect(formatCoverDate(sample)).toEqual({ month: 'ABRIL', day: '17', year: '2027' });
  });

  it('formats weekday, time and long date in Spanish', () => {
    expect(formatWeekday(sample)).toBe('sábado');
    expect(formatTime24(sample)).toBe('19:05 hrs');
    expect(formatLongDate(sample)).toBe('17 de abril de 2027');
  });

  it('parses ISO local date strings', () => {
    const parsed = parseLocal('2027-04-17T19:00:00');
    expect(parsed.getFullYear()).toBe(2027);
    expect(parsed.getMonth()).toBe(3);
    expect(parsed.getDate()).toBe(17);
    expect(parsed.getHours()).toBe(19);
  });

  it('computes remaining days, hours, minutes and seconds', () => {
    const now = Date.UTC(2027, 3, 10, 0, 0, 0);
    const target = new Date(now + ((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000)).toISOString();
    expect(getRemaining(target, now)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
  });

  it('clamps at zero once the target has passed or is invalid', () => {
    const now = Date.UTC(2027, 3, 20, 0, 0, 0);
    expect(getRemaining('2027-04-17T19:00:00Z', now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    expect(getRemaining('not-a-date', now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
