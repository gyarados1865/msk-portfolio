/** Switches between dark and light, and remembers the choice. */
export function toggleTheme() {
  const root = document.documentElement
  const light = root.dataset.theme !== 'light'
  if (light) root.dataset.theme = 'light'
  else delete root.dataset.theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', light ? '#f6f7f1' : '#0b0d10')
  try {
    localStorage.setItem('theme', light ? 'light' : 'dark')
  } catch {
    // Storage can be blocked. The choice then lasts until the page closes.
  }
}
