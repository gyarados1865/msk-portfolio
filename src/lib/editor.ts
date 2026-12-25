import { toIsoDate } from './dates'
import { issuers, projectCategories, projectStatuses, type Kind } from './rows'

export type Field = {
  name: string
  label: string
  type:
    'text' | 'area' | 'lines' | 'date' | 'url' | 'choice' | 'image' | 'images'
  options?: readonly string[]
  required?: boolean
  hint?: string
  /** This date cannot be before the named field. */
  after?: string
}

export const kinds: { value: Kind; label: string; title: string }[] = [
  { value: 'project', label: 'Project', title: 'name' },
  { value: 'certification', label: 'Certification', title: 'title' },
  { value: 'experience', label: 'Experience', title: 'organization' },
]

const perLine = 'One per line.'
function dates(required: boolean): Field[] {
  return [
    {
      name: 'startDate',
      label: 'Start date',
      type: 'date',
      required,
      hint: 'Visitors see the month and year.',
    },
    {
      name: 'endDate',
      label: 'End date',
      type: 'date',
      after: 'startDate',
      hint: 'Leave empty if this is ongoing.',
    },
  ]
}
export const fields: Record<Kind, Field[]> = {
  project: [
    { name: 'name', label: 'Name', type: 'text', required: true },
    {
      name: 'category',
      label: 'Category',
      type: 'choice',
      options: projectCategories,
      required: true,
    },
    {
      name: 'status',
      label: 'Status',
      type: 'choice',
      options: projectStatuses,
      required: true,
    },
    { name: 'summary', label: 'Summary', type: 'area', required: true },
    { name: 'overview', label: 'Overview', type: 'area' },
    { name: 'problem', label: 'Problem', type: 'area' },
    { name: 'solution', label: 'Solution', type: 'area' },
    { name: 'features', label: 'Features', type: 'lines', hint: perLine },
    { name: 'stack', label: 'Technologies', type: 'lines', hint: perLine },
    { name: 'contribution', label: 'Your contribution', type: 'area' },
    ...dates(false),
    {
      name: 'screenshots',
      label: 'Screenshots',
      type: 'images',
      hint: 'The first picture is also shown on the project card.',
    },
    { name: 'githubUrl', label: 'GitHub link', type: 'url' },
    { name: 'liveUrl', label: 'Live link', type: 'url' },
  ],
  certification: [
    { name: 'title', label: 'Title', type: 'text', required: true },
    {
      name: 'issuer',
      label: 'Issuer',
      type: 'choice',
      options: issuers,
      required: true,
    },
    {
      name: 'completionDate',
      label: 'Completion date',
      type: 'date',
      required: true,
    },
    {
      name: 'expiry',
      label: 'Expiry date',
      type: 'date',
      after: 'completionDate',
      hint: 'Leave empty if it does not expire.',
    },
    { name: 'certificateImage', label: 'Certificate image', type: 'image' },
    { name: 'badge', label: 'Badge', type: 'image' },
    { name: 'credentialId', label: 'Credential ID', type: 'text' },
    { name: 'verificationCode', label: 'Verification code', type: 'text' },
    { name: 'verificationUrl', label: 'Verification link', type: 'url' },
    { name: 'skills', label: 'Skills or topics', type: 'lines', hint: perLine },
  ],
  experience: [
    {
      name: 'organization',
      label: 'Organization',
      type: 'text',
      required: true,
    },
    { name: 'role', label: 'Role', type: 'text', required: true },
    { name: 'type', label: 'Type', type: 'text' },
    { name: 'location', label: 'Location', type: 'text' },
    ...dates(true),
    { name: 'logo', label: 'Logo', type: 'image' },
    { name: 'photos', label: 'Pictures', type: 'images' },
    {
      name: 'responsibilities',
      label: 'Responsibilities',
      type: 'lines',
      hint: perLine,
    },
    {
      name: 'achievements',
      label: 'Achievements',
      type: 'lines',
      hint: perLine,
    },
    {
      name: 'technologies',
      label: 'Technologies',
      type: 'lines',
      hint: perLine,
    },
  ],
}

export type FormValues = Record<string, string>

export function toForm(kind: Kind, payload: Record<string, unknown>) {
  const values: FormValues = {}
  for (const { name, type } of fields[kind]) {
    const value = payload[name]
    values[name] = Array.isArray(value)
      ? value.join('\n')
      : typeof value === 'string'
        ? type === 'date'
          ? toIsoDate(value)
          : value
        : ''
  }
  return values
}

export function toPayload(kind: Kind, values: FormValues) {
  const payload: Record<string, unknown> = {}
  for (const { name, type } of fields[kind]) {
    const value = values[name] ?? ''
    payload[name] =
      type === 'lines' || type === 'images' ? lines(value) : value.trim()
  }
  return payload
}

export function lines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function slugify(value: string) {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const mediaRoot = '/storage/v1/object/public/content-media/'
/** Storage paths of every image this record keeps in the portfolio bucket. */
export function mediaPaths(kind: Kind, payload: Record<string, unknown>) {
  return fields[kind]
    .filter(({ type }) => type === 'image' || type === 'images')
    .flatMap(({ name }) => payload[name])
    .flatMap((url) => mediaPath(url) ?? [])
}
export function mediaPath(url: unknown) {
  if (typeof url !== 'string') return undefined
  const start = url.indexOf(mediaRoot)
  return start < 0 ? undefined : url.slice(start + mediaRoot.length)
}
