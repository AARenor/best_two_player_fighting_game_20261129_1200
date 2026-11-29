// The lantern bridge at dusk. Everything here is painted behind the fighters
// in low-contrast indigo so their warm and cool silhouettes stay dominant.

import { VIEW } from './config.js';

const DECK = VIEW.ground;

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function lantern(ctx, x, y, size, tint) {
  glow(ctx, x, y, size * 5, 'rgba(255,166,75,0.20)');
  ctx.strokeStyle = '#4c3a30';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - size * 3.4); ctx.lineTo(x, y - size); ctx.stroke();
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 1.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(40,21,18,0.85)';
  ctx.fillRect(x - size * 0.9, y - size * 1.42, size * 1.8, 4);
  ctx.fillRect(x - size * 0.9, y + size * 1.22, size * 1.8, 4);
  ctx.fillStyle = 'rgba(255,245,215,0.65)';
  ctx.fillRect(x - size * 0.2, y - size * 0.5, size * 0.25, size);
}

function pagoda(ctx, x, baseY, scale) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#111b2f';
  for (let level = 0; level < 4; level++) {
    const w = 74 - level * 11;
    const y = -level * 46;
    ctx.fillRect(-w * 0.32, y - 34, w * 0.64, 34);
    ctx.beginPath();
    ctx.moveTo(-w, y - 34);
    ctx.lineTo(-w * 0.45, y - 50);
    ctx.lineTo(w * 0.45, y - 50);
    ctx.lineTo(w, y - 34);
    ctx.lineTo(w * 0.7, y - 29);
    ctx.lineTo(-w * 0.7, y - 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,190,110,0.32)';
    ctx.fillRect(-7, y - 26, 14, 14);
    ctx.fillStyle = '#111b2f';
  }
  ctx.restore();
}

function ridge(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, points[0][1]);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

export function drawStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, DECK);
  sky.addColorStop(0, '#070c1b');
  sky.addColorStop(0.48, '#14213c');
  sky.addColorStop(1, '#2b2b42');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + 61) % VIEW.width;
    const y = 28 + (i * 97) % 260;
    const twinkle = 0.35 + 0.35 * Math.sin(time * 0.02 + i);
    ctx.fillStyle = `rgba(215,232,255,${twinkle})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }

  glow(ctx, 1036, 132, 150, 'rgba(178,199,228,0.14)');
  ctx.fillStyle = '#d9e4ee';
  ctx.beginPath(); ctx.arc(1036, 132, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14213c';
  ctx.beginPath(); ctx.arc(1054, 118, 42, 0, Math.PI * 2); ctx.fill();

  ridge(ctx, [[0, 418], [105, 382], [224, 407], [348, 352], [476, 400], [620, 358], [790, 404], [920, 366], [1090, 413], [1280, 378]], '#1b2740');
  pagoda(ctx, 146, 430, 0.72);
  pagoda(ctx, 1162, 424, 0.62);
  ridge(ctx, [[0, 486], [180, 464], [370, 492], [540, 456], [740, 486], [935, 462], [1130, 490], [1280, 462]], '#18233a');

  // Lantern strings: small enough to be atmosphere, never competition for the HUD.
  for (let i = 0; i < 9; i++) {
    const x = 92 + i * 138;
    const y = 246 + Math.sin(i * 0.9) * 18;
    lantern(ctx, x, y, i % 3 === 0 ? 10 : 7, i % 2 ? '#ffb86a' : '#ffd08a');
  }
  ctx.strokeStyle = 'rgba(210,180,140,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 235);
  for (let x = 0; x <= VIEW.width; x += 40) ctx.lineTo(x, 248 + Math.sin(x * 0.011) * 10);
  ctx.stroke();

  // A second, nearer string lights the middle of the arena without stealing the fighters' colours.
  for (let i = 0; i < 5; i++) {
    const x = 380 + i * 130;
    lantern(ctx, x, 344 + Math.sin(i * 1.3) * 12, 6, '#ffc984');
  }
  ctx.strokeStyle = 'rgba(210,180,140,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(300, 332); ctx.lineTo(980, 340); ctx.stroke();
  glow(ctx, 640, 470, 340, 'rgba(255,154,64,0.10)');
  ctx.strokeStyle = 'rgba(243,207,131,0.09)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(640, 520, 300, 58, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(640 + Math.cos(angle) * 255, 520 + Math.sin(angle) * 49);
    ctx.lineTo(640 + Math.cos(angle) * 292, 520 + Math.sin(angle) * 56);
    ctx.stroke();
  }
  // Far railing.
  ctx.strokeStyle = '#2a3550';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 518); ctx.lineTo(VIEW.width, 518); ctx.stroke();
  for (let x = 24; x < VIEW.width; x += 92) {
    ctx.fillStyle = '#222e45';
    ctx.fillRect(x, 510, 12, 86);
    ctx.fillStyle = 'rgba(255,206,140,0.09)';
    ctx.fillRect(x + 2, 520, 3, 60);
  }

  // Water beneath the bridge.
  const water = ctx.createLinearGradient(0, 596, 0, VIEW.height);
  water.addColorStop(0, '#142237');
  water.addColorStop(1, '#070d1b');
  ctx.fillStyle = water;
  ctx.fillRect(0, 596, VIEW.width, VIEW.height - 596);
  for (let i = 0; i < 36; i++) {
    const x = (i * 97) % VIEW.width;
    const y = 608 + (i * 31) % 104;
    const shimmer = 0.05 + 0.05 * Math.sin(time * 0.05 + i);
    ctx.fillStyle = `rgba(255,188,110,${shimmer})`;
    ctx.fillRect(x, y, 24 + (i % 5) * 12, 2);
  }

  // Deck planks, lit warmly at the centre where the duel happens.
  ctx.fillStyle = '#3d3340';
  ctx.fillRect(0, DECK - 12, VIEW.width, 24);
  ctx.fillStyle = '#54433f';
  for (let x = 0; x < VIEW.width; x += 58) ctx.fillRect(x + 2, DECK - 12, 54, 20);
  ctx.fillStyle = '#8e6b55';
  ctx.fillRect(0, DECK - 12, VIEW.width, 3);
  ctx.fillStyle = '#191827';
  ctx.fillRect(0, DECK + 10, VIEW.width, 5);
  glow(ctx, 640, DECK - 4, 300, 'rgba(255,152,70,0.09)');
}
