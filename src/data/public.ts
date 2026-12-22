import type {
  Certification,
  Experience,
  Profile,
  Project,
  Skill,
} from '../types/content'

export type Snapshot = {
  profile: Profile
  skills: Skill[]
  projects: Project[]
  certifications: Certification[]
  experience: Experience[]
}

// Only the sanitized snapshot is embedded in browser and server builds.
declare const __PORTFOLIO__: Snapshot
export const { profile, skills, projects, certifications, experience } =
  __PORTFOLIO__

export function published<T extends { verified: boolean }>(items: T[]): T[] {
  return items.filter((item) => item.verified === true)
}
