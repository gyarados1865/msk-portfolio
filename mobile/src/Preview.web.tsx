import { Linking, StyleSheet, Text, View } from 'react-native'
import { site } from './client'
import { useTheme } from './theme'
import { Button } from './ui'

/** The site cannot be framed, so a browser opens it in a new tab instead. */
export function Preview() {
  const { shared } = useTheme()
  return (
    <View style={styles.message}>
      <Text style={shared.body}>The preview runs inside the phone app.</Text>
      <Button title="Open website" onPress={() => Linking.openURL(site)} />
    </View>
  )
}

const styles = StyleSheet.create({
  message: { flex: 1, justifyContent: 'center', padding: 20, gap: 16 },
})
