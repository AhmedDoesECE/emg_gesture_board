import { getGesture } from '../../lib/gestures.js'

export default function GestureBadge({ gestureId, confidence = 0 }) {
  const gesture = getGesture(gestureId ?? 0)
  const pct = Math.round(Math.min(1, Math.max(0, confidence)) * 100)

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Classification</p>
          <p className="mt-1 font-display text-3xl font-semibold tracking-tight text-fg">
            {gesture.label}
          </p>
        </div>
        <p className="font-mono text-2xl text-accent tabular-nums">{pct}%</p>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-150 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="text-sm text-muted">{gesture.description}</p>
    </div>
  )
}
