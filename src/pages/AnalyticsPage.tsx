import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { MainLayout } from '@/layouts/MainLayout';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useStreak } from '@/hooks/useStreak';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { PerformanceOverviewCards } from '@/components/analytics/PerformanceCards';
import { PerformanceChart } from '@/components/analytics/Charts';
import { CorrelationInsights, ObstacleAnalysis, InsightsSkeleton } from '@/components/analytics/Insights';
import { WeeklyPerformanceReport, WeeklyReportSkeleton } from '@/components/analytics/Reports';
import { PriorityStatsCard } from '@/components/analytics/PriorityStatsCard';
import { LeaderboardList, AchievementBadge } from '@/components/leaderboard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Trophy, Zap } from 'lucide-react';
import { getTasksByPriorityStats } from '@/database/index';
import { getLocalDateString } from '@/lib/dates';

type Period = 7 | 30 | 90 | 365;

export function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>(7);
  const [mounted, setMounted] = useState(false);
  const today = getLocalDateString();
  const priorityStats = useLiveQuery(
    () => getTasksByPriorityStats(today),
    [today]
  );
  const { streak, totalXP, weeklyXP, level, dailyXP } = useStreak();
  const {
    entries: leaderboardEntries,
    weekKey,
    insights: leaderboardInsights,
    loading: leaderboardLoading,
    refresh: refreshLeaderboard,
    syncing: leaderboardSyncing,
  } = useLeaderboard({ autoSyncGlobal: true });
  const {
    loading,
    disciplineScore,
    avgMetrics,
    insights,
    weeklyReport,
    completionTrend,
    focusTrend,
    energyTrend,
    sleepTrend,
    ratingTrend,
    obstacles,
  } = useAnalytics(period);

  useEffect(() => {
    setMounted(true);
  }, []);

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

        {/* Priority Stats */}
        {loading ? (
          <div className="h-48 bg-gray-700/50 rounded-lg animate-pulse" />
        ) : (
          <PriorityStatsCard stats={priorityStats ?? []} />
        )}

        {/* Leaderboard & XP insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              <h2 className="text-lg font-semibold text-gray-100">Your standing</h2>
            </div>
            <div className="flex justify-center py-2">
              <AchievementBadge level={level} totalXP={totalXP} size="lg" showProgress />
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="p-3 rounded-lg bg-gray-800/50">
                <p className="text-xs text-gray-500">Weekly XP</p>
                <p className="text-lg font-bold text-blue-400 tabular-nums">{weeklyXP}</p>
              </div>
              <div className="p-3 rounded-lg bg-gray-800/50">
                <p className="text-xs text-gray-500">Rank</p>
                <p className="text-lg font-bold text-gray-100 tabular-nums">
                  {leaderboardInsights?.selfRank != null
                    ? `#${leaderboardInsights.selfRank}`
                    : '—'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-gray-800/50 col-span-2">
                <p className="text-xs text-gray-500 mb-1">Today&apos;s XP</p>
                <p className="text-base font-semibold text-gray-200 tabular-nums">
                  {dailyXP?.total ?? 0}
                  <span className="text-xs text-gray-500 font-normal ml-2">
                    {dailyXP?.xpEligible
                      ? `(${dailyXP.completedTasks} tasks × 5 + day bonus)`
                      : '(need ≥80% completion)'}
                  </span>
                </p>
              </div>
              {leaderboardInsights && leaderboardInsights.totalPlayers > 0 && (
                <div className="p-3 rounded-lg bg-gray-800/50 col-span-2">
                  <p className="text-xs text-gray-500">Field size</p>
                  <p className="text-sm text-gray-300">
                    {leaderboardInsights.totalPlayers} player
                    {leaderboardInsights.totalPlayers !== 1 ? 's' : ''} ranked this week
                    {leaderboardInsights.percentile != null &&
                      ` · better than ${Math.max(0, leaderboardInsights.percentile - Math.round(100 / leaderboardInsights.totalPlayers))}%`}
                  </p>
                </div>
              )}
            </div>
            <Button
              size="sm"
              variant="secondary"
              loading={leaderboardSyncing}
              onClick={() => refreshLeaderboard(true)}
              className="w-full"
            >
              Refresh leaderboard
            </Button>
          </Card>

          <div className="lg:col-span-2">
            <LeaderboardList
              entries={leaderboardEntries}
              weekKey={weekKey}
              loading={leaderboardLoading}
              tooltip={
                dailyXP
                  ? {
                      taskXP: dailyXP.taskXP,
                      streakDayBonus: dailyXP.streakDayBonus,
                      milestoneBonus: dailyXP.milestoneBonus,
                      debriefXP: dailyXP.debriefXP,
                    }
                  : null
              }
            />
          </div>
        </div>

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
