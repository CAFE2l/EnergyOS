import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { historyService, type HistoryEntry } from '@/services/historyService';

export function useHistory() {
  const queryClient = useQueryClient();

  const {
    data: history = [],
    isLoading: loading,
  } = useQuery<HistoryEntry[]>({
    queryKey: ['history'],
    queryFn: historyService.getHistory,
  });

  const calculateStats = () => {
    const perfectDays = history.filter((h) => h.perfectDay).length;
    const totalCompleted = history.reduce((sum, h) => sum + h.completedTasks, 0);
    const totalTasks = history.reduce((sum, h) => sum + h.totalTasks, 0);
    const avgCompletion = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

    let streak = 0;
    const sortedByDate = [...history].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    for (const entry of sortedByDate) {
      if (entry.perfectDay) {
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
    calculateStats,
    refresh: () => queryClient.invalidateQueries({ queryKey: ['history'] }),
  };
}
