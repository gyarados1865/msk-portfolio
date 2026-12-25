import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
import {
  certifications as allCertifications,
  experience as allExperience,
  published,
  projects as allProjects,
} from './data/public'

export const projects = published(allProjects)
export const certifications = published(allCertifications)
export const experience = published(allExperience)
export function render(route: string) {
  return renderToString(
    <StaticRouter location={route}>
      <App />
    </StaticRouter>,
  )
}
