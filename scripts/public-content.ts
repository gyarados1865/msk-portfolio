import { createClient } from '@supabase/supabase-js'
import {
  profile,
  skills,
  projects,
  experience,
  certifications,
  published,
} from '../src/data/content'
import { parseRow, type Row } from '../src/lib/rows'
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
    contact: null,
  }
}

export function fromRows(rows: Row[]): Snapshot {
  const snapshot = localSnapshot()
  snapshot.projects = []
  snapshot.certifications = []
  snapshot.experience = []
  for (const row of rows) {
    if (row.is_published !== true || row.payload?.verified !== true) continue
    const parsed = parseRow(row)
    if (parsed.kind === 'project') snapshot.projects.push(parsed.item)
    else if (parsed.kind === 'experience') snapshot.experience.push(parsed.item)
    else if (parsed.kind === 'certification')
      snapshot.certifications.push(parsed.item)
    else if (parsed.kind === 'about')
      snapshot.profile = { ...parsed.item, name: snapshot.profile.name }
    else if (parsed.kind === 'skills') snapshot.skills = parsed.item
    else snapshot.contact = parsed.item
  }
  const latest = (a = '', b = '') => b.localeCompare(a)
  snapshot.experience.sort((a, b) => latest(a.startDate, b.startDate))
  snapshot.certifications.sort((a, b) =>
    latest(a.completionDate, b.completionDate),
  )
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
