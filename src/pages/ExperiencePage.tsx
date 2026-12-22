import { EmptyState } from '../components/EmptyState'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { experience, published } from '../data/content'

export function ExperiencePage() {
  const items = published(experience)
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Experience — Muhammad Sibtain Khan"
        description="Experience and training."
      />
      <SectionHeading
        eyebrow="Experience"
        title="Where the work has happened."
        intro="A verified timeline will be added here."
      />
      {items.length ? (
        <div className="timeline">
          {items.map((item) => (
            <article key={item.id}>
              <p className="eyebrow">
                {item.startDate} — {item.endDate || 'Present'}
              </p>
              <h2>
                {item.role} · {item.organization}
              </h2>
              <p>
                {item.location} · {item.type}
              </p>
              <ul>
                {item.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState>
          DecodeLabs role, dates, location, responsibilities, achievements, and
          technologies still need verification.
        </EmptyState>
      )}
    </div>
  )
}
