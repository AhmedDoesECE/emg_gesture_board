# Serial contract & real-time rendering

## CSV line

```
timestamp_ms,ch1,ch2,gesture_id,confidence
1234,2048,1980,2,0.91
```

- Baud **115200**
- ADC **0–4095** (12-bit)
- **1000 Hz** nominal
- Gestures: `0 rest`, `1 fist`, `2 open_hand`, `3 wrist_flexion`, `4 pinch`

## Why lines are buffered

USB reads return arbitrary byte chunks. `createLineSplitter` accumulates text until `\n`, then parses. Never assume one `read()` = one sample.

## Mock mode

`MockGenerator` batches samples on a ~60 Hz timer to approximate 1000 Hz without flooding `setTimeout`. Same object shape as the parser output so the dashboard cannot tell the difference.

## Canvas pipeline

1. Push sample → `RingBuffer` (fixed capacity, overwrites oldest)
2. `requestAnimationFrame` → copy chronological → stroke Ch1/Ch2 paths
3. Map mid-rail (~2048) to vertical center; calibration subtracts resting offset so rest sits on the dashed line

Recharts is reserved for Analytics (low-frequency aggregates).
