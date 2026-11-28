// The screenshot scenes behind ?shot=start|mid|late|breath. Each one plays the real
// rules forward from a fresh puzzle for a fixed number of steps, steered by a simple
// autopilot that settles each star the moment it drifts into reach, so the frame is
// what a short session really looks like and the same seed always gives the same frame.

import { STEP } from './config.js';
import { SCREEN_BREATHING, SCREEN_PLAY } from './puzzle.js';

/** How long, in seconds, the opening scene lets the wheel turn before its picture is taken. */
const START_SECONDS = 6;
/** A short pause after the last settle in a scene, so the frame has settled too. */
const SETTLE_REST_SECONDS = 2;
/** Where inside the first breath the breathing picture is taken, in seconds. */
const BREATH_PICTURE_SECONDS = 2.5;

function stepForSeconds(puzzle, seconds, input) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) puzzle.step(STEP, input, null);
}

/** A bare input stand-in: the autopilot settles stars directly, never through keys. */
function silentInput() {
  return {
    axis: 0,
    takeDragDelta: () => 0,
    takeSettle: () => false,
    takeClick: () => null,
    takeRestart: () => false,
    takeGesture: () => false,
  };
}

/**
 * Set `puzzle` to the named scene (start, mid, late or breath; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, puzzle) {
  const input = silentInput();
  puzzle.reset(1);
  puzzle.screen = SCREEN_PLAY;
  const target = name === 'mid' ? 4 : name === 'late' ? 7 : name === 'breath' ? 8 : 0;
  if (target === 0) {
    stepForSeconds(puzzle, START_SECONDS, input);
    return SCREEN_PLAY;
  }
  // Let the wheel turn on its own and settle each star as it comes into reach.
  const maxSteps = Math.round(400 / STEP);
  for (let step = 0; step < maxSteps && puzzle.settledCount() < target; step += 1) {
    puzzle.step(STEP, input, null);
    const reached = puzzle.inReachShard();
    if (reached) puzzle.settle(reached, null);
  }
  if (name === 'breath') {
    // Step through the settle pause and into the first breath, mid-inhale.
    stepForSeconds(puzzle, 1.4 + BREATH_PICTURE_SECONDS, input);
    return SCREEN_BREATHING;
  }
  stepForSeconds(puzzle, SETTLE_REST_SECONDS, input);
  return SCREEN_PLAY;
}
