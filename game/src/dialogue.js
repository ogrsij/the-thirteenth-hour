// Every line of text in the game: narration, conversations, wrong-use reactions and hints.
// Dialogue lines are { speaker, text }; speakers are 'eleanor' | 'tick' | 'arthur' | '' (narration).
export const SPEAKERS = {
  eleanor: 'Eleanor',
  tick: 'Tick',
  arthur: 'Arthur',
};

export const INTRO = [
  { speaker: 'eleanor', text: 'Grandfather\u2019s shop. Every clock stopped at 11:59. The night he vanished.' },
  { speaker: 'eleanor', text: 'His note: \u201CIf you cannot find me today, look for me yesterday.\u201D' },
  { speaker: 'eleanor', text: 'And this pocket watch, broken, with a thirteenth mark no watch should have.' },
  { speaker: 'eleanor', text: 'First, I repair the watch. The desk drawer, the toolbox — let\u2019s see what\u2019s here.' },
];

export const WRONG_USE = {
  default: [
    { speaker: 'eleanor', text: 'That doesn\u2019t belong there.' },
    { speaker: 'eleanor', text: 'No — that won\u2019t work.' },
    { speaker: 'tick', text: 'Tick watches, unimpressed. Somewhere, a gear sighs.' },
  ],
  'gear:cabinet': [{ speaker: 'eleanor', text: 'A gear is not a key. The cabinet stays shut.' }],
  'gear:tick': [{ speaker: 'eleanor', text: 'Tick needs a heart, not a gear. A small one, brass, heart-shaped.' }],
  'mainspring:tick': [{ speaker: 'eleanor', text: 'A spring alone won\u2019t wake him. He needs his heart-cog.' }],
  'cabinetKey:tick': [{ speaker: 'tick', text: 'I am not a door. Though I do enjoy being opened.' }],
  'cabinetKey:grandClock': [{ speaker: 'eleanor', text: 'The key came from here. It doesn\u2019t go back in.' }],
  'watch:tick': [{ speaker: 'eleanor', text: 'My watch ticks for me. Tick needs his own heart to tick again.' }],
  'heartCog:grandClock': [{ speaker: 'eleanor', text: 'The heart belongs to Tick, not to the grand clock.' }],
  'starWheel:tick': [{ speaker: 'tick', text: 'Pretty. Shiny. Not a heart.' }],
  'thirteenthGear:tick': [{ speaker: 'tick', text: 'Thirteen teeth. I have nine lives. We are not the same.' }],
  'watch:cabinet': [{ speaker: 'eleanor', text: 'The watch opens time, not cabinets.' }],
  'unfinishedGear:astroClock': [{ speaker: 'eleanor', text: 'One tooth short — it won\u2019t mesh. It needs the star wheel first.' }],
  'starWheel:astroClock': [{ speaker: 'eleanor', text: 'The star wheel alone won\u2019t turn the clock. It must be joined to the unfinished gear.' }],
  'gear:astroClock': [{ speaker: 'eleanor', text: 'An ordinary gear in an extraordinary clock. It needs the thirteenth gear.' }],
};

/** Hints, three stages each, keyed by puzzle stage (see state.stageOf). */
export const HINTS = [
  [
    'Look around the shop. Something on the desk, and something in the toolbox.',
    'The desk drawer holds a small gear. The toolbox holds a mainspring. Combine them in your bag.',
    'Take the gear from the desk drawer and the mainspring from the toolbox. Select one in your inventory, then click the other. Use the assembly on the broken pocket watch.',
  ],
  [
    'The cabinet is locked, and the key is nowhere in this time. But yesterday…',
    'Shift to the past and talk to Grandfather. He keeps the key on his desk — but you cannot take it away.',
    'Ask Arthur to hide the key in the grand clock. Then shift back to the present and open the grand clock\u2019s hidden drawer.',
  ],
  [
    'Tick sits still on the counter. He is missing something inside.',
    'Open the cabinet with the key. There is a brass heart-cog inside.',
    'Use the brass heart-cog on Tick.',
  ],
  [
    'The safe needs three numbers. Grandfather left a note about them — in the past.',
    'Read the research notes on the workshop desk, in the past. Then look at the three stopped clocks here, in the present.',
    'The code is the hour each clock stopped at, in order: wall, mantel, tower. The clocks read 4, 1 and 7.',
  ],
  [
    'The astronomical clock needs a gear no ordinary clock can use.',
    'Tick remembers Grandfather\u2019s last work. Talk to Arthur in the past workshop — after Tick wakes.',
    'Combine the unfinished gear from Arthur with the star wheel from the safe.',
  ],
  [
    'The astronomical clock waits in the workshop. Its rings must all point at the thirteenth mark.',
    'Insert the thirteenth gear into the clock, then click each ring to turn it. The chart tells you the target.',
    'Click the sun, moon and star rings until all three markers rest on the thirteenth mark.',
  ],
  [
    'Beyond the astronomical clock, a door has opened. Grandfather waits in the rift.',
    'Talk to Arthur in the secret room. Then mend the giant mechanism.',
    'Use the repaired pocket watch on the giant mechanism.',
  ],
  [
    'The choice is yours, and both are honest endings.',
    'Restore the clock, and Grandfather comes home — but the thirteenth hour is lost. Preserve it, and the lost time is kept, as memory.',
    'Click RESTORE THE CLOCK or PRESERVE THE THIRTEENTH HOUR.',
  ],
];

export const ENDINGS = {
  restore: [
    { speaker: 'arthur', text: 'The hands move again. Eleven fifty-nine… and then midnight, at last.' },
    { speaker: 'eleanor', text: 'Grandfather stepped out of the rift and into the morning. The shop woke with him — every clock ticking, every pendulum swinging.' },
    { speaker: 'eleanor', text: 'The thirteenth hour is gone. I will never walk yesterday again. But I have him back, and that is enough.' },
    { speaker: 'tick', text: 'He feeds me on time now. Mostly.' },
  ],
  preserve: [
    { speaker: 'arthur', text: 'Then we keep it — a safe little hour, tucked between today and yesterday.' },
    { speaker: 'eleanor', text: 'The thirteenth hour remains, quiet and guarded. Lost minutes gather there now, like letters never sent — kept, not forgotten.' },
    { speaker: 'eleanor', text: 'Grandfather and I began a new study that morning: how to keep lost time kindly. Tick supervises. He is very good at napping in it.' },
    { speaker: 'tick', text: 'I remember everything. Unfortunately, not in the correct order.' },
  ],
};

export const ENDING_TITLES = {
  restore: 'RESTORE THE CLOCK',
  preserve: 'PRESERVE THE THIRTEENTH HOUR',
};

export const ENDING_SUBTITLES = {
  restore: 'The clocks run again. Grandfather comes home — and the thirteenth hour is lost, so that no one else can be lost in it.',
  preserve: 'The thirteenth hour is kept, safe and small — a room for all the lost minutes, remembered instead of gone.',
};
