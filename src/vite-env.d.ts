/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL. Leave unset to run with local storage only. */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase anon (public) key. Safe to ship only because RLS is on. */
  readonly VITE_SUPABASE_ANON_KEY?: string
}
