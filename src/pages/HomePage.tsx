import { Link } from 'react-router-dom'
import { CertificationCard } from '../components/CertificationCard'
import { ExperienceEntry } from '../components/ExperienceEntry'
import { Portrait } from '../components/Portrait'
import { RouteMeta } from '../components/RouteMeta'
import { SocialLinks } from '../components/SocialLinks'
import { SkillStrip } from '../components/SkillStrip'
import { Words } from '../components/Words'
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
import { homeProjects, homeSkills } from '../lib/pins'

export function HomePage() {
  const publicProjects = homeProjects(published(projects))
  const allSkills = published(skills)
  const publicSkills = homeSkills(allSkills)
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
            <Words text={profile.name} />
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
              View my work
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
        <Portrait priority />
      </section>
      {allSkills.length >= 8 && (
        <SkillStrip names={[...new Set(allSkills.map(({ name }) => name))]} />
      )}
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
              See the full timeline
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
          <h2 className="eyebrow">Recent certifications</h2>
          {recentCertifications.map((cert) => (
            <CertificationCard cert={cert} key={cert.id} />
          ))}
          <Link className="arrow-link" to="/certifications">
            All certifications
          </Link>
        </section>
      )}
      <section className="cta-band page-container">
        <div>
          <p className="eyebrow">Have a project in mind?</p>
          <h2>Let’s make the next useful thing.</h2>
        </div>
        <Link className="button button-dark" to="/contact">
          Start a conversation
        </Link>
      </section>
    </>
  )
}
