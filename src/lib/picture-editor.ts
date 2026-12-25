// One picture editor for the web admin and the phone app. It uses plain DOM
// code so the app can show the same file inside a web view.

export type Filter = 'none' | 'mono' | 'warm' | 'vivid'
export type Edit = {
  /** Quarter turns clockwise, 0 to 3. */
  turns: number
  /** 1 fills the frame. Larger values crop closer. */
  zoom: number
  /** Centre of the frame, as a share of the turned picture. */
  x: number
  y: number
  /** Width divided by height. 0 keeps the picture's own shape. */
  ratio: number
}
type Size = { width: number; height: number }

export const maxZoom = 5
const sizes = [
  ['Large', 1800],
  ['Medium', 1200],
  ['Small', 800],
] as const
const shapes = [
  ['Original', 0],
  ['Square', 1],
  ['4:3', 4 / 3],
  ['16:9', 16 / 9],
  ['3:4', 3 / 4],
] as const
const filters: [string, Filter][] = [
  ['None', 'none'],
  ['B&W', 'mono'],
  ['Warm', 'warm'],
  ['Vivid', 'vivid'],
]
const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

/** The visible part of the turned picture, in picture pixels. */
export function cropArea(picture: Size, edit: Edit) {
  const sideways = edit.turns % 2 === 1
  const full = {
    width: sideways ? picture.height : picture.width,
    height: sideways ? picture.width : picture.height,
  }
  const ratio = edit.ratio || full.width / full.height
  const fit = Math.min(full.width, full.height * ratio)
  const width = fit / edit.zoom
  const height = width / ratio
  // The frame never leaves the picture, so there are no empty edges.
  const x = clamp(edit.x, width / full.width / 2, 1 - width / full.width / 2)
  const y = clamp(
    edit.y,
    height / full.height / 2,
    1 - height / full.height / 2,
  )
  return {
    full,
    width,
    height,
    x,
    y,
    left: x * full.width - width / 2,
    top: y * full.height - height / 2,
  }
}

/** Size of the saved picture. Small pictures are never enlarged. */
export function outputSize(area: Size, longest: number) {
  const scale = Math.min(1, longest / Math.max(area.width, area.height))
  return {
    width: Math.max(1, Math.round(area.width * scale)),
    height: Math.max(1, Math.round(area.height * scale)),
  }
}

/** Changes the colours in place. Works in browsers without canvas filters. */
export function applyFilter(data: Uint8ClampedArray, filter: Filter) {
  if (filter === 'none') return
  for (let index = 0; index < data.length; index += 4) {
    const red = data[index]
    const green = data[index + 1]
    const blue = data[index + 2]
    const grey = 0.299 * red + 0.587 * green + 0.114 * blue
    if (filter === 'mono')
      data[index] = data[index + 1] = data[index + 2] = grey
    else if (filter === 'warm') {
      data[index] = red * 1.08 + 8
      data[index + 1] = green * 1.02 + 2
      data[index + 2] = blue * 0.88
    } else
      for (let part = 0; part < 3; part++) {
        const strong = grey + (data[index + part] - grey) * 1.35
        data[index + part] = (strong - 128) * 1.12 + 128
      }
  }
}

/** The page that shows the editor sets these colours. */
export const pictureEditorCss = `
.pe{display:grid;gap:14px;color:var(--text);font:15px/1.4 system-ui,sans-serif}
.pe h2{margin:0;font-size:20px;font-weight:600}
.pe-stage{display:grid;place-items:center;height:min(40vh,420px);background:var(--bg);border:1px solid var(--line)}
.pe canvas{display:block;touch-action:none;cursor:grab;background:repeating-conic-gradient(var(--card) 0 25%,var(--line) 0 50%) 0 0/20px 20px}
.pe canvas:active{cursor:grabbing}
.pe canvas:focus-visible,.pe button:focus-visible,.pe input:focus-visible{outline:2px solid var(--accent-text);outline-offset:2px}
.pe-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.pe-name{flex:0 0 58px;color:var(--muted);font-size:14px}
.pe button{min-height:42px;padding:0 13px;border:1px solid var(--line-strong);border-radius:6px;background:transparent;color:var(--text);font:inherit;cursor:pointer}
.pe button[aria-pressed=true]{border-color:var(--accent-text);color:var(--accent-text)}
.pe button:disabled{opacity:.55;cursor:default}
.pe .pe-main{background:var(--accent);border-color:var(--accent);color:var(--on-accent);font-weight:600}
.pe input[type=range]{flex:1;min-width:120px;height:42px;margin:0;padding:0;accent-color:var(--accent-text)}
.pe-note{margin:0;color:var(--muted);font-size:14px}
.pe-end{justify-content:flex-end;position:sticky;bottom:0;padding:10px 0;background:var(--card)}
@media(max-width:560px){.pe-row:not(.pe-end){flex-wrap:nowrap;overflow-x:auto;padding:3px;scrollbar-width:none}.pe button{flex:none;padding:0 11px}.pe-name{flex-basis:46px}}
`

type Picture = CanvasImageSource & Size

/** Shows the editor inside `root`. Returns a function that removes it. */
export function mountPictureEditor(
  root: HTMLElement,
  picture: Picture,
  options: {
    title: string
    cancelLabel?: string
    onDone: (canvas: HTMLCanvasElement) => void
    onCancel: () => void
  },
) {
  const start: Edit = { turns: 0, zoom: 1, x: 0.5, y: 0.5, ratio: 0 }
  let edit = { ...start }
  let filter: Filter = 'none'
  let longest: number = sizes[0][1]
  let frame = 0
  const make = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className = '',
    text = '',
  ) => {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text) element.textContent = text
    return element
  }

  // A smaller copy keeps dragging smooth. Saving uses the full picture.
  const small = make('canvas')
  const shrink = Math.min(1, 1200 / Math.max(picture.width, picture.height))
  small.width = Math.max(1, Math.round(picture.width * shrink))
  small.height = Math.max(1, Math.round(picture.height * shrink))
  function prepare() {
    const pen = small.getContext('2d', { willReadFrequently: true })!
    pen.clearRect(0, 0, small.width, small.height)
    pen.drawImage(picture, 0, 0, small.width, small.height)
    recolour(small)
  }
  function recolour(canvas: HTMLCanvasElement) {
    if (filter === 'none') return
    const pen = canvas.getContext('2d')!
    const pixels = pen.getImageData(0, 0, canvas.width, canvas.height)
    applyFilter(pixels.data, filter)
    pen.putImageData(pixels, 0, 0)
  }
  function draw(canvas: HTMLCanvasElement, source: Picture) {
    const area = cropArea(source, edit)
    const scale = canvas.width / area.width
    const pen = canvas.getContext('2d')!
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.clearRect(0, 0, canvas.width, canvas.height)
    pen.imageSmoothingQuality = 'high'
    pen.translate(canvas.width / 2, canvas.height / 2)
    pen.scale(scale, scale)
    pen.translate(
      area.full.width / 2 - area.x * area.full.width,
      area.full.height / 2 - area.y * area.full.height,
    )
    pen.rotate((edit.turns * Math.PI) / 2)
    pen.drawImage(
      source,
      -source.width / 2,
      -source.height / 2,
      source.width,
      source.height,
    )
  }

  const panel = make('div', 'pe')
  const stage = make('div', 'pe-stage')
  const view = make('canvas')
  view.tabIndex = 0
  view.setAttribute('role', 'img')
  view.setAttribute(
    'aria-label',
    'Picture preview. Drag or use the arrow keys to move it.',
  )
  stage.append(view)
  const note = make('p', 'pe-note')
  note.setAttribute('aria-live', 'polite')

  const updates: (() => void)[] = []
  function button(text: string, act: () => void, pressed?: () => boolean) {
    const element = make('button', '', text)
    element.type = 'button'
    element.addEventListener('click', () => {
      act()
      refresh()
    })
    if (pressed)
      updates.push(() => element.setAttribute('aria-pressed', `${pressed()}`))
    return element
  }
  function row(name: string, ...items: HTMLElement[]) {
    const element = make('div', 'pe-row')
    element.setAttribute('role', 'group')
    element.setAttribute('aria-label', name)
    const label = make('span', 'pe-name', name)
    label.setAttribute('aria-hidden', 'true')
    element.append(label, ...items)
    return element
  }
  function turn(by: number) {
    const { x, y } = cropArea(picture, edit)
    edit.turns = (edit.turns + by + 4) % 4
    // Keeps the same part of the picture in the frame.
    edit.x = by > 0 ? 1 - y : y
    edit.y = by > 0 ? x : 1 - x
  }

  const zoom = make('input')
  zoom.type = 'range'
  zoom.min = '1'
  zoom.max = String(maxZoom)
  zoom.step = '0.01'
  zoom.setAttribute('aria-label', 'Zoom')
  zoom.addEventListener('input', () => {
    edit.zoom = Number(zoom.value)
    refresh()
  })
  updates.push(() => {
    zoom.value = String(edit.zoom)
    zoom.setAttribute('aria-valuetext', `${edit.zoom.toFixed(1)} times`)
  })

  const cancel = make('button', '', options.cancelLabel ?? 'Cancel')
  cancel.type = 'button'
  cancel.addEventListener('click', options.onCancel)
  const done = make('button', 'pe-main', 'Use picture')
  done.type = 'button'
  done.addEventListener('click', () => {
    done.disabled = cancel.disabled = true
    const output = make('canvas')
    const size = outputSize(cropArea(picture, edit), longest)
    output.width = size.width
    output.height = size.height
    draw(output, picture)
    recolour(output)
    options.onDone(output)
  })
  const end = make('div', 'pe-row pe-end')
  end.append(cancel, done)

  panel.append(
    make('h2', '', options.title),
    stage,
    row('Zoom', zoom),
    row(
      'Rotate',
      button('Left', () => turn(-1)),
      button('Right', () => turn(1)),
      button('Reset', () => {
        edit = { ...start }
        filter = 'none'
        longest = sizes[0][1]
        prepare()
      }),
    ),
    row(
      'Crop',
      ...shapes.map(([text, ratio]) =>
        button(
          text,
          () => (edit.ratio = ratio),
          () => edit.ratio === ratio,
        ),
      ),
    ),
    row(
      'Filter',
      ...filters.map(([text, value]) =>
        button(
          text,
          () => {
            filter = value
            prepare()
          },
          () => filter === value,
        ),
      ),
    ),
    row(
      'Size',
      ...sizes.map(([text, value]) =>
        button(
          text,
          () => (longest = value),
          () => longest === value,
        ),
      ),
    ),
    note,
    end,
  )

  function paint() {
    frame = 0
    const { width, height } = cropArea(picture, edit)
    const room = {
      width: stage.clientWidth - 2 || 300,
      height: stage.clientHeight - 2 || 300,
    }
    const scale = Math.min(room.width / width, room.height / height)
    const density = Math.min(window.devicePixelRatio || 1, 2)
    view.style.width = `${width * scale}px`
    view.style.height = `${height * scale}px`
    view.width = Math.max(1, Math.round(width * scale * density))
    view.height = Math.max(1, Math.round(height * scale * density))
    draw(view, small)
  }
  function refresh() {
    for (const update of updates) update()
    const size = outputSize(cropArea(picture, edit), longest)
    note.textContent = `Saved size: ${size.width} × ${size.height} pixels`
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function move(dx: number, dy: number) {
    const area = cropArea(picture, edit)
    const box = view.getBoundingClientRect()
    edit.x = area.x - (dx / (box.width || 1)) * (area.width / area.full.width)
    edit.y =
      area.y - (dy / (box.height || 1)) * (area.height / area.full.height)
    const { x, y } = cropArea(picture, edit)
    edit.x = x
    edit.y = y
    refresh()
  }
  function zoomBy(factor: number) {
    edit.zoom = clamp(edit.zoom * factor, 1, maxZoom)
    refresh()
  }

  // One finger or the mouse moves the picture. Two fingers also zoom.
  const pointers = new Map<number, { x: number; y: number }>()
  const spread = () => {
    const [a, b] = [...pointers.values()]
    return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  view.addEventListener('pointerdown', (event) => {
    view.setPointerCapture?.(event.pointerId)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  })
  view.addEventListener('pointermove', (event) => {
    const last = pointers.get(event.pointerId)
    if (!last) return
    const before = spread()
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    move(
      (event.clientX - last.x) / pointers.size,
      (event.clientY - last.y) / pointers.size,
    )
    if (before && spread()) zoomBy(spread() / before)
  })
  const release = (event: PointerEvent) => pointers.delete(event.pointerId)
  view.addEventListener('pointerup', release)
  view.addEventListener('pointercancel', release)
  view.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault()
      zoomBy(Math.exp(-event.deltaY / 500))
    },
    { passive: false },
  )
  view.addEventListener('keydown', (event) => {
    const step = {
      ArrowLeft: [20, 0],
      ArrowRight: [-20, 0],
      ArrowUp: [0, 20],
      ArrowDown: [0, -20],
    }[event.key]
    if (step) move(step[0], step[1])
    else if (event.key === '+' || event.key === '=') zoomBy(1.1)
    else if (event.key === '-') zoomBy(1 / 1.1)
    else return
    event.preventDefault()
  })

  const style = make('style')
  style.textContent = pictureEditorCss
  root.replaceChildren(style, panel)
  window.addEventListener('resize', refresh)
  prepare()
  refresh()
  return () => {
    window.removeEventListener('resize', refresh)
    cancelAnimationFrame(frame)
    root.replaceChildren()
  }
}
