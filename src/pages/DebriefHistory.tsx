import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Zap, Brain, Gauge } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { useDebrief } from '@/hooks/useDebrief';
import { OBSTACLE_LABELS } from '@/lib/correlations';
import type { DailyDebrief } from '@/types/index';

const STATUS_LABELS = {
  yes: 'Completed',
  partial: 'Partially',
  no: 'Not Completed',
};

const STATUS_COLORS = {
  yes: 'text-emerald-400',
  partial: 'text-amber-400',
  no: 'text-red-400',
};

function DebriefDetailModal({
  debrief,
  onClose,
}: {
  debrief: DailyDebrief;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={true} onClose={onClose} title="Debrief Details" size="lg">
      <div className="space-y-6">
        <div className="text-center text-sm text-gray-500">
          {new Date(debrief.date + 'T00:00:00').toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-700/30 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400 mb-1">Rating</p>
            <p className="text-2xl font-bold text-blue-400">{debrief.rating}/10</p>
          </div>
          <div className="bg-gray-700/30 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400 mb-1">Mission</p>
            <p className={`text-lg font-bold ${STATUS_COLORS[debrief.missionStatus]}`}>
              {STATUS_LABELS[debrief.missionStatus]}
            </p>
          </div>
          <div className="bg-gray-700/30 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400 mb-1">Sleep</p>
            <p className="text-2xl font-bold text-amber-400">{debrief.sleepHours}h</p>
          </div>
          <div className="bg-gray-700/30 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400 mb-1">Energy</p>
            <p className="text-2xl font-bold text-emerald-400">{debrief.energy}/10</p>
          </div>
          <div className="bg-gray-700/30 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400 mb-1">Focus</p>
            <p className="text-2xl font-bold text-purple-400">{debrief.focus}/10</p>
          </div>
          <div className="bg-gray-700/30 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400 mb-1">Stress</p>
            <p className="text-2xl font-bold text-red-400">{debrief.stress}/10</p>
          </div>
        </div>

        <div className="bg-gray-700/30 rounded-xl p-4">
          <p className="text-sm text-gray-400 mb-2">Obstacle</p>
          <p className="text-gray-200 font-medium">{OBSTACLE_LABELS[debrief.obstacle]}</p>
          {debrief.obstacleDescription && (
            <p className="text-sm text-gray-400 mt-2">{debrief.obstacleDescription}</p>
          )}
        </div>

        {debrief.reflection && (
          <div className="bg-gray-700/30 rounded-xl p-4">
            <p className="text-sm text-gray-400 mb-2">Reflection</p>
            <p className="text-gray-200 italic">"{debrief.reflection}"</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function DebriefHistory() {
  const { allDebriefs } = useDebrief();
  const [selectedDebrief, setSelectedDebrief] = useState<DailyDebrief | null>(null);

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Debrief History</h1>
          <p className="text-gray-500 mt-1">{allDebriefs.length} debriefs recorded</p>
        </div>

        {allDebriefs.length === 0 ? (
          <Card>
            <p className="text-gray-500 text-center py-12">
              No debriefs yet. Complete your first debrief to see your history.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {allDebriefs.map((debrief, i) => (
              <motion.div
                key={debrief.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card
                  className="cursor-pointer hover:border-gray-600 group"
                  onClick={() => setSelectedDebrief(debrief)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="text-sm text-gray-500 w-24">
                        {new Date(debrief.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                          <span className="text-gray-400">Rating</span>
                          <span className="font-medium text-gray-200">{debrief.rating}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${debrief.missionStatus === 'yes' ? 'bg-emerald-400' : debrief.missionStatus === 'partial' ? 'bg-amber-400' : 'bg-red-400'}`} />
                          <span className="text-gray-400">Mission</span>
                          <span className="font-medium text-gray-200">{STATUS_LABELS[debrief.missionStatus]}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Zap className="w-3 h-3 text-emerald-400" />
                          <span className="text-gray-400">Energy</span>
                          <span className="font-medium text-gray-200">{debrief.energy}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Brain className="w-3 h-3 text-purple-400" />
                          <span className="text-gray-400">Focus</span>
                          <span className="font-medium text-gray-200">{debrief.focus}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Gauge className="w-3 h-3 text-red-400" />
                          <span className="text-gray-400">Stress</span>
                          <span className="font-medium text-gray-200">{debrief.stress}</span>
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {selectedDebrief && (
        <DebriefDetailModal
          debrief={selectedDebrief}
          onClose={() => setSelectedDebrief(null)}
        />
      )}
    </MainLayout>
  );
}
