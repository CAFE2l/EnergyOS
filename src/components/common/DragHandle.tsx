import { forwardRef } from 'react';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DragHandleProps {
  className?: string;
  listeners?: Record<string, any>;
  attributes?: Record<string, any>;
}

export const DragHandle = forwardRef<HTMLButtonElement, DragHandleProps>(
  ({ className, listeners, attributes }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'p-1.5 rounded-md text-gray-500 hover:text-gray-300 hover:bg-gray-700',
          'transition-colors cursor-grab active:cursor-grabbing',
          'touch-none select-none',
          className
        )}
        {...listeners}
        {...attributes}
        aria-label="Reorder mission"
      >
        <GripVertical className="w-4 h-4" />
      </button>
    );
  }
);

DragHandle.displayName = 'DragHandle';
