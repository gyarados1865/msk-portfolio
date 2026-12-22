import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { profile, projects, published, skills } from '../data/public'
import { ProjectCard } from '../components/ProjectCard'

export function HomePage() {
  const publicProjects = published(projects).slice(0, 3)
  const publicSkills = published(skills).slice(0, 6)
  return (
    <>
      <RouteMeta
        title="Muhammad Sibtain Khan — Portfolio"
        description="Software development portfolio."
      />
      <section className="hero page-container">
        <div className="hero-copy">
          <p className="eyebrow">Portfolio</p>
          <h1>
            {profile.name}
            <span className="accent-dot">.</span>
          </h1>
          {profile.verified && profile.headline && (
            <p className="hero-placeholder">{profile.headline}</p>
          )}
          {profile.verified && profile.intro && (
            <p className="lede">{profile.intro}</p>
          )}
          <div className="button-row">
            <Link className="button button-primary" to="/projects">
              View my work <span>↗</span>
            </Link>
            <Link className="button button-quiet" to="/contact">
              Contact me
            </Link>
          </div>
          {profile.verified && (profile.location || profile.education) && (
            <div className="hero-meta">
              {profile.location && <span>{profile.location}</span>}
              {profile.education && <span>{profile.education}</span>}
            </div>
          )}
        </div>
        <div className="portrait-frame">
          <div className="portrait-glow" />
          <img
            src="/images/profile-cutout.png"
            alt="Portrait of Muhammad Sibtain Khan"
          />
        </div>
      </section>
      <section className="page-container section-block">
        <SectionHeading
          eyebrow="Selected work"
          title="Projects with a point of view."
          intro="Verified projects will be featured here as their details are confirmed."
        />
        {publicProjects.length ? (
          <div className="card-grid">
            {publicProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState>
            Project cards are ready; project details, links, and screenshots
            still need owner verification.
          </EmptyState>
        )}
      </section>
      <section className="page-container section-block split-section">
        <div>
          <p className="eyebrow">Expertise</p>
          <h2 className="display-small">
            A growing toolkit for useful software.
          </h2>
        </div>
        {publicSkills.length ? (
          <div className="skill-cloud">
            {publicSkills.map((skill) => (
              <span key={skill.id}>{skill.name}</span>
            ))}
          </div>
        ) : (
          <EmptyState>
            Skills will appear once the owner confirms the public list.
          </EmptyState>
        )}
      </section>
      <section className="cta-band page-container">
        <div>
          <p className="eyebrow">Have a project in mind?</p>
          <h2>Let’s make the next useful thing.</h2>
        </div>
        <Link className="button button-dark" to="/contact">
          Start a conversation ↗
        </Link>
      </section>
    </>
  )
}
