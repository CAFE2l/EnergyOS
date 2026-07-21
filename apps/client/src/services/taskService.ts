import api from './api';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  date: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const taskService = {
  async getTodayTasks(): Promise<Task[]> {
    const { data } = await api.get<ApiResponse<{ tasks: Task[] }>>('/tasks');
    return data.data.tasks;
  },

  async createTask(title: string): Promise<Task> {
    const { data } = await api.post<ApiResponse<{ task: Task }>>('/tasks', { title });
    return data.data.task;
  },

  async updateTask(id: string, updates: { title?: string; completed?: boolean }): Promise<Task> {
    const { data } = await api.patch<ApiResponse<{ task: Task }>>(`/tasks/${id}`, updates);
    return data.data.task;
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
