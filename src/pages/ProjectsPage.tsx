import { useMemo, useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { ProjectCard } from '../components/ProjectCard'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { projects, published } from '../data/content'
import { filterProjects } from '../lib/content'

export function ProjectsPage() {
  const [category, setCategory] = useState('')
  const [technology, setTechnology] = useState('')
  const [status, setStatus] = useState('')
  const publicProjects = published(projects)
  const technologies = [
    ...new Set(publicProjects.flatMap((project) => project.stack)),
  ].sort()
  const filtered = useMemo(
    () => filterProjects(publicProjects, { category, technology, status }),
    [category, publicProjects, status, technology],
  )
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Projects — Muhammad Sibtain Khan"
        description="Selected software projects."
      />
      <SectionHeading
        eyebrow="Work"
        title="Projects, when they are ready to be shared."
        intro="Filter the verified project archive by category, technology, or status."
      />
      <div className="filter-bar" aria-label="Project filters">
        <label>
          Category
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {['Academic', 'Personal', 'Industrial Training', 'Final Year'].map(
              (item) => (
                <option key={item}>{item}</option>
              ),
            )}
          </select>
        </label>
        <label>
          Technology
          <select
            value={technology}
            onChange={(event) => setTechnology(event.target.value)}
          >
            <option value="">All technologies</option>
            {technologies.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {['In progress', 'Completed', 'Archived'].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      {filtered.length ? (
        <div className="card-grid">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            publicProjects.length
              ? 'No projects match those filters'
              : 'Projects are being verified'
          }
        >
          {publicProjects.length
            ? 'Try another combination of filters.'
            : 'The project archive will appear when names, roles, features, links, and statuses are confirmed.'}
        </EmptyState>
      )}
    </div>
  )
}
