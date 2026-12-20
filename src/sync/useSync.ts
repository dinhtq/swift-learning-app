import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Progress } from '../progress'
import { supabase } from './client'
import {
  applyItems,
  diffProgress,
  emptyState,
  markPushed,
  mergeRemote,
  recordChanges,
  stampUnsynced,
  type Item,
  type Kind,
  type SyncState,
} from './items'
import { loadState, saveState } from './outbox'

export type SyncStatus = 'off' | 'signed-out' | 'syncing' | 'synced' | 'offline' | 'error'

export interface Sync {
  /** False when the build has no Supabase env vars: the app is local-only. */
  enabled: boolean
  status: SyncStatus
  email: string | null
  lastSynced: number | null
  /** Email a sign-in link and 6-digit code. Resolves to an error message, or null. */
  sendCode: (email: string) => Promise<string | null>
  /** Finish signing in with the 6-digit code. Resolves to an error message, or null. */
  verifyCode: (email: string, code: string) => Promise<string | null>
  signOut: () => Promise<void>
}

interface Row {
  kind: Kind
  key: string
  value: unknown
  deleted: boolean
  updated_at: string
}

const fromRow = (r: Row): Item => ({
  kind: r.kind,
  key: r.key,
  value: r.value,
  deleted: r.deleted,
  updatedAt: Date.parse(r.updated_at),
})

const toRow = (userId: string, i: Item) => ({
  user_id: userId,
  kind: i.kind,
  key: i.key,
  value: i.value ?? null,
  deleted: i.deleted,
  updated_at: new Date(i.updatedAt).toISOString(),
})

const FLUSH_DELAY_MS = 2000
const POLL_MS = 5 * 60 * 1000

/**
 * Keep `progress` in step with Supabase. Local storage stays the source the UI reads;
 * this watches progress for changes, queues them, and merges remote changes back in.
 * Every failure leaves the app working locally.
 */
export function useSync(progress: Progress, setProgress: Dispatch<SetStateAction<Progress>>): Sync {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<SyncStatus>('synced')
  const [lastSynced, setLastSynced] = useState<number | null>(null)

  const state = useRef<SyncState>(loadState())
  const prev = useRef(progress)
  const latest = useRef(progress)
  const busy = useRef(false)
  const again = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const run = useRef<() => void>(() => {})

  const userId = session?.user.id ?? null

  const commit = (next: SyncState) => {
    state.current = next
    saveState(next)
  }

  const runSync = useCallback(async () => {
    if (!supabase || !userId) return
    if (busy.current) {
      again.current = true
      return
    }
    busy.current = true
    setStatus('syncing')
    try {
      // A different account on the same browser starts clean; local progress is kept and re-uploaded.
      if (state.current.owner !== userId) commit(emptyState(userId))
      do {
        again.current = false
        commit(stampUnsynced(state.current, latest.current, Date.now()))

        const { data, error } = await supabase
          .from('progress_items')
          .select('kind,key,value,deleted,updated_at')
          .gt('updated_at', new Date(state.current.cursor).toISOString())
          .order('updated_at')
          .limit(1000)
        if (error) throw error
        const merged = mergeRemote(state.current, (data as Row[]).map(fromRow))
        commit(merged.state)
        if (merged.apply.length) setProgress((p) => applyItems(p, merged.apply))

        const pending = Object.values(state.current.outbox)
        if (pending.length) {
          const { error: pushError } = await supabase
            .from('progress_items')
            .upsert(pending.map((i) => toRow(userId, i)), { onConflict: 'user_id,kind,key' })
          if (pushError) throw pushError
          commit(markPushed(state.current, pending))
        }
      } while (again.current)
      setLastSynced(Date.now())
      setStatus('synced')
    } catch {
      setStatus(navigator.onLine ? 'error' : 'offline')
    } finally {
      busy.current = false
    }
  }, [userId, setProgress])

  useEffect(() => {
    run.current = () => void runSync()
  }, [runSync])

  // Watch progress: queue what changed, then upload shortly after.
  useEffect(() => {
    latest.current = progress
    if (!supabase) return
    const changes = diffProgress(prev.current, progress, Date.now())
    prev.current = progress
    if (!changes.length) return
    commit(recordChanges(state.current, changes))
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => run.current(), FLUSH_DELAY_MS)
  }, [progress])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Session: restore it, follow changes, and clean the auth `code` out of the address bar.
  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      const url = new URL(window.location.href)
      if (url.searchParams.has('code')) {
        url.searchParams.delete('code')
        window.history.replaceState(null, '', url)
      }
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  // Sync on sign-in, when the tab comes back, when the network returns, and every few minutes.
  useEffect(() => {
    if (!userId) return
    run.current()
    const go = () => run.current()
    const onVisible = () => {
      if (document.visibilityState === 'visible') go()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', go)
    const poll = window.setInterval(go, POLL_MS)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', go)
      window.clearInterval(poll)
    }
  }, [userId])

  const sendCode = useCallback(async (email: string) => {
    if (!supabase) return 'Sync is not configured.'
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
    })
    return error?.message ?? null
  }, [])

  const verifyCode = useCallback(async (email: string, code: string) => {
    if (!supabase) return 'Sync is not configured.'
    const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: 'email' })
    return error?.message ?? null
  }, [])

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut()
  }, [])

  return {
    enabled: supabase !== null,
    status: !supabase ? 'off' : !session ? 'signed-out' : status,
    email: session?.user.email ?? null,
    lastSynced,
    sendCode,
    verifyCode,
    signOut,
  }
}
