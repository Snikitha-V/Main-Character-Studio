// All sound is synthesised here. No samples.
let ac, out, filt, timer, step = 0, root = 57, on = true, next = 0;
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const hz = m => 440 * 2 ** ((m - 69) / 12);
export const wake = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2600; filt.connect(out); next = ac.currentTime + .1; timer = setInterval(tick, 90); } if (ac.state === 'suspended') ac.resume(); };
export const mute = v => { on = !v; if (ac) out.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .03); };
export const place = i => { root = [57, 53, 52, 50, 55, 60, 58, 51, 57][i] ?? 57; };
export const lamp = v => filt && filt.frequency.setTargetAtTime(v ? 900 : 2600, ac.currentTime, .15);
function tone(f, d, { type = 'triangle', v = .2, to, at = 0, dest } = {}) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(dest || out); o.start(t); o.stop(t + d + .02); }
function hiss(d, v = .15, f = 1200) { if (!ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(out); s.start(); }
let quiet = false; export const hush = v => { quiet = v; };
function tick() { if (!on || quiet || document.hidden || ac.state !== 'running') { next = Math.max(next, ac.currentTime + .1); return; }
  while (next < ac.currentTime + .25) { const at = next - ac.currentTime, bar = (step >> 4) % 4, shift = [0, -3, 5, -5][bar], q = step % 16;
    const h = Math.sin(step * 12.9898 + root) * 43758.5453, r = h - Math.floor(h);
    if (q % 8 === 0) tone(hz(root - 12 + shift), .9, { type: 'sine', v: .16, at, dest: filt });
    if ([0, 3, 6, 10, 12].includes(q) || r > .8) tone(hz(root + 12 + shift + SCALE[(r * 6) | 0]), .45, { v: .06, at, dest: filt });
    step++; next += .17; } }
export function sfx(n, a = 0) { if (!ac || !on) return; const T = tone;
  ({ jump: () => T(260, .16, { to: 560, v: .13 }), jumpP: () => T(170, .15, { to: 300, v: .15, type: 'square' }), land: () => hiss(.07, .12, 380), swap: () => { T(520, .1, { v: .12 }); T(780, .14, { v: .12, at: .06 }); }, swapP: () => { T(780, .1, { v: .12 }); T(390, .2, { v: .14, at: .06 }); },
    call: () => T(300, .3, { to: 900, v: .1 }), note: () => T(hz(root + 12 + SCALE[a % 10]), .6, { v: .2 }), good: () => [0, 4, 7, 12].forEach((k, i) => T(hz(69 + k), .3, { v: .12, at: i * .055 })), bad: () => { T(180, .22, { to: 110, type: 'square', v: .09 }); },
    fall: () => T(500, .4, { to: 90, v: .14 }), pick: () => { T(660, .08, { v: .13 }); T(990, .12, { v: .13, at: .05 }); }, scrap: () => [12, 16, 19].forEach((k, i) => T(hz(69 + k), .25, { v: .09, at: i * .05 })), weigh: () => T(120, .25, { to: 200, v: .16, type: 'sawtooth' }), gate: () => { hiss(.5, .25, 240); T(70, .5, { to: 140, v: .2 }); }, bell: () => [1, 2.4, 3.8].forEach((k, i) => T(392 * k, 1.6 / (i + 1), { v: .16 / (i + 1), type: 'sine' })),
    fairy: () => [12, 19, 24].forEach((k, i) => T(hz(64 + k), .2, { v: .07, at: i * .04, type: 'sine' })), reap: () => { hiss(.25, .3, 700); T(300, .35, { to: 60, v: .18 }); }, bump: () => T(140, .15, { to: 80, v: .18, type: 'square' }), shuffle: () => [0, 1, 2, 3].forEach(i => setTimeout(() => hiss(.05, .2, 1500), i * 55)), tick: () => T(900, .03, { v: .05 }), low: () => T(110, .3, { v: .16 }),
    door: () => [0, 7, 12, 16, 19].forEach((k, i) => T(hz(root + 12 + k), .8, { v: .12, at: i * .07 })), secret: () => [0, 3, 6, 9, 12, 15].forEach((k, i) => T(hz(72 + k), .3, { v: .1, at: i * .06, type: 'sine' })) }[n] || (() => {}))(); }
