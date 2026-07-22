import prisma from '../lib/prisma.js';
export async function upsertDayHistory(userId, date) {
    const tasks = await prisma.task.findMany({
        where: { userId, date },
    });
    if (tasks.length === 0) {
        await prisma.history.deleteMany({ where: { userId, date } });
        return;
    }
    const completedTasks = tasks.filter((t) => t.completed).length;
    const totalTasks = tasks.length;
    const completionRate = (completedTasks / totalTasks) * 100;
    const perfectDay = completedTasks === totalTasks && totalTasks > 0;
    await prisma.history.upsert({
        where: { userId_date: { userId, date } },
        create: {
            userId,
            date,
            completedTasks,
            totalTasks,
            completionRate,
            perfectDay,
        },
        update: {
            completedTasks,
            totalTasks,
            completionRate,
            perfectDay,
        },
    });
}
//# sourceMappingURL=history.js.map