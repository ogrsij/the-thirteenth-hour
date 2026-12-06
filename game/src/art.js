// All painted art: backgrounds, characters and item icons, drawn as original vector art on
// the canvas in the design doc's section 9 palette. No images, no external assets.
import { PALETTE } from './config.js';
import { createRandom } from './random.js';

// Dust motes and light specks, placed once from a fixed seed so every frame (and every
// screenshot) shows the same room.
const dustRand = createRandom(42);
const DUST = [];
for (let i = 0; i < 40; i += 1) {
  DUST.push({ x: 40 + dustRand() * 1200, y: 60 + dustRand() * 480, r: 0.8 + dustRand() * 1.8, p: dustRand() * 6.28 });
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function gearShape(ctx, x, y, r, teeth, rotation, color, hubColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < teeth; i += 1) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a2 = ((i + 1) / teeth) * Math.PI * 2;
    ctx.moveTo(Math.cos(a0) * r * 0.82, Math.sin(a0) * r * 0.82);
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    ctx.lineTo(Math.cos(a2) * r * 0.82, Math.sin(a2) * r * 0.82);
  }
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hubColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A clock face with hands; hour and minute in 0..11 / 0..59. */
export function clockFace(ctx, x, y, r, hour, minute, frame, face, handColor) {
  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = handColor;
  ctx.fillStyle = handColor;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourA = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineWidth = r * 0.09;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(hourA) * r * 0.5, y + Math.sin(hourA) * r * 0.5);
  ctx.stroke();
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(minA) * r * 0.72, y + Math.sin(minA) * r * 0.72);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.07, 0, Math.PI * 2);
  ctx.fill();
}

/** Wall, floor and light for an interior room; `past` chooses the warm or the cold grade. */
function roomShell(ctx, past, t) {
  // Wall.
  const wall = ctx.createLinearGradient(0, 44, 0, 596);
  if (past) {
    wall.addColorStop(0, '#6B4A34');
    wall.addColorStop(1, '#4A3222');
  } else {
    wall.addColorStop(0, '#2A3A55');
    wall.addColorStop(1, '#1B2940');
  }
  ctx.fillStyle = wall;
  ctx.fillRect(0, 44, 1280, 552);
  // Wainscot.
  ctx.fillStyle = past ? '#3A2A1C' : '#22304A';
  ctx.fillRect(0, 470, 1280, 126);
  ctx.fillStyle = past ? PALETTE.brassDark : '#31405E';
  ctx.fillRect(0, 466, 1280, 6);
  // Floor.
  const floor = ctx.createLinearGradient(0, 596, 0, 720);
  floor.addColorStop(0, past ? '#5A3A24' : '#2E2A33');
  floor.addColorStop(1, past ? '#3A2716' : '#1C1A24');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 596, 1280, 124);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 612 + i * 14);
    ctx.lineTo(1280, 612 + i * 14);
    ctx.stroke();
  }
  // Dust motes drifting in the light.
  ctx.fillStyle = past ? 'rgba(234,203,146,0.35)' : 'rgba(143,180,216,0.30)';
  for (const d of DUST) {
    const yy = d.y + Math.sin(t * 0.4 + d.p) * 6;
    ctx.beginPath();
    ctx.arc(d.x, yy, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A window with moon (present) or morning sun (past), and the light it throws. */
function windowWithLight(ctx, x, y, w, h, past, t) {
  ctx.fillStyle = '#1A120C';
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 6);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  if (past) {
    sky.addColorStop(0, '#F2C879');
    sky.addColorStop(1, '#D98E4A');
  } else {
    sky.addColorStop(0, '#0E1E38');
    sky.addColorStop(1, '#2C4A72');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  if (past) {
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.arc(x + w * 0.68, y + h * 0.3, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.5)';
    ctx.beginPath();
    ctx.arc(x + w * 0.68, y + h * 0.3, 38, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#E8F0F8';
    ctx.beginPath();
    ctx.arc(x + w * 0.68, y + h * 0.3, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B9C9DE';
    ctx.beginPath();
    ctx.arc(x + w * 0.68 - 8, y + h * 0.3 - 4, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#1A120C';
  ctx.lineWidth = 7;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Light thrown across the floor.
  ctx.save();
  ctx.globalAlpha = past ? 0.16 : 0.10;
  ctx.fillStyle = past ? '#F2C879' : '#8FB4D8';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h);
  ctx.lineTo(x + w - 10, y + h);
  ctx.lineTo(x + w + 180, 700);
  ctx.lineTo(x - 120, 700);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function rug(ctx, x, y, w, h, past) {
  ctx.fillStyle = past ? '#7A3A2E' : '#4A2E3A';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, x + 10, y + 8, w - 20, h - 16, 6);
  ctx.stroke();
  ctx.fillStyle = past ? 'rgba(234,203,146,0.5)' : 'rgba(196,154,89,0.4)';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 40 + i * ((w - 80) / 4), y + h / 2, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The grand clock: tall case, pendulum, face at 11:59 (present) or 7:30 (past). */
function grandClock(ctx, x, y, w, h, past, t) {
  ctx.fillStyle = past ? PALETTE.wood : '#2A2018';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 8);
  ctx.stroke();
  clockFace(ctx, x + w / 2, y + 62, 52, past ? 7 : 11, past ? 30 : 59, PALETTE.brassDark, PALETTE.parchment, PALETTE.ink);
  // Pendulum window.
  ctx.fillStyle = past ? '#2A1A10' : '#14100C';
  rr(ctx, x + w / 2 - 26, y + 140, 52, h - 170, 6);
  ctx.fill();
  const swing = past ? Math.sin(t * 1.6) * 0.35 : 0;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 150);
  ctx.lineTo(x + w / 2 + Math.sin(swing) * 70, y + 150 + 150);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w / 2 + Math.sin(swing) * 70, y + 302, 16, 0, Math.PI * 2);
  ctx.fill();
  // Hidden drawer glint when the key waits inside.
  if (!past) {
    ctx.fillStyle = 'rgba(234,203,146,0.85)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - 26, 4 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A wooden desk with a drawer front; items sit on top of it. */
function desk(ctx, x, y, w, h, past) {
  ctx.fillStyle = past ? PALETTE.wood : '#33241A';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = past ? PALETTE.woodLight : '#4A3423';
  ctx.fillRect(x, y, w, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, y + 34, w - 32, 52);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 60, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241811';
  ctx.fillRect(x + 12, y + h - 12, 16, 12);
  ctx.fillRect(x + w - 28, y + h - 12, 16, 12);
}

/** The shop, one room, two times: same furniture, different light and life. */
export function paintShop(ctx, state, t) {
  const past = state.era === 'past';
  roomShell(ctx, past, t);
  windowWithLight(ctx, 60, 90, 190, 220, past, t);
  rug(ctx, 380, 620, 520, 62, past);

  // Shelves of small clocks.
  ctx.fillStyle = past ? PALETTE.wood : '#2E2118';
  ctx.fillRect(280, 130, 240, 12);
  ctx.fillRect(280, 220, 240, 12);
  const shelfHours = [11, 3, 7, 9];
  for (let i = 0; i < 4; i += 1) {
    const cx = 315 + i * 58;
    clockFace(ctx, cx, 108, 20, past ? 7 : 11, past ? 30 + i * 4 : 59, PALETTE.brassDark, PALETTE.parchment, PALETTE.ink);
    clockFace(ctx, cx + 8, 198, 16, past ? 7 : 11, past ? 32 : 59, PALETTE.brassDark, PALETTE.parchment, PALETTE.ink);
  }

  grandClock(ctx, 830, 100, 130, 440, past, t);

  // Cabinet, right wall.
  ctx.fillStyle = past ? PALETTE.wood : '#33241A';
  rr(ctx, 1000, 180, 130, 360, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(1010, 192, 110, 336);
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#120D08';
    ctx.fillRect(1014, 196, 102, 328);
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1112, 360, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Desk and what sits on it.
  desk(ctx, 300, 400, 320, 140, past);
  if (!state.flags.watchRepaired && !past) {
    // The broken pocket watch, on the desk.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(525, 382, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.arc(525, 382, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(525, 382);
    ctx.lineTo(525, 368);
    ctx.moveTo(525, 382);
    ctx.lineTo(537, 382);
    ctx.stroke();
    ctx.fillStyle = PALETTE.mahogany;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('XIII', 525, 360);
  }
  if (past && !state.flags.arthurHidKey) {
    // The cabinet key, lying on the desk in the past.
    ctx.save();
    ctx.translate(430, 388);
    ctx.rotate(-0.4);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(5, -2, 22, 4);
    ctx.fillRect(22, -2, 4, 9);
    ctx.restore();
  }

  // Toolbox on the floor.
  ctx.fillStyle = past ? PALETTE.mahogany : '#3A2418';
  rr(ctx, 660, 460, 120, 80, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(668, 468, 104, 64);
  ctx.beginPath();
  ctx.arc(720, 492, 8, 0, Math.PI * 2);
  ctx.stroke();

  // Door to the workshop, far right.
  ctx.fillStyle = past ? PALETTE.wood : '#241A12';
  rr(ctx, 1150, 300, 110, 240, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, 1160, 312, 90, 216, 4);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1236, 420, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = past ? PALETTE.warmLight : PALETTE.moonBlue;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WORKSHOP →', 1205, 292);

  // Cold or warm wash over the whole room.
  ctx.fillStyle = past ? 'rgba(242,200,121,0.07)' : 'rgba(80,120,180,0.10)';
  ctx.fillRect(0, 44, 1280, 552);
}

/** The workshop: bench, three stopped clocks, safe, astronomical clock, secret door. */
export function paintWorkshop(ctx, state, t) {
  const past = state.era === 'past';
  roomShell(ctx, past, t);
  windowWithLight(ctx, 60, 90, 190, 220, past, t);
  rug(ctx, 380, 620, 520, 62, past);

  // The astronomical clock on the wall, ornate and unfinished-looking.
  const astroX = 380;
  const astroY = 245;
  ctx.fillStyle = past ? PALETTE.wood : '#2E2118';
  ctx.beginPath();
  ctx.arc(astroX, astroY, 128, 0, Math.PI * 2);
  ctx.fill();
  gearShape(ctx, astroX, astroY, 96, 12, t * (past ? 0.05 : 0), PALETTE.brassDark, PALETTE.brass);
  clockFace(ctx, astroX, astroY, 78, past ? 7 : 11, past ? 30 : 59, PALETTE.brass, PALETTE.parchment, PALETTE.ink);
  ctx.fillStyle = PALETTE.mahogany;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('XIII', astroX, astroY - 52);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(astroX, astroY, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Three clocks: wall (4), mantel (1), tower (7) — stopped in the present, ticking in the past.
  const stopped = !past;
  clockFace(ctx, 745, 155, 42, stopped ? 4 : 7, stopped ? 0 : 30, PALETTE.brassDark, PALETTE.parchment, PALETTE.ink);
  ctx.fillStyle = past ? PALETTE.wood : '#2E2118';
  ctx.fillRect(700, 200, 90, 10);
  // Mantel clock on a shelf.
  ctx.fillStyle = past ? PALETTE.wood : '#2E2118';
  ctx.fillRect(755, 292, 100, 10);
  clockFace(ctx, 805, 262, 30, stopped ? 1 : 7, stopped ? 0 : 30, PALETTE.brassDark, PALETTE.parchment, PALETTE.ink);
  // Tower clock, tall case.
  ctx.fillStyle = past ? PALETTE.wood : '#2E2118';
  rr(ctx, 1060, 110, 90, 130, 6);
  ctx.fill();
  clockFace(ctx, 1105, 160, 34, stopped ? 7 : 7, stopped ? 0 : 30, PALETTE.brassDark, PALETTE.parchment, PALETTE.ink);

  // Workbench with tools; the research notes sit on it in the past.
  desk(ctx, 300, 400, 400, 140, past);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(340, 392);
  ctx.lineTo(380, 378);
  ctx.moveTo(640, 392);
  ctx.lineTo(610, 372);
  ctx.stroke();
  if (past) {
    ctx.fillStyle = PALETTE.parchment;
    ctx.save();
    ctx.translate(535, 382);
    ctx.rotate(-0.06);
    ctx.fillRect(-42, -20, 84, 40);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-34, -12 + i * 9);
      ctx.lineTo(34, -12 + i * 9);
      ctx.stroke();
    }
    ctx.restore();
  }

  // The safe.
  ctx.fillStyle = past ? '#3A3A3A' : '#2A2A30';
  rr(ctx, 1140, 340, 110, 200, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, 1148, 348, 94, 184, 6);
  ctx.stroke();
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#0E0C0A';
    ctx.fillRect(1152, 352, 86, 176);
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1195, 440, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(1195, 440, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // The secret door, only after the astro clock is solved.
  if (state.flags.astroSolved) {
    ctx.fillStyle = '#0E1A24';
    rr(ctx, 900, 200, 140, 220, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.tealGlow;
    ctx.lineWidth = 3;
    rr(ctx, 906, 206, 128, 208, 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.beginPath();
    ctx.arc(970, 310, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.midnight;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('XIII', 970, 315);
  }

  // Door back to the shop, left edge.
  ctx.fillStyle = past ? PALETTE.wood : '#241A12';
  rr(ctx, 60, 300, 100, 240, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, 70, 312, 80, 216, 4);
  ctx.stroke();
  ctx.fillStyle = past ? PALETTE.warmLight : PALETTE.moonBlue;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('← SHOP', 110, 292);

  ctx.fillStyle = past ? 'rgba(242,200,121,0.07)' : 'rgba(80,120,180,0.10)';
  ctx.fillRect(0, 44, 1280, 552);
}

/** The secret clock room: the great mechanism and the rift that holds Arthur. */
export function paintSecret(ctx, state, t) {
  const bg = ctx.createLinearGradient(0, 44, 0, 596);
  bg.addColorStop(0, '#0E1E30');
  bg.addColorStop(1, '#152338');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 44, 1280, 552);
  ctx.fillStyle = '#0A1420';
  ctx.fillRect(0, 596, 1280, 124);

  // The rift: a tall glowing oval behind Arthur.
  const riftX = 945;
  const riftY = 310;
  const pulse = 1 + Math.sin(t * 1.4) * 0.03;
  const glow = ctx.createRadialGradient(riftX, riftY, 10, riftX, riftY, 190 * pulse);
  glow.addColorStop(0, 'rgba(95,214,200,0.55)');
  glow.addColorStop(0.6, 'rgba(41,73,91,0.35)');
  glow.addColorStop(1, 'rgba(21,35,56,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(riftX, riftY, 190 * pulse, 220 * pulse, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.tealGlow;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(riftX, riftY, 105, 165, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(95,214,200,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(riftX, riftY, 88, 140, 0, 0, Math.PI * 2);
  ctx.stroke();

  // The great mechanism: three meshing gears.
  const spin = state.flags.arthurFreed ? t * 0.25 : t * 0.06;
  gearShape(ctx, 560, 260, 95, 12, spin, PALETTE.brassDark, PALETTE.brass);
  gearShape(ctx, 700, 330, 70, 10, -spin * 1.2, PALETTE.brass, PALETTE.brassDark);
  gearShape(ctx, 520, 430, 60, 9, spin * 1.4, PALETTE.brassDark, PALETTE.brass);
  // Frame and pendulum.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.strokeRect(430, 120, 420, 400);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(640, 500, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 480);
  ctx.lineTo(640 + Math.sin(t * 1.2) * 40, 540);
  ctx.stroke();

  // Stars in the dark above the mechanism.
  ctx.fillStyle = 'rgba(238,226,204,0.8)';
  for (let i = 0; i < 24; i += 1) {
    const sx = 430 + ((i * 173) % 420);
    const sy = 70 + ((i * 97) % 90);
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Door back to the workshop.
  ctx.fillStyle = '#241A12';
  rr(ctx, 40, 300, 100, 240, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, 50, 312, 80, 216, 4);
  ctx.stroke();
  ctx.fillStyle = PALETTE.moonBlue;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('← WORKSHOP', 90, 292);
}

/** The astronomical clock puzzle screen. */
export function paintAstro(ctx, state, t) {
  const bg = ctx.createLinearGradient(0, 44, 0, 596);
  bg.addColorStop(0, '#1B2940');
  bg.addColorStop(1, '#0E1A2A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 44, 1280, 552);
  ctx.fillStyle = '#0A1420';
  ctx.fillRect(0, 596, 1280, 124);

  const cx = 640;
  const cy = 320;
  // Outer brass case.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 225, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12203A';
  ctx.beginPath();
  ctx.arc(cx, cy, 208, 0, Math.PI * 2);
  ctx.fill();

  const rings = [
    { key: 'sun', r: 185, color: '#EACB92', glyph: '☀' },
    { key: 'moon', r: 140, color: '#8FB4D8', glyph: '☽' },
    { key: 'star', r: 95, color: '#E3C184', glyph: '★' },
  ];
  for (const ring of rings) {
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.stroke();
    // Thirteen tick marks around the ring; the thirteenth glows.
    for (let i = 0; i < 13; i += 1) {
      const a = (i / 13) * Math.PI * 2 - Math.PI / 2;
      const isTarget = i === 12;
      ctx.strokeStyle = isTarget ? PALETTE.tealGlow : 'rgba(238,226,204,0.55)';
      ctx.lineWidth = isTarget ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (ring.r - 16), cy + Math.sin(a) * (ring.r - 16));
      ctx.lineTo(cx + Math.cos(a) * (ring.r + 16), cy + Math.sin(a) * (ring.r + 16));
      ctx.stroke();
      if (isTarget) {
        // The 13th mark glows; the label for it is drawn once, at the top of the dial.
        ctx.fillStyle = PALETTE.tealGlow;
      }
    }
    // The ring's marker.
    const pos = state.astro[ring.key];
    const ma = (pos / 13) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = ring.color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ma) * ring.r, cy + Math.sin(ma) * ring.r, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ring.glyph, cx + Math.cos(ma) * ring.r, cy + Math.sin(ma) * ring.r + 5);
  }

  // One shared label for the thirteenth mark: all three rings' 13th marks are at the top.
  ctx.fillStyle = PALETTE.tealGlow;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('XIII', cx, cy - 200);

  // Centre socket: the thirteenth gear, or an empty hole.
  if (state.astro.gearIn) {
    gearShape(ctx, cx, cy, 46, 13, t * 0.15, PALETTE.brass, PALETTE.brassDark);
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('13', cx, cy + 6);
  } else {
    ctx.fillStyle = '#05080E';
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.warmLight;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY', cx, cy + 5);
  }

  // The chart's hint, pinned to the left wall.
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 60, 120, 240, 200, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, 66, 126, 228, 188, 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Astronomer\u2019s Chart', 80, 156);
  ctx.font = '14px Georgia, serif';
  const chartLines = [
    'Sun, moon and star',
    'must stand together',
    'on the thirteenth mark.',
    '',
    'Click a ring to turn it.',
    'The socket takes a gear',
    'with thirteen teeth.',
  ];
  chartLines.forEach((ln, i) => ctx.fillText(ln, 80, 184 + i * 20));

  ctx.fillStyle = PALETTE.warmLight;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  // The back link is drawn by the renderer, on top of the inventory bar, so it stays visible.
}

// ---- Characters ----

/** Eleanor, full body, standing at (x, y) = her feet. Height about 210. */
export function drawEleanor(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const blink = Math.sin(t * 0.7) > 0.96 ? 0.2 : 1;
  // Boots and legs.
  ctx.fillStyle = '#2A1A12';
  ctx.fillRect(-14, -34, 12, 34);
  ctx.fillRect(4, -34, 12, 34);
  ctx.fillRect(-16, -6, 16, 6);
  ctx.fillRect(2, -6, 16, 6);
  // Skirt.
  ctx.fillStyle = PALETTE.mahogany;
  ctx.beginPath();
  ctx.moveTo(-22, -96);
  ctx.lineTo(22, -96);
  ctx.lineTo(30, -34);
  ctx.lineTo(-30, -34);
  ctx.closePath();
  ctx.fill();
  // Blouse and teal vest.
  ctx.fillStyle = '#F2EAD8';
  ctx.fillRect(-18, -150, 36, 58);
  ctx.fillStyle = PALETTE.deepTeal;
  ctx.beginPath();
  ctx.moveTo(-18, -150);
  ctx.lineTo(-4, -150);
  ctx.lineTo(-8, -96);
  ctx.lineTo(-18, -96);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -150);
  ctx.lineTo(4, -150);
  ctx.lineTo(8, -96);
  ctx.lineTo(18, -96);
  ctx.closePath();
  ctx.fill();
  // Tool belt.
  ctx.fillStyle = '#5A3A24';
  ctx.fillRect(-20, -100, 40, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-6, -100, 12, 8);
  // Arms.
  ctx.strokeStyle = '#F2EAD8';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -144);
  ctx.lineTo(-26, -106);
  ctx.moveTo(16, -144);
  ctx.lineTo(26, -106);
  ctx.stroke();
  // Head and brown hair.
  ctx.fillStyle = '#E8C9A8';
  ctx.beginPath();
  ctx.arc(0, -168, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5A3A24';
  ctx.beginPath();
  ctx.arc(0, -172, 18, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-17, -164, 6, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(17, -164, 6, 12, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.ellipse(-6, -168, 1.8, 2.4 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, -168, 1.8, 2.4 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.mahogany;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -160, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // The brass pocket watch at her belt.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(14, -92, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Tick, the brass clockwork cat, sitting at (x, y) = his base. About 100 tall. */
export function drawTick(ctx, x, y, s, awake, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const tailSway = awake ? Math.sin(t * 2.2) * 0.25 : 0;
  // Key tail, winding round.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, -18);
  ctx.quadraticCurveTo(-44, -30 - tailSway * 20, -40, -58 - tailSway * 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(-40, -60 - tailSway * 10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(-40, -60 - tailSway * 10, 3, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = awake ? PALETTE.brass : '#7A6A4A';
  ellipse(ctx, 0, -30, 26, 32);
  // Chest clock.
  ctx.fillStyle = PALETTE.parchment;
  ctx.beginPath();
  ctx.arc(0, -34, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, -42);
  ctx.moveTo(0, -34);
  ctx.lineTo(6, -34);
  ctx.stroke();
  // Head, ears, glowing teal eyes.
  ctx.fillStyle = awake ? PALETTE.brass : '#7A6A4A';
  ctx.beginPath();
  ctx.arc(0, -72, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, -84);
  ctx.lineTo(-20, -102);
  ctx.lineTo(-6, -90);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -84);
  ctx.lineTo(20, -102);
  ctx.lineTo(6, -90);
  ctx.closePath();
  ctx.fill();
  if (awake) {
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.beginPath();
    ctx.ellipse(-8, -74, 3.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -74, 3.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.ellipse(-8, -74, 1.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -74, 1.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#3A2E1A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -74);
    ctx.lineTo(-4, -74);
    ctx.moveTo(4, -74);
    ctx.lineTo(12, -74);
    ctx.stroke();
  }
  // Muzzle, whiskers, gear joints.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-18, -64);
  ctx.lineTo(-30, -66);
  ctx.moveTo(-18, -60);
  ctx.lineTo(-30, -58);
  ctx.moveTo(18, -64);
  ctx.lineTo(30, -66);
  ctx.moveTo(18, -60);
  ctx.lineTo(30, -58);
  ctx.stroke();
  ctx.fillStyle = PALETTE.mahogany;
  ctx.beginPath();
  ctx.moveTo(-4, -64);
  ctx.lineTo(4, -64);
  ctx.lineTo(0, -60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(-22, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(22, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Arthur, standing (or behind a desk) at (x, y) = his feet. Height about 200. */
export function drawArthur(ctx, x, y, s, t, inRift) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (inRift) ctx.globalAlpha = 0.75 + Math.sin(t * 1.4) * 0.1;
  // Coat and russet vest.
  ctx.fillStyle = '#3A2E22';
  ctx.beginPath();
  ctx.moveTo(-26, -100);
  ctx.lineTo(26, -100);
  ctx.lineTo(32, 0);
  ctx.lineTo(-32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#A65A3C';
  ctx.fillRect(-14, -150, 28, 52);
  ctx.fillStyle = '#F2EAD8';
  ctx.fillRect(-6, -150, 12, 20);
  // Arms.
  ctx.strokeStyle = '#3A2E22';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -142);
  ctx.lineTo(-30, -104);
  ctx.moveTo(22, -142);
  ctx.lineTo(30, -104);
  ctx.stroke();
  // Head, white hair, round glasses.
  ctx.fillStyle = '#E8C9A8';
  ctx.beginPath();
  ctx.arc(0, -168, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EDE8DC';
  ctx.beginPath();
  ctx.arc(0, -176, 18, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-18, -170, 5, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(18, -170, 5, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-7, -168, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(7, -168, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -168);
  ctx.lineTo(0, -168);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-7, -168, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(7, -168, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // White moustache and a brass repair tool in one hand.
  ctx.fillStyle = '#EDE8DC';
  ctx.beginPath();
  ctx.ellipse(-4, -156, 6, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -156, 6, 3, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, -104);
  ctx.lineTo(38, -88);
  ctx.stroke();
  ctx.restore();
}

// ---- Portraits for the dialogue box ----

/** A head-and-shoulders portrait of the speaker, in a 94px box at (x, y). */
export function drawPortrait(ctx, speaker, x, y, size, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, size, size);
  ctx.clip();
  ctx.fillStyle = speaker === 'tick' ? '#2A2118' : PALETTE.deepTeal;
  ctx.fillRect(x, y, size, size);
  const cx = x + size / 2;
  const cy = y + size * 0.62;
  if (speaker === 'eleanor') {
    ctx.fillStyle = '#F2EAD8';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.deepTeal;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E8C9A8';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5A3A24';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 21, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 20, cy - 4, 7, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 20, cy - 4, 7, 14, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 8, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 7, cy - 8, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (speaker === 'arthur') {
    ctx.fillStyle = '#3A2E22';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#A65A3C';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E8C9A8';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EDE8DC';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 21, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#EDE8DC';
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy + 4, 7, 3.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy + 4, 7, 3.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (speaker === 'tick') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 22);
    ctx.lineTo(cx - 26, cy - 46);
    ctx.lineTo(cx - 8, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 22);
    ctx.lineTo(cx + 26, cy - 46);
    ctx.lineTo(cx + 8, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 6, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 10, cy - 6, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 6, 1.8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 10, cy - 6, 1.8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.arc(cx, cy + 26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 26);
    ctx.lineTo(cx, cy + 18);
    ctx.moveTo(cx, cy + 26);
    ctx.lineTo(cx + 6, cy + 26);
    ctx.stroke();
  } else {
    // Narration: a small brass gear.
    gearShape(ctx, cx, cy, 26, 8, t * 0.2, PALETTE.brass, PALETTE.brassDark);
  }
  ctx.restore();
}

// ---- Item icons (drawn into a 64px inventory slot) ----

export function drawItemIcon(ctx, icon, x, y, size, t) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  if (icon === 'gear') {
    gearShape(ctx, cx, cy, 20, 8, 0.3, PALETTE.brass, PALETTE.brassDark);
  } else if (icon === 'mainspring') {
    ctx.strokeStyle = '#C8C8D0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.15) {
      const r = 2 + a * 1.1;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (icon === 'assembly') {
    gearShape(ctx, cx - 6, cy - 4, 14, 8, 0.3, PALETTE.brass, PALETTE.brassDark);
    ctx.strokeStyle = '#C8C8D0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx + 10, cy + 10, 10, 0, Math.PI * 1.5);
    ctx.stroke();
  } else if (icon === 'watch') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 3, cy - 24, 6, 6);
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 2);
    ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 2);
    ctx.lineTo(cx + 8, cy + 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('13', cx, cy - 12);
  } else if (icon === 'key') {
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(cx - 10, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(cx - 10, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillRect(cx - 4, cy - 2, 22, 4);
    ctx.fillRect(cx + 12, cy - 2, 4, 9);
    ctx.fillRect(cx + 18, cy - 2, 4, 6);
  } else if (icon === 'heartCog') {
    ctx.fillStyle = PALETTE.mahogany;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 14);
    ctx.bezierCurveTo(cx - 20, cy - 2, cx - 12, cy - 18, cx, cy - 8);
    ctx.bezierCurveTo(cx + 12, cy - 18, cx + 20, cy - 2, cx, cy + 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'starWheel') {
    gearShape(ctx, cx, cy, 18, 5, 0, PALETTE.brass, PALETTE.brassDark);
    ctx.fillStyle = PALETTE.warmLight;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * 9;
      const py = cy + Math.sin(a) * 9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'chart') {
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(cx - 14, cy - 18, 28, 36);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 14, cy - 18, 28, 5);
    ctx.fillRect(cx - 14, cy + 13, 28, 5);
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 6, cy + 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 8);
    ctx.lineTo(cx + 10, cy + 8);
    ctx.stroke();
  } else if (icon === 'unfinishedGear') {
    gearShape(ctx, cx, cy, 20, 7, 0.3, '#8A7A5A', PALETTE.brassDark);
    ctx.fillStyle = PALETTE.mahogany;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', cx, cy + 4);
  } else if (icon === 'thirteenthGear') {
    gearShape(ctx, cx, cy, 20, 13, t * 0.1, PALETTE.brass, PALETTE.brassDark);
    ctx.fillStyle = PALETTE.tealGlow;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('13', cx, cy + 4);
  }
  ctx.restore();
}
