import { Request, Response, NextFunction } from 'express';
export declare const createDebrief: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getDebriefByDate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
