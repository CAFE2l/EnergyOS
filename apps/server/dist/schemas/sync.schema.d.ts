import { z } from 'zod';
declare const snapshotSchema: z.ZodObject<{
    date: z.ZodString;
    tasksCompleted: z.ZodNumber;
    tasksTotal: z.ZodNumber;
    completionRate: z.ZodNumber;
    debriefCompleted: z.ZodBoolean;
    xpEarned: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    date: string;
    completionRate: number;
    tasksCompleted: number;
    tasksTotal: number;
    debriefCompleted: boolean;
    xpEarned: number;
}, {
    date: string;
    completionRate: number;
    tasksCompleted: number;
    tasksTotal: number;
    debriefCompleted: boolean;
    xpEarned: number;
}>;
export declare const syncSnapshotsSchema: z.ZodObject<{
    snapshots: z.ZodArray<z.ZodObject<{
        date: z.ZodString;
        tasksCompleted: z.ZodNumber;
        tasksTotal: z.ZodNumber;
        completionRate: z.ZodNumber;
        debriefCompleted: z.ZodBoolean;
        xpEarned: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        date: string;
        completionRate: number;
        tasksCompleted: number;
        tasksTotal: number;
        debriefCompleted: boolean;
        xpEarned: number;
    }, {
        date: string;
        completionRate: number;
        tasksCompleted: number;
        tasksTotal: number;
        debriefCompleted: boolean;
        xpEarned: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    snapshots: {
        date: string;
        completionRate: number;
        tasksCompleted: number;
        tasksTotal: number;
        debriefCompleted: boolean;
        xpEarned: number;
    }[];
}, {
    snapshots: {
        date: string;
        completionRate: number;
        tasksCompleted: number;
        tasksTotal: number;
        debriefCompleted: boolean;
        xpEarned: number;
    }[];
}>;
export type SyncSnapshotsInput = z.infer<typeof syncSnapshotsSchema>;
export type SnapshotInput = z.infer<typeof snapshotSchema>;
export {};
