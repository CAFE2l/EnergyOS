import DexieBase from 'dexie';
import type { Task, HistoryEntry, Settings, DailyDebrief } from '@/types/index';

export class HellWeekDB extends DexieBase {
  tasks!: any;
  history!: any;
  settings!: any;
  daily_debrief!: any;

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
  }
}

export const db = new HellWeekDB();

export async function initializeSettings(): Promise<void> {
  const existing = await db.settings.get('default');
  if (!existing) {
    await db.settings.add({
      id: 'default',
      theme: 'dark',
      username: 'User',
      dailyGoal: 5,
    });
  }
}

export async function createTask(title: string): Promise<Task> {
  const today = new Date().toISOString().split('T')[0];
  const task: Task = {
    id: crypto.randomUUID(),
    title,
    completed: false,
    createdAt: new Date(),
    completedAt: null,
    date: today,
  };
  await db.tasks.add(task);
  return task;
}

export async function getTodayTasks(): Promise<Task[]> {
  const today = new Date().toISOString().split('T')[0];
  return await db.tasks.where('date').equals(today).toArray();
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  await db.tasks.update(id, updates);
}

export async function deleteTask(id: string): Promise<void> {
  await db.tasks.delete(id);
}

export async function completeTask(id: string): Promise<void> {
  await db.tasks.update(id, {
    completed: true,
    completedAt: new Date(),
  });
}

export async function uncompleteTask(id: string): Promise<void> {
  await db.tasks.update(id, {
    completed: false,
    completedAt: null,
  });
}

export async function calculateDayStats(date: string): Promise<HistoryEntry | null> {
  const tasks = await db.tasks.where('date').equals(date).toArray();
  if (tasks.length === 0) return null;

  const completedTasks = tasks.filter((t: Task) => t.completed).length;
  const totalTasks = tasks.length;
  const percentage = Math.round((completedTasks / totalTasks) * 100);

  const entry: HistoryEntry = {
    id: crypto.randomUUID(),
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
    return (await db.settings.get('default'))!;
  }
  return settings;
}

export async function updateSettings(updates: Partial<Settings>): Promise<void> {
  await db.settings.update('default', updates);
}

export async function saveDebrief(data: Omit<DailyDebrief, 'id' | 'createdAt' | 'date'>): Promise<DailyDebrief> {
  const today = new Date().toISOString().split('T')[0];
  const entry: DailyDebrief = {
    ...data,
    id: crypto.randomUUID(),
    date: today,
    createdAt: new Date(),
  };
  await db.daily_debrief.put(entry);
  return entry;
}

export async function getTodayDebrief(): Promise<DailyDebrief | undefined> {
  const today = new Date().toISOString().split('T')[0];
  return await db.daily_debrief.where('date').equals(today).first();
}

export async function getDebriefByDate(date: string): Promise<DailyDebrief | undefined> {
  return await db.daily_debrief.where('date').equals(date).first();
}

export async function getAllDebriefs(): Promise<DailyDebrief[]> {
  return await db.daily_debrief.orderBy('date').reverse().toArray();
}

export async function getDebriefRange(startDate: string, endDate: string): Promise<DailyDebrief[]> {
  return await db.daily_debrief
    .where('date')
    .between(startDate, endDate, true, true)
    .toArray();
}

export async function getDebriefCount(): Promise<number> {
  return await db.daily_debrief.count();
}

export async function getDebriefStreak(): Promise<number> {
  const debriefs = await db.daily_debrief.orderBy('date').reverse().toArray();
  if (debriefs.length === 0) return 0;

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];
    const found = debriefs.find((d: DailyDebrief) => d.date === dateStr);
    if (found) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  return streak;
}
