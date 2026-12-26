import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { fromRows } from '../scripts/public-content'
import { EditorField } from '../src/components/EditorField'
import { buildRecord, fieldsOf, pinChoices, toForm } from '../src/lib/editor'
import { homeProjects, homeSkills, togglePin } from '../src/lib/pins'
import type { Row } from '../src/lib/rows'

const project = (id: string, pinned = false): Row => ({
  id,
  kind: 'project',
  slug: id,
  is_published: true,
  payload: {
    verified: true,
    name: id,
    summary: 'Test',
    category: 'Personal',
    status: 'Completed',
    pinned,
  },
})
const skills = (payload: object): Row => ({
  id: 's',
  kind: 'skills',
  slug: 'skills',
  is_published: true,
  payload: { verified: true, ...payload },
})
const names = (items: { name: string }[]) => items.map(({ name }) => name)
const projectsOf = (rows: Row[]) => names(homeProjects(fromRows(rows).projects))
const skillsOf = (row: Row) => names(homeSkills(fromRows([row]).skills))

it('shows pinned projects first and fills up with the newest', () => {
  const rows = ['e', 'd', 'c', 'b', 'a'].map((id) => project(id))
  expect(projectsOf(rows)).toEqual(['e', 'd', 'c'])
  rows[4] = project('a', true)
  expect(projectsOf(rows)).toEqual(['a', 'e', 'd'])
  rows[2] = project('c', true)
  rows[3] = project('b', true)
  expect(projectsOf(rows)).toEqual(['c', 'b', 'a'])
})

it('shows pinned skills first and fills up with the newest', () => {
  const tools = ['1', '2', '3', '4', '5', '6', '7']
  expect(skillsOf(skills({ tools }))).toEqual(tools.slice(0, 6))
  expect(
    skillsOf(skills({ tools, newest: ['6', '7'], pinned: ['5', '7'] })),
  ).toEqual(['5', '7', '6', '1', '2', '3'])
  expect(skillsOf(skills({ tools: ['1'], apis: ['1', '2'] }))).toEqual([
    '1',
    '2',
  ])
})

it('remembers new skills and forgets pins of removed ones', () => {
  const row = skills({
    tools: ['Git', 'Figma'],
    pinned: ['Git', 'Figma'],
    newest: ['Figma'],
  })
  const values = { ...toForm('skills', row.payload), tools: 'Git\nDocker' }
  const saved = buildRecord('skills', row, {
    values,
    slug: 'skills',
    verified: true,
  })
  expect(saved.payload).toMatchObject({ pinned: ['Git'], newest: ['Docker'] })
})

it('keeps edits from another device and stops at three pins', async () => {
  const save = vi.fn(async (id: string, payload: object) => ({
    data: { ...project(id), payload },
    error: null,
  }))
  const load = (rows: Row[]) => async () => ({ data: rows, error: null })
  const newer = project('a')
  newer.payload.summary = 'Edited on the phone'
  const result = await togglePin(project('a'), {
    load: load([newer, project('b', true), project('c', true)]),
    save,
  })
  expect(save).toHaveBeenCalledWith('a', { ...newer.payload, pinned: true })
  expect(result.row?.payload.pinned).toBe(true)

  save.mockClear()
  const full = [project('b', true), project('c', true), project('d', true)]
  const refused = await togglePin(project('a'), {
    load: load([project('a'), ...full]),
    save,
  })
  expect(save).not.toHaveBeenCalled()
  expect(refused.note).toContain('Unpin one of them first')
  await togglePin(full[0], { load: load(full), save })
  expect(save).toHaveBeenCalledWith('b', { ...full[0].payload, pinned: false })
})

it('lets the owner pin six skills in the form', async () => {
  const field = fieldsOf('skills').find(({ type }) => type === 'pins')!
  const choices = pinChoices({ tools: 'A\nB\nC\nD', apis: 'E\nF\nG' })
  function Form() {
    const [value, setValue] = useState('Removed')
    return (
      <EditorField
        field={field}
        value={value}
        busy={false}
        suggestions={choices}
        onChange={setValue}
        onUpload={() => undefined}
      />
    )
  }
  render(<Form />)
  const button = (name: string) => screen.getByRole('button', { name })
  for (const name of 'ABCDEF') await userEvent.click(button(name))
  expect(button('F')).toHaveAttribute('aria-pressed', 'true')
  expect(button('G')).toBeDisabled()
  await userEvent.click(button('A'))
  expect(button('G')).toBeEnabled()
})
