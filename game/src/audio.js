// Lullock's sound: nothing but soft tones synthesized in the browser, no audio files.
// A slow warm pad hums underneath, a single chime answers each settled star, and the
// whole of it quiets as the night dims. Audio only starts after a gesture, as browsers
// require; before that every call is a silent no-op.

import { DIM } from './config.js';

/** A low, warm chord (C major 9, root C3) that never hurries anywhere. */
const CHORD = [130.81, 164.81, 196.0, 246.94, 293.66];
/** How slowly each pad voice swells and ebbs, in seconds. */
const SWELL_SECONDS = [9, 11, 13, 10, 12];

export class LullabyAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.padVoices = [];
    this.muted = false;
    this.started = false;
  }

  /** Start the pad. Call from a click or keypress; calling twice is harmless. */
  ensure() {
    if (this.started) {
      if (this.context && this.context.state === 'suspended') void this.context.resume();
      return;
    }
    let AudioContextClass = null;
    if (typeof window !== 'undefined') AudioContextClass = window.AudioContext || window.webkitAudioContext || null;
    if (!AudioContextClass) return;
    try {
      this.context = new AudioContextClass();
    } catch {
      return;
    }
    this.started = true;
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : DIM.volumeFrom;
    this.master.connect(this.context.destination);
    for (let index = 0; index < CHORD.length; index += 1) {
      const voice = this.context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = CHORD[index];
      voice.detune.value = index % 2 === 0 ? 3 : -3;
      const voiceGain = this.context.createGain();
      voiceGain.gain.value = 0.05;
      const swell = this.context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 1 / SWELL_SECONDS[index];
      const swellGain = this.context.createGain();
      swellGain.gain.value = 0.025;
      swell.connect(swellGain);
      swellGain.connect(voiceGain.gain);
      voice.connect(voiceGain);
      voiceGain.connect(this.master);
      voice.start();
      swell.start();
      this.padVoices.push({ voice, swell });
    }
  }

  /** Ease the master volume toward the level the night has reached. */
  setProgress(progress) {
    if (!this.context || !this.master) return;
    const target = this.muted
      ? 0
      : DIM.volumeFrom + (DIM.volumeTo - DIM.volumeFrom) * progress;
    this.master.gain.setTargetAtTime(target, this.context.currentTime, 1.5);
  }

  setMuted(muted) {
    this.muted = muted;
    if (!this.context || !this.master) return;
    this.master.gain.setTargetAtTime(muted ? 0 : DIM.volumeFrom, this.context.currentTime, 0.4);
  }

  /** One soft chime when a star settles: a high sine and its fifth, fading away slowly. */
  chime() {
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    for (const [frequency, peak] of [[880, 0.16], [1318.5, 0.07]]) {
      const tone = this.context.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      tone.connect(gain);
      gain.connect(this.master);
      tone.start(now);
      tone.stop(now + 2.5);
    }
  }

  /** A low breath of a tone when a breathing round begins, so the cue is heard as well as seen. */
  breathTone() {
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    const tone = this.context.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = 196;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
    tone.connect(gain);
    gain.connect(this.master);
    tone.start(now);
    tone.stop(now + 3.6);
  }
}
