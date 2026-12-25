import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SupabaseClient } from '@supabase/supabase-js'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { ContentEditor } from '../src/components/ContentEditor'
import { ExperienceEntry } from '../src/components/ExperienceEntry'
import { ImagePreview } from '../src/components/ImagePreview'
import { fromRows } from '../scripts/public-content'
import { gmailDraft } from '../src/lib/contact'
import { filterCertifications } from '../src/lib/content'
import { formatDay, formatPeriod, joinDate, toIsoDate } from '../src/lib/dates'
import { mediaPaths, slugify, toForm, toPayload } from '../src/lib/editor'
import { parseRow } from '../src/lib/rows'
import { ExperienceDetail } from '../src/pages/ExperienceDetailPage'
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
  setTransform: () => undefined,
  clearRect: () => undefined,
  translate: () => undefined,
  scale: () => undefined,
  rotate: () => undefined,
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
      kind="project"
      row={null}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  )
  await userEvent.type(screen.getByLabelText('Project name *'), 'Test Fixture')
  await userEvent.type(
    screen.getByLabelText('Skills used'),
    'One{enter}Two,one',
  )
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
      kind="project"
      row={null}
      onSaved={vi.fn()}
      onCancel={vi.fn()}
    />,
  )
  await userEvent.type(screen.getByLabelText('Project name *'), 'Fixture')
  await userEvent.click(screen.getByLabelText(/shown on my website/))
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(screen.getByRole('status')).toHaveTextContent(
    'Fill in: Category, Status, Short summary.',
  )
  expect(saved).not.toHaveBeenCalled()
})

it('hides a shown record when its confirmation is withdrawn and removes replaced images', async () => {
  const { client, saved, removed } = fakeClient()
  const onSaved = vi.fn()
  render(
    <ContentEditor
      client={client}
      kind="project"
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
  await userEvent.click(screen.getByLabelText(/shown on my website/))
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSaved).toHaveBeenCalled())
  expect(saved.mock.calls[0][0]).toMatchObject({
    is_published: false,
    payload: { note: 'kept', screenshots: [root + 'project/b.png'] },
  })
  expect(removed).toHaveBeenCalledWith(['project/a.png'])
})

HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '')
}

it('uploads images, rejects other files and cleans up on cancel', async () => {
  const { client, uploaded, removed } = fakeClient()
  const onCancel = vi.fn()
  render(
    <ContentEditor
      client={client}
      kind="project"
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
  const use = await screen.findByRole('button', { name: 'Use picture' })
  expect(uploaded).not.toHaveBeenCalled()
  expect(screen.getByText('Saved size: 1800 × 900 pixels')).toBeInTheDocument()
  await userEvent.click(use)
  expect(await screen.findByAltText('Screenshots 1')).toBeInTheDocument()
  expect(uploaded.mock.calls[0][0]).toMatch(/^project\/.+\.webp$/)

  // Skipping a picture uploads nothing.
  fireEvent.change(input, {
    target: { files: [new File(['x'], 'y.png', { type: 'image/png' })] },
  })
  await userEvent.click(
    within(await screen.findByRole('dialog')).getByRole('button', {
      name: 'Cancel',
    }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(uploaded).toHaveBeenCalledTimes(1)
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
  expect(formatPeriod('July 2026', '2026-08-20')).toBe('Jul 2026 — 20 Aug 2026')
  expect(formatPeriod('2026-07')).toBe('Jul 2026 — Present')
  expect(formatPeriod('2026-07-01')).toBe('1 Jul 2026 — Present')
})

it('joins date parts with an optional day', () => {
  expect(joinDate('2026', '07', '')).toBe('2026-07')
  expect(joinDate('2026', '07', '14')).toBe('2026-07-14')
  expect(joinDate('2026', '02', '31')).toBe('2026-02-28')
  expect(joinDate('', '', '')).toBe('')
  expect(toIsoDate(joinDate('2026', '', '14'))).toBe('')
  expect(toIsoDate(joinDate('', '07', '14'))).toBe('')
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
  // A date without a day only has to fit the other date's month.
  expect(
    parse({ startDate: '2026-07-14', endDate: '2026-07' }).item,
  ).toMatchObject({ startDate: '2026-07-14', endDate: '2026-07' })
  expect(() =>
    parse({ startDate: '2026-07-14', endDate: '2026-07-13' }),
  ).toThrow(/before the start/)
  expect(() => parse({ startDate: 'someday' })).toThrow(/invalid date/i)
  expect(parse({ photos: [root + 'a.webp'] }).item).toMatchObject({
    photos: [root + 'a.webp'],
    endDate: '',
  })
})

it('offers month and year lists, and hides the end while current', async () => {
  const { client, saved } = fakeClient()
  const onSaved = vi.fn()
  render(
    <ContentEditor
      client={client}
      kind="experience"
      row={{ ...entry, payload: { ...entry.payload, endDate: '2026-08-12' } }}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  )
  expect(screen.getByLabelText('Start date day')).toHaveValue('01')
  await userEvent.selectOptions(screen.getByLabelText('Start date day'), '')
  expect(screen.getByLabelText('End date day')).toHaveValue('12')
  expect(screen.getByLabelText('Start date month')).toHaveValue('07')
  expect(screen.getByLabelText('Start date year')).toHaveValue('2026')
  expect(screen.getByLabelText('Upload pictures')).toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText('End date month'), '')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(screen.getByRole('status')).toHaveTextContent(
    /both a month and a year/,
  )
  await userEvent.click(screen.getByLabelText('I currently work here'))
  expect(screen.queryByLabelText('End date month')).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSaved).toHaveBeenCalled())
  expect(saved.mock.calls[0][0].payload).toMatchObject({
    current: true,
    startDate: '2026-07',
    endDate: '',
  })
})

it('shows a draft once it is confirmed, but keeps a hidden record hidden', async () => {
  for (const [verified, shown] of [
    [false, true],
    [true, false],
  ]) {
    const { client, saved } = fakeClient()
    render(
      <ContentEditor
        client={client}
        kind="contact"
        row={{
          id: 'c',
          kind: 'contact',
          slug: 'contact',
          is_published: false,
          payload: { verified, email: 'fixture@example.com' },
        }}
        onSaved={vi.fn()}
        onCancel={vi.fn()}
      />,
    )
    if (!verified)
      await userEvent.click(screen.getByLabelText(/shown on my website/))
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(saved.mock.calls[0][0].is_published).toBe(shown)
    cleanup()
  }
})

it('builds the about, skills and contact pages from records', () => {
  const row = (kind: string, payload: object) => ({
    id: kind,
    kind,
    slug: kind,
    is_published: true,
    payload: { verified: true, ...payload },
  })
  const snapshot = fromRows([
    row('about', { bio: 'Fixture bio' }),
    row('skills', { frontend: ['React'], apis: ['REST'] }),
    row('contact', { email: 'a@example.com', whatsapp: '+92 300 1234567' }),
  ])
  expect(snapshot.profile).toMatchObject({ verified: true, bio: 'Fixture bio' })
  expect(snapshot.skills.map((skill) => skill.category)).toEqual([
    'Frontend',
    'APIs and Integrations',
  ])
  expect(snapshot.contact?.whatsapp).toBe('923001234567')
  expect(() => fromRows([row('contact', { email: 'nope' })])).toThrow(/email/)
  expect(() =>
    fromRows([row('contact', { email: 'a@example.com', whatsapp: '0300' })]),
  ).toThrow(/country code/)
})

it('opens experience details with every picture', () => {
  const parsed = parseRow({
    ...entry,
    payload: {
      ...entry.payload,
      highlights: 'Fixture highlight',
      photos: [root + 'a.webp', root + 'b.webp'],
    },
  })
  if (parsed.kind !== 'experience') throw new Error('Wrong kind')
  render(
    <MemoryRouter>
      <ExperienceEntry item={parsed.item} />
      <ExperienceDetail item={parsed.item} />
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('link', { name: 'Tester · Fixture' }),
  ).toHaveAttribute('href', '/experience/one')
  expect(screen.getAllByRole('button', { name: /enlarge/i })).toHaveLength(2)
  expect(screen.getByText('Fixture highlight')).toBeInTheDocument()
})

it('prepares a complete Gmail draft', () => {
  const url = new URL(
    gmailDraft('to@example.com', {
      name: 'Ana & Co',
      email: 'ana@example.com',
      organization: '',
      subject: 'Hello?',
      message: 'Line one\nLine two',
    }),
  )
  expect(url.origin).toBe('https://mail.google.com')
  expect(url.searchParams.get('to')).toBe('to@example.com')
  expect(url.searchParams.get('su')).toBe('Hello?')
  expect(url.searchParams.get('body')).toBe(
    'Line one\nLine two\n\nAna & Co\nana@example.com',
  )
})
