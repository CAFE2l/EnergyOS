export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  completedAt: Date | null;
  date: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  completedTasks: number;
  totalTasks: number;
  percentage: number;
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
