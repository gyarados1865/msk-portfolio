import { Link } from 'react-router-dom'
import type { Project } from '../types/content'
import { StatusBadge } from './StatusBadge'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      {project.screenshots[0] && (
        <div className="card-image">
          <img src={project.screenshots[0]} alt="" loading="lazy" />
        </div>
      )}
      <div className="card-topline">
        <span>{project.category}</span>
        <StatusBadge>{project.status}</StatusBadge>
      </div>
      <h2>{project.name}</h2>
      <p>{project.summary}</p>
      <div className="tag-list">
        {project.stack.map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>
      <Link className="arrow-link" to={`/projects/${project.slug}`}>
        View project <span aria-hidden="true">↗</span>
      </Link>
    </article>
  )
}
