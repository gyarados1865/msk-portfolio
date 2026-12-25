import { expect, it } from 'vitest'
import { toggleTheme } from '../src/lib/theme'

it('switches between dark and light and remembers the choice', () => {
  toggleTheme()
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem('theme')).toBe('light')
  toggleTheme()
  expect(document.documentElement.dataset.theme).toBeUndefined()
  expect(localStorage.getItem('theme')).toBe('dark')
})
