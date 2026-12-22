import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'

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
  return (
    <div className="site-shell">
      <header className="site-header">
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
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div>
          <p className="footer-signoff">Built with care.</p>
          <p className="muted">
            Content is published only after owner verification.
          </p>
        </div>
        <Link
          className="owner-login"
          to="/admin"
          aria-label="Owner login"
          title="Owner login"
        >
          ⌁
        </Link>
      </footer>
    </div>
  )
}
