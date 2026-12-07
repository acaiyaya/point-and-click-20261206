export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(random, min, max) {
  return min + (max - min) * random();
}

export function pick(random, choices) {
  return choices[Math.floor(random() * choices.length)];
}

export function seededLayer(seed, name) {
  let hash = seed >>> 0;
  for (const letter of name) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  }
  return mulberry32(hash);
}
