import type { DailyDebrief, CorrelationInsight, ObstacleType } from '@/types/index';

const OBSTACLE_LABELS: Record<ObstacleType, string> = {
  none: 'No obstacles today',
  poor_sleep: 'Poor Sleep',
  phone: 'Phone',
  social_media: 'Social Media',
  family: 'Family',
  school: 'School',
  work: 'Work',
  low_motivation: 'Low Motivation',
  poor_planning: 'Poor Planning',
  health: 'Health',
  other: 'Other',
};

function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function mostFrequent(items: (ObstacleType | null)[]): ObstacleType | null {
  const counts = new Map<ObstacleType, number>();
  for (const item of items) {
    if (!item || item === 'none') continue;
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

export function generateInsights(debriefs: DailyDebrief[]): CorrelationInsight[] {
  if (debriefs.length < 3) return [];

  const insights: CorrelationInsight[] = [];

  const avgSleepAll = avg(debriefs.map((d) => d.sleepHours));
  const lowSleepDebriefs = debriefs.filter((d) => d.sleepHours < 6);
  const highSleepDebriefs = debriefs.filter((d) => d.sleepHours >= 7);

  if (lowSleepDebriefs.length >= 2) {
    const lowSleepMissionRate =
      lowSleepDebriefs.filter((d) => d.missionStatus === 'yes').length / lowSleepDebriefs.length;
    const highSleepMissionRate =
      highSleepDebriefs.length > 0
        ? highSleepDebriefs.filter((d) => d.missionStatus === 'yes').length / highSleepDebriefs.length
        : 0;

    if (lowSleepMissionRate < highSleepMissionRate) {
      insights.push({
        id: 'sleep-mission',
        type: 'warning',
        message: `You tend to complete fewer missions when you sleep less than 6 hours (${Math.round(lowSleepMissionRate * 100)}% vs ${Math.round(highSleepMissionRate * 100)}%).`,
      });
    }
  }

  if (avgSleepAll < 6.5 && debriefs.length >= 5) {
    insights.push({
      id: 'low-sleep-avg',
      type: 'warning',
      message: `Your average sleep is ${avgSleepAll.toFixed(1)}h. Aim for 7-8 hours for optimal performance.`,
    });
  }

  const highEnergyDebriefs = debriefs.filter((d) => d.energy >= 7);
  if (highEnergyDebriefs.length >= 3) {
    const avgFocusHighEnergy = avg(highEnergyDebriefs.map((d) => d.focus));
    const avgFocusAll = avg(debriefs.map((d) => d.focus));

    if (avgFocusHighEnergy > avgFocusAll + 0.5) {
      insights.push({
        id: 'energy-focus',
        type: 'positive',
        message: `High energy days are strongly associated with better focus (${avgFocusHighEnergy.toFixed(1)} avg vs ${avgFocusAll.toFixed(1)} overall).`,
      });
    }
  }

  const obstacles = debriefs.map((d) => d.obstacle);
  const topObstacle = mostFrequent(obstacles);
  if (topObstacle) {
    const count = obstacles.filter((o) => o === topObstacle).length;
    const pct = Math.round((count / obstacles.length) * 100);
    if (pct >= 25) {
      insights.push({
        id: 'top-obstacle',
        type: 'neutral',
        message: `${OBSTACLE_LABELS[topObstacle]} appears as your biggest recurring obstacle (${pct}% of days).`,
      });
    }
  }

  if (debriefs.length >= 5) {
    const sorted = [...debriefs].sort((a, b) => a.date.localeCompare(b.date));
    const midpoint = Math.floor(sorted.length / 2);
    const firstHalf = sorted.slice(0, midpoint);
    const secondHalf = sorted.slice(midpoint);

    const avgStressFirst = avg(firstHalf.map((d) => d.stress));
    const avgStressSecond = avg(secondHalf.map((d) => d.stress));
    const missionRateFirst = firstHalf.filter((d) => d.missionStatus === 'yes').length / firstHalf.length;
    const missionRateSecond = secondHalf.filter((d) => d.missionStatus === 'yes').length / secondHalf.length;

    if (avgStressSecond > avgStressFirst + 1 && missionRateSecond < missionRateFirst - 0.1) {
      insights.push({
        id: 'stress-mission',
        type: 'warning',
        message: 'Periods of higher stress are associated with lower mission completion rates.',
      });
    }
  }

  const highStressDebriefs = debriefs.filter((d) => d.stress >= 7);
  if (highStressDebriefs.length >= 3) {
    const avgRatingHighStress = avg(highStressDebriefs.map((d) => d.rating));
    const avgRatingAll = avg(debriefs.map((d) => d.rating));

    if (avgRatingHighStress < avgRatingAll - 0.5) {
      insights.push({
        id: 'stress-rating',
        type: 'warning',
        message: `Your overall day rating drops during high-stress periods (${avgRatingHighStress.toFixed(1)} vs ${avgRatingAll.toFixed(1)}).`,
      });
    }
  }

  return insights;
}

export function computeAnalytics(debriefs: DailyDebrief[]) {
  if (debriefs.length === 0) {
    return {
      avgRating: 0,
      avgSleep: 0,
      avgFocus: 0,
      avgEnergy: 0,
      avgStress: 0,
      missionCompletion: 0,
      mostFrequentObstacle: null as ObstacleType | null,
      totalDebriefs: 0,
    };
  }

  const missionYes = debriefs.filter((d) => d.missionStatus === 'yes').length;

  return {
    avgRating: avg(debriefs.map((d) => d.rating)),
    avgSleep: avg(debriefs.map((d) => d.sleepHours)),
    avgFocus: avg(debriefs.map((d) => d.focus)),
    avgEnergy: avg(debriefs.map((d) => d.energy)),
    avgStress: avg(debriefs.map((d) => d.stress)),
    missionCompletion: Math.round((missionYes / debriefs.length) * 100),
    mostFrequentObstacle: mostFrequent(debriefs.map((d) => d.obstacle)),
    totalDebriefs: debriefs.length,
  };
}

export { OBSTACLE_LABELS };
