import { expect, it } from 'vitest'
import { fromRows } from '../scripts/public-content'

const example = {
  id: 'example',
  kind: 'project',
  slug: 'example',
  is_published: true,
  payload: {
    verified: true,
    name: 'Test fixture',
    summary: 'Test summary',
    category: 'Academic',
    status: 'Completed',
    privateNote: 'do not publish',
  },
}

it('only includes explicitly published and verified Supabase rows', () => {
  const snapshot = fromRows([
    { ...example, is_published: false },
    { ...example, payload: { ...example.payload, verified: false } },
    { ...example, payload: { ...example.payload, verified: 'true' } },
    example,
  ])
  expect(snapshot.projects).toHaveLength(1)
  expect(snapshot.projects[0].slug).toBe('example')
  expect(snapshot.projects[0]).not.toHaveProperty('privateNote')
})

it('rejects unsafe outbound links before deployment', () => {
  expect(() =>
    fromRows([
      {
        ...example,
        payload: { ...example.payload, liveUrl: 'javascript:void(0)' },
      },
    ]),
  ).toThrow(/invalid public link/i)
})
