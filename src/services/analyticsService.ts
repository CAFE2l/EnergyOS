import type { DailyDebrief, HistoryEntry, WeeklyReport, MonthlyReport } from '@/types/index';
import { getMostFrequentObstacle } from '@/utils/insightsEngine';
import { getLocalDateString } from '@/lib/dates';

export function getDateRange(days: number): { start: string; end: string } {
  const end = new Date();
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);

  return {
    start: getLocalDateString(start),
    end: getLocalDateString(end),
  };
}

export function computeDisciplineScore(debriefs: DailyDebrief[], taskHistory: HistoryEntry[]): number {
  if (debriefs.length === 0 && taskHistory.length === 0) return 0;

  let score = 0;
  let count = 0;

  if (debriefs.length > 0) {
    const avgRating = debriefs.reduce((sum, d) => sum + d.rating, 0) / debriefs.length;
    score += (avgRating / 10) * 100;
    count++;
  }

  if (taskHistory.length > 0) {
    const avgCompletion = taskHistory.reduce((sum, h) => sum + h.percentage, 0) / taskHistory.length;
    score += avgCompletion;
    count++;
  }

  return Math.round(count > 0 ? score / count : 0);
}

export async function getDisciplineScore(debriefs: DailyDebrief[], taskHistory: HistoryEntry[]): Promise<number> {
  return computeDisciplineScore(debriefs, taskHistory);
}

export function computeAverageMetrics(debriefs: DailyDebrief[], days?: number) {
  let filtered = debriefs;

  if (days) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffStr = getLocalDateString(cutoffDate);
    filtered = debriefs.filter(d => d.date >= cutoffStr);
  }

  if (filtered.length === 0) {
    return {
      rating: 0,
      sleep: 0,
      energy: 0,
      focus: 0,
      stress: 0,
    };
  }

  return {
    rating: Math.round((filtered.reduce((sum, d) => sum + d.rating, 0) / filtered.length) * 10) / 10,
    sleep: Math.round((filtered.reduce((sum, d) => sum + d.sleepHours, 0) / filtered.length) * 10) / 10,
    energy: Math.round((filtered.reduce((sum, d) => sum + d.energy, 0) / filtered.length) * 10) / 10,
    focus: Math.round((filtered.reduce((sum, d) => sum + d.focus, 0) / filtered.length) * 10) / 10,
    stress: Math.round((filtered.reduce((sum, d) => sum + d.stress, 0) / filtered.length) * 10) / 10,
  };
}

export async function getAverageMetrics(debriefs: DailyDebrief[], days?: number) {
  return computeAverageMetrics(debriefs, days);
}

export function computeCompletionTrendData(history: HistoryEntry[], days: number = 7) {
  const { start, end } = getDateRange(days);

  return history
    .filter(h => h.date >= start && h.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(h => ({
      date: formatDateForChart(h.date),
      completion: h.percentage,
      tasks: h.totalTasks,
      completed: h.completedTasks,
    }));
}

export async function getCompletionTrendData(days: number = 7) {
  const { getAllHistory } = await import('@/database/index');
  const history = await getAllHistory();
  return computeCompletionTrendData(history, days);
}

export function computeDebriefTrendData(
  debriefs: DailyDebrief[],
  metric: 'rating' | 'focus' | 'energy' | 'sleep' | 'stress',
  days: number = 7
) {
  const { start } = getDateRange(days);

  const filtered = debriefs
    .filter(d => d.date >= start)
    .sort((a, b) => a.date.localeCompare(b.date));

  return filtered.map(d => {
    const value = metric === 'sleep' ? d.sleepHours : d[metric];
    return {
      date: formatDateForChart(d.date),
      [metric]: metric === 'sleep' ? Math.round(value * 10) / 10 : value,
    };
  });
}

export async function getDebriefTrendData(debriefs: DailyDebrief[], metric: 'rating' | 'focus' | 'energy' | 'sleep' | 'stress', days: number = 7) {
  return computeDebriefTrendData(debriefs, metric, days);
}

export function computeObstacleAnalysis(debriefs: DailyDebrief[], days: number = 30) {
  const { start } = getDateRange(days);

  const filtered = debriefs.filter(d => d.date >= start && d.obstacle !== 'none');
  const obstacleCount: Record<string, number> = {};

  filtered.forEach(d => {
    obstacleCount[d.obstacle] = (obstacleCount[d.obstacle] || 0) + 1;
  });

  if (filtered.length === 0) return [];

  return Object.entries(obstacleCount)
    .map(([obstacle, count]) => ({
      obstacle: formatObstacleName(obstacle),
      count,
      percentage: Math.round((count / filtered.length) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}

export async function getObstacleAnalysis(debriefs: DailyDebrief[], days: number = 30) {
  return computeObstacleAnalysis(debriefs, days);
}

export function generateWeeklyReport(debriefs: DailyDebrief[], taskHistory: HistoryEntry[]): WeeklyReport {
  const today = new Date();
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const startDate = getLocalDateString(weekAgo);
  const endDate = getLocalDateString(today);

  const weekDebriefs = debriefs.filter(d => d.date >= startDate && d.date <= endDate);
  const weekHistory = taskHistory.filter(h => h.date >= startDate && h.date <= endDate);

  const metrics = weekDebriefs.length > 0 ? {
    rating: Math.round((weekDebriefs.reduce((sum, d) => sum + d.rating, 0) / weekDebriefs.length) * 10) / 10,
    sleep: Math.round((weekDebriefs.reduce((sum, d) => sum + d.sleepHours, 0) / weekDebriefs.length) * 10) / 10,
    energy: Math.round((weekDebriefs.reduce((sum, d) => sum + d.energy, 0) / weekDebriefs.length) * 10) / 10,
    focus: Math.round((weekDebriefs.reduce((sum, d) => sum + d.focus, 0) / weekDebriefs.length) * 10) / 10,
    stress: Math.round((weekDebriefs.reduce((sum, d) => sum + d.stress, 0) / weekDebriefs.length) * 10) / 10,
  } : {
    rating: 0,
    sleep: 0,
    energy: 0,
    focus: 0,
    stress: 0,
  };

  const avgCompletion = weekHistory.length > 0
    ? Math.round(weekHistory.reduce((sum, h) => sum + h.percentage, 0) / weekHistory.length)
    : 0;

  const disciplineScore = Math.round((metrics.rating * 10 + avgCompletion) / 2);

  const mostCommonObstacle = getMostFrequentObstacle(weekDebriefs);

  // Find best achievement
  let biggestImprovement: string | null = null;
  if (weekHistory.length > 1) {
    const bestDay = weekHistory.reduce((max, h) => h.percentage > max.percentage ? h : max);
    biggestImprovement = `Completed ${bestDay.percentage}% of missions`;
  }

  // Check if needs attention
  let needsAttention: string | null = null;
  if (metrics.stress >= 7) {
    needsAttention = 'High stress levels detected';
  } else if (metrics.sleep < 6) {
    needsAttention = 'Sleep is below recommended levels';
  } else if (avgCompletion < 50) {
    needsAttention = 'Low mission completion rate';
  }

  const recommendations: string[] = [];

  if (metrics.sleep < 7) {
    recommendations.push('Aim for 7+ hours of sleep daily');
  }
  if (metrics.stress > 6) {
    recommendations.push('Practice stress management techniques');
  }
  if (metrics.focus < 6) {
    recommendations.push('Reduce distractions and improve focus');
  }
  if (avgCompletion < 70) {
    recommendations.push('Set realistic daily goals');
  }

  return {
    startDate,
    endDate,
    performanceScore: disciplineScore,
    missionCompletion: avgCompletion,
    avgSleep: metrics.sleep,
    avgEnergy: metrics.energy,
    avgFocus: metrics.focus,
    avgStress: metrics.stress,
    avgRating: metrics.rating,
    mostFrequentObstacle: mostCommonObstacle,
    biggestImprovement,
    needsAttention,
    recommendations,
    debriefCount: weekDebriefs.length,
  };
}

export async function generateMonthlyReport(debriefs: DailyDebrief[], taskHistory: HistoryEntry[]): Promise<MonthlyReport> {
  const today = new Date();
  const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

  const startDate = getLocalDateString(monthAgo);
  const endDate = getLocalDateString(today);

  const monthDebriefs = debriefs.filter(d => d.date >= startDate && d.date <= endDate);
  const monthHistory = taskHistory.filter(h => h.date >= startDate && h.date <= endDate);

  // Generate current month report
  const currentReport = generateWeeklyReport(monthDebriefs, monthHistory) as MonthlyReport;

  currentReport.monthLabel = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return currentReport;
}

function formatDateForChart(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatObstacleName(obstacle: string): string {
  return obstacle
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
