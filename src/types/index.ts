import type { AchievementLevel } from '@/lib/levels';

export type Priority = 'maximum' | 'high' | 'medium' | 'low';

export const PRIORITY_ORDER: Record<Priority, number> = {
  maximum: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  maximum: 'Maximum',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const PRIORITY_ICONS: Record<Priority, string> = {
  maximum: '⚡',
  high: '🔴',
  medium: '🔵',
  low: '⚪',
};

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  position: number;
  completed: boolean;
  createdAt: Date;
  completedAt: Date | null;
  updatedAt: Date | null;
  date: string;
  /** SHA-256 of verification screenshot, if provided. */
  screenshotHash?: string | null;
}

export interface PriorityStats {
  priority: Priority;
  total: number;
  completed: number;
  percentage: number;
}

export interface HistoryEntry {
  id: string;
  date: string;
  completedTasks: number;
  totalTasks: number;
  percentage: number;
}

export interface DailyXPRecord {
  date: string;
  total: number;
  taskXP: number;
  streakDayBonus: number;
  debriefXP: number;
  milestoneBonus: number;
  completedTasks: number;
  percentage: number;
  xpEligible: boolean;
}

export interface Settings {
  id: 'default';
  theme: 'dark' | 'light';
  username: string;
  dailyGoal: number;
  lastStreakCheck?: string;
  currentStreak?: number;
  /** Minimum task completion % required for streak (when tasks exist). Default: 50 */
  streakTaskThreshold?: number;
  /** IANA timezone identifier */
  timezone?: string;
  /** Planned — not wired yet */
  notificationsEnabled?: boolean;
  /** Highest streak milestone days already awarded (e.g. 7, 30, 100). */
  lastMilestoneAwarded?: number;
  /** Today's computed XP breakdown, persisted locally. */
  dailyXP?: DailyXPRecord;
  /** Lifetime XP total (local source of truth offline). */
  totalXP?: number;
  /** Spendable reward currency. XP is never converted into or deducted as coins. */
  coins?: number;
  /** Weekly XP for current ISO week. */
  weeklyXP?: number;
  /** ISO week key (e.g. "2026-W12") for weeklyXP reset. */
  weeklyXPWeekKey?: string;
  /** Achievement level derived from totalXP. */
  level?: AchievementLevel;
  /** ISO-3166 alpha-2 country code for flag display (e.g. "BR"). */
  country?: string;
  /** Account creation date (ISO string), set once on first init. */
  memberSince?: string;
  /** First date that qualified for a streak day (YYYY-MM-DD). */
  firstQualifiedDate?: string | null;
}

export type StoreItemId =
  | 'streak-insurance'
  | 'double-xp-day'
  | 'advanced-analytics'
  | 'exclusive-badge';

/** A locally persisted, completed store transaction. */
export interface StorePurchase {
  id: string;
  itemId: StoreItemId;
  price: number;
  purchasedAt: Date;
  /** Present for non-consumables; prevents a second entitlement purchase. */
  entitlementKey?: string;
}

/** Idempotency record for a weekly leaderboard coin grant. */
export interface WeeklyCoinAward {
  id: string;
  weekKey: string;
  rank: 1 | 2 | 3;
  coins: number;
  awardedAt: Date;
}

/** Screenshot verification record stored in IndexedDB. */
export interface ScreenshotRecord {
  id: string;
  /** SHA-256 hash of the file bytes. */
  hash: string;
  /** Task id this screenshot verified (if any). */
  taskId: string | null;
  /** Local date (YYYY-MM-DD) of the claim. */
  date: string;
  /** XP claimed with this screenshot. */
  xpClaimed: number;
  /** Original filename for UI. */
  fileName: string;
  /** MIME type. */
  mimeType: string;
  /** File size in bytes. */
  size: number;
  /** When the hash was stored. */
  createdAt: Date;
  /** Whether this claim has been synced to the cloud. */
  synced: boolean;
}

/** Local leaderboard entry (self + optional synced peers). */
export interface LeaderboardEntry {
  id: string;
  userId: string;
  username: string;
  country: string;
  totalXP: number;
  weeklyXP: number;
  level: AchievementLevel;
  currentStreak: number;
  rank: number;
  isSelf: boolean;
  /** ISO week key this entry belongs to. */
  weekKey: string;
  updatedAt: Date;
}

export interface DayStatus {
  date: string;
  status: 'perfect' | 'partial' | 'failed';
  completedTasks: number;
  totalTasks: number;
}

export type MissionStatus = 'yes' | 'partial' | 'no';

export type ObstacleType =
  | 'none'
  | 'poor_sleep'
  | 'phone'
  | 'social_media'
  | 'family'
  | 'school'
  | 'work'
  | 'low_motivation'
  | 'poor_planning'
  | 'health'
  | 'other';

export interface DailyDebrief {
  id: string;
  date: string;
  rating: number;
  missionStatus: MissionStatus;
  sleepHours: number;
  energy: number;
  focus: number;
  stress: number;
  obstacle: ObstacleType;
  obstacleDescription: string;
  reflection: string;
  createdAt: Date;
}

export type DebriefFormData = Omit<DailyDebrief, 'id' | 'createdAt' | 'date'>;

export interface CorrelationInsight {
  id: string;
  type: 'warning' | 'positive' | 'neutral';
  message: string;
}

export interface WeeklyReport {
  startDate: string;
  endDate: string;
  performanceScore: number;
  missionCompletion: number;
  avgSleep: number;
  avgEnergy: number;
  avgFocus: number;
  avgStress: number;
  avgRating: number;
  mostFrequentObstacle: ObstacleType | null;
  biggestImprovement: string | null;
  needsAttention: string | null;
  recommendations: string[];
  debriefCount: number;
}

export interface MonthlyReport extends WeeklyReport {
  monthLabel: string;
}

export type { AchievementLevel };
