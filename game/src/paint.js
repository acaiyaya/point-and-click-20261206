import { HEIGHT, WIDTH } from './config.js';
import { pick, range } from './rng.js';

export function gradient(ctx, x0, y0, x1, y1, stops) {
  const fill = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) fill.addColorStop(offset, color);
  return fill;
}

export function wash(ctx, x, y, width, height, colors) {
  ctx.fillStyle = gradient(ctx, x, y, x, y + height,
    colors.map((color, i) => [i / (colors.length - 1), color]));
  ctx.fillRect(x, y, width, height);
}

export function shape(ctx, fill, points, outline, weight = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

export function oval(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function stroke(ctx, color, width, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function glow(ctx, x, y, radius, core, edge = 'transparent', squash = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, core);
  light.addColorStop(1, edge);
  ctx.fillStyle = light;
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
  ctx.restore();
}

export function softBrush(ctx, x, y, length, height, color, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1, height / length);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, length);
  fade.addColorStop(0, color);
  fade.addColorStop(1, 'transparent');
  ctx.fillStyle = fade;
  ctx.fillRect(-length, -length, length * 2, length * 2);
  ctx.restore();
}

export function mist(ctx, random, x, y, span, color, count = 16) {
  for (let i = 0; i < count; i++) {
    softBrush(ctx, x + range(random, -span, span), y + range(random, -36, 36),
      range(random, 65, 255), range(random, 4, 26), color, range(random, -0.045, 0.045));
  }
}

export function scumble(ctx, random, bounds, count, colors, lengths = [3, 21], slope = 0) {
  const [x, y, width, height] = bounds;
  for (let i = 0; i < count; i++) {
    const px = x + random() * width;
    const py = y + random() * height;
    const length = range(random, ...lengths);
    stroke(ctx, pick(random, colors), range(random, 0.45, 2.3),
      [[px, py], [px + length * 0.55, py + length * slope], [px + length, py + length * slope + range(random, -1, 1)]]);
  }
}

export function paperTexture(ctx, random, width = WIDTH, height = HEIGHT, count = 17900) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#fff2cf10' : '#14142517';
    ctx.fillRect(random() * width, random() * height, range(random, 0.75, 2.8), range(random, 0.5, 1.4));
  }
  ctx.restore();
}

export function waterShimmer(ctx, random, x, y, width, height, lightX, colors) {
  wash(ctx, x, y, width, height, colors.base);
  softBrush(ctx, lightX, y + height * 0.26, 220, height * 0.43, colors.haze);
  for (let i = 0; i < 1070; i++) {
    const depth = Math.pow(random(), 1.45);
    const py = y + depth * height;
    const reflected = i % 4 === 0;
    const px = reflected ? lightX + range(random, -1, 1) * (51 + 138 * depth) : x + random() * width;
    const length = range(random, 1.5, 15) * (0.41 + depth * 2);
    ctx.globalAlpha = range(random, 0.18, 0.85) * (reflected ? 1 - depth * 0.48 : 1);
    stroke(ctx, pick(random, reflected ? colors.reflection : colors.waves), range(random, 0.45, 1.9),
      [[px, py], [px + length * 0.58, py - 0.4], [px + length, py + 0.35]]);
  }
  ctx.globalAlpha = 1;
}
