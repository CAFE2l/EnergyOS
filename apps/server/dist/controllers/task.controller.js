import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { createTaskSchema, updateTaskSchema } from '../schemas/task.schema.js';
import { upsertDayHistory } from '../utils/history.js';
function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}
export const getTodayTasks = async (req, res, next) => {
    try {
        const userId = req.userId;
        const today = getTodayDate();
        const tasks = await prisma.task.findMany({
            where: {
                userId,
                date: today,
            },
            orderBy: { position: 'asc' },
        });
        res.json({
            success: true,
            data: { tasks },
        });
    }
    catch (error) {
        next(error);
    }
};
export const createTask = async (req, res, next) => {
    try {
        const userId = req.userId;
        const today = getTodayDate();
        const parsed = createTaskSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const { title } = parsed.data;
        const priority = typeof req.body.priority === 'string' ? req.body.priority : 'medium';
        const existingTasks = await prisma.task.count({
            where: { userId, date: today },
        });
        const task = await prisma.task.create({
            data: {
                title,
                priority,
                position: existingTasks,
                date: today,
                userId,
            },
        });
        await upsertDayHistory(userId, today);
        res.status(201).json({
            success: true,
            data: { task },
        });
    }
    catch (error) {
        next(error);
    }
};
export const updateTask = async (req, res, next) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!existingTask) {
            throw new AppError('Task not found', 404);
        }
        const parsed = updateTaskSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const updates = { ...parsed.data };
        if (typeof req.body.priority === 'string') {
            updates.priority = req.body.priority;
        }
        if (typeof req.body.position === 'number') {
            updates.position = req.body.position;
        }
        if (req.body.completed === true) {
            updates.completedAt = new Date();
        }
        else if (req.body.completed === false) {
            updates.completedAt = null;
        }
        const task = await prisma.task.update({
            where: { id },
            data: updates,
        });
        await upsertDayHistory(userId, existingTask.date);
        res.json({
            success: true,
            data: { task },
        });
    }
    catch (error) {
        next(error);
    }
};
export const deleteTask = async (req, res, next) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!existingTask) {
            throw new AppError('Task not found', 404);
        }
        await prisma.task.delete({
            where: { id },
        });
        await upsertDayHistory(userId, existingTask.date);
        res.json({
            success: true,
            data: { message: 'Task deleted successfully' },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=task.controller.js.map