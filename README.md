# EMG Gesture Acquisition Board

This is a hand-solderable, two-channel surface EMG board I've been building, the kind of thing you'd use to read muscle activity from the forearm and turn it into something a microcontroller can actually work with. Started this after my first wearable project ran into assembly-cost walls I couldn't get past on my own. Wanted the next thing to be something I could build entirely with a soldering iron, my own two hands, and parts I could actually source and understand end to end.

## Why this exists

Affordable myoelectric prosthetic control depends on decent EMG signal acquisition hardware, and a lot of what's out there is either a sealed single-channel black box or genuinely expensive lab equipment. This board is my attempt at something in between: real multi-channel acquisition, tunable, fully open, and something I can explain from the ground up because I derived almost every part of it by hand before building it.

## What's actually on this board

Two full EMG channels (electrode, instrumentation amp, bandpass filter, second-stage gain, then the STM32's ADC), a proper analog and digital ground split, a bias reference so the signal fits inside the ADC's window, an SPI color display for live waveform visualization, and the usual supporting cast: power regulation, SWD programming header, UART debug link.

Everything's through-hole. That was non-negotiable from the start. I wanted to be able to build this myself, by hand, start to finish, not just design it and send it off to get assembled somewhere.

## Where things stand right now

- Schematic: done, ERC clean
- PCB layout: done, DRC clean, ordered from JLCPCB, and now actually in hand
- Enclosure: fully modeled in Fusion 360, at the printer now
- Firmware: architecture fully planned, code not written yet
- Companion app (MyoScope): scoped and in progress via Cursor
- Components: mostly sourced. Big thanks to Hopeman Machine Shop for covering a huge chunk of the passives and lending me soldering tools, and to DigiKey for the precision parts, once a USPS mixup gets sorted out

## Repo structure

- `hardware/kicad/`, schematic and PCB files
- `hardware/datasheets/`, component datasheets
- `firmware/`, STM32 firmware (in progress)
- `software/`, MyoScope, the companion visualization app
- `docs/`, everything else: build log, design reasoning, BOM, shopping guides, firmware and enclosure walkthroughs, and a growing pile of notes to self

## The docs are the real deal here

I've tried to actually document why things are the way they are, not just what they are. `design-decisions.md` walks through the theory and reasoning behind every section of the circuit, and `build-log.md` is basically a running diary of the whole process, mistakes included. If you're trying to build something like this yourself, start there.

## What's next

The board and most of the parts are in hand now, so the next step is working through a staged bring-up and debugging process rather than just powering the whole thing on and hoping. Then real firmware. Then, hopefully, watching an actual signal from my own arm show up on that little screen for the first time. After that, there's a whole second project waiting in the wings: turning this into something that can actually drive a robotic gripper. But one thing at a time.
