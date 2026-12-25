// The phone app shows the website's picture editor inside a web view, which
// needs it as plain script text. Run this after changing picture-editor.ts.
import { readFile, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { transformWithEsbuild } from 'vite'

const source = new URL('../src/lib/picture-editor.ts', import.meta.url)
export const output = new URL(
  '../mobile/src/picture-editor-script.ts',
  import.meta.url,
)

export async function build() {
  const code = (await readFile(source, 'utf8')).replace(/\r\n/g, '\n')
  const result = await transformWithEsbuild(code, 'picture-editor.ts', {
    format: 'iife',
    globalName: 'pictureEditor',
    minify: true,
    sourcemap: false,
    target: 'es2020',
  })
  if (/<\/script/i.test(result.code)) throw new Error('Unsafe script text')
  return `// Made by "npm run build:picture-editor". Do not edit.\nexport const script = ${JSON.stringify(result.code)}\n`
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  await writeFile(output, await build())
