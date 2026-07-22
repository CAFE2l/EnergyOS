import { z } from 'zod';
export const updateUserNameSchema = z.object({
    displayName: z.string().trim().min(1, 'Display name is required').max(50, 'Display name too long'),
});
export const updateUserEmailSchema = z.object({
    email: z.string().trim().email('A valid email address is required').max(254),
});
export const updateUserPasswordSchema = z.object({
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
export const updateUserAvatarSchema = z.object({
    avatarUrl: z.string().url('A valid avatar URL is required').max(2048),
});
//# sourceMappingURL=user.schema.js.map