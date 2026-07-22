/**
 * Leaderboard service — offline-first XP aggregation and ranking.
 *
 * Local source of truth: Dexie `leaderboard` + `settings` tables.
 * Optional cloud sync: GET/POST /api/leaderboard (public users only).
 *
 * Weekly reset is driven by ISO week keys (e.g. "2026-W12").
 * When the week key changes, weeklyXP is recalculated and ranks re-sorted.
 */

import { db, getSettings, recomputeXPTotals } from '@/database/index';
import { getLevelFromXP } from '@/lib/levels';
import { getISOWeekKey } from '@/lib/week';
import { api, type ApiResponse } from '@/services/api';
import type { LeaderboardEntry, AchievementLevel } from '@/types/index';
import { distributeWeeklyCoins, WEEKLY_COIN_REWARDS } from '@/services/coinService';

const SELF_USER_ID = 'local-self';

export interface LeaderboardSnapshot {
  weekKey: string;
  entries: LeaderboardEntry[];
  selfRank: number | null;
  selfEntry: LeaderboardEntry | null;
  updatedAt: Date;
}

export interface LeaderboardInsights {
  selfRank: number | null;
  totalPlayers: number;
  weeklyXP: number;
  totalXP: number;
  level: AchievementLevel;
  percentile: number | null;
  weekKey: string;
}

/** Coin amount displayed beside a podium rank (zero outside the weekly podium). */
export function getWeeklyCoinReward(rank: number): number {
  return rank >= 1 && rank <= 3 ? WEEKLY_COIN_REWARDS[rank as 1 | 2 | 3] : 0;
}

/**
 * Finalize the prior week's locally cached results. This is intentionally
 * idempotent: coinService stores one unique award record per week. A hosted
 * leaderboard should invoke the same operation server-side with its verified
 * final standings before syncing the result to clients.
 */
export async function finalizeCachedPreviousWeekRewards(): Promise<void> {
  const previous = new Date();
  previous.setDate(previous.getDate() - 7);
  const previousWeekKey = getISOWeekKey(previous);
  const entries = await db.leaderboard.where('weekKey').equals(previousWeekKey).toArray();
  if (entries.length === 0) return;
  await distributeWeeklyCoins(previousWeekKey, sortAndRank(entries));
}

// ── Local ranking ─────────────────────────────────────────────

function sortAndRank(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const sorted = [...entries].sort((a, b) => {
    // Primary: weekly XP desc
    if (b.weeklyXP !== a.weeklyXP) return b.weeklyXP - a.weeklyXP;
    // Tie-break: total XP desc
    if (b.totalXP !== a.totalXP) return b.totalXP - a.totalXP;
    // Stable: username
    return a.username.localeCompare(b.username);
  });

  return sorted.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

/**
 * Upsert the local user's leaderboard row from current settings/XP.
 * Called after streak/XP recalculation.
 */
export async function upsertSelfLeaderboardEntry(): Promise<LeaderboardEntry> {
  const settings = await getSettings();
  const weekKey = getISOWeekKey();

  // Ensure weekly totals match current week
  if (settings.weeklyXPWeekKey !== weekKey) {
    await recomputeXPTotals();
  }

  const fresh = await getSettings();
  const totalXP = fresh.totalXP ?? 0;
  const weeklyXP = fresh.weeklyXP ?? 0;
  const level = fresh.level ?? getLevelFromXP(totalXP);

  const existing = await db.leaderboard
    .where('userId')
    .equals(SELF_USER_ID)
    .and((e) => e.weekKey === weekKey)
    .first();

  const entry: LeaderboardEntry = {
    id: existing?.id ?? `self-${weekKey}`,
    userId: SELF_USER_ID,
    username: fresh.username || 'You',
    country: fresh.country || '',
    totalXP,
    weeklyXP,
    level,
    currentStreak: fresh.currentStreak ?? 0,
    rank: existing?.rank ?? 1,
    isSelf: true,
    weekKey,
    updatedAt: new Date(),
  };

  await db.leaderboard.put(entry);

  // Re-rank everyone for this week
  await reRankWeek(weekKey);

  return (await db.leaderboard.get(entry.id))!;
}

/** Recompute ranks for all entries in a week. */
export async function reRankWeek(weekKey: string = getISOWeekKey()): Promise<LeaderboardEntry[]> {
  const entries = await db.leaderboard.where('weekKey').equals(weekKey).toArray();
  const ranked = sortAndRank(entries);

  await db.transaction('rw', db.leaderboard, async () => {
    for (const entry of ranked) {
      await db.leaderboard.put(entry);
    }
  });

  return ranked;
}

/**
 * Get the current week's leaderboard (local cache).
 * Ensures self entry exists before returning.
 */
export async function getLocalLeaderboard(): Promise<LeaderboardSnapshot> {
  const weekKey = getISOWeekKey();
  await upsertSelfLeaderboardEntry();
  const entries = await reRankWeek(weekKey);
  const selfEntry = entries.find((e) => e.isSelf) ?? null;

  return {
    weekKey,
    entries,
    selfRank: selfEntry?.rank ?? null,
    selfEntry,
    updatedAt: new Date(),
  };
}

export async function getLeaderboardInsights(): Promise<LeaderboardInsights> {
  const snapshot = await getLocalLeaderboard();
  const settings = await getSettings();
  const totalPlayers = snapshot.entries.length;
  const selfRank = snapshot.selfRank;

  let percentile: number | null = null;
  if (selfRank !== null && totalPlayers > 0) {
    percentile = Math.round(((totalPlayers - selfRank + 1) / totalPlayers) * 100);
  }

  return {
    selfRank,
    totalPlayers,
    weeklyXP: settings.weeklyXP ?? 0,
    totalXP: settings.totalXP ?? 0,
    level: settings.level ?? getLevelFromXP(settings.totalXP ?? 0),
    percentile,
    weekKey: snapshot.weekKey,
  };
}

// ── Optional cloud sync ───────────────────────────────────────

interface RemoteLeaderboardUser {
  userId: string;
  username: string;
  country: string;
  totalXP: number;
  weeklyXP: number;
  currentStreak: number;
}

/**
 * Fetch public global leaderboard from the API and merge into local cache.
 * Failures are non-fatal (offline-first).
 */
export async function syncGlobalLeaderboard(): Promise<LeaderboardSnapshot> {
  const weekKey = getISOWeekKey();
  await upsertSelfLeaderboardEntry();

  try {
    const response = await api.get<
      ApiResponse<{ weekKey: string; users: RemoteLeaderboardUser[] }>
    >('/leaderboard');

    const remoteUsers = response.data?.users ?? [];

    await db.transaction('rw', db.leaderboard, async () => {
      // Remove previous remote entries for this week (keep self)
      const existing = await db.leaderboard.where('weekKey').equals(weekKey).toArray();
      const toDelete = existing.filter((e) => !e.isSelf);
      if (toDelete.length > 0) {
        await db.leaderboard.bulkDelete(toDelete.map((e) => e.id));
      }

      for (const user of remoteUsers) {
        if (user.userId === SELF_USER_ID) continue;
        const entry: LeaderboardEntry = {
          id: `remote-${user.userId}-${weekKey}`,
          userId: user.userId,
          username: user.username,
          country: user.country || '',
          totalXP: user.totalXP,
          weeklyXP: user.weeklyXP,
          level: getLevelFromXP(user.totalXP),
          currentStreak: user.currentStreak,
          rank: 0,
          isSelf: false,
          weekKey,
          updatedAt: new Date(),
        };
        await db.leaderboard.put(entry);
      }
    });
  } catch (err) {
    console.warn('[leaderboard] Global sync skipped (offline or API unavailable):', err);
  }

  return getLocalLeaderboard();
}

/**
 * Push local weekly XP to the server so peers can see the user
 * (requires isPublic profile — server enforces).
 */
export async function publishSelfToLeaderboard(): Promise<boolean> {
  try {
    const settings = await getSettings();
    await api.post<ApiResponse<{ ok: boolean }>>('/leaderboard/publish', {
      username: settings.username,
      country: settings.country || '',
      totalXP: settings.totalXP ?? 0,
      weeklyXP: settings.weeklyXP ?? 0,
      currentStreak: settings.currentStreak ?? 0,
      weekKey: getISOWeekKey(),
    });
    return true;
  } catch {
    return false;
  }
}
