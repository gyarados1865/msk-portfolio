import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { URL, pathToFileURL } from 'node:url'
import { build, loadEnv, loadConfigFromFile } from 'vite'
import { cwd } from 'node:process'

// Reuse a single snapshot for the client and HTML even during a publish.
const { config } = await loadConfigFromFile({
  command: 'build',
  mode: 'production',
})
await build({ ...config, configFile: false })
const serverDir = join(cwd(), 'node_modules/.tmp/portfolio-ssr')
await build({
  configFile: false,
  define: config.define,
  esbuild: { jsx: 'automatic' },
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: serverDir,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { render, projects, experience, certifications } = await import(
  pathToFileURL(join(serverDir, 'render.mjs')).href
)
const env = loadEnv('production', cwd(), [
  'VITE_SITE_URL',
  'VERCEL_PROJECT_PRODUCTION_URL',
  'VERCEL_URL',
])
const domain = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
const origin = new URL(
  env.VITE_SITE_URL || (domain ? 'https://' + domain : 'http://localhost:4173'),
).origin
if (!origin.startsWith('https://') && !origin.startsWith('http://localhost:'))
  throw new Error('Set VITE_SITE_URL to a public HTTPS origin.')
function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const root = join(cwd(), 'dist')
const shell = await readFile(join(root, 'index.html'), 'utf8')
const routes = {
  '/': ['Muhammad Sibtain Khan — Portfolio', 'Software development portfolio.'],
  '/about': ['About — Muhammad Sibtain Khan', 'About Muhammad Sibtain Khan.'],
  '/projects': [
    'Projects — Muhammad Sibtain Khan',
    'Selected software projects.',
  ],
  '/experience': [
    'Experience — Muhammad Sibtain Khan',
    'Experience and training.',
  ],
  '/certifications': [
    'Certifications — Muhammad Sibtain Khan',
    'Certificates and credentials.',
  ],
  '/skills': ['Skills — Muhammad Sibtain Khan', 'Software development skills.'],
  '/contact': [
    'Contact — Muhammad Sibtain Khan',
    'Contact Muhammad Sibtain Khan.',
  ],
  '/admin': ['Owner login — Muhammad Sibtain Khan', 'Owner administration.'],
}
for (const project of projects) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug))
    throw new Error('Invalid published project slug')
  routes['/projects/' + project.slug] = [
    project.name + ' — Muhammad Sibtain Khan',
    project.summary,
  ]
}

for (const item of experience)
  routes['/experience/' + item.slug] = [
    item.role + ' at ' + item.organization + ' — Muhammad Sibtain Khan',
    item.role + ' at ' + item.organization + '.',
  ]

for (const cert of certifications)
  routes['/certifications/' + cert.slug] = [
    cert.title + ' — Muhammad Sibtain Khan',
    cert.title + ', issued by ' + cert.issuer + '.',
  ]

const urls = Object.keys(routes)
  .filter((route) => route !== '/admin')
  .map((route) => '<url><loc>' + origin + route + '</loc></url>')
await writeFile(
  join(root, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join('\n') +
    '\n</urlset>\n',
)
await writeFile(
  join(root, 'robots.txt'),
  'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ' +
    origin +
    '/sitemap.xml\n',
)
// Lets the owner editor and app see when a new version is live.
await writeFile(
  join(root, 'build.json'),
  JSON.stringify({ builtAt: new Date().toISOString() }),
)
// Vercel serves this file with a real 404 status for unknown addresses.
await writeFile(
  join(root, '404.html'),
  shell
    .replace(/<title>.*?<\/title>/, '<title>Page not found</title>')
    .replace(
      '</head>',
      '<meta name="robots" content="noindex,nofollow" /></head>',
    ),
)
for (const [route, [title, description]] of Object.entries(routes)) {
  const outputPath =
    route === '/'
      ? join(root, 'index.html')
      : join(root, route.slice(1), 'index.html')

  const url = origin + route
  const tags = [
    '<title>' + escapeHtml(title) + '</title>',
    '<meta name="description" content="' + escapeHtml(description) + '" />',
    '<meta property="og:title" content="' + escapeHtml(title) + '" />',
    '<meta property="og:description" content="' +
      escapeHtml(description) +
      '" />',
    '<meta property="og:url" content="' + url + '" />',
    '<meta property="og:image" content="' +
      origin +
      '/images/social-preview.jpg" />',
    '<link rel="canonical" href="' + url + '" />',
    route === '/admin'
      ? '<meta name="robots" content="noindex,nofollow" />'
      : '',
  ]
  const html = shell
    .replace(
      /<title>.*?<\/title>|<meta\s+(?:name="description"|property="og:(?:title|description)")[^>]*>/g,
      '',
    )
    .replace('</head>', () => tags.join('\n') + '</head>')
    .replace(
      '<div id="root"></div>',
      () =>
        // The owner editor only runs in the browser.
        '<div id="root">' +
        (route === '/admin' ? '' : render(route)) +
        '</div>',
    )
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, html)
}
