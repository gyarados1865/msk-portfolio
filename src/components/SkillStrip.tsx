/**
 * Two rows of skill names that slide as the page scrolls. The same skills are
 * listed as text elsewhere, so screen readers skip this one.
 */
export function SkillStrip({ names }: { names: string[] }) {
  const half = Math.ceil(names.length / 2)
  return (
    <div className="skill-strip" aria-hidden="true">
      {[names.slice(0, half), names.slice(half)].map((row, index) => (
        <div key={index}>
          {/* Repeated so that the row is wider than any screen. */}
          {[0, 1, 2, 3].flatMap((copy) =>
            row.map((name) => <span key={copy + name}>{name}</span>),
          )}
        </div>
      ))}
    </div>
  )
}
