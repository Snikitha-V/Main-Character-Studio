// Two worlds, one drawing. Every shape is drawn once and rendered twice:
// as cut paper outside the lamplight, as its own pencil plan inside it.
export const INK = '#231a4d', BUTTER = '#ffe27a', PALE = '#fff6d6';
const TAU = Math.PI * 2;
export const rng = seed => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;

export class Pen {
  constructor(ctx, mode) { this.c = ctx; this.mode = mode; }
  get plan() { return this.mode === 'plan'; }
  shape(fn, color, o = {}) {
    const p = fn instanceof Path2D ? fn : new Path2D(); if (p !== fn) fn(p);
    const c = this.c;
    if (this.plan) {
      if (o.ghost) return p;
      if (!o.open) { c.fillStyle = o.wash || BUTTER; c.fill(p); }
      c.strokeStyle = INK; c.lineWidth = o.lw || 1.6; c.setLineDash(o.dash || []); c.stroke(p); c.setLineDash([]);
    } else {
      if (o.planOnly) return p;
      if (o.lift !== 0) { const l = o.lift || 4; c.save(); c.translate(l * .5, l); c.fillStyle = 'rgba(25,8,45,.26)'; c.fill(p); c.restore(); }
      c.fillStyle = color; c.fill(p);
      if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = o.ew || 2.5; c.stroke(p); }
    }
    return p;
  }
  line(fn, color, w = 2, o = {}) {
    const p = new Path2D(); fn(p); const c = this.c;
    c.lineCap = c.lineJoin = 'round'; c.setLineDash(o.dash || []);
    c.strokeStyle = this.plan ? INK : color; c.lineWidth = this.plan ? Math.min(w, 1.6) : w; c.stroke(p); c.setLineDash([]);
  }
  text(s, x, y, size, o = {}) {
    const c = this.c;
    c.font = `${o.w || 400} ${size}px ${o.body ? '"Alegreya Sans"' : '"Londrina Solid"'}, sans-serif`;
    c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = this.plan ? INK : o.color || PALE; c.fillText(s, x, y);
  }
}

// a rectangle cut by hand
export function cut(x, y, w, h, seed = 1, j = 3) {
  const p = new Path2D(), r = rng(seed * 7919 + 13), n = v => v + (r() - .5) * j;
  const nx = Math.max(1, Math.round(w / 90)), ny = Math.max(1, Math.round(h / 90));
  p.moveTo(n(x), n(y));
  for (let i = 1; i <= nx; i++) p.lineTo(n(x + w * i / nx), y + (r() - .5) * j * .5);
  for (let i = 1; i <= ny; i++) p.lineTo(n(x + w), n(y + h * i / ny));
  for (let i = nx - 1; i >= 0; i--) p.lineTo(n(x + w * i / nx), n(y + h));
  p.closePath(); return p;
}
export const poly = (...a) => p => { a.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); };
export const disc = (x, y, r) => p => p.arc(x, y, r, 0, TAU);
export const box = (x, y, w, h, r = 6) => p => p.roundRect(x, y, w, h, r);

/* ---------- heroes ---------- */
const HATS = [
  null,
  (P) => P.shape(poly([-10, -30], [10, -30], [1, -56]), '#ffb627', { lift: 0 }),                                   // party cone
  (P) => { P.shape(box(-15, -36, 30, 6, 2), '#5ed3a8', { lift: 0 }); P.shape(box(-9, -52, 18, 17, 2), '#5ed3a8', { lift: 0 }); }, // top hat
  (P) => P.line(p => p.ellipse(0, -44, 13, 4.5, 0, 0, TAU), '#ffe27a', 4),                                          // halo
  (P) => P.shape(poly([-13, -30], [-15, -48], [-6, -38], [0, -52], [6, -38], [15, -48], [13, -30]), '#ffc93c', { lift: 0 }), // crown
  (P) => { P.line(p => { p.moveTo(-5, -32); p.lineTo(-11, -50); p.moveTo(5, -32); p.lineTo(11, -50); }, '#231a4d', 3); P.shape(disc(-11, -51, 4), '#ffb627', { lift: 0 }); P.shape(disc(11, -51, 4), '#ffb627', { lift: 0 }); }, // antennae
  (P) => { P.shape(p => { p.arc(0, -30, 15, Math.PI, 0); p.closePath(); }, '#7cc6fe', { lift: 0 }); P.shape(box(0, -34, 24, 5, 2), '#7cc6fe', { lift: 0 }); }, // cap
  (P) => [-8, 0, 8].forEach((x, i) => P.shape(p => p.ellipse(x, -40 + Math.abs(x) * .4, 4, 11, x * .05, 0, TAU), ['#ffb627', '#5ed3a8', '#7cc6fe'][i], { lift: 0 })), // feathers
  (P) => P.shape(p => { p.moveTo(-14, -30); p.quadraticCurveTo(0, -62, 20, -44); p.quadraticCurveTo(8, -44, 13, -30); p.closePath(); }, '#c4a5ff', { lift: 0 }), // nightcap
];
function eye(P, x, y, r, look, blink) {
  P.shape(p => p.ellipse(x, y, r, Math.max(.8, r * blink), 0, 0, TAU), '#fff', { lift: 0, lw: 1.3 });
  if (blink > .4) { P.c.fillStyle = INK; P.c.beginPath(); P.c.arc(x + look[0], y + look[1], r * .52, 0, TAU); P.c.fill(); }
}
export function drawHunch(P, h, t, hat) {
  const c = P.c, d = h.face; c.save(); c.translate(h.x, h.y); c.scale(h.sx, h.sy); c.scale(d, 1); c.rotate(h.lean * d);
  const run = h.ground && Math.abs(h.vx) > 30, k = t * 17, tail = Math.sin(t * 5) * 3 - Math.min(14, Math.abs(h.vx) * .035), up = Math.max(-12, Math.min(12, h.vy * .02));
  for (const s of [-1, 1]) { const a = run ? Math.sin(k + (s > 0 ? Math.PI : 0)) : 0;
    P.line(p => { p.moveTo(s * 6, -7); p.lineTo(s * 6 + a * 8, -Math.max(0, Math.cos(k + (s > 0 ? Math.PI : 0)) * (run ? 5 : 0))); }, INK, 4.5); }
  // an opening quotation mark: something about to be said
  const body = new Path2D(); body.moveTo(16, -17); body.bezierCurveTo(17, -2, -17, -1, -18, -17); body.bezierCurveTo(-20, -32, -16 + tail, -44 - up, -2 + tail, -54 - up);
  body.bezierCurveTo(-3 + tail * .5, -44, 0, -35, 5, -33); body.bezierCurveTo(12, -31, 16, -26, 16, -17); body.closePath();
  P.shape(body, '#ff5470', { edge: '#fff1ec', ew: 2.4, lw: 2.2 });
  const bl = (t % 3.7) < .12 ? .1 : 1;
  eye(P, 3, -20, 5.6, [1.8, h.vy > 200 ? 1.6 : h.vy < -200 ? -1.6 : 0], bl); eye(P, 13, -20, 4.8, [1.4, h.vy > 200 ? 1.6 : h.vy < -200 ? -1.6 : 0], bl);
  if (!h.ground) { c.fillStyle = INK; c.beginPath(); c.ellipse(9, -9, 3, 3.6, 0, 0, TAU); c.fill(); } else P.line(p => p.arc(8.5, -11, 3.5, .2, Math.PI - .4), INK, 1.8);
  if (HATS[hat]) { c.translate(0, 0); HATS[hat](P); }
  c.restore();
}
export function drawProof(P, h, t, on) {
  const c = P.c, d = h.face; c.save(); c.translate(h.x, h.y); c.scale(h.sx * d, h.sy); c.rotate(h.lean * d * .6);
  const run = h.ground && Math.abs(h.vx) > 30, k = t * 13;
  for (const s of [-1, 1]) P.line(p => { p.moveTo(s * 8, -7); p.lineTo(s * 8 + (run ? Math.sin(k + s) * 5 : 0), -(run ? Math.max(0, Math.cos(k + s) * 4) : 0)); }, INK, 5);
  // the small square that ends a proof
  P.shape(cut(-16, -37, 32, 32, 5, 2), '#2f2670', { edge: BUTTER, ew: 2.4, lw: 2.2, wash: '#ffd24a' });
  const bl = (t % 4.9) < .14 ? .1 : 1;
  eye(P, 6, -23, 8, [2, 0], bl); P.line(p => p.arc(6, -23, 10, 0, TAU), BUTTER, 2);
  P.line(p => { p.moveTo(2, -11); p.lineTo(10, -11.5); }, BUTTER, 2);
  const sw = Math.sin(t * 3) * .08 - h.vx * .0006; c.translate(13, -20); P.line(p => { p.moveTo(0, 0); p.lineTo(11, -14); }, BUTTER, 3.2); c.translate(11, -14); c.rotate(sw);
  P.line(p => { p.moveTo(0, 0); p.lineTo(0, 5); }, BUTTER, 2);
  P.shape(p => p.roundRect(-6, 5, 12, 14, 4), on ? '#fff3b0' : BUTTER, { lift: 0, edge: '#ffb627', ew: 2 });
  c.restore();
}

/* ---------- places ---------- */
// far layers repeat every W units
const W = 1600;
const hills = (P, y, a, col, seed, n = 5) => { const r = rng(seed), o = [r() * 6, r() * 6];
  P.shape(p => { p.moveTo(0, 300); for (let x = 0; x <= W; x += 20) { const q = x / W * TAU; p.lineTo(x, y - a * (.5 + .3 * Math.sin(q * 2 + o[0]) + .2 * Math.sin(q * n + o[1]))); } p.lineTo(W, 300); p.closePath(); }, col, { lift: 9 }); };
const moon = (P, x, y, r, col, halo) => { if (halo) for (let i = 3; i > 0; i--) P.shape(disc(x, y, r + i * r * .32), halo[3 - i], { lift: 0 }); P.shape(disc(x, y, r), col, { lift: 6 }); };
const many = (n, seed, f) => { const r = rng(seed); for (let i = 0; i < n; i++) f(i * W / n + 30 + r() * (W / n) * .4, r, i); };
const pine = (P, x, y, s, col) => { for (let i = 0; i < 3; i++) P.shape(poly([x - s * (.5 - i * .12), y - i * s * .42], [x + s * (.5 - i * .12), y - i * s * .42], [x, y - s * .8 - i * s * .42]), col, { lift: 4 }); };
const stars = (P, seed, col, n = 40) => many(n, seed, (x, r) => { const y = -180 - r() * 620, s = 2 + r() * 4; P.shape(poly([x, y - s * 2], [x + s * .5, y - s * .5], [x + s * 2, y], [x + s * .5, y + s * .5], [x, y + s * 2], [x - s * .5, y + s * .5], [x - s * 2, y], [x - s * .5, y - s * .5]), col, { lift: 0, lw: 1 }); });

export const THEMES = {
  doorstep: { sky: ['#1b8a84', '#127070'], ground: '#0c3f52', top: '#ffb627', plat: '#ff8a5c', ink: '#fff6d6', layers: [
    P => { moon(P, 1130, -330, 74, '#ffd76e', ['#2a9a8c', '#46ab8f', '#77bd8d']); many(7, 3, (x, r) => cloud(P, x, -300 - r() * 330, 60 + r() * 50, '#49b3a0')); },
    P => { hills(P, -130, 170, '#137078', 4); many(6, 9, (x, r, i) => house(P, x, -118 - r() * 24, 62 + r() * 30, ['#e8604c', '#f29e4c', '#8b5bb5'][i % 3], r)); hills(P, -60, 90, '#105a68', 12, 4); },
    P => { hills(P, -8, 70, '#0e4a5c', 21, 6); many(9, 5, (x, r) => pine(P, x, -20, 60 + r() * 50, '#0b5a5c')); }] },
  hybrid: { sky: ['#7a2f86', '#5a1f6d'], ground: '#2c0f3d', top: '#ff9a6b', plat: '#ffb627', ink: '#ffe9ff', layers: [
    P => { moon(P, 380, -420, 60, '#ffc2a1', ['#87388f', '#994296', '#b3519a']); many(7, 31, (x, r) => { const h = 300 + r() * 330; P.shape(cut(x, -h, 150, h + 300, x | 0, 5), '#8c3f97', { lift: 9 }); P.shape(p => { p.arc(x + 75, -h + 80, 34, Math.PI, 0); p.lineTo(x + 109, -h + 170); p.lineTo(x + 41, -h + 170); p.closePath(); }, '#ffcf8a', { lift: 0 }); }); },
    P => many(5, 33, (x, r, i) => shelf(P, x, 220, 300 + r() * 200, r, '#46155a')),
    P => many(6, 37, (x, r) => { let y = 0; for (let i = 0; i < 3 + r() * 5; i++) { const w = 90 + r() * 60, h = 16 + r() * 14; y -= h; P.shape(cut(x + r() * 16, y, w, h, i + x | 0, 3), ['#e8476a', '#f5a14a', '#3aa99f', '#5b59c9', '#d86fb0'][(r() * 5) | 0], { lift: 4 }); } })] },
  uidai: { sky: ['#ff9d3d', '#f57e34'], ground: '#5c1626', top: '#ffd35c', plat: '#ffd35c', ink: '#4a0f22', layers: [
    P => { moon(P, 900, -380, 110, '#fff0a8', ['#ffa94a', '#ffb95c', '#ffcc77']); hills(P, -200, 160, '#ee6f34', 41, 3); },
    P => { hills(P, -120, 60, '#d94f32', 44, 4); many(5, 45, (x, r) => { const h = 210 + r() * 200, w = 120 + r() * 50; P.shape(p => { p.moveTo(x, 300); p.lineTo(x, -h); for (let i = 0; i < 5; i++) { const q = w / 5; p.lineTo(x + i * q, -h - 16); p.lineTo(x + (i + .55) * q, -h - 16); p.lineTo(x + (i + .55) * q, -h); p.lineTo(x + (i + 1) * q, -h); } p.lineTo(x + w, 300); p.closePath(); }, '#b93a30', { lift: 9 }); P.shape(p => { p.arc(x + w / 2, -h + 70, 14, Math.PI, 0); p.lineTo(x + w / 2 + 14, -h + 120); p.lineTo(x + w / 2 - 14, -h + 120); p.closePath(); }, '#ffd35c', { lift: 0 }); }); },
    P => { hills(P, 0, 50, '#8e2430', 47, 5); many(10, 49, (x, r, i) => house(P, x, -6 - r() * 16, 44 + r() * 30, ['#c2502f', '#a83a35', '#d9702f'][i % 3], r)); }] },
  scan: { sky: ['#12485c', '#0d3346'], ground: '#06202e', top: '#7ff0ff', plat: '#7ff0ff', ink: '#eafcff', layers: [
    P => { [260, 1060].forEach((x, i) => [300, 240, 180].forEach((r, k) => P.shape(disc(x, -330 - i * 60, r - i * 50), ['#175a70', '#1d6c80', '#12485c'][k], { lift: k === 2 ? 0 : 6 }))); },
    P => many(8, 115, (x, r) => { const s = 60 + r() * 50; P.shape(cut(x, -150 - r() * 320, s, s, x | 0, 3), '#1a5568', { lift: 6 }); }),
    P => P.line(p => { p.moveTo(0, -20); for (let x = 0; x < W; x += 200) { p.lineTo(x + 70, -20); p.lineTo(x + 90, -74); p.lineTo(x + 112, 8); p.lineTo(x + 130, -20); p.lineTo(x + 200, -20); } }, '#3fb8c4', 5)] },
  bell: { sky: ['#8ed0ee', '#6bb9e4'], ground: '#233567', top: '#ff7d5c', plat: '#ff7d5c', ink: '#15224d', layers: [
    P => { moon(P, 760, -430, 70, '#fff4b8', ['#9cd7f0', '#b3e1f2', '#cdebf2']); many(9, 71, (x, r) => cloud(P, x, -230 - r() * 420, 70 + r() * 80, '#f2fbff')); },
    P => { hills(P, -100, 190, '#5b9fd6', 73, 3); many(3, 75, (x, r) => { P.shape(poly([x, 100], [x + 14, -330], [x + 86, -330], [x + 100, 100]), '#f4f0ff', { lift: 9 }); for (let i = 0; i < 3; i++) P.shape(poly([x + 3 + i * 3, 10 - i * 130], [x + 97 - i * 3, 10 - i * 130], [x + 95 - i * 3, -45 - i * 130], [x + 5 + i * 3, -45 - i * 130]), '#ff5d5d', { lift: 0 }); P.shape(box(x + 26, -380, 48, 52, 4), '#ffd35c', { lift: 4 }); P.shape(poly([x + 14, -378], [x + 86, -378], [x + 50, -424]), '#ff5d5d', { lift: 4 }); }); },
    P => hills(P, 30, 60, '#3f7fc0', 77, 8)] },
  pockets: { sky: ['#ff9dbb', '#f77fa4'], ground: '#5a1144', top: '#7ff0d0', plat: '#7ff0d0', ink: '#fff3f7', layers: [
    P => { many(4, 81, (x, r) => { const y = -360 - r() * 180, s = 130 + r() * 60; for (let i = 0; i < 6; i++) { P.shape(box(x - 18, y + 12 + i * s / 6.6, s + 36, 8, 2), '#ffd0dc', { lift: 2 }); P.shape(box(x + 12 + i * s / 6.6, y - 18, 8, s + 36, 2), '#ffd0dc', { lift: 2 }); } P.shape(cut(x, y, s, s, x | 0, 4), '#e85f8c', { lift: 6 }); }); },
    P => { for (let x = 0; x < W; x += 80) for (let y = -470; y < 100; y += 54) { const k = (x * 7 + y * 13) % 5; P.shape(box(x + 4, y + 4, 72, 46, 4), ['#cf3f78', '#c43570', '#d94b80', '#c43570', '#bb2f6a'][Math.abs(k)], { lift: 3, lw: 1 }); P.shape(disc(x + 40, y + 28, 4), '#ffc93c', { lift: 1, lw: 1 }); } },
    P => many(5, 87, (x, r) => { P.line(p => { p.moveTo(x, 40); p.lineTo(x, -70 - r() * 90); p.lineTo(x + 60, -130 - r() * 60); p.lineTo(x + 160, -130); }, '#8d1d58', 7); P.shape(disc(x + 160, -130, 11), '#ffc93c', { lift: 3 }); })] },
  rooms: { sky: ['#c2443f', '#a93338'], ground: '#3b0d23', top: '#ffb35c', plat: '#ffb35c', ink: '#fff0d9', layers: [
    P => many(9, 91, (x, r) => P.shape(p => p.ellipse(x, -120 - r() * 560, 50 + r() * 70, 26 + r() * 30, r() * 3, 0, TAU), '#b53b3b', { lift: 0 })),
    P => many(7, 93, (x, r) => { const y = -120 - r() * 440, a = 60 + r() * 40; P.shape(p => p.ellipse(x + 60, y, a, a * .62, 0, 0, TAU), '#7d1f30', { lift: 0 }); P.shape(p => p.ellipse(x + 60, y + 6, a - 12, a * .62 - 12, 0, 0, TAU), '#ffb35c', { lift: 0 }); P.line(p => { p.moveTo(x + 60, y - a * .6); p.lineTo(x + 60, y - 14); }, '#7d1f30', 3); P.shape(disc(x + 60, y - 8, 8), '#fff0b0', { lift: 0 }); }),
    P => many(10, 97, (x, r) => P.line(p => { p.moveTo(x, -900); p.bezierCurveTo(x + 40, -700, x - 60, -560, x + 20, -420 + r() * 120); }, '#6b1a2c', 5 + r() * 8))] },
  table: { sky: ['#33237a', '#261a63'], ground: '#b3263f', top: '#ffd35c', plat: '#5ed3a8', ink: '#fff0c9', layers: [
    P => { stars(P, 101, '#b7a4ff', 60); },
    P => { hills(P, -90, 120, '#3f2c8f', 103, 3); many(9, 105, (x, r, i) => house(P, x, -90 - r() * 20, 70 + r() * 40, ['#5a3cb0', '#7a3fae', '#4634a0'][i % 3], r)); },
    P => { hills(P, 0, 50, '#1e1450', 107, 4); many(8, 109, (x, r) => pine(P, x, -10, 60 + r() * 60, '#18103f')); }] },
};
function cloud(P, x, y, s, col) { P.shape(p => { p.moveTo(x - s, y); p.arc(x - s * .5, y - s * .1, s * .42, Math.PI, -.7); p.arc(x + s * .1, y - s * .3, s * .5, Math.PI * 1.1, -.4); p.arc(x + s * .75, y - s * .05, s * .36, -1.9, .1); p.closePath(); }, col, { lift: 7 }); }
function house(P, x, y, s, col, r) { P.shape(cut(x, y - s, s, s + 60, x | 0, 3), col, { lift: 5 }); P.shape(poly([x - 8, y - s], [x + s + 8, y - s], [x + s / 2, y - s * 1.55]), '#2f1f5c', { lift: 4 }); for (let i = 0; i < 2; i++) P.shape(box(x + 10 + i * s * .45, y - s * .75, s * .24, s * .3, 2), r() > .3 ? '#ffe27a' : '#3a2a66', { lift: 0 }); }
function shelf(P, x, w, h, r, col) { P.shape(cut(x, -h, w, h + 200, x | 0, 5), col, { lift: 9 }); for (let y = -h + 16; y < 60; y += 78) { P.shape(box(x + 12, y, w - 24, 62, 2), '#2e0d40', { lift: 0 }); let q = x + 18; while (q < x + w - 34) { const bw = 9 + r() * 15, bh = 34 + r() * 24; P.shape(box(q, y + 62 - bh, bw, bh, 1), ['#e8476a', '#f5a14a', '#3aa99f', '#5b59c9', '#d86fb0', '#ffd98a'][(r() * 6) | 0], { lift: 0, lw: 1 }); q += bw + 2 + (r() > .85 ? 16 : 0); } } }

export const PERIOD = W;
