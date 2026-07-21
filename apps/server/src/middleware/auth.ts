import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../lib/errors.js';

interface AuthPayload {
  userId: string;
}

export const auth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No token provided', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'energyos-dev-secret-change-in-production'
    ) as AuthPayload;

    req.userId = decoded.userId;
    next();
  } catch {
    return next(new AppError('Invalid token', 401));
  }
};
