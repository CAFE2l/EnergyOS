import { motion } from 'framer-motion';
import { useAnalytics } from '@/hooks/useAnalytics';
import { Card } from '@/components/ui/Card';
import { Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export function QuickAnalytics() {
  const { disciplineScore, streak, avgMetrics, loading } = useAnalytics();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-gray-700/50 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-100">Performance Overview</h2>
          <Link
            to="/analytics"
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Discipline Score */}
          <Card className="p-6">
            <p className="text-sm text-gray-400 mb-2">Discipline Score</p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-blue-400">{disciplineScore}%</p>
                <p className="text-xs text-gray-500 mt-1">Overall performance</p>
              </div>
              <div className="w-20 h-12">
                <svg
                  viewBox="0 0 100 50"
                  className="w-full h-full"
                >
                  <polyline
                    points={`0,${50 - disciplineScore / 2} 20,${50 - (disciplineScore * 0.8) / 2} 40,${50 - (disciplineScore * 1.1) / 2} 60,${50 - (disciplineScore * 0.9) / 2} 80,${50 - (disciplineScore * 1.05) / 2} 100,${50 - (disciplineScore * 0.95) / 2}`}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          </Card>

          {/* Current Streak */}
          <Card className="p-6">
            <p className="text-sm text-gray-400 mb-2">Current Streak</p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-orange-400">{streak}</p>
                <p className="text-xs text-gray-500 mt-1">Days in a row</p>
              </div>
              <div className="text-4xl">🔥</div>
            </div>
          </Card>

          {/* Average Focus */}
          <Card className="p-6">
            <p className="text-sm text-gray-400 mb-2">Average Focus</p>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-purple-400">{avgMetrics.focus.toFixed(1)}</p>
                <p className="text-xs text-gray-500 mt-1">Last 7 days</p>
              </div>
              <Zap className="text-purple-400" size={24} />
            </div>
          </Card>
        </div>

        {/* CTA */}
        <Link to="/analytics">
          <Card className="p-4 bg-gray-800/50 hover:bg-gray-800 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="text-blue-400" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-100">View detailed analytics</p>
                  <p className="text-xs text-gray-500">Charts, insights & reports</p>
                </div>
              </div>
              <p className="text-gray-500">→</p>
            </div>
          </Card>
        </Link>
      </div>
    </motion.div>
  );
}
