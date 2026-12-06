// Hotspot geometry and labels for every scene and era. This file only describes what can be
// clicked and when; what happens lives in controller.js. Rects are in 1280x720 logical pixels.
const always = () => true;

export const HOTSPOTS = [
  // ---- Clock shop, present ----
  {
    id: 'window', scene: 'shop', era: 'present', x: 60, y: 90, w: 190, h: 220,
    label: () => 'Moonlit window', visible: always,
  },
  {
    id: 'shelfClocks', scene: 'shop', era: 'present', x: 280, y: 100, w: 240, h: 160,
    label: () => 'Shelves of stopped clocks', visible: always,
  },
  {
    id: 'grandClock', scene: 'shop', era: 'present', x: 830, y: 100, w: 130, h: 440,
    label: (s) => (s.flags.arthurHidKey && !s.flags.keyTaken ? 'Grand clock — something glints inside' : 'Grand clock'),
    visible: always,
  },
  {
    id: 'cabinet', scene: 'shop', era: 'present', x: 1000, y: 180, w: 130, h: 360,
    label: (s) => (s.flags.cabinetOpen ? 'Open cabinet' : 'Locked cabinet'),
    visible: always,
  },
  {
    id: 'desk', scene: 'shop', era: 'present', x: 300, y: 400, w: 320, h: 140,
    label: (s) => (s.flags.gearTaken ? 'Work desk' : 'Desk drawer'),
    visible: always,
  },
  {
    id: 'pocketWatch', scene: 'shop', era: 'present', x: 480, y: 356, w: 90, h: 52,
    label: () => 'Broken pocket watch', visible: (s) => !s.flags.watchRepaired,
  },
  {
    id: 'toolbox', scene: 'shop', era: 'present', x: 660, y: 460, w: 120, h: 80,
    label: () => 'Toolbox', visible: always,
  },
  {
    id: 'tick', scene: 'shop', era: 'present', x: 640, y: 330, w: 120, h: 110,
    label: (s) => (s.flags.tickAwake ? 'Tick, the clockwork cat' : 'Tick — still and silent'),
    visible: always,
  },
  {
    id: 'eleanor', scene: 'shop', era: 'present', x: 120, y: 340, w: 110, h: 220,
    label: () => 'Eleanor', visible: always,
  },
  {
    id: 'doorWorkshop', scene: 'shop', era: 'present', x: 1150, y: 300, w: 110, h: 240,
    label: () => 'To the workshop', visible: always,
  },
  // ---- Clock shop, past ----
  {
    id: 'window', scene: 'shop', era: 'past', x: 60, y: 90, w: 190, h: 220,
    label: () => 'Morning window', visible: always,
  },
  {
    id: 'shelfClocks', scene: 'shop', era: 'past', x: 280, y: 100, w: 240, h: 160,
    label: () => 'Shelves of ticking clocks', visible: always,
  },
  {
    id: 'grandClock', scene: 'shop', era: 'past', x: 830, y: 100, w: 130, h: 440,
    label: () => 'Grand clock', visible: always,
  },
  {
    id: 'cabinet', scene: 'shop', era: 'past', x: 1000, y: 180, w: 130, h: 360,
    label: () => 'Cabinet', visible: always,
  },
  {
    id: 'deskKey', scene: 'shop', era: 'past', x: 300, y: 400, w: 320, h: 140,
    label: (s) => (s.flags.arthurHidKey ? 'Work desk' : 'Cabinet key on the desk'),
    visible: always,
  },
  {
    id: 'tick', scene: 'shop', era: 'past', x: 640, y: 330, w: 120, h: 110,
    label: () => 'Tick, young and bright-eyed', visible: always,
  },
  {
    id: 'arthur', scene: 'shop', era: 'past', x: 240, y: 340, w: 120, h: 210,
    label: () => 'Grandfather Arthur', visible: always,
  },
  {
    id: 'eleanor', scene: 'shop', era: 'past', x: 120, y: 340, w: 110, h: 220,
    label: () => 'Eleanor', visible: always,
  },
  {
    id: 'doorWorkshop', scene: 'shop', era: 'past', x: 1150, y: 300, w: 110, h: 240,
    label: () => 'To the workshop', visible: always,
  },
  // ---- Workshop, present ----
  {
    id: 'astroClock', scene: 'workshop', era: 'present', x: 280, y: 110, w: 200, h: 270,
    label: () => 'Astronomical clock', visible: always,
  },
  {
    id: 'wallClock', scene: 'workshop', era: 'present', x: 700, y: 110, w: 90, h: 90,
    label: () => 'Wall clock — stopped at 4', visible: always,
  },
  {
    id: 'mantelClock', scene: 'workshop', era: 'present', x: 760, y: 230, w: 90, h: 70,
    label: () => 'Mantel clock — stopped at 1', visible: always,
  },
  {
    id: 'towerClock', scene: 'workshop', era: 'present', x: 1060, y: 110, w: 90, h: 130,
    label: () => 'Tower clock — stopped at 7', visible: always,
  },
  {
    id: 'bench', scene: 'workshop', era: 'present', x: 300, y: 400, w: 400, h: 140,
    label: () => 'Workbench', visible: always,
  },
  {
    id: 'safe', scene: 'workshop', era: 'present', x: 1140, y: 340, w: 110, h: 200,
    label: (s) => (s.flags.safeOpen ? 'Open safe' : 'Locked safe'),
    visible: always,
  },
  {
    id: 'secretDoor', scene: 'workshop', era: 'present', x: 900, y: 200, w: 140, h: 220,
    label: () => 'Secret clock room — open!',
    visible: (s) => s.flags.astroSolved,
  },
  {
    id: 'eleanor', scene: 'workshop', era: 'present', x: 120, y: 340, w: 110, h: 220,
    label: () => 'Eleanor', visible: always,
  },
  {
    id: 'doorShop', scene: 'workshop', era: 'present', x: 60, y: 300, w: 100, h: 240,
    label: () => 'Back to the shop', visible: always,
  },
  // ---- Workshop, past ----
  {
    id: 'astroClock', scene: 'workshop', era: 'past', x: 280, y: 110, w: 200, h: 270,
    label: () => 'Astronomical clock — unfinished', visible: always,
  },
  {
    id: 'wallClock', scene: 'workshop', era: 'past', x: 700, y: 110, w: 90, h: 90,
    label: () => 'Wall clock — ticking', visible: always,
  },
  {
    id: 'mantelClock', scene: 'workshop', era: 'past', x: 760, y: 230, w: 90, h: 70,
    label: () => 'Mantel clock — ticking', visible: always,
  },
  {
    id: 'towerClock', scene: 'workshop', era: 'past', x: 1060, y: 110, w: 90, h: 130,
    label: () => 'Tower clock — ticking', visible: always,
  },
  {
    id: 'notes', scene: 'workshop', era: 'past', x: 480, y: 356, w: 110, h: 52,
    label: () => 'Research notes', visible: always,
  },
  {
    id: 'bench', scene: 'workshop', era: 'past', x: 300, y: 400, w: 400, h: 140,
    label: () => 'Workbench', visible: always,
  },
  {
    id: 'safe', scene: 'workshop', era: 'past', x: 1140, y: 340, w: 110, h: 200,
    label: () => 'Safe', visible: always,
  },
  {
    id: 'arthur', scene: 'workshop', era: 'past', x: 560, y: 330, w: 140, h: 210,
    label: () => 'Grandfather Arthur', visible: always,
  },
  {
    id: 'eleanor', scene: 'workshop', era: 'past', x: 120, y: 340, w: 110, h: 220,
    label: () => 'Eleanor', visible: always,
  },
  {
    id: 'doorShop', scene: 'workshop', era: 'past', x: 60, y: 300, w: 100, h: 240,
    label: () => 'Back to the shop', visible: always,
  },
  // ---- Secret clock room (both eras; the room sits outside time) ----
  {
    id: 'mechanism', scene: 'secret', era: 'present', x: 480, y: 120, w: 320, h: 400,
    label: (s) => (s.flags.arthurFreed ? 'The great mechanism — turning true' : 'The great mechanism'),
    visible: always,
  },
  {
    id: 'arthurRift', scene: 'secret', era: 'present', x: 830, y: 140, w: 230, h: 340,
    label: (s) => (s.flags.arthurFreed ? 'Grandfather Arthur — free' : 'Arthur, caught in the rift'),
    visible: always,
  },
  {
    id: 'eleanor', scene: 'secret', era: 'present', x: 120, y: 340, w: 110, h: 220,
    label: () => 'Eleanor', visible: always,
  },
  {
    id: 'doorWorkshop', scene: 'secret', era: 'present', x: 40, y: 300, w: 100, h: 240,
    label: () => 'Back to the workshop', visible: always,
  },
  {
    id: 'mechanism', scene: 'secret', era: 'past', x: 480, y: 120, w: 320, h: 400,
    label: (s) => (s.flags.arthurFreed ? 'The great mechanism — turning true' : 'The great mechanism'),
    visible: always,
  },
  {
    id: 'arthurRift', scene: 'secret', era: 'past', x: 830, y: 140, w: 230, h: 340,
    label: (s) => (s.flags.arthurFreed ? 'Grandfather Arthur — free' : 'Arthur, caught in the rift'),
    visible: always,
  },
  {
    id: 'eleanor', scene: 'secret', era: 'past', x: 120, y: 340, w: 110, h: 220,
    label: () => 'Eleanor', visible: always,
  },
  {
    id: 'doorWorkshop', scene: 'secret', era: 'past', x: 40, y: 300, w: 100, h: 240,
    label: () => 'Back to the workshop', visible: always,
  },
];

/** The hotspots visible right now, in draw order (later ones paint their glow on top). */
export function hotspotsFor(state) {
  return HOTSPOTS.filter((h) => h.scene === state.scene && h.era === state.era && h.visible(state));
}

/** The hotspot at a logical point, topmost first, or null. */
export function hotspotAt(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
