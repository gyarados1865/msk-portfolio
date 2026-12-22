import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import './styles.css'

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
const root = document.getElementById('root')!
const canonical = document.querySelector<HTMLLinkElement>(
  'link[rel="canonical"]',
)
if (
  root.hasChildNodes() &&
  canonical &&
  new URL(canonical.href).pathname === location.pathname
) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
