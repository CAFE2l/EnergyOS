import { useCallback, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Task, Priority } from '@/types/index';
import {
  db,
  completeTask,
  uncompleteTask,
  createTask,
  deleteTask,
  updateTask,
  reorderTasks,
  sortTasksByPriority,
  sortTasksByCreation,
  getTasksByPriorityStats,
} from '@/database/index';
import { getLocalDateString } from '@/lib/dates';

export type SortMode = 'priority' | 'creation' | 'manual';

export function useTodayTasks() {
  const today = getLocalDateString();
  const [sortMode, setSortMode] = useState<SortMode>('manual');

  const tasks = useLiveQuery(
    async (): Promise<Task[]> => {
      const items = await db.tasks.where('date').equals(today).toArray();
      return items.sort((a: Task, b: Task) => (a.position ?? 0) - (b.position ?? 0));
    },
    [today]
  );

  const loading = tasks === undefined;
  const taskList = tasks ?? [];

  const addTask = useCallback(
    async (title: string, priority: Priority = 'medium') => {
      try {
        return await createTask(title, priority);
      } catch (error) {
        console.error('Error creating task:', error);
        return null;
      }
    },
    []
  );

  const toggleTask = useCallback(
    async (id: string, completed: boolean, options?: { screenshotHash?: string }) => {
      try {
        if (completed) {
          await completeTask(id, { screenshotHash: options?.screenshotHash });
        } else {
          await uncompleteTask(id);
        }
      } catch (error) {
        console.error('Error toggling task:', error);
      }
    },
    []
  );

  const removeTask = useCallback(async (id: string) => {
    try {
      await deleteTask(id);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  }, []);

  const editTask = useCallback(
    async (id: string, updates: { title?: string; priority?: Priority }) => {
      try {
        await updateTask(id, updates);
      } catch (error) {
        console.error('Error updating task:', error);
      }
    },
    []
  );

  const handleReorder = useCallback(
    async (orderedIds: string[]) => {
      try {
        setSortMode('manual');
        await reorderTasks(orderedIds);
      } catch (error) {
        console.error('Error reordering tasks:', error);
      }
    },
    []
  );

  const sortByPriority = useCallback(async () => {
    try {
      await sortTasksByPriority(today);
      setSortMode('priority');
    } catch (error) {
      console.error('Error sorting by priority:', error);
    }
  }, [today]);

  const sortByCreation = useCallback(async () => {
    try {
      await sortTasksByCreation(today);
      setSortMode('creation');
    } catch (error) {
      console.error('Error sorting by creation:', error);
    }
  }, [today]);

  const getPriorityStats = useCallback(async () => {
    try {
      return await getTasksByPriorityStats(today);
    } catch (error) {
      console.error('Error getting priority stats:', error);
      return [];
    }
  }, [today]);

  return {
    tasks: taskList,
    loading,
    sortMode,
    addTask,
    toggleTask,
    removeTask,
    editTask,
    handleReorder,
    sortByPriority,
    sortByCreation,
    getPriorityStats,
  };
}
