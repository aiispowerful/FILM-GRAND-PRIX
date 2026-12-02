// Procedural WebAudio synthesizer for soap-film hum, fringe boost, countdown, lap chime, wand exit, and pop.

export function createAudio() {
  let ctx = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gainVal = 0.08, slideTo = null) {
    const ac = ensureContext();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    unlock() {
      ensureContext();
    },
    countdown(go = false) {
      tone(go ? 880 : 440, go ? 0.24 : 0.12, 'triangle', 0.09);
    },
    fringeBoost() {
      tone(520, 0.16, 'sine', 0.06, 780);
    },
    lap() {
      tone(587, 0.12, 'triangle', 0.08);
      setTimeout(() => tone(880, 0.2, 'triangle', 0.08), 85);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => tone(f, 0.24, 'triangle', 0.08), i * 85);
      });
    },
    pop() {
      tone(240, 0.18, 'sawtooth', 0.12, 48);
    },
  };
}
