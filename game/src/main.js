// Boot and the one loop: pointer input is read every frame, the controller advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between three screens:
// title, play and ending, with four scenes inside play.
//
// ?seed=N fixes the animation seed. ?shot=present|past|astro|secret (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.
import { DEFAULT_SEED, STEP } from './config.js';
import { createState } from './state.js';
import { createAudio } from './audio.js';
import { createController } from './controller.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : DEFAULT_SEED;
// The seed is accepted for compatibility with ?shot=…&seed=…; the game world is
// deterministic by construction (fixed dust, fixed animation seeds), so it changes nothing.

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const audio = createAudio();
const controller = createController(state, audio);
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function dispatch(hit) {
  audio.unlock();
  if (!hit) return;
  switch (hit.type) {
    case 'title':
      controller.startGame();
      announce('Playing. The clock shop, present day, 11:59 PM.');
      break;
    case 'playAgain':
      controller.restart();
      announce('The Thirteenth Hour. Click to begin.');
      break;
    case 'dialogue':
      controller.advanceDialogue();
      break;
    case 'choice':
      controller.choose(state.choices[hit.index].id);
      break;
    case 'hint':
      controller.hintClicked();
      break;
    case 'mute':
      state.muted = audio.toggleMute();
      break;
    case 'shift':
      controller.timeShift();
      break;
    case 'inventory':
      controller.inventoryClicked(hit.index);
      break;
    case 'hotspot':
      controller.hotspotClicked(hit.id);
      break;
    case 'keypad':
      controller.keypadDigit(hit.digit);
      break;
    case 'keypadClear':
      controller.keypadClear();
      break;
    case 'keypadEnter':
      controller.keypadEnter();
      break;
    case 'keypadClose':
      controller.keypadClose();
      break;
    case 'astroRing':
      controller.astroRing(hit.ring);
      break;
    case 'astroGear':
      controller.astroGear();
      break;
    case 'astroBack':
      controller.astroBack();
      break;
    case 'none':
      if (state.selected) state.selected = null;
      break;
    default:
      break;
  }
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  canvas.addEventListener('pointermove', (event) => {
    const p = renderer.logicalPoint(event.clientX, event.clientY);
    renderer.setHover(state, p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = renderer.logicalPoint(event.clientX, event.clientY);
    dispatch(renderer.hitTest(state, p.x, p.y));
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      if (state.screen === 'title') {
        controller.startGame();
        announce('Playing. The clock shop, present day, 11:59 PM.');
      } else if (state.screen === 'ending') {
        controller.restart();
        announce('The Thirteenth Hour. Click to begin.');
      } else if (!state.choices) {
        controller.advanceDialogue();
      }
    } else if (event.code === 'KeyH') {
      controller.hintClicked();
    } else if (event.code === 'KeyM') {
      state.muted = audio.toggleMute();
    } else if (event.code === 'Escape') {
      if (state.keypad) controller.keypadClose();
      else if (state.selected) state.selected = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    // Nothing keeps running while hidden: the loop drops the stall instead of replaying it.
    last = performance.now();
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      controller.update(STEP);
      accumulator -= STEP;
    }
    renderer.draw(state);
  }

  announce('The Thirteenth Hour. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
