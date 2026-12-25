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

function motionAllowed() {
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
