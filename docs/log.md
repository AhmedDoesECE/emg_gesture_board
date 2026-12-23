## 2026-12-15
- ✅ S1 VREF: 1.65 V at pins 1, 7, 8, 14 (DMM)
- ✅ S1 load test: 1k on buffer → 1.65 V; 1k on divider → 79.3 mV (predicted 1.65 ✗, Thévenin!)
- ✅ S1 firmware: A0 streams ~1675 mV, noise ±8 mV ⭐

- ✅ S1 VREF column: jumper from MCP pin 1 + gap-hop jumper → 10 VREF holes, 1.64 V both halves; later extended to a 2nd column when it filled up
- ✅ S1 op-amp B (R_HP 10k, Rg2 2.05k, Rf 160k): pin 7 = 1.65 V
- ✅ S1 op-amp C tied off (pin 10 → VREF, pin 9 → 8): pin 8 = 1.65 V
- ✅ S1 op-amp D (R_LP 3.3k, C_LP 100 nF, 13 → 14): pin 14 = 1.65 V
- 🗂 Repo cleanup: rev 2 (STM32) firmware, KiCad, logs and BOM moved to archive_rev2 folders; sanity sketch saved in firmware/sanity_sketch
- ✅ S2 AD623 power (pin 7 → +, pin 4 → −, 100 nF pin 7 → −): rails 3.3 V, chip cool
- ✅ S2 REF (pin 5) → VREF; Rg = 10k + 1k in series, pin 8 → 1
- ❌→✅ S2 pin 6 stuck at 3.3 V: both temp VREF ties were on pin 2, so pin 3 (+IN) floated. Moved one to pin 3 → pin 6 = 1.65 V
- ✅ S2 C_HP (1 µF) AD623 pin 6 → MCP pin 5 via a jumper column: MCP pins 7 and 14 = 1.67 V
- ✅ S2 kick test: pulling/reinserting pin 3 tie → spike on plotter that settles back to baseline. Whole chain passes signal ⭐
- ❌→✅ S2 jack: continuity showed red on pin 2 and blue on pin 1 (RG!), one column left. Moved both → red = pin 3, blue = pin 2, black = VREF, red/pin 2 silent
- 🏁 Breadboard complete: all 5 checkpoints pass. Next: arm test (charger out!)
- 🏁 S4 FIRST EMG FROM MY OWN FOREARM. Pads: two small ovals on the lower palm-side forearm (too close to the wrist, to be moved up), big pad on the pinky-side wrist bone as reference. Laptop on battery. Clenching gives swings of several hundred mV up to ~1 V vs a ±8 mV resting floor: ~100× the noise, even with low placement and a 100 Hz sanity sketch. Alhamdulillah. ⭐ (docs/plots/2026-12-15_s4_first-emg.png)
- Next: confirm it's muscle, not cable motion (clench without moving arm/leads); move pads up to the muscle belly and compare; real 1 kHz firmware in ESP-IDF

## 2026-12-22
- ✅ H1 pads moved from the wrist (mostly tendon) to the mid-forearm muscle belly, palm side, centered; spots marked with pen for repeatable placement
- ✅ H1 clench (arm still, cable taped) = fast, jagged ±200–300 mV, continuous; cable wiggle (arm relaxed) = slow, smooth drift and one ~200 mV dip. EMG and motion artifact are separable by frequency → plan: digital ~20 Hz high-pass + RMS envelope (docs/plots/2026-12-22_h1_clench.png, 2026-12-22_h1_cable-wiggle.png)
- 🔧 Sanity sketch: delay(10) → delayMicroseconds(1000) for ~1 kHz streaming. Uploaded; Serial Monitor shows ~1660 mV at rest, streaming fast (after fixing: clicked Debug instead of Upload, wrong board profile, COM4 held open by Serial Monitor)
