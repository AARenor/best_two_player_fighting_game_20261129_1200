// Keyboard and mouse input. Attacks enter a short buffer so a press made just
// before recovery ends still comes out; the mouse drives the menu, rematch
// button, pause button and the move cards that reveal attack reach.

import { CONTROLS, INPUT_BUFFER_FRAMES } from './config.js';

const KEY_ACTION = [
  {
    KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'down',
    KeyF: 'snap', KeyG: 'crush', KeyH: 'sweep', KeyJ: 'ember',
  },
  {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'down',
    Digit1: 'snap', Digit2: 'crush', Digit3: 'sweep', Digit4: 'ember',
    Numpad1: 'snap', Numpad2: 'crush', Numpad3: 'sweep', Numpad4: 'ember',
  },
];

export class InputHub {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.buffer = [[], []];
    this.frame = 0;
    this.mouse = { x: -1, y: -1, hoverCard: -1, clicked: false };
    this.system = { start: false, rematch: false, pause: false, cpu: false };

    addEventListener('keydown', (event) => {
      const code = event.code;
      if (code === 'Enter' || code === 'Space' || code.startsWith('Arrow') || code === 'KeyW') {
        event.preventDefault();
      }
      if (code === 'Enter') this.system.start = true;
      if (code === 'KeyC') this.system.cpu = true;
      if (code === 'KeyP' || code === 'Escape') this.system.pause = true;
      if (event.repeat || this.down.has(code)) return;
      this.down.add(code);
      for (let player = 0; player < 2; player += 1) {
        const action = KEY_ACTION[player][code];
        if (action) this.buffer[player].push({ action, frame: this.frame });
      }
    });

    addEventListener('keyup', (event) => { this.down.delete(event.code); });
    addEventListener('blur', () => { this.down.clear(); });

    const locate = (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    };
    canvas.addEventListener('mousemove', locate);
    canvas.addEventListener('mousedown', (event) => {
      locate(event);
      this.mouse.clicked = true;
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  // Held movement/jump plus buffered action intents, trimmed to the buffer.
  commandFor(player, fighter = null) {
    const map = KEY_ACTION[player];
    const held = (action) => Object.keys(map).some((code) => map[code] === action && this.down.has(code));
    const recent = this.buffer[player].filter((item) => this.frame - item.frame <= INPUT_BUFFER_FRAMES);
    const attackNames = ['snap', 'crush', 'sweep', 'ember'];
    let attack = null;
    let used = null;
    for (let i = recent.length - 1; i >= 0; i -= 1) {
      if (attackNames.includes(recent[i].action)) {
        attack = recent[i].action;
        used = recent[i];
        break;
      }
    }
    if (used && fighter && fighter.canAct() && !fighter.guarding) this.buffer[player] = this.buffer[player].filter((item) => item !== used);
    const jump = recent.some((item) => item.action === 'jump') || held('jump');
    return {
      direction: (held('right') ? 1 : 0) - (held('left') ? 1 : 0),
      down: held('down'),
      jump,
      attack,
    };
  }

  takeSystem() {
    const flags = { ...this.system };
    this.system = { start: false, rematch: false, pause: false, cpu: false };
    return flags;
  }

  endFrame() {
    this.frame += 1;
    this.mouse.clicked = false;
    this.buffer[0] = this.buffer[0].filter((item) => this.frame - item.frame <= INPUT_BUFFER_FRAMES);
    this.buffer[1] = this.buffer[1].filter((item) => this.frame - item.frame <= INPUT_BUFFER_FRAMES);
  }
}

export function controlsFor(player) {
  return CONTROLS[player];
}
