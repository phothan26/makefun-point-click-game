// input.js — mouse and keyboard for the point and click game.
// Mouse is the main input: hover glows a hotspot, click uses it.
// Esc closes overlays; number keys 1-2 select inventory items.

import { hotspotAt } from './scene.js';
import { slotAt, inventoryItems } from './inventory.js';

export function attachInput(canvas, game) {
  const toScene = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toScene(e);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.hover = game.state.started && !game.state.won ? hotspotAt(p.x, p.y) : null;
    canvas.style.cursor = game.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const p = toScene(e);
    game.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      game.closeOverlays();
      return;
    }
    if (e.key >= '1' && e.key <= '2') {
      const items = inventoryItems(game.state);
      const item = items[Number(e.key) - 1];
      if (item) game.selectItem(item.id);
    }
  });
}
