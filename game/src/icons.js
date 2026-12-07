import { ITEM } from './config.js';
import { drawLantern } from './figures.js';
import { glow, gradient, oval, shape, softBrush, stroke } from './paint.js';

const metal = (ctx, first, last) => gradient(ctx, -15, -13, 14, 13, [[0, first], [0.48, '#b29185'], [1, last]]);

export function drawItem(ctx, id, x, y, scale = 1, tick = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  softBrush(ctx, 0, 13, 20, 4.4, '#110f206f');
  if (id === ITEM.CUP || id === ITEM.TEA) {
    const hot = id === ITEM.TEA;
    oval(ctx, 0, 8, 18, 5.2, '#a38a87');
    oval(ctx, 0, 7, 16, 3.8, '#debdab');
    ctx.beginPath();
    ctx.ellipse(12, -1.5, 7, 5.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#c7a698';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    shape(ctx, metal(ctx, '#ffe3bc', '#765b68'), [[-12, -6], [12, -6], [9, 4], [4, 8], [-5, 8], [-10, 4]], '#7c626d', 0.9);
    oval(ctx, 0, -6, 12, 3.8, '#f0d0ae');
    oval(ctx, 0, -5.7, 9.1, 2.2, hot ? '#b57a4a' : '#785e70');
    stroke(ctx, '#fff0cd', 1.2, [[-10, -4], [-8, 1], [-5, 3]]);
    if (hot) {
      for (let i = 0; i < 3; i++) softBrush(ctx, Math.sin(tick * 0.09 + i) * 3, -12 - i * 4, 4, 5, '#f5d8b974');
    }
  }
  if (id === ITEM.FLINT) {
    shape(ctx, metal(ctx, '#a8b3b2', '#34364c'),
      [[-16, 4], [-9, -9], [2, -13], [16, -2], [10, 8], [-3, 12]], '#91898d', 0.8);
    shape(ctx, '#bac0b7', [[-9, -9], [2, -13], [8, -6], [-2, -4], [-13, 4]]);
    shape(ctx, '#555768', [[-13, 4], [-2, -4], [10, 8], [-3, 12]]);
    stroke(ctx, '#e3c9a7', 1, [[-13, 1], [-8, -6], [0, -10]]);
    stroke(ctx, '#af9c95', 0.9, [[-1, -3], [6, 2], [10, 7]]);
  }
  if (id === ITEM.KEY) {
    ctx.rotate(-0.38);
    ctx.beginPath();
    ctx.ellipse(-8, 0, 7.2, 6.2, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#d3a77a';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    stroke(ctx, '#fbda9e', 1, [[-15, -2], [-11, -6], [-6, -6]]);
    stroke(ctx, '#cf9c6b', 4, [[-2, 0], [16, 0]]);
    stroke(ctx, '#e3ad79', 2.8, [[8, 0], [8, 5], [11, 5], [11, 2], [15, 2], [15, 5]]);
    stroke(ctx, '#ffdc9c', 1, [[-1, -1], [15, -1]]);
  }
  if (id === ITEM.OIL) {
    shape(ctx, gradient(ctx, -11, -17, 11, 12, [[0, '#a6bbad'], [0.4, '#668b96'], [1, '#2a4d65']]),
      [[-4, -16], [4, -16], [4, -9], [10, -4], [12, 6], [8, 13], [-8, 13], [-12, 6], [-10, -4], [-4, -9]], '#294050', 1);
    oval(ctx, 0, -16, 5, 2.6, '#d4ae86');
    stroke(ctx, '#e2d9b2', 1.2, [[-5, -6], [-9, 0], [-8, 5]]);
    shape(ctx, '#dbc79a', [[-6, 1], [6, -1], [7, 7], [-5, 9]]);
    stroke(ctx, '#6d6672', 0.9, [[-3, 4], [4, 3]]);
  }
  if (id === ITEM.WICK || id === ITEM.OILED) {
    const oiled = id === ITEM.OILED;
    ctx.rotate(-0.18);
    for (let i = 0; i < 5; i++) {
      oval(ctx, 0, -7 + i * 3.6, 13, 4.5, oiled ? '#b58457' : '#cfb196');
      stroke(ctx, oiled ? '#f0ba7d' : '#f1d9ae', 1, [[-12, -7 + i * 3.6], [-3, -4 + i * 3.6], [10, -6 + i * 3.6]]);
    }
    oval(ctx, 0, -8, 11, 4, oiled ? '#e6af71' : '#f1d2a7');
    oval(ctx, 0, -8, 4, 1.7, '#835d58');
    stroke(ctx, oiled ? '#e4b27b' : '#f4d8b4', 1.8, [[11, 0], [15, 4], [13, 9], [17, 12]]);
  }
  if (id === ITEM.CRANE) {
    shape(ctx, '#d7a694', [[-22, 0], [-12, -3], [-11, -13], [2, -4], [7, 1], [13, -10], [17, -12],
      [22, -7], [17, -7], [13, 3], [6, 8], [-8, 5]], '#9b736f', 0.8);
    shape(ctx, '#ffdcc0', [[-11, -13], [-1, -6], [7, 1], [-8, -2]]);
    shape(ctx, '#a67979', [[-20, 0], [-8, -2], [7, 1], [4, 6], [-8, 4]]);
    stroke(ctx, '#ffe4c7', 1, [[7, 1], [13, -10], [17, -11]]);
  }
  if (id === ITEM.FLAME) drawLantern(ctx, 0, 0, 0.56, true, tick);
  if (id === ITEM.HOOK) {
    ctx.rotate(0.26);
    ctx.beginPath();
    ctx.moveTo(4, -12);
    ctx.bezierCurveTo(3, -6, 10, 8, 0, 12);
    ctx.bezierCurveTo(-10, 15, -15, 5, -8, 0);
    ctx.strokeStyle = '#acb4bb';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    stroke(ctx, '#e8dfc9', 1.1, [[4, -12], [5, -5], [7, 3]]);
    shape(ctx, '#cdd3ce', [[-10, 4], [-8, -2], [-4, 5]]);
    oval(ctx, 4, -12, 3, 2.8, '#bac2c6');
    oval(ctx, 4, -12, 1.3, 1, '#504957');
  }
  if (id === ITEM.COIN) {
    glow(ctx, 0, 0, 19, '#ffd38334');
    oval(ctx, 0, 0, 13, 10, '#996a56', -0.25);
    oval(ctx, -1, -1.7, 12, 9.7, metal(ctx, '#ffe5a6', '#b77d53'), -0.25);
    oval(ctx, -1, -2, 8, 6.3, '#bd8e64', -0.25);
    stroke(ctx, '#f4c88d', 1.2, [[-6, 0], [3, 0], [5, -3], [-3, -5]]);
  }
  ctx.restore();
}
