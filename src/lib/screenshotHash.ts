/**
 * Screenshot anti-cheat helpers.
 * Hashes are computed client-side (SHA-256) and stored in IndexedDB
 * to prevent duplicate XP claims for identical screenshots.
 */

/** Convert an ArrayBuffer to a hex string. */
export function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * SHA-256 hash of a File / Blob.
 * Used as the fingerprint for screenshot verification.
 */
export async function hashFile(file: Blob): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return bufferToHex(digest);
}

/**
 * SHA-256 hash of raw bytes (for tests / non-File sources).
 */
export async function hashBytes(data: ArrayBuffer | Uint8Array): Promise<string> {
  const buffer =
    data instanceof Uint8Array
      ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
      : data;
  const digest = await crypto.subtle.digest('SHA-256', buffer as ArrayBuffer);
  return bufferToHex(digest);
}

/**
 * Lightweight content fingerprint for text/json payloads
 * (used when a real image is unavailable, e.g. unit tests).
 */
export async function hashString(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  return hashBytes(encoded);
}
