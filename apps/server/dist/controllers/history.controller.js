import prisma from '../lib/prisma.js';
export const getHistory = async (req, res, next) => {
    try {
        const userId = req.userId;
        const history = await prisma.history.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });
        res.json({
            success: true,
            data: { history },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=history.controller.js.map