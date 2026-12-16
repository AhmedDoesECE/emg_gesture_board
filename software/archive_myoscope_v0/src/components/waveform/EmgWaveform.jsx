import { useEffect, useRef } from 'react'
import { EmgCanvasPlotter } from '../../lib/waveform/EmgCanvasPlotter.js'
import { useTheme } from '../../context/ThemeContext.jsx'

function readChannelColors() {
  const styles = getComputedStyle(document.documentElement)
  return {
    color1: styles.getPropertyValue('--myo-channel-1').trim() || '#E60067',
    color2: styles.getPropertyValue('--myo-channel-2').trim() || '#9B5DE5',
    grid: styles.getPropertyValue('--myo-border').trim() || '#F2D6E1',
    mid: styles.getPropertyValue('--myo-accent').trim() || '#E60067',
  }
}

/**
 * React wrapper around EmgCanvasPlotter.
 * Re-reads CSS channel colors when the theme changes.
 */
export default function EmgWaveform({ ring, className = '', height = 280 }) {
  const canvasRef = useRef(null)
  const plotterRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    if (!canvasRef.current || !ring) return undefined
    const colors = readChannelColors()
    const plotter = new EmgCanvasPlotter(canvasRef.current, ring, {
      color1: colors.color1,
      color2: colors.color2,
      gridColor: colors.grid,
      midColor: colors.mid,
    })
    plotterRef.current = plotter
    plotter.start()

    const onResize = () => plotter.draw()
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      plotter.stop()
      plotterRef.current = null
    }
  }, [ring, theme])

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-border bg-surface ${className}`}
      style={{ height }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="pointer-events-none absolute left-3 top-3 flex gap-4 font-mono text-[10px] uppercase tracking-widest text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-channel-1" />
          Ch1
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-channel-2" />
          Ch2
        </span>
      </div>
    </div>
  )
}
