export const WIDTH = 1280;
export const HEIGHT = 720;
export const WORLD_HEIGHT = 625;
export const TICK_RATE = 60;
export const VERSION = '1.0.0';

export const SCENE = Object.freeze({
  DOCK: 'dock',
  WORKSHOP: 'workshop',
  BRIDGE: 'bridge',
  SHRINE: 'shrine',
});

export const ITEM = Object.freeze({
  CUP: 'tea-cup',
  FLINT: 'flint',
  TEA: 'hot-tea',
  KEY: 'brass-key',
  OIL: 'oil-flask',
  WICK: 'wick-spool',
  CRANE: 'paper-crane',
  OILED: 'oiled-wick',
  FLAME: 'lit-lantern',
  HOOK: 'silver-hook',
  COIN: 'offering-coin',
});

export const ITEM_LABEL = Object.freeze({
  [ITEM.CUP]: 'Tea cup',
  [ITEM.FLINT]: 'Flint',
  [ITEM.TEA]: 'Hot tea',
  [ITEM.KEY]: 'Brass key',
  [ITEM.OIL]: 'Oil flask',
  [ITEM.WICK]: 'Wick spool',
  [ITEM.CRANE]: 'Paper crane',
  [ITEM.OILED]: 'Oiled wick',
  [ITEM.FLAME]: 'First Flame',
  [ITEM.HOOK]: 'Silver hook',
  [ITEM.COIN]: 'Offering coin',
});

export const BELL_ORDER = Object.freeze(['moon', 'crane', 'tide']);
export const BELL_SONG = 'Moon first, then crane, then tide.';
export const LANTERNS = Object.freeze(['dock-lantern', 'bridge-lantern', 'shrine-lantern']);
export const PUZZLE_COUNT = 11;
export const PALETTE = Object.freeze({
  ink: '#12151f',
  cream: '#f6e6cb',
  gold: '#f6c98b',
  muted: '#bbaeb1',
  indigo: '#272945',
  rose: '#bb767c',
  teal: '#689997',
});

export const UI = Object.freeze({
  start: [64, 491, 234, 50],
  dialogue: [42, 511, 662, 104],
  menu: [1201, 33, 40, 40],
  journal: [1040, 645, 196, 50],
  slotX: 178,
  slotY: 647,
  slotW: 100,
  slotH: 54,
  card: [422, 176, 436, 354],
  menuButtons: [[460, 302, 360, 46], [460, 353, 360, 46], [460, 404, 360, 46]],
  panelClose: [801, 192, 38, 34],
});
