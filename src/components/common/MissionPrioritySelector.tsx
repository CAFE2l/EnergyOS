import type { Priority } from '@/types/index';
import { cn } from '@/lib/utils';

interface MissionPrioritySelectorProps {
  value: Priority;
  onChange: (priority: Priority) => void;
  disabled?: boolean;
}

const priorities: { value: Priority; label: string; icon: string; activeBg: string; activeText: string; activeBorder: string }[] = [
  {
    value: 'maximum',
    label: 'Maximum',
    icon: '⚡',
    activeBg: 'bg-yellow-500/20',
    activeText: 'text-yellow-400',
    activeBorder: 'border-yellow-500',
  },
  {
    value: 'high',
    label: 'High',
    icon: '🔴',
    activeBg: 'bg-red-500/20',
    activeText: 'text-red-400',
    activeBorder: 'border-red-500',
  },
  {
    value: 'medium',
    label: 'Medium',
    icon: '🔵',
    activeBg: 'bg-blue-500/20',
    activeText: 'text-blue-400',
    activeBorder: 'border-blue-500',
  },
  {
    value: 'low',
    label: 'Low',
    icon: '⚪',
    activeBg: 'bg-gray-500/20',
    activeText: 'text-gray-400',
    activeBorder: 'border-gray-500',
  },
];

export function MissionPrioritySelector({ value, onChange, disabled = false }: MissionPrioritySelectorProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-300">Priority</label>
      <div className="grid grid-cols-4 gap-2">
        {priorities.map(p => {
          const isActive = value === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(p.value)}
              disabled={disabled}
              className={cn(
                'flex flex-col items-center gap-1 px-2 py-3 rounded-lg border-2 transition-all duration-200',
                'text-sm font-medium',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                isActive
                  ? cn(p.activeBg, p.activeText, p.activeBorder, 'shadow-lg')
                  : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600 hover:bg-gray-700'
              )}
            >
              <span className="text-lg">{p.icon}</span>
              <span className="text-xs">{p.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
