import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MissionPrioritySelector } from './MissionPrioritySelector';
import type { Task, Priority } from '@/types/index';

const taskSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório').min(3, 'Mínimo 3 caracteres').max(100, 'Máximo 100 caracteres'),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  onSubmit: (data: { title: string; priority: Priority }) => Promise<void>;
  initialValue?: Task;
  loading?: boolean;
}

export function TaskForm({ onSubmit, initialValue, loading = false }: TaskFormProps) {
  const [priority, setPriority] = useState<Priority>(initialValue?.priority ?? 'medium');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialValue?.title || '',
    },
  });

  const handleFormSubmit = async (data: TaskFormData) => {
    await onSubmit({ ...data, priority });
    reset();
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        {...register('title')}
        placeholder="Adicionar nova missão..."
        error={errors.title?.message}
        disabled={loading}
      />
      <MissionPrioritySelector
        value={priority}
        onChange={setPriority}
        disabled={loading}
      />
      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        {initialValue ? 'Atualizar' : 'Criar Missão'}
      </Button>
    </form>
  );
}
