import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

export default function Sessions() {
  const { user, configured } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!configured || !supabase || !user) {
        setLoading(false)
        return
      }
      setLoading(true)
      const { data, error: err } = await supabase
        .from('sessions')
        .select('id, created_at, duration_ms, source, sample_rate, storage_path')
        .order('created_at', { ascending: false })
      if (cancelled) return
      if (err) setError(err.message)
      else setSessions(data || [])
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user, configured])

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Library</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg md:text-4xl">Sessions</h1>
      <p className="mt-3 max-w-xl text-muted">
        Browse recordings uploaded from the live dashboard. Waveforms live in Supabase Storage;
        metadata and gesture timelines live in Postgres.
      </p>

      {!isSupabaseConfigured && (
        <p className="mt-8 rounded-xl border border-warn/30 bg-warn/10 p-4 font-mono text-sm text-warn">
          Supabase is not configured. Add credentials to <code>.env.local</code> and run the migration
          to enable the session library.
        </p>
      )}

      {configured && !user && (
        <p className="mt-8 text-muted">
          <Link to="/login" className="text-accent underline">
            Sign in
          </Link>{' '}
          to view your sessions.
        </p>
      )}

      {error && <p className="mt-6 font-mono text-sm text-danger">{error}</p>}
      {loading && <p className="mt-8 font-mono text-sm text-muted">Loading…</p>}

      {!loading && user && sessions.length === 0 && (
        <p className="mt-8 text-muted">
          No sessions yet.{' '}
          <Link to="/dashboard" className="text-accent underline">
            Record one on the dashboard
          </Link>
          .
        </p>
      )}

      <ul className="card mt-10 divide-y divide-border overflow-hidden">
        {sessions.map((s) => (
          <li key={s.id}>
            <Link
              to={`/sessions/${s.id}`}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-canvas"
            >
              <div>
                <p className="font-display text-lg text-fg">
                  {new Date(s.created_at).toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-xs text-muted">
                  {s.source} · {s.sample_rate} Hz · {(s.duration_ms / 1000).toFixed(1)} s
                </p>
              </div>
              <span className="font-mono text-xs text-accent">{s.id.slice(0, 8)}…</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
