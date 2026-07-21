import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma.js';

export const getHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.userId!;

    const history = await prisma.history.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });

    res.json({
      success: true,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};
