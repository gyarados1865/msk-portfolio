import { useEffect, useState } from 'react'
import { SocialLinks } from './SocialLinks'
import { usePageMotion, usePointerEffects } from '../lib/motion'
import { toggleTheme } from '../lib/theme'
import { spreadFrom } from '../lib/transition'
import { countVisit } from '../lib/visits'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

const links = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/projects', 'Projects'],
  ['/experience', 'Experience'],
  ['/certifications', 'Certifications'],
  ['/skills', 'Skills'],
  ['/contact', 'Contact'],
]

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    countVisit(pathname)
  }, [pathname])
  const main = usePageMotion(pathname)
  const glow = usePointerEffects()
  return (
    <div className="site-shell">
      <div className="page-glow" ref={glow} aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true" />
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header
        className="site-header"
        onKeyDown={(event) => {
          if (event.key === 'Escape') setMenuOpen(false)
        }}
      >
        <Link
          className="brand"
          to="/"
          onClick={() => setMenuOpen(false)}
          aria-label="Muhammad Sibtain Khan home"
        >
          MSK<span>.</span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          <span className="sr-only">Toggle menu</span>
          <span aria-hidden="true">{menuOpen ? 'Close' : 'Menu'}</span>
        </button>
        <nav
          id="primary-navigation"
          className={menuOpen ? 'primary-nav is-open' : 'primary-nav'}
          aria-label="Primary navigation"
        >
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          className="theme-toggle"
          type="button"
          onClick={(event) => spreadFrom(event.currentTarget, toggleTheme)}
          aria-label="Switch between light and dark mode"
          title="Light or dark mode"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <g className="sun">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </g>
            <path
              className="moon"
              d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"
            />
          </svg>
        </button>
      </header>
      <main id="content" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <Link
          className="owner-login"
          to="/admin"
          aria-label="Owner login"
          title="Owner login"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M13 2 4 14h7l-1 8 10-12h-7z" />
          </svg>
        </Link>
        <SocialLinks />
        <p className="footer-signoff">Muhammad Sibtain Khan</p>
      </footer>
    </div>
  )
}
