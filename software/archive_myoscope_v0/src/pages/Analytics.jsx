import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { GESTURES } from '../lib/gestures.js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

function useChartColors() {
  const { theme } = useTheme()
  return useMemo(() => {
    const styles = getComputedStyle(document.documentElement)
    return {
      accent: styles.getPropertyValue('--myo-accent').trim() || '#E60067',
      ch2: styles.getPropertyValue('--myo-channel-2').trim() || '#9B5DE5',
      muted: styles.getPropertyValue('--myo-muted').trim() || '#8A6B77',
      surface: styles.getPropertyValue('--myo-surface').trim() || '#FFFFFF',
      border: styles.getPropertyValue('--myo-border').trim() || '#F2D6E1',
      fg: styles.getPropertyValue('--myo-fg').trim() || '#2D1E24',
    }
    // theme dependency forces refresh when palette flips
  }, [theme])
}

export default function Analytics() {
  const { user, configured } = useAuth()
  const colors = useChartColors()
  const [rows, setRows] = useState([])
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
        .select('id, created_at, duration_ms, session_metrics(quality_score, ch1_rms, ch2_rms, gesture_counts)')
        .order('created_at', { ascending: true })

      if (cancelled) return
      if (err) setError(err.message)
      else setRows(data || [])
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user, configured])

  const qualityTrend = useMemo(
    () =>
      rows.map((r) => ({
        date: new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        quality: r.session_metrics?.quality_score ?? 0,
        ch1rms: r.session_metrics?.ch1_rms ?? 0,
        ch2rms: r.session_metrics?.ch2_rms ?? 0,
      })),
    [rows],
  )

  const gestureFrequency = useMemo(() => {
    const totals = Object.fromEntries(GESTURES.map((g) => [g.id, 0]))
    for (const r of rows) {
      const counts = r.session_metrics?.gesture_counts || {}
      for (const [gid, n] of Object.entries(counts)) {
        totals[gid] = (totals[gid] || 0) + Number(n)
      }
    }
    return GESTURES.map((g) => ({
      name: g.label,
      count: totals[g.id] || 0,
    }))
  }, [rows])

  const channelStats = useMemo(() => {
    if (!rows.length) return { ch1: 0, ch2: 0 }
    const n = rows.length
    return {
      ch1: rows.reduce((a, r) => a + (r.session_metrics?.ch1_rms || 0), 0) / n,
      ch2: rows.reduce((a, r) => a + (r.session_metrics?.ch2_rms || 0), 0) / n,
    }
  }, [rows])

  const tooltipStyle = {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    color: colors.fg,
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Insights</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg md:text-4xl">Analytics</h1>
      <p className="mt-3 max-w-xl text-muted">
        Aggregate views across saved sessions — gesture frequency, signal quality trends, and
        per-channel RMS.
      </p>

      {!isSupabaseConfigured && (
        <p className="mt-8 rounded-xl border border-warn/30 bg-warn/10 p-4 font-mono text-sm text-warn">
          Configure Supabase to unlock analytics over real sessions.
        </p>
      )}

      {configured && !user && (
        <p className="mt-8 text-muted">
          <Link to="/login" className="text-accent underline">
            Sign in
          </Link>{' '}
          to load your aggregates.
        </p>
      )}

      {error && <p className="mt-6 font-mono text-sm text-danger">{error}</p>}
      {loading && <p className="mt-8 font-mono text-sm text-muted">Loading…</p>}

      {!loading && user && (
        <div className="mt-10 space-y-10">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Sessions" value={rows.length} />
            <Stat label="Avg Ch1 RMS" value={channelStats.ch1.toFixed(1)} />
            <Stat label="Avg Ch2 RMS" value={channelStats.ch2.toFixed(1)} />
          </div>

          <ChartBlock title="Gesture frequency">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={gestureFrequency}>
                <CartesianGrid stroke={colors.border} vertical={false} />
                <XAxis dataKey="name" stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 11 }} />
                <YAxis stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill={colors.accent} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartBlock>

          <ChartBlock title="Signal quality over time">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={qualityTrend}>
                <CartesianGrid stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 11 }} />
                <YAxis domain={[0, 1]} stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="quality" stroke={colors.accent} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartBlock>

          <ChartBlock title="Per-channel RMS trends">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={qualityTrend}>
                <CartesianGrid stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 11 }} />
                <YAxis stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="ch1rms" name="Ch1 RMS" stroke={colors.accent} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ch2rms" name="Ch2 RMS" stroke={colors.ch2} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartBlock>

          {rows.length === 0 && (
            <p className="text-muted">
              No metrics yet. Record a session on the{' '}
              <Link to="/dashboard" className="text-accent underline">
                dashboard
              </Link>
              .
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="card p-5">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold text-fg tabular-nums">{value}</p>
    </div>
  )
}

function ChartBlock({ title, children }) {
  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold text-fg">{title}</h2>
      <div className="card p-4">{children}</div>
    </div>
  )
}
