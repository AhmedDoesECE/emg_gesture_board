/**
 * Fixed-capacity circular buffer for EMG samples.
 *
 * Why a ring buffer? At 1000 Hz we cannot grow an array forever. We keep
 * only the last N samples (e.g. 3000 ≈ 3 seconds of history for the live
 * plot). Write index wraps with modulo capacity.
 *
 * Storage is a plain Float32Array of interleaved [ch1, ch2] pairs for
 * cache-friendly reads in the Canvas plotter.
 */

export class RingBuffer {
  /**
   * @param {number} capacity — number of samples (not bytes)
   */
  constructor(capacity = 3000) {
    this.capacity = capacity
    this.ch1 = new Float32Array(capacity)
    this.ch2 = new Float32Array(capacity)
    this.writeIndex = 0
    this.length = 0
    this.latest = null
  }

  push(sample) {
    const i = this.writeIndex
    this.ch1[i] = sample.ch1
    this.ch2[i] = sample.ch2
    this.writeIndex = (i + 1) % this.capacity
    if (this.length < this.capacity) this.length += 1
    this.latest = sample
  }

  clear() {
    this.writeIndex = 0
    this.length = 0
    this.latest = null
  }

  /**
   * Copies samples in chronological order into destination arrays
   * (oldest → newest). Dest must be at least `this.length` long, or pass
   * `outLength` to downsample by taking every k-th sample.
   */
  copyChronological(outCh1, outCh2) {
    const n = this.length
    if (n === 0) return 0

    // Oldest sample sits at writeIndex when the buffer is full;
    // otherwise it is at index 0.
    const start = this.length === this.capacity ? this.writeIndex : 0
    for (let i = 0; i < n; i += 1) {
      const src = (start + i) % this.capacity
      outCh1[i] = this.ch1[src]
      outCh2[i] = this.ch2[src]
    }
    return n
  }
}
