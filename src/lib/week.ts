import { getLocalDateString } from '@/lib/dates';

/**
 * ISO week key for weekly leaderboard resets, e.g. "2026-W12".
 * Uses local calendar date as the anchor.
 */
export function getISOWeekKey(date: Date = new Date()): string {
  // Copy to avoid mutating input
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  // Thursday in current week decides the year
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const weekNo =
    1 +
    Math.round(
      ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
    );
  const year = d.getFullYear();
  return `${year}-W${String(weekNo).padStart(2, '0')}`;
}

/** Monday (YYYY-MM-DD, local) of the ISO week containing `date`. */
export function getISOWeekMonday(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return getLocalDateString(d);
}

/** Sunday (YYYY-MM-DD, local) of the ISO week containing `date`. */
export function getISOWeekSunday(date: Date = new Date()): string {
  const monday = getISOWeekMonday(date);
  const [y, m, day] = monday.split('-').map(Number);
  const d = new Date(y, m - 1, day + 6);
  return getLocalDateString(d);
}
