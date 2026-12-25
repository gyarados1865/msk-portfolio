import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SupabaseClient } from '@supabase/supabase-js'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { ContentEditor } from '../src/components/ContentEditor'
import { ImagePreview } from '../src/components/ImagePreview'
import { filterCertifications } from '../src/lib/content'
import { mediaPaths, slugify, toForm, toPayload } from '../src/lib/editor'
import { ProjectDetail } from '../src/pages/ProjectDetailPage'
import type { Certification, Project } from '../src/types/content'

afterEach(cleanup)
const root = 'https://test.supabase.co/storage/v1/object/public/content-media/'

function fakeClient() {
  const saved = vi.fn()
  const removed = vi.fn().mockResolvedValue({ error: null })
  const uploaded = vi.fn().mockResolvedValue({ error: null })
  const write = (record: object) => {
    saved(record)
    const chain = {
      eq: () => chain,
      select: () => chain,
      single: async () => ({ data: { id: 'new', ...record }, error: null }),
    }
    return chain
  }
  const client = {
    from: () => ({ insert: write, update: write }),
    storage: {
      from: () => ({
        upload: uploaded,
        remove: removed,
        getPublicUrl: (path: string) => ({ data: { publicUrl: root + path } }),
      }),
    },
  } as unknown as SupabaseClient
  return { client, saved, removed, uploaded }
}

it('saves an unconfirmed draft as private', async () => {
  const { client, saved } = fakeClient()
  const onSaved = vi.fn()
  render(
    <ContentEditor
      client={client}
      row={null}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  )
  await userEvent.type(screen.getByLabelText('Name *'), 'Test Fixture')
  await userEvent.type(screen.getByLabelText(/^Technologies/), 'One{enter}Two')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSaved).toHaveBeenCalled())
  expect(saved.mock.calls[0][0]).toMatchObject({
    slug: 'test-fixture',
    is_published: false,
    payload: { verified: false, name: 'Test Fixture', stack: ['One', 'Two'] },
  })
})

it('will not confirm a record with missing required facts', async () => {
  const { client, saved } = fakeClient()
  render(
    <ContentEditor
      client={client}
      row={null}
      onSaved={vi.fn()}
      onCancel={vi.fn()}
    />,
  )
  await userEvent.type(screen.getByLabelText('Name *'), 'Fixture')
  await userEvent.click(screen.getByRole('checkbox'))
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(screen.getByRole('status')).toHaveTextContent(/missing summary/i)
  expect(saved).not.toHaveBeenCalled()
})

it('hides a shown record when its confirmation is withdrawn and removes replaced images', async () => {
  const { client, saved, removed } = fakeClient()
  const onSaved = vi.fn()
  render(
    <ContentEditor
      client={client}
      row={{
        id: 'one',
        kind: 'project',
        slug: 'one',
        is_published: true,
        payload: {
          verified: true,
          name: 'One',
          note: 'kept',
          screenshots: [root + 'project/a.png', root + 'project/b.png'],
        },
      }}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Remove image 1' }))
  await userEvent.click(screen.getByRole('checkbox'))
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSaved).toHaveBeenCalled())
  expect(saved.mock.calls[0][0]).toMatchObject({
    is_published: false,
    payload: { note: 'kept', screenshots: [root + 'project/b.png'] },
  })
  expect(removed).toHaveBeenCalledWith(['project/a.png'])
})

it('uploads images, rejects other files and cleans up on cancel', async () => {
  const { client, uploaded, removed } = fakeClient()
  const onCancel = vi.fn()
  render(
    <ContentEditor
      client={client}
      row={null}
      onSaved={vi.fn()}
      onCancel={onCancel}
    />,
  )
  const input = screen.getByLabelText('Upload screenshots')
  fireEvent.change(input, {
    target: { files: [new File(['x'], 'x.svg', { type: 'image/svg+xml' })] },
  })
  expect(await screen.findByText(/x\.svg: use a PNG/)).toBeInTheDocument()
  expect(uploaded).not.toHaveBeenCalled()
  fireEvent.change(input, {
    target: { files: [new File(['x'], 'x.png', { type: 'image/png' })] },
  })
  expect(await screen.findByAltText('Screenshots 1')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  await waitFor(() => expect(onCancel).toHaveBeenCalled())
  expect(removed).toHaveBeenCalledWith([uploaded.mock.calls[0][0]])
})

it('converts records to form values and back', () => {
  const payload = { title: 'T', skills: ['A', 'B'], badge: root + 'x/y.png' }
  const values = toForm('certification', payload)
  expect(toPayload('certification', values)).toMatchObject(payload)
  expect(mediaPaths('certification', payload)).toEqual(['x/y.png'])
  expect(
    mediaPaths('certification', { badge: 'https://elsewhere.test/a.png' }),
  ).toEqual([])
  expect(slugify('  C# & .NET App! ')).toBe('c-net-app')
})

it('filters certifications by title, issuer, topic and year', () => {
  const item: Certification = {
    id: 'one',
    title: 'Cloud basics',
    issuer: 'Google',
    completionDate: '2026-03-01',
    skills: ['Cloud'],
    verified: true,
  }
  const none = { query: '', issuer: '', topic: '', year: '' }
  expect(
    filterCertifications([item], {
      query: 'cloud',
      issuer: 'Google',
      topic: 'Cloud',
      year: '2026',
    }),
  ).toHaveLength(1)
  for (const filter of [
    { query: 'x' },
    { issuer: 'Other' },
    { topic: 'x' },
    { year: '2025' },
  ])
    expect(filterCertifications([item], { ...none, ...filter })).toEqual([])
})

const project: Project = {
  id: 'one',
  slug: 'one',
  name: 'Fixture',
  category: 'Personal',
  status: 'Completed',
  summary: 'Summary',
  overview: 'Overview text',
  problem: '',
  solution: '',
  features: ['Feature one'],
  stack: [],
  contribution: '',
  screenshots: [root + 'a.png'],
  githubUrl: 'https://github.com/example/example',
  liveUrl: '',
  verified: true,
}

it('shows only the project details that exist', () => {
  render(
    <MemoryRouter>
      <ProjectDetail project={project} />
    </MemoryRouter>,
  )
  expect(screen.getByText('Feature one')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /view on github/i })).toHaveAttribute(
    'href',
    project.githubUrl,
  )
  expect(screen.queryByRole('link', { name: /live site/i })).toBeNull()
  expect(screen.queryByRole('heading', { name: 'Problem' })).toBeNull()
})

it('opens an image preview', async () => {
  const open = vi.fn()
  HTMLDialogElement.prototype.showModal = open
  render(<ImagePreview src={root + 'a.png'} alt="Fixture" />)
  await userEvent.click(screen.getByRole('button', { name: 'Enlarge Fixture' }))
  expect(open).toHaveBeenCalled()
})
