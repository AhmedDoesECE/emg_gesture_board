import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * Supabase browser client.
 * Uses the publishable/anon key only — never the service_role key in frontend code.
 * If env vars are missing, we still export a null client so the UI can run in
 * demo mode (mock serial) without crashing.
 */
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('your-project'))

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null
