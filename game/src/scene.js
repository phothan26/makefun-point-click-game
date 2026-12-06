// scene.js — the painted world of Cape Senja Light: dusk sky, sea, cliff,
// lighthouse tower, gallery, and every hotspot's shape and label.
// All art is drawn in code; nothing is loaded from a file or the network.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 556; // the painted scene; below it sit dialogue + inventory

// Hotspot shapes, in scene coordinates. `kind` decides the hover outline.
export const HOTSPOTS = [
  { id: 'lamp', label: 'The great lamp', kind: 'circle', x: 880, y: 300, r: 98 },
  { id: 'mara', label: 'Mara, the lightkeeper', kind: 'rect', x: 618, y: 296, w: 128, h: 224 },
  { id: 'logbook', label: 'The logbook', kind: 'rect', x: 206, y: 392, w: 138, h: 84 },
  { id: 'oil', label: 'Brass oil can', kind: 'circle', x: 505, y: 452, r: 44 },
  { id: 'matches', label: 'Matches drawer', kind: 'rect', x: 92, y: 418, w: 96, h: 76 },
  { id: 'chest', label: 'The old sea-chest', kind: 'rect', x: 372, y: 488, w: 150, h: 64 },
];

export function hotspotAt(px, py) {
  for (const h of HOTSPOTS) {
    if (h.kind === 'circle') {
      const dx = px - h.x, dy = py - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

function lerp(a, b, t) { return a + (b - a) * t; }

// Dawn is 0 at dusk and 1 at sunrise; it warms and lightens the whole scene.
export function drawScene(ctx, s, time) {
  const dawn = s.dawn;
  drawSky(ctx, dawn, time);
  drawSea(ctx, dawn, time);
  drawCliff(ctx, dawn);
  drawTower(ctx, dawn);
  drawGallery(ctx, dawn);
  drawChestProp(ctx, s, dawn);
  drawLectern(ctx, s, dawn);
  drawDrawerCabinet(ctx, s, dawn);
  drawCrateAndOil(ctx, s, dawn);
  drawMara(ctx, s, dawn, time);
  drawLamp(ctx, s, dawn, time);
  drawGulls(ctx, dawn, time);
}

function drawSky(ctx, dawn, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, mix('#1b2350', '#7d9cc4', dawn));
  g.addColorStop(0.55, mix('#3a3a6e', '#c9a06a', dawn));
  g.addColorStop(1, mix('#c96a3a', '#f2c879', dawn));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 400);
  // Low sun glow on the horizon, sinking as dawn breaks (the sun rises instead).
  const sunY = lerp(372, 250, dawn);
  const sun = ctx.createRadialGradient(300, sunY, 4, 300, sunY, 190);
  sun.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 150, 70, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(80, sunY - 200, 440, 400);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(300, sunY, 26 + dawn * 10, 0, Math.PI * 2);
  ctx.fill();
  // Early stars fading out as dawn comes.
  ctx.fillStyle = `rgba(255,255,240,${0.75 * (1 - dawn)})`;
  const stars = [[80, 60], [180, 110], [420, 50], [560, 90], [700, 40], [900, 70], [1080, 110], [1200, 50], [640, 140], [980, 150]];
  for (const [x, y] of stars) {
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Slow clouds.
  ctx.fillStyle = `rgba(90, 80, 130, ${0.5 * (1 - dawn * 0.5)})`;
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 6 + i * 460) % 1500) - 120;
    cloud(ctx, cx, 90 + i * 42, 90 + i * 20);
  }
}

function cloud(ctx, x, y, w) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.5, y + 6, w * 0.7, w * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, dawn, time) {
  const g = ctx.createLinearGradient(0, 380, 0, 480);
  g.addColorStop(0, mix('#27355e', '#7fa3c9', dawn));
  g.addColorStop(1, mix('#101a33', '#4d7296', dawn));
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, VIEW_W, 100);
  // Glints on the water under the sun.
  ctx.fillStyle = `rgba(255, 200, 120, ${0.5 - dawn * 0.2})`;
  for (let i = 0; i < 14; i++) {
    const gx = 180 + ((i * 97 + Math.sin(time * 0.7 + i) * 12) % 320);
    const gy = 392 + (i % 4) * 20;
    ctx.fillRect(gx, gy, 34 - (i % 3) * 8, 2.5);
  }
  // Slow swell lines.
  ctx.strokeStyle = 'rgba(180, 200, 235, 0.25)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 32) {
      const y = 402 + r * 24 + Math.sin(x * 0.02 + time * 0.8 + r * 2) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawCliff(ctx, dawn) {
  ctx.fillStyle = mix('#1c1a26', '#5d5a52', dawn);
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.lineTo(0, SCENE_H);
  ctx.lineTo(VIEW_W, SCENE_H);
  ctx.lineTo(VIEW_W, 500);
  ctx.lineTo(900, 472);
  ctx.lineTo(620, 486);
  ctx.lineTo(340, 470);
  ctx.lineTo(120, 488);
  ctx.closePath();
  ctx.fill();
  // Rock facets catching the last light.
  ctx.fillStyle = mix('#2e2a38', '#7a7264', dawn);
  ctx.beginPath();
  ctx.moveTo(120, 488); ctx.lineTo(340, 470); ctx.lineTo(300, SCENE_H); ctx.lineTo(90, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = mix('#3a3040', '#8d8271', dawn);
  ctx.beginPath();
  ctx.moveTo(900, 472); ctx.lineTo(VIEW_W, 500); ctx.lineTo(VIEW_W, SCENE_H); ctx.lineTo(960, SCENE_H);
  ctx.closePath();
  ctx.fill();
}

function drawTower(ctx, dawn) {
  // The lighthouse tower, right side, banded stone.
  const g = ctx.createLinearGradient(1010, 0, 1180, 0);
  g.addColorStop(0, mix('#4a4460', '#a99a86', dawn));
  g.addColorStop(1, mix('#2c2840', '#7d7264', dawn));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(1024, SCENE_H);
  ctx.lineTo(1040, 120);
  ctx.lineTo(1160, 120);
  ctx.lineTo(1178, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // Pale bands.
  ctx.fillStyle = mix('#6a6284', '#d8cdb8', dawn);
  ctx.fillRect(1034, 200, 132, 26);
  ctx.fillRect(1030, 320, 140, 26);
  // Gallery railing around the lamp room.
  ctx.strokeStyle = mix('#1e1c30', '#4a4238', dawn);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1022, 128); ctx.lineTo(1178, 128);
  ctx.moveTo(1022, 108); ctx.lineTo(1178, 108);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 1036; x <= 1170; x += 22) {
    ctx.beginPath(); ctx.moveTo(x, 108); ctx.lineTo(x, 130); ctx.stroke();
  }
  // Lamp room cap.
  ctx.fillStyle = mix('#241f38', '#6b5f52', dawn);
  ctx.beginPath();
  ctx.moveTo(1028, 120); ctx.lineTo(1100, 58); ctx.lineTo(1172, 120);
  ctx.closePath();
  ctx.fill();
}

function drawGallery(ctx, dawn) {
  // Wooden gallery floorboards.
  ctx.fillStyle = mix('#3a2c22', '#8a6f52', dawn);
  ctx.fillRect(0, 520, VIEW_W, 36);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x, 556); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 538); ctx.lineTo(VIEW_W, 538); ctx.stroke();
  // Railing along the cliff edge, left side.
  ctx.strokeStyle = mix('#241c18', '#5d4a38', dawn);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 486); ctx.lineTo(560, 486); ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 24; x <= 550; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 486); ctx.lineTo(x, 520); ctx.stroke();
  }
}

function drawChestProp(ctx, s, dawn) {
  const x = 372, y = 488;
  ctx.fillStyle = mix('#4a2f1c', '#8a5f38', dawn);
  roundRect(ctx, x, y, 150, 52, 8);
  ctx.fill();
  ctx.fillStyle = mix('#5d3c22', '#a3764a', dawn);
  ctx.beginPath();
  ctx.ellipse(x + 75, y + 4, 75, 16, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = mix('#8a6a2a', '#c9a44a', dawn);
  ctx.fillRect(x + 66, y + 14, 18, 20);
  ctx.fillRect(x + 8, y + 22, 134, 5);
  if (s.chestOpen) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.ellipse(x + 75, y + 26, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLectern(ctx, s, dawn) {
  const x = 206, y = 392;
  // Wooden lectern with the open logbook.
  ctx.fillStyle = mix('#33241a', '#6d4c30', dawn);
  ctx.beginPath();
  ctx.moveTo(x, y + 78); ctx.lineTo(x + 138, y + 78);
  ctx.lineTo(x + 118, y + 22); ctx.lineTo(x + 20, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + 62, y + 78, 14, 40);
  // Open pages.
  ctx.fillStyle = mix('#d8cba8', '#f2e8c8', dawn);
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 24); ctx.lineTo(x + 69, y + 8); ctx.lineTo(x + 69, y + 26); ctx.lineTo(x + 18, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 120, y + 24); ctx.lineTo(x + 69, y + 8); ctx.lineTo(x + 69, y + 26); ctx.lineTo(x + 120, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + 26, y + 16 + i * 6); ctx.lineTo(x + 62, y + 12 + i * 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 76, y + 12 + i * 6); ctx.lineTo(x + 112, y + 16 + i * 6); ctx.stroke();
  }
}

function drawDrawerCabinet(ctx, s, dawn) {
  const x = 92, y = 418;
  ctx.fillStyle = mix('#2e2018', '#5d4128', dawn);
  roundRect(ctx, x, y, 96, 76, 6);
  ctx.fill();
  // Two drawer fronts; the top one holds the matches.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 8, y + 8, 80, 28);
  ctx.strokeRect(x + 8, y + 42, 80, 26);
  ctx.fillStyle = mix('#8a6a2a', '#c9a44a', dawn);
  ctx.beginPath(); ctx.arc(x + 48, y + 22, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 48, y + 55, 5, 0, Math.PI * 2); ctx.fill();
  if (!s.matchesTaken) {
    // A corner of the red matchbox peeking from the open top drawer.
    ctx.fillStyle = '#a33327';
    ctx.fillRect(x + 14, y + 2, 34, 14);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(x + 14, y + 2, 34, 4);
  }
}

function drawCrateAndOil(ctx, s, dawn) {
  const x = 470, y = 470;
  ctx.fillStyle = mix('#3a2a1c', '#7a5c38', dawn);
  ctx.fillRect(x, y, 90, 50);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, 90, 50);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y + 50); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 90, y); ctx.lineTo(x, y + 50); ctx.stroke();
  if (!s.oilTaken) drawOilCan(ctx, 515, 452, 1, dawn);
}

// The brass oil can, drawn at (cx, cy) with a scale.
export function drawOilCan(ctx, cx, cy, scale, dawn) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const brass = mix('#7a5a1e', '#c9a44a', dawn);
  const brassDark = mix('#54401a', '#8a6a2a', dawn);
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.ellipse(0, 6, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = brassDark;
  ctx.fillRect(-26, -14, 52, 12);
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(20, -10); ctx.lineTo(38, -26); ctx.lineTo(42, -20); ctx.lineTo(26, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-4, -18, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath(); ctx.arc(0, -14, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A box of matches, drawn at (cx, cy) with a scale.
export function drawMatches(ctx, cx, cy, scale, dawn) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  roundRect(ctx, -24, -14, 48, 28, 3);
  ctx.fill();
  ctx.fillStyle = '#e8d8a0';
  ctx.fillRect(-24, -14, 48, 7);
  ctx.fillStyle = '#f5ead0';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 8);
  ctx.fillStyle = '#5d3c22';
  ctx.fillRect(-24, 8, 48, 6);
  ctx.restore();
}

function drawMara(ctx, s, dawn, time) {
  // Mara steps one pace toward the lamp once it is lit.
  const shift = s.lampLit ? 26 : 0;
  const x = 682 + shift;
  const y = 520; // feet
  const sway = Math.sin(time * 0.9) * 1.5;
  ctx.save();
  ctx.translate(x + sway, 0);
  // Oilskin coat, long and dark teal, readable by silhouette.
  const coat = ctx.createLinearGradient(0, 320, 0, 520);
  coat.addColorStop(0, mix('#1e3a3a', '#3d6a6a', dawn));
  coat.addColorStop(1, mix('#122626', '#2a4a4a', dawn));
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-34, 520);
  ctx.lineTo(-26, 400);
  ctx.quadraticCurveTo(-24, 348, 0, 340);
  ctx.quadraticCurveTo(24, 348, 26, 400);
  ctx.lineTo(34, 520);
  ctx.closePath();
  ctx.fill();
  // Coat hem and buttons.
  ctx.strokeStyle = 'rgba(220, 190, 120, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30, 508); ctx.lineTo(30, 508); ctx.stroke();
  ctx.fillStyle = '#c9a44a';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(0, 380 + i * 26, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Head and grey braid.
  ctx.fillStyle = mix('#c9a586', '#e8c4a0', dawn);
  ctx.beginPath(); ctx.arc(0, 318, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = mix('#8a8a86', '#cfcfc8', dawn);
  ctx.beginPath(); ctx.arc(0, 310, 18, Math.PI, 0); ctx.fill();
  ctx.fillRect(-20, 306, 7, 52); // braid over the shoulder
  ctx.fillStyle = mix('#8a8a86', '#cfcfc8', dawn);
  ctx.beginPath(); ctx.arc(-17, 360, 5, 0, Math.PI * 2); ctx.fill();
  // Shawl.
  ctx.fillStyle = mix('#5d3a4a', '#8a5a6a', dawn);
  ctx.beginPath();
  ctx.moveTo(-24, 344); ctx.quadraticCurveTo(0, 330, 24, 344);
  ctx.quadraticCurveTo(14, 372, 0, 376); ctx.quadraticCurveTo(-14, 372, -24, 344);
  ctx.fill();
  // Arm holding her small hand lantern, warm glow.
  ctx.strokeStyle = mix('#1e3a3a', '#3d6a6a', dawn);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, 370); ctx.lineTo(44, 404); ctx.stroke();
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(38, 402, 16, 22);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(41, 407, 10, 12);
  const glow = ctx.createRadialGradient(46, 413, 2, 46, 413, 34);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(8, 375, 76, 76);
  ctx.restore();
}

function drawLamp(ctx, s, dawn, time) {
  const x = 880, y = 300;
  const lit = s.lampLit;
  // Warm bloom when lit.
  if (lit) {
    const flicker = 0.85 + Math.sin(time * 7) * 0.05 + Math.sin(time * 13) * 0.03;
    const bloom = ctx.createRadialGradient(x, y, 10, x, y, 320 * flicker);
    bloom.addColorStop(0, 'rgba(255, 210, 120, 0.75)');
    bloom.addColorStop(0.4, 'rgba(255, 180, 80, 0.28)');
    bloom.addColorStop(1, 'rgba(255, 170, 70, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(x - 330, y - 330, 660, 660);
    // Beam sweeping out to sea.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.5 + Math.sin(time * 0.4) * 0.08);
    const beam = ctx.createLinearGradient(0, 0, -620, 0);
    beam.addColorStop(0, 'rgba(255, 220, 140, 0.35)');
    beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-620, -70); ctx.lineTo(-620, 70); ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Brass stand and base.
  ctx.fillStyle = mix('#4a3414', '#8a6a2a', dawn);
  ctx.fillRect(x - 14, y + 58, 28, 90);
  ctx.fillRect(x - 46, y + 142, 92, 14);
  ctx.fillStyle = mix('#6a4a1e', '#c9a44a', dawn);
  ctx.beginPath(); ctx.ellipse(x, y + 62, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Glass chamber.
  ctx.fillStyle = lit ? 'rgba(255, 226, 150, 0.95)' : 'rgba(120, 140, 170, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y, 62, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = mix('#3a2a10', '#8a6a2a', dawn);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x, y, 62, 66, 0, 0, Math.PI * 2); ctx.stroke();
  // Flame.
  if (lit) {
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 14, 30 + Math.sin(time * 9) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a3a';
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (s.lampOiled) {
    // A sheen of fresh oil inside the dark glass.
    ctx.fillStyle = 'rgba(220, 180, 90, 0.4)';
    ctx.beginPath(); ctx.ellipse(x, y + 34, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Brass cap and finial.
  ctx.fillStyle = mix('#6a4a1e', '#c9a44a', dawn);
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 58); ctx.lineTo(x, y - 96); ctx.lineTo(x + 66, y - 58);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 100, 7, 0, Math.PI * 2); ctx.fill();
  // Vertical brass ribs.
  ctx.strokeStyle = 'rgba(40, 28, 8, 0.55)';
  ctx.lineWidth = 3;
  for (const dx of [-40, -14, 14, 40]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 62); ctx.lineTo(x + dx * 0.7, y + 58); ctx.stroke();
  }
}

function drawGulls(ctx, dawn, time) {
  ctx.strokeStyle = `rgba(30, 30, 50, ${0.8 * (1 - dawn * 0.6)})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const gx = ((time * 14 + i * 330) % 1400) - 60;
    const gy = 120 + i * 36 + Math.sin(time + i * 2) * 8;
    const flap = Math.sin(time * 5 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 4, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 4, gx + 10, gy + flap);
    ctx.stroke();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`;
}
