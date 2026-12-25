export function FilterSelect({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string
  all: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  )
}
