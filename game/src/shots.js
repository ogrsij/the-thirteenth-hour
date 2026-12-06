// The screenshot scenes behind ?shot=present|past|astro|secret. Each one sets a real game
// state — the same state a player reaches by playing — then the renderer paints it twice and
// main.js sets window.__shotReady. Nothing here invents a scene the game cannot reach.
import { hotspotsFor } from './scenes.js';

function hoverOn(state, id) {
  const h = hotspotsFor(state).find((hs) => hs.id === id);
  state.stagedHover = h || null;
}

function setDialogue(state, speaker, text) {
  state.dialogue = [];
  state.currentLine = { speaker, text };
  state.choices = null;
}

/**
 * Stage the named shot on `state` (a fresh state) and return nothing; the renderer reads the
 * staged state directly. Any other name stages the present shot.
 */
export function stageShot(name, state) {
  state.screen = 'play';
  state.stagedHover = null;
  if (name === 'past') {
    state.scene = 'shop';
    state.era = 'past';
    state.flags.watchRepaired = true;
    state.inventory = ['watch'];
    state.selected = null;
    setDialogue(state, 'arthur', 'Eleanor? But… you are older. Ah. The watch works, then. You have come from tomorrow.');
    hoverOn(state, 'arthur');
    return;
  }
  if (name === 'astro') {
    state.scene = 'astro';
    state.era = 'present';
    state.flags.watchRepaired = true;
    state.flags.tickAwake = true;
    state.flags.safeOpen = true;
    state.flags.starTaken = true;
    state.flags.chartTaken = true;
    state.flags.thirteenthMade = true;
    state.flags.astroGearIn = true;
    state.astro.gearIn = true;
    state.astro.sun = 12;
    state.astro.moon = 12;
    state.astro.star = 10;
    state.inventory = ['chart'];
    state.selected = null;
    setDialogue(state, 'eleanor', 'Sun, moon and star — all three on the thirteenth mark. One ring left to turn.');
    return;
  }
  if (name === 'secret') {
    state.scene = 'secret';
    state.era = 'present';
    state.flags.watchRepaired = true;
    state.flags.tickAwake = true;
    state.flags.safeOpen = true;
    state.flags.starTaken = true;
    state.flags.chartTaken = true;
    state.flags.thirteenthMade = true;
    state.flags.astroGearIn = true;
    state.flags.astroSolved = true;
    state.flags.arthurFreed = true;
    state.astro.gearIn = true;
    state.astro.solved = true;
    state.astro.sun = 12;
    state.astro.moon = 12;
    state.astro.star = 12;
    state.inventory = ['watch'];
    state.selected = null;
    state.currentLine = {
      speaker: 'arthur',
      text: 'I am free, thanks to you. Now — the thirteenth hour. Restore the clock, and time heals, but the hour is lost. Preserve it, and we keep what was lost… as memory.',
    };
    state.dialogue = [];
    state.choices = [
      { id: 'endingRestore', label: 'RESTORE THE CLOCK' },
      { id: 'endingPreserve', label: 'PRESERVE THE THIRTEENTH HOUR' },
    ];
    return;
  }
  // present (the cover shot)
  state.scene = 'shop';
  state.era = 'present';
  state.flags.gearTaken = true;
  state.flags.springTaken = true;
  state.inventory = ['gear', 'mainspring'];
  state.selected = 'gear';
  setDialogue(state, 'eleanor', 'The shop is asleep — every clock stopped at 11:59. But the desk drawer held a gear, and the toolbox a spring. Now, the watch.');
  hoverOn(state, 'grandClock');
}
