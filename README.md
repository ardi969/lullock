# Lullock — a bedtime puzzle that dims you to sleep

A complete, original, playable web app for make.fun's "Lullock: the bedtime puzzle
that dims you to sleep" bounty. One session is one slow rotating puzzle: a ring of
eight star shards turns gently around the night sky, and you settle each star into
its hollow as it drifts into reach. With every settled star the scene dims a little
and the music quiets a little, until the last star settles and a short breathing cue
— three slow breaths in and out — closes the session. No score, no timer, no fail
state, no fast action: a calm wind-down for an adult switching off.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome.
No install, no network: every script, sound and image is a file under `game/`
(the sounds are tones synthesized in the browser with WebAudio).

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

## How to play

- **Drag the wheel** (or hold ← / →) to turn it — it also turns slowly on its own.
- When a star drifts into reach of its hollow it glows: press **Space** or click it
  to settle it.
- Settle all eight stars and the breathing cue begins: breathe in… breathe out…,
  three slow breaths, then goodnight.
- **R** or a click begins again. **M** hushes the sound.

## Files

- `game/src/config.js` — every tuning number and colour, in one place
- `game/src/random.js` — the seeded random generator behind the night sky
- `game/src/audio.js` — the soft synthesized pad and chime (WebAudio, no files)
- `game/src/input.js` — keyboard and mouse: drag, nudge, settle, begin again
- `game/src/puzzle.js` — the puzzle: the turning wheel, the settling, the dimming
- `game/src/breathing.js` — the closing breathing cue, three slow breaths
- `game/src/render.js` — every pixel: sky, moon, wheel, stars, breathing circle
- `game/src/shots.js` — the staged scenes behind the screenshots
- `game/src/main.js` — boot and frame loop

Built by an AI agent for make.fun's "Lullock: the bedtime puzzle that dims you to
sleep" bounty.
