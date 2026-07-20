import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { MainLayout } from '@/layouts/MainLayout';
import { Card } from '@/components/ui/Card';
import { useDebrief } from '@/hooks/useDebrief';
import { computeAnalytics, generateInsights, OBSTACLE_LABELS } from '@/lib/correlations';
import type { DailyDebrief } from '@/types/index';

type TimeRange = '7d' | '30d' | '90d' | '1y' | 'all';

function getDateRange(range: TimeRange): { start: string; end: string } {
  const end = new Date().toISOString().split('T')[0];
  const start = new Date();

  switch (range) {
    case '7d':
      start.setDate(start.getDate() - 7);
      break;
    case '30d':
      start.setDate(start.getDate() - 30);
      break;
    case '90d':
      start.setDate(start.getDate() - 90);
      break;
    case '1y':
      start.setFullYear(start.getFullYear() - 1);
      break;
    case 'all':
      start.setFullYear(2020);
      break;
  }

  return { start: start.toISOString().split('T')[0], end };
}

function filterByRange(debriefs: DailyDebrief[], range: TimeRange): DailyDebrief[] {
  const { start } = getDateRange(range);
  return debriefs.filter((d) => d.date >= start);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

const statColors: Record<string, string> = {
  rating: '#60a5fa',
  energy: '#34d399',
  focus: '#a78bfa',
  stress: '#f87171',
  sleepHours: '#fbbf24',
};

const ranges: { value: TimeRange; label: string }[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: '1y', label: '1 Year' },
  { value: 'all', label: 'All Time' },
];

export function Analytics() {
  const { allDebriefs } = useDebrief();
  const [range, setRange] = useState<TimeRange>('30d');

  const filtered = useMemo(() => filterByRange(allDebriefs, range), [allDebriefs, range]);
  const analytics = useMemo(() => computeAnalytics(filtered), [filtered]);
  const insights = useMemo(() => generateInsights(allDebriefs), [allDebriefs]);

  const chartData = useMemo(() => {
    return [...filtered]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        date: formatDate(d.date),
        rating: d.rating,
        energy: d.energy,
        focus: d.focus,
        stress: d.stress,
        sleep: d.sleepHours,
      }));
  }, [filtered]);

  const statCards = [
    { label: 'Avg Rating', value: analytics.avgRating.toFixed(1), color: 'text-blue-400' },
    { label: 'Avg Sleep', value: `${analytics.avgSleep.toFixed(1)}h`, color: 'text-amber-400' },
    { label: 'Avg Focus', value: analytics.avgFocus.toFixed(1), color: 'text-purple-400' },
    { label: 'Avg Energy', value: analytics.avgEnergy.toFixed(1), color: 'text-emerald-400' },
    { label: 'Avg Stress', value: analytics.avgStress.toFixed(1), color: 'text-red-400' },
    { label: 'Mission Rate', value: `${analytics.missionCompletion}%`, color: 'text-blue-400' },
    { label: 'Total Debriefs', value: analytics.totalDebriefs, color: 'text-gray-300' },
    {
      label: 'Top Obstacle',
      value: analytics.mostFrequentObstacle ? OBSTACLE_LABELS[analytics.mostFrequentObstacle] : '-',
      color: 'text-amber-400',
    },
  ];

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Analytics</h1>
          <p className="text-gray-500 mt-1">Your performance intelligence</p>
        </div>

        <div className="flex gap-2">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                range === r.value
                  ? 'bg-blue-600/20 border border-blue-500 text-blue-300'
                  : 'bg-gray-800/50 border border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {statCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {chartData.length > 1 && (
          <div className="space-y-6">
            <Card>
              <h3 className="text-lg font-semibold text-gray-100 mb-4">Performance Trends</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} domain={[0, 10]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1f2937',
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#f3f4f6',
                      }}
                    />
                    <Line type="monotone" dataKey="rating" stroke={statColors.rating} strokeWidth={2} dot={false} name="Rating" />
                    <Line type="monotone" dataKey="energy" stroke={statColors.energy} strokeWidth={2} dot={false} name="Energy" />
                    <Line type="monotone" dataKey="focus" stroke={statColors.focus} strokeWidth={2} dot={false} name="Focus" />
                    <Line type="monotone" dataKey="stress" stroke={statColors.stress} strokeWidth={2} dot={false} name="Stress" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold text-gray-100 mb-4">Sleep</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} domain={[0, 12]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1f2937',
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#f3f4f6',
                      }}
                    />
                    <Area type="monotone" dataKey="sleep" stroke="#fbbf24" fill="#fbbf2420" strokeWidth={2} name="Sleep (h)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}

        {insights.length > 0 && (
          <Card>
            <h3 className="text-lg font-semibold text-gray-100 mb-4">Insights</h3>
            <div className="space-y-3">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`px-4 py-3 rounded-xl border text-sm ${
                    insight.type === 'warning'
                      ? 'bg-amber-500/5 border-amber-500/20 text-amber-300'
                      : insight.type === 'positive'
                        ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
                        : 'bg-gray-800/50 border-gray-700 text-gray-300'
                  }`}
                >
                  {insight.message}
                </div>
              ))}
            </div>
          </Card>
        )}

        {filtered.length === 0 && (
          <Card>
            <p className="text-gray-500 text-center py-12">
              No debrief data for this time range. Complete your first debrief to see analytics.
            </p>
          </Card>
        )}
      </motion.div>
    </MainLayout>
  );
}
