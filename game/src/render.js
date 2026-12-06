// render.js — one frame of the game: painted scene, hover glow, click
// ripples, the dialogue bar, the inventory strip, and the overlays.

import { drawScene, HOTSPOTS, SCENE_H } from './scene.js';
import { drawInventory, STRIP_Y } from './inventory.js';
import { objectiveLine } from './dialogue.js';

const DIALOGUE_Y = SCENE_H;

export function draw(ctx, s, game, time) {
  ctx.clearRect(0, 0, 1280, 720);
  drawScene(ctx, s, time);

  // Objective plaque, top left of the scene.
  drawObjective(ctx, s);

  // Hover glow + tooltip.
  if (game.hover && !s.won) drawHover(ctx, game.hover, game.mouse);

  // Click ripples.
  drawParticles(ctx, s);

  drawDialogueBar(ctx, s);
  drawInventory(ctx, s);

  if (!s.started) drawTitle(ctx);
  else if (s.won) drawWin(ctx, s, game);
}

function drawObjective(ctx, s) {
  const text = objectiveLine(s);
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(12, 10, 26, 0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, w, 30, 8);
  ctx.fill();
  ctx.fillStyle = s.lampLit ? '#ffd98a' : '#e8dcf5';
  ctx.textAlign = 'left';
  ctx.fillText(text, 30, 34);
}

function drawHover(ctx, h, mouse) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255, 200, 100, 0.9)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  if (h.kind === 'circle') ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
  else ctx.rect(h.x - 6, h.y - 6, h.w + 12, h.h + 12);
  ctx.stroke();
  ctx.restore();

  // Tooltip label by the cursor.
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(h.label).width + 20;
  let tx = Math.min(mouse.x + 16, 1280 - w - 8);
  let ty = Math.max(mouse.y - 34, 8);
  ctx.fillStyle = 'rgba(12, 10, 26, 0.88)';
  ctx.beginPath();
  ctx.roundRect(tx, ty, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText(h.label, tx + 10, ty + 18);
}

function drawParticles(ctx, s) {
  for (const p of s.particles) {
    const age = p.age / p.life;
    if (age >= 1) continue;
    ctx.strokeStyle = `rgba(255, 217, 138, ${1 - age})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6 + age * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 240, 200, ${0.8 * (1 - age)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDialogueBar(ctx, s) {
  ctx.fillStyle = '#241a30';
  ctx.fillRect(0, DIALOGUE_Y, 1280, STRIP_Y - DIALOGUE_Y);
  ctx.fillStyle = '#3a2c50';
  ctx.fillRect(0, DIALOGUE_Y, 1280, 3);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  const speaker = s.dialogue.startsWith('Mara:') ? 'MARA' : s.dialogue.startsWith('Logbook')
    ? 'LOGBOOK'
    : '—';
  ctx.fillText(speaker, 24, DIALOGUE_Y + 22);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 16px Georgia, serif';
  wrapText(ctx, s.dialogue.replace(/^(Mara|Logbook):\s*/, ''), 24, DIALOGUE_Y + 46, 1232, 20);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(8, 8, 22, 0.62)';
  ctx.fillRect(0, 0, 1280, 556);
  ctx.fillStyle = 'rgba(16, 12, 32, 0.92)';
  ctx.beginPath();
  ctx.roundRect(290, 130, 700, 260, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('CAPE SENJA LIGHT', 640, 176);
  ctx.fillStyle = '#f5ead0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText("THE LIGHTKEEPER'S", 640, 228);
  ctx.fillText('LAST NIGHT', 640, 274);
  ctx.fillStyle = '#cfc4e8';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('The lamp has gone dark on Mara’s final night. Relight it before dawn.', 640, 312);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 352);
  ctx.fillStyle = '#9a8fb8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click things to look, talk and take. Click an item in your satchel, then click where to use it.', 640, 376);
}

function drawWin(ctx, s, game) {
  ctx.fillStyle = 'rgba(255, 214, 140, 0.18)';
  ctx.fillRect(0, 0, 1280, 556);
  ctx.fillStyle = 'rgba(16, 12, 32, 0.92)';
  ctx.beginPath();
  ctx.roundRect(330, 140, 620, 250, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('DAWN BREAKS OVER THE BAY', 640, 186);
  ctx.fillStyle = '#f5ead0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('The light is back.', 640, 232);
  ctx.fillStyle = '#cfc4e8';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('Mara hangs up her coat as the sun comes up. Cape Senja Light burns on.', 640, 266);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Finished in ${game.elapsedText()} — ${s.moves} clicks`, 640, 300);
  // Restart button.
  const b = game.restartButton;
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('Play again', 640, b.y + 27);
}
