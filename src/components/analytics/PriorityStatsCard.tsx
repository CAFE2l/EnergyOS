import { motion } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import type { PriorityStats, Priority } from '@/types/index';
import { PRIORITY_LABELS, PRIORITY_ICONS } from '@/types/index';

const priorityColors: Record<Priority, { bar: string; text: string; bg: string }> = {
  maximum: { bar: 'bg-yellow-400', text: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  high: { bar: 'bg-red-400', text: 'text-red-400', bg: 'bg-red-500/10' },
  medium: { bar: 'bg-blue-400', text: 'text-blue-400', bg: 'bg-blue-500/10' },
  low: { bar: 'bg-gray-400', text: 'text-gray-400', bg: 'bg-gray-500/10' },
};

interface PriorityStatsCardProps {
  stats: PriorityStats[];
}

export function PriorityStatsCard({ stats }: PriorityStatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-6">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Priority Completion</h3>
        <div className="space-y-4">
          {stats.map((stat, index) => {
            const colors = priorityColors[stat.priority];
            return (
              <motion.div
                key={stat.priority}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{PRIORITY_ICONS[stat.priority]}</span>
                    <span className={`text-sm font-medium ${colors.text}`}>
                      {PRIORITY_LABELS[stat.priority]}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-100">
                    {stat.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.percentage}%` }}
                    transition={{ delay: 0.2 + index * 0.1, duration: 0.8 }}
                    className={`h-full rounded-full ${colors.bar}`}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stat.completed} of {stat.total} missions
                </p>
              </motion.div>
            );
          })}
        </div>
      </Card>
    </motion.div>
  );
}
