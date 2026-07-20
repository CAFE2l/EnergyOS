import type { DailyDebrief, CorrelationInsight, ObstacleType } from '@/types/index';

export function generateInsights(debriefs: DailyDebrief[], recentCount: number = 7): CorrelationInsight[] {
  const insights: CorrelationInsight[] = [];

  if (debriefs.length === 0) return insights;

  // Get recent debriefs
  const recent = debriefs.slice(0, recentCount);
  const older = debriefs.slice(recentCount, recentCount * 2);

  // Calculate averages
  const recentAvg = calculateAverages(recent);
  const olderAvg = older.length > 0 ? calculateAverages(older) : null;

  // Rule 1: Sleep consistency impact
  if (recentAvg.sleep >= 7 && recentAvg.rating >= 8) {
    insights.push({
      id: 'sleep-positive',
      type: 'positive',
      message: '✨ Your best performance happens when sleep is consistent (7+ hours).',
    });
  }

  if (recentAvg.sleep < 6 && recentAvg.rating < 7) {
    insights.push({
      id: 'sleep-warning',
      type: 'warning',
      message: '😴 Low sleep (< 6h) is impacting your rating. Prioritize rest.',
    });
  }

  // Rule 2: Energy and productivity correlation
  if (recentAvg.energy >= 8 && recentAvg.focus >= 8) {
    insights.push({
      id: 'energy-focus-positive',
      type: 'positive',
      message: '⚡ High energy days lead to better focus. Maintain this rhythm.',
    });
  }

  if (recentAvg.energy < 5 && recentAvg.focus < 5) {
    insights.push({
      id: 'energy-focus-warning',
      type: 'warning',
      message: '⚠️ Low energy and focus detected. Check sleep quality and stress levels.',
    });
  }

  // Rule 3: Stress impact
  if (recentAvg.stress >= 8 && recentAvg.rating <= 6) {
    insights.push({
      id: 'stress-high',
      type: 'warning',
      message: '🔴 High stress (8+/10) is affecting your overall performance. Try relaxation techniques.',
    });
  }

  // Rule 4: Obstacle frequency
  const obstacleFrequency = countObstacles(recent);
  const mostCommonObstacle = Object.entries(obstacleFrequency).sort(([, a], [, b]) => b - a)[0];

  if (mostCommonObstacle && mostCommonObstacle[1] >= 3) {
    const obstacleName = formatObstacleName(mostCommonObstacle[0]);
    insights.push({
      id: 'obstacle-pattern',
      type: 'neutral',
      message: `📋 "${obstacleName}" appears ${mostCommonObstacle[1]} times. Consider creating a strategy to address it.`,
    });
  }

  // Rule 5: Progress comparison
  if (olderAvg) {
    const ratingChange = recentAvg.rating - olderAvg.rating;
    const focusChange = recentAvg.focus - olderAvg.focus;

    if (ratingChange >= 2) {
      insights.push({
        id: 'rating-improvement',
        type: 'positive',
        message: `🎯 Your rating improved by ${ratingChange.toFixed(1)} points! Keep up the momentum.`,
      });
    } else if (ratingChange <= -2) {
      insights.push({
        id: 'rating-decline',
        type: 'warning',
        message: `⬇️ Your rating declined by ${Math.abs(ratingChange).toFixed(1)} points. Review recent obstacles.`,
      });
    }

    if (focusChange >= 2) {
      insights.push({
        id: 'focus-improvement',
        type: 'positive',
        message: `🧠 Focus improved significantly (+ ${focusChange.toFixed(1)} points). Great progress!`,
      });
    }
  }

  // Rule 6: Stress trend
  if (recent.length >= 3) {
    const stressTrend = recent.slice(0, 3).map(d => d.stress).reduce((a, b) => a + b) / 3;
    if (stressTrend <= 3) {
      insights.push({
        id: 'stress-low',
        type: 'positive',
        message: '✅ Stress is low - excellent mental health status!',
      });
    }
  }

  // Rule 7: Energy consistency
  const energyValues = recent.map(d => d.energy);
  const energyStdDev = calculateStandardDeviation(energyValues);
  if (energyStdDev > 3) {
    insights.push({
      id: 'energy-unstable',
      type: 'neutral',
      message: '⚙️ Energy levels are fluctuating. Analyze what activities boost or drain your energy.',
    });
  }

  // Remove duplicates and limit to 5
  const uniqueInsights = Array.from(
    new Map(insights.map(i => [i.id, i])).values()
  ).slice(0, 5);

  return uniqueInsights;
}

function calculateAverages(debriefs: DailyDebrief[]) {
  if (debriefs.length === 0) {
    return { rating: 0, sleep: 0, energy: 0, focus: 0, stress: 0 };
  }

  return {
    rating: debriefs.reduce((sum, d) => sum + d.rating, 0) / debriefs.length,
    sleep: debriefs.reduce((sum, d) => sum + d.sleepHours, 0) / debriefs.length,
    energy: debriefs.reduce((sum, d) => sum + d.energy, 0) / debriefs.length,
    focus: debriefs.reduce((sum, d) => sum + d.focus, 0) / debriefs.length,
    stress: debriefs.reduce((sum, d) => sum + d.stress, 0) / debriefs.length,
  };
}

function countObstacles(debriefs: DailyDebrief[]): Record<string, number> {
  const counts: Record<string, number> = {};

  debriefs.forEach(d => {
    counts[d.obstacle] = (counts[d.obstacle] || 0) + 1;
  });

  return counts;
}

function formatObstacleName(obstacle: string): string {
  return obstacle
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function calculateStandardDeviation(values: number[]): number {
  if (values.length === 0) return 0;

  const mean = values.reduce((a, b) => a + b) / values.length;
  const squareDiffs = values.map(v => Math.pow(v - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b) / values.length;

  return Math.sqrt(avgSquareDiff);
}

export function getMostFrequentObstacle(debriefs: DailyDebrief[]): ObstacleType | null {
  if (debriefs.length === 0) return null;

  const counts = countObstacles(debriefs);
  const entries = Object.entries(counts).sort(([, a], [, b]) => b - a);

  return entries.length > 0 ? (entries[0][0] as ObstacleType) : null;
}

export function calculateStreak(debriefs: DailyDebrief[]): number {
  if (debriefs.length === 0) return 0;

  const sortedDebriefs = [...debriefs].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  const today = new Date();

  for (let i = 0; i <= 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];

    const found = sortedDebriefs.find(d => d.date === dateStr);
    if (found) {
      streak++;
    } else if (streak > 0) {
      break;
    }
  }

  return streak;
}
