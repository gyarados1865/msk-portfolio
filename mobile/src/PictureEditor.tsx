import { useRef } from 'react'
import { Modal, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview'
import { openCommands, pageFor, type PageMessage } from './picture-page'
import { themed, useTheme } from './theme'

export type PictureEdit = {
  /** The picture as a data address. */
  image: string
  title: string
  /** Receives the edited picture, or nothing if it was skipped. */
  finish: (image?: string) => void
  fail: (error: Error) => void
}

export function PictureEditor({ image, title, finish, fail }: PictureEdit) {
  const { mode, color } = useTheme()
  const styles = sheet[mode]
  const web = useRef<WebView<object>>(null)
  const insets = useSafeAreaInsets()
  const stop = () => fail(new Error('This picture could not be edited.'))
  function receive(message: PageMessage) {
    if (message.type === 'ready')
      for (const command of openCommands(image, title))
        web.current?.injectJavaScript(command)
    else if (message.type === 'done') finish(message.image)
    else if (message.type === 'cancel') finish()
    else stop()
  }
  return (
    <Modal animationType="slide" onRequestClose={() => finish()}>
      <View
        style={[
          styles.page,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <WebView<object>
          ref={web}
          source={{ html: pageFor(color) }}
          originWhitelist={['*']}
          style={styles.page}
          overScrollMode="never"
          bounces={false}
          onMessage={({ nativeEvent }) => receive(JSON.parse(nativeEvent.data))}
          onError={stop}
          onRenderProcessGone={stop}
          onContentProcessDidTerminate={stop}
        />
      </View>
    </Modal>
  )
}

const sheet = themed((color) => ({
  page: { flex: 1, backgroundColor: color.background },
}))
