// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. This module also owns every clickable
// region's geometry, so main.js can turn a pointer position into a controller call.
import { FIELD, FONT, FONT_UI, PALETTE, UI } from './config.js';
import { drawArthur, drawEleanor, drawItemIcon, drawPortrait, drawTick, paintAstro, paintSecret, paintShop, paintWorkshop } from './art.js';
import { hotspotsFor } from './scenes.js';
import { itemName, itemDesc, ITEMS } from './items.js';
import { SPEAKERS, ENDING_TITLES, ENDING_SUBTITLES } from './dialogue.js';
import { objectiveOf } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

const SCENE_NAMES = {
  shop: 'THE CLOCK SHOP',
  workshop: 'THE WORKSHOP',
  secret: 'THE SECRET CLOCK ROOM',
  astro: 'THE ASTRONOMICAL CLOCK',
};

const KEYPAD = { x: 490, y: 130, w: 300, h: 470, key: 72, gap: 10 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  let hover = null; // { hotspot } | { button } | null

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width * canvas.width,
      y: (clientY - rect.top) / rect.height * canvas.height,
    };
  }

  function logicalPoint(clientX, clientY) {
    const p = toLogical(clientX, clientY);
    return { x: (p.x - view.x) / view.scale, y: (p.y - view.y) / view.scale };
  }

  function text(value, x, y, size, color, align, font = FONT) {
    context.font = `${size}px ${font}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function panel(x, y, w, h, fill, stroke) {
    context.fillStyle = fill;
    context.fillRect(x, y, w, h);
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = 2;
      context.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
  }

  // ---- Scene painting ----

  function drawScene(state) {
    const t = state.time;
    if (state.scene === 'shop') paintShop(context, state, t);
    else if (state.scene === 'workshop') paintWorkshop(context, state, t);
    else if (state.scene === 'secret') paintSecret(context, state, t);
    else paintAstro(context, state, t);

    // Characters, standing in the painted room.
    if (state.scene === 'shop') {
      drawEleanor(context, 150, 560, 1.0, t);
      drawTick(context, 700, 432, 0.85, state.era === 'past' || state.flags.tickAwake, t);
      if (state.era === 'past') drawArthur(context, 300, 550, 0.98, t, false);
    } else if (state.scene === 'workshop') {
      drawEleanor(context, 150, 560, 1.0, t);
      if (state.era === 'past') drawArthur(context, 630, 545, 0.98, t, false);
    } else if (state.scene === 'secret') {
      drawEleanor(context, 150, 560, 1.0, t);
      drawArthur(context, 945, 505, 1.05, t, !state.flags.arthurFreed);
    }

    // Hover glow on the hotspot under the pointer (or the staged one, for screenshots).
    const hovered = (hover && hover.hotspot) || state.stagedHover || null;
    if (hovered) {
      const h = hovered;
      context.save();
      context.strokeStyle = 'rgba(234,203,146,0.9)';
      context.lineWidth = 3;
      context.shadowColor = PALETTE.warmLight;
      context.shadowBlur = 18;
      context.strokeRect(h.x + 2, h.y + 2, h.w - 4, h.h - 4);
      context.restore();
      // Name tag above the hotspot.
      context.font = `15px ${FONT_UI}`;
      const label = h.label(state);
      const w = context.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(1280 - w - 8, h.x + h.w / 2 - w / 2));
      const ly = Math.max(48, h.y - 30);
      panel(lx, ly, w, 24, 'rgba(21,35,56,0.92)', PALETTE.brass);
      text(label, lx + w / 2, ly + 17, 15, PALETTE.parchment, 'center', FONT_UI);
    }
  }

  // ---- Chrome: top bar, dialogue, inventory, time shift ----

  function drawTopBar(state) {
    panel(0, 0, 1280, UI.topBar.height, 'rgba(16,24,40,0.92)');
    context.fillStyle = PALETTE.brass;
    context.fillRect(0, UI.topBar.height - 2, 1280, 2);
    text(objectiveOf(state.flags), 16, 28, 16, PALETTE.parchment, 'left', FONT_UI);
    const where = `${SCENE_NAMES[state.scene]}  ·  ${state.era === 'present' ? 'PRESENT — 11:59 PM' : 'PAST — 7:30 AM'}`;
    text(where, 1050, 28, 15, PALETTE.warmLight, 'right', FONT_UI);
    if (state.toast) {
      context.font = `14px ${FONT_UI}`;
      const w = context.measureText(state.toast).width + 20;
      panel(640 - w / 2, 50, w, 24, 'rgba(21,35,56,0.92)', PALETTE.brass);
      text(state.toast, 640, 67, 14, PALETTE.parchment, 'center', FONT_UI);
    }
    // Hint and mute buttons.
    panel(UI.hint.x, UI.hint.y, UI.hint.w, UI.hint.h, '#24344E', PALETTE.brass);
    text('HINT', UI.hint.x + UI.hint.w / 2, UI.hint.y + 22, 15, PALETTE.parchment, 'center', FONT_UI);
    panel(UI.mute.x, UI.mute.y, UI.mute.w, UI.mute.h, '#24344E', PALETTE.brass);
    text(state.muted ? 'SOUND OFF' : 'SOUND ON', UI.mute.x + UI.mute.w / 2, UI.mute.y + 22, 13, PALETTE.parchment, 'center', FONT_UI);
  }

  function drawDialogue(state) {
    const line = state.currentLine;
    if (!line) return;
    const d = UI.dialogue;
    panel(d.x, d.y, d.width, d.height, 'rgba(16,22,34,0.94)', PALETTE.brass);
    drawPortrait(context, line.speaker, UI.portrait.x, UI.portrait.y, UI.portrait.size, state.time);
    const name = SPEAKERS[line.speaker] || '';
    if (name) text(name, 146, d.y + 26, 16, PALETTE.warmLight, 'left', FONT_UI);
    context.font = `19px ${FONT}`;
    const lines = wrapText(context, line.text, d.width - 170);
    lines.slice(0, 3).forEach((ln, i) => {
      text(ln, 146, d.y + 54 + i * 24, 19, PALETTE.parchment, 'left');
    });
    text(state.choices ? '' : '▼ click to continue', d.x + d.width - 14, d.y + d.height - 12, 13, PALETTE.brass, 'right', FONT_UI);

    if (state.choices) {
      // Choices sit at the top of the scene, clear of the characters and the dialogue box.
      const rows = state.choices;
      const rowH = 38;
      const cx0 = 290;
      const cw = 700;
      const y0 = 52;
      rows.forEach((choice, i) => {
        const y = y0 + i * (rowH + 6);
        const isHover = hover && hover.choice === i;
        panel(cx0, y, cw, rowH, isHover ? '#3A2E1A' : 'rgba(36,52,78,0.95)', PALETTE.brass);
        text(choice.label, cx0 + 18, y + 25, 17, PALETTE.parchment, 'left', FONT_UI);
      });
    }
  }

  function drawInventory(state) {
    const inv = UI.inventory;
    panel(inv.x, inv.y, inv.width, inv.height, 'rgba(16,22,34,0.92)');
    context.fillStyle = PALETTE.brass;
    context.fillRect(inv.x, inv.y, inv.width, 2);
    text('INVENTORY', inv.x + 14, inv.y + 20, 12, PALETTE.brass, 'left', FONT_UI);
    state.inventory.forEach((itemId, i) => {
      const sx = inv.x + 14 + i * (inv.slot + inv.gap);
      const sy = inv.y + 26;
      const selected = state.selected === itemId;
      panel(sx, sy, inv.slot, inv.slot - 12, selected ? '#3A2E1A' : '#24344E', selected ? PALETTE.warmLight : '#3A4A66');
      drawItemIcon(context, ITEMS[itemId].icon, sx + 6, sy + 2, inv.slot - 24, state.time);
    });
    if (state.selected) {
      text(`${itemName(state.selected)} — ${itemDesc(state.selected)}`, inv.x + 14, inv.y + 20 + 76, 12, PALETTE.warmLight, 'left', FONT_UI);
    } else if (state.inventory.length === 0) {
      text('Empty — click things in the room to pick them up.', inv.x + 14, inv.y + 62, 14, '#8B93A3', 'left', FONT_UI);
    }
  }

  function drawTimeShift(state) {
    const ts = UI.timeShift;
    const unlocked = state.flags.watchRepaired;
    const usable = unlocked && (state.scene === 'shop' || state.scene === 'workshop');
    context.save();
    context.beginPath();
    context.arc(ts.cx, ts.cy, ts.r + 6, 0, Math.PI * 2);
    context.fillStyle = 'rgba(16,22,34,0.92)';
    context.fill();
    context.strokeStyle = usable ? PALETTE.brassLight : '#5A5A66';
    context.lineWidth = 4;
    context.stroke();
    // Watch face.
    context.beginPath();
    context.arc(ts.cx, ts.cy, ts.r - 6, 0, Math.PI * 2);
    context.fillStyle = PALETTE.parchment;
    context.fill();
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      context.beginPath();
      context.arc(ts.cx + Math.cos(a) * (ts.r - 18), ts.cy + Math.sin(a) * (ts.r - 18), 2, 0, Math.PI * 2);
      context.fill();
    }
    // A thirteenth mark, glowing faintly.
    const a13 = (12.5 / 13) * Math.PI * 2 - Math.PI / 2;
    context.fillStyle = PALETTE.tealGlow;
    context.beginPath();
    context.arc(ts.cx + Math.cos(a13) * (ts.r - 18), ts.cy + Math.sin(a13) * (ts.r - 18), 3.5, 0, Math.PI * 2);
    context.fill();
    const hour = state.era === 'present' ? 11 : 7;
    const minute = state.era === 'present' ? 59 : 30;
    const hourA = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const minA = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(ts.cx, ts.cy);
    context.lineTo(ts.cx + Math.cos(hourA) * 18, ts.cy + Math.sin(hourA) * 18);
    context.stroke();
    context.lineWidth = 2.5;
    context.beginPath();
    context.moveTo(ts.cx, ts.cy);
    context.lineTo(ts.cx + Math.cos(minA) * 28, ts.cy + Math.sin(minA) * 28);
    context.stroke();
    context.beginPath();
    context.arc(ts.cx, ts.cy, 3, 0, Math.PI * 2);
    context.fill();
    if (!unlocked) {
      context.fillStyle = 'rgba(21,35,56,0.55)';
      context.beginPath();
      context.arc(ts.cx, ts.cy, ts.r - 6, 0, Math.PI * 2);
      context.fill();
      // A small drawn padlock: shackle arc + body.
      context.strokeStyle = PALETTE.parchment;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(ts.cx, ts.cy - 6, 9, Math.PI, 0);
      context.stroke();
      context.fillStyle = PALETTE.parchment;
      context.fillRect(ts.cx - 11, ts.cy - 6, 22, 16);
    }
    context.restore();
    text('TIME SHIFT', ts.cx, ts.cy + ts.r + 18, 14, usable ? PALETTE.warmLight : '#8B93A3', 'center', FONT_UI);
    if (!unlocked) text('repair the watch first', ts.cx, ts.cy - ts.r - 10, 11, '#8B93A3', 'center', FONT_UI);
  }

  // ---- Keypad overlay ----

  function drawKeypad(state) {
    if (!state.keypad) return;
    context.fillStyle = 'rgba(10,14,24,0.72)';
    context.fillRect(0, 0, 1280, 720);
    const k = KEYPAD;
    panel(k.x, k.y, k.w, k.h, '#1B2940', PALETTE.brass);
    text('THE SAFE', k.x + k.w / 2, k.y + 36, 22, PALETTE.warmLight, 'center');
    text('Enter the three-number code.', k.x + k.w / 2, k.y + 62, 14, PALETTE.parchment, 'center', FONT_UI);
    panel(k.x + 40, k.y + 78, k.w - 80, 44, '#0E1A2A', PALETTE.brass);
    text(state.keypad.digits.split('').join(' ') || '– – –', k.x + k.w / 2, k.y + 109, 24, PALETTE.parchment, 'center', FONT_UI);
    for (let d = 1; d <= 9; d += 1) {
      const row = Math.floor((d - 1) / 3);
      const col = (d - 1) % 3;
      const x = k.x + 40 + col * (k.key + k.gap);
      const y = k.y + 138 + row * (k.key + k.gap);
      const isHover = hover && hover.keypad === String(d);
      panel(x, y, k.key, k.key, isHover ? '#3A2E1A' : '#24344E', PALETTE.brass);
      text(String(d), x + k.key / 2, y + 46, 26, PALETTE.parchment, 'center', FONT_UI);
    }
    const y0 = k.y + 138 + 3 * (k.key + k.gap);
    const rowButtons = [
      { label: 'CLR', id: 'keypadClear' },
      { label: '0', id: '0' },
      { label: '✓', id: 'keypadEnter' },
    ];
    rowButtons.forEach((btn, i) => {
      const x = k.x + 40 + i * (k.key + k.gap);
      const isHover = hover && hover.keypad === btn.id;
      panel(x, y0, k.key, 44, isHover ? '#3A2E1A' : '#24344E', PALETTE.brass);
      text(btn.label, x + k.key / 2, y0 + 30, 20, PALETTE.parchment, 'center', FONT_UI);
    });
    text('Close: click outside the safe', k.x + k.w / 2, k.y + k.h - 12, 12, '#8B93A3', 'center', FONT_UI);
  }

  // ---- Transition overlay ----

  function drawTransition(state) {
    if (!state.transition) return;
    const p = state.transition.t / 1.15;
    const alpha = Math.sin(p * Math.PI);
    context.save();
    context.globalAlpha = alpha * 0.85;
    context.fillStyle = '#0A1420';
    context.fillRect(0, 0, 1280, 720);
    context.translate(640, 360);
    context.rotate(p * Math.PI * 4);
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      context.rotate(Math.PI / 4);
      context.beginPath();
      context.moveTo(0, -260);
      context.lineTo(0, -200);
      context.stroke();
    }
    context.rotate(-p * Math.PI * 4);
    context.beginPath();
    context.arc(0, 0, 120, 0, Math.PI * 2);
    context.fillStyle = PALETTE.parchment;
    context.fill();
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -70);
    context.stroke();
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(60 * Math.cos(p * 20), 60 * Math.sin(p * 20));
    context.stroke();
    context.restore();
    context.globalAlpha = alpha;
    text(state.transition.to === 'past' ? 'YESTERDAY — 7:30 AM' : 'TODAY — 11:59 PM', 640, 560, 26, PALETTE.warmLight, 'center');
    context.globalAlpha = 1;
  }

  // ---- Title and ending ----

  function drawTitle(state) {
    paintShop(context, { ...state, era: 'present', flags: { ...state.flags, tickAwake: false } }, state.time);
    drawEleanor(context, 150, 560, 1.0, state.time);
    drawTick(context, 700, 432, 0.85, false, state.time);
    context.fillStyle = 'rgba(10,16,28,0.55)';
    context.fillRect(0, 0, 1280, 720);
    text('THE THIRTEENTH HOUR', 640, 210, 64, PALETTE.warmLight, 'center');
    text('Some secrets can only be found in yesterday.', 640, 258, 22, PALETTE.parchment, 'center');
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(340, 290);
    context.lineTo(940, 290);
    context.stroke();
    text('A point-and-click mystery of clocks, cats and lost time.', 640, 330, 18, PALETTE.parchment, 'center', FONT_UI);
    text('Click anywhere to begin', 640, 650, 22, PALETTE.brassLight, 'center', FONT_UI);
    text('Mouse only · Sound on · 10–15 minutes', 640, 688, 14, '#8B93A3', 'center', FONT_UI);
  }

  function drawEnding(state) {
    paintSecret(context, state, state.time);
    context.fillStyle = 'rgba(10,16,28,0.72)';
    context.fillRect(0, 0, 1280, 720);
    const ending = state.flags.ending;
    text(ENDING_TITLES[ending], 640, 150, 44, PALETTE.warmLight, 'center');
    text(ENDING_SUBTITLES[ending], 640, 190, 17, PALETTE.parchment, 'center', FONT_UI);
    context.font = `19px ${FONT}`;
    const lines = [];
    for (const ln of state.endingLines || []) {
      lines.push(`${SPEAKERS[ln.speaker] || ''}: ${ln.text}`);
    }
    const wrapped = [];
    for (const ln of lines) wrapped.push(...wrapText(context, ln, 900));
    wrapped.forEach((ln, i) => text(ln, 640, 250 + i * 28, 19, PALETTE.parchment, 'center'));
    const btnY = 250 + wrapped.length * 28 + 30;
    panel(540, btnY, 200, 52, '#24344E', PALETTE.brass);
    text('PLAY AGAIN', 640, btnY + 34, 20, PALETTE.parchment, 'center', FONT_UI);
    state._playAgainY = btnY;
  }

  // ---- The frame ----

  function draw(state) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#0A0E18';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.screen === 'title') {
      drawTitle(state);
      return;
    }
    if (state.screen === 'ending') {
      drawEnding(state);
      return;
    }
    drawScene(state);
    if (state.scene !== 'astro') {
      drawTopBar(state);
      drawInventory(state);
      drawTimeShift(state);
    } else {
      // The astro screen keeps the top bar but hides the inventory bar's chrome behind it.
      drawTopBar(state);
      panel(UI.inventory.x, UI.inventory.y, UI.inventory.width, UI.inventory.height, 'rgba(16,22,34,0.92)');
      context.fillStyle = PALETTE.brass;
      context.fillRect(UI.inventory.x, UI.inventory.y, UI.inventory.width, 2);
      state.inventory.forEach((itemId, i) => {
        const sx = UI.inventory.x + 14 + i * (UI.inventory.slot + UI.inventory.gap);
        const sy = UI.inventory.y + 26;
        panel(sx, sy, UI.inventory.slot, UI.inventory.slot - 12, '#24344E', '#3A4A66');
        drawItemIcon(context, ITEMS[itemId].icon, sx + 6, sy + 2, UI.inventory.slot - 24, state.time);
      });
      text('← Back to the workshop', 940, UI.inventory.y + 48, 15, PALETTE.warmLight, 'left', FONT_UI);
      text('Click a ring to turn it · Click the socket for the gear', 940, UI.inventory.y + 74, 12, PALETTE.parchment, 'left', FONT_UI);
    }
    drawDialogue(state);
    drawKeypad(state);
    drawTransition(state);
  }

  // ---- Hit testing ----

  function keypadHit(x, y) {
    const k = KEYPAD;
    if (x < k.x || x > k.x + k.w || y < k.y || y > k.y + k.h) return { type: 'keypadClose' };
    for (let d = 1; d <= 9; d += 1) {
      const row = Math.floor((d - 1) / 3);
      const col = (d - 1) % 3;
      const bx = k.x + 40 + col * (k.key + k.gap);
      const by = k.y + 138 + row * (k.key + k.gap);
      if (x >= bx && x <= bx + k.key && y >= by && y <= by + k.key) return { type: 'keypad', digit: String(d) };
    }
    const y0 = k.y + 138 + 3 * (k.key + k.gap);
    const ids = ['keypadClear', 'keypad0', 'keypadEnter'];
    for (let i = 0; i < 3; i += 1) {
      const bx = k.x + 40 + i * (k.key + k.gap);
      if (x >= bx && x <= bx + k.key && y >= y0 && y <= y0 + 44) {
        if (ids[i] === 'keypad0') return { type: 'keypad', digit: '0' };
        return { type: ids[i] };
      }
    }
    return { type: 'keypadNone' };
  }

  function hitTest(state, x, y) {
    if (state.screen === 'title') return { type: 'title' };
    if (state.screen === 'ending') {
      const btnY = state._playAgainY || 500;
      if (x >= 540 && x <= 740 && y >= btnY && y <= btnY + 52) return { type: 'playAgain' };
      return { type: 'none' };
    }
    if (state.keypad) return keypadHit(x, y);
    // Choice buttons sit at the top of the scene.
    if (state.choices && state.currentLine) {
      const rowH = 38;
      const y0 = 52;
      for (let i = 0; i < state.choices.length; i += 1) {
        const cy = y0 + i * (rowH + 6);
        if (x >= 290 && x <= 990 && y >= cy && y <= cy + rowH) return { type: 'choice', index: i };
      }
      if (x >= d.x && x <= d.x + d.width && y >= d.y && y <= d.y + d.height) return { type: 'dialogue' };
      return { type: 'none' };
    }
    if (state.currentLine) {
      // Dialogue is modal: any click advances it (choices are handled above).
      return { type: 'dialogue' };
    }
    // Top bar buttons.
    if (x >= UI.hint.x && x <= UI.hint.x + UI.hint.w && y >= UI.hint.y && y <= UI.hint.y + UI.hint.h) return { type: 'hint' };
    if (x >= UI.mute.x && x <= UI.mute.x + UI.mute.w && y >= UI.mute.y && y <= UI.mute.y + UI.mute.h) return { type: 'mute' };
    // Time shift pocket watch.
    const ts = UI.timeShift;
    const dx = x - ts.cx;
    const dy = y - ts.cy;
    if (dx * dx + dy * dy <= (ts.r + 6) * (ts.r + 6)) return { type: 'shift' };
    // Inventory slots.
    const inv = UI.inventory;
    if (y >= inv.y + 26 && y <= inv.y + 26 + inv.slot - 12) {
      for (let i = 0; i < state.inventory.length; i += 1) {
        const sx = inv.x + 14 + i * (inv.slot + inv.gap);
        if (x >= sx && x <= sx + inv.slot) return { type: 'inventory', index: i };
      }
    }
    // Astro screen: rings, socket, back link.
    if (state.scene === 'astro') {
      const cx = 640;
      const cy = 320;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= 52) return { type: 'astroGear' };
      if (dist <= 200) {
        const ring = dist > 162 ? 'sun' : dist > 117 ? 'moon' : 'star';
        return { type: 'astroRing', ring };
      }
      if (x >= 940 && x <= 1180 && y >= 630 && y <= 670) return { type: 'astroBack' };
      return { type: 'none' };
    }
    // Scene hotspots.
    const h = hotspotsFor(state).find(
      (hs) => x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h,
    );
    if (h) return { type: 'hotspot', id: h.id };
    return { type: 'none' };
  }

  function setHover(state, x, y) {
    hover = null;
    if (!state || state.screen !== 'play' || state.keypad) return;
    if (state.currentLine && state.choices) {
      const rowH = 38;
      const y0 = 52;
      for (let i = 0; i < state.choices.length; i += 1) {
        const cy = y0 + i * (rowH + 6);
        if (x >= 290 && x <= 990 && y >= cy && y <= cy + rowH) {
          hover = { choice: i };
          return;
        }
      }
      return;
    }
    if (state.currentLine) return;
    const inv = UI.inventory;
    if (y >= inv.y + 26 && y <= inv.y + 26 + inv.slot - 12) {
      for (let i = 0; i < state.inventory.length; i += 1) {
        const sx = inv.x + 14 + i * (inv.slot + inv.gap);
        if (x >= sx && x <= sx + inv.slot) {
          hover = { inventory: i };
          return;
        }
      }
    }
    const hs = hotspotsFor(state).find(
      (h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h,
    );
    if (hs) hover = { hotspot: hs };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, hitTest, setHover, logicalPoint };
}
