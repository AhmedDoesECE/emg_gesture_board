# EMG Gesture Acquisition Board

An open, hand-solderable, multi-channel surface EMG signal acquisition and gesture classification board — built as a low-cost instrumentation layer for open prosthetics and human-machine interface research.

## Status
🚧 In progress — schematic design phase.

## Why this project exists
Affordable myoelectric prosthetic control depends on multi-channel EMG acquisition hardware that's tunable and gives access to raw signal data. This board is a hand-buildable, fully open demonstration of that instrumentation layer — the foundation researchers need before building gesture-classification algorithms on top.

## Repo structure
- `hardware/kicad/` — schematic + PCB design files
- `hardware/datasheets/` — component datasheets
- `firmware/` — STM32 firmware
- `software/` — companion visualization/logging app
- `docs/` — build log, design decisions, photos, checklist

## Core design
- STM32F401 (LQFP48) — signal processing + classification
- AD8226 instrumentation amplifiers — per-channel EMG front end
- TL074 quad op-amps — filtering + bias reference
- Analog/digital ground-split power architecture

See `docs/build-checklist.md` for full build progress.
