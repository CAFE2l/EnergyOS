interface SleepInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function SleepInput({ value, onChange }: SleepInputProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-4">
        <input
          type="number"
          min={0}
          max={24}
          step={0.1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-32 text-center text-4xl font-bold bg-transparent border-b-2 border-gray-600 text-gray-100 outline-none focus:border-blue-500 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-xl text-gray-400">hours</span>
      </div>
      <div className="flex justify-center gap-2">
        {[6, 7, 7.5, 8, 8.5, 9].map((h) => (
          <button
            key={h}
            onClick={() => onChange(h)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${
              value === h
                ? 'bg-blue-600/20 border border-blue-500 text-blue-300'
                : 'bg-gray-800/50 border border-gray-700 text-gray-400 hover:border-gray-600'
            }`}
          >
            {h}h
          </button>
        ))}
      </div>
    </div>
  );
}
