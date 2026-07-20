import type { ObstacleType } from '@/types/index';
import { OBSTACLE_LABELS } from '@/lib/correlations';

interface ObstaclePickerProps {
  value: ObstacleType;
  description: string;
  onChange: (value: ObstacleType) => void;
  onDescriptionChange: (value: string) => void;
}

const obstacles: ObstacleType[] = [
  'poor_sleep',
  'phone',
  'social_media',
  'family',
  'school',
  'work',
  'low_motivation',
  'poor_planning',
  'health',
  'other',
];

export function ObstaclePicker({
  value,
  description,
  onChange,
  onDescriptionChange,
}: ObstaclePickerProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {obstacles.map((obstacle) => (
          <button
            key={obstacle}
            onClick={() => onChange(obstacle)}
            className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
              value === obstacle
                ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600 hover:bg-gray-800'
            }`}
          >
            {OBSTACLE_LABELS[obstacle]}
          </button>
        ))}
      </div>
      {value === 'other' && (
        <textarea
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Describe the obstacle..."
          rows={3}
          maxLength={200}
          className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-100 placeholder-gray-500 outline-none focus:border-blue-500 transition-colors resize-none"
        />
      )}
    </div>
  );
}
