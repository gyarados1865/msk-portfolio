import { flushSync } from 'react-dom'
import { motionAllowed } from './motion'

const canAnimate = () =>
  typeof document.startViewTransition === 'function' && motionAllowed()

/** Spreads a change out as a circle from the button that was pressed. */
export function spreadFrom(button: Element, change: () => void) {
  if (!canAnimate()) return change()
  const box = button.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const reach = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  )
  const root = document.documentElement
  root.classList.add('spreading')
  const transition = document.startViewTransition(change)
  transition.ready
    .then(() =>
      root.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${reach}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 550,
          easing: 'ease-in-out',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    // The browser may skip the effect. The change itself still happens.
    .catch(() => undefined)
  transition.finished.finally(() => root.classList.remove('spreading'))
}

/** Moves each matching element from its old place to its new one. */
export function glide(selector: string, change: () => void) {
  if (!canAnimate()) return change()
  const items = [...document.querySelectorAll<HTMLElement>(selector)]
  items.forEach((item, index) => {
    item.style.viewTransitionName = `item-${index}`
  })
  const transition = document.startViewTransition(() => flushSync(change))
  transition.ready.catch(() => undefined)
  transition.finished.finally(() => {
    for (const item of items) item.style.viewTransitionName = ''
  })
}
