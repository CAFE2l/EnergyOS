import { useState, useEffect, useCallback } from 'react';
import type { DailyDebrief, CorrelationInsight, WeeklyReport } from '@/types/index';
import { getAllDebriefs, getAllHistory } from '@/database/index';
import { generateInsights, calculateStreak } from '@/utils/insightsEngine';
import {
  getDisciplineScore,
  getAverageMetrics,
  getCompletionTrendData,
  getDebriefTrendData,
  getObstacleAnalysis,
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

export function useAnalytics() {
  const [debriefs, setDebriefs] = useState<DailyDebrief[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Discipline score
  const [disciplineScore, setDisciplineScore] = useState(0);

  // Streak
  const [streak, setStreak] = useState(0);

  // Averages
  const [avgMetrics, setAvgMetrics] = useState({
    rating: 0,
    sleep: 0,
    energy: 0,
    focus: 0,
    stress: 0,
  });

  // Insights
  const [insights, setInsights] = useState<CorrelationInsight[]>([]);

  // Weekly report
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReport | null>(null);

  // Chart data
  const [completionTrend, setCompletionTrend] = useState<TrendChartData[]>([]);
  const [focusTrend, setFocusTrend] = useState<TrendChartData[]>([]);
  const [energyTrend, setEnergyTrend] = useState<TrendChartData[]>([]);
  const [sleepTrend, setSleepTrend] = useState<TrendChartData[]>([]);
  const [ratingTrend, setRatingTrend] = useState<TrendChartData[]>([]);

  // Obstacles
  const [obstacles, setObstacles] = useState<ObstacleData[]>([]);

  // Load all analytics data
  const loadAnalytics = useCallback(async (period: number = 7) => {
    try {
      setLoading(true);
      setError(null);

      const allDebriefs = await getAllDebriefs();
      const allHistory = await getAllHistory();

      setDebriefs(allDebriefs);

      // Calculate discipline score
      const score = await getDisciplineScore(allDebriefs, allHistory);
      setDisciplineScore(score);

      // Calculate streak
      const currentStreak = calculateStreak(allDebriefs);
      setStreak(currentStreak);

      // Calculate averages for all time
      const metrics = await getAverageMetrics(allDebriefs);
      setAvgMetrics(metrics);

      // Generate insights
      const newInsights = generateInsights(allDebriefs, 7);
      setInsights(newInsights);

      // Generate weekly report
      const report = await generateWeeklyReport(allDebriefs, allHistory);
      setWeeklyReport(report);

      // Fetch trend data
      const completionData = await getCompletionTrendData(period);
      setCompletionTrend(completionData);

      const focusData = await getDebriefTrendData(allDebriefs, 'focus', period);
      setFocusTrend(focusData);

      const energyData = await getDebriefTrendData(allDebriefs, 'energy', period);
      setEnergyTrend(energyData);

      const sleepData = await getDebriefTrendData(allDebriefs, 'sleep', period);
      setSleepTrend(sleepData);

      const ratingData = await getDebriefTrendData(allDebriefs, 'rating', period);
      setRatingTrend(ratingData);

      // Fetch obstacle analysis
      const obstacleData = await getObstacleAnalysis(allDebriefs, 30);
      setObstacles(obstacleData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load analytics';
      setError(message);
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  // Refresh with different period
  const refreshWithPeriod = useCallback(async (days: number) => {
    await loadAnalytics(days);
  }, [loadAnalytics]);

  return {
    loading,
    error,
    debriefs,
    disciplineScore,
    streak,
    avgMetrics,
    insights,
    weeklyReport,
    completionTrend,
    focusTrend,
    energyTrend,
    sleepTrend,
    ratingTrend,
    obstacles,
    refresh: loadAnalytics,
    refreshWithPeriod,
  };
}
