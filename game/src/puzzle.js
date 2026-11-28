// The puzzle itself: one slow ring of star shards turning around the night sky.
// The wheel turns on its own at a gentle pace; the player drags it or nudges it with
// the arrow keys, and settles a shard with Space or a click when it drifts into reach
// of its hollow. Each settled star dims the scene a little and quiets the music a
// little. When the last star settles, the night stills and a breathing cue closes the
// session. No score, no timer, no fail state, no fast action.

import { BREATH, DIM, FIELD, SHARD_COUNT, STEP, WHEEL, homeOffset } from './config.js';
import { Breathing } from './breathing.js';
import { mulberry32 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_GOODNIGHT = 'goodnight';

/** Wrap an angle into (-PI, PI], so the distance between two angles is the short way round. */
export function wrapAngle(angle) {
  let wrapped = angle;
  while (wrapped > Math.PI) wrapped -= 2 * Math.PI;
  while (wrapped <= -Math.PI) wrapped += 2 * Math.PI;
  return wrapped;
}

export class Puzzle {
  constructor(seed = 1) {
    this.breathing = new Breathing();
    this.reset(seed);
  }

  reset(seed = 1) {
    this.seed = seed;
    this.screen = SCREEN_TITLE;
    this.time = 0;
    this.wheelAngle = 0;
    this.settlePause = 0;
    this.breathing.stop();
    this.shards = [];
    for (let index = 0; index < SHARD_COUNT; index += 1) {
      const base = (index / SHARD_COUNT) * 2 * Math.PI;
      this.shards.push({
        index,
        base,
        home: base + homeOffset(index),
        settled: false,
        /** A glow that flares when the shard settles, then fades. */
        pulse: 0,
      });
    }
    const random = mulberry32(seed * 7919 + 13);
    this.stars = [];
    for (let index = 0; index < 110; index += 1) {
      this.stars.push({
        x: random() * FIELD.width,
        y: random() * FIELD.height * 0.72,
        radius: 0.6 + random() * 1.5,
        phase: random() * 2 * Math.PI,
        speed: 0.25 + random() * 0.6,
      });
    }
  }

  /** How many of the night's stars are settled, from 0 to 1. */
  progress() {
    return this.settledCount() / SHARD_COUNT;
  }

  settledCount() {
    let count = 0;
    for (const shard of this.shards) if (shard.settled) count += 1;
    return count;
  }

  /** How bright the scene is: full at the start, dim by the end. */
  light() {
    return DIM.lightFrom + (DIM.lightTo - DIM.lightFrom) * this.progress();
  }

  /** Where an unsettled shard rides on the wheel, in radians. */
  shardAngle(shard) {
    return this.wheelAngle + shard.base;
  }

  /** A shard's place on the screen, settled in its hollow or riding the wheel. */
  shardPosition(shard) {
    const angle = shard.settled ? shard.home : this.shardAngle(shard);
    return {
      x: WHEEL.cx + WHEEL.radius * Math.cos(angle),
      y: WHEEL.cy + WHEEL.radius * Math.sin(angle),
    };
  }

  /** The one unsettled shard close enough to its hollow to settle, or null. */
  inReachShard() {
    for (const shard of this.shards) {
      if (shard.settled) continue;
      const distance = Math.abs(wrapAngle(shard.home - this.shardAngle(shard)));
      if (distance < WHEEL.alignTolerance) return shard;
    }
    return null;
  }

  settle(shard, audio) {
    shard.settled = true;
    shard.pulse = 1;
    if (audio) audio.chime();
    if (this.settledCount() === SHARD_COUNT) {
      this.screen = SCREEN_BREATHING;
      this.settlePause = BREATH.settlePauseSeconds;
      this.breathing.start();
      if (audio) audio.breathTone();
    }
  }

  step(dt, input, audio) {
    this.time += dt;
    for (const shard of this.shards) {
      if (shard.pulse > 0) shard.pulse = Math.max(0, shard.pulse - dt / 1.6);
    }
    if (this.screen === SCREEN_TITLE) {
      if (input.takeGesture()) this.screen = SCREEN_PLAY;
      return;
    }
    if (this.screen === SCREEN_GOODNIGHT) {
      if (input.takeRestart() || input.takeClick()) {
        this.reset(this.seed);
        this.screen = SCREEN_PLAY;
      }
      return;
    }
    if (this.screen === SCREEN_BREATHING) {
      // Clicks and keys during the breathing cue do nothing: drain them, so a
      // press now cannot restart the session the moment goodnight arrives.
      input.takeClick();
      input.takeRestart();
      input.takeSettle();
      if (this.settlePause > 0) {
        this.settlePause -= dt;
      } else {
        this.breathing.step(dt);
        if (this.breathing.finished) this.screen = SCREEN_GOODNIGHT;
      }
      return;
    }
    // Playing: the wheel turns on its own, and the player turns it too.
    const autoSpeed = (2 * Math.PI) / WHEEL.autoSecondsPerTurn;
    this.wheelAngle += autoSpeed * dt;
    this.wheelAngle += input.axis * WHEEL.keySpeed * dt;
    this.wheelAngle += input.takeDragDelta();
    const reached = this.inReachShard();
    let settleIt = input.takeSettle();
    const click = input.takeClick();
    if (click && reached) {
      const position = this.shardPosition(reached);
      const distance = Math.hypot(click.x - position.x, click.y - position.y);
      if (distance < 64) settleIt = true;
    }
    if (settleIt && reached) this.settle(reached, audio);
    if (audio) audio.setProgress(this.progress());
  }
}
