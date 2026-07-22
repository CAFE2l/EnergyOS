import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { WeeklyReport } from '@/types/index';
import { db } from '@/database/index';
import { generateInsights } from '@/utils/insightsEngine';
import {
  computeDisciplineScore,
  computeAverageMetrics,
  computeCompletionTrendData,
  computeDebriefTrendData,
  computeObstacleAnalysis,
  generateWeeklyReport,
} from '@/services/analyticsService';

export interface TrendChartData {
  date: string;
  [key: string]: string | number;
}

export interface ObstacleData {
  obstacle: string;
  count: number;
  percentage: number;
}

export function useAnalytics(period: number = 7) {
  const debriefs = useLiveQuery(
    () => db.daily_debrief.orderBy('date').reverse().toArray(),
    []
  );
  const history = useLiveQuery(() => db.history.toArray(), []);

  const loading = debriefs === undefined || history === undefined;
  const debriefList = debriefs ?? [];
  const historyList = history ?? [];

  const disciplineScore = useMemo(
    () => computeDisciplineScore(debriefList, historyList),
    [debriefList, historyList]
  );

  const avgMetrics = useMemo(
    () => computeAverageMetrics(debriefList),
    [debriefList]
  );

  const insights = useMemo(
    () => generateInsights(debriefList, 7),
    [debriefList]
  );

  const weeklyReport = useMemo((): WeeklyReport | null => {
    if (loading) return null;
    return generateWeeklyReport(debriefList, historyList);
  }, [debriefList, historyList, loading]);

  const completionTrend = useMemo(
    () => computeCompletionTrendData(historyList, period),
    [historyList, period]
  );

  const focusTrend = useMemo(
    () => computeDebriefTrendData(debriefList, 'focus', period),
    [debriefList, period]
  );

  const energyTrend = useMemo(
    () => computeDebriefTrendData(debriefList, 'energy', period),
    [debriefList, period]
  );

  const sleepTrend = useMemo(
    () => computeDebriefTrendData(debriefList, 'sleep', period),
    [debriefList, period]
  );

  const ratingTrend = useMemo(
    () => computeDebriefTrendData(debriefList, 'rating', period),
    [debriefList, period]
  );

  const obstacles = useMemo(() => {
    if (loading) return [] as ObstacleData[];
    return computeObstacleAnalysis(debriefList, 30) as ObstacleData[];
  }, [debriefList, loading]);

  return {
    loading,
    error: null,
    debriefs: debriefList,
    disciplineScore,
    avgMetrics,
    insights,
    weeklyReport,
    completionTrend,
    focusTrend,
    energyTrend,
    sleepTrend,
    ratingTrend,
    obstacles,
    period,
  };
}
