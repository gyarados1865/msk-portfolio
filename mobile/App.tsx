import type { SupabaseClient } from '@supabase/supabase-js'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { builtAt, requestPublish, waitForBuild } from '../src/lib/publish'
import type { Kind, Row } from '../src/lib/rows'
import { site, supabase } from './src/client'
import { Content } from './src/Content'
import { Editor } from './src/Editor'
import { Preview } from './src/Preview'
import { SignIn } from './src/SignIn'
import { themed, ThemeProvider, useTheme } from './src/theme'
import { Button } from './src/ui'

export default function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  )
}

function Shell() {
  const { mode } = useTheme()
  const styles = sheet[mode]
  return (
    <SafeAreaProvider>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={styles.screen}>
        {supabase ? (
          <Session client={supabase} />
        ) : (
          <Notice text="Add the values from .env.example to .env.local, then restart." />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

function Session({ client }: { client: SupabaseClient }) {
  const [userId, setUserId] = useState<string>()
  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((_event, session) =>
      setUserId(session?.user.id ?? ''),
    )
    return () => data.subscription.unsubscribe()
  }, [client])
  if (userId === undefined) return <Loading />
  if (!userId) return <SignIn client={client} />
  return <Manager key={userId} client={client} />
}

function Manager({ client }: { client: SupabaseClient }) {
  const { mode, toggle, color, shared } = useTheme()
  const styles = sheet[mode]
  const [access, setAccess] = useState<'checking' | 'owner' | 'denied'>(
    'checking',
  )
  const [problem, setProblem] = useState('')
  const [rows, setRows] = useState<Row[]>([])
  const [tab, setTab] = useState<'content' | 'preview'>('content')
  const [editing, setEditing] = useState<{ kind: Kind; row: Row | null }>()
  const [status, setStatus] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [version, setVersion] = useState(0)

  const load = useCallback(async () => {
    const owner = await client.rpc('is_owner')
    if (owner.error) return 'Could not check your access.'
    if (owner.data !== true) {
      setAccess('denied')
      return ''
    }
    const { data, error } = await client
      .from('content_items')
      .select('id,kind,slug,payload,is_published')
      .order('kind')
      .order('slug')
    if (error) return 'Could not load your content.'
    setRows(data as Row[])
    setAccess('owner')
    return ''
  }, [client])
  useEffect(() => {
    let current = true
    // Waits until the sign-in callback has finished.
    const timer = setTimeout(async () => {
      const result = await load()
      if (current) setProblem(result)
    })
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [load])

  async function publish() {
    setPublishing(true)
    setStatus('Publishing…')
    try {
      const { data } = await client.auth.getSession()
      const before = await builtAt(site)
      await requestPublish(site, data.session?.access_token)
      setStatus('Updating your website. This takes about a minute…')
      if (await waitForBuild(site, before)) {
        setVersion((current) => current + 1)
        setStatus('Your website is updated. Open Preview to see it.')
      } else
        setStatus(
          'This is taking longer than usual. Check Preview in a few minutes.',
        )
    } catch (error) {
      setStatus((error as Error).message)
    }
    setPublishing(false)
  }
  const signOut = () => void client.auth.signOut({ scope: 'local' })

  if (access !== 'owner')
    return access === 'denied' || problem ? (
      <View style={styles.notice}>
        <Text style={shared.body}>
          {problem || 'This account cannot manage the website.'}
        </Text>
        {problem !== '' && (
          <Button
            title="Try again"
            kind="primary"
            onPress={async () => {
              setProblem('')
              setProblem(await load())
            }}
          />
        )}
        <Button title="Sign out" onPress={signOut} />
      </View>
    ) : (
      <Loading />
    )
  if (editing)
    return (
      <Editor
        client={client}
        {...editing}
        rows={rows}
        onCancel={() => setEditing(undefined)}
        onSaved={(saved, message) => {
          setRows((current) => [
            ...current.map(
              (item) => saved.find(({ id }) => id === item.id) ?? item,
            ),
            ...saved.filter(
              ({ id }) => !current.some((item) => item.id === id),
            ),
          ])
          setEditing(undefined)
          setStatus(message)
        }}
      />
    )
  return (
    <View style={styles.grow}>
      <View style={styles.header}>
        <Text style={styles.logo} accessibilityLabel="MSK">
          MSK<Text style={{ color: color.accentText }}>.</Text>
        </Text>
        <View style={styles.tabs} accessibilityRole="tablist">
          {(['content', 'preview'] as const).map((name) => (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === name }}
              style={[styles.tab, tab === name && styles.current]}
              onPress={() => setTab(name)}
            >
              <Text
                style={[styles.tabText, tab === name && styles.currentText]}
              >
                {name === 'content' ? 'Content' : 'Preview'}
              </Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Use ${mode === 'dark' ? 'light' : 'dark'} mode`}
            style={styles.tab}
            onPress={toggle}
          >
            <Text style={styles.tabText}>◐</Text>
          </Pressable>
        </View>
      </View>
      {tab === 'content' ? (
        <Content
          client={client}
          rows={rows}
          setRows={setRows}
          status={status}
          setStatus={setStatus}
          publishing={publishing}
          onPublish={publish}
          onReload={async () => setStatus(await load())}
          onEdit={(kind, row) => {
            setStatus('')
            setEditing({ kind, row })
          }}
          onSignOut={signOut}
        />
      ) : (
        <Preview version={version} />
      )}
    </View>
  )
}

function Loading() {
  const { mode, color } = useTheme()
  const styles = sheet[mode]
  return (
    <View style={styles.notice}>
      <ActivityIndicator
        color={color.accentText}
        accessibilityLabel="Loading"
      />
    </View>
  )
}
function Notice({ text }: { text: string }) {
  const { mode, shared } = useTheme()
  const styles = sheet[mode]
  return (
    <View style={styles.notice}>
      <Text style={shared.body}>{text}</Text>
    </View>
  )
}

const sheet = themed((color) => ({
  screen: { flex: 1, backgroundColor: color.background },
  grow: { flex: 1 },
  notice: { flex: 1, justifyContent: 'center', padding: 20, gap: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },
  logo: { color: color.text, fontSize: 24, fontWeight: '800' },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  current: { backgroundColor: color.accent },
  tabText: { color: color.text, fontSize: 16, fontWeight: '600' },
  currentText: { color: color.onAccent },
}))
