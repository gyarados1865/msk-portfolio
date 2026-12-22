import { EmptyState } from '../components/EmptyState'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { skills, published } from '../data/content'

export function SkillsPage() {
  const groups = published(skills).reduce<Record<string, typeof skills>>(
    (result, skill) => {
      result[skill.category] ??= []
      result[skill.category].push(skill)
      return result
    },
    {},
  )
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Skills — Muhammad Sibtain Khan"
        description="Software development skills."
      />
      <SectionHeading
        eyebrow="Toolkit"
        title="Tools I use to build."
        intro="No percentage bars. Only skills the owner has approved for public display."
      />
      {Object.keys(groups).length ? (
        <div className="skill-grid">
          {Object.entries(groups).map(([category, items]) => (
            <section className="skill-card" key={category}>
              <p className="eyebrow">{category}</p>
              {items.map((skill) => (
                <div className="skill-row" key={skill.id}>
                  <span>{skill.name}</span>
                  {skill.level && <small>{skill.level}</small>}
                </div>
              ))}
            </section>
          ))}
        </div>
      ) : (
        <EmptyState>
          Skill categories and levels are waiting for owner verification.
        </EmptyState>
      )}
    </div>
  )
}
