// The closing breathing cue: after the last star settles, the night stills and a soft
// circle breathes in and out, three slow breaths, before the session says goodnight.
// Nothing here hurries: a breath in takes four seconds, a breath out six.

import { BREATH } from './config.js';

/** Smoothly ease a 0..1 value in and out, so the circle never jumps. */
export function easeInOut(value) {
  return value * value * (3 - 2 * value);
}

export class Breathing {
  constructor() {
    this.active = false;
    /** Seconds since the cue began, or 0 while it waits. */
    this.elapsed = 0;
    this.finished = false;
  }

  start() {
    this.active = true;
    this.elapsed = 0;
    this.finished = false;
  }

  stop() {
    this.active = false;
    this.elapsed = 0;
    this.finished = false;
  }

  /** One breath lasts inSeconds + outSeconds; the cue ends after `breaths` of them. */
  get breathSeconds() {
    return BREATH.inSeconds + BREATH.outSeconds;
  }

  step(dt) {
    if (!this.active || this.finished) return;
    this.elapsed += dt;
    if (this.elapsed >= this.breathSeconds * BREATH.breaths) this.finished = true;
  }

  /** Which breath this is (1-based) and where inside it the cue is. */
  phase() {
    const within = this.elapsed % this.breathSeconds;
    const breath = Math.min(BREATH.breaths, Math.floor(this.elapsed / this.breathSeconds) + 1);
    if (within < BREATH.inSeconds) {
      return { kind: 'in', breath, progress: within / BREATH.inSeconds };
    }
    return {
      kind: 'out',
      breath,
      progress: (within - BREATH.inSeconds) / BREATH.outSeconds,
    };
  }

  /** The circle's radius, 0 at the start of a breath in and 1 at its fullest. */
  fullness() {
    const { kind, progress } = this.phase();
    const eased = easeInOut(Math.min(1, Math.max(0, progress)));
    return kind === 'in' ? eased : 1 - eased;
  }
}
