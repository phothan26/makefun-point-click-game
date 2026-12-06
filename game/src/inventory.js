// inventory.js — the satchel strip at the bottom of the screen.
// Two objects, drawn in code, each selectable and then usable on a hotspot.

import { drawOilCan, drawMatches } from './scene.js';

export const ITEMS = [
  { id: 'oil', name: 'Oil Can', taken: (s) => s.oilTaken },
  { id: 'matches', name: 'Matches', taken: (s) => s.matchesTaken },
];

// Four slots; the two objects appear in the first two once taken.
export const SLOT_COUNT = 4;
export const SLOT_SIZE = 64;
export const STRIP_Y = 636;

export function slotRect(i) {
  const totalW = SLOT_COUNT * (SLOT_SIZE + 12) - 12;
  const x0 = (1280 - totalW) / 2;
  return { x: x0 + i * (SLOT_SIZE + 12), y: STRIP_Y + 10, w: SLOT_SIZE, h: SLOT_SIZE };
}

export function slotAt(px, py) {
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

export function inventoryItems(s) {
  return ITEMS.filter((it) => it.taken(s));
}

export function drawInventory(ctx, s) {
  // Strip background.
  ctx.fillStyle = '#171226';
  ctx.fillRect(0, STRIP_Y, 1280, 84);
  ctx.fillStyle = '#2c2340';
  ctx.fillRect(0, STRIP_Y, 1280, 3);
  ctx.fillStyle = '#8a7fb0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 24, STRIP_Y + 32);
  ctx.fillStyle = '#6a5f8a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click an item, then click where to use it', 24, STRIP_Y + 54);

  const items = inventoryItems(s);
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const item = items[i];
    const selected = item && s.selected === item.id;
    ctx.fillStyle = selected ? '#4a3a1e' : '#241d33';
    ctx.strokeStyle = selected ? '#ffd98a' : '#4a4066';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.fill();
    ctx.stroke();
    if (item) {
      if (item.id === 'oil') drawOilCan(ctx, r.x + r.w / 2, r.y + 30, 0.85, s.dawn);
      if (item.id === 'matches') drawMatches(ctx, r.x + r.w / 2, r.y + 30, 0.85, s.dawn);
      ctx.fillStyle = selected ? '#ffd98a' : '#cfc4e8';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 6);
    }
  }
  ctx.textAlign = 'left';
}
