import { expect, it, vi } from 'vitest'
import type { Row } from '../src/lib/rows'
import { addSkills, syncSkills } from '../src/lib/skills'

const role = (technologies: string[], verified = true) =>
  ({
    id: 'e',
    kind: 'experience',
    slug: 'e',
    is_published: verified,
    payload: { verified, technologies },
  }) as Row
const skills = {
  id: 's',
  kind: 'skills',
  slug: 'skills',
  is_published: false,
  payload: { verified: true, backend: ['Node.js'], note: 'kept' },
} as Row

it('adds only missing skills, each to its group', () => {
  const result = addSkills(
    'experience',
    role(['nodejs', 'React', 'C#', 'C', 'react', 'Figma', 'React Native'])
      .payload,
    skills,
  )
  expect(result?.added).toEqual(['React', 'C#', 'C', 'Figma', 'React Native'])
  expect(result?.payload).toEqual({
    verified: true,
    note: 'kept',
    backend: ['Node.js'],
    frontend: ['React'],
    languages: ['C#', 'C'],
    tools: ['Figma'],
    mobile: ['React Native'],
    newest: ['Figma', 'C', 'C#', 'React Native', 'React'],
  })
  expect(
    addSkills('project', { verified: true, stack: ['Java'] }, null)?.added,
  ).toEqual(['Java'])
})

it('does not repeat a skill that is written differently', () => {
  const current = { payload: { tools: ['Swagger'], backend: ['Prisma'] } }
  const stack = ['Swagger API', 'Prisma ORM', 'prisma']
  expect(
    addSkills('project', { verified: true, stack }, current),
  ).toBeUndefined()
})

it('ignores drafts and records that are not roles or projects', () => {
  expect(addSkills('project', { stack: ['Java'] }, null)).toBeUndefined()
  expect(
    addSkills('certification', { verified: true, skills: ['Java'] }, null),
  ).toBeUndefined()
})

it('updates the newest record without showing it, or creates one', async () => {
  const save = vi.fn(async (id?: string, record?: object) => ({
    data: { ...skills, id: id ?? 'new', ...record },
    error: null,
  }))
  const result = await syncSkills(role(['React']), {
    load: async () => ({ data: skills, error: null }),
    save,
  })
  expect(save.mock.calls[0]).toEqual([
    's',
    {
      payload: {
        ...skills.payload,
        frontend: ['React'],
        newest: ['React'],
      },
    },
  ])
  expect(result.row?.is_published).toBe(false)
  expect(result.note).toContain('Added to Skills: React.')
  await syncSkills(role(['React']), {
    load: async () => ({ data: null, error: null }),
    save,
  })
  expect(save.mock.calls[1]).toEqual([
    undefined,
    {
      kind: 'skills',
      slug: 'skills',
      payload: { frontend: ['React'], newest: [], verified: true },
      is_published: true,
    },
  ])
})

it('never overwrites skills that could not be read', async () => {
  const save = vi.fn()
  const result = await syncSkills(role(['React']), {
    load: async () => ({ data: null, error: { message: 'offline' } }),
    save,
  })
  expect(save).not.toHaveBeenCalled()
  expect(result.note).toContain('could not be added')
})
