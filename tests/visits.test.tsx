import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, expect, it, vi } from 'vitest'
import { VisitorStats } from '../src/components/VisitorStats'
import { sourceName, summarize, visitDay } from '../src/lib/visits'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.resetModules()
  localStorage.clear()
})

it('names where visitors came from', () => {
  const name = (referrer: string) => sourceName(referrer, 'me.example')
  expect(name('')).toBe('Direct')
  expect(name('https://me.example/about')).toBe('Direct')
  expect(name('https://www.google.com.pk/')).toBe('Google')
  expect(name('https://lnkd.in/x')).toBe('LinkedIn')
  expect(name('android-app://com.linkedin.android/')).toBe('LinkedIn')
  expect(name('https://l.instagram.com/')).toBe('Instagram')
  expect(name('https://notgithub.com/')).toBe('Other')
})

it('totals only the chosen days and fills quiet ones', () => {
  const now = Date.parse('2026-12-25T20:00:00Z')
  expect(visitDay(now)).toBe('2026-12-26')
  const row = (day: string, path: string, views: number, visitors: number) => ({
    day,
    path,
    views,
    visitors,
    source: 'Direct',
  })
  const result = summarize(
    [
      row('2026-12-26', '/', 3, 2),
      row('2026-12-24', '/about', 4, 1),
      row('2026-12-01', '/', 50, 50),
    ],
    7,
    now,
  )
  expect([result.views, result.visitors]).toEqual([7, 3])
  expect(result.daily.map((day) => day.views)).toEqual([0, 0, 0, 0, 4, 0, 3])
  expect(result.pages).toEqual([
    ['/about', 4],
    ['/', 3],
  ])
})

async function counter() {
  const send = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(
    () => Promise.reject(new Error('offline')),
  )
  vi.stubEnv('VITE_SUPABASE_URL', 'https://db.example')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'public')
  vi.stubGlobal('fetch', send)
  vi.stubGlobal('location', { hostname: 'me.example' })
  vi.resetModules()
  const visits = await import('../src/lib/visits')
  return {
    ...visits,
    sent: () => send.mock.calls.map(([, { body }]) => JSON.parse(String(body))),
  }
}

it('counts each page once and a visitor once a day', async () => {
  const { countVisit, sent } = await counter()
  countVisit('/')
  countVisit('/')
  countVisit('/about/')
  countVisit('/admin')
  expect(sent()).toEqual([
    { page: '/', came_from: 'Direct', new_visitor: true },
    { page: '/about', came_from: 'Direct', new_visitor: false },
  ])
})

it('does not count a device the owner signed in on', async () => {
  const { countVisit, markOwnerDevice, sent } = await counter()
  markOwnerDevice()
  countVisit('/')
  expect(sent()).toEqual([])
})

it('shows totals and changes the period', async () => {
  const visits = [
    { day: visitDay(), path: '/', source: 'Google', views: 5, visitors: 2 },
    {
      day: visitDay(Date.now() - 20 * 86_400_000),
      path: '/about',
      source: 'Direct',
      views: 30,
      visitors: 10,
    },
  ]
  const query = {
    select: () => query,
    gte: () => query,
    order: () => query,
    range: () => Promise.resolve({ data: visits, error: null }),
  }
  render(
    <VisitorStats
      client={{ from: () => query } as unknown as SupabaseClient}
    />,
  )
  expect((await screen.findByText('Page views')).nextSibling?.textContent).toBe(
    '35',
  )
  expect(screen.getByText('About')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '7 days' }))
  expect(screen.getByText('Page views').nextSibling?.textContent).toBe('5')
  expect(screen.queryByText('About')).toBeNull()
})
