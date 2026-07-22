import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../config/firebase.js';
import { AppError } from '../lib/errors.js';

export const auth = async (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No token provided', 401));
  }

  const idToken = authHeader.split(' ')[1];

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    req.userId = decodedToken.uid;
    req.firebaseEmail = decodedToken.email;
    console.log(`  Firebase token verified: ${decodedToken.uid}`);
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`  Firebase token verification failed: ${message}`);
    return next(new AppError('Invalid or expired token', 401));
  }
};
