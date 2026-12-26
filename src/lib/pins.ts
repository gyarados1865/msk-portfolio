import type { Project, Skill } from '../types/content'
import type { Row } from './rows'
import type { Answer } from './skills'

export const maxProjects = 3
export const maxSkills = 6

/** Pinned projects first, then the newest. Expects the newest first. */
export function homeProjects(projects: Project[]) {
  return [
    ...projects.filter((project) => project.pinned),
    ...projects.filter((project) => !project.pinned),
  ].slice(0, maxProjects)
}

/** Pinned skills first, then the newest. A name is shown only once. */
export function homeSkills(skills: Skill[]) {
  const last = skills.length
  return [...skills]
    .sort((a, b) => (a.homeOrder ?? last) - (b.homeOrder ?? last))
    .filter(
      (skill, index, all) =>
        all.findIndex(({ name }) => name === skill.name) === index,
    )
    .slice(0, maxSkills)
}

/**
 * Pins or unpins a project. It reads the projects again first, so that edits
 * made on another device are kept and the limit is correct.
 */
export async function togglePin(
  row: Row,
  store: {
    load: () => Answer<unknown>
    save: (id: string, payload: Row['payload']) => Answer<unknown>
  },
): Promise<{ row?: Row; note: string }> {
  const pinned = row.payload.pinned !== true
  const found = await store.load()
  if (found.error) return { note: found.error.message }
  const projects = (found.data ?? []) as Row[]
  const current = projects.find(({ id }) => id === row.id)
  if (!current) return { note: 'This project no longer exists.' }
  const others = projects.filter(
    ({ id, payload }) => id !== row.id && payload.pinned === true,
  )
  if (pinned && others.length >= maxProjects)
    return {
      note: `You can pin ${maxProjects} projects. Unpin one of them first.`,
    }
  const { data, error } = await store.save(row.id, {
    ...current.payload,
    pinned,
  })
  if (error || !data)
    return { note: error?.message ?? 'The project could not be saved.' }
  return {
    row: data as Row,
    note: `${pinned ? 'Pinned to' : 'Unpinned from'} the home page. Publish to update the website.`,
  }
}
