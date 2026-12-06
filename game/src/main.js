// main.js — the game itself: state, the click rules, the loop.
// One scene, one puzzle chain: take oil, take matches, oil the lamp, light it.

import { hotspotAt } from './scene.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { OPENING_LINE, hotspotLine, wrongItemLine, useLine } from './dialogue.js';
import { slotAt, inventoryItems } from './inventory.js';

export function freshState() {
  return {
    started: false,
    won: false,
    oilTaken: false,
    matchesTaken: false,
    logRead: false,
    chestOpen: false,
    lampOiled: false,
    lampLit: false,
    dawn: 0,
    selected: null,
    dialogue: OPENING_LINE,
    particles: [],
    moves: 0,
    startedAt: 0,
    wonAt: 0,
  };
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = freshState();
    this.mouse = { x: 0, y: 0 };
    this.hover = null;
    this.restartButton = { x: 540, y: 322, w: 200, h: 42 };
    this.time = 0;
    this.lastTick = 0;
  }

  start() {
    attachInput(this.canvas, this);
    const loop = (t) => {
      const dt = Math.min(0.05, (t - this.lastTick) / 1000 || 0);
      this.lastTick = t;
      this.time = t / 1000;
      this.update(dt);
      draw(this.ctx, this.state, this, this.time);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update(dt) {
    const s = this.state;
    // Dawn breaks over a few seconds once the lamp is lit.
    if (s.lampLit && s.dawn < 1) {
      s.dawn = Math.min(1, s.dawn + dt / 3);
      if (s.dawn >= 1 && !s.won) {
        s.won = true;
        s.wonAt = performance.now();
        s.dialogue = 'Mara: There she burns. Thank you, keeper — the light is back.';
        this.announce('The lamp is lit. Dawn breaks over the bay.');
      }
    }
    for (const p of s.particles) p.age += dt;
    s.particles = s.particles.filter((p) => p.age < p.life);
  }

  announce(text) {
    const el = document.getElementById('status');
    if (el) el.textContent = text;
  }

  elapsedText() {
    const end = this.state.wonAt || performance.now();
    const secs = Math.max(0, Math.round((end - this.state.startedAt) / 1000));
    const m = Math.floor(secs / 60);
    const r = secs % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  ripple(x, y) {
    this.state.particles.push({ x, y, age: 0, life: 0.6 });
  }

  selectItem(id) {
    this.state.selected = this.state.selected === id ? null : id;
  }

  closeOverlays() {
    if (this.state.won) return;
    this.state.selected = null;
  }

  restart() {
    const keep = this.state;
    this.state = freshState();
    this.state.started = true;
    this.state.startedAt = performance.now();
    this.hover = null;
    void keep;
  }

  clickAt(x, y) {
    const s = this.state;
    this.ripple(x, y);
    s.moves++;

    // Title screen: any click begins.
    if (!s.started) {
      s.started = true;
      s.startedAt = performance.now();
      this.announce('The game begins. Relight the lamp before dawn.');
      return;
    }

    // Win screen: only the restart button answers.
    if (s.won) {
      const b = this.restartButton;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) this.restart();
      return;
    }

    // Inventory slots first.
    const slot = slotAt(x, y);
    if (slot >= 0) {
      const item = inventoryItems(s)[slot];
      if (item) {
        this.selectItem(item.id);
        s.dialogue = item.id === 'oil'
          ? 'The oil can is ready in your hand. Pour it into the lamp.'
          : 'Matches in hand. Strike one on the lamp once she is oiled.';
      }
      return;
    }

    const h = hotspotAt(x, y);
    if (!h) {
      s.selected = null;
      return;
    }

    // Using a selected item on a hotspot.
    if (s.selected) {
      this.useItemOn(s.selected, h.id);
      return;
    }

    // Plain look / talk / take.
    switch (h.id) {
      case 'oil':
        if (!s.oilTaken) {
          s.oilTaken = true;
          s.dialogue = 'A brass oil can, still heavy. You take it.';
        } else {
          s.dialogue = hotspotLine('oil', s);
        }
        break;
      case 'matches':
        if (!s.matchesTaken) {
          s.matchesTaken = true;
          s.dialogue = 'A box of matches, kept dry in the drawer. You take it.';
        } else {
          s.dialogue = hotspotLine('matches', s);
        }
        break;
      case 'logbook':
        s.dialogue = hotspotLine('logbook', s);
        s.logRead = true;
        break;
      case 'chest':
        s.chestOpen = true;
        s.dialogue = hotspotLine('chest', s);
        break;
      default:
        s.dialogue = hotspotLine(h.id, s);
        break;
    }
    this.announce(s.dialogue);
  }

  useItemOn(itemId, hotspotId) {
    const s = this.state;
    if (itemId === 'oil' && hotspotId === 'lamp' && !s.lampOiled) {
      s.lampOiled = true;
      s.selected = null;
      s.dialogue = useLine('oil', 'lamp', s);
    } else if (itemId === 'matches' && hotspotId === 'lamp' && s.lampOiled && !s.lampLit) {
      s.lampLit = true;
      s.selected = null;
      s.dialogue = useLine('matches', 'lamp', s);
    } else {
      s.dialogue = wrongItemLine(itemId, hotspotId);
      s.selected = null;
    }
    this.announce(s.dialogue);
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.start();

// A handle for automated play-testing: the state and the hotspot shapes.
window.__lightkeeper = { game, freshState, hotspotAt };
