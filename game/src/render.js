import { BELL_ORDER, HEIGHT, ITEM, ITEM_LABEL, LANTERNS, PALETTE, PUZZLE_COUNT, TICK_RATE, UI, WIDTH, WORLD_HEIGHT } from './config.js';
import { drawFerryman, drawLantern, drawMara, drawRin, drawTobi } from './figures.js';
import { drawItem } from './icons.js';
import { glow, gradient, oval, shape, softBrush, stroke, wash } from './paint.js';
import { bellStone, ferry, kettle, offeringBowl, paintBackground } from './scenery.js';
import { actionVerb, presentHotspots, SCENES } from './world.js';

const serif = 'Georgia, "Times New Roman", serif';
const sans = 'Arial, sans-serif';
const mono = '"Courier New", monospace';
const cream = PALETTE.cream;
const gold = PALETTE.gold;

function text(ctx, content, x, y, size, color = cream, family = sans, align = 'left', spacing = 0) {
  ctx.font = size + ' ' + family;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.letterSpacing = spacing + 'px';
  ctx.fillText(content, x, y);
  ctx.letterSpacing = '0px';
}

function small(ctx, content, x, y, color = gold, align = 'left', size = 11) {
  text(ctx, content, x, y, 'bold ' + size + 'px', color, mono, align, 1.45);
}

function rect(ctx, bounds, fill, edge, radius = 3) {
  ctx.beginPath();
  ctx.roundRect(...bounds, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function glyph(ctx, x, y, name, color, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  if (name === 'talk') {
    stroke(ctx, color, 1.1, [[-5, -3], [5, -3], [5, 3], [0, 3], [-3, 6], [-3, 3], [-5, 3], [-5, -3]]);
    for (let i = -2; i <= 2; i += 2) oval(ctx, i, 0, 0.55, 0.55, color);
  } else if (name === 'go') {
    stroke(ctx, color, 1.25, [[-5, 0], [5, 0], [1, -3]]);
    stroke(ctx, color, 1.25, [[5, 0], [1, 3]]);
  } else if (name === 'take') {
    stroke(ctx, color, 1.2, [[0, -5], [0, 3], [-3, 0]]);
    stroke(ctx, color, 1.2, [[0, 3], [3, 0]]);
    stroke(ctx, color, 1.2, [[-5, 4], [-5, 6], [5, 6], [5, 4]]);
  } else if (name === 'ring') {
    stroke(ctx, color, 1.2, [[-4, 2], [-2, -4], [2, -4], [4, 2], [-4, 2]]);
    oval(ctx, 0, 4, 1.1, 1.1, color);
  } else if (name === 'use') {
    shape(ctx, null, [[0, -5], [5, 0], [0, 5], [-5, 0]], color, 1.1);
    oval(ctx, 0, 0, 1.1, 1.1, color);
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    oval(ctx, 0, 0, 1.5, 1.5, color);
  }
  ctx.restore();
}

function motif(ctx, x, y, color) {
  shape(ctx, null, [[x, y - 14], [x + 13, y], [x, y + 14], [x - 13, y]], color, 0.85);
  stroke(ctx, color, 1.05, [[x - 7, y], [x - 4, y - 5], [x + 4, y - 5], [x + 7, y], [x + 4, y + 5], [x - 4, y + 5], [x - 7, y]]);
  stroke(ctx, color, 0.9, [[x, y - 5], [x, y + 5]]);
}

function sceneFrame(ctx, dawn) {
  const darken = gradient(ctx, 0, 0, 0, 162, [[0, dawn ? '#2a2138c7' : '#141321dc'],
    [0.53, dawn ? '#34213845' : '#19172275'], [1, 'transparent']]);
  ctx.fillStyle = darken;
  ctx.fillRect(0, 0, WIDTH, 162);
  wash(ctx, 0, 475, WIDTH, WORLD_HEIGHT - 475, ['#15131f00', '#1614225e', '#151320c9']);
  ctx.strokeStyle = '#f1c69b47';
  ctx.lineWidth = 1;
  ctx.strokeRect(15.5, 15.5, 1249, 602);
  for (const [x, dx] of [[15.5, 1], [1264.5, -1]]) {
    for (const [y, dy] of [[15.5, 1], [617.5, -1]]) {
      stroke(ctx, '#e6ba86b0', 1.25, [[x, y + dy * 13], [x, y], [x + dx * 13, y]]);
    }
  }
}

function task(state) {
  const f = state.flags;
  if (state.won) return 'The crossing is open';
  if (!f.maraTeaGiven) return 'Warm Mara’s hands';
  if (!f.flameMade) return 'Make a flame to carry';
  if (!f.dockLanternLit) return 'Light the dock lantern';
  if (!f.tobiCraneGiven) return 'Find Tobi on Moon Bridge';
  if (!f.bridgeLanternLit) return 'Light the bridge lantern';
  if (!f.coinFound) return 'Hook the coin at Kiri';
  if (!f.shrineLanternLit) return 'Light the shrine lantern';
  if (!f.coinOffered) return 'Offer the old ferry coin';
  return 'Play the bell song';
}

function header(ctx, state) {
  motif(ctx, 55, 48, '#f6c98bc9');
  small(ctx, 'THE LANTERN OF LOST TIDES', 78, 51, '#f4d2a8');
  text(ctx, SCENES[state.scene].name, 42, 100, '47px', cream, serif);
  text(ctx, SCENES[state.scene].subtitle, 46, 122, 'italic 15px', '#e4c1b3', serif);

  rect(ctx, [950, 33, 235, 74], '#1e1a2ad8', '#f2c99b50', 4);
  small(ctx, 'RIVER LANTERNS', 966, 53, '#dbba9f');
  LANTERNS.forEach((id, i) => {
    const x = 1123 + i * 20;
    const lit = state.lit.includes(id);
    if (lit) glow(ctx, x, 49, 14, '#ffbd708a');
    shape(ctx, lit ? '#f6c98b' : '#2c2938', [[x, 44], [x + 4.5, 49], [x, 54], [x - 4.5, 49]],
      lit ? '#ffe1ab' : '#9f8086', 1);
  });
  text(ctx, task(state), 966, 84, '20px', cream, serif);
  if (!state.shot && state.screen === 'play') {
    rect(ctx, UI.menu, '#211b2bc9', '#f0c99963', 4);
    for (const offset of [-5, 0, 5]) stroke(ctx, gold, 1.3, [[1214, 53 + offset], [1228, 53 + offset]]);
  }
}

function drawGuide(ctx, state) {
  if (state.won) return;
  if (state.selection) {
    const x = 1216;
    small(ctx, 'USING', x, 578, '#f3bf88', 'right');
    text(ctx, ITEM_LABEL[state.selection], x, 601, 'italic 20px', cream, serif, 'right');
  } else if (!state.shot && !state.dialogue) {
    small(ctx, 'TAB TO FIND HOTSPOTS', 1216, 601, '#dac1b4', 'right', 10);
  }
}

export function labelPosition(spot) {
  return [spot.x + spot.tag[0], spot.y + spot.tag[1]];
}

function drawSpot(ctx, state, spot) {
  const focused = spot.id === state.focus || spot.id === state.hover;
  const labeled = focused || state.shot;
  const verb = actionVerb(state, spot);
  const opacity = focused ? 1 : labeled ? 0.92 : 0.58;
  const color = focused ? '#ffdeb1' : '#f3c994';
  const x = spot.x;
  const y = spot.y;
  const radius = focused ? 12.5 + Math.sin(state.tick * 0.14) * 1.5 : 9;

  ctx.save();
  ctx.globalAlpha = opacity;
  if (labeled) glow(ctx, x, y, focused ? 47 : 33, focused ? '#ffd48b56' : '#f8cd9942');
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#251e30c7';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = focused ? 1.65 : 0.85;
  ctx.stroke();
  glyph(ctx, x, y, verb.toLowerCase(), color, focused ? 1 : 0.75);

  if (labeled) {
    const [lx, ly] = labelPosition(spot);
    const verbs = { Talk: 'Talk to', Look: 'Look at', Go: 'Go to', Open: 'Open', Ring: 'Ring', Take: 'Take' };
    const action = state.selection ? 'Use ' + ITEM_LABEL[state.selection] + ' here' : verbs[verb] + ' ' + spot.label;
    const label = !state.shot && focused ? action : spot.label;
    ctx.font = 'bold 12px ' + sans;
    const width = ctx.measureText(label).width + 23;
    const shift = ly < y ? 12 : -12;
    stroke(ctx, '#e6bb897e', 0.8, [[x, y - Math.sign(y - ly) * radius], [lx, ly + shift]]);
    rect(ctx, [lx - width / 2, ly - 11, width, 22], '#211b2ce8', focused ? '#f9d6aa' : '#dcb58a95', 3);
    text(ctx, label, lx, ly + 4.2, 'bold 12px', focused ? '#fff0cc' : '#f8dfbd', sans, 'center');
  }
  ctx.restore();
}

function drawEffects(ctx, state) {
  const time = state.tick;
  if (state.scene !== 'workshop') {
    for (let i = 0; i < 31; i++) {
      const x = (i * 143.81 + time * (0.1 + i % 4 * 0.037)) % WIDTH;
      const y = 156 + (i * 49.07) % 346 + Math.sin(time * 0.018 + i) * 9;
      const alpha = 0.16 + (1 + Math.sin(time * 0.055 + i * 2.2)) * 0.14;
      ctx.globalAlpha = alpha;
      oval(ctx, x, y, i % 7 === 0 ? 1.6 : 0.88, 0.72, '#ffe4b3');
    }
    ctx.globalAlpha = 1;
    const beams = { dock: [982, 339], bridge: [900, 315], shrine: [1040, 330] };
    const [cx, cy] = beams[state.scene];
    for (let i = 0; i < 22; i++) {
      const oscillation = Math.sin(time * 0.032 + i * 4.17);
      const x = cx + Math.sin(i * 2.617) * (16 + i * 5) + oscillation * 4;
      const y = cy + i * 2.7;
      ctx.globalAlpha = 0.25 + oscillation * 0.15;
      stroke(ctx, '#ffd9b2', 0.9, [[x, y], [x + 3 + i % 6 * 2, y]]);
    }
    ctx.globalAlpha = 1;
  }
}

function cast(ctx, state) {
  const { scene, flags, tick } = state;
  const lit = id => state.lit.includes(id);
  const take = id => !state.taken.includes(id);

  if (scene === 'dock') {
    kettle(ctx, 517, 392, tick);
    drawLantern(ctx, 842, 290, 1.02, lit('dock-lantern'), tick);
    drawMara(ctx, 650, 483);
  } else if (scene === 'workshop') {
    if (take('oil-flask')) drawItem(ctx, ITEM.OIL, 525, 346, 1.75);
    if (take('wick-spool')) drawItem(ctx, ITEM.WICK, 606, 365, 1.48);
    if (take('paper-crane')) drawItem(ctx, ITEM.CRANE, 735, 355, 1.27);
  } else if (scene === 'bridge') {
    drawLantern(ctx, 663, 280, 1.02, lit('bridge-lantern'), tick);
    drawTobi(ctx, 526, 477);
  } else {
    if (state.won) {
      const crossing = Math.min(1, (tick - state.dawnTick) / 240);
      ferry(ctx, 1045 + 165 * crossing, 403 - 22 * crossing);
      drawLantern(ctx, 1000, 326, 0.29, true, tick);
      drawLantern(ctx, 1197, 346, 0.31, true, tick);
    }
    drawLantern(ctx, 406, 281, 1.1, lit('shrine-lantern'), tick);
    BELL_ORDER.forEach((id, i) => {
      const [x, y] = [[521, 390], [615, 387], [712, 402]][i];
      const ringing = state.lastBell?.stone === id && tick - state.lastBell.tick < 35;
      bellStone(ctx, x, y, id, ringing || i < state.bellProgress);
    });
    offeringBowl(ctx, 812, 426, flags.coinOffered);
    drawFerryman(ctx, 947, 475, flags.coinOffered, tick);
  }
  const { x, y, facing, walk } = state.rin;
  drawRin(ctx, x, y, facing, tick, Boolean(walk), state.inventory.includes(ITEM.FLAME));
  const pin = state.selection ? 'use' : null;
  if (pin && state.rin.walk?.target) {
    const { x: toX, y: toY } = state.rin.walk;
    oval(ctx, toX, toY + 1, 9, 2.7, '#ffe0a371');
  }
}

function wrap(ctx, content, width, font) {
  ctx.font = font;
  const lines = [''];
  for (const word of content.split(' ')) {
    const line = lines.at(-1);
    const candidate = line ? line + ' ' + word : word;
    if (line && ctx.measureText(candidate).width > width) lines.push(word);
    else lines[lines.length - 1] = candidate;
  }
  return lines;
}

function dialogue(ctx, state) {
  if (!state.dialogue) return;
  const { nodes, index, started } = state.dialogue;
  const node = nodes[index];
  const [x, y, w, h] = UI.dialogue;
  const fill = gradient(ctx, x, y, x + w, y + h, [[0, '#262033fb'], [1, '#171824ed']]);
  rect(ctx, UI.dialogue, fill, '#d7a67b99', 4);
  stroke(ctx, '#e9bc88', 2, [[x, y + 3], [x, y + h - 3]]);
  small(ctx, node.speaker.toUpperCase(), x + 22, y + 22, '#f7c58f', 'left', 12);
  const count = state.shot ? node.text.length : Math.max(1, Math.floor((state.tick - started) * 1.7));
  let shown = 0;
  const font = 'italic 23px';
  wrap(ctx, node.text, w - 45, font + ' ' + serif).forEach((line, i) => {
    text(ctx, line.slice(0, Math.max(0, count - shown)), x + 22, y + 51 + i * 25, font, cream, serif);
    shown += line.length + 1;
  });
  if (nodes.length > 1) {
    for (let i = 0; i < nodes.length; i++) {
      oval(ctx, x + w - 21 - (nodes.length - i - 1) * 10, y + 19, 2.1, 2.1, i === index ? gold : '#7a6778');
    }
  }
  if (!state.shot) small(ctx, 'ENTER ›', x + w - 16, y + h - 9, '#c5a5a4', 'right', 9);
}

function inventory(ctx, state) {
  wash(ctx, 0, WORLD_HEIGHT, WIDTH, HEIGHT - WORLD_HEIGHT, ['#252032', '#171824', '#111522']);
  stroke(ctx, '#d0a577a6', 1, [[0, WORLD_HEIGHT + 0.5], [WIDTH, WORLD_HEIGHT + 0.5]]);
  motif(ctx, 54, 665, '#d6a577d1');
  small(ctx, 'SATCHEL', 77, 663);
  text(ctx, state.inventory.length + ' objects', 77, 683, 'italic 14px', '#c7aeb0', serif);
  stroke(ctx, '#ad8a7b66', 1, [[156, 646], [156, 698]]);
  state.inventory.forEach((id, i) => {
    const x = UI.slotX + i * (UI.slotW + 6);
    const y = UI.slotY;
    const selected = id === state.selection;
    const slot = gradient(ctx, x, y, x, y + UI.slotH, [[0, selected ? '#684b49' : '#332a3b'], [1, selected ? '#3e303a' : '#252435']]);
    rect(ctx, [x, y, UI.slotW, UI.slotH], slot, selected ? '#f8d4a3' : '#7f657380', 3);
    small(ctx, String(i + 1), x + 8, y + 14, selected ? '#fdd69f' : '#ba9baa', 'left', 10);
    drawItem(ctx, id, x + 50, y + 19, 0.92, state.tick);
    text(ctx, ITEM_LABEL[id], x + 50, y + 45, 'bold 11px', selected ? '#ffeac7' : '#e5cfc4', sans, 'center', 0.15);
  });

  if (state.screen === 'play') {
    const [x, y, w, h] = UI.journal;
    rect(ctx, UI.journal, '#262334', '#8e717e91', 3);
    stroke(ctx, '#d9b18e', 1.15, [[x + 15, y + 17], [x + 23, y + 15], [x + 31, y + 18],
      [x + 31, y + 33], [x + 23, y + 30], [x + 15, y + 32], [x + 15, y + 17]]);
    stroke(ctx, '#d9b18e', 1.15, [[x + 23, y + 16], [x + 23, y + 30]]);
    small(ctx, 'JOURNAL', x + 42, y + 21, '#f1c591');
    text(ctx, state.notes.length === 1 ? '1 clue' : state.notes.length + ' clues', x + 42, y + 37, 'italic 13px', '#cdb0b2', serif);
    rect(ctx, [x + w - 33, y + 15, 18, 19], '#211e2b', '#a7878b90', 2);
    small(ctx, 'J', x + w - 24, y + 29, '#ecd0b0', 'center', 10);
  }
}

function title(ctx) {
  ctx.fillStyle = gradient(ctx, 0, 0, 970, 300, [[0, '#171527'], [0.47, '#181629e9'], [1, '#20172e04']]);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = '#ebbb8966';
  ctx.lineWidth = 1;
  ctx.strokeRect(23.5, 23.5, 1233, 673);
  motif(ctx, 76, 144, gold);
  small(ctx, 'A MIST RIVER ADVENTURE', 101, 148);
  text(ctx, 'The Lantern', 57, 245, '90px', cream, serif);
  text(ctx, 'of Lost Tides', 61, 334, 'italic 85px', '#ffcb9a', serif);
  stroke(ctx, '#f6c98b91', 1, [[64, 369], [440, 369]]);
  text(ctx, 'At dusk the river lights go out.', 66, 409, 'italic 24px', '#edccbb', serif);
  text(ctx, 'Bring the ferry home before dawn.', 66, 442, 'italic 24px', '#edccbb', serif);
  rect(ctx, UI.start, '#dfaa7c', '#ffe0b5', 4);
  small(ctx, 'BEGIN', 88, 521, '#3d293a', 'left', 14);
  glyph(ctx, 268, 517, 'go', '#3d293a', 1.65);
  small(ctx, 'PRESS ENTER', 66, 571, '#cfafa8', 'left', 10);
}

function win(ctx, state) {
  const x = 743, y = 493, width = 493, height = 122;
  rect(ctx, [x, y, width, height], gradient(ctx, x, y, x + width, y + height,
    [[0, '#45314aee'], [1, '#252035f9']]), '#f6cc95b8', 4);
  small(ctx, 'FERRY SERVICE RESTORED', x + 20, y + 21, '#f4c995', 'left', 10);
  text(ctx, 'Dawn on the Mist River', x + 18, y + 60, '37px', '#ffe1b7', serif);
  const seconds = Math.floor(state.playedTicks / TICK_RATE);
  const duration = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  small(ctx, state.solved.length + '/' + PUZZLE_COUNT + ' PUZZLES  ·  ' + duration, x + 21, y + 88, '#edc4a8');
  small(ctx, 'ENTER TO PLAY AGAIN', x + width - 20, y + 105, '#e5b78f', 'right', 9);
}

function panel(ctx, state) {
  if (!state.panel) return;
  ctx.fillStyle = '#120f1eaf';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rect(ctx, UI.card, '#251f31', '#dcb184a5', 5);
  rect(ctx, UI.panelClose, '#31283b', '#aa849280', 3);
  text(ctx, '×', 820, 216, '25px', gold, serif, 'center');
  const heading = { menu: 'A quiet moment', journal: 'Rin’s journal', help: 'Along the river' };
  text(ctx, heading[state.panel], 457, 254, '38px', cream, serif);
  stroke(ctx, '#a8837f94', 1, [[458, 275], [821, 275]]);

  if (state.panel === 'menu') {
    const labels = ['Restart', state.muted ? 'Unmute sound' : 'Mute sound', 'Help'];
    labels.forEach((label, i) => {
      const button = UI.menuButtons[i];
      rect(ctx, button, '#392d42', '#ad899ba0', 3);
      text(ctx, label, button[0] + 16, button[1] + 29, '20px', cream, serif);
      glyph(ctx, button[0] + button[2] - 20, button[1] + 23, 'go', gold);
    });
    small(ctx, 'ESC TO RETURN', 461, 491, '#d2a9a6');
  } else if (state.panel === 'journal') {
    if (!state.notes.length) text(ctx, 'No clues recorded yet.', 461, 319, 'italic 18px', '#e8c8b8', serif);
    state.notes.forEach((note, i) => {
      const y = 313 + i * 83;
      motif(ctx, 467, y - 4, '#d7ae8f');
      wrap(ctx, note, 325, '18px ' + serif).forEach((line, j) => {
        text(ctx, line, 489, y + j * 23, '18px', '#f2dbc5', serif);
      });
    });
    small(ctx, 'J OR ESC TO CLOSE', 461, 491, '#d2a9a6');
  } else {
    const controls = [
      'Click a ring to walk up and interact.',
      'Choose an item, then a target or another item.',
      'Right-click a hotspot to examine it.',
      'Tab finds hotspots. Enter or Space acts.',
      'Keys 1–8 pick items. J opens the journal.',
      'M toggles sound. Esc opens the menu.',
    ];
    controls.forEach((line, i) => text(ctx, line, 461, 309 + i * 27, '16px', '#edcdbc', sans));
    small(ctx, 'ESC TO CLOSE', 461, 491, '#d2a9a6');
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const painting = document.createElement('canvas');
  painting.width = WIDTH;
  painting.height = HEIGHT;
  const backdrop = painting.getContext('2d', { alpha: false });
  let previous = '';

  return state => {
    const key = [state.seed, state.scene, state.flags.bridgeLowered, state.flags.flameMade, state.won].join(':');
    if (key !== previous) {
      paintBackground(backdrop, state);
      previous = key;
    }
    ctx.drawImage(painting, 0, 0);
    drawEffects(ctx, state);
    if (state.screen === 'title') return title(ctx);
    cast(ctx, state);
    sceneFrame(ctx, state.won);
    header(ctx, state);
    if (!state.won) {
      const spots = presentHotspots(state);
      spots.filter(spot => spot.id !== state.hover && spot.id !== state.focus).forEach(spot => drawSpot(ctx, state, spot));
      spots.filter(spot => spot.id === state.hover || spot.id === state.focus).forEach(spot => drawSpot(ctx, state, spot));
    }
    drawGuide(ctx, state);
    dialogue(ctx, state);
    inventory(ctx, state);
    if (state.won) win(ctx, state);
    panel(ctx, state);
  };
}
