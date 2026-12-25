import { useEffect, useRef } from 'react'

const revealed = [
  '.display-small',
  '.project-card',
  '.cert-card',
  '.skill-card',
  '.skill-cloud span',
  '.timeline article',
  '.screenshot-grid > *',
  '.detail-grid > *',
  '.about-grid > *',
  '.cta-band',
].join(',')
const ease = 'cubic-bezier(0.2, 0.7, 0.2, 1)'

export function motionAllowed() {
  return (
    typeof IntersectionObserver === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Fades the page in after navigation, then reveals items as they scroll into
 * view. Items are hidden by script only, so nothing is lost without it.
 */
export function usePageMotion(pathname: string) {
  const main = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)
  useEffect(() => {
    const element = main.current
    if (!element || !motionAllowed()) return
    if (lastPath.current !== pathname) {
      lastPath.current = pathname
      element.animate(
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: ease },
      )
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, index) => {
            observer.unobserve(target)
            target.removeAttribute('data-waiting')
            target.animate(
              [
                { opacity: 0, transform: 'translateY(28px)' },
                { opacity: 1, transform: 'none' },
              ],
              {
                duration: 620,
                delay: Math.min(index, 6) * 80,
                easing: ease,
                fill: 'backwards',
              },
            )
          })
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    const items = [...element.querySelectorAll(revealed)].filter(
      (item) => item.getBoundingClientRect().top > window.innerHeight * 0.92,
    )
    for (const item of items) {
      item.setAttribute('data-waiting', '')
      observer.observe(item)
    }
    return () => {
      observer.disconnect()
      for (const item of items) item.removeAttribute('data-waiting')
    }
  }, [pathname])
  return main
}

/** Lets the portrait follow a mouse slightly. Touch screens are unaffected. */
export function followPointer(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || !motionAllowed()) return
  const box = event.currentTarget.getBoundingClientRect()
  const { style } = event.currentTarget
  style.setProperty(
    '--x',
    ((event.clientX - box.left) / box.width - 0.5).toFixed(3),
  )
  style.setProperty(
    '--y',
    ((event.clientY - box.top) / box.height - 0.5).toFixed(3),
  )
}
export function resetPointer(event: React.PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty('--x', '0')
  event.currentTarget.style.setProperty('--y', '0')
}

const cards = '.project-card, .skill-card, .cert-card, .timeline .entry'

/**
 * Follows the mouse across the whole page: cards tilt and light up under it,
 * buttons lean towards it, and a soft glow trails behind. One listener does
 * this for every page. Touch screens are unaffected.
 */
export function usePointerEffects() {
  const glow = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!motionAllowed()) return
    let frame = 0
    let last: PointerEvent | undefined
    let active: HTMLElement[] = []
    function clear(element: HTMLElement) {
      for (const name of ['--tilt-x', '--tilt-y', '--pull-x', '--pull-y'])
        element.style.removeProperty(name)
    }
    function update() {
      frame = 0
      if (!last) return
      const { clientX, clientY, target } = last
      glow.current?.style.setProperty(
        'transform',
        `translate(${clientX}px, ${clientY}px)`,
      )
      glow.current?.setAttribute('data-on', '')
      const at = target instanceof Element ? target : null
      const card = at?.closest<HTMLElement>(cards)
      const button = at?.closest<HTMLElement>('.button')
      const next = [card, button].filter((item) => item != null)
      for (const item of active) if (!next.includes(item)) clear(item)
      active = next
      if (card) {
        const box = card.getBoundingClientRect()
        const x = (clientX - box.left) / box.width
        const y = (clientY - box.top) / box.height
        // Wide cards tilt less, or their edges would move too far.
        const most = Math.min(7, 2200 / box.width)
        const { style } = card
        style.setProperty('--light-x', (x * 100).toFixed(1) + '%')
        style.setProperty('--light-y', (y * 100).toFixed(1) + '%')
        style.setProperty('--tilt-x', ((0.5 - y) * most).toFixed(2) + 'deg')
        style.setProperty('--tilt-y', ((x - 0.5) * most).toFixed(2) + 'deg')
      }
      if (button) {
        const box = button.getBoundingClientRect()
        const { style } = button
        style.setProperty(
          '--pull-x',
          (((clientX - box.left) / box.width - 0.5) * 10).toFixed(1) + 'px',
        )
        style.setProperty(
          '--pull-y',
          (((clientY - box.top) / box.height - 0.5) * 8).toFixed(1) + 'px',
        )
      }
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      last = event
      if (!frame) frame = requestAnimationFrame(update)
    }
    function leave() {
      last = undefined
      active.forEach(clear)
      active = []
      glow.current?.removeAttribute('data-on')
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      leave()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])
  return glow
}
