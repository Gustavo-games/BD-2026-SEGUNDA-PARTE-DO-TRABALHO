export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}
export function Select({ value, onChange, options }: SelectProps) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}
