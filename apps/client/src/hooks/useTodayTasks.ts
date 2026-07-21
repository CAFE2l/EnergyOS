import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService, type Task } from '@/services/taskService';

export function useTodayTasks() {
  const queryClient = useQueryClient();

  const {
    data: tasks = [],
    isLoading: loading,
  } = useQuery<Task[]>({
    queryKey: ['tasks', 'today'],
    queryFn: taskService.getTodayTasks,
  });

  const createMutation = useMutation({
    mutationFn: (title: string) => taskService.createTask(title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: { title?: string; completed?: boolean } }) =>
      taskService.updateTask(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const addTask = async (title: string) => {
    return createMutation.mutateAsync(title);
  };

  const toggleTask = async (id: string, completed: boolean) => {
    return updateMutation.mutateAsync({ id, updates: { completed } });
  };

  const editTask = async (id: string, title: string) => {
    return updateMutation.mutateAsync({ id, updates: { title } });
  };

  const removeTask = async (id: string) => {
    return deleteMutation.mutateAsync(id);
  };

  return {
    tasks,
    loading,
    addTask,
    toggleTask,
    editTask,
    removeTask,
    refresh: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  };
}
