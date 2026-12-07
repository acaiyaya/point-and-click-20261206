const bell = { moon: 293.66, crane: 440, tide: 587.33 };

export function createSound() {
  let context;
  let master;

  function tone(frequency, start, span, amplitude, type = 'sine', glide = frequency) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(glide, start + span);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(amplitude, start + Math.min(0.022, span / 4));
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + span);
    oscillator.connect(envelope).connect(master);
    oscillator.start(start);
    oscillator.stop(start + span + 0.025);
  }

  function unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0.47;
      master.connect(context.destination);
      const filter = context.createBiquadFilter();
      filter.frequency.value = 450;
      filter.Q.value = 0.4;
      const pad = context.createGain();
      pad.gain.value = 0.039;
      filter.connect(pad).connect(master);
      for (const frequency of [73.42, 110, 146.83, 220.27]) {
        const voice = context.createOscillator();
        voice.type = 'triangle';
        voice.frequency.value = frequency;
        voice.connect(filter);
        voice.start();
      }
      const swell = context.createOscillator();
      const depth = context.createGain();
      swell.frequency.value = 0.13;
      depth.gain.value = 0.018;
      swell.connect(depth).connect(pad.gain);
      swell.start();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function mute(muted) {
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.47, context.currentTime, 0.035);
  }

  function play(event) {
    if (!context || context.state === 'closed') return;
    const time = context.currentTime;
    if (event === 'click') tone(285, time, 0.085, 0.16, 'triangle', 157);
    if (event === 'pickup') {
      tone(440, time, 0.16, 0.13);
      tone(659.25, time + 0.053, 0.29, 0.14);
    }
    if (event === 'light') {
      tone(293.66, time, 0.51, 0.11, 'triangle');
      tone(493.88, time + 0.09, 0.64, 0.13);
      tone(659.25, time + 0.17, 0.68, 0.08);
    }
    if (Object.hasOwn(bell, event)) {
      tone(bell[event], time, 1.65, 0.23);
      tone(bell[event] * 2.01, time + 0.004, 0.58, 0.075);
      tone(bell[event] * 2.75, time + 0.003, 0.35, 0.042);
    }
    if (event === 'dawn') {
      [293.66, 369.99, 440, 554.37, 587.33, 739.99].forEach((note, index) => {
        tone(note, time + index * 0.135, 1.8, 0.11);
      });
    }
  }

  return { unlock, mute, play };
}
