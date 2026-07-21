export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date | string;
  completedAt: Date | string | null;
  date: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
  perfectDay: boolean;
}

export interface Settings {
  id: 'default';
  theme: 'dark' | 'light';
  username: string;
  dailyGoal: number;
}

export interface DayStatus {
  date: string;
  status: 'perfect' | 'partial' | 'failed';
  completedTasks: number;
  totalTasks: number;
}

export type MissionStatus = 'yes' | 'partial' | 'no';

export type ObstacleType =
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
  dayRating: number;
  missionStatus?: MissionStatus;
  sleepHours: number;
  energy: number;
  focus: number;
  stress: number;
  obstacle: string | null;
  obstacleDescription?: string;
  reflection: string | null;
  createdAt?: Date | string;
}

export type DebriefFormData = {
  dayRating: number;
  sleepHours: number;
  energy: number;
  focus: number;
  stress: number;
  obstacle?: string;
  reflection?: string;
};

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
