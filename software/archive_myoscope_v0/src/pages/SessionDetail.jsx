import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EmgWaveform from '../components/waveform/EmgWaveform.jsx'
import { RingBuffer } from '../lib/waveform/RingBuffer.js'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabase.js'
import { loadSessionWaveform } from '../lib/sessions.js'
import { getGesture } from '../lib/gestures.js'

export default function SessionDetail() {
  const { id } = useParams()
  const { user, configured } = useAuth()
  const [session, setSession] = useState(null)
  const [events, setEvents] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const ring = useMemo(() => new RingBuffer(5000), [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!configured || !supabase || !user) {
        setLoading(false)
        return
      }

      setLoading(true)
      const { data: sess, error: sErr } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', id)
        .single()

      if (cancelled) return
      if (sErr) {
        setError(sErr.message)
        setLoading(false)
        return
      }
      setSession(sess)

      const { data: ev } = await supabase
        .from('session_gesture_events')
        .select('t_ms, gesture_id, confidence')
        .eq('session_id', id)
        .order('t_ms', { ascending: true })
      if (!cancelled) setEvents(ev || [])

      if (sess.storage_path) {
        try {
          const { samples } = await loadSessionWaveform(sess.storage_path)
          ring.clear()
          const step = Math.max(1, Math.ceil(samples.length / ring.capacity))
          for (let i = 0; i < samples.length; i += step) {
            ring.push(samples[i])
          }
        } catch (err) {
          if (!cancelled) setError(err.message || String(err))
        }
      }

      if (!cancelled) setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, user, configured, ring])

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
      <Link to="/sessions" className="font-mono text-xs text-muted hover:text-accent">
        ← Library
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-fg">Session replay</h1>

      {loading && <p className="mt-8 font-mono text-sm text-muted">Loading waveform…</p>}
      {error && <p className="mt-6 font-mono text-sm text-danger">{error}</p>}

      {session && (
        <>
          <p className="mt-2 font-mono text-xs text-muted">
            {new Date(session.created_at).toLocaleString()} · {session.source} ·{' '}
            {(session.duration_ms / 1000).toFixed(1)} s
          </p>
          <div className="card mt-8 p-3 md:p-4">
            <EmgWaveform ring={ring} height={320} className="border-0" />
          </div>

          <h2 className="mt-12 font-display text-xl font-semibold text-fg">Gesture timeline</h2>
          <ul className="card mt-4 max-h-64 space-y-0 overflow-y-auto divide-y divide-border font-mono text-xs text-subtle">
            {events.slice(0, 200).map((e, i) => (
              <li key={`${e.t_ms}-${i}`} className="flex justify-between px-4 py-2">
                <span>
                  {e.t_ms} ms · {getGesture(e.gesture_id).label}
                </span>
                <span className="text-accent">{Math.round(e.confidence * 100)}%</span>
              </li>
            ))}
            {events.length === 0 && <li className="px-4 py-3 text-muted">No gesture events stored.</li>}
          </ul>
        </>
      )}
    </div>
  )
}
