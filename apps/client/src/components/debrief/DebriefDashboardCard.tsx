import { motion } from 'framer-motion';
import { ClipboardCheck, Clock, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { DailyDebrief } from '@/types/index';

interface DebriefDashboardCardProps {
  todayDebrief: DailyDebrief | undefined | null;
  onOpen: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  yes: 'Completed',
  partial: 'Partially',
  no: 'Not Completed',
};

const STATUS_COLORS: Record<string, string> = {
  yes: 'text-emerald-400',
  partial: 'text-amber-400',
  no: 'text-red-400',
};

export function DebriefDashboardCard({ todayDebrief, onOpen }: DebriefDashboardCardProps) {
  const isCompleted = !!todayDebrief;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
    >
      <Card
        className="cursor-pointer hover:border-gray-600 group"
        onClick={onOpen}
      >
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isCompleted ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
                {isCompleted ? (
                  <ClipboardCheck className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Clock className="w-5 h-5 text-amber-400" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-gray-100">Today's Debrief</h3>
                <p className="text-sm text-gray-500">
                  {isCompleted ? 'Completed' : 'Pending'}
                </p>
              </div>
            </div>

            {isCompleted && (
              <div className="flex gap-4 text-sm">
                <span className="text-gray-400">
                  Rating: <span className="text-gray-200 font-medium">{todayDebrief.dayRating}/10</span>
                </span>
                <span className="text-gray-400">
                  Sleep: <span className="text-gray-200 font-medium">{todayDebrief.sleepHours}h</span>
                </span>
                <span className="text-gray-400">
                  Focus: <span className="text-gray-200 font-medium">{todayDebrief.focus}/10</span>
                </span>
              </div>
            )}
          </div>

          <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition-colors mt-1" />
        </div>
      </Card>
    </motion.div>
  );
}
