// Keyboard and mouse capture. Keyboard drives both fighters; the mouse clicks
// the title, mode, move-list and rematch buttons drawn by the HUD.

const HELD = new Set();
const PRESSED = new Set();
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
}

function onKeyUp(event) {
  HELD.delete(event.code);
}

function attach(canvas) {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => { HELD.clear(); PRESSED.clear(); });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const offX = (rect.width - 1280 * scale) / 2;
    const offY = (rect.height - 720 * scale) / 2;
    CLICKS.push({
      x: (event.clientX - rect.left - offX) / scale,
      y: (event.clientY - rect.top - offY) / scale,
    });
  });
}

function down(name) {
  return KEYS[name]?.some((code) => HELD.has(code)) ?? false;
}

function pressed(name) {
  return KEYS[name]?.some((code) => PRESSED.has(code)) ?? false;
}

function readFighterInput(side) {
  const p = side === 0 ? 'p1' : 'p2';
  const input = {
    left: down(`${p}Left`), right: down(`${p}Right`),
    jump: pressed(`${p}Jump`), guard: down(`${p}Guard`),
    jab: pressed(`${p}Jab`), heavy: pressed(`${p}Heavy`), rush: pressed(`${p}Rush`),
  };
  if (input.guard && input.jab) { input.jab = false; input.counter = true; }
  if (input.jump && input.jab) { input.jab = false; input.air = true; }
  return input;
}

function endFrame() {
  PRESSED.clear();
  CLICKS.length = 0;
}

export const Input = { attach, down, pressed, readFighterInput, endFrame, consumeClicks: () => CLICKS.slice() };
