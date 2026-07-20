import { motion } from 'framer-motion';
import { Trash2, Edit2, CheckCircle2, Circle } from 'lucide-react';
import type { Task } from '@/types/index';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  loading?: boolean;
}

export function TaskItem({ task, onToggle, onEdit, onDelete, loading = false }: TaskItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      layout
      className="group flex items-center gap-4 p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-all hover:shadow-lg"
    >
      <button
        onClick={onToggle}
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
        <p
          className={`text-base font-medium truncate transition-all ${
            task.completed ? 'text-gray-500 line-through' : 'text-gray-100'
          }`}
        >
          {task.title}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {new Date(task.createdAt).toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' })}
          {task.completedAt && ` • Concluída em ${new Date(task.completedAt).toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' })}`}
        </p>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          disabled={loading || task.completed}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
          title="Editar"
        >
          <Edit2 className="w-4 h-4 text-gray-400 hover:text-blue-400" />
        </button>
        <button
          onClick={onDelete}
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
