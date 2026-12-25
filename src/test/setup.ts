import '@testing-library/jest-dom/vitest'

// Current Chrome returns a promise here, so the tests must too.
if (typeof window !== 'undefined')
  window.scrollTo = (() => Promise.resolve()) as typeof window.scrollTo
