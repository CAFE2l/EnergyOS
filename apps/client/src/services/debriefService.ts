import api from './api';

export interface DailyDebrief {
  id: string;
  date: string;
  dayRating: number;
  sleepHours: number;
  energy: number;
  focus: number;
  stress: number;
  obstacle: string | null;
  reflection: string | null;
}

export interface DebriefFormData {
  dayRating: number;
  sleepHours: number;
  energy: number;
  focus: number;
  stress: number;
  obstacle?: string;
  reflection?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface AnalyticsData {
  averageMetrics: {
    rating: number;
    sleep: number;
    energy: number;
    focus: number;
    stress: number;
  };
  obstacleAnalysis: {
    obstacle: string;
    count: number;
    percentage: number;
  }[];
  completionTrend: {
    date: string;
    completion: number;
  }[];
  insights: {
    id: string;
    type: 'warning' | 'positive' | 'neutral';
    message: string;
  }[];
}

export const debriefService = {
  async createDebrief(debriefData: DebriefFormData): Promise<DailyDebrief> {
    const { data } = await api.post<ApiResponse<{ debrief: DailyDebrief }>>('/daily-debrief', debriefData);
    return data.data.debrief;
  },

  async getDebriefByDate(date: string): Promise<DailyDebrief | null> {
    try {
      const { data } = await api.get<ApiResponse<{ debrief: DailyDebrief }>>(`/daily-debrief/${date}`);
      return data.data.debrief;
    } catch {
      return null;
    }
  },

  async getAnalytics(): Promise<AnalyticsData> {
    const { data } = await api.get<ApiResponse<AnalyticsData>>('/analytics');
    return data.data;
  },
};
