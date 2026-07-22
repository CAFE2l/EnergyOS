/**
 * Screenshot verification anti-cheat service.
 *
 * Flow:
 * 1. User uploads a screenshot when claiming task XP
 * 2. File is hashed with SHA-256 (client-side)
 * 3. Hash is looked up in IndexedDB `screenshots` table
 * 4. Duplicate hash → reject (prevents XP theft via reuse)
 * 5. Unique hash → store record, attach hash to task, allow XP claim
 *
 * Privacy: only the hash is stored by default (not the image bytes).
 */

import { db } from '@/database/index';
import { hashFile } from '@/lib/screenshotHash';
import type { ScreenshotRecord } from '@/types/index';

export class ScreenshotDuplicateError extends Error {
  readonly existing: ScreenshotRecord;

  constructor(existing: ScreenshotRecord) {
    super(
      `Screenshot already used on ${existing.date}` +
        (existing.taskId ? ` (task ${existing.taskId})` : '')
    );
    this.name = 'ScreenshotDuplicateError';
    this.existing = existing;
  }
}

export interface VerifyScreenshotInput {
  file: File;
  taskId: string | null;
  date: string;
  xpClaimed?: number;
}

export interface VerifyScreenshotResult {
  hash: string;
  record: ScreenshotRecord;
  isNew: boolean;
}

/**
 * Hash a screenshot and store it if unique.
 * Throws ScreenshotDuplicateError when the same image was already claimed.
 */
export async function verifyAndStoreScreenshot(
  input: VerifyScreenshotInput
): Promise<VerifyScreenshotResult> {
  const hash = await hashFile(input.file);

  const existing = await db.screenshots.where('hash').equals(hash).first();
  if (existing) {
    throw new ScreenshotDuplicateError(existing);
  }

  const record: ScreenshotRecord = {
    id: crypto.randomUUID(),
    hash,
    taskId: input.taskId,
    date: input.date,
    xpClaimed: input.xpClaimed ?? 0,
    fileName: input.file.name,
    mimeType: input.file.type || 'application/octet-stream',
    size: input.file.size,
    createdAt: new Date(),
    synced: false,
  };

  await db.screenshots.add(record);

  return { hash, record, isNew: true };
}

/** Check whether a hash has already been claimed (without storing). */
export async function isScreenshotHashUsed(hash: string): Promise<boolean> {
  const existing = await db.screenshots.where('hash').equals(hash).first();
  return !!existing;
}

/** Look up a screenshot record by hash. */
export async function getScreenshotByHash(
  hash: string
): Promise<ScreenshotRecord | undefined> {
  return db.screenshots.where('hash').equals(hash).first();
}

/** All screenshots for a given local date. */
export async function getScreenshotsForDate(date: string): Promise<ScreenshotRecord[]> {
  return db.screenshots.where('date').equals(date).toArray();
}

/** Count of stored screenshot hashes (for analytics). */
export async function getScreenshotCount(): Promise<number> {
  return db.screenshots.count();
}

/**
 * Mark records as synced after a successful cloud push.
 * Image bytes never leave the device; only hashes are syncable.
 */
export async function markScreenshotsSynced(ids: string[]): Promise<void> {
  await db.transaction('rw', db.screenshots, async () => {
    for (const id of ids) {
      await db.screenshots.update(id, { synced: true });
    }
  });
}

/** Export unsynced hash records for optional cloud anti-cheat sync. */
export async function getUnsyncedScreenshotHashes(): Promise<
  Pick<ScreenshotRecord, 'id' | 'hash' | 'date' | 'taskId' | 'xpClaimed'>[]
> {
  const rows = await db.screenshots.filter((r) => !r.synced).toArray();
  return rows.map((r) => ({
    id: r.id,
    hash: r.hash,
    date: r.date,
    taskId: r.taskId,
    xpClaimed: r.xpClaimed,
  }));
}
