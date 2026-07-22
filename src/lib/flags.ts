/**
 * Country flag helpers.
 * Uses Unicode regional indicator symbols so no external asset is required.
 */

/** Convert ISO-3166 alpha-2 code to a flag emoji (e.g. "BR" → 🇧🇷). */
export function countryCodeToFlag(code: string | null | undefined): string {
  if (!code || code.length !== 2) return '🌐';
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '🌐';
  const OFFSET = 0x1f1e6; // Regional Indicator Symbol Letter A
  const A = 'A'.charCodeAt(0);
  return String.fromCodePoint(
    OFFSET + (upper.charCodeAt(0) - A),
    OFFSET + (upper.charCodeAt(1) - A)
  );
}

/** Common country options for settings / profile. */
export const COUNTRY_OPTIONS: { code: string; name: string }[] = [
  { code: '', name: 'Prefer not to say' },
  { code: 'BR', name: 'Brazil' },
  { code: 'US', name: 'United States' },
  { code: 'PT', name: 'Portugal' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'IN', name: 'India' },
  { code: 'AU', name: 'Australia' },
  { code: 'MX', name: 'Mexico' },
  { code: 'AR', name: 'Argentina' },
  { code: 'CL', name: 'Chile' },
  { code: 'CO', name: 'Colombia' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  { code: 'PL', name: 'Poland' },
];
