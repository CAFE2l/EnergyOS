import { z } from 'zod';

export const syncUserSchema = z.object({
  displayName: z.string().min(1, 'Display name cannot be empty').optional(),
});

export const updateProfileSchema = z.object({
  displayName: z.string().min(1, 'Display name is required').max(50, 'Display name too long'),
});

export type SyncUserInput = z.infer<typeof syncUserSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
