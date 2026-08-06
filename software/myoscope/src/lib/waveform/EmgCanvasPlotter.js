import { ADC_MAX } from '../serial/parser.js'

/**
 * Canvas 2D EMG plotter driven by requestAnimationFrame.
 *
 * React never sees individual samples — only this class reads the ring
 * buffer and paints paths. That separation is what keeps 60 fps possible
 * at 1000 Hz ingest rates.
 */

export class EmgCanvasPlotter {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('./RingBuffer.js').RingBuffer} ring
   * @param {{ color1?: string, color2?: string, midrail?: number }} [opts]
   */
  constructor(canvas, ring, opts = {}) {
    this.canvas = canvas
    this.ring = ring
    this.color1 = opts.color1 ?? '#E60067'
    this.color2 = opts.color2 ?? '#9B5DE5'
    this.gridColor = opts.gridColor ?? 'rgba(242, 214, 225, 0.7)'
    this.midColor = opts.midColor ?? '#E60067'
    this.midrail = opts.midrail ?? ADC_MAX / 2
    this.raf = null
    this.running = false
    this._scratch1 = new Float32Array(ring.capacity)
    this._scratch2 = new Float32Array(ring.capacity)
    this.dpr = 1
  }

  start() {
    if (this.running) return
    this.running = true
    this.#resize()
    const loop = () => {
      if (!this.running) return
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop() {
    this.running = false
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = null
  }

  #resize() {
    const parent = this.canvas.parentElement
    if (!parent) return
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = parent.clientWidth
    const h = parent.clientHeight
    this.canvas.width = Math.max(1, Math.floor(w * this.dpr))
    this.canvas.height = Math.max(1, Math.floor(h * this.dpr))
    this.canvas.style.width = `${w}px`
    this.canvas.style.height = `${h}px`
  }

  draw() {
    // Recheck size each frame cheaply — parent may have resized.
    const parent = this.canvas.parentElement
    if (parent) {
      const targetW = Math.floor(parent.clientWidth * this.dpr)
      if (targetW !== this.canvas.width) this.#resize()
    }

    const ctx = this.canvas.getContext('2d')
    const w = this.canvas.width
    const h = this.canvas.height
    ctx.clearRect(0, 0, w, h)

    // Subtle grid from theme border color
    ctx.strokeStyle = this.gridColor
    ctx.globalAlpha = 0.55
    ctx.lineWidth = 1
    for (let i = 1; i < 4; i += 1) {
      const y = (h / 4) * i
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Mid-rail reference (ADC center ≈ 2048 for a 12-bit bipolar-around-mid setup)
    const midY = h / 2
    ctx.strokeStyle = this.midColor
    ctx.globalAlpha = 0.28
    ctx.setLineDash([6 * this.dpr, 6 * this.dpr])
    ctx.beginPath()
    ctx.moveTo(0, midY)
    ctx.lineTo(w, midY)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    const n = this.ring.copyChronological(this._scratch1, this._scratch2)
    if (n < 2) return

    this.#strokeChannel(ctx, this._scratch1, n, w, h, this.color1)
    this.#strokeChannel(ctx, this._scratch2, n, w, h, this.color2)
  }

  #strokeChannel(ctx, data, n, w, h, color) {
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5 * this.dpr
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    // Map ADC 0..4095 → canvas y (inverted: larger ADC draws higher visually
    // after centering around midrail with headroom).
    const scale = h / (ADC_MAX * 1.05)

    for (let i = 0; i < n; i += 1) {
      const x = (i / (n - 1)) * w
      const y = h / 2 - (data[i] - this.midrail) * scale
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}
