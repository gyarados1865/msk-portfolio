import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../dist')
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
}

for (const [route, [title, description]] of Object.entries(routes)) {
  const outputPath =
    route === '/'
      ? join(root, 'index.html')
      : join(root, route.slice(1), 'index.html')
  const html = shell
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="description" content=".*?" \/>/,
      `<meta name="description" content="${description}" />`,
    )
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, html)
}
