import { useState, useEffect } from 'react';
import type { HistoryEntry, DayStatus } from '@/types/index';
import { getAllHistory } from '@/database/index';

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await getAllHistory();
      setHistory(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDayStatus = (entry: HistoryEntry): DayStatus['status'] => {
    if (entry.completedTasks === entry.totalTasks) return 'perfect';
    if (entry.completedTasks > 0) return 'partial';
    return 'failed';
  };

  const calculateStats = () => {
    const perfectDays = history.filter(h => h.completedTasks === h.totalTasks).length;
    const totalCompleted = history.reduce((sum, h) => sum + h.completedTasks, 0);
    const totalTasks = history.reduce((sum, h) => sum + h.totalTasks, 0);
    const avgCompletion = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

    let streak = 0;
    const sortedByDate = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    for (const entry of sortedByDate) {
      if (entry.completedTasks === entry.totalTasks) {
        streak++;
      } else {
        break;
      }
    }

    return {
      perfectDays,
      totalCompleted,
      totalTasks,
      avgCompletion,
      streak,
    };
  };

  return {
    history,
    loading,
    getDayStatus,
    calculateStats,
    refresh: loadHistory,
  };
}
