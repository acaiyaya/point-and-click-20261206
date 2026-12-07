import { ITEM, SCENE } from './config.js';
import { advanceDialogue, restart, selectItem, targetHotspot, updateWorld } from './world.js';

const shots = ['dock', 'workshop', 'bridge', 'dawn'];

export function stageShot(name, state) {
  if (!shots.includes(name)) return false;
  const advance = () => {
    while (advanceDialogue(state)) updateWorld(state);
  };
  const act = (id, item, look) => {
    advance();
    if (item && !selectItem(state, item)) throw new Error('Missing staged item: ' + item);
    if (!targetHotspot(state, id, look)) throw new Error('Missing staged hotspot: ' + id);
    while (state.rin.walk) updateWorld(state);
  };
  const combine = (first, second) => {
    advance();
    selectItem(state, first);
    selectItem(state, second);
  };

  state.seed = 1;
  restart(state);
  if (name === 'dock') {
    act('mara');
    state.focus = 'mara';
  } else {
    act('kettle', ITEM.CUP);
    act('mara', ITEM.TEA);
    act('door', ITEM.KEY);
    act('oil-flask');
    act('wick-spool');
    if (name === 'workshop') {
      act('workbench');
      state.focus = 'workbench';
    } else {
      act('paper-crane');
      combine(ITEM.OIL, ITEM.WICK);
      combine(ITEM.FLINT, ITEM.OILED);
      act('dock-door');
      act('dock-lantern', ITEM.FLAME);
      act('bridge-path');
      act('tobi', ITEM.CRANE);
      act('bridge-lantern', ITEM.FLAME);
      if (name === 'bridge') {
        act('tobi');
        state.focus = 'tobi';
      } else {
        act('dock-path');
        act('pond', ITEM.HOOK);
        act('bridge-path');
        act('bridge-crossing');
        act('shrine-lantern', ITEM.FLAME);
        act('bowl', ITEM.COIN);
        act('stone-moon');
        act('stone-crane');
        act('stone-tide');
        if (state.scene !== SCENE.SHRINE || !state.won) throw new Error('Dawn must be reached through the bell stones');
      }
    }
  }
  state.shot = name;
  state.tick += 62;
  return true;
}
