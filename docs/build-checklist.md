# EMG Gesture Acquisition Board — Build Checklist

Check items off by editing this file and changing `[ ]` to `[x]`, then commit.
Example: `- [x] Done item`

## Phase 1 — Design (Symbolic / Schematic)
- [ ] KiCad project created, repo initialized
- [ ] STM32F401 symbol placed + power pins connected
- [ ] Crystal + load capacitors added
- [ ] BOOT0 / NRST circuitry added
- [ ] SWD programming header added
- [ ] Power supply stage (AMS1117-3.3) schematic complete
- [ ] Analog/digital ground split planned
- [ ] Ferrite bead placed between digital/analog rails
- [ ] Instrumentation amp (AD8226) stage — Channel 1
- [ ] Instrumentation amp (AD8226) stage — Channel 2
- [ ] Bias reference (1.65V) generation circuit
- [ ] Bandpass filter stage — Channel 1
- [ ] Bandpass filter stage — Channel 2
- [ ] Notch filter (60Hz) stage
- [ ] Electrode connectors (JST-XH) + series protection resistors
- [ ] ST7789 SPI TFT connection (SCK, MOSI, CS, DC, RST, 3V3, GND)
- [ ] UART debug header
- [ ] Status LEDs + calibration button
- [ ] Full schematic reviewed for ERC (electrical rules check) errors

## Phase 2 — PCB Layout
- [ ] Board outline defined (~100x80mm target)
- [ ] Analog ground pour separated from digital ground pour
- [ ] Single ground join point identified
- [ ] Component placement — analog front end grouped away from STM32/digital
- [ ] Routing complete
- [ ] Design Rule Check (DRC) passed
- [ ] Silkscreen labels reviewed for clarity
- [ ] Gerbers exported

## Phase 3 — Sourcing
- [ ] DigiKey order placed (ICs + precision resistors)
- [ ] Amazon order placed (passives kit, connectors, misc)
- [ ] PCB fab order placed (JLCPCB or similar, bare board only)
- [ ] All parts received and verified against BOM

## Phase 4 — Assembly
- [ ] Photo: bare PCB before soldering
- [ ] Passives soldered
- [ ] ICs soldered (INA/op-amps/STM32)
- [ ] Photo: mid-assembly
- [ ] Connectors + headers soldered
- [ ] Visual inspection / continuity check with multimeter
- [ ] Photo: fully populated board

## Phase 5 — Bring-up
- [ ] Power-on test (check 3.3V rail with multimeter BEFORE plugging in STM32... verify no shorts first)
- [ ] Photo: first power-on
- [ ] ST-Link connects, chip detected
- [ ] Blink test (basic GPIO firmware) passes
- [ ] ADC reads stable idle voltage (~1.65V bias confirmed)
- [ ] Signal visible when flexing muscle (scope or serial plot)
- [ ] TFT displays live waveform

## Phase 6 — Firmware & Classification
- [ ] Multi-channel synchronized ADC sampling working
- [ ] Envelope detection implemented
- [ ] Basic threshold-based gesture classification working
- [ ] Calibration routine implemented
- [ ] UART/serial data streaming to laptop

## Phase 7 — Software (Cursor-built companion app)
- [ ] Serial data ingestion working
- [ ] Live signal visualization
- [ ] Gesture log/history view

## Phase 8 — Documentation & Wrap-up
- [ ] README.md finalized with photos + summary
- [ ] Build log complete
- [ ] design-decisions.md written (the "why" behind key choices)
- [ ] Photo: final board in use
- [ ] Repo cleaned up, unused branches removed
