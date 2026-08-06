import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConnectPanel from '../components/serial/ConnectPanel.jsx'
import EmgWaveform from '../components/waveform/EmgWaveform.jsx'
import GestureBadge from '../components/gestures/GestureBadge.jsx'
import CalibrationFlow from '../components/calibration/CalibrationFlow.jsx'
import { useSerial } from '../context/SerialContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { saveSession } from '../lib/sessions.js'

export default function Dashboard() {
  const {
    ring,
    latestSample,
    recording,
    activeSource,
    startRecording,
    stopRecording,
  } = useSerial()
  const { user, configured } = useAuth()
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' })

  const onToggleRecord = async () => {
    if (!recording) {
      startRecording()
      setSaveState({ status: 'idle', message: '' })
      return
    }

    const samples = stopRecording()
    if (!samples.length) {
      setSaveState({ status: 'error', message: 'No samples captured.' })
      return
    }

    if (!configured) {
      setSaveState({
        status: 'ok',
        message: `Captured ${samples.length} samples (Supabase not configured — not uploaded).`,
      })
      return
    }

    if (!user) {
      setSaveState({
        status: 'error',
        message: `Captured ${samples.length} samples. Sign in to save to your library.`,
      })
      return
    }

    setSaveState({ status: 'saving', message: 'Uploading session…' })
    try {
      const session = await saveSession({
        samples,
        source: activeSource || 'mock',
        deviceInfo: {
          userAgent: navigator.userAgent,
          source: activeSource,
        },
        userId: user.id,
      })
      setSaveState({
        status: 'ok',
        message: `Saved session ${session.id.slice(0, 8)}… (${samples.length} samples)`,
      })
    } catch (err) {
      setSaveState({ status: 'error', message: err.message || String(err) })
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Live</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg md:text-4xl">
            Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={onToggleRecord}
          disabled={!activeSource && !recording}
          className={`rounded-lg px-4 py-2 font-display text-sm font-semibold transition disabled:opacity-40 ${
            recording
              ? 'border border-danger/40 bg-danger/10 text-danger'
              : 'border border-border bg-surface text-fg hover:border-accent/40'
          }`}
        >
          {recording ? 'Stop & save' : 'Record session'}
        </button>
      </div>

      <div className="card mt-8 p-5 md:p-6">
        <ConnectPanel />
      </div>

      {saveState.message && (
        <p
          className={`mt-4 font-mono text-sm ${
            saveState.status === 'error' ? 'text-danger' : 'text-accent'
          }`}
        >
          {saveState.message}
          {saveState.status === 'error' && !user && configured && (
            <>
              {' '}
              <Link to="/login" className="underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="card overflow-hidden p-3 md:p-4">
          <EmgWaveform ring={ring} height={360} className="border-0" />
          <div className="mt-3 flex flex-wrap gap-6 px-1 font-mono text-xs text-muted">
            <span>
              Ch1{' '}
              <span className="text-channel-1 tabular-nums">
                {latestSample ? Math.round(latestSample.rawCh1 ?? latestSample.ch1) : '—'}
              </span>
            </span>
            <span>
              Ch2{' '}
              <span className="text-channel-2 tabular-nums">
                {latestSample ? Math.round(latestSample.rawCh2 ?? latestSample.ch2) : '—'}
              </span>
            </span>
            <span>
              t{' '}
              <span className="text-subtle tabular-nums">
                {latestSample ? `${latestSample.timestampMs} ms` : '—'}
              </span>
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <GestureBadge
              gestureId={latestSample?.gestureId ?? 0}
              confidence={latestSample?.confidence ?? 0}
            />
          </div>
          <div className="card p-5">
            <CalibrationFlow />
          </div>
        </div>
      </div>
    </div>
  )
}
