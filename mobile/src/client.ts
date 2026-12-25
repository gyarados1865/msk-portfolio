import { createClient } from '@supabase/supabase-js'
import * as SecureStore from 'expo-secure-store'
import { AppState, Platform } from 'react-native'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? ''
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ''
export const site = (process.env.EXPO_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')
export const configured = Boolean(url && key && site)

// Phones can refuse long values, so the encrypted session is kept in parts.
const partLength = 1800
async function partCount(name: string) {
  return Number((await SecureStore.getItemAsync(name)) ?? 0)
}
const encryptedStorage = {
  async getItem(name: string) {
    const count = await partCount(name)
    if (!count) return null
    const parts = await Promise.all(
      Array.from({ length: count }, (_, index) =>
        SecureStore.getItemAsync(`${name}.${index}`),
      ),
    )
    return parts.includes(null) ? null : parts.join('')
  },
  async setItem(name: string, value: string) {
    const previous = await partCount(name)
    const count = Math.ceil(value.length / partLength)
    for (let index = 0; index < count; index++)
      await SecureStore.setItemAsync(
        `${name}.${index}`,
        value.slice(index * partLength, (index + 1) * partLength),
      )
    await SecureStore.setItemAsync(name, String(count))
    for (let index = count; index < previous; index++)
      await SecureStore.deleteItemAsync(`${name}.${index}`)
  },
  async removeItem(name: string) {
    const count = await partCount(name)
    await SecureStore.deleteItemAsync(name)
    for (let index = 0; index < count; index++)
      await SecureStore.deleteItemAsync(`${name}.${index}`)
  },
}

export const supabase = configured
  ? createClient(url, key, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : encryptedStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null

if (supabase && Platform.OS !== 'web')
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh()
    else supabase.auth.stopAutoRefresh()
  })
