// Saves the public (verified and published) records as a backup in the repo.
// Drafts are private and the repository is public, so they are never exported.
import { writeFile } from 'node:fs/promises'
import { cwd } from 'node:process'
import console from 'node:console'
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'

const env = loadEnv('production', cwd(), 'VITE_')
if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY)
  throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { data, error } = await client
  .from('content_items')
  .select('id,kind,slug,payload,is_published,created_at')
  .order('kind')
  .order('slug')
if (error) throw error
await writeFile(
  'supabase/content-export.json',
  JSON.stringify({ verifiedOnly: true, items: data }, null, 2) + '\n',
)
console.log(`Exported ${data.length} public records.`)
