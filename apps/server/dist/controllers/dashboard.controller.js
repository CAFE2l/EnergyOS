import prisma from '../lib/prisma.js';
function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}
export const getDashboard = async (req, res, next) => {
    try {
        const userId = req.userId;
        const today = getTodayDate();
        const todaysTasks = await prisma.task.findMany({
            where: {
                userId,
                date: today,
            },
            orderBy: { createdAt: 'desc' },
        });
        const completedToday = todaysTasks.filter((t) => t.completed).length;
        const totalToday = todaysTasks.length;
        const todayProgress = totalToday > 0 ? completedToday / totalToday : 0;
        const allHistory = await prisma.history.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });
        const totalCompleted = await prisma.task.count({
            where: {
                userId,
                completed: true,
            },
        });
        const totalAllTasks = await prisma.task.count({
            where: { userId },
        });
        const completionRate = totalAllTasks > 0 ? (totalCompleted / totalAllTasks) * 100 : 0;
        const perfectDays = allHistory.filter((h) => h.perfectDay).length;
        let currentStreak = 0;
        const todayDate = new Date(today);
        for (let i = 0; i <= 365; i++) {
            const checkDate = new Date(todayDate);
            checkDate.setDate(checkDate.getDate() - i);
            const dateStr = checkDate.toISOString().split('T')[0];
            const dayHistory = allHistory.find((h) => h.date === dateStr);
            if (dayHistory) {
                if (dayHistory.totalTasks === 0) {
                    continue;
                }
                if (dayHistory.perfectDay) {
                    currentStreak++;
                }
                else {
                    break;
                }
            }
            else {
                const dayTasks = await prisma.task.findMany({
                    where: { userId, date: dateStr },
                });
                if (dayTasks.length === 0) {
                    continue;
                }
                const allCompleted = dayTasks.every((t) => t.completed);
                if (allCompleted) {
                    currentStreak++;
                }
                else {
                    break;
                }
            }
        }
        res.json({
            success: true,
            data: {
                todayProgress,
                completedTasks: completedToday,
                totalTasks: totalToday,
                completionRate,
                perfectDays,
                currentStreak,
                todaysTasks,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=dashboard.controller.js.map