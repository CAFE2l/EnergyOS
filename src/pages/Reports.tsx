import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MainLayout } from '@/layouts/MainLayout';
import { Card } from '@/components/ui/Card';
import { useDebrief } from '@/hooks/useDebrief';
import { generateWeeklyReport, generateMonthlyReport } from '@/lib/reports';
import { OBSTACLE_LABELS } from '@/lib/correlations';
import type { WeeklyReport } from '@/types/index';

function ReportCard({ report, title }: { report: WeeklyReport; title: string }) {
  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-100 mb-4">{title}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        <div className="text-center">
          <p className="text-3xl font-bold text-blue-400">{report.performanceScore}</p>
          <p className="text-xs text-gray-500">Performance Score</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-emerald-400">{report.missionCompletion}%</p>
          <p className="text-xs text-gray-500">Mission Completion</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-amber-400">{report.avgSleep.toFixed(1)}h</p>
          <p className="text-xs text-gray-500">Avg Sleep</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-purple-400">{report.avgFocus.toFixed(1)}</p>
          <p className="text-xs text-gray-500">Avg Focus</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
        <div className="text-center">
          <p className="text-lg font-semibold text-emerald-400">{report.avgEnergy.toFixed(1)}</p>
          <p className="text-xs text-gray-500">Avg Energy</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-red-400">{report.avgStress.toFixed(1)}</p>
          <p className="text-xs text-gray-500">Avg Stress</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-amber-400">
            {report.mostFrequentObstacle ? OBSTACLE_LABELS[report.mostFrequentObstacle] : '-'}
          </p>
          <p className="text-xs text-gray-500">Top Obstacle</p>
        </div>
      </div>

      {report.biggestImprovement && (
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-4 py-2 mb-2 text-sm text-emerald-300">
          Biggest Improvement: {report.biggestImprovement}
        </div>
      )}

      {report.needsAttention && (
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-2 mb-4 text-sm text-amber-300">
          Needs Attention: {report.needsAttention}
        </div>
      )}

      {report.recommendations.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-400">Recommendations</p>
          {report.recommendations.map((rec, i) => (
            <div
              key={i}
              className="bg-gray-700/30 rounded-xl px-4 py-2 text-sm text-gray-300"
            >
              {rec}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-600 mt-4 text-right">
        Based on {report.debriefCount} debriefs
      </p>
    </Card>
  );
}

function getWeekRange(): { start: string; end: string } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  return {
    start: monday.toISOString().split('T')[0],
    end: now.toISOString().split('T')[0],
  };
}

function getMonthRange(): { start: string; end: string; prevStart: string } {
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return {
    start: firstOfMonth.toISOString().split('T')[0],
    end: now.toISOString().split('T')[0],
    prevStart: firstOfPrevMonth.toISOString().split('T')[0],
  };
}

export function Reports() {
  const { allDebriefs } = useDebrief();

  const weeklyReport = useMemo(() => {
    const { start, end } = getWeekRange();
    const weekDebriefs = allDebriefs.filter((d) => d.date >= start && d.date <= end);
    return generateWeeklyReport(weekDebriefs, start, end);
  }, [allDebriefs]);

  const monthlyReport = useMemo(() => {
    const { start, end, prevStart } = getMonthRange();
    const monthDebriefs = allDebriefs.filter((d) => d.date >= start && d.date <= end);
    const prevMonthDebriefs = allDebriefs.filter((d) => d.date >= prevStart && d.date < start);
    const monthLabel = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return generateMonthlyReport(monthDebriefs, prevMonthDebriefs, monthLabel);
  }, [allDebriefs]);

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Reports</h1>
          <p className="text-gray-500 mt-1">Weekly and monthly performance reports</p>
        </div>

        {allDebriefs.length === 0 ? (
          <Card>
            <p className="text-gray-500 text-center py-12">
              No debrief data yet. Complete debriefs to generate reports.
            </p>
          </Card>
        ) : (
          <div className="space-y-8">
            <ReportCard report={weeklyReport} title="Weekly Report" />
            <ReportCard report={monthlyReport} title={monthlyReport.monthLabel || 'Monthly Report'} />
          </div>
        )}
      </motion.div>
    </MainLayout>
  );
}
