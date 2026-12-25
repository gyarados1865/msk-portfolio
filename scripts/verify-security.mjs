// Live checks that only the owner can write. Uses throwaway accounts and rows
// and removes them afterwards. The secret key is read from the environment of
// this one process and must never be saved in a VITE_ variable.
import { randomBytes } from 'node:crypto'
import { Buffer } from 'node:buffer'
import process from 'node:process'
import console from 'node:console'
import { createClient } from '@supabase/supabase-js'

const {
  VITE_SUPABASE_URL: url,
  VITE_SUPABASE_ANON_KEY: key,
  SUPABASE_SECRET_KEY: secret,
} = process.env
if (!url || !key || !secret)
  throw new Error(
    'Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and SUPABASE_SECRET_KEY.',
  )

const options = { auth: { persistSession: false, autoRefreshToken: false } }
const admin = createClient(url, secret, options)
const run = 'check-' + randomBytes(6).toString('hex')
const users = []
const files = []
let failures = 0

function check(name, passed, detail = '') {
  if (!passed) failures++
  console.log((passed ? 'PASS  ' : 'FAIL  ') + name + (passed ? '' : detail))
}
function must({ data, error }) {
  if (error) throw error
  return data
}
async function account(label) {
  const email = `${run}-${label}@example.com`
  const password = randomBytes(24).toString('hex')
  const { user } = must(
    await admin.auth.admin.createUser({ email, password, email_confirm: true }),
  )
  users.push(user.id)
  const client = createClient(url, key, options)
  must(await client.auth.signInWithPassword({ email, password }))
  return { client, id: user.id }
}
const row = (suffix, published = false, verified = false) => ({
  kind: 'project',
  slug: `${run}-${suffix}`,
  is_published: published,
  payload: { verified, name: 'Security check' },
})
const image = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)
const png = { contentType: 'image/png' }

try {
  const anon = createClient(url, key, options)
  const other = await account('other')
  const owner = await account('owner')
  must(await admin.from('admin_owner').insert({ user_id: owner.id }))

  const hidden = must(
    await owner.client
      .from('content_items')
      .insert(row('hidden'))
      .select()
      .single(),
  )
  check('owner can add content', Boolean(hidden.id))
  must(await owner.client.from('content_items').insert(row('live', true, true)))
  const media = owner.client.storage.from('content-media')
  const path = `${run}/owner.png`
  files.push(path)
  const uploaded = await media.upload(path, image, png)
  check('owner can upload an image', !uploaded.error, uploaded.error?.message)
  const text = await media.upload(`${run}/owner.html`, '<p>x</p>', {
    contentType: 'text/html',
  })
  check('non-image uploads are rejected', Boolean(text.error))
  const unverified = await owner.client
    .from('content_items')
    .insert(row('unverified', true, false))
  check('unverified content cannot be published', Boolean(unverified.error))

  for (const [name, client] of [
    ['logged-out visitor', anon],
    ['non-owner account', other.client],
  ]) {
    const table = () => client.from('content_items')
    const seen = must(
      await table().select('slug').like('slug', `${run}-%`),
    ).map((item) => item.slug)
    check(
      `${name} sees only published content`,
      seen.length === 1 && seen[0] === `${run}-live`,
      ' ' + seen,
    )
    check(
      `${name} cannot add content`,
      Boolean((await table().insert(row('attack'))).error),
    )
    await table()
      .update({ slug: `${run}-changed` })
      .eq('slug', `${run}-live`)
    await table().delete().eq('slug', `${run}-live`)
    const intact = must(
      await admin.from('content_items').select('id').eq('slug', `${run}-live`),
    )
    check(`${name} cannot edit or delete content`, intact.length === 1)
    check(
      `${name} cannot read the owner list`,
      Boolean((await client.from('admin_owner').select()).error),
    )
    check(
      `${name} cannot claim ownership`,
      Boolean(
        (await client.from('admin_owner').insert({ user_id: other.id })).error,
      ),
    )
    const visits = () => client.from('site_visits')
    const read = await visits().select()
    check(
      `${name} cannot read visitor numbers`,
      Boolean(read.error) || read.data.length === 0,
    )
    check(
      `${name} cannot write visitor numbers`,
      Boolean(
        (
          await visits().insert({
            day: '2000-01-01',
            path: '/',
            source: run,
          })
        ).error,
      ),
    )
    const made = await client.rpc('count_visit', { page: `/${run}` })
    const counted = must(
      await admin.from('site_visits').select('path').eq('path', `/${run}`),
    )
    check(`${name} cannot count a made-up page`, !made.error && !counted.length)
    const bucket = client.storage.from('content-media')
    const attack = `${run}/attack.png`
    files.push(attack)
    check(
      `${name} cannot upload`,
      Boolean((await bucket.upload(attack, image, png)).error),
    )
    check(`${name} cannot list uploads`, !(await bucket.list(run)).data?.length)
    await bucket.remove([path])
    const kept = must(await admin.storage.from('content-media').list(run))
    check(
      `${name} cannot delete uploads`,
      kept.some((file) => file.name === 'owner.png'),
    )
  }

  const livePage = `/projects/${run}-live`
  for (const source of ['Google', run])
    must(
      await anon.rpc('count_visit', {
        page: livePage,
        came_from: source,
        new_visitor: true,
      }),
    )
  const counts = must(
    await owner.client
      .from('site_visits')
      .select('source,views,visitors')
      .eq('path', livePage)
      .order('source'),
  )
  check(
    'visits are counted and the owner can read them',
    counts.map((item) => Object.values(item).join()).join(' ') ===
      'Google,1,1 Other,1,1',
    ' ' + JSON.stringify(counts),
  )

  const signup = await anon.auth.signUp({
    email: `${run}-signup@example.com`,
    password: randomBytes(24).toString('hex'),
  })
  if (signup.data.user) users.push(signup.data.user.id)
  check('public sign-ups are disabled', Boolean(signup.error))

  const edited = await owner.client
    .from('content_items')
    .update({ slug: `${run}-edited` })
    .eq('id', hidden.id)
    .select()
  check('owner can edit content', edited.data?.length === 1)
  const removed = await owner.client
    .from('content_items')
    .delete()
    .eq('id', hidden.id)
    .select()
  check('owner can delete content', removed.data?.length === 1)
  const cleared = await media.remove([path])
  check('owner can delete an image', cleared.data?.length === 1)
} finally {
  // Every name includes this run's random id, so nothing else can match.
  await admin.from('site_visits').delete().like('path', `/projects/${run}-%`)
  await admin.from('content_items').delete().like('slug', `${run}-%`)
  if (files.length) await admin.storage.from('content-media').remove(files)
  for (const id of users) {
    await admin.from('admin_owner').delete().eq('user_id', id)
    await admin.auth.admin.deleteUser(id)
  }
}
console.log(failures ? `${failures} checks failed` : 'All checks passed')
process.exitCode = failures ? 1 : 0
