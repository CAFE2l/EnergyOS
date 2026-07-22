import { motion } from 'framer-motion';
import {
  getLevelDefinition,
  getLevelProgress,
  type AchievementLevel,
} from '@/lib/levels';
import { cn } from '@/lib/utils';

interface AchievementBadgeProps {
  level: AchievementLevel;
  totalXP?: number;
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  showLabel?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 'text-lg', pad: 'p-2', label: 'text-[10px]', bar: 'h-1' },
  md: { icon: 'text-2xl', pad: 'p-3', label: 'text-xs', bar: 'h-1.5' },
  lg: { icon: 'text-3xl', pad: 'p-4', label: 'text-sm', bar: 'h-2' },
};

export function AchievementBadge({
  level,
  totalXP,
  size = 'md',
  showProgress = false,
  showLabel = true,
  className,
}: AchievementBadgeProps) {
  const def = getLevelDefinition(level);
  const sizes = sizeMap[size];
  const progress =
    totalXP !== undefined ? getLevelProgress(totalXP) : null;

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(
          'rounded-xl border flex flex-col items-center justify-center gap-1',
          sizes.pad,
          def.bgColor,
          def.borderColor
        )}
        title={`${def.label} tier`}
      >
        <span className={sizes.icon} aria-hidden>
          {def.icon}
        </span>
        {showLabel && (
          <span className={cn('font-semibold uppercase tracking-wide', sizes.label, def.color)}>
            {def.label}
          </span>
        )}
      </motion.div>

      {showProgress && progress && (
        <div className="w-full max-w-[8rem] space-y-1">
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>{progress.current} XP</span>
            <span>{progress.nextMin !== null ? `${progress.nextMin} XP` : 'MAX'}</span>
          </div>
          <div className={cn('w-full bg-gray-700 rounded-full overflow-hidden', sizes.bar)}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.progressPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={cn('h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400')}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Compact inline badge for lists. */
export function AchievementBadgeInline({
  level,
  className,
}: {
  level: AchievementLevel;
  className?: string;
}) {
  const def = getLevelDefinition(level);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border',
        def.bgColor,
        def.borderColor,
        def.color,
        className
      )}
    >
      <span aria-hidden>{def.icon}</span>
      {def.label}
    </span>
  );
}
