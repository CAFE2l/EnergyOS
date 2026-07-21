import api from './api';

export interface HistoryEntry {
  id: string;
  date: string;
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
  perfectDay: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const historyService = {
  async getHistory(): Promise<HistoryEntry[]> {
    const { data } = await api.get<ApiResponse<{ history: HistoryEntry[] }>>('/history');
    return data.data.history;
  },
};
