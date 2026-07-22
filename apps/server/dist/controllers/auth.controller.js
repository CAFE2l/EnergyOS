import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { syncUserSchema, updateProfileSchema } from '../schemas/auth.schema.js';
export const syncUser = async (req, res, next) => {
    try {
        const firebaseUid = req.userId;
        const firebaseEmail = req.firebaseEmail;
        const parsed = syncUserSchema.safeParse(req.body);
        const displayName = parsed.success ? parsed.data.displayName : undefined;
        console.log(`  Syncing user: ${firebaseUid}`);
        const userSelect = {
            id: true,
            email: true,
            username: true,
            avatarUrl: true,
            createdAt: true,
            xpTotal: true,
            xpWeekly: true,
            currentStreak: true,
            isPublic: true,
            settings: true,
        };
        let user = await prisma.user.findUnique({
            where: { id: firebaseUid },
            select: userSelect,
        });
        if (user) {
            console.log(`  User found: ${user.email}`);
        }
        else {
            user = await prisma.user.create({
                data: {
                    id: firebaseUid,
                    email: firebaseEmail,
                    username: displayName || firebaseEmail.split('@')[0],
                    password: 'firebase-auth',
                    settings: {
                        create: {
                            username: displayName || firebaseEmail.split('@')[0],
                        },
                    },
                },
                select: userSelect,
            });
            console.log(`  User created: ${user.email}`);
        }
        console.log(`  Sync completed for: ${firebaseUid}`);
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        console.error('  Sync error:', error);
        next(error);
    }
};
export const me = async (req, res, next) => {
    try {
        const userId = req.userId;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                username: true,
                avatarUrl: true,
                createdAt: true,
                xpTotal: true,
                xpWeekly: true,
                currentStreak: true,
                isPublic: true,
                settings: true,
            },
        });
        if (!user) {
            throw new AppError('User not found', 404);
        }
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        next(error);
    }
};
export const updateProfile = async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateProfileSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
        }
        const { displayName } = parsed.data;
        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                username: displayName,
                settings: {
                    update: {
                        username: displayName,
                    },
                },
            },
            select: {
                id: true,
                email: true,
                username: true,
                avatarUrl: true,
                createdAt: true,
                xpTotal: true,
                xpWeekly: true,
                currentStreak: true,
                isPublic: true,
                settings: true,
            },
        });
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=auth.controller.js.map