// A small band, made in the browser. Each stop has its own phrase.
const Tune = (() => {
  let ac, out, timer, step = 0, next = 0, on = false, phrase = [], root = 0;
  const P = {
    home: [0, , 2, , 4, , 2, , 5, , 4, , 2, , , ,], 'leap-finance': [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 4, 2, 0, 2, 4, 5],
    'hybrid-rag': [0, 4, , 5, 1, 4, , 5, 0, 4, , 5, 2, 4, , 7], 'cardiac-segmentation': [0, , 3, , 5, , 7, 5, , 3, , 5, 0, , , ,],
    pentesting: [0, , 1, , 2, , 3, , 4, , 5, , 7, , , ,], 'aadhaar-analytics': [0, , , 0, , , 4, , 0, , , 0, , 3, , ,],
    'drift-attribution': [0, , 4, , 1, , 5, , 2, , 6, , 3, , 7, ,],
    'tiny-llm': [0, , , 5, , , 9, , , 5, , , 0, , , ,], awards: [0, 2, 4, 7, , 4, 7, 9, , 7, 9, 11, , , 9, ,], hello: [4, , 5, , 7, , 9, , 7, , 5, , 4, , 2, ,],
  };
  const SC = [0, 2, 4, 7, 9];
  const hz = d => 196 * 2 ** ((SC[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5) + root) / 12);
  function pluck(f, t, v = .12, len = .35, type = 'triangle') {
    const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
    o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(f * 6, t); l.frequency.exponentialRampToValueAtTime(f * 1.5, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function tick() {
    while (next < ac.currentTime + .2) {
      const d = phrase[step % 16];
      if (d != null) pluck(hz(d), next, .11);
      if (step % 8 === 0) pluck(hz(step % 16 ? 3 : 0) / 2, next, .16, .6, 'sine');
      if (step % 4 === 2) pluck(5200, next, .012, .04, 'square');
      next += .155; step++;
    }
  }
  return {
    get on() { return on; },
    toggle() {
      on = !on;
      if (on) {
        if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination); }
        ac.resume(); next = ac.currentTime + .05; timer = setInterval(tick, 60);
      } else { clearInterval(timer); ac.suspend(); }
      return on;
    },
    stop(id, i) { phrase = P[id] || [0, , 4, , 2, , 5, , , 4, , 2, , , 7, ,]; root = (i * 2) % 7; step = 0; },
    arrive() { if (on) [0, 2, 4].forEach((d, i) => pluck(hz(d + 5), ac.currentTime + i * .05, .1, .7)); },
    snap() { if (!on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(420, t + .5); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .9); o.connect(g).connect(out); o.start(t); o.stop(t + 1); },
  };
})();
