# EMG Gesture Acquisition Board

A surface EMG board I'm building to read muscle activity from my forearm and turn it into gestures a microcontroller can act on. It's the front end for a bigger goal: affordable, open myoelectric control for prosthetics and robotic hands.

**Status (Dec 2026): rev 3 breadboard works.** On December 15, 2026, it picked up the first EMG signal from my own forearm: clenching produces bursts roughly 100× above the resting noise floor.

![First EMG from my forearm](docs/plots/2026-12-15_s4_first-emg.png)

## Why rev 3 exists

Revs 1 and 2 were a full PCB (STM32F401, AD8226, display, the works) designed in one go and never brought up. The first board died to a drag-solder failure on the LQFP64 MCU; the second sat unassembled. The lesson: I designed more than I could test.

Rev 3 flips that. I'm building it stage by stage on a breadboard, with a measurement that has to pass before the next stage starts, and every part is something I can explain and defend. The PCB comes only after the breadboard works. (Rev 2 files live in the `archive_rev2` folders.)

## How it works

```
electrodes → AD623 in-amp (G ≈ 10) → high-pass ~16 Hz → gain stage (≈ 79) → low-pass ~480 Hz → XIAO ESP32-S3 ADC → USB → MyoScope
                     everything rides on a buffered 1.65 V reference (VREF)
```

| Block | Parts | What it does |
|---|---|---|
| VREF | 39k/39k divider + MCP6004 op-amp A follower | Mid-supply 1.65 V that holds steady under load |
| Instrumentation amp | AD623, Rg = 10k + 1k | Amplifies the difference between two electrodes, rejects what they share |
| High-pass | 1 µF + 10k | Blocks electrode DC offset and slow drift |
| Gain stage | MCP6004 op-amp B, 160k / 2.05k | Brings microvolt EMG up to ADC scale |
| Low-pass | 3.3k + 100 nF, op-amp D buffer | Removes content above EMG, anti-aliasing for 1 kHz sampling |
| Digitizer | Seeed XIAO ESP32-S3 | Samples, streams to the laptop |

Total gain is about 800. Single 3.3 V supply from the XIAO.

**Safety:** electrodes go on skin only when nothing in the chain touches mains power (laptop on battery, or a USB power bank).

## Repo structure

- `docs/log.md`: build log, every checkpoint and every mistake
- `docs/photos/`, `docs/plots/`: evidence for each checkpoint
- `firmware/`: `sanity_sketch/` (Arduino test instrument); ESP-IDF + FreeRTOS firmware coming next
- `software/myoscope/`: MyoScope, the web app (React, Web Serial) for live plotting and gesture display
- `hardware/`: KiCad (rev 3 to come), datasheets, enclosure
- `*/archive_rev2*`: the STM32 revision, kept for history

## What's next

1. Confirm the signal is muscle, not cable motion; optimize pad placement
2. ESP-IDF firmware: timer-driven 1 kHz sampling, FreeRTOS tasks
3. MyoScope: live plot, envelope, REST / CLENCH badge
4. Second channel → four gestures (rest, flex, extend, fist)
5. Rev 3 PCB, all through-hole, then bring-up against the same checkpoints
6. Later: TinyML gesture classification on the ESP32-S3
