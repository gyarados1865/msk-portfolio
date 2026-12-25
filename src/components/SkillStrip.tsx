/**
 * One line of skill names that keeps moving sideways. The same skills are
 * listed as text elsewhere, so screen readers skip this one.
 */
export function SkillStrip({ names }: { names: string[] }) {
  // Short lists repeat, so that the line is wider than any screen.
  const line = Array.from(
    { length: Math.ceil(30 / names.length) },
    () => names,
  ).flat()
  return (
    <div className="skill-strip" aria-hidden="true">
      <div style={{ animationDuration: `${line.length * 2.5}s` }}>
        {/* The second copy follows the first, so the loop has no visible end. */}
        {[0, 1].map((copy) => (
          <p key={copy}>
            {line.map((name, index) => (
              <span key={index}>{name}</span>
            ))}
          </p>
        ))}
      </div>
    </div>
  )
}
