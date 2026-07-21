import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { WeeklyReport } from '@/types/index';

interface WeeklyReportProps {
  report: WeeklyReport | null;
}

export function WeeklyPerformanceReport({ report }: WeeklyReportProps) {
  if (!report) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Weekly Report</h3>
        <p className="text-gray-500">No data available yet</p>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-100">Weekly Report</h3>
            <p className="text-sm text-gray-400 mt-1">
              {report.startDate} to {report.endDate}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400 mb-1">Debriefs Completed</p>
            <p className="text-3xl font-bold text-blue-400">{report.debriefCount}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-700/30 rounded-lg p-4 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">Performance Score</p>
            <p className="text-3xl font-bold text-blue-400">{report.performanceScore}%</p>
          </div>

          <div className="bg-gray-700/30 rounded-lg p-4 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">Mission Completion</p>
            <p className="text-3xl font-bold text-green-400">{report.missionCompletion}%</p>
          </div>

          <div className="bg-gray-700/30 rounded-lg p-4 border border-gray-700">
            <p className="text-xs text-gray-400 mb-1">Average Rating</p>
            <p className="text-3xl font-bold text-orange-400">{report.avgRating.toFixed(1)}/10</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 text-center">
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Sleep</p>
            <p className="text-lg font-bold text-gray-100">{report.avgSleep.toFixed(1)}h</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Focus</p>
            <p className="text-lg font-bold text-gray-100">{report.avgFocus.toFixed(1)}/10</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Energy</p>
            <p className="text-lg font-bold text-gray-100">{report.avgEnergy.toFixed(1)}/10</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Stress</p>
            <p className="text-lg font-bold text-gray-100">{report.avgStress.toFixed(1)}/10</p>
          </div>
        </div>

        <div className="space-y-4">
          {report.biggestImprovement && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex gap-3"
            >
              <CheckCircle2 className="text-green-400 flex-shrink-0" size={20} />
              <div>
                <p className="text-xs text-green-400 font-medium">ACHIEVEMENT</p>
                <p className="text-sm text-green-300 mt-1">{report.biggestImprovement}</p>
              </div>
            </motion.div>
          )}

          {report.mostFrequentObstacle && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 flex gap-3"
            >
              <AlertCircle className="text-yellow-400 flex-shrink-0" size={20} />
              <div>
                <p className="text-xs text-yellow-400 font-medium">MAIN CHALLENGE</p>
                <p className="text-sm text-yellow-300 mt-1">{report.mostFrequentObstacle}</p>
              </div>
            </motion.div>
          )}

          {report.needsAttention && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex gap-3"
            >
              <AlertCircle className="text-red-400 flex-shrink-0" size={20} />
              <div>
                <p className="text-xs text-red-400 font-medium">NEEDS ATTENTION</p>
                <p className="text-sm text-red-300 mt-1">{report.needsAttention}</p>
              </div>
            </motion.div>
          )}
        </div>

        {report.recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 pt-6 border-t border-gray-700"
          >
            <p className="text-sm font-semibold text-gray-100 mb-3 flex items-center gap-2">
              <TrendingUp size={18} />
              Recommendations
            </p>
            <ul className="space-y-2">
              {report.recommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="text-sm text-gray-300 flex gap-2 before:content-['→'] before:text-gray-600 before:mr-1"
                >
                  {rec}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
}

export function WeeklyReportSkeleton() {
  return (
    <Card className="p-8">
      <div className="space-y-4">
        <div className="h-8 bg-gray-700 rounded w-48" />
        <div className="h-4 bg-gray-700/50 rounded w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-gray-700/50 rounded animate-pulse" />
          ))}
        </div>
      </div>
    </Card>
  );
}
