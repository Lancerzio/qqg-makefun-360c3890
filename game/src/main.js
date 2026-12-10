// Boot and the turn loop. A key press is one turn: move, study, choose an encounter option, or
// start/restart the run. ?seed=N fixes the pass; ?shot=cover|encounter|return|end stages a scene
// from a real game state, paints it twice and sets window.__shotReady for a screenshot.

import { DEFAULT_SEED } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : DEFAULT_SEED;
const shot = params.get('shot');

const world = createWorld(seed, createRandom(seed));
const state = world.state;
const renderer = createRenderer((index) => {
  world.choose(index);
  renderer.draw(state);
});

function begin() {
  if (state.phase !== 'title') return;
  state.phase = 'play';
  state.startedAt = Date.now();
  world.log('You step through the Gate of Dawn. The pass closes behind you.');
  renderer.draw(state);
}

function restart() {
  window.location.reload();
}

const input = createInput((action) => {
  if (action === 'restart') {
    restart();
    return;
  }
  if (state.phase === 'title') {
    if (action === 'start' || action === 'space') begin();
    return;
  }
  if (state.phase !== 'play') return;
  if (state.modal) {
    if (action.startsWith('choice')) {
      const index = Number.parseInt(action.slice(6), 10);
      world.choose(index);
      renderer.draw(state);
    }
    return;
  }
  if (action === 'up') world.move(0, -1);
  else if (action === 'down') world.move(0, 1);
  else if (action === 'left') world.move(-1, 0);
  else if (action === 'right') world.move(1, 0);
  else if (action === 'interact') world.interact();
  else if (action === 'start' || action === 'space') return;
  renderer.draw(state);
});

function stage(name) {
  state.phase = 'play';
  state.cover = false;
  if (name === 'cover') {
    state.cover = false;
    state.phase = 'play';
    state.region = 1;
    state.player = { x: 5, y: 25 };
    state.log = [
      'The Gate of Dawn is cold. The mountain is waiting.',
      'WASD or arrows move; E studies what is underfoot.',
    ];
  } else if (name === 'encounter') {
    state.region = 3;
    state.player = { x: 52, y: 27 };
    state.turns = 21;
    state.hp = 8;
    state.supplies = 2;
    state.gear = ['rope', 'charm'];
    state.visited = [1, 2, 3];
    state.modal = { id: 'lynx', region: 3 };
    state.log = [
      'The rope is coiled at your belt. The lynx has not moved.',
      'A true clue: the relic is the warm stone at the Summit.',
      'The Cairn Shelf narrows to a single ledge.',
    ];
  } else if (name === 'return') {
    state.hasObjective = true;
    state.shifted = true;
    state.region = 6;
    state.player = { x: 46, y: 15 };
    state.turns = 64;
    state.hp = 7;
    state.supplies = 1;
    state.gear = ['rope', 'axe', 'lantern', 'charm'];
    state.visited = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    state.map[16][45] = '^';
    state.map[16][46] = '^';
    state.map[16][47] = '^';
    state.map[17][46] = '^';
    state.map[18][45] = '^';
    state.map[17][25] = '=';
    state.log = [
      'THE PASS HAS CHANGED: a rockslide seals the high cut; a new deer trail opens below the cairn.',
      'The Summit is behind you. The Gate of Dawn is below.',
      'You carry the Sun Relic. The way back is not the way you came.',
    ];
  } else if (name === 'end') {
    state.phase = 'won';
    state.hasObjective = true;
    state.shifted = true;
    state.region = 1;
    state.player = { x: 8, y: 25 };
    state.turns = 71;
    state.hp = 6;
    state.supplies = 1;
    state.gear = ['rope', 'axe', 'lantern', 'charm'];
    state.visited = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    state.outcome = state.quest.done;
    state.log = [
      state.quest.done,
      'The pass is quiet. The mountain remembers.',
      'Art: original ASCII glyphs. No external assets.',
    ];
  }
  renderer.draw(state);
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) stage(shot);
else {
  renderer.draw(state);
  document.getElementById('start').addEventListener('click', begin);
}
