// Tiny synthesized sounds: no audio files, no network, no external library.

export class GameSound {
  constructor() {
    this.context = null;
  }

  tone(frequency, duration, type, gain, slide = 0) {
    try {
      if (!this.context) this.context = new AudioContext();
      const ctx = this.context;
      if (ctx.state === 'suspended') ctx.resume();
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), ctx.currentTime + duration);
      envelope.gain.setValueAtTime(gain, ctx.currentTime);
      envelope.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      oscillator.connect(envelope).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // A browser without WebAudio still gets a fully playable silent game.
    }
  }

  hit() { this.tone(240, 0.12, 'square', 0.08, -120); }
  guard() { this.tone(680, 0.06, 'triangle', 0.05, -260); }
  ko() { this.tone(150, 0.35, 'sawtooth', 0.09, -90); }
  victory() { this.tone(520, 0.5, 'triangle', 0.07, 320); }
}
