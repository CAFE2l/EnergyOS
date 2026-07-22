import { useCallback, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getSettings } from '@/database/index';
import {
  getLocalLeaderboard,
  getLeaderboardInsights,
  syncGlobalLeaderboard,
  type LeaderboardInsights,
  type LeaderboardSnapshot,
} from '@/services/leaderboardService';
import { getISOWeekKey } from '@/lib/week';

export function useLeaderboard(options: { autoSyncGlobal?: boolean } = {}) {
  const { autoSyncGlobal = true } = options;
  const [loading, setLoading] = useState(true);
  const [snapshot, setSnapshot] = useState<LeaderboardSnapshot | null>(null);
  const [insights, setInsights] = useState<LeaderboardInsights | null>(null);
  const [syncing, setSyncing] = useState(false);

  const weekKey = getISOWeekKey();

  // React to local Dexie changes (self XP updates)
  const liveEntries = useLiveQuery(
    () => db.leaderboard.where('weekKey').equals(weekKey).toArray(),
    [weekKey]
  );

  const settings = useLiveQuery(() => getSettings(), []);

  const refresh = useCallback(async (global = false) => {
    setSyncing(true);
    try {
      const snap = global
        ? await syncGlobalLeaderboard()
        : await getLocalLeaderboard();
      const insight = await getLeaderboardInsights();
      setSnapshot(snap);
      setInsights(insight);
    } catch (err) {
      console.error('[useLeaderboard] refresh failed:', err);
    } finally {
      setSyncing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh(autoSyncGlobal);
  }, [refresh, autoSyncGlobal]);

  // When live entries change, re-sort snapshot without network
  useEffect(() => {
    if (!liveEntries) return;
    void getLocalLeaderboard().then((snap) => {
      setSnapshot(snap);
      return getLeaderboardInsights().then(setInsights);
    });
  }, [liveEntries, settings?.totalXP, settings?.weeklyXP, settings?.currentStreak]);

  return {
    loading,
    syncing,
    weekKey,
    entries: snapshot?.entries ?? liveEntries ?? [],
    selfRank: snapshot?.selfRank ?? null,
    selfEntry: snapshot?.selfEntry ?? null,
    insights,
    dailyXP: settings?.dailyXP ?? null,
    totalXP: settings?.totalXP ?? 0,
    weeklyXP: settings?.weeklyXP ?? 0,
    level: settings?.level ?? 'bronze',
    refresh,
  };
}
