// Lullock's boot and frame loop: a fixed-step simulation at 60 updates a second, a
// canvas scaled to the window, and a ?shot= mode that stages one scene and draws it
// once, for the screenshots. Sound wakes on the first gesture.

import { LullabyAudio } from './audio.js';
import { FIELD, STEP } from './config.js';
import { Input } from './input.js';
import { Puzzle } from './puzzle.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const puzzle = new Puzzle(1);
const input = new Input(canvas);
const audio = new LullabyAudio();
let muted = false;

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM' && !event.repeat) {
    muted = !muted;
    audio.setMuted(muted);
  }
});

/** Fit the 1280x720 field to the window, letterboxed, at the device's pixel ratio. */
function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * ratio);
  canvas.height = Math.round(FIELD.height * scale * ratio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}
window.addEventListener('resize', resize);
resize();

/** A line for screen readers, naming the screen and how many stars are settled. */
function announce() {
  const screens = {
    title: 'Lullock, a bedtime puzzle. Press any key to begin.',
    play: `Lullock. ${puzzle.settledCount()} of 8 stars settled. The night dims as stars settle.`,
    breathing: 'The stars are settled. Breathe in, breathe out, slowly.',
    goodnight: 'Goodnight. The stars are settled. Press R to begin again.',
  };
  const line = screens[puzzle.screen] ?? screens.play;
  if (status.textContent !== line) status.textContent = line;
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  // Screenshot mode: stage one scene, draw it once, and say so for the camera.
  stageShot(shot, puzzle);
  draw(ctx, puzzle);
  announce();
  window.__lullockReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      if (input.anyGesture) audio.ensure();
      puzzle.step(STEP, input, audio);
      accumulator -= STEP;
      steps += 1;
    }
    if (steps === 5) accumulator = 0;
    draw(ctx, puzzle);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
