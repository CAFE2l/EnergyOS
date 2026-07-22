import { z } from 'zod';
export declare const updateUserNameSchema: z.ZodObject<{
    displayName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    displayName: string;
}, {
    displayName: string;
}>;
export declare const updateUserEmailSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
export declare const updateUserPasswordSchema: z.ZodObject<{
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
}, {
    password: string;
}>;
export declare const updateUserAvatarSchema: z.ZodObject<{
    avatarUrl: z.ZodString;
}, "strip", z.ZodTypeAny, {
    avatarUrl: string;
}, {
    avatarUrl: string;
}>;
