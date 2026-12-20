import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * The Supabase client, or null when the env vars are missing, in which case the app
 * runs on local storage alone exactly as before.
 *
 * PKCE keeps the auth code in the query string; the default implicit flow would put
 * tokens in the URL hash, where the app's hash router lives.
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'swift-guide:auth' },
      })
    : null
