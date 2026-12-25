// Runs before the page is drawn, so a saved light mode does not flash dark.
try {
  if (localStorage.getItem('theme') === 'light') {
    document.documentElement.dataset.theme = 'light'
    document.querySelector('meta[name="theme-color"]').content = '#f6f7f1'
  }
} catch {
  // Storage can be blocked. The page then stays dark.
}
