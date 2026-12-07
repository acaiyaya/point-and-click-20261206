import { BELL_ORDER, BELL_SONG, ITEM, LANTERNS, SCENE } from './config.js';
import { examine, gifts, refuse, refusePair, talk } from './dialogue.js';

function hotspot(id, label, x, y, radius, verb = 'Look', feet = [x, y + 54], tag = [0, -24]) {
  return { id, label, x, y, radius, verb, feet, tag };
}

export const SCENES = {
  dock: {
    name: 'Teahouse Dock', subtitle: 'Kiri · Mist River', spawn: [648, 491], ground: [98, 1182, 415, 511],
    hotspots: [
      hotspot('door', 'Workshop door', 396, 307, 50, 'Open', [395, 466], [0, -63]),
      hotspot('kettle', 'Steaming kettle', 521, 395, 34, 'Look', [490, 468], [4, -29]),
      hotspot('mara', 'Mara', 649, 397, 39, 'Talk', [720, 486], [18, -65]),
      hotspot('dock-lantern', 'River lantern', 842, 290, 40, 'Look', [808, 476], [32, -40]),
      hotspot('pond', 'Koi pond', 1051, 485, 62, 'Look', [985, 468], [36, 49]),
      hotspot('rope', 'Ferry rope', 213, 467, 47, 'Look', [267, 469], [-16, -39]),
      hotspot('bridge-path', 'Moon Bridge', 1151, 352, 46, 'Go', [1116, 438], [3, -38]),
    ],
  },
  workshop: {
    name: 'Lantern Workshop', subtitle: 'Kiri · Upper room', spawn: [313, 494], ground: [82, 1188, 428, 511],
    hotspots: [
      hotspot('dock-door', 'Back to dock', 150, 324, 53, 'Go', [218, 488], [0, -60]),
      hotspot('workbench', 'Workbench', 628, 395, 42, 'Look', [557, 492], [28, 51]),
      hotspot('oil-flask', 'Oil flask', 525, 345, 25, 'Take', [502, 480], [-26, -37]),
      hotspot('wick-spool', 'Wick spool', 606, 367, 22, 'Take', [567, 478], [8, -39]),
      hotspot('paper-crane', 'Paper crane', 735, 355, 27, 'Take', [722, 476], [8, -37]),
      hotspot('rack', 'Lantern rack', 939, 242, 61, 'Look', [964, 473], [7, -69]),
      hotspot('window', 'River window', 657, 209, 50, 'Look', [655, 475], [0, -62]),
    ],
  },
  bridge: {
    name: 'Moon Bridge', subtitle: 'Mist River · Near bank', spawn: [357, 473], ground: [105, 1177, 390, 510],
    hotspots: [
      hotspot('dock-path', 'Back to Kiri', 126, 437, 47, 'Go', [154, 466], [9, -36]),
      hotspot('rod', 'Fishing rod', 422, 341, 32, 'Look', [375, 459], [4, -33]),
      hotspot('tobi', 'Tobi', 525, 401, 43, 'Talk', [461, 471], [2, -61]),
      hotspot('bridge-lantern', 'Bridge lantern', 663, 280, 39, 'Look', [652, 455], [12, -35]),
      hotspot('reflection', 'Moon reflection', 895, 315, 40, 'Look', [826, 431], [6, -42]),
      hotspot('crane-shrine', 'Crane shrine', 996, 427, 35, 'Look', [948, 460], [10, -47]),
      hotspot('bridge-crossing', 'Tide Shrine', 1124, 307, 52, 'Go', [1075, 422], [0, -44]),
    ],
  },
  shrine: {
    name: 'Shrine of the Tide', subtitle: 'Mist River · Far bank', spawn: [302, 476], ground: [100, 1177, 407, 518],
    hotspots: [
      hotspot('bridge-exit', 'Moon Bridge', 151, 442, 41, 'Go', [169, 478], [4, -38]),
      hotspot('shrine-lantern', 'Shrine lantern', 406, 281, 41, 'Look', [376, 470], [0, -40]),
      hotspot('stone-moon', 'Moon stone', 521, 390, 24, 'Ring', [495, 482], [-30, -42]),
      hotspot('stone-crane', 'Crane stone', 615, 387, 23, 'Ring', [606, 475], [4, -53]),
      hotspot('stone-tide', 'Tide stone', 712, 402, 24, 'Ring', [765, 484], [14, -35]),
      hotspot('bowl', 'Offering bowl', 812, 426, 32, 'Look', [797, 491], [14, 49]),
      hotspot('ferryman', 'Ferryman', 947, 379, 47, 'Talk', [882, 485], [18, -69]),
    ],
  },
};

const itemAt = {
  'oil-flask': ITEM.OIL,
  'wick-spool': ITEM.WICK,
  'paper-crane': ITEM.CRANE,
};

const lanternFlags = {
  'dock-lantern': ['dockLanternLit', 'The dock light throws a path toward Moon Bridge.'],
  'bridge-lantern': ['bridgeLanternLit', 'The bridge lantern catches. The river is bright enough to cross.'],
  'shrine-lantern': ['shrineLanternLit', 'The third flame reaches across the channel. There’s a shore on both sides again.'],
};

const route = {
  door: SCENE.WORKSHOP,
  'dock-door': SCENE.DOCK,
  'bridge-path': SCENE.BRIDGE,
  'dock-path': SCENE.DOCK,
  'bridge-crossing': SCENE.SHRINE,
  'bridge-exit': SCENE.BRIDGE,
};

const arrival = {
  'dock-door': [443, 481],
  'dock-path': [1087, 453],
  'bridge-exit': [1045, 436],
};

export function createWorld(seed = 1) {
  return {
    seed, screen: 'title', scene: SCENE.DOCK, tick: 0, playedTicks: 0, won: false,
    rin: { x: 648, y: 491, facing: 1, walk: null },
    flags: {
      teaMade: false, maraTeaGiven: false, bellOrderKnown: false, doorUnlocked: false,
      wickOiled: false, flameMade: false, dockLanternLit: false, tobiCraneGiven: false,
      bridgeLowered: false, bridgeLanternLit: false, coinFound: false, shrineLanternLit: false,
      ferrymanMet: false, coinOffered: false, bellRung: false,
    },
    inventory: [ITEM.CUP, ITEM.FLINT], taken: [], lit: [], solved: [], selection: null,
    bellProgress: 0, lastBell: null, dawnTick: null, dialogue: null, notes: [], panel: null,
    hover: null, focus: null, shot: null, muted: false, events: [],
  };
}

export function restart(state) {
  const { seed, muted } = state;
  Object.assign(state, createWorld(seed), { muted, screen: 'play' });
}

export function teleport(state, scene, position = SCENES[scene]?.spawn) {
  if (!Object.hasOwn(SCENES, scene)) return false;
  state.scene = scene;
  state.rin = { x: position[0], y: position[1], facing: 1, walk: null };
  state.dialogue = null;
  state.hover = null;
  state.focus = null;
  return true;
}

export const hotspotById = (state, id) => SCENES[state.scene].hotspots.find(spot => spot.id === id);
export const presentHotspots = state => SCENES[state.scene].hotspots.filter(spot => !state.taken.includes(spot.id));

export function actionVerb(state, spot) {
  if (state.selection) return 'Use';
  if (spot.id === 'door' && !state.flags.doorUnlocked) return 'Look';
  return spot.verb;
}

function remember(state, note) {
  if (!state.notes.includes(note)) state.notes.push(note);
}

function speak(state, nodes) {
  state.dialogue = { nodes, index: 0, started: state.tick };
  return true;
}

function narrate(state, text) {
  return speak(state, [{ speaker: 'Rin', text }]);
}

export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  const next = state.dialogue.index + 1;
  if (next === state.dialogue.nodes.length) {
    state.dialogue = null;
  } else {
    state.dialogue.index = next;
    state.dialogue.started = state.tick;
  }
  return true;
}

function solve(state, id) {
  if (!state.solved.includes(id)) state.solved.push(id);
}

function sound(state, event) {
  state.events.push(event);
}

function exchange(state, remove, add) {
  const index = state.inventory.indexOf(remove[0]);
  state.inventory = state.inventory.filter(id => !remove.includes(id));
  if (add && !state.inventory.includes(add)) state.inventory.splice(Math.max(index, 0), 0, add);
}

function pickup(state, item) {
  if (state.inventory.includes(item)) return;
  state.inventory.push(item);
  sound(state, 'pickup');
}

export function combineItems(state, first, second) {
  if (!state.inventory.includes(first) || !state.inventory.includes(second) || first === second) return false;
  state.selection = null;
  const pair = [first, second];
  if (pair.includes(ITEM.OIL) && pair.includes(ITEM.WICK)) {
    exchange(state, [ITEM.OIL, ITEM.WICK], ITEM.OILED);
    state.flags.wickOiled = true;
    sound(state, 'pickup');
    return narrate(state, 'The cotton drinks up the oil. Now a little spark should hold.');
  }
  if (pair.includes(ITEM.FLINT) && pair.includes(ITEM.OILED)) {
    exchange(state, [ITEM.OILED], ITEM.FLAME);
    state.flags.flameMade = true;
    solve(state, 'first-flame');
    sound(state, 'light');
    return narrate(state, 'The spark catches. I close the carrying lantern around the First Flame.');
  }
  return speak(state, refusePair(first, second));
}

export function selectItem(state, id) {
  if (state.screen !== 'play' || state.panel || state.shot || !state.inventory.includes(id)) return false;
  state.rin.walk = null;
  if (state.selection && state.selection !== id) return combineItems(state, state.selection, id);
  state.selection = state.selection === id ? null : id;
  sound(state, 'click');
  return true;
}

function useItem(state, item, spot) {
  const { id } = spot;
  const f = state.flags;
  if (item === ITEM.CUP && id === 'kettle') {
    if (f.maraTeaGiven) return narrate(state, 'Mara has her tea. I’ll keep my cup empty in the satchel for the crossing.');
    exchange(state, [ITEM.CUP], ITEM.TEA);
    f.teaMade = true;
    solve(state, 'tea');
    sound(state, 'pickup');
    return narrate(state, 'Hot jasmine tea. I cup my hands around it and carry it to Mara.');
  }
  if (item === ITEM.TEA && id === 'mara' && !f.maraTeaGiven) {
    exchange(state, [ITEM.TEA], ITEM.CUP);
    pickup(state, ITEM.KEY);
    f.maraTeaGiven = true;
    f.bellOrderKnown = true;
    solve(state, 'mara');
    remember(state, `Mara’s bell song · ${BELL_SONG}`);
    return speak(state, gifts.tea);
  }
  if (item === ITEM.KEY && id === 'door') {
    if (!f.doorUnlocked) {
      f.doorUnlocked = true;
      solve(state, 'workshop');
      sound(state, 'pickup');
    }
    return teleport(state, SCENE.WORKSHOP);
  }
  if (item === ITEM.CRANE && id === 'tobi') {
    if (f.tobiCraneGiven) return narrate(state, 'Tobi entrusted the crane to me. I’ll carry it to the far bank for him.');
    f.tobiCraneGiven = true;
    f.bridgeLowered = true;
    pickup(state, ITEM.HOOK);
    solve(state, 'tobi');
    remember(state, 'Tobi lowered the bridge. His hook can reach the coin in Kiri’s koi pond.');
    return speak(state, gifts.crane);
  }
  if (item === ITEM.FLAME && Object.hasOwn(lanternFlags, id)) {
    if (id === 'bridge-lantern' && !f.tobiCraneGiven) {
      return narrate(state, 'Tobi’s line is wrapped around the lantern. I’ll wait for him to clear it before I bring fire near it.');
    }
    if (state.lit.includes(id)) return narrate(state, `The ${spot.label.toLowerCase()} is already burning steadily.`);
    state.lit.push(id);
    const [flag, text] = lanternFlags[id];
    f[flag] = true;
    solve(state, id);
    sound(state, 'light');
    return narrate(state, text);
  }
  if (item === ITEM.HOOK && id === 'pond') {
    if (f.coinFound) return narrate(state, 'The hook comes up clean. I already fished the coin out of this pool.');
    f.coinFound = true;
    pickup(state, ITEM.COIN);
    solve(state, 'coin');
    return narrate(state, 'The hook catches a loop of thread. An old ferry coin comes up dripping.');
  }
  if (item === ITEM.COIN && id === 'bowl' && !f.coinOffered) {
    exchange(state, [ITEM.COIN]);
    f.coinOffered = true;
    f.ferrymanMet = true;
    solve(state, 'offering');
    sound(state, 'pickup');
    return speak(state, gifts.coin);
  }
  return speak(state, refuse(item, id));
}

function ringStone(state, stone) {
  state.lastBell = { stone, tick: state.tick };
  sound(state, stone);
  if (!state.flags.coinOffered) return narrate(state, 'The note drifts out over the water. The Ferryman needs a coin in the bowl before he can answer.');
  if (state.lit.length !== LANTERNS.length) return narrate(state, 'The note fades downriver. The ferry needs all three lanterns before it can cross.');
  if (BELL_ORDER[state.bellProgress] !== stone) {
    state.bellProgress = 0;
    return narrate(state, state.flags.bellOrderKnown
      ? 'The notes fall quiet. Mara sang “moon first, then crane, then tide.” Start again at the moon.'
      : 'The notes fall quiet. The moon is the first thing you see on the river. Start there.');
  }
  state.bellProgress++;
  if (state.bellProgress < BELL_ORDER.length) return true;
  state.flags.bellRung = true;
  solve(state, 'bell');
  state.won = true;
  state.dawnTick = state.tick;
  state.screen = 'win';
  sound(state, 'dawn');
  return speak(state, gifts.dawn);
}

export function interact(state, id, { look = false, item = state.selection } = {}) {
  const spot = hotspotById(state, id);
  if (state.screen !== 'play' || !spot || state.taken.includes(id)) return false;
  if (Math.abs(spot.x - state.rin.x) > 2) state.rin.facing = Math.sign(spot.x - state.rin.x);
  state.selection = null;
  if (look) return speak(state, examine(id, state));
  if (item && state.inventory.includes(item)) return useItem(state, item, spot);
  if (spot.verb === 'Talk') {
    if (id === 'ferryman') state.flags.ferrymanMet = true;
    return speak(state, talk(id, state));
  }
  if (spot.verb === 'Take') {
    state.taken.push(id);
    pickup(state, itemAt[id]);
    return speak(state, examine(id, state));
  }
  if (spot.verb === 'Ring') return ringStone(state, id.slice('stone-'.length));
  if (Object.hasOwn(route, id)) {
    if (id === 'door' && !state.flags.doorUnlocked) return speak(state, examine(id, state));
    if (id === 'bridge-path' && !state.flags.dockLanternLit) return narrate(state, 'The reeds hide the footing. I need the dock light to see the path to the near bank.');
    if (id === 'bridge-crossing' && !state.flags.bridgeLowered) return speak(state, examine(id, state));
    return teleport(state, route[id], arrival[id]);
  }
  return speak(state, examine(id, state));
}

export function walkTo(state, x, y, target = null) {
  if (state.screen !== 'play' || state.panel || !Number.isFinite(x) || !Number.isFinite(y)) return false;
  const { rin } = state;
  const distance = Math.hypot(x - rin.x, y - rin.y);
  if (Math.abs(x - rin.x) > 2) rin.facing = Math.sign(x - rin.x);
  if (distance < 3) {
    rin.walk = null;
    if (target) interact(state, target.id, target);
  } else {
    rin.walk = {
      x, y, target, fromX: rin.x, fromY: rin.y, elapsed: 0,
      duration: Math.round(Math.min(31, Math.max(8, distance / 14))),
    };
  }
  return true;
}

export function targetHotspot(state, id, look = false) {
  if (state.screen !== 'play' || state.panel || state.shot) return false;
  const spot = presentHotspots(state).find(candidate => candidate.id === id);
  if (!spot) return false;
  state.dialogue = null;
  const [x, y] = spot.feet;
  const reach = state.scene === 'bridge' && !state.flags.bridgeLowered ? Math.min(x, 742) : x;
  return walkTo(state, reach, y, { id, item: state.selection, look });
}

export function updateWorld(state) {
  state.tick++;
  if (state.screen !== 'play' || state.panel || state.shot) return;
  state.playedTicks++;
  const { rin } = state;
  const walk = rin.walk;
  if (!walk) return;
  const fraction = ++walk.elapsed / walk.duration;
  const t = fraction * fraction * (3 - 2 * fraction);
  rin.x = walk.fromX + (walk.x - walk.fromX) * t;
  rin.y = walk.fromY + (walk.y - walk.fromY) * t;
  if (fraction >= 1) {
    rin.walk = null;
    if (walk.target) interact(state, walk.target.id, walk.target);
  }
}

export function snapshot(state) {
  return {
    screen: state.screen, scene: state.scene, flags: { ...state.flags },
    inventory: [...state.inventory], dialogueOpen: Boolean(state.dialogue),
    won: state.won, lit: [...state.lit], bellProgress: state.bellProgress,
    solved: [...state.solved], selection: state.selection,
  };
}
