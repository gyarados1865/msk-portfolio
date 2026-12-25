import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Portrait } from '../components/Portrait'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { profile } from '../data/public'

export function AboutPage() {
  const facts = [
    ['Education', profile.education],
    ['Semester', profile.semester],
    ['Location', profile.location],
  ].filter(([, value]) => value)
  const topics: [string, string[]][] = [
    ['Interests', profile.interests],
    ['Goals', profile.goals],
    ['Currently learning', profile.currentLearning],
  ]
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="About — Muhammad Sibtain Khan"
        description="About Muhammad Sibtain Khan."
      />
      <SectionHeading eyebrow="About" title="The person behind the work." />
      {profile.verified ? (
        <div className="about-grid">
          <div>
            {profile.bio && <p className="bio">{profile.bio}</p>}
            <div className="button-row">
              <Link className="button button-primary" to="/contact">
                Get in touch
              </Link>
              {profile.cvUrl && (
                <a
                  className="button button-quiet"
                  href={`${profile.cvUrl}?download=Muhammad-Sibtain-Khan-CV.pdf`}
                  download
                >
                  Download CV
                </a>
              )}
            </div>
          </div>
          <div>
            <Portrait />
            <div className="detail-list">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
              {topics
                .filter(([, items]) => items.length)
                .map(([label, items]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <ul>
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        <EmptyState title="More about me is coming soon">
          In the meantime, get in touch through the contact page.
        </EmptyState>
      )}
    </div>
  )
}
