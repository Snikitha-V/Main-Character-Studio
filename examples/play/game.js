import { Pen, THEMES, PERIOD, INK, BUTTER, PALE, box, disc, cut, drawHunch, drawProof } from './art.js';
import { LEVELS, RIDDLES, drawSolid } from './levels.js';
import { project } from './data.js';
import * as S from './sound.js';

const canvas = document.getElementById('stage'), ctx = canvas.getContext('2d', { alpha: false });
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get() { try { return JSON.parse(localStorage.getItem('hunch-proof-2') || '{}') || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem('hunch-proof-2', JSON.stringify(v)); } catch { /* private mode */ } } };
const raw = store.get(), arr = v => (Array.isArray(v) ? v : []);
export const save = { best: Object.fromEntries(Object.entries(raw.best && typeof raw.best === 'object' ? raw.best : {}).filter(([, v]) => Number.isFinite(v))), secrets: arr(raw.secrets).filter(n => Number.isInteger(n) && n >= 0 && n < 8), scraps: arr(raw.scraps).filter(id => typeof id === 'string' && project(id)), hat: Math.max(0, Math.min(8, raw.hat | 0)), muted: !!raw.muted };
export const persist = () => store.set(save);
S.mute(save.muted);

const hero = kind => ({ kind, x: 0, y: 0, vx: 0, vy: 0, face: 1, sx: 1, sy: 1, lean: 0, ground: false, coyote: 0, buffer: 0, stun: 0, on: null, fly: null, held: false });
const SPEC = { hunch: { run: 305, jump: 800, acc: 3400, w: 15 }, proof: { run: 235, jump: 575, acc: 2600, w: 15 } };
const GRAV = 2250;

export const g = {
  ctx, t: 0, dt: 0, coarse: matchMedia('(pointer: coarse)').matches, get calm() { return mq.matches; },
  hunch: hero('hunch'), proof: hero('proof'), active: null, two: false, level: LEVELS[0], index: 0, L: null, paused: false, won: false, clock: 0,
  parts: [], shakeV: 0, lampR: 1800, lamp: { x: 0, y: 0 }, rockets: 0,
  door: { hunch: false, proof: false }, told2: false,
  on: { say() {}, win() {}, scrap() {}, secret() {}, rule() {}, swap() {} },
  sfx: S.sfx, say(m) { this.on.say(m); }, shake(n) { if (!this.calm) this.shakeV = Math.max(this.shakeV, n); },
  lit(s) { const cx = Math.max(s.x, Math.min(this.lamp.x, s.x + s.w)), cy = Math.max(s.y, Math.min(this.lamp.y, s.y + Math.min(s.h, 40))); return Math.hypot(cx - this.lamp.x, cy - this.lamp.y) < this.reach - 6; },
  reach: 150,
  burst(x, y, cols, n = 10) { if (this.calm) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 80 + Math.random() * 240; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, r: Math.random() * 6, w: 3 + Math.random() * 7, h: 3 + Math.random() * 5, c: cols[i % cols.length], life: .7 + Math.random() * .6, spin: (Math.random() - .5) * 16 }); } if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260); },
  confetti() { for (let i = 0; i < 5; i++) this.burst(this.active.x + (i - 2) * 70, this.active.y - 150, ['#ff5470', '#ffb627', '#7be0c0', '#7cc6fe', '#cdb4ff'], 10); },
  fireworks() { this.rockets = this.calm ? 2 : 22; },
  get heroes() { return [this.hunch, this.proof]; },
  other(h = this.active) { return h === this.hunch ? this.proof : this.hunch; },
  swap() { if (this.won || this.two) return; this.active = this.other(); this.active.sy = 1.25; this.active.sx = .8; S.sfx(this.active === this.proof ? 'swapP' : 'swap'); S.lamp(this.active === this.proof); this.swaps++; this.on.swap(); },
  call() { const a = this.two ? (this.hunch.x > this.proof.x ? this.hunch : this.proof) : this.active, o = this.other(a); if (this.won || o.fly) return; if (!a.ground) { this.calling = .9; return; } this.calling = 0; o.fly = { t: 0, x: o.x, y: o.y, to: a }; S.sfx('call'); },
  reunite() { const p = this.point(); for (const h of this.heroes) this.put(h, p.x + (h === this.hunch ? 16 : -16), p.y); },
  point() { const x = this.L.cps.filter(c => c <= this.reached).pop() ?? this.L.start[0]; const s = this.L.solids.find(s => s.kind === 'ground' && x >= s.x && x <= s.x + s.w); return { x, y: s ? s.y : 0 }; },
  put(h, x, y) { Object.assign(h, { x, y, vx: 0, vy: 0, fly: null, on: null, sx: .6, sy: 1.4, stun: .12 }); },
  load(i, opts = {}) { this.index = i; this.level = LEVELS[i]; this.parts = []; this.rockets = 0; this.won = false; this.door = { hunch: false, proof: false }; this.told2 = false; this.clock = 0; this.reached = -1e9; this.swaps = 0; this.dawn = false; this.L = this.level.build(this); this.L.solids.forEach(s => { s.px = s.x; s.py = s.y; });
    const [x, y] = this.L.start; for (const h of this.heroes) { Object.assign(h, hero(h.kind)); this.put(h, x + (h === this.hunch ? 26 : -22), y); h.stun = 0; } this.reached = x; this.active = this.hunch; S.lamp(false); S.place(i);
    this.lamp = { x: this.proof.x + 24, y: this.proof.y - 32 }; this.cam = null; prepare(this.level.theme); this.lampR = opts.still ? 150 : 1900; this.open = opts.still ? 0 : (opts.wait ?? .25); this.on.swap(); },
};
g.active = g.hunch;

/* ---------- input ---------- */
const keys = new Set(), touch = { hunch: {}, proof: {} };
export const pad = { l: 0, r: 0, j: 0 };
const has = (...k) => k.some(c => keys.has(c));
export const keyboard = {
  down(c) { if (keys.has(c)) return; keys.add(c); if (g.paused) return; if (c === 'KeyE' || c === 'ShiftLeft' || c === 'ShiftRight') g.swap(); if (c === 'KeyQ' || c === 'KeyC') g.call(); },
  up(c) { keys.delete(c); }, clear() { keys.clear(); pad.l = pad.r = pad.j = 0; } };
function intent(h) {
  if (g.won) return { d: 0, j: false };
  if (g.two) return h === g.hunch ? { d: has('KeyD') - has('KeyA'), j: has('KeyW', 'Space') } : { d: has('ArrowRight') - has('ArrowLeft'), j: has('ArrowUp', 'Enter') };
  if (h !== g.active) return { d: 0, j: false };
  return { d: Math.sign(has('ArrowRight', 'KeyD') - has('ArrowLeft', 'KeyA') + (pad.r ? 1 : 0) - (pad.l ? 1 : 0)), j: has('Space', 'ArrowUp', 'KeyW') || !!pad.j };
}

/* ---------- simulation ---------- */
const solidNow = s => !s.off && s.truth !== 'false' && (s.truth !== 'hidden' || g.lit(s));
const atDoor = h => h.ground && Math.abs(h.x - g.L.door[0]) < 44 && Math.abs(h.y - g.L.door[1]) < 30;
function moveHero(h, dt) {
  const sp = SPEC[h.kind], w = sp.w, L = g.L;
  if (h.fly) { const f = h.fly; f.t += dt / .34; const k = Math.min(1, f.t), e = k * k * (3 - 2 * k), tx = atDoor(f.to) ? L.door[0] : f.to.x - f.to.face * 12; h.x = f.x + (tx - f.x) * e; h.y = f.y + (f.to.y - f.y) * e - Math.sin(k * Math.PI) * 90; h.sx = .8; h.sy = 1.2; if (k >= 1) { h.fly = null; h.vx = 0; h.vy = 0; h.sx = 1.3; h.sy = .7; } return; }
  const { d, j } = intent(h); h.stun -= dt;
  if (h.on && solidNow(h.on) && h.x > h.on.x - w && h.x < h.on.x + h.on.w + w) { h.x += h.on.x - h.on.px; h.y = h.on.y; }
  const target = h.stun > 0 ? h.vx * .9 : d * sp.run, a = sp.acc * (h.ground ? 1 : .72) * dt; h.vx += Math.max(-a, Math.min(a, target - h.vx)); if (d && h.stun <= 0) h.face = d;
  if (j && !h.held) h.buffer = .13; h.held = j; h.buffer -= dt; h.coyote = h.ground ? .1 : h.coyote - dt;
  if (h.buffer > 0 && h.coyote > 0) { h.vy = -sp.jump; h.buffer = 0; h.coyote = 0; h.ground = false; h.on = null; h.sx = .72; h.sy = 1.35; h.rise = true; S.sfx(h.kind === 'hunch' ? 'jump' : 'jumpP'); g.burst(h.x, h.y, ['#ffffffaa'], 4); }
  if (h.rise && !j && h.vy < -260) { h.vy = -260; } if (h.vy >= 0) h.rise = false;
  h.vy = Math.min(1000, h.vy + GRAV * dt * (Math.abs(h.vy) < 90 ? .7 : 1));
  const oy = h.y, H = 36, near = L.solids.filter(s => s.x < h.x + 60 && s.x + s.w > h.x - 60 && solidNow(s));
  h.x += h.vx * dt;
  for (const s of near) if (!s.oneway && h.x + w > s.x && h.x - w < s.x + s.w && h.y > s.y + 3 && h.y - H < s.y + s.h) { h.x = h.x < s.x + s.w / 2 ? s.x - w : s.x + s.w + w; h.vx = 0; }
  h.x = Math.max(14, Math.min(L.w - 14, h.x));
  h.y += h.vy * dt; const was = h.ground, vy = h.vy; h.ground = false; h.on = null;
  for (const s of near) { if (h.x + w <= s.x || h.x - w >= s.x + s.w) continue;
    if (h.vy >= 0 && oy <= s.y + (s.oneway ? 4 + Math.max(0, s.py - s.y) : 12) && h.y >= s.y) { h.y = s.y; h.vy = 0; h.ground = true; h.on = s; }
    else if (!s.oneway && h.vy < 0 && h.y - H < s.y + s.h && oy - H >= s.y + s.h - 4) { h.y = s.y + s.h + H; h.vy = 20; } }
  if (h.ground && !was) { if (vy > 240) { h.sx = 1 + Math.min(.45, vy / 1700); h.sy = 1 - Math.min(.4, vy / 1900); S.sfx('land'); g.burst(h.x, h.y, ['#ffffff99'], 3); } h.on?.land?.(h, g); }
  if (h.ground && h.on?.kind === 'ground' && h === g.active) g.reached = Math.max(g.reached, h.x);
  h.sx += (1 - h.sx) * Math.min(1, dt * 13); h.sy += (1 - h.sy) * Math.min(1, dt * 13); h.lean += (h.vx * .00055 - h.lean) * Math.min(1, dt * 12);
  if (h.y > (L.kill ?? 360)) { S.sfx('fall'); g.burst(h.x, h.y - 40, ['#ff5470', '#ffe27a', '#fff'], 14); const p = g.point(); if (h === g.active || g.two) L.fell?.(h); if (h !== g.active && g.active.ground && !g.two) { h.y = p.y; h.fly = { t: 0, x: h.x, y: g.active.y + 100, to: g.active }; } else g.put(h, p.x + (h === g.hunch ? 12 : -12), p.y); }
}
export function step(dt) {
  const L = g.L; g.t += dt; g.dt = dt; if (!g.won) g.clock += dt;
  for (const s of L.solids) { s.px = s.x; s.py = s.y; }
  L.update?.(dt); for (const e of L.ents) e.update?.(dt);
  for (const h of g.heroes) moveHero(h, dt);
  if (g.calling > 0) { g.calling -= dt; if (g.active.ground) g.call(); }
  if (g.two && Math.abs(g.hunch.x - g.proof.x) > view.w * .85) g.call();
  const p = g.proof, big = g.two || g.active === p; g.reach += ((big ? 195 : 150) - g.reach) * Math.min(1, dt * 7);
  g.lamp.x += (p.x + p.face * 24 - g.lamp.x) * Math.min(1, dt * 16); g.lamp.y += (p.y - 32 - g.lamp.y) * Math.min(1, dt * 16);
  if (g.won) { g.lampR += (2100 - g.lampR) * Math.min(1, dt * (g.calm ? 30 : 2.6)); if (!g.told && (g.lampR > 1100 || g.calm)) { g.told = true; g.on.win(); } }
  else if (g.dawn) { g.lampR += (60 + g.lampR * 5.2) * dt; if (g.lampR > 1900) { g.dawn = false; g.open = .45; } }
  else if (g.open > 0) g.open -= dt; else g.lampR += (g.reach - g.lampR) * Math.min(1, dt * (g.calm ? 30 : g.lampR > 260 ? 3.4 : 12));
  for (const q of g.parts) { q.life -= dt; q.vy += 700 * dt; q.vx *= 1 - dt * 1.5; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.spin * dt; } g.parts = g.parts.filter(q => q.life > 0); g.shakeV *= 1 - dt * 9;
  if (g.rockets > 0 && Math.random() < dt * 5) { g.rockets--; const x = view.x + Math.random() * view.w, y = view.y + view.h * (.1 + Math.random() * .35), c = [['#ff5470', '#ffd35c'], ['#7be0c0', '#fff'], ['#7cc6fe', '#cdb4ff']][(Math.random() * 3) | 0]; for (let i = 0; i < 26; i++) g.parts.push({ x, y, vx: Math.cos(i * .2417) * (260 + i % 2 * 120), vy: Math.sin(i * .2417) * (260 + i % 2 * 120) - 60, r: 0, w: 6, h: 6, c: c[i % 2], life: 1.3, spin: 4 }); S.sfx('note', (Math.random() * 9) | 0); }
  for (const s of L.scraps) if (!s.got) for (const h of g.heroes) if (Math.hypot(h.x - s[1], h.y - 20 - s[2]) < 40) { s.got = g.t; if (!save.scraps.includes(s[0])) save.scraps.push(s[0]); persist(); S.sfx('scrap'); g.burst(s[1], s[2], ['#fff', BUTTER, '#ff5470'], 14); g.on.scrap(project(s[0])); }
  if (!L.found) for (const h of g.heroes) if (Math.hypot(h.x - L.secret[0], h.y - 18 - L.secret[1]) < 46 && Math.hypot(g.lamp.x - L.secret[0], g.lamp.y - L.secret[1]) < g.reach + 10) { L.found = true; if (!save.secrets.includes(g.index)) save.secrets.push(g.index); save.hat = Math.min(8, g.index + 1); persist(); S.sfx('secret'); g.confetti(); g.on.secret(RIDDLES[g.index]); }
  if (!g.won) door();
}
// both heroes leave together: one at the door waits for the other
function door() {
  const here = g.heroes.filter(atDoor); g.door.hunch = here.includes(g.hunch); g.door.proof = here.includes(g.proof);
  if (here.length === 2) return win();
  if (here.length && !g.told2) { g.told2 = true; const missing = g.other(here[0]), name = missing === g.hunch ? 'Hunch' : 'Proof';
    g.say(g.two ? `The door waits for both of you. Walk ${name} in, or ${g.coarse ? 'tap Call' : 'press Q'}.` : here[0] !== g.active ? `Now bring ${name} to the door too.` : `Both go through. ${g.coarse ? 'Tap Call' : 'Press Q'} to bring ${name}.`); }
  if (g.heroes.every(h => Math.abs(h.x - g.L.door[0]) > 110)) g.told2 = false;
}
function win() { g.won = true; g.told = false; g.time = g.clock; const b = save.best[g.level.id]; g.record = !(typeof b === 'number' && b <= g.clock); if (g.record) save.best[g.level.id] = Math.round(g.clock * 10) / 10; persist(); S.sfx('door'); g.confetti(); }

/* ---------- drawing ---------- */
export const view = { x: 0, y: 0, w: 900, h: 560, s: 1 };
let dpr = 1, cache = { key: '' };
export function resize() { dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75); const W = innerWidth, H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; const tall = H > W; view.s = tall ? W / 505 : H / 560; if (!tall && W / view.s < 760) view.s = W / 760; view.w = W / view.s; view.h = H / view.s; view.tall = tall; cache.key = ''; if (g.L) { prepare(g.level.theme); g.cam = null; } }
const TOP = 860, LOW = 290;
function prepare(theme) { const q = Math.min(1.35, view.s * dpr), key = theme + q; if (cache.key === key) return; const L = {}; for (const mode of ['paper', 'plan']) L[mode] = THEMES[theme].layers.map((fn, i) => { const c = document.createElement('canvas'); c.width = PERIOD * q; c.height = (TOP + LOW) * q; const x = c.getContext('2d'); x.scale(q, q); x.translate(0, TOP);
      const P = new Pen(x, mode); // draw thrice so shapes wrap at the seam
      for (const o of [-PERIOD, 0]) { x.save(); x.translate(o, 0); x.beginPath(); x.rect(0, -TOP, PERIOD * 2, TOP + LOW); x.clip(); if (mode === 'plan') x.globalAlpha = [.35, .5, .7][i]; fn(P); x.restore(); } return c; }); cache = { key, L }; }
export function thumb(theme, c) { const x = c.getContext('2d'), k = c.width / 460; x.scale(k, k); const t = THEMES[theme], gr = x.createLinearGradient(0, 0, 0, 460); gr.addColorStop(0, t.sky[0]); gr.addColorStop(1, t.sky[1]); x.fillStyle = gr; x.fillRect(0, 0, 460, 460); x.translate(-({ doorstep: 860, hybrid: 260, uidai: 700, scan: 40, bell: 560, pockets: 240, rooms: 180, table: 300 }[theme]), 400); const P = new Pen(x, 'paper'); t.layers.forEach(f => f(P)); P.shape(cut(-100, 10, 2000, 200, 3), t.ground); P.shape(cut(-100, 6, 2000, 12, 4), t.top); }
let grain; function makeGrain() { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() > .5 ? 255 : 20; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 10; } x.putImageData(d, 0, 0); grain = ctx.createPattern(c, 'repeat'); }
function world(mode) {
  const P = new Pen(ctx, mode), plan = mode === 'plan', L = g.L, th = THEMES[g.level.theme];
  if (plan) { ctx.fillStyle = BUTTER; ctx.fillRect(view.x, view.y, view.w, view.h); ctx.strokeStyle = 'rgba(35,26,77,.13)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = Math.floor(view.x / 40) * 40; x < view.x + view.w; x += 40) { ctx.moveTo(x, view.y); ctx.lineTo(x, view.y + view.h); } for (let y = Math.floor(view.y / 40) * 40; y < view.y + view.h; y += 40) { ctx.moveTo(view.x, y); ctx.lineTo(view.x + view.w, y); } ctx.stroke(); }
  else { const gr = ctx.createLinearGradient(0, view.y, 0, view.y + view.h); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); ctx.fillStyle = gr; ctx.fillRect(view.x, view.y, view.w, view.h); }
  const calm = g.calm; cache.L[mode].forEach((c, i) => { const par = calm ? 0 : [.86, .66, .4][i]; let x = view.x * par; const y = (view.y - view.base) * par * .7 - TOP; x -= Math.ceil((x - view.x) / PERIOD) * PERIOD; for (; x < view.x + view.w; x += PERIOD) if (x + PERIOD > view.x) ctx.drawImage(c, x, y, PERIOD, TOP + LOW); });
  { const y0 = 90, y1 = 300, gr = ctx.createLinearGradient(0, y0, 0, y1), c = plan ? '#ffe27a' : th.pit || th.ground; gr.addColorStop(0, c + '00'); gr.addColorStop(1, c); ctx.fillStyle = gr; ctx.fillRect(view.x, y0, view.w, Math.max(0, view.y + view.h - y0)); }
  if (g.index && innerHeight > 500) { const n = g.level.name; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '900 58px "Londrina Solid"'; const w = ctx.measureText(n).width; if (plan) { ctx.font = '58px "Londrina Outline"'; ctx.save(); ctx.translate(40, -286); ctx.scale(w / ctx.measureText(n).width, 1); ctx.fillStyle = INK; ctx.fillText(n, 0, 0); ctx.restore(); } else { ctx.fillStyle = 'rgba(25,8,45,.26)'; ctx.fillText(n, 43, -281); ctx.fillStyle = th.ink; ctx.fillText(n, 40, -286); } }
  const seen = s => s.x < view.x + view.w + 20 && s.x + s.w > view.x - 20;
  for (const s of L.solids) if (s.bg && seen(s)) drawSolid(P, s, g);
  // door
  const [dx, dy] = L.door; ctx.save(); ctx.translate(dx, dy); if (!plan) { const r = ctx.createRadialGradient(0, -40, 6, 0, -40, 120); r.addColorStop(0, '#ffe27acc'); r.addColorStop(1, '#ffe27a00'); ctx.fillStyle = r; ctx.fillRect(-120, -160, 240, 240); }
  P.shape(p => { p.moveTo(-36, 0); p.lineTo(-36, -58); p.arc(0, -58, 36, Math.PI, 0); p.lineTo(36, 0); p.closePath(); }, INK, { lift: 6 }); P.shape(p => { p.moveTo(-26, 0); p.lineTo(-26, -56); p.arc(0, -56, 26, Math.PI, 0); p.lineTo(26, 0); p.closePath(); }, BUTTER, { lift: 0, wash: '#fffbe6' }); P.text('out', 0, -30, 22, { color: INK });
  [['hunch', '#ff5470', 'H'], ['proof', '#7be0c0', 'P']].forEach(([k, col, ch], i) => { const on = g.door[k] || g.won, x = i ? 17 : -17; P.shape(disc(x, -114, 13), on ? col : INK, { lift: 3, edge: col, ew: 3, wash: on ? '#fff' : BUTTER }); P.text(ch, x, -108, 18, { color: on ? INK : plan ? INK : '#fff' }); });
  if (!g.won && g.door.hunch !== g.door.proof) P.text(`waiting for ${g.door.hunch ? 'Proof' : 'Hunch'}`, 0, -136, 19, { color: plan ? INK : '#fff' });
  ctx.restore();
  for (const s of L.solids) if (!s.bg && seen(s)) drawSolid(P, s, g);
  for (const e of L.ents) e.draw?.(P, g);
  for (const s of L.scraps) if (!s.got) { ctx.save(); ctx.translate(s[1], s[2] + Math.sin(g.t * 2.4 + s[1]) * 6); ctx.rotate(Math.sin(g.t * 1.7 + s[1]) * .16); P.shape(s.path ||= cut(-15, -19, 30, 38, s[1], 4), '#fff', { lift: 6, wash: '#fffbe6' }); P.line(p => { p.moveTo(-8, -9); p.lineTo(8, -10); p.moveTo(-8, -1); p.lineTo(6, -1); p.moveTo(-8, 7); p.lineTo(8, 7); }, '#ff5470', 3); ctx.restore(); }
  if (plan && !L.found) { const [x, y] = L.secret; ctx.save(); ctx.translate(x, y + Math.sin(g.t * 2) * 3); P.shape(p => { p.moveTo(-15, 22); p.lineTo(-15, -8); p.arc(0, -8, 15, Math.PI, 0); p.lineTo(15, 22); p.closePath(); }, '', { wash: INK }); ctx.fillStyle = BUTTER; ctx.font = '26px "Londrina Solid"'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 13); ctx.restore(); }
  const a = g.active, o = g.other(); // thread between the two
  P.line(p => { p.moveTo(g.hunch.x, g.hunch.y - 16); p.quadraticCurveTo((g.hunch.x + g.proof.x) / 2, Math.max(g.hunch.y, g.proof.y) - 16 + Math.min(60, 500 / (1 + Math.abs(g.hunch.x - g.proof.x) * .05)), g.proof.x, g.proof.y - 18); }, 'rgba(255,246,214,.55)', 1.6, { dash: [3, 5] });
  for (const h of [o, a]) h === g.hunch ? drawHunch(P, h, g.t, save.hat) : drawProof(P, h, g.t, a === h);
  if (!g.two && !g.won) { ctx.save(); ctx.translate(a.x, a.y - (a === g.hunch ? 68 : 58) + Math.sin(g.t * 5) * 3); P.shape(p => { p.moveTo(-7, -7); p.lineTo(7, -7); p.lineTo(0, 3); p.closePath(); }, '#fff', { lift: 2 }); ctx.restore(); }
  for (const q of g.parts) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.globalAlpha = Math.min(1, q.life * 2.5); ctx.fillStyle = plan ? INK : q.c; ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); ctx.restore(); }
}
export function draw(dt = 1 / 60) {
  if (!g.L) return; const a = g.active, L = g.L, fx = g.two ? (g.hunch.x + g.proof.x) / 2 : a.x + a.face * 46, base = -view.h * (view.tall ? .56 : .7), minY = Math.min(a.y, 60);
  view.base = base; const tx = Math.max(0, Math.min(L.w - view.w, fx - view.w * .44)), ty = base + Math.max(-600, Math.min(a.y > 40 ? Math.min(a.y, 170) * .6 : a.y < -170 ? a.y + 170 : 0, 200));
  if (!g.cam) g.cam = { x: L.w < view.w ? (L.w - view.w) / 2 : tx, y: ty }; const k = Math.min(1, dt * 6); g.cam.x += ((L.w < view.w ? (L.w - view.w) / 2 : tx) - g.cam.x) * k; g.cam.y += (ty - g.cam.y) * Math.min(1, dt * 5);
  view.x = g.cam.x; view.y = g.cam.y; const m = view.s * dpr, sh = g.shakeV > .3 ? g.shakeV : 0;
  ctx.setTransform(m, 0, 0, m, -view.x * m + (Math.random() - .5) * sh * m, -view.y * m + (Math.random() - .5) * sh * m); ctx.globalAlpha = 1;
  const { x, y } = g.lamp, R = g.lampR, far = Math.max(Math.hypot(x - view.x, y - view.y), Math.hypot(x - view.x - view.w, y - view.y), Math.hypot(x - view.x, y - view.y - view.h), Math.hypot(x - view.x - view.w, y - view.y - view.h));
  if (R < far) { if (g.dawn) { ctx.fillStyle = '#17103a'; ctx.fillRect(view.x - 20, view.y - 20, view.w + 40, view.h + 40); } else world('paper'); const gl = ctx.createRadialGradient(x, y, R * .9, x, y, R * 1.35); gl.addColorStop(0, 'rgba(255,226,122,.5)'); gl.addColorStop(1, 'rgba(255,226,122,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, R * 1.35, 0, 7); ctx.fill(); }
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip(); world('plan'); ctx.restore();
  if (R < far) { ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.setLineDash([2, 9]); ctx.lineDashOffset = g.calm ? 0 : -g.t * 12; ctx.beginPath(); ctx.arc(x, y, R - 7, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  if (!grain) makeGrain(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = grain; ctx.fillRect(0, 0, canvas.width, canvas.height);
}
export const lampOnScreen = () => [Math.max(0, Math.min(innerWidth, (g.lamp.x - view.x) * view.s)), Math.max(0, Math.min(innerHeight, (g.lamp.y - view.y) * view.s))];
export const toWorld = (x, y) => [x / view.s + view.x, y / view.s + view.y];

let lastT = 0, acc = 0, frame = 0;
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - lastT) / 1000 || 0); lastT = now; if (g.paused || !g.L || g.manual) return; acc += dt; while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120; } g.dt = dt; draw(dt); if (++frame % 6 === 0) g.on.rule(g.L.rule?.()); }
export const start = () => { resize(); requestAnimationFrame(loop); };
