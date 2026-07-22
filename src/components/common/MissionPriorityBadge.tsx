import type { Priority } from '@/types/index';
import { cn } from '@/lib/utils';

interface MissionPriorityBadgeProps {
  priority?: Priority | string | null;
  size?: 'sm' | 'md';
}

const priorityConfig: Record<Priority, { label: string; icon: string; bg: string; text: string; border: string }> = {
  maximum: {
    label: 'Maximum',
    icon: '⚡',
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    border: 'border-yellow-500/30',
  },
  high: {
    label: 'High',
    icon: '🔴',
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/30',
  },
  medium: {
    label: 'Medium',
    icon: '🔵',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
  },
  low: {
    label: 'Low',
    icon: '⚪',
    bg: 'bg-gray-500/10',
    text: 'text-gray-400',
    border: 'border-gray-500/30',
  },
};

const VALID_PRIORITIES: Priority[] = ['maximum', 'high', 'medium', 'low'];

function sanitizePriority(input: Priority | string | null | undefined): Priority {
  if (!input) return 'medium';
  const normalized = input.toLowerCase().trim() as Priority;
  if (VALID_PRIORITIES.includes(normalized)) return normalized;
  return 'medium';
}

export function MissionPriorityBadge({ priority, size = 'sm' }: MissionPriorityBadgeProps) {
  const safe = sanitizePriority(priority);
  const config = priorityConfig[safe];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        config.bg,
        config.text,
        config.border,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
      )}
    >
      <span className="text-xs">{config.icon}</span>
      {config.label}
    </span>
  );
}

export function getPriorityConfig(priority: Priority | string | null | undefined) {
  const safe = sanitizePriority(priority);
  return priorityConfig[safe];
}
