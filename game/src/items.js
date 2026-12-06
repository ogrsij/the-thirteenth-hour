// The inventory items: name, description, and which icon the art module draws.
// Combinations are resolved in puzzles.js; nothing here knows about scenes or flags.
export const ITEMS = {
  gear: {
    name: 'Small Gear',
    desc: 'A brass gear, small enough to fit a pocket watch.',
    icon: 'gear',
  },
  mainspring: {
    name: 'Mainspring',
    desc: 'A coiled steel spring, still strong after all these years.',
    icon: 'mainspring',
  },
  assembly: {
    name: 'Clockwork Assembly',
    desc: 'Gear and mainspring fitted together. It wants a watch to live in.',
    icon: 'assembly',
  },
  watch: {
    name: 'Repaired Pocket Watch',
    desc: 'Grandfather\u2019s watch, ticking again. Its thirteenth mark glows faintly.',
    icon: 'watch',
  },
  cabinetKey: {
    name: 'Cabinet Key',
    desc: 'A small brass key, hidden for a hundred years in the grand clock.',
    icon: 'key',
  },
  heartCog: {
    name: 'Brass Heart-Cog',
    desc: 'A heart-shaped cog, warm to the touch. Tick\u2019s missing heart.',
    icon: 'heartCog',
  },
  starWheel: {
    name: 'Star Wheel',
    desc: 'A toothed wheel cut with a star. It belongs to no ordinary clock.',
    icon: 'starWheel',
  },
  chart: {
    name: 'Astronomer\u2019s Chart',
    desc: 'A star chart: \u201CWhen sun, moon and star stand together on the thirteenth mark, the door will open.\u201D',
    icon: 'chart',
  },
  unfinishedGear: {
    name: 'Unfinished Gear',
    desc: 'A gear Grandfather never finished — one tooth short of thirteen.',
    icon: 'unfinishedGear',
  },
  thirteenthGear: {
    name: 'Thirteenth Gear',
    desc: 'The thirteenth gear. Thirteen teeth, and it hums like a held breath.',
    icon: 'thirteenthGear',
  },
};

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

export function itemDesc(id) {
  return ITEMS[id] ? ITEMS[id].desc : '';
}
