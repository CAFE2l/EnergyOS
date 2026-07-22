import prisma from '../lib/prisma.js';
export const getAnalytics = async (req, res, next) => {
    try {
        const userId = req.userId;
        const metrics = await prisma.dailyMetrics.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });
        const history = await prisma.history.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });
        const avgMetrics = metrics.length > 0
            ? {
                sleepHours: metrics.reduce((sum, m) => sum + m.sleepHours, 0) /
                    metrics.length,
                energy: metrics.reduce((sum, m) => sum + m.energy, 0) / metrics.length,
                focus: metrics.reduce((sum, m) => sum + m.focus, 0) / metrics.length,
                stress: metrics.reduce((sum, m) => sum + m.stress, 0) / metrics.length,
                dayRating: metrics.reduce((sum, m) => sum + m.dayRating, 0) /
                    metrics.length,
            }
            : null;
        const obstacleCounts = {};
        for (const m of metrics) {
            if (m.obstacle) {
                obstacleCounts[m.obstacle] = (obstacleCounts[m.obstacle] || 0) + 1;
            }
        }
        const obstacleAnalysis = Object.entries(obstacleCounts)
            .map(([obstacle, count]) => ({ obstacle, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
        const completionTrend = history
            .slice(0, 30)
            .map((h) => ({
            date: h.date,
            completionRate: h.completionRate,
            perfectDay: h.perfectDay,
        }))
            .reverse();
        const insights = [];
        if (metrics.length >= 3) {
            const recentEnergy = metrics
                .slice(0, 3)
                .reduce((sum, m) => sum + m.energy, 0) / 3;
            const olderEnergy = metrics
                .slice(3, 6)
                .reduce((sum, m) => sum + m.energy, 0) /
                Math.min(3, Math.max(0, metrics.length - 3));
            if (recentEnergy > olderEnergy + 1) {
                insights.push('Your energy levels have been improving recently!');
            }
            else if (recentEnergy < olderEnergy - 1) {
                insights.push('Your energy levels have been declining. Consider adjusting your routine.');
            }
        }
        if (history.length >= 7) {
            const recentCompletion = history
                .slice(0, 7)
                .reduce((sum, h) => sum + h.completionRate, 0) / 7;
            if (recentCompletion > 80) {
                insights.push('You are maintaining a strong task completion rate. Keep it up!');
            }
            else if (recentCompletion < 50) {
                insights.push('Your task completion rate has been low. Try breaking tasks into smaller steps.');
            }
        }
        const perfectDayCount = history.filter((h) => h.perfectDay).length;
        if (perfectDayCount > 0) {
            insights.push(`You have achieved ${perfectDayCount} perfect day${perfectDayCount > 1 ? 's' : ''}!`);
        }
        res.json({
            success: true,
            data: {
                avgMetrics,
                obstacleAnalysis,
                completionTrend,
                insights,
                totalDaysLogged: metrics.length,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=analytics.controller.js.map