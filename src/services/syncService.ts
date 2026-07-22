import { api, type ApiResponse } from './api';
import { getAllHistory, getAllDebriefs, getSettings } from '@/database/index';
import { calculateDailyXP } from '@/lib/xp';
import { publishSelfToLeaderboard } from '@/services/leaderboardService';
import type { Priority } from '@/types/index';

// ── Types ─────────────────────────────────────────────────────

interface SyncSnapshot {
  date: string;
  tasksCompleted: number;
  tasksTotal: number;
  completionRate: number;
  debriefCompleted: boolean;
  xpEarned: number;
}

interface SyncResult {
  user: {
    id: string;
    xpTotal: number;
    xpWeekly: number;
    currentStreak: number;
    lastSyncAt: string | null;
  };
  syncedCount: number;
  xpDelta: number;
}

interface PendingSync {
  snapshots: SyncSnapshot[];
  timestamp: number;
}

const PENDING_SYNC_KEY = 'energyos_pending_sync';

// ── Pending Queue (localStorage) ──────────────────────────────

function getPendingSync(): PendingSync | null {
  try {
    const raw = localStorage.getItem(PENDING_SYNC_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function savePendingSync(snapshots: SyncSnapshot[]): void {
  const pending: PendingSync = { snapshots, timestamp: Date.now() };
  localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(pending));
}

function clearPendingSync(): void {
  localStorage.removeItem(PENDING_SYNC_KEY);
}

// ── Snapshot Builder ──────────────────────────────────────────

interface TaskRecord {
  priority: Priority;
  completed: boolean;
}

/**
 * Build sync snapshots from Dexie history + debriefs.
 * Only includes days that have history entries (tasks were created).
 */
async function buildSnapshotsFromDexie(): Promise<SyncSnapshot[]> {
  const [history, debriefs] = await Promise.all([
    getAllHistory(),
    getAllDebriefs(),
  ]);

  const debriefDates = new Set(debriefs.map((d) => d.date));

  // We need task-level data for XP calculation.
  // Import db dynamically to avoid circular deps at module load time.
  const { db } = await import('@/database/index');

  const snapshots: SyncSnapshot[] = [];

  for (const entry of history) {
    const hasDebrief = debriefDates.has(entry.date);

    // Get tasks for this date to calculate XP breakdown
    const tasks = await db.tasks.where('date').equals(entry.date).toArray();
    const taskData: TaskRecord[] = tasks.map((t) => ({
      priority: t.priority,
      completed: t.completed,
    }));

    // Prefer persisted xp_days total when available (includes milestone bonuses)
    const { db: dexie } = await import('@/database/index');
    const xpDay = await dexie.xp_days.where('date').equals(entry.date).first();
    const breakdown = calculateDailyXP(taskData, hasDebrief);
    const xpEarned = xpDay?.total ?? breakdown.total;

    snapshots.push({
      date: entry.date,
      tasksCompleted: entry.completedTasks,
      tasksTotal: entry.totalTasks,
      completionRate: entry.percentage,
      debriefCompleted: hasDebrief,
      xpEarned,
    });
  }

  return snapshots;
}

// ── Sync Service ──────────────────────────────────────────────

/**
 * Sync daily snapshots from Dexie → Neon.
 * Handles offline errors by saving to localStorage pending queue.
 */
export async function syncSnapshotsToNeon(): Promise<SyncResult | null> {
  try {
    // Build snapshots from local Dexie data
    const snapshots = await buildSnapshotsFromDexie();

    if (snapshots.length === 0) {
      return null;
    }

    // Try to sync
    const response = await api.post<ApiResponse<SyncResult>>(
      '/sync/snapshots',
      { snapshots }
    );

    // Success — clear any pending queue
    clearPendingSync();

    return response.data;
  } catch (error) {
    console.warn('Sync failed, saving to pending queue:', error);

    // Save to pending queue for later retry
    try {
      const snapshots = await buildSnapshotsFromDexie();
      if (snapshots.length > 0) {
        savePendingSync(snapshots);
      }
    } catch (queueError) {
      console.error('Failed to save pending sync:', queueError);
    }

    return null;
  }
}

/**
 * Retry pending sync if any exists.
 * Called on app open or when network is detected.
 */
export async function retryPendingSync(): Promise<SyncResult | null> {
  const pending = getPendingSync();
  if (!pending) return null;

  // Don't retry if less than 30 seconds have passed
  if (Date.now() - pending.timestamp < 30_000) {
    return null;
  }

  try {
    const response = await api.post<ApiResponse<SyncResult>>(
      '/sync/snapshots',
      { snapshots: pending.snapshots }
    );

    clearPendingSync();
    return response.data;
  } catch {
    // Still offline — keep pending queue
    return null;
  }
}

/**
 * Full sync flow: retry pending + sync current.
 * Called on app open after streak sync.
 * If the user is already public on the leaderboard, auto-publishes updated XP.
 */
export async function performSync(): Promise<void> {
  // First retry any pending sync
  await retryPendingSync();

  // Then sync current data
  const result = await syncSnapshotsToNeon();

  if (result) {
    console.log(
      `[sync] Synced ${result.syncedCount} snapshots, XP Δ: ${result.xpDelta}`
    );

    // Auto-publish to leaderboard if user is already public (fire-and-forget)
    try {
      const settings = await getSettings();
      if (settings.totalXP !== undefined && settings.totalXP > 0) {
        await publishSelfToLeaderboard();
      }
    } catch {
      // Non-critical — leaderboard publish failure should not block sync
    }
  }
}
