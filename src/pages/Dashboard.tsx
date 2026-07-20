import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MainLayout } from '@/layouts/MainLayout';
import { useTodayTasks } from '@/hooks/useTodayTasks';
import { useHistory } from '@/hooks/useHistory';
import { useSettings } from '@/hooks/useSettings';
import { useDebrief } from '@/hooks/useDebrief';
import { useToast } from '@/hooks/useToast';
import { initializeSettings } from '@/database/index';
import { seedTestData } from '@/utils/seedData';
import { ToastContainer } from '@/components/ui/Toast';
import { TasksSection } from '@/components/common/TasksSection';
import { DebriefDashboardCard } from '@/components/debrief/DebriefDashboardCard';
import { DebriefModal } from '@/components/debrief/DebriefModal';
import { QuickAnalytics } from '@/components/analytics/QuickAnalytics';
import type { DebriefFormData } from '@/types/index';

export function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [debriefModalOpen, setDebriefModalOpen] = useState(false);
  const { tasks } = useTodayTasks();
  const { calculateStats } = useHistory();
  const { settings, loading: settingsLoading } = useSettings();
  const { todayDebrief, submitDebrief } = useDebrief();
  const { toasts, removeToast } = useToast();

  useEffect(() => {
    (async () => {
      await initializeSettings();
      await seedTestData();
      setMounted(true);
    })();
  }, []);

  const handleDebriefOpen = useCallback(() => {
    setDebriefModalOpen(true);
  }, []);

  const handleDebriefSubmit = useCallback(async (data: DebriefFormData) => {
    await submitDebrief(data);
  }, [submitDebrief]);

  const handleDebriefSkip = useCallback(async () => {
    // Skip is recorded by not saving; we could add a skip log later
  }, []);

  if (!mounted || settingsLoading) {
    return (
      <MainLayout>
        <div className="space-y-8">
          <div className="h-12 bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-32 bg-gray-700 rounded-lg animate-pulse" />
        </div>
      </MainLayout>
    );
  }

  const stats = calculateStats();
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
            {getGreeting()}, {settings?.username || 'User'}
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
            { label: 'Dias Perfeitos', value: stats.perfectDays, color: 'from-green-500 to-green-600' },
            { label: 'Sequência', value: stats.streak, color: 'from-orange-500 to-orange-600' },
            { label: 'Total Completas', value: stats.totalCompleted, color: 'from-blue-500 to-blue-600' },
            { label: 'Taxa Conclusão', value: `${stats.avgCompletion}%`, color: 'from-purple-500 to-purple-600' },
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

        <DebriefDashboardCard
          todayDebrief={todayDebrief}
          onOpen={handleDebriefOpen}
        />

        <QuickAnalytics />

        <TasksSection />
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
