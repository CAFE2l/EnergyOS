/** IANA timezone detected from the browser (e.g. America/Sao_Paulo). */
export function getDefaultTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return 'UTC';
  }
}

export const COMMON_TIMEZONES = [
  'America/Sao_Paulo',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Kolkata',
  'Australia/Sydney',
  'Pacific/Auckland',
  'UTC',
] as const;

export function getTimezoneOptions(): string[] {
  const detected = getDefaultTimezone();
  const options = new Set<string>(COMMON_TIMEZONES);
  options.add(detected);
  return Array.from(options).sort();
}
