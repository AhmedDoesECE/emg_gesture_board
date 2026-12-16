import { useState } from 'react'
import { useSerial } from '../../context/SerialContext.jsx'

export default function CalibrationFlow() {
  const { activeSource, calibration, runCalibration, clearCalibration } = useSerial()
  const [busy, setBusy] = useState(false)

  const onCalibrate = async () => {
    setBusy(true)
    try {
      await runCalibration()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Calibration</p>
          <p className="mt-1 text-sm text-subtle">
            Rest your arm quietly for 1.5s. We store your baseline so the mid-rail sits at rest.
          </p>
        </div>
        <span className={`font-mono text-xs ${calibration.ready ? 'text-accent' : 'text-muted'}`}>
          {calibration.ready ? 'Calibrated' : 'Not calibrated'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!activeSource || busy}
          onClick={onCalibrate}
          className="rounded-lg border border-border bg-surface-2 px-3 py-2 font-display text-sm font-medium text-fg transition hover:border-accent/40 disabled:opacity-40"
        >
          {busy ? 'Recording baseline…' : 'Record baseline'}
        </button>
        {calibration.ready && (
          <button
            type="button"
            onClick={clearCalibration}
            className="rounded-lg px-3 py-2 font-display text-sm text-muted hover:text-fg"
          >
            Clear
          </button>
        )}
      </div>

      {calibration.ready && (
        <p className="font-mono text-xs text-muted">
          Means · Ch1 {calibration.mean1?.toFixed(0)} · Ch2 {calibration.mean2?.toFixed(0)}
        </p>
      )}
    </div>
  )
}
