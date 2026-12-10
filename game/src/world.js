// The mountain itself: a 61x31 character field of nine rooms joined by doors, the seeded quest,
// the gear that opens each danger, and the turn rules. Rendering and encounter text live elsewhere.

import { FIELD, GEAR, QUESTS, REGIONS, START } from './config.js';
import { pick } from './random.js';
import { BEAST_OPTIONS, ENCOUNTERS } from './encounter.js';

const ROOM = { w: 17, h: 9 };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function blank() {
  return Array.from({ length: FIELD.rows }, () => Array(FIELD.cols).fill(' '));
}

function roomBounds(region) {
  return { x0: region.x, y0: region.y, x1: region.x + ROOM.w - 1, y1: region.y + ROOM.h - 1 };
}

function carveRoom(map, region) {
  const { x0, y0, x1, y1 } = roomBounds(region);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const edge = x === x0 || x === x1 || y === y0 || y === y1;
      map[y][x] = edge ? '#' : '.';
    }
  }
}

function connectH(map, left, right, row) {
  const ax = left.x + ROOM.w - 1;
  const bx = right.x;
  for (let x = ax; x <= bx; x += 1) map[row][x] = '.';
  map[row][ax] = '+';
  map[row][bx] = '+';
}

function connectV(map, a, b, column) {
  const upper = a.y < b.y ? a : b;
  const lower = a.y < b.y ? b : a;
  const upperBottom = upper.y + ROOM.h - 1;
  const lowerTop = lower.y;
  for (let y = upperBottom; y <= lowerTop; y += 1) map[y][column] = '.';
  map[upperBottom][column] = '+';
  map[lowerTop][column] = '+';
}

function put(map, x, y, glyph) {
  if (y < 0 || y >= FIELD.rows || x < 0 || x >= FIELD.cols) return;
  if (map[y][x] === '.' || map[y][x] === ',' || map[y][x] === '*') map[y][x] = glyph;
}

function decor(map) {
  for (const region of REGIONS) {
    const { x0, y0 } = roomBounds(region);
    const marks = [
      [x0 + 2, y0 + 2], [x0 + 12, y0 + 2], [x0 + 2, y0 + 6], [x0 + 12, y0 + 6],
    ];
    if (region.id === 2 || region.id === 4 || region.id === 7) {
      for (const [x, y] of marks) put(map, x, y, 'T');
    }
    if (region.id === 3 || region.id === 5 || region.id === 6 || region.id === 9) {
      put(map, x0 + 2, y0 + 1, '^');
      put(map, x0 + 12, y0 + 7, '^');
    }
    if (region.id === 8 || region.id === 9) {
      put(map, x0 + 4, y0 + 1, '*');
      put(map, x0 + 10, y0 + 6, '*');
    }
    if (region.id === 1 || region.id === 4) {
      put(map, x0 + 4, y0 + 5, ',');
      put(map, x0 + 10, y0 + 1, ',');
    }
  }
}

function putFeatures(map, random, questKey) {
  const at = (id) => roomBounds(REGIONS[id - 1]);

  // 1. Gate of Dawn: start, shrine and the clue stone.
  const r1 = at(1);
  put(map, r1.x0 + 7, r1.y0 + 4, 'A');
  put(map, r1.x0 + 11, r1.y0 + 2, '?');

  // 2. Pine Switch: a rope on the near bank, a river across the only way east.
  const r2 = at(2);
  put(map, r2.x0 + 2, r2.y0 + 4, '$');
  for (let y = r2.y0 + 1; y <= r2.y0 + 7; y += 1) map[y][r2.x0 + 11] = '~';

  // 3. Cairn Shelf: a clue and an ordinary encounter; scree gates the highroad north.
  const r3 = at(3);
  put(map, r3.x0 + 2, r3.y0 + 2, '?');
  put(map, r3.x0 + 9, r3.y0 + 6, '!');

  // 4. Moss Terrace: the charm; a bear encounter.
  const r4 = at(4);
  put(map, r4.x0 + 2, r4.y0 + 4, '$');
  put(map, r4.x0 + 11, r4.y0 + 6, '!');

  // 5. Old Survey: the axe; a toll camp.
  const r5 = at(5);
  put(map, r5.x0 + 2, r5.y0 + 4, '$');
  put(map, r5.x0 + 10, r5.y0 + 2, '!');

  // 6. Broken Highroad: a patrol; the north corridor needs the axe.
  const r6 = at(6);
  put(map, r6.x0 + 4, r6.y0 + 4, '!');
  put(map, 50, 20, '^');
  put(map, 51, 20, '^');
  put(map, 52, 20, '^');

  // 7. Owl Hollow: a bear and a dark hollow.
  const r7 = at(7);
  put(map, r7.x0 + 9, r7.y0 + 5, '!');

  // 8. Snowfield: the lantern, and the last quiet ground.
  const r8 = at(8);
  put(map, r8.x0 + 2, r8.y0 + 4, '$');

  // 9. The Summit: the quest object, its guardian, and frost that needs the lantern.
  const r9 = at(9);
  map[5][43] = '%';
  map[9][51] = '%';
  put(map, r9.x0 + 7, r9.y0 + 4, QUESTS[questKey].glyph);
  put(map, r9.x0 + 7, r9.y0 + 2, '!');

  // Region numbers sit in the top-left corner of each room, so the nine-region shape reads at once.
  for (const region of REGIONS) {
    map[region.y + 1][region.x + 1] = String(region.id);
  }
}

function buildMap(random, questKey) {
  const map = blank();
  for (const region of REGIONS) carveRoom(map, region);
  connectH(map, REGIONS[0], REGIONS[1], 25);
  connectH(map, REGIONS[1], REGIONS[2], 25);
  connectH(map, REGIONS[3], REGIONS[4], 15);
  connectH(map, REGIONS[4], REGIONS[5], 15);
  connectH(map, REGIONS[6], REGIONS[7], 5);
  connectH(map, REGIONS[7], REGIONS[8], 5);
  connectV(map, REGIONS[0], REGIONS[3], 9);
  connectV(map, REGIONS[1], REGIONS[4], 30);
  connectV(map, REGIONS[2], REGIONS[5], 51);
  connectV(map, REGIONS[3], REGIONS[6], 9);
  connectV(map, REGIONS[4], REGIONS[7], 30);
  connectV(map, REGIONS[5], REGIONS[8], 51);
  decor(map);
  putFeatures(map, random, questKey);
  return map;
}

function findTile(map, glyph) {
  for (let y = 0; y < FIELD.rows; y += 1) {
    for (let x = 0; x < FIELD.cols; x += 1) if (map[y][x] === glyph) return { x, y };
  }
  return { x: 5, y: 25 };
}

export function regionAt(x, y) {
  for (const region of REGIONS) {
    const { x0, y0, x1, y1 } = roomBounds(region);
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return region.id;
  }
  return 0;
}

export function createWorld(seed, random) {
  const questKey = pick(random, Object.keys(QUESTS));
  const clue = pick(random, QUESTS[questKey].clues);
  const map = buildMap(random, questKey);
  const start = findTile(map, 'A');
  const state = {
    seed,
    questKey,
    quest: QUESTS[questKey],
    clue,
    map,
    player: { x: start.x - 3, y: start.y },
    hp: START.hp,
    supplies: START.supplies,
    gear: [],
    hasObjective: false,
    shifted: false,
    turns: 0,
    visited: [1],
    region: 1,
    log: [
      'The Gate of Dawn is cold. The mountain is waiting.',
      'WASD or arrows move; E studies what is underfoot.',
    ],
    modal: null,
    phase: 'title',
    outcome: '',
    startedAt: null,
  };

  function log(message) {
    state.log.unshift(message);
    if (state.log.length > 7) state.log.length = 7;
  }

  function gearOf(key) {
    return state.gear.includes(key);
  }

  function addGear(key) {
    if (!gearOf(key)) {
      state.gear.push(key);
      log(`You take the ${GEAR[key].name}. ${GEAR[key].desc}`);
    }
  }

  function completeQuest() {
    state.phase = 'won';
    state.outcome = state.quest.done;
    log(state.quest.done);
  }

  function die(why) {
    state.phase = 'dead';
    state.outcome = why || 'The mountain keeps what it takes.';
    log(state.outcome);
  }

  function takeObjective() {
    if (state.hasObjective) {
      log('The summit is empty now. The way home is the only road left.');
      return;
    }
    if (state.questKey === 'beast') {
      state.modal = { id: 'beast', region: 9 };
      log('The beast fills the summit. It has not seen you yet.');
      return;
    }
    state.hasObjective = true;
    state.map[state.player.y][state.player.x] = '.';
    log(state.quest.taken);
    log('The pass is already changing behind you. Go back to the Gate of Dawn.');
  }

  function afterMove(previousRegion) {
    const now = regionAt(state.player.x, state.player.y);
    if (now && !state.visited.includes(now)) state.visited.push(now);
    state.region = now || state.region;
    if (state.hasObjective && !state.shifted && previousRegion === 9 && now < 9) {
      state.shifted = true;
      // The way back is visibly different: a rockslide on the highroad and a new cut below it.
      for (const [x, y] of [[45, 16], [46, 16], [47, 16], [46, 17], [45, 18]]) put(state.map, x, y, '^');
      put(state.map, 25, 17, '=');
      log('THE PASS HAS CHANGED: a rockslide seals the high cut; a new deer trail opens below the cairn.');
    }
  }

  function blocked(glyph) {
    if (glyph === '~') {
      log('The river is too wide to ford. A rope would bridge it.');
      return true;
    }
    if (glyph === '^') {
      log('The scree is loose and steep. A climbing axe would cut a line.');
      return true;
    }
    if (glyph === '%') {
      log('A killing frost covers the ward. A storm lantern would warm the way.');
      return true;
    }
    if (glyph === '#') {
      log('The mountain wall does not move.');
      return true;
    }
    if (glyph === 'T') {
      log('The pines crowd the trail here.');
      return true;
    }
    if (glyph === ' ') {
      log('There is no trail that way.');
      return true;
    }
    return false;
  }

  function move(dx, dy) {
    if (state.phase !== 'play' || state.modal) return false;
    const nx = state.player.x + dx;
    const ny = state.player.y + dy;
    if (nx < 0 || nx >= FIELD.cols || ny < 0 || ny >= FIELD.rows) return false;
    let glyph = state.map[ny][nx];
    if (glyph === '~' && gearOf('rope')) {
      state.map[ny][nx] = '=';
      log('You anchor the rope and bridge the river.');
      glyph = '=';
    } else if (glyph === '^' && gearOf('axe')) {
      state.map[ny][nx] = '.';
      log('You cut a line through the scree.');
      glyph = '.';
    } else if (glyph === '%' && gearOf('lantern')) {
      state.map[ny][nx] = '+';
      log('The lantern burns the frost off the ward.');
      glyph = '+';
    } else if (blocked(glyph)) return false;

    const previousRegion = state.region;
    state.player.x = nx;
    state.player.y = ny;
    state.turns += 1;

    if (glyph === '$') {
      const region = regionAt(nx, ny);
      const key = region === 2 ? 'rope' : region === 5 ? 'axe' : region === 8 ? 'lantern' : 'charm';
      addGear(key);
      state.map[ny][nx] = '.';
    } else if (glyph === '?') {
      log(`True clue: ${state.clue}`);
      state.map[ny][nx] = '.';
    } else if (glyph === '!') {
      state.modal = { id: encounterForRegion(state.region), region: state.region };
      log('Something is in the trail. Choose how to meet it.');
    } else if (glyph === 'R' || glyph === 'C' || glyph === 'B') {
      takeObjective();
    } else if (glyph === 'A') {
      if (state.hasObjective) completeQuest();
      else log('The shrine is cold. It waits for what the mountain holds.');
    }

    afterMove(previousRegion);
    return true;
  }

  function encounterForRegion(region) {
    if (region === 3) return 'lynx';
    if (region === 4) return 'bear';
    if (region === 5) return 'toll';
    if (region === 6) return 'bridge';
    if (region === 7) return 'hollow';
    if (region === 9) return 'wraith';
    return 'lynx';
  }

  function interact() {
    if (state.phase !== 'play' || state.modal) return;
    const glyph = state.map[state.player.y][state.player.x];
    if (glyph === '?') log(`True clue: ${state.clue}`);
    else if (glyph === 'A' && state.hasObjective) completeQuest();
    else if (glyph === 'A') log('The shrine is cold. It waits for what the mountain holds.');
    else if (glyph === '!') state.modal = { id: encounterForRegion(state.region), region: state.region };
    else log('You study the ground. Nothing here answers.');
  }

  function choose(optionIndex) {
    if (!state.modal) return;
    const modal = state.modal;
    state.modal = null;
    if (modal.id === 'beast') {
      const won = resolveBeast(optionIndex);
      if (won) {
        state.hasObjective = true;
        state.map[state.player.y][state.player.x] = '.';
        log(state.quest.taken);
      }
      return;
    }
    const outcome = resolveEncounter(modal.id, optionIndex);
    if (outcome === 'none') return;
    if (outcome === 'dead') {
      die('The encounter goes badly. The mountain keeps you.');
      return;
    }
    state.map[state.player.y][state.player.x] = '.';
  }

  function resolveEncounter(id, index) {
    const table = ENCOUNTERS[id];
    const option = table.options[index];
    if (!option) return 'none';
    if (option.requires === 'supplies' && state.supplies < option.cost) {
      log('You do not have enough supplies for that.');
      state.modal = { id, region: state.region };
      return 'none';
    }
    if (option.requires && option.requires !== 'supplies' && !gearOf(option.requires)) {
      log(`You need the ${GEAR[option.requires].name} for that.`);
      state.modal = { id, region: state.region };
      return 'none';
    }
    if (option.cost) state.supplies -= option.cost;
    const hpLoss = option.requires ? 0 : (option.risk || 0);
    state.hp = Math.max(0, state.hp - hpLoss);
    log(option.text);
    if (state.hp <= 0) return 'dead';
    return 'ok';
  }

  function resolveBeast(index) {
    const option = BEAST_OPTIONS[index];
    if (!option) return false;
    if (option.requires && !gearOf(option.requires)) {
      log(`You need the ${GEAR[option.requires].name} for that.`);
      state.modal = { id: 'beast', region: 9 };
      return false;
    }
    state.hp = Math.max(0, state.hp - (option.risk || 0));
    log(option.text);
    if (state.hp <= 0) {
      die('The beast wins. The mountain keeps you.');
      return false;
    }
    return true;
  }

  function bestOption(id) {
    const options = id === 'beast' ? BEAST_OPTIONS : (ENCOUNTERS[id] ? ENCOUNTERS[id].options : []);
    return options.findIndex((option) => option.requires && gearOf(option.requires));
  }

  return { state, log, move, interact, choose, gearOf, addGear, bestOption, completeQuest, die, takeObjective };
}
