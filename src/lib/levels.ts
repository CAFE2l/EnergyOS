/**
 * Achievement level thresholds for the global XP system.
 *
 * | Level    | XP range      |
 * |----------|---------------|
 * | Bronze   | 0 – 499       |
 * | Silver   | 500 – 999     |
 * | Gold     | 1000 – 1999   |
 * | Diamond  | 2000+         |
 */

export type AchievementLevel = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface LevelDefinition {
  level: AchievementLevel;
  label: string;
  minXP: number;
  maxXP: number | null;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

export const LEVEL_DEFINITIONS: LevelDefinition[] = [
  {
    level: 'bronze',
    label: 'Bronze',
    minXP: 0,
    maxXP: 499,
    color: 'text-amber-600',
    bgColor: 'bg-amber-600/10',
    borderColor: 'border-amber-600/30',
    icon: '🥉',
  },
  {
    level: 'silver',
    label: 'Silver',
    minXP: 500,
    maxXP: 999,
    color: 'text-gray-300',
    bgColor: 'bg-gray-300/10',
    borderColor: 'border-gray-300/30',
    icon: '🥈',
  },
  {
    level: 'gold',
    label: 'Gold',
    minXP: 1000,
    maxXP: 1999,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
    borderColor: 'border-yellow-400/30',
    icon: '🥇',
  },
  {
    level: 'diamond',
    label: 'Diamond',
    minXP: 2000,
    maxXP: null,
    color: 'text-cyan-300',
    bgColor: 'bg-cyan-300/10',
    borderColor: 'border-cyan-300/30',
    icon: '💎',
  },
];

/** Map total XP to an achievement level. */
export function getLevelFromXP(totalXP: number): AchievementLevel {
  const xp = Math.max(0, Math.floor(totalXP));
  if (xp >= 2000) return 'diamond';
  if (xp >= 1000) return 'gold';
  if (xp >= 500) return 'silver';
  return 'bronze';
}

/** Look up the display definition for a level. */
export function getLevelDefinition(level: AchievementLevel): LevelDefinition {
  return LEVEL_DEFINITIONS.find((d) => d.level === level) ?? LEVEL_DEFINITIONS[0];
}

/**
 * Progress toward the next level (0–100).
 * Diamond is always 100 (no next tier).
 */
export function getLevelProgress(totalXP: number): {
  level: AchievementLevel;
  current: number;
  nextMin: number | null;
  progressPercent: number;
} {
  const level = getLevelFromXP(totalXP);
  const def = getLevelDefinition(level);

  if (def.maxXP === null) {
    return { level, current: totalXP, nextMin: null, progressPercent: 100 };
  }

  const nextMin = def.maxXP + 1;
  const span = nextMin - def.minXP;
  const progress = Math.min(100, Math.round(((totalXP - def.minXP) / span) * 100));

  return { level, current: totalXP, nextMin, progressPercent: progress };
}
