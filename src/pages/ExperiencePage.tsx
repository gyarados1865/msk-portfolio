import { EmptyState } from '../components/EmptyState'
import { ExperienceEntry } from '../components/ExperienceEntry'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { experience, published } from '../data/public'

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
      />
      {items.length ? (
        <div className="timeline">
          {items.map((item) => (
            <ExperienceEntry item={item} key={item.id} />
          ))}
        </div>
      ) : (
        <EmptyState title="No experience entries published yet">
          Check back for updates to the timeline.
        </EmptyState>
      )}
    </div>
  )
}
