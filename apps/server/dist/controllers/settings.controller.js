import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { updateProfileSettingsSchema, updateAppearanceSettingsSchema, updateMissionSettingsSchema, updateNotificationSettingsSchema, updateAllSettingsSchema, } from '../schemas/settings.schema.js';
async function getOrCreateSettings(userId) {
    let settings = await prisma.settings.findUnique({ where: { userId } });
    if (!settings) {
        settings = await prisma.settings.create({
            data: {
                userId,
                username: 'User',
            },
        });
    }
    return settings;
}
export const getSettings = async (req, res, next) => {
    try {
        const userId = req.userId;
        const settings = await getOrCreateSettings(userId);
        res.json({ success: true, data: { settings } });
    }
    catch (error) {
        next(error);
    }
};
export const updateProfileSettings = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateProfileSettingsSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const settings = await getOrCreateSettings(userId);
        const updated = await prisma.settings.update({
            where: { userId },
            data: parsed.data,
        });
        res.json({ success: true, data: { settings: updated } });
    }
    catch (error) {
        next(error);
    }
};
export const updateAppearanceSettings = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateAppearanceSettingsSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const settings = await getOrCreateSettings(userId);
        const updated = await prisma.settings.update({
            where: { userId },
            data: parsed.data,
        });
        res.json({ success: true, data: { settings: updated } });
    }
    catch (error) {
        next(error);
    }
};
export const updateMissionSettings = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateMissionSettingsSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const settings = await getOrCreateSettings(userId);
        const updated = await prisma.settings.update({
            where: { userId },
            data: parsed.data,
        });
        res.json({ success: true, data: { settings: updated } });
    }
    catch (error) {
        next(error);
    }
};
export const updateNotificationSettings = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateNotificationSettingsSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const settings = await getOrCreateSettings(userId);
        const updated = await prisma.settings.update({
            where: { userId },
            data: parsed.data,
        });
        res.json({ success: true, data: { settings: updated } });
    }
    catch (error) {
        next(error);
    }
};
export const updateAllSettings = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateAllSettingsSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const settings = await getOrCreateSettings(userId);
        const updated = await prisma.settings.update({
            where: { userId },
            data: parsed.data,
        });
        res.json({ success: true, data: { settings: updated } });
    }
    catch (error) {
        next(error);
    }
};
export const deleteAccount = async (req, res, next) => {
    try {
        const userId = req.userId;
        await prisma.user.delete({ where: { id: userId } });
        res.json({ success: true, data: { message: 'Account deleted' } });
    }
    catch (error) {
        next(error);
    }
};
export const exportData = async (req, res, next) => {
    try {
        const userId = req.userId;
        const [user, settings, tasks, history, dailyMetrics] = await Promise.all([
            prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, email: true, username: true, createdAt: true },
            }),
            prisma.settings.findUnique({ where: { userId } }),
            prisma.task.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
            prisma.history.findMany({ where: { userId }, orderBy: { date: 'desc' } }),
            prisma.dailyMetrics.findMany({ where: { userId }, orderBy: { date: 'desc' } }),
        ]);
        const exportPayload = {
            exportedAt: new Date().toISOString(),
            version: '1.0.0',
            user,
            settings,
            tasks,
            history,
            dailyMetrics,
        };
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename="energyos-export.json"');
        res.json(exportPayload);
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=settings.controller.js.map