import { useCallback, useEffect, useState } from 'react';
import type { Task } from '@/types/index';
import {
  getTodayTasks,
  completeTask,
  uncompleteTask,
  createTask,
  deleteTask,
  updateTask,
} from '@/database/index';

export function useTodayTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getTodayTasks();
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const addTask = useCallback(
    async (title: string) => {
      try {
        const newTask = await createTask(title);
        setTasks(prev => [...prev, newTask]);
        return newTask;
      } catch (error) {
        console.error('Error creating task:', error);
        return null;
      }
    },
    []
  );

  const toggleTask = useCallback(
    async (id: string, completed: boolean) => {
      try {
        if (completed) {
          await completeTask(id);
        } else {
          await uncompleteTask(id);
        }
        await loadTasks();
      } catch (error) {
        console.error('Error toggling task:', error);
      }
    },
    [loadTasks]
  );

  const removeTask = useCallback(
    async (id: string) => {
      try {
        await deleteTask(id);
        await loadTasks();
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    },
    [loadTasks]
  );

  const editTask = useCallback(
    async (id: string, title: string) => {
      try {
        await updateTask(id, { title });
        await loadTasks();
      } catch (error) {
        console.error('Error updating task:', error);
      }
    },
    [loadTasks]
  );

  return {
    tasks,
    loading,
    addTask,
    toggleTask,
    removeTask,
    editTask,
    refresh: loadTasks,
  };
}
