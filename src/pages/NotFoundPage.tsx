import { Link } from 'react-router-dom'
import { RouteMeta } from '../components/RouteMeta'

export function NotFoundPage() {
  return (
    <div className="page-container page-top not-found">
      <RouteMeta
        title="Page not found — Muhammad Sibtain Khan"
        noindex
        description="The requested page could not be found."
      />
      <p className="eyebrow">404</p>
      <h1>That page wandered off.</h1>
      <p className="lede">
        The link may be old, or the page has not been published yet.
      </p>
      <Link className="button button-primary" to="/">
        Back home
      </Link>
    </div>
  )
}
