import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { ProjectCard } from '../src/components/ProjectCard'

it("leaves a project's skills for its own page", () => {
  render(
    <MemoryRouter>
      <ProjectCard
        project={{
          id: 'p',
          slug: 'fixture',
          name: 'Test fixture',
          summary: 'Test summary',
          category: 'Personal',
          status: 'Completed',
          features: [],
          stack: ['Fixture skill'],
          contribution: '',
          screenshots: [],
          verified: true,
        }}
      />
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: 'Test fixture' })).toBeTruthy()
  expect(screen.queryByText('Fixture skill')).toBeNull()
})
