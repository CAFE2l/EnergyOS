import type { ObstacleType } from '@/types/index';

const OBSTACLE_LABELS: Record<ObstacleType, string> = {
  poor_sleep: '😴 Poor Sleep',
  phone: '📱 Phone',
  social_media: '💬 Social Media',
  family: '👨‍👩‍👧 Family',
  school: '📚 School',
  work: '💼 Work',
  low_motivation: '😔 Low Motivation',
  poor_planning: '📋 Poor Planning',
  health: '🏥 Health',
  other: '❓ Other',
};

interface ObstaclePickerProps {
  value: string;
  onChange: (value: string) => void;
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

export function ObstaclePicker({ value, onChange }: ObstaclePickerProps) {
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
    </div>
  );
}
