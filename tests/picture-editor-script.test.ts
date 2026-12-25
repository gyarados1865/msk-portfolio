// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { expect, it } from 'vitest'
// @ts-expect-error The build script is plain JavaScript.
import { build, output } from '../scripts/build-picture-editor.mjs'

it('gives the phone app the current picture editor', async () => {
  const saved = (await readFile(output, 'utf8')).replace(/\r\n/g, '\n')
  // If this fails, run "npm run build:picture-editor".
  expect(saved === (await build())).toBe(true)
})
