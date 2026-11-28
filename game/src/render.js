// Every pixel of Lullock: a deep indigo night, a pale moon sinking as the session
// goes on, a slow ring of glowing star shards, and, at the end, a breathing circle.
// The scene is drawn in layers — sky, wheel, then the dimming veil, then the shards
// and words on top, so the puzzle stays readable even as the night darkens.

import { BREATH, FIELD, FONT, PALETTE, SERIF, SHARD_COUNT, WHEEL } from './config.js';
import { SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './puzzle.js';

/** A #rrggbb colour with the given alpha, as an rgba() string. */
function rgba(hex, alpha) {
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

/** A four-pointed star path, centred where asked, with one point up. */
function starPath(ctx, x, y, radius, rotation) {
  ctx.beginPath();
  for (let point = 0; point < 8; point += 1) {
    const angle = rotation + (point * Math.PI) / 4 - Math.PI / 2;
    const distance = point % 2 === 0 ? radius : radius * 0.32;
    const px = x + distance * Math.cos(angle);
    const py = y + distance * Math.sin(angle);
    if (point === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSky(ctx, puzzle, light) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, rgba(PALETTE.skyTop, light));
  gradient.addColorStop(1, rgba(PALETTE.skyBottom, light));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of puzzle.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(star.phase + puzzle.time * star.speed);
    ctx.fillStyle = rgba(PALETTE.star, 0.75 * twinkle * light);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function drawMoon(ctx, puzzle, light) {
  const progress = puzzle.progress();
  const x = 1006;
  const y = 132 + 128 * progress;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 120);
  glow.addColorStop(0, rgba(PALETTE.moonGlow, 0.35 * light));
  glow.addColorStop(1, rgba(PALETTE.moonGlow, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 120, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = rgba(PALETTE.moon, 0.95 * (0.55 + 0.45 * light));
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, 2 * Math.PI);
  ctx.fill();
}

function drawHills(ctx, light) {
  ctx.fillStyle = rgba(PALETTE.hillFar, 0.9 * light + 0.1);
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.bezierCurveTo(220, 560, 420, 600, 640, 585);
  ctx.bezierCurveTo(860, 570, 1060, 610, FIELD.width, 575);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba(PALETTE.hillNear, 0.9 * light + 0.1);
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.bezierCurveTo(260, 640, 480, 660, 700, 650);
  ctx.bezierCurveTo(920, 640, 1100, 665, FIELD.width, 650);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawWheel(ctx, puzzle, light) {
  const { cx, cy, radius } = WHEEL;
  ctx.strokeStyle = rgba(PALETTE.ringFaint, 0.5 * light);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.ring, 0.55 * light);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 16, 0, 2 * Math.PI);
  ctx.stroke();
  // Tick marks ride the wheel, so its slow turning is visible.
  ctx.strokeStyle = rgba(PALETTE.ring, 0.4 * light);
  ctx.lineWidth = 2;
  for (let tick = 0; tick < 24; tick += 1) {
    const angle = puzzle.wheelAngle + (tick / 24) * 2 * Math.PI;
    const inner = radius - 24;
    const outer = tick % 6 === 0 ? radius - 32 : radius - 27;
    ctx.beginPath();
    ctx.moveTo(cx + inner * Math.cos(angle), cy + inner * Math.sin(angle));
    ctx.lineTo(cx + outer * Math.cos(angle), cy + outer * Math.sin(angle));
    ctx.stroke();
  }
  // The hollows: faint dotted rings where each star belongs.
  for (const shard of puzzle.shards) {
    const x = cx + radius * Math.cos(shard.home);
    const y = cy + radius * Math.sin(shard.home);
    ctx.strokeStyle = rgba(PALETTE.hollow, (shard.settled ? 0.35 : 0.6) * light);
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    starPath(ctx, x, y, 7, 0);
    ctx.strokeStyle = rgba(PALETTE.hollow, 0.45 * light);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // A small crescent at the wheel's centre, turning gently against the ring.
  const crescent = -puzzle.wheelAngle * 0.25;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(crescent);
  ctx.fillStyle = rgba(PALETTE.moon, 0.5 * light);
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = rgba(PALETTE.skyTop, 0.85 * light + 0.1);
  ctx.beginPath();
  ctx.arc(10, -6, 22, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
}

function drawShards(ctx, puzzle, light) {
  const reached = puzzle.screen === SCREEN_PLAY ? puzzle.inReachShard() : null;
  for (const shard of puzzle.shards) {
    const position = puzzle.shardPosition(shard);
    const glow = shard.settled ? 0.9 : 0.85;
    let radius = shard.settled ? 13 : 16;
    let alpha = glow * (0.6 + 0.4 * light);
    let blur = 16;
    if (shard === reached) {
      radius = 19 + 2 * Math.sin(puzzle.time * 2.4);
      alpha = 1;
      blur = 30;
    }
    if (shard.pulse > 0) {
      radius += 5 * shard.pulse;
      blur += 22 * shard.pulse;
    }
    ctx.save();
    ctx.shadowColor = PALETTE.shard;
    ctx.shadowBlur = blur;
    starPath(ctx, position.x, position.y, radius, shard.settled ? 0 : puzzle.time * 0.15);
    ctx.fillStyle = rgba(PALETTE.shard, alpha);
    ctx.fill();
    starPath(ctx, position.x, position.y, radius * 0.45, shard.settled ? 0 : puzzle.time * 0.15);
    ctx.fillStyle = rgba(PALETTE.shardCore, alpha);
    ctx.fill();
    ctx.restore();
    if (shard === reached) {
      ctx.strokeStyle = rgba(PALETTE.shardCore, 0.7);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(position.x, position.y, 30 + 3 * Math.sin(puzzle.time * 2.4), 0, 2 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = rgba(PALETTE.text, 0.85);
      ctx.font = `16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('press space to settle', position.x, position.y - 52);
    }
  }
}

function drawTitle(ctx, puzzle) {
  ctx.fillStyle = rgba(PALETTE.text, 0.95);
  ctx.font = `64px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Lullock', FIELD.width / 2, 168);
  ctx.fillStyle = rgba(PALETTE.muted, 0.9);
  ctx.font = `19px ${FONT}`;
  ctx.fillText('a bedtime puzzle that dims you to sleep', FIELD.width / 2, 216);
  ctx.fillStyle = rgba(PALETTE.text, 0.85);
  ctx.font = `17px ${FONT}`;
  ctx.fillText('drag the wheel · ← → to turn · space to settle a glowing star', FIELD.width / 2, 628);
  ctx.fillStyle = rgba(PALETTE.muted, 0.85);
  ctx.font = `15px ${FONT}`;
  ctx.fillText('click or press any key to begin', FIELD.width / 2, 660);
}

function drawHud(ctx, puzzle, light) {
  ctx.fillStyle = rgba(PALETTE.text, 0.75 * (0.5 + 0.5 * light));
  ctx.font = `22px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Lullock', FIELD.width / 2, 44);
  // Eight small dots: one lit for each star that has settled.
  for (let index = 0; index < SHARD_COUNT; index += 1) {
    const x = FIELD.width / 2 - ((SHARD_COUNT - 1) * 22) / 2 + index * 22;
    ctx.fillStyle =
      index < puzzle.settledCount()
        ? rgba(PALETTE.shard, 0.95)
        : rgba(PALETTE.muted, 0.5 * light + 0.2);
    ctx.beginPath();
    ctx.arc(x, 74, 4, 0, 2 * Math.PI);
    ctx.fill();
  }
  if (puzzle.settledCount() === 0) {
    ctx.fillStyle = rgba(PALETTE.muted, 0.85);
    ctx.font = `15px ${FONT}`;
    ctx.fillText('drag the wheel · ← → to turn · space to settle a glowing star', FIELD.width / 2, 690);
  } else if (puzzle.settledCount() < SHARD_COUNT) {
    ctx.fillStyle = rgba(PALETTE.muted, 0.7);
    ctx.font = `15px ${FONT}`;
    ctx.fillText('the night is dimming…', FIELD.width / 2, 690);
  }
}

function drawBreathing(ctx, puzzle) {
  const phase = puzzle.breathing.phase();
  const fullness = puzzle.breathing.fullness();
  const radius = 56 + 92 * fullness;
  const cx = FIELD.width / 2;
  const cy = 330;
  ctx.fillStyle = rgba(PALETTE.breathRing, 0.07 + 0.05 * fullness);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.breathRing, 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = rgba(PALETTE.text, 0.95);
  ctx.font = `30px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(phase.kind === 'in' ? 'breathe in…' : 'breathe out…', cx, cy + 190);
  ctx.fillStyle = rgba(PALETTE.muted, 0.85);
  ctx.font = `15px ${FONT}`;
  ctx.fillText(`slow breath ${phase.breath} of ${BREATH.breaths}`, cx, cy + 226);
  for (let index = 0; index < BREATH.breaths; index += 1) {
    const x = cx - ((BREATH.breaths - 1) * 22) / 2 + index * 22;
    ctx.fillStyle =
      index < phase.breath ? rgba(PALETTE.shard, 0.95) : rgba(PALETTE.muted, 0.5);
    ctx.beginPath();
    ctx.arc(x, cy + 258, 4, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function drawGoodnight(ctx) {
  ctx.fillStyle = rgba(PALETTE.text, 0.95);
  ctx.font = `56px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('goodnight.', FIELD.width / 2, 300);
  ctx.fillStyle = rgba(PALETTE.muted, 0.9);
  ctx.font = `18px ${FONT}`;
  ctx.fillText('the stars are settled, and the night is quiet now', FIELD.width / 2, 352);
  ctx.fillStyle = rgba(PALETTE.text, 0.8);
  ctx.font = `15px ${FONT}`;
  ctx.fillText('press R or click to begin again', FIELD.width / 2, 420);
}

/** Draw one frame of the puzzle. `time` is the wall-clock seconds since boot, for twinkles. */
export function draw(ctx, puzzle) {
  const light = puzzle.light();
  const progress = puzzle.progress();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, puzzle, light);
  drawMoon(ctx, puzzle, light);
  drawHills(ctx, light);
  drawWheel(ctx, puzzle, light);
  // The dimming veil: the scene behind it darkens as the session goes on.
  ctx.fillStyle = `rgba(6, 8, 22, ${0.42 * progress})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (puzzle.screen === SCREEN_TITLE) {
    drawShards(ctx, puzzle, light);
    drawTitle(ctx, puzzle);
    return;
  }
  drawShards(ctx, puzzle, light);
  if (puzzle.screen === SCREEN_PLAY) {
    drawHud(ctx, puzzle, light);
    return;
  }
  if (puzzle.screen === SCREEN_BREATHING) {
    drawHud(ctx, puzzle, light);
    drawBreathing(ctx, puzzle);
    return;
  }
  if (puzzle.screen === SCREEN_GOODNIGHT) {
    drawGoodnight(ctx);
  }
}
