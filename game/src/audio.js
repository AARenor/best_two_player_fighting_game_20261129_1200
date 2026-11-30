// Tiny original synthesized sound bank. No audio files and no network requests.
// The AudioContext is created only after the first real user interaction.

export class Synth {
  constructor() {
    this.context = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) this.context = new Audio();
    }
    if (this.context?.state === 'suspended') this.context.resume();
  }

  tone(frequency, duration, type = 'sine', volume = 0.08, slide = 1) {
    if (!this.enabled || !this.context) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency * slide), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  hit(heavy = false) {
    this.tone(heavy ? 95 : 155, heavy ? 0.18 : 0.09, 'sawtooth', 0.09, 0.28);
    this.tone(heavy ? 420 : 620, 0.07, 'square', 0.035, 0.45);
  }

  block() {
    this.tone(940, 0.1, 'triangle', 0.07, 0.52);
    this.tone(1480, 0.06, 'sine', 0.035, 0.7);
  }

  parry() {
    this.tone(520, 0.22, 'sine', 0.08, 2.6);
    this.tone(1040, 0.16, 'triangle', 0.05, 1.8);
  }

  burst() {
    this.tone(72, 0.5, 'sawtooth', 0.12, 0.3);
    this.tone(240, 0.4, 'sine', 0.09, 3.5);
  }

  ui() {
    this.tone(460, 0.06, 'square', 0.025, 1.3);
  }
}
