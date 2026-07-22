import { useState } from 'react';
import { Wrench, Trash2, Database } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { clearLocalData } from '@/utils/devTools';
import { seedTestData } from '@/utils/seedData';
import { isDevOrPreview } from '@/lib/env';

export function DevToolsPanel() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<'clear' | 'seed' | null>(null);

  if (!isDevOrPreview()) return null;

  const handleClear = async () => {
    if (!confirm('Limpar todos os dados locais (Dexie)? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setLoading('clear');
      await clearLocalData();
      window.location.reload();
    } catch (error) {
      console.error('Failed to clear local data:', error);
      alert('Falha ao limpar dados locais. Veja o console.');
    } finally {
      setLoading(null);
    }
  };

  const handleSeed = async () => {
    try {
      setLoading('seed');
      await seedTestData();
      window.location.reload();
    } catch (error) {
      console.error('Failed to seed test data:', error);
      alert('Falha ao gerar dados de teste. Veja o console.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      {open ? (
        <Card className="p-4 w-72 border-amber-500/40 bg-gray-900/95 backdrop-blur shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-400" />
              <p className="text-sm font-semibold text-amber-300">Dev Tools</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-xs text-gray-500 hover:text-gray-300"
            >
              Fechar
            </button>
          </div>

          <p className="text-xs text-gray-500 mb-3">
            Disponível apenas em dev/preview. Console:{' '}
            <code className="text-gray-400">__energyOS_dev</code>
          </p>

          <div className="space-y-2">
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              loading={loading === 'clear'}
              onClick={handleClear}
            >
              <Trash2 className="w-4 h-4" />
              Limpar Dexie local
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              loading={loading === 'seed'}
              onClick={handleSeed}
            >
              <Database className="w-4 h-4" />
              Re-seed debriefs (30d)
            </Button>
          </div>
        </Card>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium hover:bg-amber-500/20 transition-colors"
          title="Dev tools"
        >
          <Wrench className="w-3.5 h-3.5" />
          Dev
        </button>
      )}
    </div>
  );
}
