import api from './api';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

export interface RegisterResponse {
  user: AuthUser;
  token: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const authService = {
  async register(email: string, username: string, password: string): Promise<LoginResponse> {
    const { data } = await api.post<ApiResponse<RegisterResponse>>('/auth/register', {
      email,
      username,
      password,
    });
    return data.data;
  },

  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', {
      email,
      password,
    });
    return data.data;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await api.get<ApiResponse<{ user: AuthUser & { settings?: { username: string; theme: string; dailyGoal: number } } }>>('/auth/me');
    return data.data.user;
  },

  setToken(token: string): void {
    localStorage.setItem('energyos_token', token);
  },

  getToken(): string | null {
    return localStorage.getItem('energyos_token');
  },

  setUser(user: AuthUser): void {
    localStorage.setItem('energyos_user', JSON.stringify(user));
  },

  getUser(): AuthUser | null {
    const stored = localStorage.getItem('energyos_user');
    return stored ? JSON.parse(stored) : null;
  },

  logout(): void {
    localStorage.removeItem('energyos_token');
    localStorage.removeItem('energyos_user');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('energyos_token');
  },
};
