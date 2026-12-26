import { isBefore, toIsoDate, toPeriodDate } from './dates'
import type {
  Certification,
  Contact,
  Experience,
  Profile,
  Project,
  Skill,
  SkillCategory,
} from '../types/content'

export const projectCategories = [
  'Academic',
  'Personal',
  'Industrial Training',
  'Final Year',
] as const
export const projectStatuses = ['In progress', 'Completed', 'Archived'] as const
export const issuers = ['Microsoft', 'Anthropic', 'Google', 'Other'] as const

export const employmentTypes = [
  'Full-time',
  'Part-time',
  'Self-employed',
  'Freelance',
  'Contract',
  'Internship',
  'Apprenticeship',
  'Training',
  'Volunteer',
] as const
export const locationTypes = ['On-site', 'Hybrid', 'Remote'] as const
export const skillFields: [string, SkillCategory][] = [
  ['frontend', 'Frontend'],
  ['backend', 'Backend'],
  ['mobile', 'Mobile'],
  ['databases', 'Databases'],
  ['languages', 'Languages'],
  ['tools', 'Tools'],
  ['apis', 'APIs and Integrations'],
]

export type Kind =
  'project' | 'certification' | 'experience' | 'about' | 'skills' | 'contact'
export type Row = {
  id: string
  slug: string
  kind: string
  payload: Record<string, unknown>
  is_published: boolean
}
export type ParsedRow =
  | { kind: 'project'; item: Project }
  | { kind: 'certification'; item: Certification }
  | { kind: 'experience'; item: Experience }
  | { kind: 'about'; item: Omit<Profile, 'name'> }
  | { kind: 'skills'; item: Skill[] }
  | { kind: 'contact'; item: Contact }

// Shared by the build and the owner editor, so a record that saves as verified
// is also a record that builds.
export function parseRow(row: Row): ParsedRow {
  const data = row.payload
  const text = (field: string, required = false) => {
    const value = data[field]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (required) throw new Error('Missing ' + field + ' for ' + row.slug)
    return ''
  }
  const list = (field: string) => {
    const values = data[field]
    return Array.isArray(values)
      ? values.filter((v): v is string => typeof v === 'string' && !!v.trim())
      : []
  }
  const link = (value: string) => {
    if (!value) return ''
    if (!URL.canParse(value))
      throw new Error('Invalid public link for ' + row.slug)
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new Error('Invalid public link for ' + row.slug)
    return url.href
  }
  const choice = <T extends string>(
    field: string,
    options: readonly T[],
  ): T => {
    const value = options.find((v) => v === text(field))
    if (!value) throw new Error('Invalid ' + field + ' for ' + row.slug)
    return value
  }
  const date = (field: string, required: boolean, read: typeof toIsoDate) => {
    const value = text(field, required)
    const iso = read(value)
    if (value && !iso) throw new Error('Invalid date for ' + row.slug)
    return iso
  }
  const period = (
    first: string,
    last: string,
    required = false,
    read = toPeriodDate,
  ) => {
    const start = date(first, required, read)
    const end = date(last, false, read)
    if (start && end && isBefore(end, start))
      throw new Error('The end date is before the start date for ' + row.slug)
    return [start, end]
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug))
    throw new Error('Use lowercase letters, numbers and hyphens in the slug')
  const base = { id: row.id, verified: true }
  if (row.kind === 'project') {
    const [startDate, endDate] = period('startDate', 'endDate')
    return {
      kind: 'project',
      item: {
        ...base,
        slug: row.slug,
        name: text('name', true),
        summary: text('summary', true),
        category: choice('category', projectCategories),
        status: choice('status', projectStatuses),
        overview: text('overview'),
        problem: text('problem'),
        solution: text('solution'),
        features: list('features'),
        stack: list('stack'),
        contribution: text('contribution'),
        startDate,
        endDate,
        contributors: list('contributors'),
        associatedWith: text('associatedWith'),
        screenshots: list('screenshots').map(link),
        githubUrl: link(text('githubUrl')),
        liveUrl: link(text('liveUrl')),
        pinned: data.pinned === true,
      },
    }
  }
  if (row.kind === 'experience') {
    const [startDate, endDate] = period('startDate', 'endDate', true)
    return {
      kind: 'experience',
      item: {
        ...base,
        slug: row.slug,
        organization: text('organization', true),
        role: text('role', true),
        type: text('type'),
        location: text('location'),
        locationType: text('locationType'),
        highlights: text('highlights'),
        startDate,
        endDate,
        logo: link(text('logo')),
        photos: list('photos').map(link),
        responsibilities: list('responsibilities'),
        achievements: list('achievements'),
        technologies: list('technologies'),
      },
    }
  }
  if (row.kind === 'certification') {
    const [completionDate, expiry] = period(
      'completionDate',
      'expiry',
      true,
      toIsoDate,
    )
    return {
      kind: 'certification',
      item: {
        ...base,
        slug: row.slug,
        title: text('title', true),
        issuer: choice('issuer', issuers),
        completionDate,
        expiry,
        certificateImage: link(text('certificateImage')),
        badge: link(text('badge')),
        credentialId: text('credentialId'),
        verificationCode: text('verificationCode'),
        verificationUrl: link(text('verificationUrl')),
        skills: list('skills'),
      },
    }
  }
  if (row.kind === 'about')
    return {
      kind: 'about',
      item: {
        verified: true,
        headline: text('headline'),
        intro: text('intro'),
        bio: text('bio', true),
        location: text('location'),
        education: text('education'),
        semester: text('semester'),
        interests: list('interests'),
        goals: list('goals'),
        currentLearning: list('currentLearning'),
        photo: link(text('photo')),
        cvUrl: link(text('cvUrl')),
      },
    }
  if (row.kind === 'skills') {
    const order = [...new Set([...list('pinned'), ...list('newest')])]
    return {
      kind: 'skills',
      item: skillFields.flatMap(([field, category]) =>
        list(field).map((name) => ({
          id: `${field}-${name}`,
          name,
          category,
          verified: true,
          homeOrder: order.includes(name) ? order.indexOf(name) : order.length,
        })),
      ),
    }
  }
  if (row.kind === 'contact') {
    const email = text('email', true)
    if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email))
      throw new Error('Enter a valid email address')
    const whatsapp = text('whatsapp').replace(/[\s()+-]/g, '')
    if (whatsapp && !/^[1-9]\d{7,14}$/.test(whatsapp))
      throw new Error('Enter the WhatsApp number with its country code')
    return {
      kind: 'contact',
      item: {
        email,
        whatsapp,
        linkedinUrl: link(text('linkedinUrl')),
        githubUrl: link(text('githubUrl')),
        instagramUrl: link(text('instagramUrl')),
        location: text('location'),
        formKey: text('formKey'),
      },
    }
  }
  throw new Error('Unknown content type for ' + row.slug)
}
