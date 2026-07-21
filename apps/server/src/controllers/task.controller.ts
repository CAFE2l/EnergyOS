import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { upsertDayHistory } from '../utils/history.js';

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export const getTodayTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const today = getTodayDate();

    const tasks = await prisma.task.findMany({
      where: {
        userId,
        date: today,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { tasks },
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const { title } = req.body;
    const today = getTodayDate();

    const task = await prisma.task.create({
      data: {
        title,
        date: today,
        userId,
      },
    });

    await upsertDayHistory(userId, today);

    res.status(201).json({
      success: true,
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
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

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...req.body,
        ...(req.body.completed === true && { completedAt: new Date() }),
        ...(req.body.completed === false && { completedAt: null }),
      },
    });

    await upsertDayHistory(userId, existingTask.date);

    res.json({
      success: true,
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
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
  } catch (error) {
    next(error);
  }
};
