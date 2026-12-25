import type { SupabaseClient } from '@supabase/supabase-js'
import { useState } from 'react'
import {
  KeyboardAvoidingView,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { site } from './client'
import { useTheme } from './theme'
import { Button, TextButton } from './ui'

export function SignIn({ client }: { client: SupabaseClient }) {
  const { color, shared } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function signIn() {
    setBusy(true)
    setMessage('Signing in…')
    const { error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setBusy(false)
    setMessage(error?.message ?? '')
    if (!error) setPassword('')
  }
  return (
    <KeyboardAvoidingView style={styles.grow} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={shared.heading} accessibilityRole="header">
          Sign in to manage your website
        </Text>
        <View>
          <Text style={shared.label}>Email</Text>
          <TextInput
            accessibilityLabel="Email"
            style={shared.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
          />
        </View>
        <View>
          <Text style={shared.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            style={shared.input}
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoComplete="current-password"
            autoCorrect={false}
            secureTextEntry
            onSubmitEditing={signIn}
          />
        </View>
        <Button
          title="Sign in"
          kind="primary"
          disabled={busy || !email.trim() || !password}
          onPress={signIn}
        />
        {message !== '' && (
          <Text
            style={[shared.body, { color: color.muted }]}
            accessibilityLiveRegion="polite"
          >
            {message}
          </Text>
        )}
        <TextButton
          title="Forgot your password? Reset it on the website"
          onPress={() => Linking.openURL(`${site}/admin`)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  form: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 18 },
})
