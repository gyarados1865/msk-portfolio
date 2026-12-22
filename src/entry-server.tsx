import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
import { published, projects as allProjects } from './data/public'

export const projects = published(allProjects)
export function render(route: string) {
  return renderToString(
    <StaticRouter location={route}>
      <App />
    </StaticRouter>,
  )
}
