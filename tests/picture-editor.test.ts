import { expect, it } from 'vitest'
import {
  applyFilter,
  cropArea,
  outputSize,
  type Edit,
} from '../src/lib/picture-editor'

const photo = { width: 4000, height: 3000 }
const edit = (change: Partial<Edit> = {}): Edit => ({
  turns: 0,
  zoom: 1,
  x: 0.5,
  y: 0.5,
  ratio: 0,
  ...change,
})

it('keeps the whole picture unless it is cropped', () => {
  expect(cropArea(photo, edit())).toMatchObject({
    left: 0,
    top: 0,
    width: 4000,
    height: 3000,
  })
  expect(cropArea(photo, edit({ turns: 1 }))).toMatchObject({
    width: 3000,
    height: 4000,
  })
})

it('crops to a shape, zooms and never leaves the picture', () => {
  expect(cropArea(photo, edit({ ratio: 1 }))).toMatchObject({
    left: 500,
    top: 0,
    width: 3000,
    height: 3000,
  })
  expect(cropArea(photo, edit({ zoom: 2, x: 5, y: -5 }))).toMatchObject({
    left: 2000,
    top: 0,
    width: 2000,
    height: 1500,
  })
})

it('resizes without enlarging small pictures', () => {
  expect(outputSize(photo, 1200)).toEqual({ width: 1200, height: 900 })
  expect(outputSize({ width: 300, height: 200 }, 1800)).toEqual({
    width: 300,
    height: 200,
  })
})

it('applies filters without changing transparency', () => {
  const colour = [200, 100, 50, 77]
  const run = (filter: Parameters<typeof applyFilter>[1]) => {
    const data = new Uint8ClampedArray(colour)
    applyFilter(data, filter)
    return [...data]
  }
  expect(run('none')).toEqual(colour)
  const mono = run('mono')
  expect(new Set(mono.slice(0, 3)).size).toBe(1)
  const warm = run('warm')
  expect(warm[0]).toBeGreaterThan(200)
  expect(warm[2]).toBeLessThan(50)
  const vivid = run('vivid')
  expect(vivid[0] - vivid[2]).toBeGreaterThan(150)
  for (const result of [mono, warm, vivid]) expect(result[3]).toBe(77)
})
