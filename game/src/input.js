// Two-player keyboard capture with per-button input buffers. A press survives
// hit-stop without turning into a different move; guard/movement stay held.

const HELD = new Set();
const PRESSED = new Set();
const BUFFER = [0, 1].map(() => ({ jab: 0, heavy: 0, rush: 0, jump: 0 }));
const CLICKS = [];

const KEYS = {
  p1Left: ['KeyA'], p1Right: ['KeyD'], p1Jump: ['KeyW'], p1Guard: ['KeyS'],
  p1Jab: ['KeyF'], p1Heavy: ['KeyG'], p1Rush: ['KeyH'],
  p2Left: ['ArrowLeft'], p2Right: ['ArrowRight'], p2Jump: ['ArrowUp'], p2Guard: ['ArrowDown'],
  p2Jab: ['KeyJ', 'Numpad1'], p2Heavy: ['KeyK', 'Numpad2'], p2Rush: ['KeyL', 'Numpad3'],
  confirm: ['Enter', 'Space'], chart: ['Tab'], sound: ['KeyM'], rematch: ['KeyR'],
};

function onKeyDown(event) {
  if (event.code === 'Tab' || event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
  if (!HELD.has(event.code)) PRESSED.add(event.code);
  HELD.add(event.code);
  for (let side = 0; side < 2; side++) {
    const p = `p${side + 1}`;
    for (const action of ['jab', 'heavy', 'rush', 'jump']) {
      const name = action === 'jump' ? 'Jump' : action[0].toUpperCase() + action.slice(1);
      if (KEYS[`${p}${name}`].includes(event.code)) BUFFER[side][action] = 8;
    }
  }
}

function onKeyUp(event) { HELD.delete(event.code); }

function attach(canvas) {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => {
    HELD.clear(); PRESSED.clear();
    BUFFER.forEach((buffer) => Object.keys(buffer).forEach((key) => { buffer[key] = 0; }));
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    CLICKS.push({
      x: (event.clientX - rect.left - (rect.width - 1280 * scale) / 2) / scale,
      y: (event.clientY - rect.top - (rect.height - 720 * scale) / 2) / scale,
    });
  });
}

function down(name) { return KEYS[name]?.some((code) => HELD.has(code)) ?? false; }
function pressed(name) { return KEYS[name]?.some((code) => PRESSED.has(code)) ?? false; }

function readFighterInput(side) {
  const p = side === 0 ? 'p1' : 'p2';
  const input = { left: down(`${p}Left`), right: down(`${p}Right`), guard: down(`${p}Guard`) };
  for (const action of ['jab', 'heavy', 'rush', 'jump']) {
    const name = action === 'jump' ? 'Jump' : action[0].toUpperCase() + action.slice(1);
    input[action] = pressed(`${p}${name}`) || BUFFER[side][action] > 0;
    BUFFER[side][action] = 0;
  }
  input.counter = input.guard && input.jab;
  input.air = input.jump && input.jab;
  if (input.counter || input.air) input.jab = false;
  return input;
}

function endFrame() {
  PRESSED.clear(); CLICKS.length = 0;
  BUFFER.forEach((buffer) => Object.keys(buffer).forEach((key) => { buffer[key] = Math.max(0, buffer[key] - 1); }));
}

export const Input = { attach, down, pressed, readFighterInput, endFrame, consumeClicks: () => CLICKS.slice() };
