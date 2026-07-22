import type { Priority } from '@/types/index';
import { XP_AWARD_THRESHOLD } from '@/lib/streak';
import { getLevelFromXP, type AchievementLevel } from '@/lib/levels';

// ── XP Constants (spec) ───────────────────────────────────────

/** Flat XP awarded per completed task when the day hits ≥80%. */
export const XP_PER_COMPLETED_TASK = 5;

/** Bonus XP for a qualifying high-performance day (≥80% completion). */
export const STREAK_DAY_XP_BONUS = 10;

/**
 * Legacy priority-weighted XP (kept for analytics/tooltips only).
 * Primary award path uses XP_PER_COMPLETED_TASK.
 */
export const TASK_XP: Record<Priority, number> = {
  low: 3,
  medium: 5,
  high: 7,
  maximum: 10,
};

export const DEBRIEF_XP = 15;

export interface StreakMilestone {
  days: number;
  xpBonus: number;
  reason: string;
  label: string;
}

export const STREAK_MILESTONES: StreakMilestone[] = [
  { days: 7, xpBonus: 50, reason: 'streak_milestone_7', label: '7-Day Streak' },
  { days: 30, xpBonus: 200, reason: 'streak_milestone_30', label: '30-Day Streak' },
  { days: 100, xpBonus: 1000, reason: 'streak_milestone_100', label: '100-Day Streak' },
];

// ── Types ─────────────────────────────────────────────────────

export interface DailyXPBreakdown {
  /** XP from completed tasks (5 × completed count when ≥80%). */
  taskXP: number;
  /** Number of completed tasks counted toward taskXP. */
  completedTasks: number;
  /** Whether the day met the ≥80% XP award threshold. */
  xpEligible: boolean;
  /** Day completion percentage (0–100). */
  percentage: number;
  /** 10 XP streak-day bonus when ≥80%, else 0. */
  streakDayBonus: number;
  /** Whether the daily debrief was completed. */
  debriefCompleted: boolean;
  /** Optional debrief XP (legacy bonus). */
  debriefXP: number;
  /** Total XP for the day before milestone bonus. */
  total: number;
}

export interface MilestoneCheckResult {
  bonusXP: number;
  milestone: StreakMilestone | null;
}

export interface XPTooltipBreakdown {
  taskXP: number;
  streakDayBonus: number;
  debriefXP: number;
  milestoneBonus: number;
  total: number;
  level: AchievementLevel;
}

// ── Pure Calculation Functions ─────────────────────────────────

/**
 * Calculate daily XP from task completion percentage.
 *
 * Rules:
 * - If completion < 80% (or no tasks) → 0 XP
 * - If completion ≥ 80%:
 *   - 5 XP per completed task
 *   - +10 XP streak-day bonus
 * - Optional debrief XP is layered on top when present
 */
export function calculateDailyXP(
  tasks: { priority: Priority; completed: boolean }[],
  hasDebrief = false,
  options: { xpThreshold?: number; includeDebriefXP?: boolean } = {}
): DailyXPBreakdown {
  const xpThreshold = options.xpThreshold ?? XP_AWARD_THRESHOLD;
  const includeDebriefXP = options.includeDebriefXP ?? false;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const percentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const xpEligible = totalTasks > 0 && percentage >= xpThreshold;

  const taskXP = xpEligible ? completedTasks * XP_PER_COMPLETED_TASK : 0;
  const streakDayBonus = xpEligible ? STREAK_DAY_XP_BONUS : 0;
  const debriefXP = includeDebriefXP && hasDebrief ? DEBRIEF_XP : 0;

  return {
    taskXP,
    completedTasks,
    xpEligible,
    percentage,
    streakDayBonus,
    debriefCompleted: hasDebrief,
    debriefXP,
    total: taskXP + streakDayBonus + debriefXP,
  };
}

/**
 * Priority-weighted task XP (legacy / analytics).
 * Not used for the primary leaderboard award path.
 */
export function calculateTaskXP(
  tasks: { priority: Priority; completed: boolean }[]
): number {
  return tasks.reduce((sum, task) => {
    if (!task.completed) return sum;
    return sum + (TASK_XP[task.priority] ?? TASK_XP.medium);
  }, 0);
}

/**
 * Check if the current streak just crossed a new milestone that hasn't been awarded yet.
 */
export function checkStreakMilestone(
  previousStreak: number,
  currentStreak: number,
  lastAwarded: number
): MilestoneCheckResult {
  if (currentStreak <= previousStreak) {
    return { bonusXP: 0, milestone: null };
  }

  const crossed = STREAK_MILESTONES.filter(
    (m) => m.days > lastAwarded && m.days <= currentStreak && m.days > previousStreak
  );

  if (crossed.length === 0) {
    return { bonusXP: 0, milestone: null };
  }

  const milestone = crossed[crossed.length - 1];
  return { bonusXP: milestone.xpBonus, milestone };
}

/** Build a tooltip-friendly XP breakdown for the UI. */
export function buildXPTooltip(
  breakdown: DailyXPBreakdown,
  milestoneBonus = 0,
  totalXP = 0
): XPTooltipBreakdown {
  return {
    taskXP: breakdown.taskXP,
    streakDayBonus: breakdown.streakDayBonus,
    debriefXP: breakdown.debriefXP,
    milestoneBonus,
    total: breakdown.total + milestoneBonus,
    level: getLevelFromXP(totalXP),
  };
}

export { getLevelFromXP };
