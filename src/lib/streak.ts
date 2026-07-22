import type { HistoryEntry, DailyDebrief } from '@/types/index';
import {
  getLocalDateString,
  subtractLocalDays,
} from '@/lib/dates';

/**
 * Minimum task completion % required for a day to count toward the streak.
 * Spec: ≥50% of tasks completed → +1 streak day.
 */
export const STREAK_TASK_THRESHOLD = 50;

/**
 * Minimum task completion % required to award daily XP.
 * Spec: ≥80% → 10 XP streak-day bonus + 5 XP per completed task.
 */
export const XP_AWARD_THRESHOLD = 80;

export interface StreakLookups {
  historyByDate: Map<string, HistoryEntry>;
  debriefDates: Set<string>;
}

export function buildStreakLookups(
  history: HistoryEntry[],
  debriefs: DailyDebrief[] = []
): StreakLookups {
  return {
    historyByDate: new Map(history.map((h) => [h.date, h])),
    debriefDates: new Set(debriefs.map((d) => d.date)),
  };
}

/**
 * A day counts toward the streak only when:
 * 1. There is at least one task for that date (history entry with totalTasks > 0), AND
 * 2. Completion percentage is ≥ taskThreshold (default 50%).
 *
 * Days with debriefs but no tasks do NOT count (fixes inflated 30-day streaks).
 * Streak starts only after the first valid task-completion day.
 */
export function isDayQualified(
  date: string,
  historyByDate: Map<string, HistoryEntry>,
  _debriefDates: Set<string> = new Set(),
  taskThreshold: number = STREAK_TASK_THRESHOLD
): boolean {
  const entry = historyByDate.get(date);

  // No history / no tasks → never qualifies (prevents empty-day streaks)
  if (!entry || entry.totalTasks <= 0) return false;

  return entry.percentage >= taskThreshold;
}

export interface CalculateStreakOptions {
  /** Anchor date for counting (defaults to today, local). */
  referenceDate?: string;
  /**
   * When true, an incomplete today does not break the streak — counting starts
   * from yesterday until today qualifies.
   */
  graceForIncompleteToday?: boolean;
  /** Task completion threshold (0–100). Defaults to STREAK_TASK_THRESHOLD. */
  taskThreshold?: number;
  /**
   * Earliest date that can count toward the streak. Prevents phantom streaks
   * from old history entries before the user started tracking properly.
   * YYYY-MM-DD format.
   */
  firstQualifiedDate?: string | null;
}

/**
 * Counts consecutive qualified local calendar days ending at the reference date.
 * Returns 0 if the user has never completed a valid streak day.
 */
export function calculateStreak(
  history: HistoryEntry[],
  debriefs: DailyDebrief[] = [],
  options: CalculateStreakOptions = {}
): number {
  const referenceDate = options.referenceDate ?? getLocalDateString();
  const graceForIncompleteToday = options.graceForIncompleteToday ?? true;
  const taskThreshold = options.taskThreshold ?? STREAK_TASK_THRESHOLD;
  const firstQualifiedDate = options.firstQualifiedDate ?? null;
  const today = getLocalDateString();

  const { historyByDate, debriefDates } = buildStreakLookups(history, debriefs);

  // No task history at all → streak is always 0
  const hasAnyTasks = history.some((h) => h.totalTasks > 0);
  if (!hasAnyTasks) return 0;

  let cursor = referenceDate;

  if (
    graceForIncompleteToday &&
    cursor === today &&
    !isDayQualified(cursor, historyByDate, debriefDates, taskThreshold)
  ) {
    cursor = subtractLocalDays(cursor, 1);
  }

  let streak = 0;
  const maxIterations = 366 * 10;

  for (let i = 0; i < maxIterations; i++) {
    // Stop at firstQualifiedDate — streak cannot extend before user's first real day
    if (firstQualifiedDate && cursor < firstQualifiedDate) break;
    if (!isDayQualified(cursor, historyByDate, debriefDates, taskThreshold)) break;
    streak++;
    cursor = subtractLocalDays(cursor, 1);
  }

  return streak;
}

/**
 * Whether a day earns XP under the ≥80% rule.
 * Pure helper used by XP calculation and UI tooltips.
 */
export function isDayXPEligible(
  percentage: number,
  totalTasks: number,
  threshold: number = XP_AWARD_THRESHOLD
): boolean {
  if (totalTasks <= 0) return false;
  return percentage >= threshold;
}
