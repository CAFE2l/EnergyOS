import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useTodayTasks } from '@/hooks/useTodayTasks';
import { useHistory } from '@/hooks/useHistory';
import { useStreak } from '@/hooks/useStreak';
import { useDebrief } from '@/hooks/useDebrief';
import { useToast } from '@/hooks/useToast';
import { seedTestData } from '@/utils/seedData';
import { calculateDayStats } from '@/database/index';
import { getLocalDateString } from '@/lib/dates';
import { ToastContainer } from '@/components/ui/Toast';
import { TasksSection } from '@/components/common/TasksSection';
import { DebriefDashboardCard } from '@/components/debrief/DebriefDashboardCard';
import { DebriefModal } from '@/components/debrief/DebriefModal';
import { QuickAnalytics } from '@/components/analytics/QuickAnalytics';
import { AchievementBadge } from '@/components/leaderboard';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import type { DebriefFormData } from '@/types/index';

export function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [debriefModalOpen, setDebriefModalOpen] = useState(false);
  const { profile } = useAuth();
  const { tasks } = useTodayTasks();
  const { stats } = useHistory();
  const { streak, totalXP, weeklyXP, level, dailyXP } = useStreak();
  const { todayDebrief, submitDebrief } = useDebrief();
  const { toasts, removeToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    seedTestData()
      .catch((err) => {
        console.error('Seed data failed (non-critical):', err);
      })
      .then(() => calculateDayStats(getLocalDateString()))
      .catch((err) => {
        console.error('Day stats sync failed (non-critical):', err);
      })
      .finally(() => {
        if (!cancelled) setMounted(true);
      });
    return () => { cancelled = true; };
  }, []);

  const handleDebriefOpen = useCallback(() => {
    setDebriefModalOpen(true);
  }, []);

  const handleDebriefSubmit = useCallback(async (data: DebriefFormData) => {
    await submitDebrief(data);
  }, [submitDebrief]);

  const handleDebriefSkip = useCallback(async () => {
    // Skip is recorded by not saving
  }, []);

  if (!mounted) {
    return (
      <MainLayout>
        <div className="space-y-8">
          <div className="h-12 bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-32 bg-gray-700 rounded-lg animate-pulse" />
        </div>
      </MainLayout>
    );
  }

  const dashboardStats = stats;
  const completedCount = tasks.filter(t => t.completed).length;
  const progressPercentage = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-100">
            {getGreeting()}, {profile?.username || 'User'}
          </h1>
          <p className="text-gray-400">
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800 rounded-xl border border-gray-700 p-6"
        >
          <div className="space-y-2 mb-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Progresso do Dia</h2>
              <span className="text-2xl font-bold text-blue-400">{Math.round(progressPercentage)}%</span>
            </div>
            <p className="text-gray-400">
              {completedCount} de {tasks.length} missões completas
            </p>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full"
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Dias Perfeitos', value: dashboardStats.perfectDays, color: 'from-green-500 to-green-600' },
            { label: 'Sequência', value: streak, color: 'from-orange-500 to-orange-600' },
            { label: 'Total Completas', value: dashboardStats.totalCompleted, color: 'from-blue-500 to-blue-600' },
            { label: 'Taxa Conclusão', value: `${dashboardStats.avgCompletion}%`, color: 'from-purple-500 to-purple-600' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="bg-gray-800 rounded-xl border border-gray-700 p-4"
            >
              <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
              <p className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* XP & Level Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gray-800 rounded-xl border border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              <h2 className="text-lg font-semibold">XP & Level</h2>
            </div>
            <AchievementBadge level={level} size="sm" showLabel={false} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gray-700/50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">Total XP</p>
              <p className="text-xl font-bold text-gray-100 tabular-nums">{totalXP}</p>
            </div>
            <div className="text-center p-3 bg-gray-700/50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">This week</p>
              <p className="text-xl font-bold text-blue-400 tabular-nums">{weeklyXP}</p>
            </div>
            <div className="text-center p-3 bg-gray-700/50 rounded-lg relative group">
              <p className="text-xs text-gray-500 mb-1 flex items-center justify-center gap-1">
                <Zap className="w-3 h-3" /> Today
              </p>
              <p className="text-xl font-bold text-green-400 tabular-nums">
                {dailyXP?.total ?? 0}
              </p>
              {dailyXP && (
                <p className="text-[10px] text-gray-500 mt-1">
                  {dailyXP.xpEligible
                    ? `${dailyXP.completedTasks} tasks × 5 + bonus`
                    : 'Need ≥80% for XP'}
                </p>
              )}
              {dailyXP && dailyXP.total > 0 && (
                <div className="pointer-events-none absolute right-0 bottom-full mb-2 w-44 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <div className="rounded-lg border border-gray-600 bg-gray-900 p-2 text-[11px] text-gray-300 shadow-xl space-y-1">
                    <p className="font-semibold text-gray-200 mb-1">XP breakdown</p>
                    <div className="flex justify-between">
                      <span>Tasks</span>
                      <span>+{dailyXP.taskXP}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Streak day</span>
                      <span>+{dailyXP.streakDayBonus}</span>
                    </div>
                    {dailyXP.milestoneBonus > 0 && (
                      <div className="flex justify-between">
                        <span>Milestone</span>
                        <span>+{dailyXP.milestoneBonus}</span>
                      </div>
                    )}
                    {dailyXP.debriefXP > 0 && (
                      <div className="flex justify-between">
                        <span>Debrief</span>
                        <span>+{dailyXP.debriefXP}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <ErrorBoundary fallbackTitle="Debrief card failed">
          <DebriefDashboardCard
            todayDebrief={todayDebrief}
            onOpen={handleDebriefOpen}
          />
        </ErrorBoundary>

        <ErrorBoundary fallbackTitle="Analytics failed">
          <QuickAnalytics />
        </ErrorBoundary>

        <ErrorBoundary fallbackTitle="Mission list failed">
          <TasksSection />
        </ErrorBoundary>
      </motion.div>

      <DebriefModal
        isOpen={debriefModalOpen}
        onClose={() => setDebriefModalOpen(false)}
        onSubmit={handleDebriefSubmit}
        onSkip={handleDebriefSkip}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </MainLayout>
  );
}
