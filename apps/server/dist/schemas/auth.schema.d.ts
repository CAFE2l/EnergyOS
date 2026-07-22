import { z } from 'zod';
export declare const syncUserSchema: z.ZodObject<{
    displayName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    displayName?: string | undefined;
}, {
    displayName?: string | undefined;
}>;
export declare const updateProfileSchema: z.ZodObject<{
    displayName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    displayName: string;
}, {
    displayName: string;
}>;
export type SyncUserInput = z.infer<typeof syncUserSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
