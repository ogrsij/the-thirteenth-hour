// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Design doc section 9 palette. */
export const PALETTE = {
  midnight: '#152338',
  deepTeal: '#29495B',
  brass: '#C49A59',
  warmLight: '#EACB92',
  mahogany: '#71473A',
  parchment: '#EEE2CC',
  // Derived shades, kept in the same family.
  ink: '#1A1410',
  darkWood: '#3A241A',
  wood: '#5A3A28',
  woodLight: '#7A5238',
  brassDark: '#8F6F3A',
  brassLight: '#E3C184',
  moonBlue: '#8FB4D8',
  tealGlow: '#5FD6C8',
  cream: '#F5ECD7',
  rust: '#A65A3C',
};

/** Layout of the chrome that sits over the painted scene. */
export const UI = {
  topBar: { height: 44 },
  sceneTop: 44,
  sceneBottom: 596,
  dialogue: { x: 20, y: 470, width: 880, height: 118 },
  inventory: { x: 20, y: 606, width: 900, height: 96, slot: 76, gap: 10 },
  timeShift: { cx: 1170, cy: 640, r: 48 },
  hint: { x: 1060, y: 6, w: 96, h: 32 },
  mute: { x: 1166, y: 6, w: 96, h: 32 },
  portrait: { x: 36, y: 482, size: 94 },
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Default seed when the page is opened without ?seed= : the game is fully deterministic. */
export const DEFAULT_SEED = 7;

/** How long the time-shift transition lasts, in seconds. */
export const SHIFT_SECONDS = 1.15;

/** The safe's code, derived in-game from the three stopped workshop clocks. */
export const SAFE_CODE = '417';

/** Astro rings: 13 positions (0..12); the chart says all three markers belong on the 13th mark. */
export const ASTRO_POSITIONS = 13;
export const ASTRO_TARGET = 12;
export const ASTRO_START = { sun: 4, moon: 9, star: 1 };
