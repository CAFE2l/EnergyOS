import prisma from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { deleteAvatar, extractPublicIdFromUrl } from '../services/cloudinary.service.js';
export const saveAvatarUrl = async (req, res, next) => {
    try {
        const userId = req.userId;
        const { avatarUrl } = req.body;
        if (!avatarUrl || typeof avatarUrl !== 'string') {
            throw new AppError('avatarUrl is required', 400);
        }
        // Validate it looks like a URL
        if (!avatarUrl.startsWith('http')) {
            throw new AppError('Invalid avatar URL', 400);
        }
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { avatarUrl: true },
        });
        // Delete previous Cloudinary asset if replacing
        if (user?.avatarUrl) {
            try {
                const publicId = extractPublicIdFromUrl(user.avatarUrl);
                if (publicId) {
                    await deleteAvatar(publicId);
                }
            }
            catch (err) {
                console.error('Failed to delete previous avatar:', err);
            }
        }
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { avatarUrl },
            select: {
                id: true,
                email: true,
                username: true,
                avatarUrl: true,
                createdAt: true,
            },
        });
        res.json({
            success: true,
            data: { user: updatedUser },
        });
    }
    catch (error) {
        next(error);
    }
};
export const deleteUserAvatar = async (req, res, next) => {
    try {
        const userId = req.userId;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { avatarUrl: true },
        });
        if (!user?.avatarUrl) {
            throw new AppError('No avatar to delete', 404);
        }
        const publicId = extractPublicIdFromUrl(user.avatarUrl);
        if (publicId) {
            await deleteAvatar(publicId);
        }
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { avatarUrl: null },
            select: {
                id: true,
                email: true,
                username: true,
                avatarUrl: true,
                createdAt: true,
            },
        });
        res.json({
            success: true,
            data: { user: updatedUser },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=avatar.controller.js.map