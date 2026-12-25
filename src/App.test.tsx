import { MemoryRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { CopyButton } from './components/CopyButton'
import {
  filterProjects,
  groupCertifications,
  validateContact,
} from './lib/content'

describe('portfolio application', () => {
  it('keeps unconfirmed profile and training details out of public pages', () => {
    const view = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    expect(view.container).not.toHaveTextContent(/Attock|BS Computer Science/i)
    fireEvent.click(view.getByRole('link', { name: 'Experience' }))
    expect(view.container).not.toHaveTextContent(/DecodeLabs/i)
    view.unmount()
  })

  it('hides the send button when delivery is unavailable', () => {
    vi.stubEnv('VITE_WEB3FORMS_ACCESS_KEY', '')
    try {
      const view = render(
        <MemoryRouter initialEntries={['/contact']}>
          <App />
        </MemoryRouter>,
      )
      expect(view.queryByRole('button', { name: /send message/i })).toBeNull()
      view.unmount()
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('navigates to the projects route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('link', { name: /view my work/i }))
    expect(
      screen.getByRole('heading', { name: 'Projects.' }),
    ).toBeInTheDocument()
  })

  it('filters projects by technology and status', () => {
    const sample = [
      {
        id: 'one',
        slug: 'one',
        name: 'One',
        category: 'Personal' as const,
        status: 'Completed' as const,
        summary: '',
        overview: '',
        problem: '',
        solution: '',
        features: [],
        stack: ['React'],
        contribution: '',
        screenshots: [],
        verified: true,
      },
    ]
    expect(
      filterProjects(sample, {
        category: '',
        technology: 'React',
        status: 'Completed',
      }),
    ).toHaveLength(1)
    expect(
      filterProjects(sample, { category: '', technology: 'Vue', status: '' }),
    ).toHaveLength(0)
  })

  it('groups certifications by issuer', () => {
    const item = {
      slug: 'fixture',
      id: 'one',
      title: 'One',
      issuer: 'Google' as const,
      completionDate: '',
      skills: [],
      verified: true,
    }
    expect(groupCertifications([item])).toEqual({ Google: [item] })
  })

  it('copies a credential code', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: async () => undefined },
    })
    render(<CopyButton value="ABC" />)
    fireEvent.click(screen.getByRole('button', { name: /copy code/i }))
    expect(
      await screen.findByRole('button', { name: /copied/i }),
    ).toBeInTheDocument()
  })

  it('validates contact form fields', () => {
    expect(
      validateContact({
        name: '',
        email: 'wrong',
        subject: '',
        message: 'short',
      }),
    ).toEqual({
      name: 'Name is required.',
      email: 'Enter a valid email address.',
      subject: 'Subject is required.',
      message: 'Message must be at least 10 characters.',
    })
  })
})
