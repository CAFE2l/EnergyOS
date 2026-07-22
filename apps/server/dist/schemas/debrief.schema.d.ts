import { z } from 'zod';
export declare const debriefSchema: z.ZodObject<{
    dayRating: z.ZodNumber;
    sleepHours: z.ZodNumber;
    energy: z.ZodNumber;
    focus: z.ZodNumber;
    stress: z.ZodNumber;
    obstacle: z.ZodOptional<z.ZodString>;
    reflection: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    sleepHours: number;
    energy: number;
    focus: number;
    stress: number;
    dayRating: number;
    obstacle?: string | undefined;
    reflection?: string | undefined;
}, {
    sleepHours: number;
    energy: number;
    focus: number;
    stress: number;
    dayRating: number;
    obstacle?: string | undefined;
    reflection?: string | undefined;
}>;
export type DebriefInput = z.infer<typeof debriefSchema>;
