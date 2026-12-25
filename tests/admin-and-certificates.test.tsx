import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { CertificationCard } from '../src/components/CertificationCard'
import { parseRow } from '../src/lib/rows'
import AdminPage from '../src/pages/AdminPage'
import { CertificationDetail } from '../src/pages/CertificationDetailPage'

const { removed, supabase } = vi.hoisted(() => {
  const removed = vi.fn()
  const rows = [
    {
      id: 'p1',
      kind: 'project',
      slug: 'fixture',
      is_published: false,
      payload: { verified: false, name: 'Fixture project' },
    },
  ]
  const list = { order: () => list, data: rows, error: null }
  const removal = {
    eq: (_: string, id: string) => {
      removed(id)
      return removal
    },
    select: () => removal,
    single: async () => ({ data: {}, error: null }),
  }
  return {
    removed,
    supabase: {
      auth: {
        onAuthStateChange: (
          listen: (event: string, session: object) => void,
        ) => {
          setTimeout(() => listen('SIGNED_IN', { user: { id: 'owner' } }))
          return { data: { subscription: { unsubscribe: () => undefined } } }
        },
      },
      rpc: async () => ({ data: true, error: null }),
      from: () => ({ select: () => list, delete: () => removal }),
    },
  }
})
vi.mock('../src/lib/supabase', () => ({
  supabase,
  supabaseConfigured: true,
  openedFromPasswordEmail: false,
}))
beforeEach(() => {
  // jsdom does not implement modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
})
afterEach(cleanup)

it('asks inside the page before deleting', async () => {
  const browserConfirm = vi.spyOn(window, 'confirm')
  render(
    <MemoryRouter>
      <AdminPage />
    </MemoryRouter>,
  )
  const remove = await screen.findByRole('button', {
    name: 'Delete Fixture project',
  })
  await userEvent.click(remove)
  const dialog = screen.getByRole('dialog', { name: 'Delete Fixture project?' })
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(removed).not.toHaveBeenCalled()

  await userEvent.click(remove)
  await userEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }),
  )
  expect(removed).toHaveBeenCalledExactlyOnceWith('p1')
  expect(await screen.findByText(/^Deleted/)).toBeInTheDocument()
  expect(screen.queryByText('Fixture project')).toBeNull()
  expect(browserConfirm).not.toHaveBeenCalled()
})

it('opens certificate details with the badge', () => {
  const parsed = parseRow({
    id: 'c',
    kind: 'certification',
    slug: 'fixture',
    is_published: true,
    payload: {
      verified: true,
      title: 'Fixture certificate',
      issuer: 'Other',
      completionDate: '2026-01-02',
      badge: 'https://example.com/badge.webp',
      credentialId: 'ABC',
      verificationUrl: 'https://example.com/verify',
    },
  })
  if (parsed.kind !== 'certification') throw new Error('Wrong kind')
  render(
    <MemoryRouter>
      <CertificationCard cert={parsed.item} />
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('link', { name: 'Fixture certificate' }),
  ).toHaveAttribute('href', '/certifications/fixture')
  cleanup()
  render(
    <MemoryRouter>
      <CertificationDetail cert={parsed.item} />
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('button', { name: 'Enlarge Fixture certificate badge' }),
  ).toBeInTheDocument()
  expect(screen.getByText('ABC')).toBeInTheDocument()
  expect(
    screen.getByRole('link', { name: 'Verify credential' }),
  ).toHaveAttribute('href', 'https://example.com/verify')
})
