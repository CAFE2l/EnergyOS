import bcrypt from 'bcrypt';
import { adminAuth } from '../config/firebase.js';
import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { updateUserAvatarSchema, updateUserEmailSchema, updateUserNameSchema, updateUserPasswordSchema, } from '../schemas/user.schema.js';
import { deleteAvatar as deleteAvatarAsset, extractPublicIdFromUrl } from '../services/cloudinary.service.js';
const userSelect = {
    id: true,
    email: true,
    username: true,
    avatarUrl: true,
    createdAt: true,
    isPublic: true,
};
function validationError(result) {
    return new AppError(result.error.issues[0]?.message ?? 'Invalid input', 400);
}
function sendUpdated(res, user) {
    res.json({ success: true, message: 'Profile updated', user });
}
/** Updates the display name in Firebase, User, and the denormalized settings row. */
export async function updateName(req, res, next) {
    try {
        const parsed = updateUserNameSchema.safeParse(req.body);
        if (!parsed.success)
            throw validationError(parsed);
        const userId = req.userId;
        await adminAuth.updateUser(userId, { displayName: parsed.data.displayName });
        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                username: parsed.data.displayName,
                settings: { update: { username: parsed.data.displayName } },
            },
            select: userSelect,
        });
        sendUpdated(res, user);
    }
    catch (error) {
        next(error);
    }
}
/** Updates Firebase Auth and the mirrored local user email. */
export async function updateEmail(req, res, next) {
    try {
        const parsed = updateUserEmailSchema.safeParse(req.body);
        if (!parsed.success)
            throw validationError(parsed);
        const userId = req.userId;
        const owner = await prisma.user.findUnique({
            where: { email: parsed.data.email },
            select: { id: true },
        });
        if (owner && owner.id !== userId) {
            throw new AppError('This email is already in use.', 409);
        }
        await adminAuth.updateUser(userId, { email: parsed.data.email, emailVerified: false });
        const user = await prisma.user.update({
            where: { id: userId },
            data: { email: parsed.data.email },
            select: userSelect,
        });
        sendUpdated(res, user);
    }
    catch (error) {
        next(error);
    }
}
/** Stores a bcrypt recovery/audit hash and changes the Firebase Auth password. */
export async function updatePassword(req, res, next) {
    try {
        const parsed = updateUserPasswordSchema.safeParse(req.body);
        if (!parsed.success)
            throw validationError(parsed);
        const userId = req.userId;
        const passwordHash = await bcrypt.hash(parsed.data.password, 12);
        await adminAuth.updateUser(userId, { password: parsed.data.password });
        const user = await prisma.user.update({
            where: { id: userId },
            data: { password: passwordHash },
            select: userSelect,
        });
        sendUpdated(res, user);
    }
    catch (error) {
        next(error);
    }
}
/** Persists the URL produced by the direct Cloudinary upload flow. */
export async function updateAvatar(req, res, next) {
    try {
        const parsed = updateUserAvatarSchema.safeParse(req.body);
        if (!parsed.success)
            throw validationError(parsed);
        const userId = req.userId;
        const previous = await prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
        if (previous?.avatarUrl && previous.avatarUrl !== parsed.data.avatarUrl) {
            const publicId = extractPublicIdFromUrl(previous.avatarUrl);
            if (publicId)
                await deleteAvatarAsset(publicId).catch(() => undefined);
        }
        const user = await prisma.user.update({
            where: { id: userId },
            data: { avatarUrl: parsed.data.avatarUrl },
            select: userSelect,
        });
        sendUpdated(res, user);
    }
    catch (error) {
        next(error);
    }
}
export async function deleteAvatar(req, res, next) {
    try {
        const userId = req.userId;
        const previous = await prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
        if (previous?.avatarUrl) {
            const publicId = extractPublicIdFromUrl(previous.avatarUrl);
            if (publicId)
                await deleteAvatarAsset(publicId).catch(() => undefined);
        }
        const user = await prisma.user.update({
            where: { id: userId },
            data: { avatarUrl: null },
            select: userSelect,
        });
        sendUpdated(res, user);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=user.controller.js.map