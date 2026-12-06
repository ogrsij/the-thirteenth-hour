// The game's state, kept free of any DOM or drawing so the puzzle chain can be walked
// through in a plain node test. Flags are split into shared state (both eras see the same
// truth) and per-era truth (what the past and the present each show), so a past action can
// change the present while a present action can never change the past, and no item can be
// picked up twice.
import { ASTRO_START } from './config.js';

/** All puzzle flags, in the order the puzzles are solved. */
export function freshFlags() {
  return {
    // P1 — the broken pocket watch
    gearTaken: false,
    springTaken: false,
    watchRepaired: false,
    // P2 — the missing key
    arthurHidKey: false,
    keyTaken: false,
    cabinetOpen: false,
    heartTaken: false,
    // P3 — the clockwork cat
    tickAwake: false,
    // P4 — the safe code
    notesRead: false,
    safeOpen: false,
    starTaken: false,
    chartTaken: false,
    // P5 — the thirteenth gear
    gearGiven: false,
    thirteenthMade: false,
    // P6 — the astronomical clock
    astroGearIn: false,
    astroSolved: false,
    // P7 — the last hour
    arthurFreed: false,
    // P8 — the last choice
    ending: null, // 'restore' | 'preserve'
  };
}

export function createState() {
  return {
    screen: 'title', // title | play | ending
    scene: 'shop', // shop | workshop | secret | astro
    era: 'present', // present | past
    time: 0, // animation clock, seconds
    flags: freshFlags(),
    inventory: [],
    selected: null, // an item id, or null
    dialogue: [], // queued lines { speaker, text }
    currentLine: null, // the line on screen, or null
    endingLines: null, // the ending text, shown on the ending screen
    choices: null, // [{ label, run }] shown with the current line, or null
    hintStage: 0, // 0 = none shown, 1..3
    hintText: '',
    keypad: null, // { digits } while the safe keypad is open
    astro: { ...ASTRO_START, gearIn: false, solved: false },
    transition: null, // { t, to } while a time shift is animating
    toast: '', // one short line shown under the objective
    toastUntil: 0,
  };
}

/** The puzzle stage: 0..8, the next unsolved puzzle. Drives the objective line and hints. */
export function stageOf(flags) {
  if (flags.ending) return 8;
  if (flags.arthurFreed) return 7;
  if (flags.astroSolved) return 6;
  if (flags.thirteenthMade) return 5;
  if (flags.safeOpen) return 4;
  if (flags.tickAwake) return 3;
  if (flags.cabinetOpen) return 2;
  if (flags.watchRepaired) return 1;
  return 0;
}

export const OBJECTIVES = [
  'Repair the broken pocket watch on the desk.',
  'The cabinet is locked. Find its key — yesterday may help.',
  'Wake Tick, the clockwork cat, with the part from the cabinet.',
  'Open the workshop safe. The code hides in the clocks.',
  'Make the thirteenth gear for the astronomical clock.',
  'Align sun, moon and star on the thirteenth mark.',
  'Free Grandfather from the rift in the secret room.',
  'Choose what becomes of the thirteenth hour.',
  'The thirteenth hour is yours.',
];

export function objectiveOf(flags) {
  return OBJECTIVES[stageOf(flags)];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  return state;
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
  return state;
}

/** TIME SHIFT is available once the watch is repaired, and only in the shop and workshop. */
export function canShift(state) {
  return state.flags.watchRepaired && (state.scene === 'shop' || state.scene === 'workshop') && !state.transition;
}
