import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { HistoryEntry, DayStatus } from '@/types/index';
import { db } from '@/database/index';

export function useHistory() {
  const history = useLiveQuery(() => db.history.toArray(), []);

  const sortedHistory = useMemo(() => {
    if (!history) return [];
    return [...history].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [history]);

  const getDayStatus = (entry: HistoryEntry): DayStatus['status'] => {
    if (entry.completedTasks === entry.totalTasks) return 'perfect';
    if (entry.completedTasks > 0) return 'partial';
    return 'failed';
  };

  const stats = useMemo(() => {
    const perfectDays = sortedHistory.filter(
      h => h.completedTasks === h.totalTasks
    ).length;
    const totalCompleted = sortedHistory.reduce((sum, h) => sum + h.completedTasks, 0);
    const totalTasks = sortedHistory.reduce((sum, h) => sum + h.totalTasks, 0);
    const avgCompletion =
      totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

    return {
      perfectDays,
      totalCompleted,
      totalTasks,
      avgCompletion,
    };
  }, [sortedHistory]);

  return {
    history: sortedHistory,
    loading: history === undefined,
    getDayStatus,
    stats,
  };
}
