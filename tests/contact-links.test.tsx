import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { SocialLinks } from '../src/components/SocialLinks'
import { ContactPage } from '../src/pages/ContactPage'
import { parseRow } from '../src/lib/rows'

const { data } = vi.hoisted(() => ({ data: { contact: null as unknown } }))
vi.mock('../src/data/public', () => ({
  profile: {},
  get contact() {
    return data.contact
  },
}))
afterEach(cleanup)

function show(payload: object) {
  const parsed = parseRow({
    id: 'c',
    kind: 'contact',
    slug: 'contact',
    is_published: true,
    payload: { verified: true, email: 'fixture@gmail.com', ...payload },
  })
  data.contact = parsed.item
  render(
    <MemoryRouter>
      <ContactPage />
      <SocialLinks />
    </MemoryRouter>,
  )
}
const names = () =>
  within(screen.getByRole('list', { name: 'Contact links' }))
    .getAllByRole('link')
    .map((link) => link.textContent)

it('shows only the contact links that were added', () => {
  show({})
  expect(names()).toEqual(['Gmail'])
  expect(screen.queryByText('Message on WhatsApp')).toBeNull()
})

it('shows every contact link in the footer and on the contact page', () => {
  show({
    whatsapp: '+92 300 1234567',
    linkedinUrl: 'https://linkedin.com/in/fixture',
    githubUrl: 'https://github.com/fixture',
    instagramUrl: 'https://instagram.com/fixture',
  })
  expect(names()).toEqual([
    'Gmail',
    'WhatsApp',
    'LinkedIn',
    'GitHub',
    'Instagram',
  ])
  expect(
    screen.getByRole('link', { name: 'Message on WhatsApp' }),
  ).toHaveAttribute('href', 'https://wa.me/923001234567')
  for (const [name, href] of [
    ['LinkedIn', 'https://linkedin.com/in/fixture'],
    ['GitHub', 'https://github.com/fixture'],
    ['Instagram', 'https://instagram.com/fixture'],
  ]) {
    const links = screen.getAllByRole('link', { name })
    expect(links).toHaveLength(2)
    for (const link of links) expect(link).toHaveAttribute('href', href)
  }
})
