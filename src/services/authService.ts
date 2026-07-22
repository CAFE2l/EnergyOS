import { api, type ApiResponse } from './api';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  createdAt: string;
  xpTotal?: number;
  xpWeekly?: number;
  currentStreak?: number;
  isPublic?: boolean;
  settings?: {
    username: string;
    theme: string;
    dailyGoal: number;
    country?: string;
  };
}

interface SyncResponse {
  user: UserProfile;
}

interface MeResponse {
  user: UserProfile;
}

interface ProfileResponse {
  user: UserProfile;
}

export const authService = {
  async syncUser(displayName?: string): Promise<UserProfile> {
    const response = await api.post<ApiResponse<SyncResponse>>('/auth/sync', {
      displayName,
    });
    return response.data!.user;
  },

  async getMe(): Promise<UserProfile> {
    const response = await api.get<ApiResponse<MeResponse>>('/auth/me');
    return response.data!.user;
  },

  async updateProfile(displayName: string): Promise<UserProfile> {
    const response = await api.put<ApiResponse<ProfileResponse>>('/auth/profile', {
      displayName,
    });
    return response.data!.user;
  },

  async saveAvatarUrl(avatarUrl: string): Promise<UserProfile> {
    const response = await api.post<ApiResponse<{ user: UserProfile }>>(
      '/avatar',
      { avatarUrl }
    );
    return response.data!.user;
  },

  async deleteAvatar(): Promise<UserProfile> {
    const response = await api.delete<{ success: boolean; message: string; user: UserProfile }>('/user/avatar');
    return response.user;
  },

  async updateName(displayName: string): Promise<UserProfile> {
    const response = await api.patch<{ success: boolean; message: string; user: UserProfile }>('/user/name', { displayName });
    return response.user;
  },

  async updateEmail(email: string): Promise<UserProfile> {
    const response = await api.patch<{ success: boolean; message: string; user: UserProfile }>('/user/email', { email });
    return response.user;
  },

  async updatePassword(password: string): Promise<UserProfile> {
    const response = await api.patch<{ success: boolean; message: string; user: UserProfile }>('/user/password', { password });
    return response.user;
  },

  async updateAvatar(avatarUrl: string): Promise<UserProfile> {
    const response = await api.patch<{ success: boolean; message: string; user: UserProfile }>('/user/avatar', { avatarUrl });
    return response.user;
  },
};
