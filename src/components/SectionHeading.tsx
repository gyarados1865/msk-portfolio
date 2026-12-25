import { Words } from './Words'

export function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string
  title: string
  intro?: string
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>
        <Words text={title} />
      </h1>
      {intro && <p className="lede">{intro}</p>}
    </div>
  )
}
