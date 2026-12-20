import { useEffect, useRef, useState } from 'react'
import type { Sync, SyncStatus as Status } from '../sync/useSync'

const label: Record<Status, string> = {
  off: 'Sync off',
  'signed-out': 'Sign in to sync',
  syncing: 'Syncing…',
  synced: 'Synced',
  offline: 'Offline, will retry',
  error: "Couldn't sync, will retry",
}

function ago(t: number | null) {
  if (!t) return ''
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 10) return ' just now'
  if (s < 60) return ` ${s}s ago`
  if (s < 3600) return ` ${Math.round(s / 60)}m ago`
  return ` ${Math.round(s / 3600)}h ago`
}

/** Sign in with an email link or 6-digit code, and show whether progress is synced. */
export function SyncStatus({ sync }: { sync: Sync }) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  if (!sync.enabled) return null

  const signedIn = sync.status !== 'signed-out'
  const run = async (task: () => Promise<string | null>, onOk: () => void) => {
    setBusy(true)
    setError(null)
    const message = await task()
    setBusy(false)
    if (message) setError(message)
    else onOk()
  }

  return (
    <div className="sync" ref={root}>
      <button
        className="icon-btn sync-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label={label[sync.status]}
        aria-expanded={open}
        title={label[sync.status]}
      >
        ☁
        <span className={`sync-dot sync-${sync.status}`} aria-hidden />
      </button>
      {open && (
        <div className="sync-pop" role="dialog" aria-label="Sync progress">
          {signedIn ? (
            <>
              <p className="sync-line">
                <strong>{label[sync.status]}</strong>
                {sync.status === 'synced' && ago(sync.lastSynced)}
              </p>
              <p className="sync-note">{sync.email}</p>
              <button className="link-btn" onClick={() => void sync.signOut().then(() => setOpen(false))}>
                Sign out
              </button>
            </>
          ) : !sent ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void run(() => sync.sendCode(email.trim()), () => setSent(true))
              }}
            >
              <p className="sync-line">
                <strong>Sync your progress</strong>
              </p>
              <p className="sync-note">We email you a sign-in link and a 6-digit code.</p>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" disabled={busy || !email.trim()}>
                {busy ? 'Sending…' : 'Send sign-in email'}
              </button>
              {error && <p className="sync-error">{error}</p>}
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void run(() => sync.verifyCode(email.trim(), code), () => setOpen(false))
              }}
            >
              <p className="sync-line">
                <strong>Check your email</strong>
              </p>
              <p className="sync-note">Open the link on this device, or enter the 6-digit code from {email}.</p>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="6-digit code"
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button type="submit" disabled={busy || code.trim().length < 6}>
                {busy ? 'Checking…' : 'Sign in'}
              </button>
              {error && <p className="sync-error">{error}</p>}
              <button type="button" className="link-btn" onClick={() => { setSent(false); setCode(''); setError(null) }}>
                Use a different email
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
