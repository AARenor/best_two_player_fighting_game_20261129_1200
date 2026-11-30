// Skyforge: a sunset catwalk above the cloud sea. Deliberately quiet behind
// the fighters — warm horizon, dark towers, lantern points, clear deck.

import { PALETTE, VIEW } from './config.js';

function gear(ctx, x, y, radius, teeth, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / teeth);
    ctx.fillRect(radius - 6, -5, 14, 10);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(15,17,32,0.8)';
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.62, 0, 7); ctx.fill();
  ctx.fillStyle = color;
  for (let i = 0; i < 6; i += 1) {
    ctx.save(); ctx.rotate((Math.PI * i) / 3);
    ctx.fillRect(-3, -radius * 0.53, 6, radius * 0.42);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.13, 0, 7); ctx.fill();
  ctx.restore();
}

function tower(ctx, x, height, width) {
  ctx.fillStyle = '#171a2c';
  ctx.fillRect(x - width / 2, VIEW.ground - height, width, height);
  ctx.fillStyle = '#20243a';
  ctx.fillRect(x - width / 2 - 8, VIEW.ground - height, width + 16, 12);
  ctx.fillStyle = 'rgba(244,189,105,0.5)';
  for (let row = 0; row < Math.floor(height / 38); row += 1) {
    if ((row + x) % 3 === 0) ctx.fillRect(x - 4, VIEW.ground - height + 28 + row * 38, 8, 12);
  }
  ctx.beginPath();
  ctx.moveTo(x - width / 2 - 8, VIEW.ground - height);
  ctx.lineTo(x, VIEW.ground - height - 34);
  ctx.lineTo(x + width / 2 + 8, VIEW.ground - height);
  ctx.fillStyle = '#171a2c';
  ctx.fill();
}

export function drawStage(ctx, worldTime, shake = 0) {
  ctx.save();
  if (shake > 0) ctx.translate((Math.sin(worldTime * 2.3) * shake) / 2, (Math.cos(worldTime * 3.1) * shake) / 3);

  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.ground);
  sky.addColorStop(0, '#111326');
  sky.addColorStop(0.46, '#2b2540');
  sky.addColorStop(0.76, '#8a4d52');
  sky.addColorStop(1, '#d9885d');
  ctx.fillStyle = sky;
  ctx.fillRect(-30, -30, VIEW.width + 60, VIEW.ground + 60);

  // Sun behind the smokestacks, veiled by horizontal cloud bands.
  const sun = ctx.createRadialGradient(1000, 340, 8, 1000, 340, 220);
  sun.addColorStop(0, 'rgba(255,224,167,0.95)');
  sun.addColorStop(0.35, 'rgba(247,168,102,0.42)');
  sun.addColorStop(1, 'rgba(247,168,102,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(740, 80, 520, 520);
  ctx.fillStyle = 'rgba(255,224,167,0.85)';
  ctx.beginPath(); ctx.arc(1000, 340, 44, 0, 7); ctx.fill();

  for (let i = 0; i < 9; i += 1) {
    const y = 300 + i * 30;
    const x = ((i * 173 + worldTime * (0.08 + i * 0.01)) % 1560) - 160;
    ctx.fillStyle = `rgba(26,24,44,${0.1 + (i % 3) * 0.06})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 190 + i * 12, 12, 0, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 480, y + 12, 150, 9, 0, 0, 7);
    ctx.fill();
  }

  tower(ctx, 170, 250, 90);
  tower(ctx, 355, 175, 56);
  tower(ctx, 930, 205, 66);
  tower(ctx, 1130, 292, 100);
  gear(ctx, 275, 445, 72, 12, worldTime * 0.004, 'rgba(30,33,52,0.9)');
  gear(ctx, 1035, 415, 94, 14, -worldTime * 0.003, 'rgba(33,35,55,0.85)');
  gear(ctx, 1100, 490, 44, 10, worldTime * 0.006, 'rgba(45,42,62,0.9)');

  // Hanging lanterns: small anchor points that do not compete with the duel.
  ctx.strokeStyle = 'rgba(35,35,54,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 122);
  ctx.quadraticCurveTo(640, 190, 1280, 122);
  ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    const x = 105 + i * 135;
    const y = 150 + Math.sin((i / 8) * Math.PI) * 34;
    ctx.strokeStyle = 'rgba(35,35,54,0.9)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 18); ctx.stroke();
    const flicker = 0.75 + Math.sin(worldTime * 0.07 + i * 1.7) * 0.16;
    const g = ctx.createRadialGradient(x, y + 27, 2, x, y + 27, 34);
    g.addColorStop(0, `rgba(255,211,135,${flicker})`);
    g.addColorStop(1, 'rgba(255,211,135,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y + 27, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffdc9e';
    ctx.fillRect(x - 4, y + 20, 8, 13);
  }

  // The fighting deck.
  ctx.fillStyle = '#0d1020';
  ctx.fillRect(0, VIEW.ground + 78, VIEW.width, VIEW.height - VIEW.ground);
  ctx.fillStyle = '#25283c';
  ctx.fillRect(0, VIEW.ground, VIEW.width, 78);
  ctx.fillStyle = '#35384f';
  ctx.fillRect(0, VIEW.ground, VIEW.width, 8);
  ctx.strokeStyle = 'rgba(244,189,105,0.22)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW.ground + 12);
    ctx.lineTo(x - 26, VIEW.ground + 78);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(244,189,105,0.4)';
  ctx.beginPath(); ctx.moveTo(0, VIEW.ground + 58); ctx.lineTo(VIEW.width, VIEW.ground + 58); ctx.stroke();

  // Furnace glow below the walkway, with a pair of braziers at the edges.
  const below = ctx.createLinearGradient(0, VIEW.ground + 66, 0, VIEW.height);
  below.addColorStop(0, 'rgba(255,119,77,0.42)');
  below.addColorStop(1, 'rgba(255,119,77,0)');
  ctx.fillStyle = below;
  ctx.fillRect(0, VIEW.ground + 66, VIEW.width, VIEW.height - VIEW.ground);
  for (const x of [92, 1188]) drawBrazier(ctx, x, worldTime);

  ctx.restore();
}

function drawBrazier(ctx, x, time) {
  ctx.fillStyle = '#1a1d2f';
  ctx.fillRect(x - 12, VIEW.ground - 56, 24, 56);
  ctx.fillStyle = '#3c4058';
  ctx.fillRect(x - 20, VIEW.ground - 64, 40, 12);
  const flick = Math.sin(time * 0.15 + x) * 5;
  const glowGradient = ctx.createRadialGradient(x, VIEW.ground - 78 + flick, 2, x, VIEW.ground - 78, 64);
  glowGradient.addColorStop(0, 'rgba(255,196,112,0.85)');
  glowGradient.addColorStop(1, 'rgba(255,128,80,0)');
  ctx.fillStyle = glowGradient;
  ctx.beginPath(); ctx.arc(x, VIEW.ground - 78, 64, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffcf88';
  ctx.beginPath();
  ctx.moveTo(x - 9, VIEW.ground - 60);
  ctx.quadraticCurveTo(x - 12, VIEW.ground - 84 + flick, x, VIEW.ground - 100 + flick);
  ctx.quadraticCurveTo(x + 11, VIEW.ground - 82 + flick, x + 8, VIEW.ground - 60);
  ctx.fill();
}

export function drawDimOverlay(ctx) {
  ctx.fillStyle = 'rgba(8,10,20,0.68)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}
