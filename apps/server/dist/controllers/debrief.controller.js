import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { debriefSchema } from '../schemas/debrief.schema.js';
function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}
export const createDebrief = async (req, res, next) => {
    try {
        const userId = req.userId;
        const today = getTodayDate();
        const parsed = debriefSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid debrief data', 400);
        }
        const { dayRating, sleepHours, energy, focus, stress, obstacle, reflection } = parsed.data;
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
                obstacle: obstacle || null,
                reflection: reflection || null,
            },
            update: {
                sleepHours,
                energy,
                focus,
                stress,
                dayRating,
                obstacle: obstacle || null,
                reflection: reflection || null,
            },
        });
        res.status(201).json({
            success: true,
            data: { debrief },
        });
    }
    catch (error) {
        next(error);
    }
};
export const getDebriefByDate = async (req, res, next) => {
    try {
        const userId = req.userId;
        const { date } = req.params;
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw new AppError('Invalid date format', 400);
        }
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
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=debrief.controller.js.map