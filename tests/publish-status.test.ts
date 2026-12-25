import { afterEach, expect, it, vi } from 'vitest'
import { builtAt, requestPublish, waitForBuild } from '../src/lib/publish'

const site = 'https://example.com'
const reply = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status })
afterEach(() => vi.unstubAllGlobals())

it('waits until a newer version of the site is live', async () => {
  const builds = ['one', 'one', 'two']
  const fetch = vi.fn(async () => reply({ builtAt: builds.shift() }))
  vi.stubGlobal('fetch', fetch)
  expect(await waitForBuild(site, 'one', { every: 0, tries: 5 })).toBe(true)
  expect(fetch).toHaveBeenCalledTimes(3)
})

it('does not claim an update while the site is old or unreachable', async () => {
  vi.stubGlobal('fetch', async () => reply({ builtAt: 'one' }))
  expect(await waitForBuild(site, 'one', { every: 0, tries: 2 })).toBe(false)
  vi.stubGlobal('fetch', async () => {
    throw new Error('offline')
  })
  expect(await builtAt(site)).toBe('')
  expect(await waitForBuild(site, 'one', { every: 0, tries: 2 })).toBe(false)
})

it('sends the owner session and reports publish errors', async () => {
  const fetch = vi.fn(async () => reply({ ok: true }))
  vi.stubGlobal('fetch', fetch)
  await requestPublish(site, 'token')
  expect(fetch).toHaveBeenCalledWith(site + '/api/publish', {
    method: 'POST',
    headers: { Authorization: 'Bearer token' },
  })
  vi.stubGlobal('fetch', async () =>
    reply({ error: 'Owner access required' }, 403),
  )
  await expect(requestPublish(site, 'token')).rejects.toThrow(
    'Owner access required',
  )
})
