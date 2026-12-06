// The game controller: what happens when the player clicks something. DOM-free — main.js
// turns pointer positions into these calls, and a node test can drive the whole puzzle chain.
import { HINTS, INTRO, ENDINGS, SPEAKERS } from './dialogue.js';
import { addItem, createState, hasItem, objectiveOf, stageOf } from './state.js';
import { astroInsertGear, astroRotate, checkSafeCode, resolveUse, tryCombine, wrongUseLines } from './puzzles.js';
import { hotspotAt } from './scenes.js';

function line(speaker, text) {
  return { speaker, text };
}

export function createController(initialState, audio) {
  let state = initialState;

  function sound(name) {
    if (audio && name && typeof audio[name] === 'function') audio[name]();
  }

  /** Queue lines; the first becomes the line on screen if nothing is showing. */
  function say(lines) {
    if (!lines || lines.length === 0) return;
    state.dialogue.push(...lines);
    if (!state.currentLine) state.currentLine = state.dialogue.shift();
  }

  function advanceDialogue() {
    if (state.choices) return;
    if (state.dialogue.length > 0) state.currentLine = state.dialogue.shift();
    else state.currentLine = null;
  }

  function toast(text) {
    state.toast = text;
    state.toastUntil = state.time + 3;
  }

  // ---- Conversation trees ----

  function arthurShopMenu() {
    const choices = [];
    if (!state.flags.arthurHidKey && !state.flags.cabinetOpen) {
      choices.push({ id: 'arthurHideKey', label: 'Ask him to hide the cabinet key' });
    }
    choices.push({ id: 'arthurThirteenth', label: 'Ask about the thirteenth hour' });
    choices.push({ id: 'arthurTick', label: 'Ask about Tick' });
    choices.push({ id: 'arthurBye', label: 'Say goodbye for now' });
    state.choices = choices;
  }

  function arthurWorkshopMenu() {
    const choices = [];
    if (state.flags.tickAwake && !state.flags.gearGiven) {
      choices.push({ id: 'arthurGear', label: 'Ask about the unfinished gear' });
    }
    choices.push({ id: 'arthurClock', label: 'Ask about the astronomical clock' });
    choices.push({ id: 'arthurSafe', label: 'Ask about the safe' });
    choices.push({ id: 'arthurBye', label: 'Say goodbye for now' });
    state.choices = choices;
  }

  function talkArthurShop() {
    say([
      line('arthur', 'Eleanor? But… you are older. Ah. The watch works, then. You have come from tomorrow.'),
      line('arthur', 'Listen carefully — I have little time before the hour turns. What do you need?'),
    ]);
    arthurShopMenu();
  }

  function talkArthurWorkshop() {
    say([
      line('arthur', 'Ah, Eleanor. You are here early — or late, depending on which day you mean.'),
      line('arthur', 'The astronomical clock is my life\u2019s work. Ask me anything.'),
    ]);
    arthurWorkshopMenu();
  }

  function talkTick() {
    const stage = stageOf(state.flags);
    if (stage <= 3) {
      say([
        line('tick', 'I remember everything. Unfortunately, not in the correct order.'),
        line('tick', 'Grandfather was building something with thirteen of everything. Ask him — he is much better at remembering than I am.'),
      ]);
    } else if (stage === 4) {
      say([
        line('tick', 'The safe? I watched him lock it. Three numbers, he said, from the clocks that stopped.'),
        line('tick', 'I was asleep for the stopping part. Rude of them, really.'),
      ]);
    } else if (stage === 5) {
      say([
        line('tick', 'The thirteenth gear goes in the astronomical clock. Sun, moon and star, all on the thirteenth mark. The chart says so.'),
      ]);
    } else {
      say([
        line('tick', 'Go on, then. The thirteenth hour is waiting, and I am very good at waiting. It is my second-best skill.'),
      ]);
    }
  }

  // ---- Choices ----

  function choose(id) {
    state.choices = null;
    if (id === 'arthurHideKey') {
      state.flags.arthurHidKey = true;
      say([
        line('arthur', 'Hide the key? …Ah, I see. Then it must wait for you in your own time.'),
        line('arthur', 'There — in the grand clock\u2019s hidden drawer. It will keep for a hundred years, if it must.'),
        line('eleanor', 'Thank you, Grandfather. I\u2019ll find it. In my time, I mean.'),
      ]);
      sound('key');
      return;
    }
    if (id === 'arthurThirteenth') {
      say([
        line('arthur', 'The thirteenth hour… I built it to hold what time takes away. A lost minute, a last word, a goodbye said too late.'),
        line('arthur', 'But the hour grew hungry, Eleanor. It took me instead. Be careful what you open.'),
      ]);
      arthurShopMenu();
      return;
    }
    if (id === 'arthurTick') {
      say([
        line('arthur', 'Tick? My finest clockwork. His heart is a cog shaped like — well. Like a heart. If he ever stops, you will know where to look.'),
        line('tick', 'I am right here, you know.'),
      ]);
      arthurShopMenu();
      return;
    }
    if (id === 'arthurGear') {
      state.flags.gearGiven = true;
      addItem(state, 'unfinishedGear');
      say([
        line('arthur', 'The unfinished gear? Take it. One tooth short of thirteen — I never did find what it needed.'),
        line('arthur', 'Something star-shaped, I think. The safe holds my star wheel. You will know it when you see it.'),
      ]);
      sound('pickup');
      return;
    }
    if (id === 'arthurClock') {
      say([
        line('arthur', 'The astronomical clock will only turn for a gear with thirteen teeth. And its rings must all stand on the thirteenth mark — the chart in the safe shows the way.'),
      ]);
      arthurWorkshopMenu();
      return;
    }
    if (id === 'arthurSafe') {
      say([
        line('arthur', 'The safe? Its code is a time that has not happened yet. My notes explain it — they are on the desk, there.'),
      ]);
      arthurWorkshopMenu();
      return;
    }
    if (id === 'arthurBye') {
      say([line('eleanor', 'I\u2019ll be back, Grandfather. In this time, or the next.')]);
      return;
    }
    if (id === 'endingRestore' || id === 'endingPreserve') {
      const ending = id === 'endingRestore' ? 'restore' : 'preserve';
      state.flags.ending = ending;
      state.screen = 'ending';
      state.endingLines = ENDINGS[ending];
      state.currentLine = null;
      state.dialogue = [];
      sound('chime');
    }
  }

  // ---- Hotspots ----

  function hotspotClicked(id) {
    const f = state.flags;
    const era = state.era;
    const scene = state.scene;

    // Using a selected item on a hotspot comes first, for every hotspot.
    if (state.selected) {
      const itemId = state.selected;
      state.selected = null;
      const result = resolveUse(state, itemId, id);
      if (result) {
        say(result.lines);
        sound(result.sound);
      } else {
        say(wrongUseLines(state, itemId, id));
        sound('error');
      }
      return;
    }

    if (id === 'eleanor') {
      say([
        line('eleanor', 'Me. Eleanor, clock repairer, granddaughter, and — as of today — a traveller in time.'),
      ]);
      return;
    }

    if (scene === 'shop' && era === 'present') {
      if (id === 'window') {
        say([line('eleanor', 'Moonlight through the window, cold and blue. The street outside is asleep. The shop is asleep too — every clock stopped at 11:59.')]);
      } else if (id === 'shelfClocks') {
        say([line('eleanor', 'Shelves of clocks, all stopped at 11:59. Dust on every face. The night Grandfather vanished, time stopped here — and never started again.')]);
      } else if (id === 'grandClock') {
        if (f.arthurHidKey && !f.keyTaken) {
          f.keyTaken = true;
          addItem(state, 'cabinetKey');
          say([
            line('eleanor', 'The hidden drawer — and there it is. The cabinet key, waiting a hundred years for me.'),
            line('eleanor', 'It worked. What he hid yesterday, I hold today.'),
          ]);
          sound('key');
        } else if (f.arthurHidKey) {
          say([line('eleanor', 'The grand clock. Its hidden drawer is empty now — I already took the key.')]);
        } else {
          say([line('eleanor', 'The grand clock. Its pendulum hangs still, its hands at 11:59. If Grandfather hid anything, it would be somewhere like this — in the past.')]);
        }
      } else if (id === 'cabinet') {
        if (!f.cabinetOpen) {
          say([line('eleanor', 'Locked. The key is nowhere in this room — and nowhere in this time.')]);
        } else if (!f.heartTaken) {
          f.heartTaken = true;
          addItem(state, 'heartCog');
          say([line('eleanor', 'Inside the cabinet: a brass heart-cog, warm to the touch. Tick\u2019s missing heart.')]);
          sound('pickup');
        } else {
          say([line('eleanor', 'The cabinet stands open and empty now, except for dust and the smell of old brass.')]);
        }
      } else if (id === 'desk') {
        if (!f.gearTaken) {
          f.gearTaken = true;
          addItem(state, 'gear');
          say([line('eleanor', 'In the desk drawer: a small brass gear. Grandfather kept spares for everything.')]);
          sound('drawer');
        } else {
          say([line('eleanor', 'Grandfather\u2019s desk. Drawers of tiny tools, oil, and spare gears — the smell of his workshop, even now.')]);
        }
      } else if (id === 'pocketWatch') {
        say([
          line('eleanor', 'The broken pocket watch. Its mainspring is gone, its gear is cracked — and it has a thirteenth mark no watch should have.'),
          line('eleanor', 'If I can repair it, perhaps it will show me what Grandfather saw.'),
        ]);
      } else if (id === 'toolbox') {
        if (!f.springTaken) {
          f.springTaken = true;
          addItem(state, 'mainspring');
          say([line('eleanor', 'In the toolbox: a coiled mainspring, still strong. One half of a repair.')]);
          sound('drawer');
        } else {
          say([line('eleanor', 'The toolbox is empty now — screwdrivers, oil, and nothing else I need.')]);
        }
      } else if (id === 'tick') {
        if (!f.tickAwake) {
          say([
            line('eleanor', 'Tick. Grandfather\u2019s clockwork cat — stopped, like everything else. His chest is open: something small and heart-shaped is missing.'),
            line('tick', '…'),
          ]);
        } else {
          talkTick();
        }
      } else if (id === 'doorWorkshop') {
        state.scene = 'workshop';
        sound('click');
      }
      return;
    }

    if (scene === 'shop' && era === 'past') {
      if (id === 'window') {
        say([line('eleanor', 'Morning sun through the window, warm and amber. The street is waking. In this time, the shop is alive.')]);
      } else if (id === 'shelfClocks') {
        say([line('eleanor', 'The shelves hum with ticking clocks. Every one of them alive — it feels like standing inside a heartbeat.')]);
      } else if (id === 'grandClock') {
        say([line('eleanor', 'The grand clock, swinging its pendulum, striking the half hour. 7:30 in the morning — a whole day ahead of the night I came from.')]);
      } else if (id === 'cabinet') {
        say([line('eleanor', 'The cabinet stands unlocked in this time. Whatever it holds, it is not the key — the key is on Grandfather\u2019s desk.')]);
      } else if (id === 'deskKey') {
        if (!f.arthurHidKey) {
          say([
            line('eleanor', 'The cabinet key, lying on Grandfather\u2019s desk. If I take it now, it will be gone when I need it — in my own time.'),
            line('eleanor', 'Better to ask Grandfather to hide it somewhere it will wait for me.'),
          ]);
        } else {
          say([line('eleanor', 'Grandfather\u2019s desk. The key is gone — hidden in the grand clock, waiting a hundred years for me.')]);
        }
      } else if (id === 'tick') {
        say([
          line('tick', 'Mrrp. You smell of tomorrow. And of dust. Mostly dust.'),
          line('eleanor', 'He remembers me — in this time, he is young, and his heart still ticks.'),
        ]);
      } else if (id === 'arthur') {
        talkArthurShop();
      } else if (id === 'doorWorkshop') {
        state.scene = 'workshop';
        sound('click');
      }
      return;
    }

    if (scene === 'workshop' && era === 'present') {
      if (id === 'astroClock') {
        state.scene = 'astro';
        sound('click');
      } else if (id === 'wallClock') {
        say([line('eleanor', 'The wall clock. Stopped at four.')]);
      } else if (id === 'mantelClock') {
        say([line('eleanor', 'The mantel clock. Stopped at one.')]);
      } else if (id === 'towerClock') {
        say([line('eleanor', 'The tower clock. Stopped at seven. Four, one, seven…')]);
      } else if (id === 'bench') {
        say([
          f.notesRead
            ? line('eleanor', 'The workbench. The research notes were here — in the past. I read them yesterday.')
            : line('eleanor', 'The workbench: scattered papers, loose gears, a half-finished clock. The important notes aren\u2019t here — not in this time.'),
        ]);
      } else if (id === 'safe') {
        if (!f.safeOpen) {
          state.keypad = { digits: '' };
          say([line('eleanor', 'The safe. Three numbers. Grandfather\u2019s code, from a time that hasn\u2019t happened yet.')]);
          sound('drawer');
        } else if (!f.starTaken) {
          f.starTaken = true;
          f.chartTaken = true;
          addItem(state, 'starWheel');
          addItem(state, 'chart');
          say([
            line('eleanor', 'Inside the safe: a star wheel, cut with a star — and Grandfather\u2019s astronomer\u2019s chart.'),
            line('eleanor', 'The chart reads: \u201CWhen sun, moon and star stand together on the thirteenth mark, the door will open.\u201D'),
          ]);
          sound('pickup');
        } else {
          say([line('eleanor', 'The safe stands open and empty.')]);
        }
      } else if (id === 'secretDoor') {
        state.scene = 'secret';
        sound('drawer');
      } else if (id === 'doorShop') {
        state.scene = 'shop';
        sound('click');
      }
      return;
    }

    if (scene === 'workshop' && era === 'past') {
      if (id === 'astroClock') {
        say([line('eleanor', 'The astronomical clock, half-built. Grandfather\u2019s great work — it will only turn for a gear with thirteen teeth.')]);
      } else if (id === 'wallClock' || id === 'mantelClock' || id === 'towerClock') {
        say([line('eleanor', 'The clocks tick merrily here, in the past. 7:30 in the morning — none of them has stopped yet.')]);
      } else if (id === 'notes') {
        f.notesRead = true;
        say([
          line('eleanor', 'Grandfather\u2019s research notes. In his careful hand:'),
          line('arthur', '\u201CThe code is the hour the three clocks stopped at, in order: wall, mantel, tower.\u201D'),
          line('eleanor', 'The clocks stopped — in my time. Wall, mantel, tower. I must read them there.'),
        ]);
        sound('click');
      } else if (id === 'bench') {
        say([line('eleanor', 'The workbench, tidy and well-used. Tools in their places, oil, brass shavings — a craftsman at work.')]);
      } else if (id === 'safe') {
        say([line('arthur', 'The safe? Its code is a time that has not happened yet. My notes explain it — they are on the desk, there.')]);
      } else if (id === 'arthur') {
        talkArthurWorkshop();
      } else if (id === 'doorShop') {
        state.scene = 'shop';
        sound('click');
      }
      return;
    }

    if (scene === 'secret') {
      if (id === 'mechanism') {
        if (!f.arthurFreed) {
          say([
            line('eleanor', 'The great mechanism — gears the size of cartwheels, turning the wrong way, grinding against time itself.'),
            hasItem(state, 'watch')
              ? line('eleanor', 'My pocket watch hums against it. The thirteenth mark glows. This is what the watch was repaired for.')
              : line('eleanor', 'Something is missing from its heart. Something that ticks.'),
          ]);
        } else {
          say([line('eleanor', 'The mechanism turns true now, smooth and steady. Grandfather is free — and the thirteenth hour waits for my choice.')]);
          presentEndingChoices();
        }
      } else if (id === 'arthurRift') {
        if (!f.arthurFreed) {
          say([
            line('arthur', 'Eleanor… you came. I have been here so long the minutes have learned my name.'),
            line('arthur', 'The mechanism holds me. Mend it with the watch — the thirteenth mark knows the way.'),
          ]);
        } else {
          say([
            line('arthur', 'I am free, thanks to you. Now — the thirteenth hour. Restore the clock, and time heals, but the hour is lost. Preserve it, and we keep what was lost… as memory.'),
            line('arthur', 'Choose, and choose kindly. There is no wrong answer. Only yours.'),
          ]);
          presentEndingChoices();
        }
      } else if (id === 'doorWorkshop') {
        state.scene = 'workshop';
        state.era = 'present';
        sound('click');
      }
    }
  }

  function presentEndingChoices() {
    state.choices = [
      { id: 'endingRestore', label: 'RESTORE THE CLOCK' },
      { id: 'endingPreserve', label: 'PRESERVE THE THIRTEENTH HOUR' },
    ];
  }

  // ---- Inventory ----

  function inventoryClicked(index) {
    if (state.currentLine || state.keypad) return;
    const itemId = state.inventory[index];
    if (!itemId) {
      state.selected = null;
      return;
    }
    if (state.selected === itemId) {
      state.selected = null;
      return;
    }
    if (state.selected) {
      const first = state.selected;
      state.selected = null;
      const result = tryCombine(state, first, itemId);
      if (result) {
        say(result.lines);
        sound(result.sound);
      } else {
        say([line('eleanor', 'Those two don\u2019t belong together.')]);
        sound('error');
      }
      return;
    }
    state.selected = itemId;
    sound('click');
  }

  // ---- Time shift, hints, keypad, astro ----

  function timeShift() {
    if (!state.flags.watchRepaired) {
      say([line('eleanor', 'The pocket watch is broken. Until I repair it, yesterday stays out of reach.')]);
      sound('error');
      return;
    }
    if (state.scene !== 'shop' && state.scene !== 'workshop') {
      say([line('eleanor', 'Time is thin here — the watch won\u2019t turn.')]);
      sound('error');
      return;
    }
    if (state.transition) return;
    state.transition = { t: 0, to: state.era === 'present' ? 'past' : 'present' };
    state.selected = null;
    sound('shift');
  }

  function hintClicked() {
    const stage = stageOf(state.flags);
    if (stage >= 8) return;
    state.hintStage = (state.hintStage % 3) + 1;
    say([line('', `Hint ${state.hintStage} of 3 — ${HINTS[stage][state.hintStage - 1]}`)]);
    sound('click');
  }

  function keypadDigit(digit) {
    if (!state.keypad) return;
    if (state.keypad.digits.length < 3) state.keypad.digits += digit;
    sound('tick');
  }

  function keypadClear() {
    if (state.keypad) state.keypad.digits = '';
    sound('click');
  }

  function keypadEnter() {
    if (!state.keypad) return;
    if (checkSafeCode(state.keypad.digits)) {
      state.flags.safeOpen = true;
      state.keypad = null;
      say([
        line('eleanor', 'Four. One. Seven. The safe clicks open.'),
        line('eleanor', 'Wall, mantel, tower — the clocks told the truth.'),
      ]);
      sound('success');
    } else {
      say([line('eleanor', 'Wrong code. The safe stays shut. The clocks know the numbers — I should look at them again.')]);
      state.keypad.digits = '';
      sound('error');
    }
  }

  function keypadClose() {
    state.keypad = null;
    sound('click');
  }

  function astroRing(ring) {
    const result = astroRotate(state, ring);
    if (result.lines.length > 0) say(result.lines);
    sound(result.sound);
    if (result.solved) {
      toast('A door has opened in the workshop.');
      state.scene = 'workshop';
      state.era = 'present';
    }
  }

  function astroGear() {
    const result = astroInsertGear(state);
    if (result.lines.length > 0) say(result.lines);
    sound(result.sound);
  }

  function astroBack() {
    state.scene = 'workshop';
    sound('click');
  }

  // ---- Title / ending ----

  function startGame() {
    state.screen = 'play';
    say(INTRO);
    sound('chime');
  }

  function restart() {
    // Rebuild in place so the reference the loop holds stays valid.
    const fresh = createState();
    Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
    Object.keys(state).forEach((k) => { if (!(k in fresh)) delete state[k]; });
  }

  /** Advance timers: the clock, the shift transition, the toast. */
  function update(dt) {
    state.time += dt;
    if (state.transition) {
      state.transition.t += dt;
      const half = 1.15 / 2;
      if (state.transition.t >= half && state.era !== state.transition.to) {
        state.era = state.transition.to;
      }
      if (state.transition.t >= 1.15) state.transition = null;
    }
    if (state.toast && state.time > state.toastUntil) state.toast = '';
  }

  return {
    get state() {
      return state;
    },
    setState(next) {
      state = next;
    },
    say,
    advanceDialogue,
    hotspotClicked,
    inventoryClicked,
    timeShift,
    hintClicked,
    keypadDigit,
    keypadClear,
    keypadEnter,
    keypadClose,
    astroRing,
    astroGear,
    astroBack,
    choose,
    startGame,
    restart,
    update,
    objective() {
      return objectiveOf(state.flags);
    },
    hotspotAt(x, y) {
      return hotspotAt(state, x, y);
    },
  };
}

export { SPEAKERS };
