interface DebriefSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  labels?: Record<number, string>;
}

export function DebriefSlider({ value, onChange, min = 1, max = 10, labels }: DebriefSliderProps) {
  return (
    <div className="space-y-4">
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer bg-gray-700 accent-blue-500"
      />
      <div className="flex justify-between text-sm text-gray-500">
        <span>{min}</span>
        <span className="text-3xl font-bold text-gray-100">{value}</span>
        <span>{max}</span>
      </div>
      {labels?.[value] && (
        <p className="text-center text-sm text-gray-400">{labels[value]}</p>
      )}
    </div>
  );
}
