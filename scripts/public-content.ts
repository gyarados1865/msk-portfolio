import { createClient } from '@supabase/supabase-js'
import {
  profile,
  skills,
  projects,
  experience,
  certifications,
  published,
} from '../src/data/content'
import type { Snapshot } from '../src/data/public'

export function localSnapshot(): Snapshot {
  return {
    profile: profile.verified
      ? profile
      : {
          name: profile.name,
          verified: false,
          headline: '',
          intro: '',
          bio: '',
          location: '',
          education: '',
          semester: '',
          interests: [],
          goals: [],
          currentLearning: [],
        },
    skills: published(skills),
    projects: published(projects),
    certifications: published(certifications),
    experience: published(experience),
  }
}

type Row = {
  id: string
  slug: string
  kind: string
  payload: Record<string, unknown>
  is_published: boolean
}

export function fromRows(rows: Row[]): Snapshot {
  const snapshot = localSnapshot()
  snapshot.projects = []
  snapshot.certifications = []
  snapshot.experience = []
  for (const row of rows) {
    const data = row.payload
    if (row.is_published !== true || data?.verified !== true) continue
    function text(field: string, required = false) {
      const value = data[field]
      if (typeof value === 'string' && value.trim()) return value.trim()
      if (required) throw new Error('Missing ' + field + ' for ' + row.slug)
      return ''
    }
    function list(field: string) {
      const values = data[field]
      return Array.isArray(values)
        ? values.filter((v): v is string => typeof v === 'string' && !!v.trim())
        : []
    }
    function link(value: string) {
      if (!value) return ''
      const url = new URL(value)
      if (url.protocol !== 'https:' || url.username || url.password)
        throw new Error('Invalid public link for ' + row.slug)
      return url.href
    }
    function choice<T extends string>(field: string, options: readonly T[]): T {
      const value = options.find((v) => v === text(field))
      if (!value) throw new Error('Invalid ' + field + ' for ' + row.slug)
      return value
    }
    const base = { id: row.id, verified: true }
    if (row.kind === 'project')
      snapshot.projects.push({
        ...base,
        slug: row.slug,
        name: text('name', true),
        summary: text('summary', true),
        category: choice('category', [
          'Academic',
          'Personal',
          'Industrial Training',
          'Final Year',
        ] as const),
        status: choice('status', [
          'Completed',
          'In progress',
          'Archived',
        ] as const),
        overview: text('overview'),
        problem: text('problem'),
        solution: text('solution'),
        features: list('features'),
        stack: list('stack'),
        contribution: text('contribution'),
        screenshots: list('screenshots').map(link),
        githubUrl: link(text('githubUrl')),
        liveUrl: link(text('liveUrl')),
      })
    if (row.kind === 'experience')
      snapshot.experience.push({
        ...base,
        organization: text('organization', true),
        role: text('role', true),
        type: text('type'),
        location: text('location'),
        startDate: text('startDate', true),
        endDate: text('endDate'),
        responsibilities: list('responsibilities'),
        achievements: list('achievements'),
        technologies: list('technologies'),
      })
    if (row.kind === 'certification')
      snapshot.certifications.push({
        ...base,
        title: text('title', true),
        issuer: choice('issuer', [
          'Microsoft',
          'Anthropic',
          'Google',
          'Other',
        ] as const),
        completionDate: text('completionDate', true),
        expiry: text('expiry'),
        certificateImage: link(text('certificateImage')),
        badge: link(text('badge')),
        credentialId: text('credentialId'),
        verificationCode: text('verificationCode'),
        verificationUrl: link(text('verificationUrl')),
        skills: list('skills'),
      })
  }
  return snapshot
}

export async function publicSnapshot(
  env: Record<string, string>,
): Promise<Snapshot> {
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_ANON_KEY
  if (!url && !key) return localSnapshot()
  if (!url || !key)
    throw new Error('Set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  if (!key.startsWith('sb_publishable_')) {
    const payload = key.split('.')[1]
    if (
      !payload ||
      JSON.parse(Buffer.from(payload, 'base64url').toString()).role !== 'anon'
    )
      throw new Error('Use a Supabase publishable key or legacy anon key.')
  }
  const client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
  const { data, error } = await client
    .from('content_items')
    .select('id,kind,slug,payload,is_published')
    .eq('is_published', true)
    .eq('payload->>verified', 'true')
    .order('created_at', { ascending: false })
  if (error)
    throw new Error(
      'Supabase content fetch failed. Check migrations and anonymous read policies. ' +
        error.code,
    )
  return fromRows(data)
}
