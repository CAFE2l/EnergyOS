import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MainLayout } from '@/layouts/MainLayout';
import { useAnalytics } from '@/hooks/useAnalytics';
import { PerformanceOverviewCards } from '@/components/analytics/PerformanceCards';
import { PerformanceChart } from '@/components/analytics/Charts';
import { CorrelationInsights, ObstacleAnalysis, InsightsSkeleton } from '@/components/analytics/Insights';
import { WeeklyPerformanceReport, WeeklyReportSkeleton } from '@/components/analytics/Reports';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Zap } from 'lucide-react';

type Period = 7 | 30 | 90 | 365;

export function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>(7);
  const [mounted, setMounted] = useState(false);
  const {
    loading,
    disciplineScore,
    streak,
    avgMetrics,
    insights,
    weeklyReport,
    completionTrend,
    focusTrend,
    energyTrend,
    sleepTrend,
    ratingTrend,
    obstacles,
    refreshWithPeriod,
  } = useAnalytics();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && period) {
      refreshWithPeriod(period);
    }
  }, [period, mounted, refreshWithPeriod]);

  if (!mounted) {
    return (
      <MainLayout>
        <div className="space-y-8">
          <div className="h-12 bg-gray-700 rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-700 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-gray-100">Performance Analytics</h1>
          <p className="text-gray-400">
            Track your discipline, analyze patterns, and optimize your daily performance.
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[7, 30, 90, 365].map(p => (
            <Button
              key={p}
              variant={period === p ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setPeriod(p as Period)}
              disabled={loading}
            >
              {p === 7 ? '7d' : p === 30 ? '30d' : p === 90 ? '90d' : '1y'}
            </Button>
          ))}
        </div>

        {/* Performance Overview Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-gray-700/50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <PerformanceOverviewCards
            disciplineScore={disciplineScore}
            streak={streak}
            avgFocus={avgMetrics.focus}
            avgEnergy={avgMetrics.energy}
            avgSleep={avgMetrics.sleep}
            avgStress={avgMetrics.stress}
          />
        )}

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading ? (
            <>
              <div className="h-80 bg-gray-700/50 rounded-lg animate-pulse" />
              <div className="h-80 bg-gray-700/50 rounded-lg animate-pulse" />
            </>
          ) : (
            <>
              <PerformanceChart
                data={ratingTrend}
                dataKey="rating"
                title="Performance Evolution"
                color="#fbbf24"
                type="line"
                height={300}
                unit="/10"
              />
              <PerformanceChart
                data={completionTrend}
                dataKey="completion"
                title="Task Completion Trend"
                color="#10b981"
                type="area"
                height={300}
                unit="%"
              />
            </>
          )}
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <div className="h-80 bg-gray-700/50 rounded-lg animate-pulse" />
              <div className="h-80 bg-gray-700/50 rounded-lg animate-pulse" />
              <div className="h-80 bg-gray-700/50 rounded-lg animate-pulse" />
            </>
          ) : (
            <>
              <PerformanceChart
                data={focusTrend}
                dataKey="focus"
                title="Focus Trend"
                color="#3b82f6"
                type="line"
                height={300}
                unit="/10"
              />
              <PerformanceChart
                data={energyTrend}
                dataKey="energy"
                title="Energy Trend"
                color="#f97316"
                type="line"
                height={300}
                unit="/10"
              />
              <PerformanceChart
                data={sleepTrend}
                dataKey="sleep"
                title="Sleep Pattern"
                color="#8b5cf6"
                type="bar"
                height={300}
                unit="h"
              />
            </>
          )}
        </div>

        {/* Insights & Obstacles */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading ? (
            <>
              <InsightsSkeleton />
              <InsightsSkeleton />
            </>
          ) : (
            <>
              <CorrelationInsights insights={insights} />
              <ObstacleAnalysis obstacles={obstacles} />
            </>
          )}
        </div>

        {/* Weekly Report */}
        <div>
          {loading ? <WeeklyReportSkeleton /> : <WeeklyPerformanceReport report={weeklyReport} />}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-8 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30">
            <div className="flex items-start gap-4">
              <Zap className="text-blue-400 flex-shrink-0 mt-1" size={24} />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-100 mb-2">Discipline Intelligence</h3>
                <p className="text-gray-400 mb-4">
                  Every debrief you complete adds more data to your personal performance profile. The more consistent you are, the better the insights become. Fill out your daily debrief to unlock deeper analytics.
                </p>
                <p className="text-sm text-gray-500">💡 Tip: Check back daily to see how your metrics evolve.</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </MainLayout>
  );
}
