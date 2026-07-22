import { z } from 'zod';
export declare const createTaskSchema: z.ZodObject<{
    title: z.ZodString;
    priority: z.ZodDefault<z.ZodOptional<z.ZodEnum<["maximum", "high", "medium", "low"]>>>;
    position: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    title: string;
    priority: "maximum" | "high" | "medium" | "low";
    position?: number | undefined;
}, {
    title: string;
    priority?: "maximum" | "high" | "medium" | "low" | undefined;
    position?: number | undefined;
}>;
export declare const updateTaskSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    completed: z.ZodOptional<z.ZodBoolean>;
    priority: z.ZodOptional<z.ZodEnum<["maximum", "high", "medium", "low"]>>;
    position: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    title?: string | undefined;
    priority?: "maximum" | "high" | "medium" | "low" | undefined;
    position?: number | undefined;
    completed?: boolean | undefined;
}, {
    title?: string | undefined;
    priority?: "maximum" | "high" | "medium" | "low" | undefined;
    position?: number | undefined;
    completed?: boolean | undefined;
}>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
