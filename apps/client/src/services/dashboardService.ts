import api from './api';

export interface DashboardData {
  todayProgress: number;
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
  perfectDays: number;
  currentStreak: number;
  todaysTasks: {
    id: string;
    title: string;
    completed: boolean;
    completedAt: string | null;
    createdAt: string;
    date: string;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const dashboardService = {
  async getDashboard(): Promise<DashboardData> {
    const { data } = await api.get<ApiResponse<DashboardData>>('/dashboard');
    return data.data;
  },
};
