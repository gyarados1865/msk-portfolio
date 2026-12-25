import { Link } from 'react-router-dom'
import { CertificationCard } from '../components/CertificationCard'
import { ExperienceEntry } from '../components/ExperienceEntry'
import { RouteMeta } from '../components/RouteMeta'
import { SocialLinks } from '../components/SocialLinks'
import { ProjectCard } from '../components/ProjectCard'
import {
  certifications,
  experience,
  profile,
  projects,
  published,
  skills,
} from '../data/public'
import { followPointer, resetPointer } from '../lib/motion'

export function HomePage() {
  const publicProjects = published(projects).slice(0, 3)
  const publicSkills = published(skills).slice(0, 6)
  const recentExperience = published(experience).slice(0, 2)
  const recentCertifications = published(certifications)
    .sort((a, b) => b.completionDate.localeCompare(a.completionDate))
    .slice(0, 3)
  return (
    <>
      <RouteMeta
        title="Muhammad Sibtain Khan — Portfolio"
        description="Software development portfolio."
      />
      <section
        className="hero page-container"
        onPointerMove={followPointer}
        onPointerLeave={resetPointer}
      >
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
          <SocialLinks />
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
            {...(profile.photo
              ? { src: profile.photo }
              : {
                  src: '/images/profile-cutout-640.webp',
                  srcSet:
                    '/images/profile-cutout-400.webp 400w, /images/profile-cutout-640.webp 640w, /images/profile-cutout-900.webp 900w',
                  sizes: '(max-width: 800px) 350px, 480px',
                  width: 1183,
                  height: 1330,
                })}
            fetchPriority="high"
            alt="Portrait of Muhammad Sibtain Khan"
          />
        </div>
      </section>
      {publicProjects.length > 0 && (
        <section className="page-container section-block">
          <p className="eyebrow">Selected work</p>
          <h2 className="display-small">Projects.</h2>
          <div className="card-grid">
            {publicProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      )}
      {publicSkills.length > 0 && (
        <section className="page-container section-block split-section">
          <div>
            <p className="eyebrow">Expertise</p>
            <h2 className="display-small">
              A growing toolkit for useful software.
            </h2>
          </div>
          <div className="skill-cloud">
            {publicSkills.map((skill) => (
              <span key={skill.id}>{skill.name}</span>
            ))}
          </div>
        </section>
      )}
      {recentExperience.length > 0 && (
        <section className="page-container section-block split-section">
          <div>
            <p className="eyebrow">Experience</p>
            <Link className="arrow-link" to="/experience">
              See the full timeline <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="timeline">
            {recentExperience.map((item) => (
              <ExperienceEntry item={item} key={item.id} summary />
            ))}
          </div>
        </section>
      )}
      {recentCertifications.length > 0 && (
        <section className="page-container section-block">
          <p className="eyebrow">Recent certifications</p>
          <h2 className="display-small">Credentials.</h2>
          {recentCertifications.map((cert) => (
            <CertificationCard cert={cert} key={cert.id} />
          ))}
          <Link className="arrow-link" to="/certifications">
            All certifications <span aria-hidden="true">↗</span>
          </Link>
        </section>
      )}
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
