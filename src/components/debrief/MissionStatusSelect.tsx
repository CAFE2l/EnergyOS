import type { MissionStatus } from '@/types/index';

interface MissionStatusSelectProps {
  value: MissionStatus;
  onChange: (value: MissionStatus) => void;
}

const options: { value: MissionStatus; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'partial', label: 'Partially' },
  { value: 'no', label: 'No' },
];

export function MissionStatusSelect({ value, onChange }: MissionStatusSelectProps) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`px-6 py-4 rounded-xl border text-left text-lg font-medium transition-all duration-200 ${
            value === option.value
              ? 'bg-blue-600/20 border-blue-500 text-blue-300'
              : 'bg-gray-800/50 border-gray-700 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
