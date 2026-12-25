import { useEffect, useState } from 'react'
import { glide } from './transition'

export type View = 'list' | 'grid'

/** How a page shows its cards. Each page remembers the visitor's choice. */
export function useView(page: string, usual: View) {
  const [view, setView] = useState(usual)
  useEffect(() => {
    // Read after the first draw, because the page's HTML is made in advance.
    try {
      const saved = localStorage.getItem('view-' + page)
      if (saved === 'list' || saved === 'grid') setView(saved)
    } catch {
      // Storage can be blocked. The usual view then stays.
    }
  }, [page])
  function choose(next: View) {
    if (next !== view) glide('.project-card, .cert-card', () => setView(next))
    try {
      localStorage.setItem('view-' + page, next)
    } catch {
      // The choice then lasts until the page closes.
    }
  }
  return [view, choose] as const
}
