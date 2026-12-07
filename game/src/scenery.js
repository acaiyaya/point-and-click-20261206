import { HEIGHT, WIDTH } from './config.js';
import { drawLantern } from './figures.js';
import { glow, gradient, mist, oval, paperTexture, scumble, shape, softBrush, stroke, wash, waterShimmer } from './paint.js';
import { pick, range, seededLayer } from './rng.js';

const dusk = {
  sky: ['#24253e', '#493a57', '#a86576', '#dc927f', '#e4a38a'],
  water: { base: ['#85576c', '#453c59', '#253346', '#212e3d'], haze: '#f4a58491',
    reflection: ['#e3a589', '#f7ba94', '#b88187', '#ffcf9c'], waves: ['#8b667a', '#aa7687', '#625670', '#2d364c'] },
  peaks: ['#9c6a7d', '#734f6a', '#4a3e59'],
};
const night = {
  sky: ['#182037', '#28344d', '#4d546c', '#89839a', '#b6989c'],
  water: { base: ['#656983', '#384866', '#25374e', '#172936'], haze: '#d6c6bf81',
    reflection: ['#ded1b9', '#a8b6be', '#7f97ac', '#e8d9c0'], waves: ['#8393a3', '#666e8a', '#465976', '#243548'] },
  peaks: ['#726b86', '#514e6d', '#353e58'],
};
const sunrise = {
  sky: ['#646782', '#aa8291', '#e8a58e', '#ffcb9d', '#ffe1ac'],
  water: { base: ['#d79b8a', '#977084', '#625971', '#3f4d61'], haze: '#ffce94b5',
    reflection: ['#fbd3a0', '#edb393', '#cda0a1', '#fff2be'], waves: ['#b0848f', '#a47b8a', '#78697c', '#434b67'] },
  peaks: ['#b18a92', '#957485', '#5b536f'],
};

function mountain(ctx, random, x, y, width, height, color, haze) {
  const points = [[x, y]];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const ridge = Math.sin(Math.PI * t) * (0.82 + Math.sin(t * 24) * 0.11 + random() * 0.12);
    points.push([x + t * width, y - ridge * height]);
  }
  points.push([x + width, y + 17], [x, y + 17]);
  shape(ctx, color, points);
  ctx.save();
  ctx.clip();
  scumble(ctx, random, [x, y - height, width, height], 220, ['#ffe1c018', '#160f3016'],
    [4, 24], -0.33);
  softBrush(ctx, x + width * 0.5, y + 6, width * 0.6, height * 0.24, haze);
  ctx.restore();
}

function celestial(ctx, random, x, y, radius, moon) {
  glow(ctx, x, y, radius * 3.6, moon ? '#d6d7ca62' : '#ffb079a0', 'transparent', 0.86);
  oval(ctx, x, y, radius, radius, gradient(ctx, x, y - radius, x, y + radius,
    [[0, moon ? '#f4e9d5' : '#ffe7b6'], [0.6, moon ? '#dedacd' : '#ffd19a'], [1, moon ? '#c2c4c5' : '#e59882']]));
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 23; i++) {
    softBrush(ctx, x + range(random, -radius, radius), y + range(random, -radius, radius),
      range(random, 6, 38), range(random, 2, 11), moon ? '#7f829935' : '#bb6e7f36');
  }
  scumble(ctx, random, [x - radius, y - radius, radius * 2, radius * 2], 88,
    moon ? ['#fff6d64d', '#afabb328'] : ['#ffefc664', '#e891822b'], [1, 7]);
  ctx.restore();
}

function landscape(ctx, random, tones, { lightX, lightY, radius, moon = false, banks = 'both' }) {
  wash(ctx, 0, 0, WIDTH, 342, tones.sky);
  softBrush(ctx, lightX, lightY + 70, 462, 126, moon ? '#c4a6a25e' : '#ffd298a5');
  celestial(ctx, random, lightX, lightY, radius, moon);
  for (let i = 0; i < 59; i++) {
    const y = range(random, 95, 292);
    softBrush(ctx, random() * WIDTH, y, range(random, 34, 235), range(random, 1.5, 8.2),
      pick(random, ['#fce0ca1d', '#deb6b126', '#241c3f28', '#ffbeaa29']));
  }
  for (let i = 0; i < 21; i++) {
    const x = random() * WIDTH;
    const y = range(random, 20, 189);
    if (Math.hypot(x - lightX, y - lightY) > radius + 10) oval(ctx, x, y, random() + 0.2, 0.65, '#ffe4bf94');
  }
  waterShimmer(ctx, random, 0, 291, WIDTH, 359, lightX, tones.water);
  mountain(ctx, random, -157, 300, 581, 192, tones.peaks[0], '#d8a4a285');
  mountain(ctx, random, 109, 306, 654, 117, tones.peaks[1], '#d8a4a287');
  mountain(ctx, random, 518, 303, 469, 70, tones.peaks[0], '#f7c1a357');
  mountain(ctx, random, 845, 303, 549, 132, tones.peaks[1], '#bf8e9c89');
  if (banks !== 'right') mountain(ctx, random, -262, 314, 674, 139, tones.peaks[2], '#be9eaa62');
  if (banks !== 'left') mountain(ctx, random, 1100, 308, 296, 101, tones.peaks[2], '#ab8b9c79');
  mist(ctx, random, 640, 309, 760, moon ? '#d4c8ce42' : '#f2bdad46', 34);
  scumble(ctx, random, [170, 315, 1080, 56], 222, ['#fee5ba31', '#231c4026', '#f2b9ac26'], [6, 49]);
}

function pine(ctx, random, x, y, size, colors, lean = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * lean, size);
  stroke(ctx, colors[0], 5, [[0, 0], [-3, -29], [4, -64], [7, -106]]);
  for (let j = 0; j < 7; j++) {
    const py = -31 - j * 11.7;
    const width = 38 - j * 4.3;
    const left = -width + range(random, -9, 4);
    const right = width + range(random, -4, 5);
    stroke(ctx, colors[0], 2.3, [[left, py - 6], [1, py + 1], [right, py - 13]]);
    for (let i = 0; i < 35; i++) {
      const px = range(random, left, right);
      const lift = Math.abs(px) * -0.2;
      stroke(ctx, pick(random, colors), range(random, 1.4, 3.1),
        [[px, py + lift], [px + range(random, -4, 4), py + lift - range(random, 2, 9)]]);
    }
  }
  ctx.restore();
}

function reeds(ctx, random, x, y, spread, size, colors, count = 44) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const root = x + range(random, -spread, spread);
    const base = y + range(random, -8, 9);
    const rise = size * range(random, 0.23, 1.22);
    const lean = range(random, -0.43, 0.72) * rise;
    const color = pick(random, colors);
    ctx.beginPath();
    ctx.moveTo(root, base);
    ctx.quadraticCurveTo(root + lean * 0.31, base - rise * 0.59, root + lean, base - rise);
    ctx.strokeStyle = color;
    ctx.lineWidth = range(random, 0.65, 2.35);
    ctx.stroke();
    if (i % 6 === 0) oval(ctx, root + lean, base - rise, 1.45, rise * 0.096, color, lean * 0.017);
  }
  ctx.restore();
}

function woodenDeck(ctx, random, points, bounds, colors, width = 16) {
  const [x, y, w, h] = bounds;
  shape(ctx, gradient(ctx, x, y, x + w * 0.14, y + h, [
    [0, colors[0]], [0.56, colors[1]], [1, colors[2]],
  ]), points, '#2a2334', 3);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < h / width + 2; i++) {
    const row = y + i * width;
    stroke(ctx, '#251f30aa', 2.1, [[x, row - 7], [x + w * 0.54, row + 2], [x + w, row - 3]]);
    stroke(ctx, '#f1b78d67', 1.1, [[x, row - 5], [x + w * 0.54, row + 4], [x + w, row - 1]]);
  }
  scumble(ctx, random, bounds, Math.round(w * h / 154),
    ['#e7ae8652', '#e18e7754', '#251c366b', '#211e3030', '#f9d5a12a'], [2, 42]);
  ctx.restore();
}

function roof(ctx, random, x, y, size, width = 560) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const points = [[0, 99], [71, 78], [134, 15], [180, 0], [width - 142, 10],
    [width - 84, 66], [width, 98], [width - 29, 111], [90, 106], [27, 113]];
  shape(ctx, gradient(ctx, 0, 0, 23, 112, [[0, '#534451'], [0.36, '#3c3a4f'], [0.78, '#2c3b4c'], [1, '#252d41']]), points, '#282336', 2);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 70; i++) {
    const a = i * width / 68;
    const ridge = width * 0.27 + i * width * 0.49 / 68;
    ctx.beginPath();
    ctx.moveTo(ridge - 10, -3);
    ctx.quadraticCurveTo((a + ridge) / 2, 63, a, 111);
    ctx.strokeStyle = i % 4 === 0 ? '#b0828383' : '#b8989137';
    ctx.lineWidth = i % 4 === 0 ? 2.1 : 1;
    ctx.stroke();
  }
  scumble(ctx, random, [0, 0, width, 116], 415, ['#bc8b7f6d', '#f2bca03b', '#12182f80', '#73909361'], [1, 13], -0.14);
  ctx.restore();
  stroke(ctx, '#a98280', 3.4, [[1, 99], [71, 78], [134, 15], [180, 0], [width - 142, 9], [width - 84, 66], [width - 1, 98]]);
  stroke(ctx, '#33232e', 10, [[1, 101], [57, 105], [163, 99], [width - 58, 106], [width - 8, 100]]);
  stroke(ctx, '#d294797d', 2.8, [[5, 101], [53, 105], [162, 99], [width - 56, 105], [width - 5, 100]]);
  stroke(ctx, '#d6aa91', 3, [[140, 13], [180, -3], [width - 143, 6]]);
  ctx.restore();
}

function lattice(ctx, x, y, w, h, tint) {
  glow(ctx, x + w * 0.55, y + h * 0.5, w * 1.05, tint ? '#fe9f535f' : '#8bb5bb4c');
  shape(ctx, gradient(ctx, x, y, x + w, y + h, [
    [0, tint ? '#b5735f' : '#364761'], [0.54, tint ? '#edab78' : '#7f8a9b'],
    [1, tint ? '#a35b53' : '#a3828d'],
  ]), [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#352635', 7);
  for (let i = 1; i < 5; i++) {
    const dx = x + w * i / 5;
    stroke(ctx, '#4f343d', 2.8, [[dx, y], [dx, y + h]]);
    stroke(ctx, '#ffcd9c6f', 0.9, [[dx + 2, y], [dx + 2, y + h]]);
  }
  for (let i = 1; i < 4; i++) {
    const py = y + h * i / 4;
    stroke(ctx, '#4f343d', 2.9, [[x, py], [x + w, py]]);
  }
  stroke(ctx, '#c68d76', 2.2, [[x - 4, y + h + 5], [x + w + 4, y + h + 5]]);
}

function lanternPost(ctx, x, y, floor, color = '#473744') {
  shape(ctx, color, [[x - 14, y - 38], [x - 6, y - 37], [x - 7, floor], [x - 20, floor + 3]], '#262637', 2);
  stroke(ctx, '#e1ac8887', 1.6, [[x - 14, y - 32], [x - 16, floor - 4]]);
  stroke(ctx, color, 6, [[x - 15, y - 28], [x + 11, y - 40], [x + 29, y - 35], [x + 29, y - 27]]);
  stroke(ctx, '#e1ac8887', 1.4, [[x - 15, y - 29], [x + 11, y - 42], [x + 29, y - 37]]);
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 38);
  ctx.quadraticCurveTo(x + 18, y + 37, x + 29, y + 6);
  ctx.strokeStyle = '#846960';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  oval(ctx, x - 14, floor + 2, 22, 5, '#211d2d82');
}

export function kettle(ctx, x, y, tick) {
  softBrush(ctx, x, y + 22, 42, 9, '#251d2bba');
  ctx.beginPath();
  ctx.ellipse(x - 3, y - 10, 20, 23, -0.13, 3.26, 6.18);
  ctx.strokeStyle = '#aa8a76';
  ctx.lineWidth = 3;
  ctx.stroke();
  shape(ctx, '#a88a79', [[x + 16, y - 1], [x + 27, y - 1], [x + 35, y - 12], [x + 42, y - 12], [x + 34, y + 4], [x + 23, y + 10]]);
  oval(ctx, x, y + 5, 24, 17, gradient(ctx, x - 10, y - 10, x + 11, y + 18,
    [[0, '#ccaa89'], [0.35, '#746a6a'], [0.68, '#515363'], [1, '#302e3c']]));
  oval(ctx, x - 2, y - 9, 20, 5.2, '#a48f81');
  oval(ctx, x - 4, y - 14, 4, 3, '#d3aa89');
  stroke(ctx, '#f6cea58f', 2.1, [[x - 18, y + 1], [x - 20, y + 6], [x - 17, y + 11]]);
  for (let i = 0; i < 4; i++) {
    const off = Math.sin(tick * 0.052 + i * 1.7) * 7;
    softBrush(ctx, x + off + i * 4, y - 24 - i * 9, 9 + i * 2.3, 8 + i * 2, '#fbe3bf64', -0.24);
  }
}

function koi(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  oval(ctx, 0, 0, 20, 5.3, color);
  shape(ctx, color, [[-13, 0], [-29, -4], [-26, 0], [-31, 5]]);
  oval(ctx, 5, -0.7, 5, 4, '#f3ba89ad');
  oval(ctx, 15, -1.6, 1.45, 1.05, '#343445');
  ctx.restore();
}

function dock(ctx, random) {
  landscape(ctx, random, dusk, { lightX: 1004, lightY: 190, radius: 56 });
  mountain(ctx, random, 1080, 385, 339, 78, '#3c434e', '#454452');
  woodenDeck(ctx, random, [[66, 387], [503, 397], [867, 414], [1189, 363], [1212, 405], [1137, 474],
    [1280, 544], [1280, 660], [74, 656], [-22, 590]], [0, 390, 1280, 262], ['#977367', '#715356', '#322a40'], 18);
  for (const [x, y] of [[68, 571], [157, 579], [313, 566], [470, 580], [684, 593], [913, 570], [1151, 577]]) {
    stroke(ctx, '#302334', 12, [[x, y - 77], [x - 2, y + 54]]);
    stroke(ctx, '#bd9279', 2.5, [[x - 3, y - 76], [x - 6, y + 49]]);
  }
  shape(ctx, '#332a39', [[70, 420], [91, 210], [524, 208], [554, 421], [498, 447], [128, 442]]);
  shape(ctx, gradient(ctx, 76, 213, 518, 437, [[0, '#744d48'], [0.47, '#ae765c'], [1, '#4a333e']]),
    [[91, 213], [510, 205], [528, 423], [104, 429]]);
  ctx.save();
  ctx.clip();
  scumble(ctx, random, [93, 218, 430, 219], 625, ['#f1ab805a', '#502b3e5d', '#f6ba8c33'], [2, 22], 3.6);
  ctx.restore();
  for (const x of [107, 269, 323, 462, 511]) {
    stroke(ctx, '#4c2d39', 13, [[x, 211], [x + 3, 433]]);
    stroke(ctx, '#cf937c', 2, [[x - 5, 231], [x - 4, 426]]);
  }
  lattice(ctx, 137, 264, 113, 92, true);
  lattice(ctx, 469, 273, 31, 105, true);
  shape(ctx, '#4a3341', [[342, 257], [447, 251], [448, 432], [340, 437]], '#311f31', 4);
  shape(ctx, gradient(ctx, 349, 263, 446, 434, [[0, '#725058'], [0.51, '#654344'], [1, '#3c2d3d']]),
    [[351, 264], [437, 259], [439, 430], [350, 433]], '#ba826448', 2);
  stroke(ctx, '#b37a625f', 2, [[350, 302], [437, 297], [437, 303], [351, 308]]);
  for (let i = 0; i < 13; i++) {
    const x = 355 + i * 6.1;
    stroke(ctx, '#d3a08430', 0.8, [[x, 310], [x + 1, 435]]);
  }
  oval(ctx, 422, 365, 5, 8, '#b39772');
  oval(ctx, 422, 367, 1.3, 3.1, '#432d3a');
  roof(ctx, random, 29, 147, 1, 550);
  roof(ctx, random, 70, 99, 0.65, 529);
  shape(ctx, '#51363e', [[106, 241], [509, 235], [548, 255], [74, 262]], '#372735', 3);
  stroke(ctx, '#b88b75', 2, [[79, 257], [548, 252]]);
  stroke(ctx, '#42313c', 5, [[287, 251], [287, 294]]);
  drawLantern(ctx, 287, 315, 0.92, true, 1);
  softBrush(ctx, 210, 406, 116, 28, '#e885533f');

  woodenDeck(ctx, random, [[466, 415], [560, 409], [582, 422], [571, 434], [472, 436]],
    [466, 409, 117, 31], ['#b08168', '#825850', '#543944'], 10);
  for (const x of [481, 563]) stroke(ctx, '#503641', 7, [[x, 431], [x - 4, 462]]);

  lanternPost(ctx, 813, 290, 471);
  shape(ctx, '#6b5051', [[1114, 344], [1152, 327], [1214, 355], [1189, 371], [1152, 352], [1118, 367]], '#392d41', 2);
  reeds(ctx, random, 1187, 397, 78, 101, ['#252f3d', '#66535c', '#9f7472', '#614d55'], 76);
  reeds(ctx, random, 50, 614, 90, 133, ['#28283a', '#584051', '#83616a', '#4f4357'], 78);
  reeds(ctx, random, 1247, 594, 61, 103, ['#242b3c', '#644859', '#9d6f74'], 67);

  oval(ctx, 1051, 489, 119, 42, '#443648', 0.045);
  oval(ctx, 1047, 482, 108, 36, gradient(ctx, 1030, 447, 1084, 528,
    [[0, '#927a78'], [0.28, '#5b626d'], [0.68, '#38495c'], [1, '#343844']]), 0.038);
  for (let i = 0; i < 40; i++) {
    const angle = i / 40 * Math.PI * 2;
    oval(ctx, 1048 + Math.cos(angle) * 110, 483 + Math.sin(angle) * 37,
      range(random, 7, 14), range(random, 3.4, 6.5), pick(random, ['#8a6b67', '#aa8675', '#5a4550', '#6e555d']), angle + Math.PI / 2);
  }
  scumble(ctx, random, [990, 468, 124, 29], 53, ['#d4a29468', '#89a1a362', '#e6c19368'], [2, 15]);
  koi(ctx, 1035, 479, -0.12, '#c67c65c9');
  koi(ctx, 1080, 497, -2.8, '#d59a7aab');
  oval(ctx, 1064, 471, 3, 1.8, '#ffe1a6b0');
  for (let i = 0; i < 6; i++) oval(ctx, 1124 - i * 8, 473 + i % 2 * 6, 8.4, 3.7, i % 2 ? '#73776a' : '#60736b', 0.22);

  for (const [x, y, h] of [[150, 471, 69], [202, 474, 33], [1100, 535, 48]]) {
    stroke(ctx, '#483444', 11, [[x, y - h], [x - 1, y + 17]]);
    stroke(ctx, '#c68d72', 2, [[x - 3, y - h], [x - 4, y + 16]]);
    oval(ctx, x, y - h + 1, 6.6, 3.3, '#9e766d');
  }
  ctx.beginPath();
  ctx.moveTo(150, 414);
  ctx.bezierCurveTo(161, 478, 188, 484, 203, 448);
  ctx.bezierCurveTo(211, 449, 221, 490, 241, 481);
  ctx.strokeStyle = '#c7a482';
  ctx.lineWidth = 3.1;
  ctx.stroke();
  ctx.strokeStyle = '#4b3b49';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(211, 470 + i * 3, 26 - i, 8.4, -0.13, 0, Math.PI * 2);
    ctx.stroke();
  }
  mist(ctx, random, 1054, 431, 350, '#efc6bd1d', 15);
}

function windowView(ctx, random) {
  const frame = [[488, 122], [827, 122], [827, 321], [488, 321]];
  shape(ctx, '#7c778e', frame, '#2b2030', 19);
  ctx.save();
  ctx.clip();
  wash(ctx, 480, 116, 358, 207, ['#2c3f58', '#55627e', '#b18a94', '#9f788d']);
  celestial(ctx, random, 706, 192, 31, true);
  mountain(ctx, random, 538, 289, 348, 82, '#4d516c', '#b0a5ad84');
  mountain(ctx, random, 444, 307, 251, 60, '#475069', '#9c93ad77');
  scumble(ctx, random, [495, 289, 333, 34], 128, ['#e3a4a059', '#2c354d73', '#f4c3ab4d'], [3, 27]);
  mist(ctx, random, 642, 289, 179, '#ecd8cd31', 12);
  ctx.restore();
  for (const x of [494, 596, 716, 822]) {
    stroke(ctx, '#4a3441', 7, [[x, 124], [x, 316]]);
    stroke(ctx, '#ecad896d', 1.6, [[x + 4, 128], [x + 4, 315]]);
  }
  stroke(ctx, '#513740', 9, [[490, 246], [825, 246]]);
  stroke(ctx, '#e7a99080', 1.6, [[492, 243], [828, 243]]);
  stroke(ctx, '#c58d73', 5, [[477, 328], [837, 328]]);
}

function workshop(ctx, random, state) {
  wash(ctx, 0, 0, WIDTH, HEIGHT, ['#312435', '#795249', '#8b624f', '#3b2b3a']);
  glow(ctx, 350, 307, 433, '#d391607f', 'transparent', 0.68);
  glow(ctx, 831, 250, 457, '#e5a77d4f', 'transparent', 0.83);
  for (let j = 0; j < 14; j++) {
    const y = j * 35 + 1;
    stroke(ctx, '#3b293a', 2.6, [[0, y], [476, y + 2], [1280, y - 5]]);
    stroke(ctx, '#df9d7557', 1.3, [[0, y + 3], [476, y + 5], [1280, y - 2]]);
  }
  scumble(ctx, random, [0, 84, WIDTH, 402], 2150, ['#271f3766', '#ebb18c50', '#d28b6e63', '#e7b27e38'], [2, 34]);
  woodenDeck(ctx, random, [[0, 444], [480, 426], [1280, 447], [1280, 690], [0, 690]],
    [0, 427, WIDTH, 247], ['#a47760', '#624850', '#322638'], 19);
  shape(ctx, '#41313d', [[75, 243], [228, 224], [235, 455], [74, 455]], '#392635', 10);
  shape(ctx, gradient(ctx, 77, 245, 234, 450, [[0, '#646078'], [0.55, '#a77a81'], [1, '#695169']]),
    [[88, 251], [218, 234], [218, 447], [85, 451]], '#ecb58b76', 2);
  mountain(ctx, random, 88, 402, 130, 60, '#53485b', '#c2929262');
  shape(ctx, '#63434b', [[80, 248], [128, 240], [124, 432], [85, 451]], '#362737', 2);
  for (let j = 0; j < 8; j++) stroke(ctx, '#c6947855', 1.2, [[88 + j * 4, 257], [86 + j * 4, 441]]);
  stroke(ctx, '#c09076', 3, [[70, 451], [234, 447]]);
  windowView(ctx, random);
  shape(ctx, '#2e252e', [[242, 102], [263, 105], [267, 441], [246, 454]]);
  stroke(ctx, '#dfad8066', 1.6, [[263, 104], [266, 439]]);
  shape(ctx, '#362737', [[1118, 81], [1141, 78], [1147, 458], [1117, 456]]);
  stroke(ctx, '#d6a18166', 2.4, [[1116, 91], [1115, 450]]);
  drawLantern(ctx, 348, 232, 1.11, true, 1);
  stroke(ctx, '#ac8a77', 1.5, [[346, 114], [347, 201]]);
  for (const [x, y] of [[301, 359], [345, 357], [375, 377]]) {
    oval(ctx, x, y, 21, 9, '#563a44');
    oval(ctx, x, y + 3, 18, 8, '#a47a67');
    for (let i = 0; i < 4; i++) stroke(ctx, '#dbaf8866', 1, [[x - 10 + i * 6, y - 2], [x - 11 + i * 6, y + 8]]);
  }
  stroke(ctx, '#d2a37b77', 3.3, [[283, 385], [407, 380]]);
  stroke(ctx, '#3b2b39', 8, [[281, 391], [407, 387]]);
  stroke(ctx, '#342635', 9, [[864, 191], [1051, 188]]);
  stroke(ctx, '#e0a48073', 1.7, [[864, 186], [1051, 184]]);
  for (const [x, y, s] of [[894, 248, 0.89], [946, 242, 0.72], [1012, 251, 1.02]]) {
    const empty = x === 946 && state.flags.flameMade;
    stroke(ctx, '#baa48b99', 1.7, [[x, 186], [x, empty ? 204 : y - 31 * s]]);
    if (!empty) drawLantern(ctx, x, y, s, false);
  }
  for (const [x, y, size] of [[985, 403, 1.07], [1040, 413, 0.66], [1093, 425, 0.75]]) {
    shape(ctx, '#5a4953', [[x - 15 * size, y - 48 * size], [x + 17 * size, y - 45 * size],
      [x + 23 * size, y], [x - 20 * size, y]], '#2c2937', 2);
    oval(ctx, x + 1, y - 46 * size, 17 * size, 4 * size, '#c7957d');
    for (let i = 0; i < 5; i++) stroke(ctx, '#e8b28460', 1.1, [[x - 12 * size, y - (i * 5 + 8) * size], [x + 15 * size, y - (i * 5 + 8) * size]]);
  }

  softBrush(ctx, 673, 477, 272, 46, '#261d30b4');
  shape(ctx, '#5c3c42', [[480, 400], [510, 402], [500, 492], [482, 496], [474, 484]], '#372934', 3);
  shape(ctx, '#5c3b3f', [[807, 396], [836, 397], [840, 487], [826, 495], [810, 487]], '#372934', 3);
  stroke(ctx, '#bb836c', 2, [[482, 435], [481, 482]]);
  stroke(ctx, '#b17c67', 2, [[831, 427], [836, 481]]);
  shape(ctx, '#3c2d38', [[481, 443], [834, 439], [834, 452], [484, 457]]);
  woodenDeck(ctx, random, [[445, 367], [799, 355], [872, 397], [862, 417], [439, 427], [433, 415]], [433, 355, 440, 73], ['#c79872', '#ad765b', '#64454a'], 11);
  stroke(ctx, '#e2a987', 2.1, [[438, 411], [657, 406], [867, 400]]);
  scumble(ctx, random, [539, 383, 170, 19], 31, ['#34283bb5', '#e6ac7c66'], [2, 12]);
  glow(ctx, 714, 385, 133, '#ffba7b32', 'transparent', 0.3);
  shape(ctx, '#885a52', [[655, 375], [694, 374], [714, 389], [670, 392]], '#6b4349', 1.4);
  shape(ctx, '#ebc69d', [[658, 375], [692, 374], [710, 386], [671, 389]], '#432e3b73', 1);
  scumble(ctx, random, [671, 378, 21, 8], 14, ['#6a4c4e91'], [1, 4]);
  reeds(ctx, random, 1212, 509, 46, 139, ['#332b3e', '#6b5359', '#9e7f6b'], 53);
  shape(ctx, '#402e3b', [[1164, 468], [1240, 471], [1234, 537], [1178, 538]], '#302435', 2);
  stroke(ctx, '#b58a72', 2, [[1165, 470], [1239, 472]]);
  softBrush(ctx, 682, 442, 310, 68, '#ffb17926');
}

function suspendedLine(ctx) {
  ctx.beginPath();
  ctx.moveTo(422, 342);
  ctx.quadraticCurveTo(571, 244, 665, 276);
  ctx.quadraticCurveTo(693, 281, 674, 298);
  ctx.quadraticCurveTo(646, 300, 663, 271);
  ctx.strokeStyle = '#e2d4b6a3';
  ctx.lineWidth = 1.1;
  ctx.stroke();
}

function bridge(ctx, random, state) {
  landscape(ctx, random, night, { lightX: 893, lightY: 171, radius: 64, moon: true, banks: 'right' });
  for (let i = 0; i < 19; i++) {
    pine(ctx, random, 1075 + i * 13, 317 + random() * 35, range(random, 0.28, 0.59),
      ['#354456', '#4f5a72', '#797589']);
  }
  roof(ctx, random, 1073, 249, 0.27, 474);
  stroke(ctx, '#6c6574', 4, [[1097, 278], [1097, 323]]);
  stroke(ctx, '#6c6574', 4, [[1183, 278], [1187, 342]]);
  mist(ctx, random, 922, 367, 352, '#c9ccd548', 22);
  shape(ctx, '#3e4053', [[0, 405], [106, 374], [281, 394], [453, 431], [617, 463], [570, 627], [0, 658]]);
  scumble(ctx, random, [0, 433, 516, 164], 892, ['#807c8563', '#121e3390', '#9f879048', '#7088826b'], [2, 31], 0.08);
  reeds(ctx, random, 86, 546, 122, 121, ['#222e41', '#506572', '#847a8c', '#26394a'], 117);
  pine(ctx, random, 115, 386, 1.13, ['#252c41', '#39435a', '#6a6477'], -1);
  pine(ctx, random, 187, 379, 0.81, ['#2f354b', '#455068', '#7b6e83']);
  if (state.flags.bridgeLowered) {
    woodenDeck(ctx, random, [[112, 433], [374, 425], [583, 401], [764, 368], [960, 338], [1191, 331], [1210, 344],
      [983, 362], [771, 407], [591, 461], [367, 492], [93, 500]],
      [93, 331, 1118, 171], ['#937d7e', '#746165', '#443b50'], 10);
  } else {
    woodenDeck(ctx, random, [[112, 433], [374, 425], [583, 401], [764, 368], [791, 376],
      [771, 407], [591, 461], [367, 492], [93, 500]],
      [93, 365, 695, 136], ['#937d7e', '#746165', '#443b50'], 13);
    woodenDeck(ctx, random, [[772, 382], [798, 370], [873, 236], [844, 243], [797, 313]],
      [768, 233, 106, 151], ['#9d8183', '#766371', '#443951'], 10);
    shape(ctx, '#484358', [[1150, 330], [1217, 320], [1279, 327], [1280, 355], [1190, 350]]);
  }
  const posts = [[165, 423, 55], [325, 420, 51], [493, 404, 51], [650, 382, 46],
    [779, 355, 39], [939, 330, 33], [1073, 316, 30], [1189, 312, 30]];
  const rail = [];
  posts.slice(0, state.flags.bridgeLowered ? posts.length : 5).forEach(([x, y, h]) => {
    stroke(ctx, '#3f3346', 10, [[x, y - h], [x - 2, y + 20]]);
    stroke(ctx, '#bf9e8a', 2, [[x - 3, y - h], [x - 4, y + 16]]);
    oval(ctx, x, y - h, 7, 3.2, '#b58e84');
    rail.push([x, y - h + 9]);
  });
  stroke(ctx, '#46374a', 7, rail);
  stroke(ctx, '#b492865e', 1.8, rail.map(([x, y]) => [x, y - 3]));
  lanternPost(ctx, 635, 280, 425, '#544353');
  stroke(ctx, '#9a786f', 3, [[479, 429], [468, 389], [443, 361], [422, 342]]);
  stroke(ctx, '#dcac907e', 1.1, [[479, 427], [468, 388], [443, 360], [422, 341]]);
  if (!state.flags.tobiCraneGiven) suspendedLine(ctx);

  softBrush(ctx, 1004, 450, 189, 37, '#1e293ed4');
  shape(ctx, '#465266', [[940, 452], [954, 431], [982, 424], [1011, 423], [1050, 438], [1064, 459], [1011, 470]]);
  scumble(ctx, random, [955, 438, 90, 18], 36, ['#a599a287', '#262b4559'], [2, 12]);
  for (const [x, y, size] of [[976, 438, 0.69], [1000, 429, 0.94], [1027, 443, 0.59]]) {
    stoneCrane(ctx, x, y, size);
  }
  reeds(ctx, random, 1086, 484, 78, 76, ['#27384b', '#506273', '#777484'], 65);
  mist(ctx, random, 823, 440, 372, '#ced4dc25', 18);
}

function stoneCrane(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shape(ctx, '#a1a3a7', [[-27, 2], [-17, -3], [-13, -24], [0, -11], [10, -5], [17, -26],
    [23, -25], [29, -19], [22, -18], [18, -1], [10, 5], [-7, 5]], '#535168', 1.3);
  shape(ctx, '#dad1bc', [[-15, -23], [-3, -12], [8, -5], [-8, -8]]);
  stroke(ctx, '#e9d6b3', 1.1, [[11, -6], [17, -24], [23, -24]]);
  ctx.restore();
}

function shrine(ctx, random, state) {
  const dawn = state.won;
  landscape(ctx, random, dawn ? sunrise : night, { lightX: 1040, lightY: dawn ? 181 : 174, radius: dawn ? 67 : 49, moon: !dawn });
  mist(ctx, random, 981, 337, 332, dawn ? '#ffd3a346' : '#e2cbd735', 20);
  const land = [[-17, 474], [161, 436], [319, 414], [431, 413], [587, 435], [725, 432],
    [847, 448], [977, 462], [1131, 492], [1280, 464], [1280, 650], [0, 650]];
  shape(ctx, gradient(ctx, 0, 419, 91, 624, [[0, '#7c747a'], [0.41, '#5f5969'], [1, '#372e49']]), land, '#393348', 2);
  ctx.save();
  ctx.clip();
  scumble(ctx, random, [0, 416, WIDTH, 202], 1530, ['#c396875f', '#c5a19145', '#2c273f94', '#4a677286'], [2, 26]);
  ctx.restore();

  const stairs = [[32, 516], [160, 442], [246, 423], [271, 434], [198, 472], [112, 538]];
  shape(ctx, '#82767b', stairs, '#403749', 2.4);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 8; i++) {
    stroke(ctx, '#422f46', 2.4, [[13 + i * 23, 521 - i * 12], [145 + i * 21, 531 - i * 12]]);
    stroke(ctx, '#dcc0a18f', 1.3, [[13 + i * 23, 519 - i * 12], [145 + i * 21, 529 - i * 12]]);
  }
  ctx.restore();
  pine(ctx, random, 57, 461, 1.9, ['#282e42', '#46495f', '#796278'], -1);
  pine(ctx, random, 1215, 495, 2.1, ['#332e46', '#4e4b61', '#8d7480']);
  pine(ctx, random, 1148, 453, 1.29, ['#37344d', '#595466', '#9d7a81']);
  reeds(ctx, random, 89, 565, 109, 101, ['#302e44', '#65606f', '#a17e82', '#7f6f78'], 101);
  reeds(ctx, random, 1213, 565, 110, 102, ['#2f3145', '#636173', '#9a7882', '#63586d'], 106);

  for (const [x, y] of [[311, 406], [873, 420]]) {
    shape(ctx, '#53505e', [[x - 31, y - 3], [x + 23, y - 7], [x + 37, y + 10], [x - 27, y + 15]], '#382e43', 2);
    shape(ctx, gradient(ctx, x - 17, 183, x + 22, 394,
      [[0, '#ac7d75'], [0.6, '#795764'], [1, '#4d4054']]),
      [[x - 16, 200], [x + 22, 200], [x + 17, y + 3], [x - 22, y + 4]], '#432e43', 3);
    stroke(ctx, '#ecc19a81', 3, [[x - 16, 209], [x - 20, y - 4]]);
    for (let i = 0; i < 7; i++) stroke(ctx, '#d19d8a41', 1, [[x - 13 + i * 4, 222], [x - 16 + i * 4, y - 10]]);
  }
  shape(ctx, '#6f4b58', [[282, 243], [907, 244], [907, 263], [283, 263]], '#483346', 2);
  stroke(ctx, '#d09883', 2, [[283, 243], [907, 244]]);
  roof(ctx, random, 246, 129, 0.88, 813);
  ctx.beginPath();
  ctx.moveTo(331, 244);
  ctx.quadraticCurveTo(610, 354, 856, 245);
  ctx.strokeStyle = '#523b4b';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(331, 242);
  ctx.quadraticCurveTo(610, 352, 856, 243);
  ctx.strokeStyle = '#c39c84';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const t = (i + 1) / 11, x = 331 + t * 525;
    const y = 242 + 219 * t * (1 - t);
    shape(ctx, i % 2 ? '#ccab91' : '#dfc4a6',
      [[x, y], [x + 12, y + 2], [x + 4, y + 14], [x + 9, y + 18], [x - 3, y + 28], [x - 5, y + 21]]);
  }
  lanternPost(ctx, 379, 281, 452);
  softBrush(ctx, 630, 456, 210, 26, '#372b428c');
  reeds(ctx, random, 1098, 472, 75, 58, ['#383a51', '#6f697b', '#ad8e8d'], 58);
  mist(ctx, random, 977, 441, 292, dawn ? '#ffe4ae33' : '#cfd5e23b', 16);
}

const painters = { dock, workshop, bridge, shrine };

export function paintBackground(ctx, state) {
  const random = seededLayer(state.seed, state.scene);
  painters[state.scene](ctx, random, state);
  paperTexture(ctx, random);
  const shade = ctx.createRadialGradient(688, 330, 200, 658, 330, 760);
  shade.addColorStop(0, 'transparent');
  shade.addColorStop(1, '#16112680');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

export function bellStone(ctx, x, y, id, active) {
  if (active) glow(ctx, x, y, 40, '#ffd6958c', 'transparent', 0.83);
  softBrush(ctx, x, y + 35, 38, 10, '#211b2fb9');
  shape(ctx, gradient(ctx, x - 20, y - 25, x + 25, y + 30, [
    [0, active ? '#e4ba8e' : '#b59f9d'], [0.38, '#888592'], [1, '#4d4e68'],
  ]), [[x - 29, y + 24], [x - 22, y - 12], [x - 11, y - 24], [x + 14, y - 22],
    [x + 24, y - 9], [x + 30, y + 24], [x + 14, y + 33], [x - 19, y + 31]], '#463f56', 2);
  stroke(ctx, '#ebc6a77d', 2, [[x - 24, y + 15], [x - 20, y - 11], [x - 10, y - 22], [x + 12, y - 20]]);
  stroke(ctx, '#5b50678c', 1, [[x - 19, y + 16], [x - 7, y + 20], [x + 5, y + 17]]);
  const shine = active ? '#fff0bd' : '#f0d5b0';
  if (id === 'moon') {
    oval(ctx, x - 1, y - 1, 10, 11, shine);
    oval(ctx, x + 4, y - 4, 9, 10, '#9d919a');
  } else if (id === 'crane') {
    stroke(ctx, shine, 1.7, [[x - 14, y - 4], [x, y + 6], [x + 9, y - 10], [x + 13, y - 10], [x + 15, y - 6]]);
    stroke(ctx, shine, 1.7, [[x - 14, y - 4], [x - 9, y - 11], [x, y + 6], [x + 12, y + 7]]);
  } else {
    for (let i = -1; i < 2; i++) {
      const py = y + i * 6;
      stroke(ctx, shine, 1.65, [[x - 13, py], [x - 6, py - 2], [x, py + 1], [x + 6, py + 3], [x + 13, py]]);
    }
  }
}

export function offeringBowl(ctx, x, y, coin) {
  softBrush(ctx, x, y + 20, 37, 9, '#33283eaa');
  shape(ctx, gradient(ctx, x - 24, y, x + 24, y + 20, [[0, '#b38b71'], [0.6, '#875354'], [1, '#5a414f']]),
    [[x - 33, y], [x + 33, y], [x + 22, y + 13], [x + 9, y + 19], [x - 9, y + 19], [x - 22, y + 13]], '#5a3b4a', 1.6);
  oval(ctx, x, y, 33, 8, '#ebbd95');
  oval(ctx, x, y, 28, 5.2, '#604b56');
  if (coin) {
    glow(ctx, x, y, 26, '#ffce7e65', 'transparent', 0.48);
    oval(ctx, x, y - 1, 7, 2.8, '#ffce81');
  }
  stroke(ctx, '#edb585a5', 1.2, [[x - 22, y + 8], [x - 12, y + 13], [x + 2, y + 15]]);
}

export function ferry(ctx, x, y) {
  softBrush(ctx, x, y + 14, 147, 9, '#c78f864c');
  shape(ctx, '#493a4b', [[x - 103, y - 1], [x - 62, y + 5], [x + 74, y + 2], [x + 110, y - 9],
    [x + 88, y + 11], [x + 47, y + 18], [x - 50, y + 18], [x - 81, y + 12]], '#352b42', 2);
  stroke(ctx, '#e2a68b', 2, [[x - 100, y], [x - 56, y + 5], [x + 70, y + 3], [x + 107, y - 8]]);
  shape(ctx, '#745464', [[x - 52, y - 38], [x + 47, y - 38], [x + 55, y + 1], [x - 51, y + 3]], '#45374b', 2);
  lattice(ctx, x - 41, y - 30, 78, 21, true);
  shape(ctx, '#5e455a', [[x - 76, y - 36], [x - 55, y - 48], [x - 32, y - 53],
    [x + 27, y - 51], [x + 51, y - 46], [x + 73, y - 35]], '#443147', 2);
  stroke(ctx, '#c68e83', 1.5, [[x - 74, y - 37], [x - 39, y - 51], [x + 28, y - 51], [x + 69, y - 36]]);
  stroke(ctx, '#7e5d6e', 2, [[x + 81, y + 2], [x + 90, y - 45]]);
  drawLantern(ctx, x + 89, y - 35, 0.39, true, 10);
  for (let i = 0; i < 4; i++) {
    stroke(ctx, '#f7cfa170', 1.3, [[x - 129 - i * 13, y + 9 + i * 5], [x - 85 + i * 9, y + 12 + i * 4]]);
  }
}
