import type { DailyDebrief, WeeklyReport, MonthlyReport, ObstacleType } from '@/types/index';

function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function mostFrequent(items: (ObstacleType | null)[]): ObstacleType | null {
  const counts = new Map<ObstacleType, number>();
  for (const item of items) {
    if (!item) continue;
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  let maxCount = 0;
  let result: ObstacleType | null = null;
  for (const [key, count] of counts) {
    if (count > maxCount) {
      maxCount = count;
      result = key;
    }
  }
  return result;
}

function computePerformanceScore(debriefs: DailyDebrief[]): number {
  if (debriefs.length === 0) return 0;

  const missionScore =
    (debriefs.filter((d) => d.missionStatus === 'yes').length / debriefs.length) * 30;
  const ratingScore = (avg(debriefs.map((d) => d.rating)) / 10) * 25;
  const energyScore = (avg(debriefs.map((d) => d.energy)) / 10) * 20;
  const focusScore = (avg(debriefs.map((d) => d.focus)) / 10) * 15;
  const sleepScore = Math.min(avg(debriefs.map((d) => d.sleepHours)) / 8, 1) * 10;

  return Math.round(missionScore + ratingScore + energyScore + focusScore + sleepScore);
}

function findBiggestImprovement(recent: DailyDebrief[], older: DailyDebrief[]): string | null {
  if (recent.length < 2 || older.length < 2) return null;

  const metrics = [
    { key: 'rating' as const, label: 'Rating' },
    { key: 'energy' as const, label: 'Energy' },
    { key: 'focus' as const, label: 'Focus' },
    { key: 'sleepHours' as const, label: 'Sleep' },
  ];

  let bestImprovement: string | null = null;
  let bestDelta = 0;

  for (const metric of metrics) {
    const recentAvg = avg(recent.map((d) => d[metric.key]));
    const olderAvg = avg(older.map((d) => d[metric.key]));
    const delta = recentAvg - olderAvg;
    if (delta > bestDelta) {
      bestDelta = delta;
      bestImprovement = metric.label;
    }
  }

  return bestImprovement;
}

function findNeedsAttention(recent: DailyDebrief[], older: DailyDebrief[]): string | null {
  if (recent.length < 2 || older.length < 2) return null;

  const metrics = [
    { key: 'rating' as const, label: 'Rating' },
    { key: 'energy' as const, label: 'Energy' },
    { key: 'focus' as const, label: 'Focus' },
    { key: 'sleepHours' as const, label: 'Sleep' },
  ];

  let worstDecline: string | null = null;
  let worstDelta = 0;

  for (const metric of metrics) {
    const recentAvg = avg(recent.map((d) => d[metric.key]));
    const olderAvg = avg(older.map((d) => d[metric.key]));
    const delta = recentAvg - olderAvg;
    if (delta < worstDelta) {
      worstDelta = delta;
      worstDecline = metric.label;
    }
  }

  return worstDecline;
}

function generateRecommendations(report: {
  avgSleep: number;
  avgEnergy: number;
  avgFocus: number;
  avgStress: number;
  missionCompletion: number;
  mostFrequentObstacle: ObstacleType | null;
}): string[] {
  const recs: string[] = [];

  if (report.avgSleep < 7) {
    recs.push('Aim to sleep 30 minutes earlier each night.');
  }
  if (report.avgEnergy < 6) {
    recs.push('Consider a morning movement routine to boost energy.');
  }
  if (report.avgFocus < 6) {
    recs.push('Try time-blocking your day into focused work sessions.');
  }
  if (report.avgStress >= 7) {
    recs.push('Incorporate 5-minute breathing breaks between tasks.');
  }
  if (report.missionCompletion < 70) {
    recs.push('Reduce your daily missions to 3-5 high-impact tasks.');
  }
  if (report.mostFrequentObstacle === 'phone' || report.mostFrequentObstacle === 'social_media') {
    recs.push('Use app blockers during your most important work hours.');
  }
  if (report.mostFrequentObstacle === 'poor_planning') {
    recs.push('Plan tomorrow before bed each night.');
  }
  if (report.mostFrequentObstacle === 'poor_sleep') {
    recs.push('Establish a consistent wind-down routine 1 hour before sleep.');
  }
  if (report.mostFrequentObstacle === 'low_motivation') {
    recs.push('Break large tasks into small, concrete actions.');
  }

  if (recs.length === 0) {
    recs.push('Keep maintaining your current habits — you are on track.');
  }

  return recs;
}

export function generateWeeklyReport(
  debriefs: DailyDebrief[],
  startDate: string,
  endDate: string
): WeeklyReport {
  const missionYes = debriefs.filter((d) => d.missionStatus === 'yes').length;
  const missionCompletion = debriefs.length > 0 ? Math.round((missionYes / debriefs.length) * 100) : 0;
  const avgSleep = avg(debriefs.map((d) => d.sleepHours));
  const avgEnergy = avg(debriefs.map((d) => d.energy));
  const avgFocus = avg(debriefs.map((d) => d.focus));
  const avgStress = avg(debriefs.map((d) => d.stress));
  const avgRating = avg(debriefs.map((d) => d.rating));

  const base = {
    startDate,
    endDate,
    performanceScore: computePerformanceScore(debriefs),
    missionCompletion,
    avgSleep,
    avgEnergy,
    avgFocus,
    avgStress,
    avgRating,
    mostFrequentObstacle: mostFrequent(debriefs.map((d) => d.obstacle)),
    debriefCount: debriefs.length,
  };

  return {
    ...base,
    biggestImprovement: null,
    needsAttention: null,
    recommendations: generateRecommendations(base),
  };
}

export function generateMonthlyReport(
  recentDebriefs: DailyDebrief[],
  olderDebriefs: DailyDebrief[],
  monthLabel: string
): MonthlyReport {
  const weekly = generateWeeklyReport(
    recentDebriefs,
    recentDebriefs[0]?.date ?? '',
    recentDebriefs[recentDebriefs.length - 1]?.date ?? ''
  );

  return {
    ...weekly,
    monthLabel,
    biggestImprovement: findBiggestImprovement(recentDebriefs, olderDebriefs),
    needsAttention: findNeedsAttention(recentDebriefs, olderDebriefs),
  };
}
