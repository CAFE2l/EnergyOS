import { useCallback, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Settings } from '@/types/index';
import {
  db,
  getSettings,
  updateSettings,
  recalculateAndPersistStreak,
  normalizeSettings,
} from '@/database/index';

export function useSettings() {
  useEffect(() => {
    getSettings();
  }, []);

  const settings = useLiveQuery(async () => {
    const raw = await db.settings.get('default');
    return raw ? normalizeSettings(raw) : null;
  }, []);

  const loading = settings === undefined;

  const saveSettings = useCallback(async (updates: Partial<Settings>) => {
    await updateSettings(updates);

    if (updates.streakTaskThreshold !== undefined) {
      await recalculateAndPersistStreak();
    }
  }, []);

  return {
    settings: settings ?? null,
    loading,
    updateSettings: saveSettings,
  };
}
