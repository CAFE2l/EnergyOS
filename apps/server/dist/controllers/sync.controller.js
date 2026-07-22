import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { syncSnapshotsSchema } from '../schemas/sync.schema.js';
/**
 * Calculate xp_weekly as SUM(xp_earned) from daily_snapshots
 * for the current ISO week (Monday 00:00 UTC onwards).
 * On-demand — no cron needed.
 */
async function calculateWeeklyXP(userId) {
    const now = new Date();
    const dayOfWeek = now.getUTCDay(); // 0=Sun, 1=Mon, ...
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(now);
    monday.setUTCFullYear(now.getUTCFullYear());
    monday.setUTCMonth(now.getUTCMonth());
    monday.setUTCDate(now.getUTCDate() - daysSinceMonday);
    monday.setUTCHours(0, 0, 0, 0);
    const mondayStr = monday.toISOString().split('T')[0]; // YYYY-MM-DD
    const result = await prisma.dailySnapshot.aggregate({
        where: {
            userId,
            date: { gte: mondayStr },
        },
        _sum: { xpEarned: true },
    });
    return result._sum.xpEarned ?? 0;
}
export const syncSnapshots = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = syncSnapshotsSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const { snapshots } = parsed.data;
        // Process all snapshots in a single transaction
        const result = await prisma.$transaction(async (tx) => {
            let totalXpDelta = 0;
            for (const snap of snapshots) {
                // Check existing snapshot for XP delta
                const existing = await tx.dailySnapshot.findUnique({
                    where: { userId_date: { userId, date: snap.date } },
                    select: { xpEarned: true },
                });
                const oldXP = existing?.xpEarned ?? 0;
                const xpDelta = snap.xpEarned - oldXP;
                // Upsert snapshot
                await tx.dailySnapshot.upsert({
                    where: { userId_date: { userId, date: snap.date } },
                    create: {
                        userId,
                        date: snap.date,
                        tasksCompleted: snap.tasksCompleted,
                        tasksTotal: snap.tasksTotal,
                        completionRate: snap.completionRate,
                        debriefCompleted: snap.debriefCompleted,
                        xpEarned: snap.xpEarned,
                    },
                    update: {
                        tasksCompleted: snap.tasksCompleted,
                        tasksTotal: snap.tasksTotal,
                        completionRate: snap.completionRate,
                        debriefCompleted: snap.debriefCompleted,
                        xpEarned: snap.xpEarned,
                    },
                });
                // Create ledger entry only if XP actually changed
                if (xpDelta !== 0) {
                    // Check if ledger entry already exists for this date+reason to prevent duplicates
                    const existingLedger = await tx.xpLedgerEntry.findFirst({
                        where: {
                            userId,
                            referenceDate: snap.date,
                            reason: 'daily_xp',
                        },
                    });
                    if (existingLedger) {
                        // Update existing ledger entry
                        await tx.xpLedgerEntry.update({
                            where: { id: existingLedger.id },
                            data: { amount: snap.xpEarned },
                        });
                    }
                    else {
                        // Create new ledger entry
                        await tx.xpLedgerEntry.create({
                            data: {
                                userId,
                                amount: snap.xpEarned,
                                reason: 'daily_xp',
                                referenceDate: snap.date,
                            },
                        });
                    }
                    totalXpDelta += xpDelta;
                }
            }
            // Update user XP totals
            if (totalXpDelta !== 0) {
                await tx.user.update({
                    where: { id: userId },
                    data: {
                        xpTotal: { increment: totalXpDelta },
                    },
                });
            }
            // Update lastSyncAt
            await tx.user.update({
                where: { id: userId },
                data: { lastSyncAt: new Date() },
            });
            // Calculate weekly XP on-demand
            const xpWeekly = await calculateWeeklyXP(userId);
            // Read back updated user
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    xpTotal: true,
                    currentStreak: true,
                    lastSyncAt: true,
                },
            });
            return {
                user: {
                    ...user,
                    xpWeekly,
                },
                syncedCount: snapshots.length,
                xpDelta: totalXpDelta,
            };
        });
        res.json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=sync.controller.js.map