// Every tuning number, region name and quest table in one place. The map is a fixed 61x31
// character field; the browser scales it as a whole, so no rule depends on the window size.

export const FIELD = { cols: 61, rows: 31 };
export const DEFAULT_SEED = 84021;
export const START = { hp: 12, supplies: 3 };

export const REGIONS = [
  { id: 1, name: 'Gate of Dawn', short: 'Gate', x: 1, y: 21, blurb: 'The old shrine at the foot of the pass.' },
  { id: 2, name: 'Pine Switch', short: 'Pines', x: 22, y: 21, blurb: 'A river cuts the switchback.' },
  { id: 3, name: 'Cairn Shelf', short: 'Cairn', x: 43, y: 21, blurb: 'A shelf of loose scree and old marks.' },
  { id: 4, name: 'Moss Terrace', short: 'Moss', x: 1, y: 11, blurb: 'A green terrace above the gate.' },
  { id: 5, name: 'Old Survey', short: 'Survey', x: 22, y: 11, blurb: 'A survey camp the mountain reclaimed.' },
  { id: 6, name: 'Broken Highroad', short: 'Highroad', x: 43, y: 11, blurb: 'The highroad lost its middle.' },
  { id: 7, name: 'Owl Hollow', short: 'Hollow', x: 1, y: 1, blurb: 'Pines, owls and a deep hollow.' },
  { id: 8, name: 'Snowfield', short: 'Snow', x: 22, y: 1, blurb: 'The last flat ground before the summit.' },
  { id: 9, name: 'The Summit', short: 'Summit', x: 43, y: 1, blurb: 'Where the mountain keeps its answer.' },
];

export const QUESTS = {
  relic: {
    key: 'relic',
    title: 'Recover the Sun Relic',
    short: 'Relic',
    glyph: 'R',
    place: 'The Summit',
    clues: [
      'The Sun Relic rests on the Summit. Rope for the river, axe for the scree, lantern for the frost.',
      'A true clue: the relic is the warm stone at the Summit. The frost ward will not open to bare hands.',
      'The relic lies past the highroad. Bring rope, axe and lantern; each one opens a different door.',
    ],
    taken: 'You lift the Sun Relic. The pass feels the weight of it and begins to change.',
    done: 'The Sun Relic is home. The Gate of Dawn burns gold for the first time in a hundred winters.',
  },
  curse: {
    key: 'curse',
    title: 'Break the Long Curse',
    short: 'Curse',
    glyph: 'C',
    place: 'The Summit',
    clues: [
      'The curse is knotted at the Summit altar. Only a lantern can read the knot; the axe cuts the old road.',
      'A true clue: speak the unmaking word at the Summit. The frost will hide the altar from anyone without a lantern.',
      'The long curse sits on the Summit. Rope crosses the river; the axe opens the highroad; the lantern shows the knot.',
    ],
    taken: 'You speak the unmaking word. The knot loosens, and the mountain exhales.',
    done: 'The curse is broken. The Gate of Dawn is quiet, and the pass can be crossed without fear.',
  },
  beast: {
    key: 'beast',
    title: 'Drive Out the Beast',
    short: 'Beast',
    glyph: 'B',
    place: 'The Summit',
    clues: [
      'The beast dens on the Summit. It fears the lantern; the axe opens the highroad; rope crosses the river.',
      'A true clue: the beast sleeps beyond the frost ward. A lantern will hold it at bay long enough to choose.',
      'The beast has taken the Summit. Bring the lantern and the axe, and keep the rope for the way back.',
    ],
    taken: 'The beast is driven from the Summit. Its roar rolls down the pass ahead of you.',
    done: 'The beast is gone. The Gate of Dawn opens, and the mountain is quiet again.',
  },
};

export const GEAR = {
  rope: { key: 'rope', name: 'Rope', short: 'ROPE', glyph: '$', desc: 'Bridges the river and anchors a safe line on ledges.' },
  axe: { key: 'axe', name: 'Climbing axe', short: 'AXE', glyph: '$', desc: 'Cuts a path through loose scree and opens the highroad.' },
  lantern: { key: 'lantern', name: 'Storm lantern', short: 'LANTERN', glyph: '$', desc: 'Reads the frost ward and gives the beast pause.' },
  charm: { key: 'charm', name: 'Bone charm', short: 'CHARM', glyph: '$', desc: 'A surveyor\'s charm; it makes strangers and animals listen.' },
};

export const TILE_INFO = {
  '@': 'you', '#': 'wall', '.': 'floor', ',': 'grass', T: 'pine', '~': 'river', '^': 'scree',
  '%': 'frost ward', '+': 'door', '=': 'bridge', '$': 'gear', '?': 'clue', '!': 'encounter',
  A: 'shrine', R: 'relic', C: 'curse', B: 'beast', '*': 'snow',
};

export const PALETTE = {
  ink: '#dce7ee',
  dim: '#7e94a3',
  gold: '#e8b86d',
  green: '#8fc7a2',
  blue: '#7fb7d4',
  red: '#d77b6b',
  violet: '#b79ad6',
};
