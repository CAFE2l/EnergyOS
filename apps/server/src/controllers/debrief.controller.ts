import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma.js';

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export const createDebrief = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const { dayRating, sleepHours, energy, focus, stress, obstacle, reflection } =
      req.body;
    const today = getTodayDate();

    const debrief = await prisma.dailyMetrics.upsert({
      where: { userId_date: { userId, date: today } },
      create: {
        userId,
        date: today,
        sleepHours,
        energy,
        focus,
        stress,
        dayRating,
        obstacle,
        reflection,
      },
      update: {
        sleepHours,
        energy,
        focus,
        stress,
        dayRating,
        obstacle,
        reflection,
      },
    });

    res.status(201).json({
      success: true,
      data: { debrief },
    });
  } catch (error) {
    next(error);
  }
};

export const getDebriefByDate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;
    const { date } = req.params;

    const debrief = await prisma.dailyMetrics.findUnique({
      where: { userId_date: { userId, date } },
    });

    if (!debrief) {
      res.json({
        success: true,
        data: { debrief: null },
      });
      return;
    }

    res.json({
      success: true,
      data: { debrief },
    });
  } catch (error) {
    next(error);
  }
};
