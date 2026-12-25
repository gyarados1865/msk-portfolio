import * as SecureStore from 'expo-secure-store'
import { createContext, useContext, useState } from 'react'
import { Appearance, Platform, StyleSheet } from 'react-native'

export type Mode = 'dark' | 'light'
const dark = {
  background: '#0b0d10',
  card: '#111518',
  line: '#2a3030',
  strongLine: '#3a4140',
  text: '#f5f7f2',
  muted: '#a0aaa4',
  /** Lime fills keep dark text on them in both modes. */
  accent: '#d6ff5f',
  onAccent: '#0b0d10',
  accentText: '#d6ff5f',
  accentLine: '#586b37',
  danger: '#ff9c94',
  dangerFill: '#ff9c94',
  switchOn: '#6f8a3a',
  switchOff: '#3a4140',
}
export type Colors = typeof dark
export const palettes: Record<Mode, Colors> = {
  dark,
  light: {
    ...dark,
    background: '#f6f7f1',
    card: '#ffffff',
    line: '#d6dbd0',
    strongLine: '#8b948b',
    text: '#14181a',
    muted: '#59635d',
    accentText: '#486200',
    accentLine: '#87a03f',
    danger: '#a8231b',
    switchOff: '#b9c0b6',
  },
}

type Sheet = Parameters<typeof StyleSheet.create>[0]
/** Styles for both modes, made once. Read them with useTheme. */
export function themed<const T extends Sheet>(
  make: (color: Colors) => T,
): Record<Mode, T> {
  return {
    dark: StyleSheet.create(make(palettes.dark)),
    light: StyleSheet.create(make(palettes.light)),
  }
}

const sharedSheet = themed((color) => ({
  heading: { color: color.text, fontSize: 26, fontWeight: '600' },
  subheading: { color: color.text, fontSize: 19, fontWeight: '600' },
  label: { color: color.muted, fontSize: 14, marginBottom: 6 },
  note: { color: color.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  body: { color: color.text, fontSize: 16, lineHeight: 23 },
  input: {
    color: color.text,
    backgroundColor: color.card,
    borderColor: color.line,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
}))

const ThemeContext = createContext<{ mode: Mode; toggle: () => void }>({
  mode: 'dark',
  toggle: () => undefined,
})

export function useTheme() {
  const { mode, toggle } = useContext(ThemeContext)
  return { mode, toggle, color: palettes[mode], shared: sharedSheet[mode] }
}

const name = 'theme'
const web = Platform.OS === 'web'
function apply(mode: Mode) {
  // Also themes the keyboard and other parts the phone draws.
  if (!web) Appearance.setColorScheme(mode)
}
function readMode(): Mode {
  let saved: string | null = null
  try {
    saved = web ? localStorage.getItem(name) : SecureStore.getItem(name)
  } catch {
    // The app stays dark if the choice cannot be read.
  }
  const mode = saved === 'light' ? 'light' : 'dark'
  apply(mode)
  return mode
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState(readMode)
  function toggle() {
    const next = mode === 'dark' ? 'light' : 'dark'
    setMode(next)
    apply(next)
    try {
      if (web) localStorage.setItem(name, next)
      else SecureStore.setItem(name, next)
    } catch {
      // The choice then lasts until the app closes.
    }
  }
  return <ThemeContext value={{ mode, toggle }}>{children}</ThemeContext>
}
