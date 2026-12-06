// Pure puzzle resolution: combinations, correct uses, the safe code and the astro rings.
// No DOM here, so a node test can walk the whole chain. Wrong-use lines live in dialogue.js.
import { ASTRO_POSITIONS, ASTRO_TARGET, SAFE_CODE } from './config.js';
import { addItem, hasItem, removeItem } from './state.js';
import { WRONG_USE } from './dialogue.js';

/** Item pairs that combine, keyed by the sorted pair. */
export const COMBOS = {
  'gear+mainspring': {
    made: 'assembly',
    flag: null,
    lines: [
      { speaker: 'eleanor', text: 'The gear seats into the spring with a soft click. A clockwork assembly — it needs a watch to live in.' },
    ],
    sound: 'pickup',
  },
  'starWheel+unfinishedGear': {
    made: 'thirteenthGear',
    flag: 'thirteenthMade',
    lines: [
      { speaker: 'eleanor', text: 'The star wheel fits the unfinished gear like it was always meant to be there. Thirteen teeth. The thirteenth gear.' },
      { speaker: 'tick', text: 'It hums. I do not like how it hums. I like it a little.' },
    ],
    sound: 'chime',
  },
};

function comboKey(a, b) {
  return [a, b].sort().join('+');
}

/** Try to combine two inventory items. Returns null when they do not combine. */
export function tryCombine(state, a, b) {
  const combo = COMBOS[comboKey(a, b)];
  if (!combo) return null;
  removeItem(state, a);
  removeItem(state, b);
  addItem(state, combo.made);
  if (combo.flag) state.flags[combo.flag] = true;
  return { lines: combo.lines, sound: combo.sound };
}

/** The correct uses: item id + hotspot id -> what happens. Anything else is a wrong use. */
const CORRECT_USES = {
  'assembly:pocketWatch': (state) => {
    removeItem(state, 'assembly');
    state.flags.watchRepaired = true;
    addItem(state, 'watch');
    return {
      lines: [
        { speaker: 'eleanor', text: 'The assembly slides home. The hands shiver… and begin to move.' },
        { speaker: 'eleanor', text: 'It ticks. And the thirteenth mark glows — as if the watch is showing me a door I can\u2019t see yet.' },
        { speaker: 'eleanor', text: 'TIME SHIFT is ready. The pocket watch at the bottom of the screen will take me to yesterday.' },
      ],
      sound: 'chime',
    };
  },
  'cabinetKey:cabinet': (state) => {
    removeItem(state, 'cabinetKey');
    state.flags.cabinetOpen = true;
    return {
      lines: [{ speaker: 'eleanor', text: 'The key turns — a hundred years of waiting, and the cabinet opens like it was only yesterday.' }],
      sound: 'key',
    };
  },
  'heartCog:tick': (state) => {
    removeItem(state, 'heartCog');
    state.flags.tickAwake = true;
    return {
      lines: [
        { speaker: 'eleanor', text: 'The heart-cog clicks into Tick\u2019s chest. His eyes flare teal — and he stretches like a cat waking from a century-long nap.' },
        { speaker: 'tick', text: 'Mrrp. Oh. Oh, hello. I remember everything. Unfortunately, not in the correct order.' },
        { speaker: 'tick', text: 'Your grandfather was building something in the workshop. Something with thirteen of everything. Ask him. He is much better at remembering than I am.' },
      ],
      sound: 'meow',
    };
  },
  'watch:mechanism': (state) => {
    state.flags.arthurFreed = true;
    return {
      lines: [
        { speaker: 'eleanor', text: 'I press the pocket watch to the mechanism. Its thirteenth mark flares — and the gears answer, turning backwards, forwards, then true.' },
        { speaker: 'arthur', text: 'Eleanor… the rift is loosening. I can feel the morning again. One last thing, my dear. The thirteenth hour must be decided.' },
        { speaker: 'arthur', text: 'Restore the clock, and time heals — but the thirteenth hour is lost. Preserve it, and we keep what was lost… as memory. Choose, and choose kindly.' },
      ],
      sound: 'success',
    };
  },
};

/** Resolve using an inventory item on a hotspot. Returns null when it is not a correct use. */
export function resolveUse(state, itemId, hotspotId) {
  const use = CORRECT_USES[`${itemId}:${hotspotId}`];
  if (!use) return null;
  return use(state);
}

/** Lines for a wrong use: a specific one when written, else a deterministic fallback. */
export function wrongUseLines(state, itemId, hotspotId) {
  const specific = WRONG_USE[`${itemId}:${hotspotId}`];
  if (specific) return specific;
  const fallback = WRONG_USE.default;
  return [fallback[state.inventory.length % fallback.length]];
}

/** The safe's keypad: true only for the code the clocks spell out. */
export function checkSafeCode(digits) {
  return digits === SAFE_CODE;
}

/**
 * Turn one astro ring one step. Returns { solved, lines, sound }.
 * The rings only turn once the thirteenth gear is in place.
 */
export function astroRotate(state, ring) {
  if (state.astro.solved) return { solved: true, lines: [], sound: null };
  if (!state.astro.gearIn) {
    return {
      solved: false,
      lines: [{ speaker: 'eleanor', text: 'The rings are locked. The clock needs its thirteenth gear before anything will turn.' }],
      sound: 'error',
    };
  }
  state.astro[ring] = (state.astro[ring] + 1) % ASTRO_POSITIONS;
  const solved =
    state.astro.sun === ASTRO_TARGET && state.astro.moon === ASTRO_TARGET && state.astro.star === ASTRO_TARGET;
  if (solved) {
    state.astro.solved = true;
    state.flags.astroSolved = true;
    return {
      solved: true,
      lines: [
        { speaker: 'eleanor', text: 'Sun, moon and star — all three on the thirteenth mark. The gears mesh, the hands swing round… and somewhere behind the wall, a door opens.' },
        { speaker: 'tick', text: 'Did you hear that? That was a door. Doors are my favourite sound. Second favourite. After dinner.' },
      ],
      sound: 'success',
    };
  }
  return { solved: false, lines: [], sound: 'tick' };
}

/** Insert the thirteenth gear into the astronomical clock. */
export function astroInsertGear(state) {
  if (state.astro.gearIn) return { lines: [], sound: null };
  if (!hasItem(state, 'thirteenthGear')) {
    return {
      lines: [{ speaker: 'eleanor', text: 'There is an empty socket at the heart of the clock — shaped for a gear with thirteen teeth.' }],
      sound: 'error',
    };
  }
  removeItem(state, 'thirteenthGear');
  state.astro.gearIn = true;
  state.flags.astroGearIn = true;
  return {
    lines: [{ speaker: 'eleanor', text: 'The thirteenth gear seats into the socket with a deep, satisfied click. The rings are free to turn.' }],
    sound: 'chime',
  };
}
