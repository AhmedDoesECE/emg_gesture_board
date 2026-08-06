/**
 * Gesture taxonomy — must stay in sync with firmware CSV gesture_id values.
 * 0: rest, 1: fist, 2: open_hand, 3: wrist_flexion, 4: pinch
 */
export const GESTURES = [
  { id: 0, name: 'rest', label: 'Rest', description: 'Relaxed baseline — no intentional contraction.' },
  { id: 1, name: 'fist', label: 'Fist', description: 'Closed hand / power grip contraction.' },
  { id: 2, name: 'open_hand', label: 'Open Hand', description: 'Fingers extended, hand open.' },
  { id: 3, name: 'wrist_flexion', label: 'Wrist Flexion', description: 'Wrist bent toward the palm.' },
  { id: 4, name: 'pinch', label: 'Pinch', description: 'Precision pinch between thumb and finger.' },
]

export const GESTURE_BY_ID = Object.fromEntries(GESTURES.map((g) => [g.id, g]))
export const GESTURE_BY_NAME = Object.fromEntries(GESTURES.map((g) => [g.name, g]))

export function getGesture(id) {
  return GESTURE_BY_ID[id] ?? { id, name: 'unknown', label: `Unknown (${id})`, description: '' }
}
