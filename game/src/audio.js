// WebAudio synth sounds only: no audio files, no network. Every sound is a few oscillators
// and a noise buffer built at boot, so the whole game stays self-contained.
export function createAudio() {
  let context = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (context) return context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
    return context;
  }

  function tone(freq, dur, type, gainValue, when = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function noise(dur, gainValue, lowpass, when = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Deterministic pseudo-noise (a tiny LCG), not Math.random: the sound is the same every run.
    let s = 123456789;
    for (let i = 0; i < length; i += 1) {
      s = (Math.imul(s, 1103515245) + 12345) | 0;
      data[i] = ((s >>> 0) / 4294967296) * 2 - 1;
      data[i] *= 1 - i / length;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  return {
    /** Call from any user gesture so the context is allowed to start. */
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    tick() {
      tone(1800, 0.05, 'square', 0.08);
    },
    click() {
      tone(900, 0.04, 'sine', 0.12);
    },
    pickup() {
      tone(660, 0.09, 'sine', 0.16);
      tone(990, 0.12, 'sine', 0.14, 0.07);
    },
    drawer() {
      noise(0.28, 0.22, 900);
    },
    key() {
      tone(1400, 0.05, 'square', 0.12);
      tone(1900, 0.06, 'square', 0.1, 0.08);
      noise(0.12, 0.12, 2400, 0.05);
    },
    chime() {
      tone(1046, 0.5, 'sine', 0.18);
      tone(1318, 0.6, 'sine', 0.14, 0.12);
      tone(1568, 0.8, 'sine', 0.12, 0.24);
    },
    success() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((freq, i) => tone(freq, 0.35, 'triangle', 0.16, i * 0.09));
    },
    error() {
      tone(220, 0.16, 'sawtooth', 0.08);
      tone(185, 0.2, 'sawtooth', 0.08, 0.1);
    },
    shift() {
      // A winding sweep: rising tones, then a soft landing chime.
      const notes = [392, 494, 587, 784, 988];
      notes.forEach((freq, i) => tone(freq, 0.18, 'triangle', 0.12, i * 0.07));
      tone(1318, 0.7, 'sine', 0.1, 0.45);
    },
    meow() {
      const ctx = ensure();
      if (!ctx || muted) return;
      const start = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, start);
      osc.frequency.linearRampToValueAtTime(780, start + 0.12);
      osc.frequency.linearRampToValueAtTime(420, start + 0.3);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.4);
    },
  };
}
