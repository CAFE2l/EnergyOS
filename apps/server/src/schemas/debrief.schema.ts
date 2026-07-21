import { z } from 'zod';

export const debriefSchema = z.object({
  dayRating: z.number().int().min(1, 'Day rating must be at least 1').max(10, 'Day rating must be at most 10'),
  sleepHours: z.number().min(0, 'Sleep hours cannot be negative').max(24, 'Sleep hours cannot exceed 24'),
  energy: z.number().int().min(1, 'Energy must be at least 1').max(10, 'Energy must be at most 10'),
  focus: z.number().int().min(1, 'Focus must be at least 1').max(10, 'Focus must be at most 10'),
  stress: z.number().int().min(1, 'Stress must be at least 1').max(10, 'Stress must be at most 10'),
  obstacle: z.string().optional(),
  reflection: z.string().optional(),
});

export type DebriefInput = z.infer<typeof debriefSchema>;
