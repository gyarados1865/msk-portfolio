import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { ViewSwitch } from '../src/components/ViewSwitch'
import { useView } from '../src/lib/view'

afterEach(cleanup)
function Page() {
  const [view, setView] = useView('sample', 'grid')
  return <ViewSwitch view={view} onChange={setView} />
}

it('changes the view and remembers it', async () => {
  render(<Page />)
  const pressed = (name: string) =>
    screen.getByRole('button', { name }).getAttribute('aria-pressed')
  expect(pressed('Grid view')).toBe('true')
  await userEvent.click(screen.getByRole('button', { name: 'List view' }))
  expect(pressed('List view')).toBe('true')
  cleanup()
  render(<Page />)
  expect(pressed('List view')).toBe('true')
  expect(pressed('Grid view')).toBe('false')
})
