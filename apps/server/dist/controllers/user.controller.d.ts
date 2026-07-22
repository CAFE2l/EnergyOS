import type { NextFunction, Request, Response } from 'express';
/** Updates the display name in Firebase, User, and the denormalized settings row. */
export declare function updateName(req: Request, res: Response, next: NextFunction): Promise<void>;
/** Updates Firebase Auth and the mirrored local user email. */
export declare function updateEmail(req: Request, res: Response, next: NextFunction): Promise<void>;
/** Stores a bcrypt recovery/audit hash and changes the Firebase Auth password. */
export declare function updatePassword(req: Request, res: Response, next: NextFunction): Promise<void>;
/** Persists the URL produced by the direct Cloudinary upload flow. */
export declare function updateAvatar(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function deleteAvatar(req: Request, res: Response, next: NextFunction): Promise<void>;
