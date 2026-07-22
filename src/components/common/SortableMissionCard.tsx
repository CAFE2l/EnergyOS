import { motion } from 'framer-motion';
import { Trash2, Edit2, CheckCircle2, Circle } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '@/types/index';
import { MissionPriorityBadge } from './MissionPriorityBadge';
import { DragHandle } from './DragHandle';
import { cn } from '@/lib/utils';

interface SortableMissionCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
}

export function SortableMissionCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  loading = false,
}: SortableMissionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      layout
      className={cn(
        'group flex items-center gap-3 p-4 rounded-lg border transition-all',
        'bg-gray-800 border-gray-700 hover:border-gray-600 hover:shadow-lg',
        isDragging && 'z-50 shadow-2xl shadow-black/40 border-blue-500/50 scale-[1.02] opacity-90',
        task.completed && 'opacity-60'
      )}
    >
      <DragHandle listeners={listeners} attributes={attributes} />

      <button
        onClick={() => onToggle(task.id)}
        disabled={loading}
        className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
      >
        {task.completed ? (
          <CheckCircle2 className="w-6 h-6 text-green-500" />
        ) : (
          <Circle className="w-6 h-6 text-gray-500 hover:text-blue-400" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <MissionPriorityBadge priority={task.priority} />
        </div>
        <p
          className={cn(
            'text-base font-medium truncate transition-all',
            task.completed ? 'text-gray-500 line-through' : 'text-gray-100'
          )}
        >
          {task.title}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {new Date(task.createdAt).toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' })}
          {task.completedAt && ` • Concluída em ${new Date(task.completedAt).toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' })}`}
        </p>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(task.id)}
          disabled={loading || task.completed}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
          title="Editar"
        >
          <Edit2 className="w-4 h-4 text-gray-400 hover:text-blue-400" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          disabled={loading}
          className="p-2 hover:bg-red-900/30 rounded-lg transition-colors"
          title="Deletar"
        >
          <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-400" />
        </button>
      </div>
    </motion.div>
  );
}
