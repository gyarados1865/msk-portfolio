import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SupabaseClient } from '@supabase/supabase-js'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { ContentEditor } from '../src/components/ContentEditor'
import { ImagePreview } from '../src/components/ImagePreview'
import { filterCertifications } from '../src/lib/content'
import { formatDay, formatPeriod, toIsoDate } from '../src/lib/dates'
import { mediaPaths, slugify, toForm, toPayload } from '../src/lib/editor'
import { parseRow } from '../src/lib/rows'
import { ProjectDetail } from '../src/pages/ProjectDetailPage'
import type { Certification, Project } from '../src/types/content'

// jsdom cannot decode pictures. The real step is checked in a browser.
vi.stubGlobal('createImageBitmap', async () => ({
  width: 3600,
  height: 1800,
  close: () => undefined,
}))
const draw = vi.fn()
HTMLCanvasElement.prototype.getContext = (() => ({
  drawImage: draw,
})) as unknown as typeof HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.toBlob = (done) =>
  done(new Blob(['x'], { type: 'image/webp' }))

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
  expect(screen.getByRole('status')).toHaveTextContent(
    'Fill in: Category, Status, Summary.',
  )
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
  expect(uploaded.mock.calls[0][0]).toMatch(/^project\/.+\.webp$/)
  expect(draw.mock.calls[0].slice(3)).toEqual([1800, 900])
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

it('reads picker dates and earlier month text', () => {
  expect(toIsoDate('2026-07-14')).toBe('2026-07-14')
  expect(toIsoDate('July 2026')).toBe('2026-07-01')
  expect(toIsoDate('Aug 2026')).toBe('2026-08-01')
  expect(toIsoDate('2026-02-31')).toBe('')
  expect(toIsoDate('soon')).toBe('')
  expect(formatDay('2026-03-01')).toBe('1 Mar 2026')
  expect(formatPeriod('July 2026', '2026-08-20')).toBe('Jul 2026 — Aug 2026')
  expect(formatPeriod('2026-07-01')).toBe('Jul 2026 — Present')
})

const entry = {
  id: 'one',
  slug: 'one',
  kind: 'experience',
  is_published: true,
  payload: {
    verified: true,
    organization: 'Fixture',
    role: 'Tester',
    startDate: '2026-07-01',
  },
}
it('rejects unusable dates and accepts pictures for experience', () => {
  const parse = (extra: object) =>
    parseRow({ ...entry, payload: { ...entry.payload, ...extra } })
  expect(() => parse({ endDate: '2026-06-01' })).toThrow(/before the start/)
  expect(() => parse({ startDate: 'someday' })).toThrow(/invalid date/i)
  expect(parse({ photos: [root + 'a.webp'] }).item).toMatchObject({
    photos: [root + 'a.webp'],
    endDate: '',
  })
})

it('offers date pickers and picture upload for experience', async () => {
  const { client } = fakeClient()
  render(
    <ContentEditor
      client={client}
      row={entry}
      onSaved={vi.fn()}
      onCancel={vi.fn()}
    />,
  )
  const start = screen.getByLabelText(/^Start date/)
  const end = screen.getByLabelText(/^End date/)
  expect(start).toHaveAttribute('type', 'date')
  expect(start).toHaveValue('2026-07-01')
  expect(end).toHaveAttribute('min', '2026-07-01')
  expect(screen.getByLabelText('Upload pictures')).toBeInTheDocument()
  expect(screen.getByLabelText('Upload logo')).toBeInTheDocument()
})
