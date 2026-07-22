import { z } from 'zod';

const snapshotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  tasksCompleted: z.number().int().min(0),
  tasksTotal: z.number().int().min(0),
  completionRate: z.number().min(0).max(100),
  debriefCompleted: z.boolean(),
  xpEarned: z.number().int().min(0),
});

export const syncSnapshotsSchema = z.object({
  snapshots: z.array(snapshotSchema).min(1, 'At least one snapshot required').max(30, 'Max 30 snapshots per sync'),
});

export type SyncSnapshotsInput = z.infer<typeof syncSnapshotsSchema>;
export type SnapshotInput = z.infer<typeof snapshotSchema>;
