import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Read before the client is created, because it clears the hash.
export const openedFromPasswordEmail =
  !import.meta.env.SSR && /[#&]type=recovery\b/.test(window.location.hash)

export const supabase =
  !import.meta.env.SSR && url && anonKey ? createClient(url, anonKey) : null

export const supabaseConfigured = Boolean(url && anonKey)
