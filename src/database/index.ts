import DexieBase, { type Table } from 'dexie';
import type {
  Task,
  HistoryEntry,
  Settings,
  DailyDebrief,
  Priority,
  ScreenshotRecord,
  LeaderboardEntry,
  DailyXPRecord,
  StorePurchase,
  WeeklyCoinAward,
} from '@/types/index';
import { getLocalDateString, addLocalDays, subtractLocalDays, isLocalDateAfter } from '@/lib/dates';
import {
  buildStreakLookups,
  calculateStreak,
  isDayQualified,
  STREAK_TASK_THRESHOLD,
} from '@/lib/streak';
import { calculateDailyXP, checkStreakMilestone } from '@/lib/xp';
import { getLevelFromXP } from '@/lib/levels';
import { getDefaultTimezone } from '@/lib/timezone';
import { getISOWeekKey, getISOWeekMonday } from '@/lib/week';

export class HellWeekDB extends DexieBase {
  tasks!: Table<Task, string>;
  history!: Table<HistoryEntry, string>;
  settings!: Table<Settings, string>;
  daily_debrief!: Table<DailyDebrief, string>;
  screenshots!: Table<ScreenshotRecord, string>;
  leaderboard!: Table<LeaderboardEntry, string>;
  xp_days!: Table<DailyXPRecord & { id: string }, string>;
  store!: Table<StorePurchase, string>;
  coin_awards!: Table<WeeklyCoinAward, string>;

  constructor() {
    super('HellWeekDB');
    this.version(1).stores({
      tasks: '++id, date, completed',
      history: 'date',
      settings: 'id',
    });
    this.version(2).stores({
      daily_debrief: '++id, &date, createdAt',
    });
    this.version(3).stores({
      tasks: '++id, date, completed, priority, position',
    });
    // v4: leaderboard / XP / screenshot anti-cheat tables
    this.version(4).stores({
      tasks: 'id, date, completed, priority, position, screenshotHash',
      screenshots: 'id, &hash, taskId, date, synced, createdAt',
      leaderboard: 'id, userId, weekKey, weeklyXP, totalXP, rank, isSelf',
      xp_days: 'id, &date, total, xpEligible',
    });
    // v5: dual reward system. XP remains derived from xp_days; coins and
    // purchases have their own durable, transaction-safe records.
    this.version(5).stores({
      settings: 'id, totalXP, coins',
      store: 'id, itemId, purchasedAt, &entitlementKey',
      coin_awards: 'id, &weekKey, rank, awardedAt',
    });
  }
}

export const db = new HellWeekDB();

export function normalizeSettings(raw: Partial<Settings> & { id: 'default' }): Settings {
  const totalXP = raw.totalXP ?? 0;
  return {
    id: 'default',
    theme: raw.theme ?? 'dark',
    username: raw.username ?? 'User',
    dailyGoal: raw.dailyGoal ?? 5,
    lastStreakCheck: raw.lastStreakCheck ?? getLocalDateString(),
    currentStreak: raw.currentStreak ?? 0,
    streakTaskThreshold: raw.streakTaskThreshold ?? STREAK_TASK_THRESHOLD,
    timezone: raw.timezone ?? getDefaultTimezone(),
    notificationsEnabled: raw.notificationsEnabled ?? false,
    lastMilestoneAwarded: raw.lastMilestoneAwarded ?? 0,
    dailyXP: raw.dailyXP ?? undefined,
    totalXP,
    coins: raw.coins ?? 0,
    weeklyXP: raw.weeklyXP ?? 0,
    weeklyXPWeekKey: raw.weeklyXPWeekKey ?? getISOWeekKey(),
    level: raw.level ?? getLevelFromXP(totalXP),
    country: raw.country ?? '',
    memberSince: raw.memberSince ?? new Date().toISOString(),
    firstQualifiedDate: raw.firstQualifiedDate ?? null,
  };
}

export async function initializeSettings(): Promise<void> {
  const existing = await db.settings.get('default');
  if (!existing) {
    await db.settings.add(
      normalizeSettings({
        id: 'default',
        theme: 'dark',
        username: 'User',
        dailyGoal: 5,
        currentStreak: 0,
        totalXP: 0,
        coins: 0,
        weeklyXP: 0,
        memberSince: new Date().toISOString(),
      })
    );
  } else if (!existing.memberSince) {
    // Backfill memberSince for existing installs
    await db.settings.update('default', {
      memberSince: new Date().toISOString(),
    });
  }
}

export async function createTask(title: string, priority: Priority = 'medium'): Promise<Task> {
  const today = getLocalDateString();
  const existingTasks = await db.tasks.where('date').equals(today).toArray();
  const position = existingTasks.length;
  const task: Task = {
    id: crypto.randomUUID(),
    title,
    priority,
    position,
    completed: false,
    createdAt: new Date(),
    completedAt: null,
    updatedAt: null,
    date: today,
    screenshotHash: null,
  };
  await db.tasks.add(task);
  await calculateDayStats(today);
  await recalculateAndPersistStreak();
  return task;
}

export async function getTodayTasks(): Promise<Task[]> {
  const today = getLocalDateString();
  const tasks = await db.tasks.where('date').equals(today).toArray();
  return tasks.sort((a: Task, b: Task) => (a.position ?? 0) - (b.position ?? 0));
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  await db.tasks.update(id, { ...updates, updatedAt: new Date() });
}

export async function deleteTask(id: string): Promise<void> {
  const task = await db.tasks.get(id);
  if (!task) return;
  await db.tasks.delete(id);
  await calculateDayStats(task.date);
  await recalculateAndPersistStreak();
}

export async function completeTask(
  id: string,
  options?: { screenshotHash?: string }
): Promise<void> {
  const task = await db.tasks.get(id);
  if (!task) return;
  // Task completion is the source of XP; require the verifier's unique hash
  // so callers cannot bypass the screenshot anti-cheat flow.
  if (!options?.screenshotHash && !task.screenshotHash) {
    throw new Error('Screenshot verification is required before completing a task.');
  }
  await db.tasks.update(id, {
    completed: true,
    completedAt: new Date(),
    updatedAt: new Date(),
    screenshotHash: options?.screenshotHash ?? task.screenshotHash ?? null,
  });
  await calculateDayStats(task.date);
  await recalculateAndPersistStreak();
}

export async function uncompleteTask(id: string): Promise<void> {
  const task = await db.tasks.get(id);
  if (!task) return;
  await db.tasks.update(id, {
    completed: false,
    completedAt: null,
    updatedAt: new Date(),
    screenshotHash: null,
  });
  await calculateDayStats(task.date);
  await recalculateAndPersistStreak();
}

export async function updateTaskPositions(
  updates: { id: string; position: number }[]
): Promise<void> {
  await db.transaction('rw', db.tasks, async () => {
    for (const update of updates) {
      await db.tasks.update(update.id, { position: update.position, updatedAt: new Date() });
    }
  });
}

export async function reorderTasks(orderedIds: string[]): Promise<void> {
  const updates = orderedIds.map((id, index) => ({ id, position: index }));
  await updateTaskPositions(updates);
}

export async function sortTasksByPriority(date: string): Promise<void> {
  const tasks = await db.tasks.where('date').equals(date).toArray();
  const priorityOrder: Record<Priority, number> = {
    maximum: 0,
    high: 1,
    medium: 2,
    low: 3,
  };
  const sorted = [...tasks].sort((a: Task, b: Task) => {
    const pa = priorityOrder[a.priority] ?? 2;
    const pb = priorityOrder[b.priority] ?? 2;
    if (pa !== pb) return pa - pb;
    return (a.position ?? 0) - (b.position ?? 0);
  });
  const updates = sorted.map((t: Task, i: number) => ({ id: t.id, position: i }));
  await updateTaskPositions(updates);
}

export async function sortTasksByCreation(date: string): Promise<void> {
  const tasks = await db.tasks.where('date').equals(date).toArray();
  const sorted = [...tasks].sort((a: Task, b: Task) => {
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
  const updates = sorted.map((t: Task, i: number) => ({ id: t.id, position: i }));
  await updateTaskPositions(updates);
}

export async function getTasksByPriorityStats(
  date: string
): Promise<{ priority: Priority; total: number; completed: number; percentage: number }[]> {
  const tasks = await db.tasks.where('date').equals(date).toArray();
  const priorities: Priority[] = ['maximum', 'high', 'medium', 'low'];

  return priorities.map((priority) => {
    const filtered = tasks.filter((t: Task) => t.priority === priority);
    const completed = filtered.filter((t: Task) => t.completed).length;
    const total = filtered.length;
    return {
      priority,
      total,
      completed,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });
}

export async function getAllTasks(): Promise<Task[]> {
  return await db.tasks.toArray();
}

export async function calculateDayStats(date: string): Promise<HistoryEntry | null> {
  const tasks = await db.tasks.where('date').equals(date).toArray();

  if (tasks.length === 0) {
    await db.history.delete(date);
    return null;
  }

  const completedTasks = tasks.filter((t: Task) => t.completed).length;
  const totalTasks = tasks.length;
  const percentage = Math.round((completedTasks / totalTasks) * 100);

  const existing = await db.history.get(date);
  const entry: HistoryEntry = {
    id: existing?.id ?? crypto.randomUUID(),
    date,
    completedTasks,
    totalTasks,
    percentage,
  };

  await db.history.put(entry);
  return entry;
}

export async function getAllHistory(): Promise<HistoryEntry[]> {
  return await db.history.toArray();
}

export async function getSettings(): Promise<Settings> {
  const settings = await db.settings.get('default');
  if (!settings) {
    await initializeSettings();
    return normalizeSettings((await db.settings.get('default'))!);
  }
  return normalizeSettings(settings);
}

export async function updateSettings(updates: Partial<Settings>): Promise<void> {
  await db.settings.update('default', updates);
}

export async function saveDebrief(
  data: Omit<DailyDebrief, 'id' | 'createdAt' | 'date'>
): Promise<DailyDebrief> {
  const today = getLocalDateString();
  const entry: DailyDebrief = {
    ...data,
    id: crypto.randomUUID(),
    date: today,
    createdAt: new Date(),
  };
  await db.daily_debrief.put(entry);
  await recalculateAndPersistStreak();
  return entry;
}

export async function getTodayDebrief(): Promise<DailyDebrief | undefined> {
  const today = getLocalDateString();
  return await db.daily_debrief.where('date').equals(today).first();
}

export async function getDebriefByDate(date: string): Promise<DailyDebrief | undefined> {
  return await db.daily_debrief.where('date').equals(date).first();
}

export async function getAllDebriefs(): Promise<DailyDebrief[]> {
  return await db.daily_debrief.orderBy('date').reverse().toArray();
}

export async function getDebriefRange(
  startDate: string,
  endDate: string
): Promise<DailyDebrief[]> {
  return await db.daily_debrief.where('date').between(startDate, endDate, true, true).toArray();
}

export async function getDebriefCount(): Promise<number> {
  return await db.daily_debrief.count();
}

// ── XP Aggregation ────────────────────────────────────────────

/**
 * Recompute totalXP / weeklyXP from the xp_days table and settings.
 * Weekly XP is the sum of daily totals from the current ISO week Monday onward.
 */
export async function recomputeXPTotals(): Promise<{
  totalXP: number;
  weeklyXP: number;
  level: ReturnType<typeof getLevelFromXP>;
}> {
  const allDays = await db.xp_days.toArray();
  const weekKey = getISOWeekKey();
  const weekMonday = getISOWeekMonday();

  const totalXP = allDays.reduce((sum, d) => sum + (d.total ?? 0), 0);
  const weeklyXP = allDays
    .filter((d) => d.date >= weekMonday)
    .reduce((sum, d) => sum + (d.total ?? 0), 0);

  const level = getLevelFromXP(totalXP);

  await updateSettings({
    totalXP,
    weeklyXP,
    weeklyXPWeekKey: weekKey,
    level,
  });

  return { totalXP, weeklyXP, level };
}

/**
 * Calculate XP for a given day from tasks + optional debrief, persist to
 * xp_days + settings.dailyXP, then recompute lifetime totals.
 */
export async function calculateAndPersistDailyXP(
  date: string,
  milestoneBonus = 0
): Promise<DailyXPRecord> {
  const tasks = await db.tasks.where('date').equals(date).toArray();
  const debrief = await db.daily_debrief.where('date').equals(date).first();
  const breakdown = calculateDailyXP(tasks, !!debrief);

  const record: DailyXPRecord = {
    date,
    total: breakdown.total + milestoneBonus,
    taskXP: breakdown.taskXP,
    streakDayBonus: breakdown.streakDayBonus,
    debriefXP: breakdown.debriefXP,
    milestoneBonus,
    completedTasks: breakdown.completedTasks,
    percentage: breakdown.percentage,
    xpEligible: breakdown.xpEligible,
  };

  await db.xp_days.put({ ...record, id: date });
  await updateSettings({ dailyXP: record });
  await recomputeXPTotals();

  return record;
}

/**
 * Recalculate streak and check for milestone bonuses.
 * Streak only starts after the first valid (≥50%) task-completion day.
 */
export async function recalculateAndPersistStreak(): Promise<number> {
  const [history, debriefs, settings] = await Promise.all([
    getAllHistory(),
    getAllDebriefs(),
    getSettings(),
  ]);
  const today = getLocalDateString();
  const previousStreak = settings.currentStreak ?? 0;
  const streak = calculateStreak(history, debriefs, {
    taskThreshold: settings.streakTaskThreshold,
    firstQualifiedDate: settings.firstQualifiedDate,
  });

  const lastAwarded = settings.lastMilestoneAwarded ?? 0;
  const { bonusXP, milestone } = checkStreakMilestone(previousStreak, streak, lastAwarded);

  // Track first qualified date so streak cannot invent history before first real day
  let firstQualifiedDate = settings.firstQualifiedDate ?? null;
  if (!firstQualifiedDate && streak > 0) {
    const { historyByDate, debriefDates } = buildStreakLookups(history, debriefs);
    const threshold = settings.streakTaskThreshold ?? STREAK_TASK_THRESHOLD;
    // Walk history ascending to find earliest qualified day
    const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
    for (const entry of sorted) {
      if (isDayQualified(entry.date, historyByDate, debriefDates, threshold)) {
        firstQualifiedDate = entry.date;
        break;
      }
    }
  }

  const updates: Partial<Settings> = {
    currentStreak: streak,
    lastStreakCheck: today,
    firstQualifiedDate,
  };

  if (milestone) {
    updates.lastMilestoneAwarded = milestone.days;
  }

  await updateSettings(updates);
  await calculateAndPersistDailyXP(today, bonusXP);

  // Keep local leaderboard self-entry in sync
  try {
    const { upsertSelfLeaderboardEntry } = await import('@/services/leaderboardService');
    await upsertSelfLeaderboardEntry();
  } catch {
    // Non-critical — leaderboard service may not be ready during early boot
  }

  return streak;
}

/**
 * Called on app open. If the local calendar day changed since the last check,
 * validates each closed day in between before recalculating the streak.
 */
export async function syncStreakOnAppOpen(): Promise<number> {
  const settings = await getSettings();
  const today = getLocalDateString();
  const lastCheck = settings.lastStreakCheck;

  if (lastCheck === today) {
    await calculateAndPersistDailyXP(today);
    return recalculateAndPersistStreak();
  }

  const [history, debriefs] = await Promise.all([getAllHistory(), getAllDebriefs()]);
  const { historyByDate, debriefDates } = buildStreakLookups(history, debriefs);
  const taskThreshold = settings.streakTaskThreshold ?? STREAK_TASK_THRESHOLD;
  const previousStreak = settings.currentStreak ?? 0;
  const yesterday = subtractLocalDays(today, 1);
  const firstQualifiedDate = settings.firstQualifiedDate ?? null;

  if (lastCheck && !isLocalDateAfter(lastCheck, yesterday)) {
    let checkDate = addLocalDays(lastCheck, 1);

    while (!isLocalDateAfter(checkDate, yesterday)) {
      if (!isDayQualified(checkDate, historyByDate, debriefDates, taskThreshold)) {
        const streak = calculateStreak(history, debriefs, { taskThreshold, firstQualifiedDate });

        const lastAwarded = settings.lastMilestoneAwarded ?? 0;
        const { bonusXP, milestone } = checkStreakMilestone(previousStreak, streak, lastAwarded);
        const updates: Partial<Settings> = {
          currentStreak: streak,
          lastStreakCheck: today,
        };
        if (milestone) {
          updates.lastMilestoneAwarded = milestone.days;
        }
        await updateSettings(updates);
        await calculateAndPersistDailyXP(today, bonusXP);
        return streak;
      }
      checkDate = addLocalDays(checkDate, 1);
    }
  }

  const streak = calculateStreak(history, debriefs, { taskThreshold, firstQualifiedDate });
  const lastAwarded = settings.lastMilestoneAwarded ?? 0;
  const { bonusXP, milestone } = checkStreakMilestone(previousStreak, streak, lastAwarded);
  const updates: Partial<Settings> = {
    currentStreak: streak,
    lastStreakCheck: today,
  };
  if (milestone) {
    updates.lastMilestoneAwarded = milestone.days;
  }
  await updateSettings(updates);
  await calculateAndPersistDailyXP(today, bonusXP);
  return streak;
}

/** Wipes all local Dexie data and re-initializes default settings. */
export async function clearLocalDexieData(): Promise<void> {
  await db.transaction(
    'rw',
    [db.tasks, db.history, db.daily_debrief, db.settings, db.screenshots, db.leaderboard, db.xp_days, db.store, db.coin_awards],
    async () => {
      await Promise.all([
        db.tasks.clear(),
        db.history.clear(),
        db.daily_debrief.clear(),
        db.settings.clear(),
        db.screenshots.clear(),
        db.leaderboard.clear(),
        db.xp_days.clear(),
        db.store.clear(),
        db.coin_awards.clear(),
      ]);
    }
  );
  await initializeSettings();
}
