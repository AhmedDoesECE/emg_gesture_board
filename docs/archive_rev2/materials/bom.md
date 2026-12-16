# EMG Gesture Acquisition Board — Bill of Materials (BOM)

Check items off as you order/receive them by changing `[ ]` to `[x]`.

## Core Compute
- [ ] STM32F401RET6, LQFP64 — DigiKey
- [ ] 8MHz crystal, HC49 THT — DigiKey
- [ ] 20pF load capacitor x2 (for crystal) — DigiKey/Amazon kit
- [ ] 10kΩ resistor — BOOT0 pull-down — Amazon kit
- [ ] 10kΩ resistor — NRST pull-up — Amazon kit
- [ ] Tactile reset button, THT — Amazon
- [ ] 4-pin 2.54mm header (SWD: SWDIO/SWCLK/GND/3V3) — Amazon
- [ ] 100nF ceramic capacitor x5 (VDD decoupling) — Amazon kit
- [ ] 4.7µF electrolytic/tantalum capacitor x1 (bulk decoupling) — Amazon/DigiKey
- [ ] 1µF ceramic capacitor x1 (near VDDA) — Amazon kit

## Power Supply
- [ ] AMS1117-3.3 regulator, SOT-223 — DigiKey/LCSC
- [ ] Ferrite bead (analog/digital rail split) — DigiKey
- [ ] SPDT slide switch, THT — Amazon
- [ ] LED (power indicator) — Amazon kit
- [ ] 330Ω resistor (for power LED) — Amazon kit
- [ ] Battery holder (2xAA or 9V clip) — Amazon

## Instrumentation Amps (per channel — x2 for 2-channel build)
- [ ] AD8226 instrumentation amp, SOIC-8 — DigiKey (x2)
- [ ] Gain-set resistor (RG), 1% tolerance — DigiKey precision (x2, value TBD)
- [ ] SOIC-8 to DIP breakout adapter (optional, first-attempt safety net) — Amazon (x2)

## Filter & Buffer Stages
- [ ] TL074CN quad op-amp, DIP-14 — DigiKey (x2)
- [ ] High-pass filter resistor (~160kΩ), 1% — DigiKey precision (per channel)
- [ ] High-pass filter capacitor (~47nF) — Amazon cap kit (per channel)
- [ ] Low-pass filter resistor (~3.3kΩ), 1% — DigiKey precision (per channel)
- [ ] Low-pass filter capacitor (~100nF) — Amazon cap kit (per channel)

## Reference/Bias Generation
- [ ] 10kΩ 1% resistor x2 (voltage divider) — DigiKey
- [ ] 1µF ceramic capacitor x1 (reference stability) — Amazon kit

## Electrode Interface
- [ ] JST-XH 3-pin connector x2 (one per channel) — Amazon/DigiKey
- [ ] JST-XH 3-pin connector x1 (shared reference) — Amazon/DigiKey
- [ ] 1kΩ series protection resistor — Amazon kit (one per electrode line)

## Display & UI
- [ ] ST7789 240x240 SPI TFT breakout module — Amazon/DigiKey
- [ ] Tactile push button (calibration) — Amazon
- [ ] 10kΩ pull-down resistor (for button) — Amazon kit
- [ ] Status LED x2–4 — Amazon kit
- [ ] 330Ω resistor x2–4 (for status LEDs) — Amazon kit

## Debug / Communication
- [ ] 3-pin header (TX/RX/GND) for UART serial logging — Amazon

## PCB & Fabrication
- [ ] Bare PCB order placed (JLCPCB or similar — board only, no assembly)

## Tools (if not already owned)
- [ ] Fine-tip soldering iron
- [ ] Flux pen/paste
- [ ] Solder wick or desoldering pump
- [ ] Multimeter
- [ ] ST-Link programmer/debugger
