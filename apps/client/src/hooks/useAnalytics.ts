import { useQuery, useQueryClient } from '@tanstack/react-query';
import { debriefService, type AnalyticsData } from '@/services/debriefService';

export interface TrendChartData {
  date: string;
  [key: string]: string | number;
}

export function useAnalytics(period: number = 7) {
  const queryClient = useQueryClient();

  const {
    data: analytics,
    isLoading: loading,
    error,
  } = useQuery<AnalyticsData>({
    queryKey: ['analytics', period],
    queryFn: debriefService.getAnalytics,
    staleTime: 60 * 1000,
  });

  const refreshWithPeriod = (days: number) => {
    queryClient.invalidateQueries({ queryKey: ['analytics', days] });
  };

  return {
    loading,
    error: error instanceof Error ? error.message : null,
    disciplineScore: analytics?.averageMetrics?.rating
      ? Math.round(((analytics.averageMetrics.rating / 10) * 100))
      : 0,
    streak: 0,
    avgMetrics: analytics?.averageMetrics || { rating: 0, sleep: 0, energy: 0, focus: 0, stress: 0 },
    insights: analytics?.insights || [],
    weeklyReport: null,
    completionTrend: analytics?.completionTrend || [],
    focusTrend: [],
    energyTrend: [],
    sleepTrend: [],
    ratingTrend: [],
    obstacles: analytics?.obstacleAnalysis || [],
    refresh: () => queryClient.invalidateQueries({ queryKey: ['analytics'] }),
    refreshWithPeriod,
  };
}
