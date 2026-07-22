import { z } from 'zod';

const themeEnum = z.enum(['dark', 'light', 'system']);
const accentColorEnum = z.enum(['purple', 'blue', 'cyan', 'yellow']);
const fontSizeEnum = z.enum(['small', 'medium', 'large']);
const sortingEnum = z.enum(['manual', 'priority', 'creation']);
const dashboardEnum = z.enum(['analytics', 'today', 'weekly']);
const startOfWeekEnum = z.enum(['sunday', 'monday']);

export const updateProfileSettingsSchema = z.object({
  username: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  timezone: z.string().min(1).optional(),
  country: z.string().max(100).optional(),
  language: z.string().min(2).max(5).optional(),
  dailyGoal: z.number().int().min(1).max(50).optional(),
  wakeUpTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  sleepGoal: z.number().min(0).max(24).optional(),
});

export const updateAppearanceSettingsSchema = z.object({
  theme: themeEnum.optional(),
  accentColor: accentColorEnum.optional(),
  animations: z.boolean().optional(),
  compactMode: z.boolean().optional(),
  fontSize: fontSizeEnum.optional(),
});

export const updateMissionSettingsSchema = z.object({
  defaultPriority: z.enum(['maximum', 'high', 'medium', 'low']).optional(),
  morningReminder: z.boolean().optional(),
  missionSorting: sortingEnum.optional(),
  defaultDashboard: dashboardEnum.optional(),
  startOfWeek: startOfWeekEnum.optional(),
});

export const updateNotificationSettingsSchema = z.object({
  desktopNotifications: z.boolean().optional(),
  missionReminders: z.boolean().optional(),
  dailyDebriefReminder: z.boolean().optional(),
  weeklySummary: z.boolean().optional(),
  monthlyReport: z.boolean().optional(),
  achievementNotifications: z.boolean().optional(),
});

export const updateAllSettingsSchema = z.object({
  ...updateProfileSettingsSchema.shape,
  ...updateAppearanceSettingsSchema.shape,
  ...updateMissionSettingsSchema.shape,
  ...updateNotificationSettingsSchema.shape,
});

export type UpdateProfileSettingsInput = z.infer<typeof updateProfileSettingsSchema>;
export type UpdateAppearanceSettingsInput = z.infer<typeof updateAppearanceSettingsSchema>;
export type UpdateMissionSettingsInput = z.infer<typeof updateMissionSettingsSchema>;
export type UpdateNotificationSettingsInput = z.infer<typeof updateNotificationSettingsSchema>;
export type UpdateAllSettingsInput = z.infer<typeof updateAllSettingsSchema>;
