import { Request, Response, NextFunction } from 'express';
/**
 * GET /api/leaderboard
 * Returns public users ranked by weekly XP (current ISO week).
 */
export declare const getLeaderboard: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * POST /api/leaderboard/publish
 * Opt-in: marks the user public and refreshes XP fields from client snapshot.
 * Server still trusts daily_snapshots as the authoritative XP ledger when present.
 */
export declare const publishToLeaderboard: (req: Request, res: Response, next: NextFunction) => Promise<void>;
