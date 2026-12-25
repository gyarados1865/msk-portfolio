import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { ImagePreview } from '../components/ImagePreview'
import { Words } from '../components/Words'
import { RouteMeta } from '../components/RouteMeta'
import { StatusBadge } from '../components/StatusBadge'
import { projects } from '../data/public'
import { formatPeriod } from '../lib/dates'
import type { Project } from '../types/content'

export function ProjectDetailPage() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug && item.verified)
  if (project) return <ProjectDetail project={project} />
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Project unavailable — Muhammad Sibtain Khan"
        noindex
        description="This project is not publicly available."
      />
      <EmptyState title="Project unavailable">
        This project is not published or could not be found.
      </EmptyState>
      <Link className="arrow-link" to="/projects">
        ← Back to projects
      </Link>
    </div>
  )
}

export function ProjectDetail({ project }: { project: Project }) {
  const sections = [
    ['Overview', project.overview],
    ['Problem', project.problem],
    ['Solution', project.solution],
    ['My contribution', project.contribution],
  ].filter(([, text]) => text)
  return (
    <div className="page-container page-top project-detail">
      <RouteMeta
        title={`${project.name} — Muhammad Sibtain Khan`}
        description={project.summary}
      />
      <p className="eyebrow">
        {project.category}
        {project.startDate &&
          ` · ${formatPeriod(project.startDate, project.endDate)}`}
      </p>
      <div className="detail-heading">
        <div>
          <h1>
            <Words text={project.name} />
          </h1>
          <p className="lede">{project.summary}</p>
        </div>
        <StatusBadge>{project.status}</StatusBadge>
      </div>
      {(project.liveUrl || project.githubUrl) && (
        <div className="button-row">
          {project.liveUrl && (
            <a
              className="button button-primary"
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open live site
            </a>
          )}
          {project.githubUrl && (
            <a
              className="button button-quiet"
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub
            </a>
          )}
        </div>
      )}
      <div className="detail-grid">
        <div>
          {sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
        <aside>
          {project.stack.length > 0 && (
            <>
              <h2>Technologies</h2>
              <div className="tag-list">
                {project.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </>
          )}
          {(project.contributors?.length || project.associatedWith) && (
            <div className="detail-list">
              {project.associatedWith && (
                <div>
                  <span>Associated with</span>
                  <strong>{project.associatedWith}</strong>
                </div>
              )}
              {project.contributors && project.contributors.length > 0 && (
                <div>
                  <span>Contributors</span>
                  <strong>{project.contributors.join(', ')}</strong>
                </div>
              )}
            </div>
          )}
          {project.features.length > 0 && (
            <>
              <h2>Features</h2>
              <ul>
                {project.features.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
      {project.screenshots.length > 0 && (
        <section>
          <h2>Screenshots</h2>
          <div className="screenshot-grid">
            {project.screenshots.map((src, index) => (
              <ImagePreview
                key={src}
                src={src}
                alt={`${project.name} screenshot ${index + 1}`}
              />
            ))}
          </div>
        </section>
      )}
      <Link className="arrow-link" to="/projects">
        ← Back to projects
      </Link>
    </div>
  )
}
