import { Modal } from '@/components/ui/Modal';
import { TaskForm } from './TaskForm';
import type { Task, Priority } from '@/types/index';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; priority: Priority }) => Promise<void>;
  editingTask?: Task | null;
  loading?: boolean;
}

export function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  editingTask,
  loading = false,
}: TaskModalProps) {
  const handleSubmit = async (data: { title: string; priority: Priority }) => {
    await onSubmit(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTask ? 'Editar Missão' : 'Nova Missão'}
      size="md"
    >
      <TaskForm
        onSubmit={handleSubmit}
        initialValue={editingTask || undefined}
        loading={loading}
      />
    </Modal>
  );
}
