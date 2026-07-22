import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useTodayTasks } from '@/hooks/useTodayTasks';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenshotVerifier } from '@/components/leaderboard';
import { SortableMissionList } from './SortableMissionList';
import { TaskModal } from './TaskModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { MissionOrderingToolbar } from './MissionOrderingToolbar';
import type { Task, Priority } from '@/types/index';

export function TasksSection() {
  const {
    tasks,
    loading,
    sortMode,
    addTask,
    toggleTask,
    removeTask,
    editTask,
    handleReorder,
    sortByPriority,
    sortByCreation,
  } = useTodayTasks();
  const { success, error } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [operationLoading, setOperationLoading] = useState(false);
  const [verifyTaskId, setVerifyTaskId] = useState<string | null>(null);

  const handleCreateTask = async (data: { title: string; priority: Priority }) => {
    try {
      setOperationLoading(true);
      await addTask(data.title, data.priority);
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

  const handleUpdateTask = async (data: { title: string; priority: Priority }) => {
    if (!editingTask) return;
    try {
      setOperationLoading(true);
      await editTask(editingTask.id, data);
      setEditingTask(null);
      success('Missão atualizada com sucesso! ✏️');
    } catch (err) {
      error('Erro ao atualizar missão');
    } finally {
      setOperationLoading(false);
    }
  };

  const handleToggleTask = useCallback(async (id: string, screenshotHash?: string) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      await toggleTask(id, !task.completed, { screenshotHash });
      setVerifyTaskId(null);
      if (!task.completed) {
        success('Missão concluída! 🎉');
      }
    } catch (err) {
      error('Erro ao atualizar missão');
    }
  }, [tasks, toggleTask, success, error]);

  const handleToggleClick = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (task.completed) {
      handleToggleTask(id);
      return;
    }

    setVerifyTaskId(id);
  }, [tasks, handleToggleTask]);

  const handleVerified = useCallback((hash: string) => {
    if (!verifyTaskId) return;
    handleToggleTask(verifyTaskId, hash);
  }, [verifyTaskId, handleToggleTask]);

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
        <div className="flex items-center justify-between mb-4">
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

        {tasks.length > 0 && (
          <div className="mb-4">
            <MissionOrderingToolbar
              sortMode={sortMode}
              onSortPriority={sortByPriority}
              onSortCreation={sortByCreation}
              onResetManual={sortByPriority}
            />
          </div>
        )}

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
        ) : tasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-400 mb-2">Nenhuma missão ainda</p>
            <p className="text-gray-500 text-sm">Crie sua primeira missão para começar o dia</p>
          </motion.div>
        ) : (
          <>
          <SortableMissionList
            tasks={tasks}
            onToggle={handleToggleClick}
            onEdit={handleEditTask}
            onDelete={handleDeleteClick}
            onReorder={handleReorder}
            loading={operationLoading}
          />

          <AnimatePresence>
            {verifyTaskId && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 space-y-2">
                  <ScreenshotVerifier
                    taskId={verifyTaskId}
                    compact
                    xpClaimed={5}
                    onVerified={handleVerified}
                    onCancel={() => setVerifyTaskId(null)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </>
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
