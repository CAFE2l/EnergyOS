import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  title: string;
  loading?: boolean;
}

export function DeleteConfirmModal({
  isOpen,
  onConfirm,
  onCancel,
  title,
  loading = false,
}: DeleteConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Confirmar Exclusão" size="sm">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex gap-3">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
          <div>
            <p className="font-medium text-gray-100">Tem certeza?</p>
            <p className="text-sm text-gray-400 mt-1">Você está prestes a deletar "{title}"</p>
            <p className="text-xs text-gray-500 mt-2">Esta ação não pode ser desfeita.</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={onCancel}
            variant="secondary"
            className="flex-1"
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={onConfirm}
            variant="destructive"
            className="flex-1"
            loading={loading}
          >
            Deletar
          </Button>
        </div>
      </motion.div>
    </Modal>
  );
}
