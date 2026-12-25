import type { View } from '../lib/view'

const views: [View, string, string][] = [
  ['list', 'List view', 'M4 6h16v2H4zM4 11h16v2H4zM4 16h16v2H4z'],
  ['grid', 'Grid view', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
]

export function ViewSwitch({
  view,
  onChange,
}: {
  view: View
  onChange: (view: View) => void
}) {
  return (
    <div className="view-switch" role="group" aria-label="View">
      {views.map(([value, label, path]) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={view === value}
          onClick={() => onChange(value)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d={path} fill="currentColor" />
          </svg>
        </button>
      ))}
    </div>
  )
}
