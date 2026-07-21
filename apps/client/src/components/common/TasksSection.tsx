import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useTodayTasks } from '@/hooks/useTodayTasks';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TaskList } from './TaskList';
import { TaskModal } from './TaskModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import type { Task } from '@/types/index';

export function TasksSection() {
  const { tasks, loading, addTask, toggleTask, removeTask, editTask } = useTodayTasks();
  const { success, error } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [operationLoading, setOperationLoading] = useState(false);

  const handleCreateTask = async (data: { title: string }) => {
    try {
      setOperationLoading(true);
      await addTask(data.title);
      success('Missão criada com sucesso! 🎯');
    } catch (err) {
      error('Erro ao criar missão');
    } finally {
      setOperationLoading(false);
    }
  };

  const handleEditTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setEditingTask(task);
      setIsModalOpen(true);
    }
  };

  const handleUpdateTask = async (data: { title: string }) => {
    if (!editingTask) return;
    try {
      setOperationLoading(true);
      await editTask(editingTask.id, data.title);
      setEditingTask(null);
      success('Missão atualizada com sucesso! ✏️');
    } catch (err) {
      error('Erro ao atualizar missão');
    } finally {
      setOperationLoading(false);
    }
  };

  const handleToggleTask = async (id: string) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      
      await toggleTask(id, !task.completed);
      if (!task.completed) {
        success('Missão concluída! 🎉');
      }
    } catch (err) {
      error('Erro ao atualizar missão');
    }
  };

  const handleDeleteClick = (id: string) => {
    setDeleteTaskId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTaskId) return;
    try {
      setOperationLoading(true);
      await removeTask(deleteTaskId);
      success('Missão deletada');
      setDeleteTaskId(null);
    } catch (err) {
      error('Erro ao deletar missão');
    } finally {
      setOperationLoading(false);
    }
  };

  const deleteTask = tasks.find(t => t.id === deleteTaskId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
    >
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Missões do Dia</h2>
          <Button
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
            variant="primary"
            size="sm"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova
          </Button>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0.6 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="h-14 bg-gray-700 rounded-lg"
              />
            ))}
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onToggle={handleToggleTask}
            onEdit={handleEditTask}
            onDelete={handleDeleteClick}
            loading={operationLoading}
            empty={true}
          />
        )}
      </Card>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        editingTask={editingTask}
        loading={operationLoading}
      />

      <DeleteConfirmModal
        isOpen={!!deleteTaskId}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTaskId(null)}
        title={deleteTask?.title || ''}
        loading={operationLoading}
      />
    </motion.div>
  );
}
