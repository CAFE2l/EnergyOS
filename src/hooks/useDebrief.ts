import { useState, useEffect, useCallback } from 'react';
import type { DailyDebrief, DebriefFormData } from '@/types/index';
import {
  saveDebrief,
  getTodayDebrief,
  getAllDebriefs,
  getDebriefRange,
} from '@/database/index';
import { performSync } from '@/services/syncService';

export function useDebrief() {
  const [todayDebrief, setTodayDebrief] = useState<DailyDebrief | undefined>(undefined);
  const [allDebriefs, setAllDebriefs] = useState<DailyDebrief[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [today, all] = await Promise.all([
      getTodayDebrief(),
      getAllDebriefs(),
    ]);
    setTodayDebrief(today);
    setAllDebriefs(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const submitDebrief = useCallback(async (data: DebriefFormData) => {
    const entry = await saveDebrief(data);
    await refresh();
    // Sync to Neon after debrief submission (fire-and-forget)
    performSync().catch((err) => {
      console.error('Post-debrief sync failed:', err);
    });
    return entry;
  }, [refresh]);

  const getRange = useCallback(async (startDate: string, endDate: string) => {
    return await getDebriefRange(startDate, endDate);
  }, []);

  return {
    todayDebrief,
    allDebriefs,
    loading,
    submitDebrief,
    getRange,
    refresh,
  };
}
