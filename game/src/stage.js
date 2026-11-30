// Aurora Foundry: a floating astronomical smithy at dawn. Quiet indigo layers,
// a monumental eclipse and a copper arena leave the two fighter colours clear.

import { COLORS, VIEW } from './config.js';

const DECK = VIEW.ground;

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function ridge(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, VIEW.height); ctx.lineTo(0, points[0][1]);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.width, VIEW.height); ctx.closePath(); ctx.fill();
}

function spire(ctx, x, base, height, width, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, base - height); ctx.lineTo(x + width / 2, base); ctx.lineTo(x - width / 2, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(183,217,255,0.15)';
  ctx.beginPath(); ctx.moveTo(x, base - height); ctx.lineTo(x, base); ctx.lineTo(x - width / 2, base); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 2, base - height * 0.56, 4, Math.max(8, height * 0.12));
}

function crystal(ctx, x, y, size, color, rotation = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
  const gradient = ctx.createLinearGradient(-size, -size, size, size);
  gradient.addColorStop(0, color); gradient.addColorStop(1, 'rgba(34,55,90,0.2)');
  ctx.fillStyle = gradient;
  ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * 0.62, 0); ctx.lineTo(0, size); ctx.lineTo(-size * 0.62, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,239,255,0.3)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

function paintStaticStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, DECK);
  sky.addColorStop(0, '#0b1227'); sky.addColorStop(0.5, '#1d2947'); sky.addColorStop(1, '#4a3b58');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Layered aurora ribbons: luminous but never as bright as the fighters.
  for (let band = 0; band < 3; band++) {
    ctx.save();
    ctx.globalAlpha = 0.11 - band * 0.018;
    ctx.strokeStyle = band === 1 ? COLORS.sol : COLORS.nyx;
    ctx.lineWidth = 64 - band * 13;
    ctx.beginPath(); ctx.moveTo(-80, 195 + band * 36);
    ctx.bezierCurveTo(270, 85 + Math.sin(time * 0.004) * 15, 420, 305, 710, 162 + band * 22);
    ctx.bezierCurveTo(940, 55, 1100, 200, 1370, 105 + band * 30); ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < 72; i++) {
    const x = (i * 181 + 37) % VIEW.width;
    const y = 132 + (i * 83) % 280;
    const pulse = 0.2 + (Math.sin(time * 0.025 + i * 2.1) + 1) * 0.19;
    ctx.fillStyle = `rgba(224,237,255,${pulse})`;
    const size = i % 11 === 0 ? 3 : 1.5;
    ctx.fillRect(x, y, size, size);
  }

  // The eclipse is the stage's single monumental silhouette.
  glow(ctx, 640, 324, 265, 'rgba(255,194,125,0.13)');
  ctx.save(); ctx.translate(640, 324);
  ctx.rotate(time * 0.00025);
  ctx.strokeStyle = 'rgba(255,208,146,0.17)'; ctx.lineWidth = 2;
  for (let r = 190; r <= 230; r += 20) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 232, Math.sin(a) * 232); ctx.lineTo(Math.cos(a) * (i % 3 ? 238 : 247), Math.sin(a) * (i % 3 ? 238 : 247)); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#111b30';
  ctx.beginPath(); ctx.arc(640, 324, 171, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd196'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,242,210,0.38)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(640, 324, 163, Math.PI * 1.08, Math.PI * 1.86); ctx.stroke();
  glow(ctx, 640, 318, 148, 'rgba(97,84,151,0.16)');

  ridge(ctx, [[0,430],[90,397],[183,420],[296,365],[410,418],[520,385],[640,423],[765,377],[889,420],[1004,372],[1130,421],[1280,389]], '#202b47');
  for (const [x,h,w] of [[74,134,62],[186,95,44],[317,153,54],[442,92,45],[836,107,50],[958,152,55],[1080,97,45],[1195,141,63]]) spire(ctx, x, 473, h, w, '#18243c');
  ridge(ctx, [[0,491],[130,456],[273,489],[439,448],[601,491],[766,450],[923,485],[1103,450],[1280,487]], '#142139');

  // Floating foundry shards frame the arena without crossing the hitboxes.
  for (let i = 0; i < 9; i++) {
    const x = 72 + i * 144;
    const y = 383 + Math.sin(i * 1.7) * 39 + Math.sin(time * 0.012 + i) * 5;
    crystal(ctx, x, y, 12 + (i % 3) * 6, i % 2 ? '#68c7c2' : '#c793a6', i * 0.7);
  }

  // Distant copper arc and machinery establish a complete original location.
  ctx.strokeStyle = 'rgba(214,151,102,0.21)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(640, 565, 535, 78, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(159,195,210,0.13)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(640, 565, 512, 64, 0, Math.PI, Math.PI * 2); ctx.stroke();
  for (let x = 42; x < VIEW.width; x += 118) {
    ctx.fillStyle = '#1c2941'; ctx.fillRect(x, 513, 12, 73);
    ctx.fillStyle = 'rgba(255,193,119,0.24)'; ctx.fillRect(x + 3, 519, 3, 46);
  }
  ctx.strokeStyle = '#26334b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 510); ctx.lineTo(VIEW.width, 510); ctx.stroke();

  // The combat deck has a bright leading edge and perspective seams.
  const deck = ctx.createLinearGradient(0, DECK - 16, 0, VIEW.height);
  deck.addColorStop(0, '#4b4359'); deck.addColorStop(0.16, '#2b2c43'); deck.addColorStop(1, '#10192c');
  ctx.fillStyle = deck; ctx.fillRect(0, DECK - 15, VIEW.width, VIEW.height - DECK + 15);
  ctx.fillStyle = '#d29a78'; ctx.fillRect(0, DECK - 15, VIEW.width, 4);
  ctx.fillStyle = '#8a6171'; ctx.fillRect(0, DECK - 8, VIEW.width, 2);
  ctx.strokeStyle = 'rgba(210,190,185,0.09)'; ctx.lineWidth = 2;
  for (let x = -160; x < 1440; x += 124) {
    ctx.beginPath(); ctx.moveTo(640 + (x - 640) * 0.72, DECK - 8); ctx.lineTo(x, VIEW.height); ctx.stroke();
  }
  for (const y of [623, 674]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke(); }
  glow(ctx, 640, DECK - 10, 420, 'rgba(255,170,126,0.1)');

  // Understage lights make the floating arena read at a glance.
  for (const x of [165, 1115]) {
    glow(ctx, x, 592, 82, x < 640 ? 'rgba(255,112,95,0.19)' : 'rgba(102,224,204,0.18)');
    ctx.fillStyle = x < 640 ? COLORS.sol : COLORS.nyx;
    ctx.fillRect(x - 27, 586, 54, 4);
  }
}

// The foundry is painted once and blitted each frame. This keeps the fixed
// combat clock responsive in software rendering as well as GPU-accelerated Chrome.
let stageCache = null;
export function drawStage(ctx, time) {
  if (!stageCache) {
    stageCache = document.createElement('canvas');
    stageCache.width = VIEW.width; stageCache.height = VIEW.height;
    paintStaticStage(stageCache.getContext('2d'), 0);
  }
  ctx.drawImage(stageCache, 0, 0);
  const pulse = 0.035 + (Math.sin(time * 0.025) + 1) * 0.018;
  ctx.fillStyle = `rgba(216,184,255,${pulse})`;
  ctx.fillRect(488, 171, 304, 2);
}
