interface ReflectionInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function ReflectionInput({ value, onChange }: ReflectionInputProps) {
  const remaining = 300 - value.length;

  return (
    <div className="space-y-3">
      <textarea
        value={value}
        onChange={(e) => {
          if (e.target.value.length <= 300) {
            onChange(e.target.value);
          }
        }}
        placeholder="What should tomorrow's version of you do differently?"
        rows={5}
        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-gray-100 placeholder-gray-500 outline-none focus:border-blue-500 transition-colors resize-none"
      />
      <p className={`text-right text-sm ${remaining < 50 ? 'text-amber-400' : 'text-gray-500'}`}>
        {remaining} characters remaining
      </p>
    </div>
  );
}
