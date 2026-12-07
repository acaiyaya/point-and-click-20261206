import { createSound } from './audio.js';
import { TICK_RATE, VERSION } from './config.js';
import { bindInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { advanceDialogue, createWorld, selectItem, snapshot, targetHotspot, teleport, updateWorld } from './world.js';

const canvas = document.querySelector('canvas');
const query = new URLSearchParams(window.location.search);
const seed = Number(query.get('seed') ?? 1);
const state = createWorld(Number.isSafeInteger(seed) ? seed : 1);
const sound = createSound();
const draw = createRenderer(canvas);
const input = bindInput(canvas, state, sound);
const staged = stageShot(query.get('shot'), state);
const step = 1000 / TICK_RATE;

if (query.get('debug') === '1') {
  function settle(action) {
    while (state.rin.walk && !state.shot && !state.panel && state.screen === 'play') updateWorld(state);
    draw(state);
    return action;
  }

  window.__game = {
    state,
    version: VERSION,
    clickAt: (x, y) => settle(input.clickAt(x, y)),
    clickHotspot: id => settle(targetHotspot(state, id)),
    selectItem: id => settle(selectItem(state, id)),
    useSelectedOn: id => state.selection ? settle(targetHotspot(state, id)) : false,
    advanceDialogue: () => settle(advanceDialogue(state)),
    teleport: scene => settle(teleport(state, scene)),
    snapshot: () => snapshot(state),
  };
}

draw(state);
if (!staged) {
  let last = null;
  let elapsed = 0;

  function frame(time) {
    if (last !== null) elapsed += Math.min(time - last, 100);
    last = time;
    while (elapsed >= step) {
      updateWorld(state);
      elapsed -= step;
    }
    for (const event of state.events.splice(0)) sound.play(event);
    draw(state);
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
}
