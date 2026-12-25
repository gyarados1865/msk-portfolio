import { EmptyState } from '../components/EmptyState'
import { ImagePreview } from '../components/ImagePreview'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { experience, published } from '../data/public'
import { formatPeriod } from '../lib/dates'
import type { Experience } from '../types/content'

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

function Points({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  )
}

export function ExperienceEntry({
  item,
  summary = false,
}: {
  item: Experience
  summary?: boolean
}) {
  const place = [item.location, item.type].filter(Boolean).join(' · ')
  return (
    <article>
      {item.logo && (
        <img
          className="entry-logo"
          src={item.logo}
          alt={`${item.organization} logo`}
          loading="lazy"
        />
      )}
      <p className="eyebrow">{formatPeriod(item.startDate, item.endDate)}</p>
      <h2>
        {item.role} · {item.organization}
      </h2>
      {place && <p>{place}</p>}
      {!summary && (
        <>
          <Points title="Responsibilities" items={item.responsibilities} />
          <Points title="Achievements" items={item.achievements} />
          {item.technologies.length > 0 && (
            <div className="tag-list">
              {item.technologies.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          )}
          {item.photos && item.photos.length > 0 && (
            <div className="screenshot-grid">
              {item.photos.map((src, index) => (
                <ImagePreview
                  key={src}
                  src={src}
                  alt={`${item.organization} picture ${index + 1}`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </article>
  )
}
