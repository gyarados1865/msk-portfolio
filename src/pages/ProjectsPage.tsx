import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { FilterSelect } from '../components/FilterSelect'
import { ProjectCard } from '../components/ProjectCard'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { ViewSwitch } from '../components/ViewSwitch'
import { projects, published } from '../data/public'
import { filterProjects } from '../lib/content'
import { useView } from '../lib/view'
import { projectCategories, projectStatuses } from '../lib/rows'

const all = published(projects)
const technologies = [...new Set(all.flatMap((item) => item.stack))].sort()

export function ProjectsPage() {
  const [category, setCategory] = useState('')
  const [technology, setTechnology] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useView('projects', 'grid')
  const filtered = filterProjects(all, { category, technology, status })
  return (
    <div className="page-container page-top">
      <RouteMeta
        title="Projects — Muhammad Sibtain Khan"
        description="Selected software projects."
      />
      <SectionHeading eyebrow="Work" title="Projects." />
      {all.length > 0 && (
        <div className="filter-bar" role="group" aria-label="Project filters">
          <FilterSelect
            label="Category"
            all="All categories"
            options={projectCategories}
            value={category}
            onChange={setCategory}
          />
          <FilterSelect
            label="Technology"
            all="All technologies"
            options={technologies}
            value={technology}
            onChange={setTechnology}
          />
          <FilterSelect
            label="Status"
            all="All statuses"
            options={projectStatuses}
            value={status}
            onChange={setStatus}
          />
          <ViewSwitch view={view} onChange={setView} />
        </div>
      )}
      {filtered.length ? (
        <div className={view === 'grid' ? 'card-grid' : 'card-rows'}>
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : all.length ? (
        <EmptyState title="No projects match those filters">
          Try another combination of filters.
        </EmptyState>
      ) : (
        <EmptyState title="Projects are coming soon">
          They will be listed here once they are ready to share.
        </EmptyState>
      )}
    </div>
  )
}
