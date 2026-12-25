import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { ImagePreview } from '../components/ImagePreview'
import { Words } from '../components/Words'
import { RouteMeta } from '../components/RouteMeta'
import { experience } from '../data/public'
import { formatPeriod } from '../lib/dates'
import type { Experience } from '../types/content'

export function ExperienceDetailPage() {
  const { slug } = useParams()
  const item = experience.find((entry) => entry.slug === slug && entry.verified)
  if (item) return <ExperienceDetail item={item} />
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Experience unavailable — Muhammad Sibtain Khan"
        noindex
        description="This entry is not publicly available."
      />
      <EmptyState title="Experience unavailable">
        This entry is not published or could not be found.
      </EmptyState>
      <Link className="arrow-link" to="/experience">
        ← Back to experience
      </Link>
    </div>
  )
}

export function ExperienceDetail({ item }: { item: Experience }) {
  const facts = [
    ['Dates', formatPeriod(item.startDate, item.endDate)],
    ['Employment type', item.type],
    ['Location', item.location],
    ['Location type', item.locationType],
  ].filter(([, value]) => value)
  const points: [string, string[]][] = [
    ['Responsibilities', item.responsibilities],
    ['Achievements', item.achievements],
  ]
  const photos = item.photos ?? []
  return (
    <div className="page-container page-top project-detail">
      <RouteMeta
        title={`${item.role} at ${item.organization} — Muhammad Sibtain Khan`}
        description={`${item.role} at ${item.organization}.`}
      />
      {item.logo && (
        <img
          className="entry-logo"
          src={item.logo}
          alt={`${item.organization} logo`}
        />
      )}
      <p className="eyebrow">{item.organization}</p>
      <h1>
        <Words text={item.role} />
      </h1>
      <div className="detail-grid">
        <div>
          {photos.length > 0 && (
            <section>
              <h2>Pictures</h2>
              <div className="screenshot-grid">
                {photos.map((src, index) => (
                  <ImagePreview
                    key={src}
                    src={src}
                    alt={`${item.organization} picture ${index + 1}`}
                  />
                ))}
              </div>
            </section>
          )}
          {item.highlights && (
            <section>
              <h2>Highlights</h2>
              <p>{item.highlights}</p>
            </section>
          )}
          {points
            .filter(([, items]) => items.length)
            .map(([title, items]) => (
              <section key={title}>
                <h2>{title}</h2>
                <ul>
                  {items.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
        <aside>
          <div className="detail-list">
            {facts.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          {item.technologies.length > 0 && (
            <>
              <h2>Skills</h2>
              <div className="tag-list">
                {item.technologies.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>
      <Link className="arrow-link" to="/experience">
        ← Back to experience
      </Link>
    </div>
  )
}
