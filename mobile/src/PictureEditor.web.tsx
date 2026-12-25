import { useEffect, useRef } from 'react'
import { Modal } from 'react-native'
import type { PictureEdit } from './PictureEditor'
import { useTheme } from './theme'
import { openCommands, pageFor, type PageMessage } from './picture-page'

const bridge =
  '<script>window.ReactNativeWebView={postMessage:(text)=>parent.postMessage(text,"*")};addEventListener("message",(event)=>event.source===parent&&(0,eval)(event.data))</script>'
// Browsers have no web view, so a sandboxed frame shows the same page.
const framed = (page: string) =>
  page
    .replace("script-src 'unsafe-inline'", "$& 'unsafe-eval'")
    .replace('<title>', () => bridge + '<title>')

export function PictureEditor({ image, title, finish, fail }: PictureEdit) {
  const { color } = useTheme()
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    function receive(event: MessageEvent) {
      const target = frame.current?.contentWindow
      if (!target || event.source !== target) return
      const message = JSON.parse(event.data) as PageMessage
      if (message.type === 'ready')
        for (const command of openCommands(image, title))
          target.postMessage(command, '*')
      else if (message.type === 'done') finish(message.image)
      else if (message.type === 'cancel') finish()
      else fail(new Error('This picture could not be edited.'))
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [image, title, finish, fail])
  return (
    <Modal animationType="slide" onRequestClose={() => finish()}>
      <iframe
        ref={frame}
        title={title}
        sandbox="allow-scripts"
        srcDoc={framed(pageFor(color))}
        style={{ flex: 1, border: 0 }}
      />
    </Modal>
  )
}
