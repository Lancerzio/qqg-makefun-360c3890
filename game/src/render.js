// Drawing only: the world state in, DOM text out. The map stays a <pre> of ASCII, the side
// panels hold the quest, clue, gear and log, and two overlays carry the title and the ending.

import { GEAR, REGIONS, START } from './config.js';
import { getEncounter } from './encounter.js';

function byId(id) {
  return document.getElementById(id);
}

function setText(id, value) {
  byId(id).textContent = String(value);
}

function makeChip(key) {
  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.textContent = GEAR[key].short;
  chip.title = GEAR[key].desc;
  return chip;
}

export function createRenderer(onChoice) {
  const map = byId('map');
  const modal = byId('modal');
  const start = byId('start');
  const end = byId('end');
  const cover = byId('cover');
  const banner = byId('banner');
  const gear = byId('gear');
  const log = byId('log');
  const options = byId('modal-options');

  function drawMap(state) {
    const lines = state.map.map((row) => row.join(''));
    const { x, y } = state.player;
    if (lines[y] && lines[y][x] !== undefined) {
      lines[y] = lines[y].slice(0, x) + '@' + lines[y].slice(x + 1);
    }
    map.textContent = lines.join(String.fromCharCode(10));
  }

  function drawSide(state) {
    const region = REGIONS[(state.region || 1) - 1] || REGIONS[8];
    setText('seed', String(state.seed).padStart(5, '0'));
    setText('turns', state.turns);
    setText('pass', state.shifted ? 'SHIFTED' : 'OPEN');
    setText('region-name', region.name);
    setText('region-count', `REGION ${state.region || 1} / 9`);
    setText('quest-title', state.quest.title);
    setText('quest-place', `${state.quest.place} · ${state.quest.short}`);
    setText('clue', state.clue);
    setText('hp', state.hp);
    setText('supplies', state.supplies);
    byId('hp-bar').style.width = `${Math.max(0, Math.min(100, (state.hp / START.hp) * 100))}%`;
    byId('hp-bar').style.background = state.hp <= 3 ? 'var(--red)' : 'var(--green)';

    gear.replaceChildren();
    if (state.gear.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'empty';
      empty.textContent = 'Empty hands. The first gear is in the Pines.';
      gear.append(empty);
    } else {
      for (const key of ['rope', 'axe', 'lantern', 'charm']) {
        if (state.gear.includes(key)) gear.append(makeChip(key));
      }
    }

    log.replaceChildren();
    for (const line of state.log) {
      const item = document.createElement('li');
      item.textContent = line;
      log.append(item);
    }
    banner.hidden = !state.shifted;
  }

  function drawStart(state) {
    start.hidden = !(state.phase === 'title' && !state.cover);
    cover.hidden = !state.cover;
    setText('start-seed', String(state.seed).padStart(5, '0'));
    setText('start-quest', state.quest.title);
    setText('start-clue', state.clue);
  }

  function drawModal(state) {
    modal.hidden = !state.modal;
    if (!state.modal) return;
    const info = getEncounter(state.modal.id);
    const isFinal = state.modal.id === 'beast';
    setText('modal-where', `${isFinal ? 'FINAL GUARDIAN' : 'ORDINARY ENCOUNTER'} · REGION ${state.modal.region} / 9`);
    setText('modal-title', info.title);
    setText('modal-body', info.body);
    options.replaceChildren();
    info.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.className = 'choice';
      const missing = option.requires && option.requires !== 'supplies' && !state.gear.includes(option.requires);
      const short = option.requires === 'supplies' ? (state.supplies < option.cost ? 'not enough supplies' : 'supplies') : option.requires ? GEAR[option.requires].short : '';
      if (missing || (option.requires === 'supplies' && state.supplies < option.cost)) button.classList.add('missing');
      button.disabled = missing || (option.requires === 'supplies' && state.supplies < option.cost);
      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = String(index + 1);
      const copy = document.createElement('span');
      const title = document.createElement('b');
      title.textContent = option.label;
      const hint = document.createElement('small');
      hint.textContent = `${option.hint}${short ? ` · ${short}` : ''}`;
      copy.append(title, hint);
      button.append(num, copy);
      button.addEventListener('click', () => onChoice(index));
      options.append(button);
    });
  }

  function drawEnd(state) {
    const over = state.phase === 'won' || state.phase === 'dead';
    end.hidden = !over;
    if (!over) return;
    const won = state.phase === 'won';
    setText('end-eyebrow', won ? 'RUN COMPLETE' : 'RUN ENDED');
    setText('end-title', won ? 'THE MOUNTAIN ANSWERS' : 'THE MOUNTAIN KEEPS YOU');
    setText('end-body', state.outcome);
    setText('end-turns', state.turns);
    setText('end-regions', `${state.visited.length} / 9`);
    setText('end-gear', `${state.gear.length} / 4`);
    setText('end-seed', String(state.seed).padStart(5, '0'));
  }

  function draw(state) {
    drawMap(state);
    drawSide(state);
    drawStart(state);
    drawModal(state);
    drawEnd(state);
  }

  return { draw };
}
