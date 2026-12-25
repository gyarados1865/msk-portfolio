import { Link } from 'react-router-dom'
import { formatPeriod } from '../lib/dates'
import type { Experience } from '../types/content'

/** The whole entry is clickable and opens its own page. */
export function ExperienceEntry({
  item,
  summary = false,
}: {
  item: Experience
  summary?: boolean
}) {
  const place = [item.type, item.location, item.locationType]
    .filter(Boolean)
    .join(' · ')
  const picture = !summary && item.photos?.[0]
  return (
    <article className="entry">
      {item.logo && (
        <img className="entry-logo" src={item.logo} alt="" loading="lazy" />
      )}
      <div className="entry-body">
        <p className="eyebrow">{formatPeriod(item.startDate, item.endDate)}</p>
        <h2>
          <Link to={`/experience/${item.slug}`}>
            {item.role} · {item.organization}
          </Link>
        </h2>
        {place && <p>{place}</p>}
        {!summary && item.technologies.length > 0 && (
          <div className="tag-list">
            {item.technologies.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        )}
        <span className="arrow-link" aria-hidden="true">
          View details <span>↗</span>
        </span>
      </div>
      {picture && (
        <img className="entry-picture" src={picture} alt="" loading="lazy" />
      )}
    </article>
  )
}
