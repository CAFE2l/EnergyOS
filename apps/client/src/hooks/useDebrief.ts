import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { debriefService, type DailyDebrief, type DebriefFormData } from '@/services/debriefService';

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function useDebrief() {
  const queryClient = useQueryClient();
  const today = getTodayDate();

  const {
    data: todayDebrief,
    isLoading: loading,
  } = useQuery<DailyDebrief | null>({
    queryKey: ['debrief', 'today'],
    queryFn: () => debriefService.getDebriefByDate(today),
  });

  const submitMutation = useMutation({
    mutationFn: (data: DebriefFormData) => debriefService.createDebrief(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debrief'] });
    },
  });

  const submitDebrief = async (data: DebriefFormData) => {
    return submitMutation.mutateAsync(data);
  };

  const getRange = async (startDate: string, endDate: string) => {
    const allDebriefs = await queryClient.fetchQuery({
      queryKey: ['debrief', 'range', startDate, endDate],
      queryFn: async () => {
        const results: DailyDebrief[] = [];
        const start = new Date(startDate);
        const end = new Date(endDate);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toISOString().split('T')[0];
          const debrief = await debriefService.getDebriefByDate(dateStr);
          if (debrief) results.push(debrief);
        }
        return results;
      },
      staleTime: 60 * 1000,
    });
    return allDebriefs;
  };

  return {
    todayDebrief,
    loading,
    submitDebrief,
    getRange,
    refresh: () => queryClient.invalidateQueries({ queryKey: ['debrief'] }),
  };
}
