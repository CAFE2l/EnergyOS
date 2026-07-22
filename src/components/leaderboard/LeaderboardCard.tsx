import { motion } from 'framer-motion';
import { Trophy, Flame, Info, Coins } from 'lucide-react';
import { countryCodeToFlag } from '@/lib/flags';
import { cn } from '@/lib/utils';
import type { LeaderboardEntry } from '@/types/index';
import { AchievementBadgeInline } from './AchievementBadge';
import { Card } from '@/components/ui/Card';
import { getWeeklyCoinReward } from '@/services/leaderboardService';

interface LeaderboardCardProps {
  entry: LeaderboardEntry;
  /** Highlight animation when ranks refresh for a new week. */
  animate?: boolean;
  /** XP breakdown tooltip content. */
  tooltip?: {
    taskXP: number;
    streakDayBonus: number;
    milestoneBonus: number;
    debriefXP?: number;
  } | null;
  className?: string;
}

function rankMedal(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}

export function LeaderboardCard({
  entry,
  animate = true,
  tooltip = null,
  className,
}: LeaderboardCardProps) {
  const flag = countryCodeToFlag(entry.country);
  const coinReward = getWeeklyCoinReward(entry.rank);

  return (
    <motion.div
      layout
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={className}
    >
      <Card
        className={cn(
          'p-4 transition-colors',
          entry.isSelf && 'border-blue-500/40 bg-blue-500/5 ring-1 ring-blue-500/20'
        )}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-10 h-10 shrink-0 rounded-lg flex items-center justify-center text-sm font-bold',
              entry.rank <= 3 ? 'bg-yellow-500/10 text-yellow-300' : 'bg-gray-700/60 text-gray-300'
            )}
          >
            {rankMedal(entry.rank)}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base leading-none" title={entry.country || 'Unknown'}>
                {flag}
              </span>
              <span className="font-semibold text-gray-100 truncate">
                {entry.username}
                {entry.isSelf && (
                  <span className="ml-1.5 text-[10px] font-medium text-blue-400 uppercase">
                    you
                  </span>
                )}
              </span>
              <AchievementBadgeInline level={entry.level} />
            </div>

            <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1">
                <Trophy className="w-3 h-3 text-yellow-500/80" />
                {entry.weeklyXP} XP this week
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3 h-3 text-orange-400/80" />
                {entry.currentStreak}d streak
              </span>
              {coinReward > 0 && (
                <span className="inline-flex items-center gap-1 text-amber-300" title="Weekly coin reward">
                  <Coins className="w-3 h-3" />
                  +{coinReward} weekly
                </span>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-lg font-bold text-gray-100 tabular-nums">{entry.totalXP}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">total XP</p>
            {tooltip && entry.isSelf && (
              <div className="relative group mt-1 inline-flex">
                <Info className="w-3.5 h-3.5 text-gray-500 cursor-help" />
                <div className="pointer-events-none absolute right-0 bottom-full mb-2 w-48 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <div className="rounded-lg border border-gray-700 bg-gray-900 p-2 text-[11px] text-gray-300 shadow-xl space-y-1">
                    <p className="font-semibold text-gray-200 mb-1">XP breakdown (today)</p>
                    <div className="flex justify-between">
                      <span>Tasks</span>
                      <span>+{tooltip.taskXP}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Streak day</span>
                      <span>+{tooltip.streakDayBonus}</span>
                    </div>
                    {(tooltip.milestoneBonus ?? 0) > 0 && (
                      <div className="flex justify-between">
                        <span>Milestone</span>
                        <span>+{tooltip.milestoneBonus}</span>
                      </div>
                    )}
                    {(tooltip.debriefXP ?? 0) > 0 && (
                      <div className="flex justify-between">
                        <span>Debrief</span>
                        <span>+{tooltip.debriefXP}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

interface LeaderboardListProps {
  entries: LeaderboardEntry[];
  weekKey: string;
  tooltip?: LeaderboardCardProps['tooltip'];
  loading?: boolean;
  className?: string;
}

export function LeaderboardList({
  entries,
  weekKey,
  tooltip = null,
  loading = false,
  className,
}: LeaderboardListProps) {
  if (loading) {
    return (
      <div className={cn('space-y-3', className)}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-gray-800/60 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <Card className={cn('text-center text-sm text-gray-500', className)}>
        No leaderboard data yet. Complete ≥80% of today&apos;s missions to earn XP.
      </Card>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between text-xs text-gray-500 px-1">
        <span className="inline-flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
          Weekly leaderboard
        </span>
        <span className="font-mono">{weekKey}</span>
      </div>
      <motion.div layout className="space-y-2">
        {entries.map((entry) => (
          <LeaderboardCard
            key={entry.id}
            entry={entry}
            tooltip={entry.isSelf ? tooltip : null}
          />
        ))}
      </motion.div>
    </div>
  );
}
