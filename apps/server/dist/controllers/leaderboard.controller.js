import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { z } from 'zod';
/**
 * ISO week Monday (UTC) as YYYY-MM-DD — mirrors client weekly window.
 */
function getUTCWeekMonday() {
    const now = new Date();
    const dayOfWeek = now.getUTCDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(now);
    monday.setUTCDate(now.getUTCDate() - daysSinceMonday);
    monday.setUTCHours(0, 0, 0, 0);
    return monday.toISOString().split('T')[0];
}
function getISOWeekKeyUTC() {
    const d = new Date();
    const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}
/**
 * GET /api/leaderboard
 * Returns public users ranked by weekly XP (current ISO week).
 */
export const getLeaderboard = async (_req, res, next) => {
    try {
        const mondayStr = getUTCWeekMonday();
        const weekKey = getISOWeekKeyUTC();
        // Public users only — privacy-first
        const publicUsers = await prisma.user.findMany({
            where: { isPublic: true },
            select: {
                id: true,
                username: true,
                xpTotal: true,
                currentStreak: true,
                settings: { select: { country: true } },
                dailySnapshots: {
                    where: { date: { gte: mondayStr } },
                    select: { xpEarned: true },
                },
            },
            take: 100,
        });
        const users = publicUsers
            .map((u) => {
            const weeklyXP = u.dailySnapshots.reduce((sum, s) => sum + s.xpEarned, 0);
            return {
                userId: u.id,
                username: u.username,
                country: u.settings?.country ?? '',
                totalXP: u.xpTotal,
                weeklyXP,
                currentStreak: u.currentStreak,
            };
        })
            .sort((a, b) => {
            if (b.weeklyXP !== a.weeklyXP)
                return b.weeklyXP - a.weeklyXP;
            return b.totalXP - a.totalXP;
        });
        res.json({
            success: true,
            data: { weekKey, users },
        });
    }
    catch (error) {
        next(error);
    }
};
const publishSchema = z.object({
    username: z.string().min(1).max(100).optional(),
    country: z.string().max(10).optional(),
    totalXP: z.number().int().min(0).optional(),
    weeklyXP: z.number().int().min(0).optional(),
    currentStreak: z.number().int().min(0).optional(),
    weekKey: z.string().optional(),
});
/**
 * POST /api/leaderboard/publish
 * Opt-in: marks the user public and refreshes XP fields from client snapshot.
 * Server still trusts daily_snapshots as the authoritative XP ledger when present.
 */
export const publishToLeaderboard = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = publishSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const body = parsed.data;
        await prisma.user.update({
            where: { id: userId },
            data: {
                isPublic: true,
                ...(body.username ? { username: body.username } : {}),
                ...(typeof body.currentStreak === 'number'
                    ? { currentStreak: body.currentStreak }
                    : {}),
                ...(typeof body.totalXP === 'number' ? { xpTotal: body.totalXP } : {}),
                ...(typeof body.weeklyXP === 'number' ? { xpWeekly: body.weeklyXP } : {}),
                settings: body.country !== undefined
                    ? {
                        update: {
                            country: body.country,
                        },
                    }
                    : undefined,
            },
        });
        res.json({
            success: true,
            data: { ok: true },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=leaderboard.controller.js.map