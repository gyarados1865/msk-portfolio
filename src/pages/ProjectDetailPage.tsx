import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { RouteMeta } from '../components/RouteMeta'
import { StatusBadge } from '../components/StatusBadge'
import { projects } from '../data/public'

export function ProjectDetailPage() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug && item.verified)
  if (!project)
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
          Back to projects ↗
        </Link>
      </div>
    )
  return (
    <div className="page-container page-top project-detail">
      <RouteMeta
        title={`${project.name} — Muhammad Sibtain Khan`}
        description={project.summary}
      />
      <p className="eyebrow">{project.category}</p>
      <div className="detail-heading">
        <div>
          <h1>{project.name}</h1>
          <p className="lede">{project.summary}</p>
        </div>
        <StatusBadge>{project.status}</StatusBadge>
      </div>
      <div className="detail-grid">
        <div>
          <h2>Overview</h2>
          <p>{project.overview}</p>
          <h2>Problem</h2>
          <p>{project.problem}</p>
          <h2>Solution</h2>
          <p>{project.solution}</p>
        </div>
        <aside>
          <h2>Stack</h2>
          <div className="tag-list">
            {project.stack.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <h2>Contribution</h2>
          <p>{project.contribution}</p>
        </aside>
      </div>
      <Link className="arrow-link" to="/projects">
        ← Back to projects
      </Link>
    </div>
  )
}
