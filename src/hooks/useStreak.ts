import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, syncStreakOnAppOpen } from '@/database/index';
import { performSync } from '@/services/syncService';
import { finalizeCachedPreviousWeekRewards } from '@/services/leaderboardService';

let streakSyncStarted = false;

export function useStreak() {
  const settings = useLiveQuery(() => db.settings.get('default'), []);

  useEffect(() => {
    if (streakSyncStarted) return;
    streakSyncStarted = true;

    syncStreakOnAppOpen()
      .then(async () => {
        // A unique per-week award ledger makes this safe on every app reopen.
        await finalizeCachedPreviousWeekRewards();
        // After streak sync, sync snapshots to Neon (fire-and-forget)
        performSync().catch((err) => {
          console.error('Snapshot sync failed:', err);
        });
      })
      .catch((err) => {
        streakSyncStarted = false;
        console.error('Streak sync failed:', err);
      });
  }, []);

  return {
    streak: settings?.currentStreak ?? 0,
    dailyXP: settings?.dailyXP ?? null,
    totalXP: settings?.totalXP ?? 0,
    weeklyXP: settings?.weeklyXP ?? 0,
    coins: settings?.coins ?? 0,
    level: settings?.level ?? 'bronze',
    memberSince: settings?.memberSince ?? null,
    country: settings?.country ?? '',
    firstQualifiedDate: settings?.firstQualifiedDate ?? null,
    loading: settings === undefined,
  };
}
