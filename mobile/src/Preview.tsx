import { useRef, useState } from 'react'
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { WebView } from 'react-native-webview'
import { site } from './client'
import { themed, useTheme } from './theme'
import { Button, TextButton } from './ui'

const pages = [
  ['Home', '/'],
  ['About', '/about'],
  ['Projects', '/projects'],
  ['Experience', '/experience'],
  ['Certifications', '/certifications'],
  ['Skills', '/skills'],
  ['Contact', '/contact'],
]

/** Shows the live website inside the app. A new version remounts it. */
export function Preview({ version }: { version: number }) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const web = useRef<WebView<object>>(null)
  const [path, setPath] = useState('/')
  const [failed, setFailed] = useState(false)
  const [visit, setVisit] = useState(0)
  function open(next: string) {
    setFailed(false)
    setPath(next)
    setVisit((current) => current + 1)
  }
  return (
    <View style={styles.grow}>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pages}
        >
          {pages.map(([name, address]) => (
            <Pressable
              key={address}
              accessibilityRole="button"
              accessibilityState={{ selected: address === path }}
              style={[styles.page, address === path && styles.current]}
              onPress={() => open(address)}
            >
              <Text style={styles.pageText}>{name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {failed ? (
        <View style={styles.message}>
          <Text style={shared.body}>The website could not be opened.</Text>
          <Button title="Try again" onPress={() => open(path)} />
        </View>
      ) : (
        <WebView<object>
          key={`${version}-${visit}`}
          ref={web}
          source={{ uri: site + path }}
          style={styles.web}
          // The website does not count visits from the owner's devices.
          injectedJavaScriptBeforeContentLoaded="localStorage.setItem('owner-device', 'yes'); true;"
          startInLoadingState
          renderLoading={() => (
            <ActivityIndicator
              color={color.accentText}
              style={styles.loading}
            />
          )}
          onError={() => setFailed(true)}
          // Email, WhatsApp and other sites open in their own apps.
          onShouldStartLoadWithRequest={({ url }) => {
            if (url === site || url.startsWith(site + '/')) return true
            if (/^(https|mailto):/.test(url))
              Linking.openURL(url).catch(() => undefined)
            return false
          }}
          originWhitelist={['https://*', 'mailto:*']}
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures
        />
      )}
      <View style={styles.tools}>
        <TextButton title="Back" onPress={() => web.current?.goBack()} />
        <TextButton title="Refresh" onPress={() => open(path)} />
        <TextButton
          title="Open in browser"
          onPress={() => Linking.openURL(site + path)}
        />
      </View>
    </View>
  )
}

const sheet = themed((color) => ({
  grow: { flex: 1 },
  pages: { gap: 8, paddingHorizontal: 20, paddingVertical: 10 },
  page: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: color.line,
  },
  current: { borderColor: color.accentText },
  pageText: { color: color.text, fontSize: 15 },
  web: { flex: 1, backgroundColor: color.background },
  loading: { position: 'absolute', top: '45%', alignSelf: 'center' },
  message: { flex: 1, justifyContent: 'center', padding: 20, gap: 16 },
  tools: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
}))
