import { parse, addDays, isAfter } from 'date-fns';

const LOCAL_DATE_FORMAT = 'yyyy-MM-dd';

/** YYYY-MM-DD in the user's local timezone (not UTC). */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateString(dateStr: string): Date {
  return parse(dateStr, LOCAL_DATE_FORMAT, new Date());
}

export function addLocalDays(dateStr: string, days: number): string {
  return getLocalDateString(addDays(parseLocalDateString(dateStr), days));
}

export function subtractLocalDays(dateStr: string, days: number): string {
  return addLocalDays(dateStr, -days);
}

export function isLocalDateAfter(a: string, b: string): boolean {
  return isAfter(parseLocalDateString(a), parseLocalDateString(b));
}
