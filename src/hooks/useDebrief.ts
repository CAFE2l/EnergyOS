import { useState, useEffect, useCallback } from 'react';
import type { DailyDebrief, DebriefFormData } from '@/types/index';
import {
  saveDebrief,
  getTodayDebrief,
  getAllDebriefs,
  getDebriefRange,
  getDebriefStreak,
} from '@/database/index';

export function useDebrief() {
  const [todayDebrief, setTodayDebrief] = useState<DailyDebrief | undefined>(undefined);
  const [allDebriefs, setAllDebriefs] = useState<DailyDebrief[]>([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [today, all, s] = await Promise.all([
      getTodayDebrief(),
      getAllDebriefs(),
      getDebriefStreak(),
    ]);
    setTodayDebrief(today);
    setAllDebriefs(all);
    setStreak(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const submitDebrief = useCallback(async (data: DebriefFormData) => {
    const entry = await saveDebrief(data);
    await refresh();
    return entry;
  }, [refresh]);

  const getRange = useCallback(async (startDate: string, endDate: string) => {
    return await getDebriefRange(startDate, endDate);
  }, []);

  return {
    todayDebrief,
    allDebriefs,
    streak,
    loading,
    submitDebrief,
    getRange,
    refresh,
  };
}
