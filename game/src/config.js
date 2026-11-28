// Every tuning number and colour for Lullock, in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The lullaby wheel: one slow ring of star shards turning around the night sky. */
export const WHEEL = {
  cx: 640,
  cy: 372,
  radius: 212,
  /** One full turn takes this long, in seconds: unhurried, never rushed. */
  autoSecondsPerTurn: 110,
  /** Radians per second while an arrow key is held: a gentle nudge, not a spin. */
  keySpeed: 0.85,
  /** How close, in radians, a shard must be to its hollow to be settled. */
  alignTolerance: 0.075,
};

/** Eight shards, one for each point of the night. */
export const SHARD_COUNT = 8;

/**
 * Each shard's hollow sits at a different offset from where the shard rides on the
 * wheel, so the shards come into reach one at a time as the wheel turns: the offsets
 * are 23 + 47*i degrees, 47 and 360 being coprime, so no two ever coincide.
 */
export function homeOffset(index) {
  return ((23 + 47 * index) % 360) * (Math.PI / 180);
}

/** The closing breathing cue: slow breaths in and out, three times. */
export const BREATH = {
  inSeconds: 4,
  outSeconds: 6,
  breaths: 3,
  /** A short stillness after the last shard settles, before the first breath. */
  settlePauseSeconds: 1.4,
};

/** How bright the scene is at the start and at the end, and how loud the music is. */
export const DIM = {
  lightFrom: 1,
  lightTo: 0.42,
  volumeFrom: 0.5,
  volumeTo: 0.08,
};

/** A calm, low-contrast night palette that stays readable as it darkens. */
export const PALETTE = {
  skyTop: '#1b2142',
  skyBottom: '#2e2a4e',
  hillFar: '#191c36',
  hillNear: '#12142a',
  moon: '#f2e3b3',
  moonGlow: '#e8d9a8',
  star: '#e8e4ff',
  ring: '#7a70a3',
  ringFaint: '#57507e',
  hollow: '#8f86b8',
  shard: '#ffd9a0',
  shardCore: '#fff3d6',
  text: '#ddd8ef',
  muted: '#9d95bd',
  breathRing: '#c9bfe8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
