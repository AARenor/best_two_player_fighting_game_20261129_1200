// Boot the canvas, run a deterministic fixed-step match, and render each frame.
// ?shot= selects an in-game pose so submitted screenshots use this exact renderer.

import { Match } from './match.js';
import { Input } from './input.js';
import { Synth } from './audio.js';
import { prepareShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const synth = new Synth();
Input.attach(canvas);
window.addEventListener('keydown', () => synth.unlock(), { once: true });
canvas.addEventListener('mousedown', () => synth.unlock(), { once: true });

const match = new Match(synth);
globalThis.__riftrivals = match;
const shot = new URLSearchParams(location.search).get('shot');
const STEP = 1000 / 60;

if (shot && prepareShot(match, shot)) {
  status.textContent = `Rift Rivals screenshot: ${shot}`;
  requestAnimationFrame(() => match.render(ctx));
} else {
  status.textContent = 'Rift Rivals: SOL versus NYX at the Aurora Foundry';
  let previous = performance.now();
  let accumulator = 0;
  function frame(now) {
    accumulator += Math.min(250, now - previous);
    previous = now;
    while (accumulator >= STEP) {
      match.step();
      Input.endFrame();
      accumulator -= STEP;
    }
    match.render(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
