import type { Certification, Project } from '../types/content'

export type ProjectFilters = {
  category: string
  technology: string
  status: string
}

export function filterProjects(
  projects: Project[],
  filters: ProjectFilters,
): Project[] {
  return projects.filter(
    (project) =>
      (!filters.category || project.category === filters.category) &&
      (!filters.status || project.status === filters.status) &&
      (!filters.technology || project.stack.includes(filters.technology)),
  )
}

export function groupCertifications(
  items: Certification[],
): Record<string, Certification[]> {
  return items.reduce<Record<string, Certification[]>>((groups, item) => {
    groups[item.issuer] ??= []
    groups[item.issuer].push(item)
    return groups
  }, {})
}

export function searchCertifications(
  items: Certification[],
  query: string,
): Certification[] {
  const normalized = query.trim().toLowerCase()
  return normalized
    ? items.filter((item) => item.title.toLowerCase().includes(normalized))
    : items
}

export function certificationYear(item: Certification): string {
  return /\b\d{4}\b/.exec(item.completionDate)?.[0] ?? ''
}

export function filterCertifications(
  items: Certification[],
  filters: { query: string; issuer: string; topic: string; year: string },
): Certification[] {
  return searchCertifications(items, filters.query).filter(
    (item) =>
      (!filters.issuer || item.issuer === filters.issuer) &&
      (!filters.topic || item.skills.includes(filters.topic)) &&
      (!filters.year || certificationYear(item) === filters.year),
  )
}

/** The longest accepted answers in the contact form. */
export const contactLimits = {
  name: 100,
  email: 254,
  organization: 150,
  subject: 150,
  message: 5000,
}

export function validateContact(values: {
  name: string
  email: string
  organization?: string
  subject: string
  message: string
}): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!values.name.trim()) errors.name = 'Name is required.'
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim()))
    errors.email = 'Enter a valid email address.'
  if (!values.subject.trim()) errors.subject = 'Subject is required.'
  if (values.message.trim().length < 10)
    errors.message = 'Message must be at least 10 characters.'
  for (const [field, limit] of Object.entries(contactLimits))
    if ((values[field as keyof typeof contactLimits] ?? '').length > limit)
      errors[field] = `Use at most ${limit} characters.`
  return errors
}
