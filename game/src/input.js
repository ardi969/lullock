// Keyboard and mouse for Lullock: drag the wheel to turn it, arrow keys to nudge it,
// Space or a click to settle a glowing star, R to begin again, M to hush the sound.
// The puzzle reads intents and consumes them, so one press is never read twice.

import { WHEEL } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    /** -1, 0 or 1 while an arrow key is held. */
    this.axis = 0;
    /** Radians of wheel turn from dragging, waiting to be read. */
    this.dragDelta = 0;
    /** True once when Space is pressed or a settled-able star is clicked. */
    this.settlePressed = false;
    /** True once when R is pressed. */
    this.restartPressed = false;
    /** True once on any click or keypress (the gesture that wakes the sound). */
    this.anyGesture = false;
    /** The latest click, waiting to be read, or null. */
    this.click = null;
    this.leftHeld = false;
    this.rightHeld = false;
    this.dragging = false;
    this.dragAngle = 0;
    this.dragMoved = 0;
    this.dragStartedAt = 0;
    this.attach();
  }

  /** The pointer's angle around the wheel's centre, in the canvas's logical space. */
  pointerAngle(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    return Math.atan2(y - WHEEL.cy, x - WHEEL.cx);
  }

  attach() {
    this.canvas.addEventListener('pointerdown', (event) => {
      this.anyGesture = true;
      this.dragging = true;
      this.dragAngle = this.pointerAngle(event);
      this.dragMoved = 0;
      this.dragStartedAt = performance.now();
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.dragging) return;
      const angle = this.pointerAngle(event);
      let delta = angle - this.dragAngle;
      while (delta > Math.PI) delta -= 2 * Math.PI;
      while (delta < -Math.PI) delta += 2 * Math.PI;
      this.dragDelta += delta;
      this.dragMoved += Math.abs(delta);
      this.dragAngle = angle;
    });
    const endDrag = (event) => {
      if (!this.dragging) return;
      this.dragging = false;
      // A short press that barely moved is a click, not a drag.
      if (this.dragMoved < 0.05 && performance.now() - this.dragStartedAt < 500) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        this.click = {
          x: (event.clientX - rect.left) * scaleX,
          y: (event.clientY - rect.top) * scaleY,
        };
        this.anyGesture = true;
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', () => {
      this.dragging = false;
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.anyGesture = true;
      if (event.code === 'ArrowLeft') this.leftHeld = true;
      if (event.code === 'ArrowRight') this.rightHeld = true;
      if (event.code === 'Space') {
        this.settlePressed = true;
        event.preventDefault();
      }
      if (event.code === 'KeyR') this.restartPressed = true;
      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') event.preventDefault();
      this.axis = (this.rightHeld ? 1 : 0) - (this.leftHeld ? 1 : 0);
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'ArrowLeft') this.leftHeld = false;
      if (event.code === 'ArrowRight') this.rightHeld = false;
      this.axis = (this.rightHeld ? 1 : 0) - (this.leftHeld ? 1 : 0);
    });
  }

  /** Take the drag turn accumulated since the last step, then clear it. */
  takeDragDelta() {
    const delta = this.dragDelta;
    this.dragDelta = 0;
    return delta;
  }

  /** Take a pending settle press, if any, then clear it. */
  takeSettle() {
    const pressed = this.settlePressed;
    this.settlePressed = false;
    return pressed;
  }

  /** Take a pending restart press, if any, then clear it. */
  takeRestart() {
    const pressed = this.restartPressed;
    this.restartPressed = false;
    return pressed;
  }

  /** Take a pending click, if any, then clear it. */
  takeClick() {
    const click = this.click;
    this.click = null;
    return click;
  }

  /** Take a pending wake-up gesture, if any, then clear it. */
  takeGesture() {
    const gesture = this.anyGesture;
    this.anyGesture = false;
    return gesture;
  }
}
