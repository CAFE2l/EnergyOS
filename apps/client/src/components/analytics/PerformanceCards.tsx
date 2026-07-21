import { motion } from 'framer-motion';
import { Zap, Flame, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface MetricCardProps {
  label: string;
  value: number | string;
  unit?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  subtext?: string;
}

export function MetricCard({ label, value, unit = '', icon, trend, subtext }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-6 hover:border-gray-600 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-400 mb-1">{label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-100">{value}</span>
              {unit && <span className="text-sm text-gray-500">{unit}</span>}
            </div>
            {subtext && <p className="text-xs text-gray-500 mt-2">{subtext}</p>}
          </div>
          {icon && (
            <div className="ml-4 p-3 rounded-lg bg-gray-700/50">
              {icon}
            </div>
          )}
        </div>
        {trend && (
          <div className="mt-4 flex items-center gap-1 text-xs">
            {trend === 'up' && (
              <span className="text-green-400 flex items-center gap-1">
                <TrendingUp size={14} /> Improving
              </span>
            )}
            {trend === 'down' && (
              <span className="text-red-400 flex items-center gap-1">
                <TrendingUp size={14} className="rotate-180" /> Declining
              </span>
            )}
            {trend === 'stable' && (
              <span className="text-blue-400">Stable</span>
            )}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

export function DisciplineScoreCard({ score }: { score: number }) {
  const getScoreColor = () => {
    if (score >= 90) return 'text-green-400';
    if (score >= 75) return 'text-blue-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreLabel = () => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Great';
    if (score >= 50) return 'Good';
    return 'Needs Work';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-8 text-center hover:border-gray-600 transition-colors">
        <p className="text-sm text-gray-400 mb-2">Discipline Score</p>
        <div className={`text-5xl font-bold mb-2 ${getScoreColor()}`}>
          {score}%
        </div>
        <p className="text-sm text-gray-400">{getScoreLabel()}</p>
        
        <div className="mt-6 w-full bg-gray-700 rounded-full h-2 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ delay: 0.2, duration: 1 }}
            className={`h-full rounded-full ${
              score >= 75 ? 'bg-green-500' :
              score >= 50 ? 'bg-blue-500' :
              'bg-red-500'
            }`}
          />
        </div>
      </Card>
    </motion.div>
  );
}

export function CurrentStreakCard({ streak }: { streak: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <Card className="p-6 hover:border-gray-600 transition-colors">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-400 mb-1">Current Streak</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-orange-400">{streak}</span>
              <span className="text-sm text-gray-500">days</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">Keep going! 🔥</p>
          </div>
          <div className="p-3 rounded-lg bg-orange-500/20">
            <Flame className="text-orange-400" size={24} />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function PerformanceOverviewCards({
  disciplineScore,
  streak,
  avgFocus,
  avgEnergy,
  avgSleep,
  avgStress,
}: {
  disciplineScore: number;
  streak: number;
  avgFocus: number;
  avgEnergy: number;
  avgSleep: number;
  avgStress: number;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-3">
        <DisciplineScoreCard score={disciplineScore} />
      </div>

      <CurrentStreakCard streak={streak} />

      <MetricCard
        label="Average Focus"
        value={avgFocus}
        unit="/10"
        icon={<Zap className="text-blue-400" size={24} />}
        trend={avgFocus >= 7 ? 'up' : avgFocus >= 5 ? 'stable' : 'down'}
        subtext="Last 7 days"
      />

      <MetricCard
        label="Average Energy"
        value={avgEnergy}
        unit="/10"
        icon={<Flame className="text-orange-400" size={24} />}
        trend={avgEnergy >= 7 ? 'up' : avgEnergy >= 5 ? 'stable' : 'down'}
        subtext="Last 7 days"
      />

      <MetricCard
        label="Average Sleep"
        value={avgSleep}
        unit="h"
        trend={avgSleep >= 7 ? 'up' : avgSleep >= 6 ? 'stable' : 'down'}
        subtext="Recommended: 7-9h"
      />

      <MetricCard
        label="Average Stress"
        value={avgStress}
        unit="/10"
        trend={avgStress <= 4 ? 'up' : avgStress <= 6 ? 'stable' : 'down'}
        subtext="Lower is better"
      />
    </div>
  );
}
