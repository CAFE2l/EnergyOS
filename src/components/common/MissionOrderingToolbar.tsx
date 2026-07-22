import { ArrowUpDown, Clock, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export type SortMode = 'priority' | 'creation' | 'manual';

interface MissionOrderingToolbarProps {
  sortMode: SortMode;
  onSortPriority: () => void;
  onSortCreation: () => void;
  onResetManual: () => void;
}

export function MissionOrderingToolbar({
  sortMode,
  onSortPriority,
  onSortCreation,
  onResetManual,
}: MissionOrderingToolbarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button
        variant={sortMode === 'priority' ? 'primary' : 'ghost'}
        size="sm"
        onClick={onSortPriority}
        className="gap-1.5"
      >
        <ArrowUpDown className="w-3.5 h-3.5" />
        Sort by Priority
      </Button>
      <Button
        variant={sortMode === 'creation' ? 'primary' : 'ghost'}
        size="sm"
        onClick={onSortCreation}
        className="gap-1.5"
      >
        <Clock className="w-3.5 h-3.5" />
        Sort by Time
      </Button>
      {sortMode === 'manual' && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onResetManual}
          className="gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Sort Again
        </Button>
      )}
      {sortMode === 'manual' && (
        <span className="text-xs text-gray-500 font-medium ml-1">
          Manual Order
        </span>
      )}
    </div>
  );
}
