import { AnimatePresence, motion } from 'framer-motion';
import type { Task } from '@/types/index';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  empty?: boolean;
}

export function TaskList({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  loading = false,
  empty = false,
}: TaskListProps) {
  if (empty && tasks.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
      >
        <p className="text-gray-400 mb-2">Nenhuma missão ainda</p>
        <p className="text-gray-500 text-sm">Crie sua primeira missão para começar o dia</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {tasks.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={() => onToggle(task.id)}
            onEdit={() => onEdit(task.id)}
            onDelete={() => onDelete(task.id)}
            loading={loading}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
