import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { profile } from '../data/content'

export function AboutPage() {
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="About — Muhammad Sibtain Khan"
        description="About Muhammad Sibtain Khan."
      />
      <SectionHeading
        eyebrow="About"
        title="The person behind the work."
        intro="A concise, owner-verified profile will live here."
      />
      {profile.verified ? (
        <div className="about-grid">
          <div>
            <p>{profile.bio}</p>
            <Link className="button button-primary" to="/contact">
              Get in touch
            </Link>
          </div>
          <div className="detail-list">
            <div>
              <span>Education</span>
              <strong>{profile.education}</strong>
            </div>
            <div>
              <span>Location</span>
              <strong>{profile.location}</strong>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState>
          Bio, education details, interests, goals, current learning, and the
          public CV are waiting for owner verification.
        </EmptyState>
      )}
    </div>
  )
}
