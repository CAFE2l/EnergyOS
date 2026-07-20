import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { CorrelationInsight } from '@/types/index';

interface InsightsProps {
  insights: CorrelationInsight[];
}

export function CorrelationInsights({ insights }: InsightsProps) {
  if (insights.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Insights</h3>
        <p className="text-gray-500">Keep logging debriefs to unlock insights</p>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Insights</h3>
        <div className="space-y-3">
          {insights.map((insight, idx) => (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`p-3 rounded-lg flex gap-3 ${
                insight.type === 'warning'
                  ? 'bg-red-500/10 border border-red-500/20'
                  : insight.type === 'positive'
                  ? 'bg-green-500/10 border border-green-500/20'
                  : 'bg-blue-500/10 border border-blue-500/20'
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {insight.type === 'warning' && (
                  <AlertCircle className="text-red-400" size={18} />
                )}
                {insight.type === 'positive' && (
                  <CheckCircle2 className="text-green-400" size={18} />
                )}
                {insight.type === 'neutral' && (
                  <Info className="text-blue-400" size={18} />
                )}
              </div>
              <p
                className={`text-sm ${
                  insight.type === 'warning'
                    ? 'text-red-300'
                    : insight.type === 'positive'
                    ? 'text-green-300'
                    : 'text-blue-300'
                }`}
              >
                {insight.message}
              </p>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}

interface ObstacleData {
  obstacle: string;
  count: number;
  percentage: number;
}

interface ObstacleAnalysisProps {
  obstacles: ObstacleData[];
}

export function ObstacleAnalysis({ obstacles }: ObstacleAnalysisProps) {
  if (obstacles.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Most Common Obstacles</h3>
        <p className="text-gray-500">No obstacles logged yet</p>
      </Card>
    );
  }

  const maxCount = Math.max(...obstacles.map(o => o.count));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-100 mb-6">Most Common Obstacles</h3>
        <div className="space-y-4">
          {obstacles.slice(0, 5).map((obstacle, idx) => (
            <motion.div
              key={obstacle.obstacle}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-medium text-gray-200">{obstacle.obstacle}</p>
                  <p className="text-xs text-gray-500">{obstacle.count} times</p>
                </div>
                <p className="text-sm text-gray-400">{obstacle.percentage}%</p>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(obstacle.count / maxCount) * 100}%` }}
                  transition={{ delay: 0.2 + idx * 0.1, duration: 0.6 }}
                  className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}

export function InsightsSkeleton() {
  return (
    <Card className="p-6">
      <div className="h-6 bg-gray-700 rounded w-32 mb-4" />
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 bg-gray-700/50 rounded animate-pulse" />
        ))}
      </div>
    </Card>
  );
}
