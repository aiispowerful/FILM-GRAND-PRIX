// Procedural WebAudio synthesizer for start lights, fringe boost, wall scrape, lap chime, win, and pop.

export function createAudio() {
  let ctx = null;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { ctx = null; }
    return ctx;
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
    unlock() { ensure(); },
    countdown(go = false) { tone(go ? 880 : 440, go ? 0.22 : 0.12, 'triangle', 0.08); },
    lap() { tone(587, 0.12, 'triangle', 0.08); setTimeout(() => tone(880, 0.18, 'triangle', 0.08), 80); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 80)); },
    pop() { tone(240, 0.2, 'sawtooth', 0.12, 46); },
  };
}
