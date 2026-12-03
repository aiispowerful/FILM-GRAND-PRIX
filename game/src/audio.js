// Procedural WebAudio synthesizer: speed-reactive race engine hum, start lights, lap chime, win, and pop.

export function createAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineSub = null;
  let engineFilter = null;
  let engineGain = null;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { ctx = null; }
    return ctx;
  }

  function ensureEngine() {
    const ac = ensure();
    if (!ac || engineOsc) return ac;
    engineOsc = ac.createOscillator();
    engineSub = ac.createOscillator();
    engineFilter = ac.createBiquadFilter();
    engineGain = ac.createGain();

    engineOsc.type = 'sawtooth';
    engineSub.type = 'triangle';
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 320;
    engineGain.gain.value = 0;

    engineOsc.connect(engineFilter);
    engineSub.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(ac.destination);

    engineOsc.start();
    engineSub.start();
    return ac;
  }

  function tone(freq, dur, type = 'sine', vol = 0.08, slide = null) {
    const ac = ensure();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  return {
    unlock() {
      const ac = ensureEngine();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    updateEngine(speed, dyn, ridingFringe, diving, scraping, active) {
      if (!ctx || !engineGain) return;
      const now = ctx.currentTime;
      if (!active) {
        engineGain.gain.setTargetAtTime(0, now, 0.06);
        return;
      }
      const normSpeed = Math.max(0, Math.min(1.4, (speed - 8) / 24));
      const dynPitch = Math.max(0, (72 - dyn) / 54) * 38;
      const baseFreq = 62 + normSpeed * 120 + dynPitch + (ridingFringe ? 26 : 0) + (diving ? 18 : 0);
      const cutoff = 280 + normSpeed * 950 + (scraping ? 450 : 0);
      const vol = 0.032 + normSpeed * 0.025 + (scraping ? 0.015 : 0);

      engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.05);
      engineSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);
      engineFilter.frequency.setTargetAtTime(cutoff, now, 0.05);
      engineGain.gain.setTargetAtTime(vol, now, 0.05);
    },
    countdown(go = false) { tone(go ? 880 : 440, go ? 0.22 : 0.12, 'triangle', 0.08); },
    lap() { tone(587, 0.12, 'triangle', 0.08); setTimeout(() => tone(880, 0.18, 'triangle', 0.08), 80); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 80)); },
    pop() { tone(240, 0.2, 'sawtooth', 0.12, 46); },
  };
}
