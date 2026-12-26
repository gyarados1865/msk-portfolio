import { toIsoDate, toPeriodDate } from './dates'
import {
  employmentTypes,
  issuers,
  locationTypes,
  projectCategories,
  projectStatuses,
  skillFields,
  parseRow,
  type Kind,
  type Row,
} from './rows'
import { maxSkills } from './pins'
import { newestSkills, skillNames } from './skills'

export type Field = {
  name: string
  label: string
  type:
    | 'text'
    | 'area'
    | 'lines'
    | 'tags'
    | 'pins'
    | 'month'
    | 'date'
    | 'url'
    | 'email'
    | 'tel'
    | 'choice'
    | 'check'
    | 'image'
    | 'images'
    | 'file'
  options?: readonly string[]
  required?: boolean
  hint?: string
  placeholder?: string
  /** Most letters, or most choices for pins. */
  max?: number
  /** Sits beside the next half-width field on wide screens. */
  half?: boolean
  /** This date cannot be before the named field. */
  after?: string
  /** Hidden and saved empty while the named checkbox is ticked. */
  unless?: string
  suggest?: 'skills' | 'organizations'
}
export type Group = { title?: string; more?: boolean; fields: Field[] }

export const kinds: {
  value: Kind
  label: string
  add: string
  title: string
  single?: boolean
}[] = [
  { value: 'about', label: 'About', add: '', title: '', single: true },
  { value: 'skills', label: 'Skills', add: '', title: '', single: true },
  { value: 'contact', label: 'Contact', add: '', title: '', single: true },
  {
    value: 'experience',
    label: 'Experience',
    add: 'Add a role',
    title: 'organization',
  },
  { value: 'project', label: 'Projects', add: 'Add a project', title: 'name' },
  {
    value: 'certification',
    label: 'Certifications',
    add: 'Add a certificate',
    title: 'title',
  },
]

const perLine = 'One per line.'
const skillsHint = 'New skills are also added to your Skills page.'
function period(current: string, required: boolean): Field[] {
  return [
    { name: 'current', label: current, type: 'check' },
    {
      name: 'startDate',
      label: 'Start date',
      type: 'month',
      hint: 'The day is optional.',
      required,
      half: true,
    },
    {
      name: 'endDate',
      label: 'End date',
      type: 'month',
      hint: 'The day is optional.',
      half: true,
      unless: 'current',
    },
  ]
}

export const groups: Record<Kind, Group[]> = {
  about: [
    {
      fields: [
        {
          name: 'headline',
          label: 'Headline',
          type: 'text',
          max: 120,
          placeholder: 'Example: Full Stack Developer',
        },
        {
          name: 'intro',
          label: 'Short introduction',
          type: 'area',
          max: 300,
          hint: 'One or two sentences under your name on the home page.',
        },
        {
          name: 'bio',
          label: 'About',
          type: 'area',
          required: true,
          max: 2600,
        },
        { name: 'location', label: 'Location', type: 'text', half: true },
        { name: 'education', label: 'Education', type: 'text', half: true },
        { name: 'semester', label: 'Semester', type: 'text', half: true },
      ],
    },
    {
      title: 'Interests and goals',
      fields: [
        { name: 'interests', label: 'Interests', type: 'tags' },
        { name: 'goals', label: 'Goals', type: 'lines', hint: perLine },
        {
          name: 'currentLearning',
          label: 'Currently learning',
          type: 'tags',
          suggest: 'skills',
        },
      ],
    },
    {
      title: 'Photo and CV',
      fields: [
        {
          name: 'photo',
          label: 'Your photo',
          type: 'image',
          hint: 'Shown on the home and About pages. Leave empty to use the original portrait. A cut-out with a transparent background looks best.',
        },
        {
          name: 'cvUrl',
          label: 'CV',
          type: 'file',
          hint: 'PDF up to 5 MB. Remove anything you do not want public.',
        },
      ],
    },
  ],
  skills: [
    {
      fields: skillFields.map(([name, label]) => ({
        name,
        label,
        type: 'tags' as const,
        suggest: 'skills' as const,
      })),
    },
    {
      title: 'Home page',
      fields: [
        {
          name: 'pinned',
          label: 'Pinned skills',
          type: 'pins',
          max: maxSkills,
          hint: `Choose up to ${maxSkills}. Your newest skills fill any free places.`,
        },
      ],
    },
  ],
  contact: [
    {
      fields: [
        {
          name: 'email',
          label: 'Gmail or other email',
          type: 'email',
          required: true,
          placeholder: 'you@gmail.com',
          hint: 'Visitors can see this address.',
        },
        {
          name: 'whatsapp',
          label: 'WhatsApp number',
          type: 'tel',
          half: true,
          placeholder: '+92 300 0000000',
          hint: 'Optional. Visitors can see this number.',
        },
        {
          name: 'location',
          label: 'Location',
          type: 'text',
          half: true,
          placeholder: 'Example: Islamabad, PK',
        },
        {
          name: 'linkedinUrl',
          label: 'LinkedIn link',
          type: 'url',
          half: true,
        },
        { name: 'githubUrl', label: 'GitHub link', type: 'url', half: true },
        {
          name: 'instagramUrl',
          label: 'Instagram link',
          type: 'url',
          half: true,
        },
      ],
    },
    {
      title: 'Contact form delivery',
      more: true,
      fields: [
        {
          name: 'formKey',
          label: 'Web3Forms access key',
          type: 'text',
          hint: 'Optional. With a free key from web3forms.com, messages arrive in your inbox directly. Without it, the form opens in the visitor’s Gmail, ready to send.',
        },
      ],
    },
  ],
  experience: [
    {
      fields: [
        {
          name: 'role',
          label: 'Job title',
          type: 'text',
          required: true,
          half: true,
          max: 255,
          placeholder: 'Example: Software Engineer Intern',
        },
        {
          name: 'organization',
          label: 'Organization',
          type: 'text',
          required: true,
          half: true,
          max: 255,
        },
        {
          name: 'location',
          label: 'Location',
          type: 'text',
          half: true,
          placeholder: 'City or region',
        },
        {
          name: 'locationType',
          label: 'Location type',
          type: 'choice',
          options: locationTypes,
          half: true,
        },
        {
          name: 'type',
          label: 'Employment type',
          type: 'choice',
          options: employmentTypes,
          half: true,
        },
        ...period('I currently work here', true),
      ],
    },
    {
      title: 'Highlights',
      fields: [
        {
          name: 'highlights',
          label: 'Highlights',
          type: 'area',
          max: 2000,
          placeholder: 'Projects, problems you solved, or results you achieved',
        },
      ],
    },
    {
      title: 'Skills',
      fields: [
        {
          name: 'technologies',
          label: 'Skills used',
          type: 'tags',
          hint: skillsHint,
          suggest: 'skills',
        },
      ],
    },
    {
      title: 'Media',
      fields: [
        { name: 'logo', label: 'Logo', type: 'image' },
        { name: 'photos', label: 'Pictures', type: 'images' },
      ],
    },
    {
      title: 'More details',
      more: true,
      fields: [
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
      ],
    },
  ],
  project: [
    {
      fields: [
        {
          name: 'name',
          label: 'Project name',
          type: 'text',
          required: true,
          max: 255,
        },
        {
          name: 'category',
          label: 'Category',
          type: 'choice',
          options: projectCategories,
          required: true,
          half: true,
        },
        {
          name: 'status',
          label: 'Status',
          type: 'choice',
          options: projectStatuses,
          required: true,
          half: true,
        },
        {
          name: 'summary',
          label: 'Short summary',
          type: 'area',
          required: true,
          max: 300,
          hint: 'Shown on the project card.',
        },
        { name: 'overview', label: 'Description', type: 'area', max: 2000 },
      ],
    },
    {
      title: 'Skills',
      fields: [
        {
          name: 'stack',
          label: 'Skills used',
          type: 'tags',
          hint: skillsHint,
          suggest: 'skills',
        },
      ],
    },
    {
      title: 'Media and links',
      fields: [
        {
          name: 'screenshots',
          label: 'Screenshots',
          type: 'images',
          hint: 'The first picture is also shown on the project card.',
        },
        { name: 'githubUrl', label: 'GitHub link', type: 'url', half: true },
        { name: 'liveUrl', label: 'Live link', type: 'url', half: true },
      ],
    },
    {
      title: 'Additional details',
      fields: [
        ...period('I am currently working on this project', false),
        {
          name: 'contributors',
          label: 'Contributors',
          type: 'tags',
          hint: 'Names of people who agreed to be mentioned.',
        },
        {
          name: 'associatedWith',
          label: 'Associated with',
          type: 'text',
          suggest: 'organizations',
          placeholder: 'University or organization',
        },
      ],
    },
    {
      title: 'More details',
      more: true,
      fields: [
        { name: 'problem', label: 'Problem', type: 'area', max: 2000 },
        { name: 'solution', label: 'Solution', type: 'area', max: 2000 },
        { name: 'features', label: 'Features', type: 'lines', hint: perLine },
        {
          name: 'contribution',
          label: 'Your contribution',
          type: 'area',
          max: 2000,
        },
      ],
    },
  ],
  certification: [
    {
      fields: [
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
          half: true,
        },
        {
          name: 'expiry',
          label: 'Expiry date',
          type: 'date',
          after: 'completionDate',
          half: true,
          hint: 'Leave empty if it does not expire.',
        },
      ],
    },
    {
      title: 'Credential',
      fields: [
        {
          name: 'credentialId',
          label: 'Credential ID',
          type: 'text',
          half: true,
        },
        {
          name: 'verificationCode',
          label: 'Verification code',
          type: 'text',
          half: true,
        },
        { name: 'verificationUrl', label: 'Verification link', type: 'url' },
        {
          name: 'skills',
          label: 'Skills or topics',
          type: 'tags',
          suggest: 'skills',
        },
      ],
    },
    {
      title: 'Media',
      fields: [
        { name: 'certificateImage', label: 'Certificate image', type: 'image' },
        { name: 'badge', label: 'Badge', type: 'image' },
      ],
    },
  ],
}

export function fieldsOf(kind: Kind) {
  return groups[kind].flatMap((group) => group.fields)
}
export type FormValues = Record<string, string>
const listTypes = ['lines', 'tags', 'pins', 'images']

export function toForm(kind: Kind, payload: Record<string, unknown>) {
  const values: FormValues = {}
  for (const { name, type } of fieldsOf(kind)) {
    const value = payload[name]
    if (type === 'check')
      // Before this checkbox existed, no end date meant ongoing.
      values[name] =
        (value ?? (payload.startDate && !payload.endDate)) ? 'yes' : ''
    else if (Array.isArray(value)) values[name] = value.join('\n')
    else if (typeof value !== 'string') values[name] = ''
    else if (type === 'month') values[name] = toPeriodDate(value)
    else values[name] = type === 'date' ? toIsoDate(value) : value
  }
  return values
}

export function toPayload(kind: Kind, values: FormValues) {
  const payload: Record<string, unknown> = {}
  for (const { name, type, unless } of fieldsOf(kind)) {
    const value = unless && values[unless] ? '' : (values[name] ?? '')
    payload[name] =
      type === 'check'
        ? value === 'yes'
        : listTypes.includes(type)
          ? [...new Set(lines(value))]
          : value.trim()
  }
  return payload
}

/** Explains the first problem that must be fixed before saving. */
export function findProblem(
  kind: Kind,
  values: FormValues,
  confirmed: boolean,
) {
  const visible = fieldsOf(kind).filter(
    (field) => !field.unless || !values[field.unless],
  )
  const partial = visible.find(
    ({ name, type }) =>
      (type === 'month' || type === 'date') &&
      values[name] &&
      !toIsoDate(values[name]),
  )
  if (partial)
    return partial.type === 'month'
      ? `${partial.label}: choose both a month and a year.`
      : `${partial.label}: choose a full date.`
  if (!confirmed) return ''
  const missing = visible.filter(
    ({ name, required, unless }) =>
      !values[name]?.trim() && (required || (unless && values.startDate)),
  )
  return missing.length
    ? 'Fill in: ' + missing.map((field) => field.label).join(', ') + '.'
    : ''
}

/** Checks the form and returns the record to save. Throws if it cannot be. */
export function buildRecord(
  kind: Kind,
  row: Row | null,
  form: { values: FormValues; slug: string; verified: boolean },
) {
  const { values, verified } = form
  const { title } = kinds.find((item) => item.value === kind)!
  // Confirming a draft shows it. A record hidden earlier stays hidden.
  const shown = row?.payload.verified === true ? row.is_published : true
  const record = {
    kind,
    slug: form.slug.trim() || slugify(values[title] ?? ''),
    payload: {
      ...row?.payload,
      ...toPayload(kind, values),
      verified,
    } as Record<string, unknown>,
    is_published: verified && shown,
  }
  if (kind === 'skills') {
    const names = skillNames(record.payload)
    record.payload.pinned = (record.payload.pinned as string[]).filter((name) =>
      names.includes(name),
    )
    record.payload.newest = newestSkills(row?.payload, record.payload)
  }
  if (!record.slug) throw new Error('Add a name or a slug.')
  const problem = findProblem(kind, values, verified)
  if (problem) throw new Error(problem)
  if (verified) parseRow({ id: row?.id ?? '', ...record })
  return record
}

/** Files that the saved record no longer uses. */
export function unusedMedia(
  kind: Kind,
  row: Row | null,
  payload: Record<string, unknown>,
  uploads: string[],
) {
  const kept = mediaPaths(kind, payload)
  const previous = row ? mediaPaths(kind, row.payload) : []
  return [...new Set([...previous, ...uploads])].filter(
    (path) => !kept.includes(path),
  )
}

export function rowTitle(row: Row) {
  const kind = kinds.find((item) => item.value === row.kind)
  if (kind?.single) return `${kind.label} page`
  const title = kind && row.payload[kind.title]
  return typeof title === 'string' && title ? title : row.slug
}

export function rowState(row: Row) {
  const state = row.is_published
    ? 'Shown'
    : row.payload.verified === true
      ? 'Hidden'
      : 'Draft, not confirmed'
  return row.payload.pinned === true ? `${state}, pinned to home page` : state
}

/** Values already used elsewhere, offered while typing. */
export function suggestionsFrom(rows: Row[]) {
  const collect = (wanted: (field: Field) => boolean) =>
    [
      ...new Set(
        rows
          .filter((row) => row.kind in groups)
          .flatMap((row) =>
            fieldsOf(row.kind as Kind)
              .filter(wanted)
              .flatMap(({ name }) => row.payload[name] ?? []),
          )
          .filter((item): item is string => typeof item === 'string' && !!item),
      ),
    ].sort()
  return {
    skills: collect((field) => field.suggest === 'skills'),
    organizations: collect((field) => field.name === 'organization'),
  }
}

/** The skills typed in the Skills form, which can be pinned. */
export function pinChoices(values: FormValues) {
  return skillNames(
    Object.fromEntries(
      Object.entries(values).map(([name, value]) => [name, lines(value)]),
    ),
  )
}

/** Pins or unpins one skill. Pins of removed skills do not count. */
export function changePins(value: string, choices: string[], name: string) {
  const pinned = lines(value).filter((item) => choices.includes(item))
  return (
    pinned.includes(name)
      ? pinned.filter((item) => item !== name)
      : [...pinned, name]
  ).join('\n')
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
/** Storage paths of every file this record keeps in the portfolio bucket. */
export function mediaPaths(kind: Kind, payload: Record<string, unknown>) {
  return fieldsOf(kind)
    .filter(({ type }) => ['image', 'images', 'file'].includes(type))
    .flatMap(({ name }) => payload[name])
    .flatMap((url) => mediaPath(url) ?? [])
}
export function mediaPath(url: unknown) {
  if (typeof url !== 'string') return undefined
  const start = url.indexOf(mediaRoot)
  return start < 0 ? undefined : url.slice(start + mediaRoot.length)
}
