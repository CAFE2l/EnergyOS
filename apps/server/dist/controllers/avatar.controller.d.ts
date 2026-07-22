import { Request, Response, NextFunction } from 'express';
export declare const saveAvatarUrl: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteUserAvatar: (req: Request, res: Response, next: NextFunction) => Promise<void>;
