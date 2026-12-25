import { script } from './picture-editor-script'
import type { Colors } from './theme'

export type PageMessage =
  | { type: 'ready' }
  | { type: 'done'; image: string }
  | { type: 'cancel' }
  | { type: 'error' }

/** The editor page. It has no network access, only the picture it is given. */
export const pageFor = (
  color: Colors,
) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline';script-src 'unsafe-inline'">
<title>Edit picture</title>
<style>:root{--bg:${color.background};--card:${color.background};--text:${color.text};--muted:${color.muted};--line:${color.line};--line-strong:${color.strongLine};--accent:${color.accent};--on-accent:${color.onAccent};--accent-text:${color.accentText}}html{background:var(--bg)}body{margin:0;padding:16px}.pe-stage{height:38vh!important}</style></head>
<body><div id="root"></div><script>${script}</script><script>
const send = (message) => ReactNativeWebView.postMessage(JSON.stringify(message))
const parts = []
function openPicture(title) {
  const picture = new Image()
  picture.onerror = () => send({ type: 'error' })
  picture.onload = () => {
    try {
      pictureEditor.mountPictureEditor(document.getElementById('root'), picture, {
        title,
        onCancel: () => send({ type: 'cancel' }),
        // iPhones cannot make WebP here and return PNG. The app converts it.
        onDone: (canvas) => {
          const image = canvas.toDataURL('image/webp', 0.86)
          send(image.length > 100 ? { type: 'done', image } : { type: 'error' })
        },
      })
    } catch { send({ type: 'error' }) }
  }
  picture.src = parts.join('')
  parts.length = 0
}
send({ type: 'ready' })
</script></body></html>`

const partLength = 200_000

/** Commands that hand a picture to the page in small, safe pieces. */
export function openCommands(image: string, title: string) {
  const commands: string[] = []
  for (let start = 0; start < image.length; start += partLength)
    commands.push(
      `parts.push(${JSON.stringify(image.slice(start, start + partLength))});true;`,
    )
  return [...commands, `openPicture(${JSON.stringify(title)});true;`]
}
