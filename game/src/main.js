// Boot the canvas, run a fixed 60 Hz match loop, and draw every frame.
// A ?shot= query renders one posed frame with the game's own renderer so the
// screenshots handed in are real browser renders, not edited composites.

import { Match } from './match.js';
import { Input } from './input.js';
import { prepareShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
Input.attach(canvas);

const match = new Match();
globalThis.__emberwake = match;
const shot = new URLSearchParams(location.search).get('shot');
const STEP = 1000 / 60;

if (shot && prepareShot(match, shot)) {
  status.textContent = `Emberwake screenshot: ${shot}`;
  requestAnimationFrame(() => match.render(ctx));
} else {
  status.textContent = 'Emberwake: two-player lantern bridge duel';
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
