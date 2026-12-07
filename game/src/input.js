import { HEIGHT, UI, WIDTH, WORLD_HEIGHT } from './config.js';
import { advanceDialogue, presentHotspots, restart, SCENES, selectItem, targetHotspot, walkTo } from './world.js';

function inside(x, y, [left, top, width, height]) {
  return x >= left && x <= left + width && y >= top && y <= top + height;
}

function spotAt(state, x, y) {
  let nearest = null;
  let best = 1;
  for (const spot of presentHotspots(state)) {
    const distance = Math.hypot(x - spot.x, y - spot.y) / spot.radius;
    if (distance < best) {
      nearest = spot;
      best = distance;
    }
  }
  return nearest;
}

function inventorySlot(state, x, y) {
  const index = Math.floor((x - UI.slotX) / (UI.slotW + 6));
  const bounds = [UI.slotX + index * (UI.slotW + 6), UI.slotY, UI.slotW, UI.slotH];
  if (inside(x, y, bounds)) return state.inventory[index];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function bindInput(canvas, state, sound) {
  function activateSound() {
    sound.unlock();
    sound.mute(state.muted);
  }

  function toggleMute() {
    state.muted = !state.muted;
    sound.mute(state.muted);
  }

  function setPanel(name) {
    state.panel = state.panel === name ? null : name;
    state.hover = null;
  }

  function clickAt(x, y, look = false) {
    if (state.shot || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > WIDTH || y < 0 || y > HEIGHT) return false;
    if (state.screen === 'title') {
      if (!inside(x, y, UI.start)) return false;
      restart(state);
      return true;
    }
    if (state.panel) {
      if (inside(x, y, UI.panelClose) || !inside(x, y, UI.card)) {
        state.panel = null;
        return true;
      }
      if (state.panel === 'menu') {
        const choice = UI.menuButtons.findIndex(bounds => inside(x, y, bounds));
        if (choice === 0) restart(state);
        if (choice === 1) toggleMute();
        if (choice === 2) setPanel('help');
        return choice !== -1;
      }
      return false;
    }
    if (state.screen === 'win') return advanceDialogue(state);
    if (inside(x, y, UI.menu)) {
      setPanel('menu');
      return true;
    }
    if (inside(x, y, UI.journal)) {
      setPanel('journal');
      return true;
    }
    if (y >= WORLD_HEIGHT) {
      const id = inventorySlot(state, x, y);
      if (id) return selectItem(state, id);
      state.selection = null;
      return false;
    }
    if (state.dialogue && inside(x, y, UI.dialogue)) return advanceDialogue(state);
    const spot = spotAt(state, x, y);
    if (spot) {
      state.focus = null;
      return targetHotspot(state, spot.id, look);
    }
    if (state.dialogue) return advanceDialogue(state);
    const [left, right, far, near] = SCENES[state.scene].ground;
    const limit = state.scene === 'bridge' && !state.flags.bridgeLowered ? 746 : right;
    return walkTo(state, clamp(x, left, limit), clamp(y, far, near));
  }

  function toCanvas(event) {
    const bounds = canvas.getBoundingClientRect();
    return [(event.clientX - bounds.left) * WIDTH / bounds.width, (event.clientY - bounds.top) * HEIGHT / bounds.height];
  }

  canvas.addEventListener('pointermove', event => {
    const [x, y] = toCanvas(event);
    const spot = state.screen === 'play' && !state.panel && !(state.dialogue && inside(x, y, UI.dialogue))
      ? spotAt(state, x, y) : null;
    state.hover = spot?.id ?? null;
    const overControl = state.screen === 'title' ? inside(x, y, UI.start)
      : state.panel ? inside(x, y, UI.panelClose) || state.panel === 'menu' && UI.menuButtons.some(bounds => inside(x, y, bounds))
      : inside(x, y, UI.journal) || inside(x, y, UI.menu) || inventorySlot(state, x, y) || state.dialogue && inside(x, y, UI.dialogue);
    canvas.style.cursor = spot && state.selection ? 'crosshair' : spot || overControl ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => { state.hover = null; });
  canvas.addEventListener('click', event => {
    activateSound();
    clickAt(...toCanvas(event), event.shiftKey);
  });
  canvas.addEventListener('contextmenu', event => {
    event.preventDefault();
    if (state.screen === 'play' && !state.panel && spotAt(state, ...toCanvas(event))) {
      activateSound();
      clickAt(...toCanvas(event), true);
    }
  });

  window.addEventListener('keydown', event => {
    if (state.shot || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      activateSound();
      toggleMute();
      return;
    }
    const confirm = key === 'enter' || key === ' ';
    if (state.screen === 'title' || state.screen === 'win') {
      if (confirm) {
        event.preventDefault();
        activateSound();
        restart(state);
      }
      return;
    }
    if (key === 'escape') {
      if (state.panel) state.panel = null;
      else setPanel('menu');
      return;
    }
    if (key === 'j') {
      setPanel('journal');
      return;
    }
    if (state.panel) return;
    if (key === 'tab') {
      event.preventDefault();
      const spots = presentHotspots(state);
      const index = spots.findIndex(spot => spot.id === state.focus);
      const offset = index === -1 && event.shiftKey ? spots.length - 1 : index + (event.shiftKey ? -1 : 1);
      state.focus = spots[(offset + spots.length) % spots.length]?.id ?? null;
      state.hover = null;
      return;
    }
    if (confirm) {
      event.preventDefault();
      activateSound();
      if (state.dialogue) advanceDialogue(state);
      else if (state.focus) targetHotspot(state, state.focus);
      return;
    }
    if (/^[1-8]$/.test(key)) {
      activateSound();
      selectItem(state, state.inventory[Number(key) - 1]);
    }
  });
  return { clickAt };
}
