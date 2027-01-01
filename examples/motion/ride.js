// The Scenic Route engine. One line runs through every scene: it is the road, then the scrubber, then the next road.
(() => {
const $ = (s, r = document) => r.querySelector(s), el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const k in a) k === 'text' ? e.textContent = a[k] : k.startsWith('on') ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...kids.filter(Boolean)); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const city = $('#city'), live = $('#live'), C = city.getContext('2d'), L = live.getContext('2d');
const panel = $('#panel'), labels = $('#labels'), scrub = $('#scrub'), all = $('#all');
const RED = '#FF4F4B', GOLD = '#FFC83D', CREAM = '#FFF3D6', INK = '#1B1030';
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const inOut = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, out = k => 1 - (1 - k) ** 4;
const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const SHARP = ['solar-homes', 'ticketing-system', 'sudofy', 'price-scraper', 'ghostsnatch', 'plutus', 'class-analytics', 'simpealy', 'quantumshift', 'vaastu'];
const spline = (p, k = 1 / 6) => { let d = ''; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) * k},${b[1] + (c[1] - a[1]) * k} ${c[0] - (e[0] - b[0]) * k},${c[1] - (e[1] - b[1]) * k} ${c}`; } return d; };

/* ---------- all scenes: main route plus side streets ---------- */
function flat(from, d) { // path text to points, about 7 units apart, by arithmetic. Knows M, L, C and l.
  if (Array.isArray(d)) return d;
  const tok = `M${from}${d}`.match(/[a-z]|-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi), p = [], c = [];
  let i = 0, cmd, x = 0, y = 0, T = 0;
  const num = () => +tok[i++], pair = () => [num(), num()];
  const add = (u, v, gap) => { if (!gap) T += Math.hypot(u - x, v - y); x = u; y = v; p.push([x, y]); c.push(T); };
  while (i < tok.length) {
    if (/^[a-z]$/i.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { add(...pair(), true); cmd = 'L'; }
    else if (cmd === 'L') add(...pair());
    else if (cmd === 'l') { const [u, v] = pair(); add(x + u, y + v); }
    else if (cmd === 'C') {
      const a = [x, y], q = pair(), r = pair(), z = pair();
      const n = Math.max(8, Math.ceil((Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.hypot(r[0] - q[0], r[1] - q[1]) + Math.hypot(z[0] - r[0], z[1] - r[1])) / 3));
      for (let k = 1; k <= n; k++) { const t = k / n, m = 1 - t; add(...[0, 1].map(j => m ** 3 * a[j] + 3 * m * m * t * q[j] + 3 * m * t * t * r[j] + t ** 3 * z[j])); }
    } else throw new Error('flat: unknown path command ' + cmd);
  }
  p.c = c;
  const n = Math.max(2, Math.ceil(T / 7));
  return Array.from({ length: n }, (_, k) => { const q = along(p, (k + 1) / n); return [q.x, q.y]; });
}
// a run that follows a one-line drawing, with a stop at the end of each part
function glyphRun({ id, side, glyph, cuts }, { label, beats }) {
  const pts = glyph.map(([x, y]) => [205 + x * 5.9, 95 + y * 5.9]), n = beats.length, nodes = {};
  const whole = flat(pts[0], spline(pts, SHARP.includes(id) ? .035 : 1 / 6)), ends = beats.map((_, k) => Math.round(whole.length * (cuts ? cuts[k] : (k + 1) / n)));
  const legs = beats.map(([name, text], k) => {
    const e = whole[ends[k] - 1]; if (!side) nodes['n' + k] = [name, e, e[0] > 520 ? 'r' : 'l'];
    return { pre: k ? null : `C ${pts[0][0] - 60},-200 ${2 * pts[0][0] - pts[1][0]},${2 * pts[0][1] - pts[1][1]} ${pts[0]}`, d: whole.slice(k ? ends[k - 1] : 0, ends[k]), name, text, node: 'n' + k };
  });
  const z = pts.at(-1), y = pts.at(-2);
  return { label, nodes, from: [pts[0][0] - 60, -700], legs, tail: `C ${z[0] + (z[0] - y[0]) * .8},${z[1] + (z[1] - y[1]) * .8} ${z[0] + 160},700 1040,740 L 2200,740` };
}
for (const s of STOPS) if (s.glyph) s.runs = s.runs.map(r => glyphRun(s, r));
const sideStop = ([id, title, repo, lead, passenger, glyph, demo], i) => {
  const s = { id, title, lead, passenger, side: true, glyph, repo, demo, pal: STOPS.find(s => s.id === SIDE_PALS[i % SIDE_PALS.length]).pal };
  s.runs = [glyphRun(s, { label: title, beats: [[title, '']] })]; return s;
};
const SCENES = [...STOPS, ...SIDES.map(sideStop)];
STOPS[0].runs = [{ from: NAME[0], legs: [{ d: spline(NAME.slice(0, -1)), name: 'Snikitha', text: '', node: '' }], tail: 'L 2700,440' }];

/* ---------- layout ---------- */
let W, Hh, dpr, phone, bar;
function readRight() { // the map sits beside the opened story, never under it
  const c = document.body.classList, had = c.contains('reading'); c.add('reading'); const r = panel.offsetLeft + panel.offsetWidth; c.toggle('reading', had); return r;
}
function region(s) {
  let x = 0, y = 60, w = W, h = Hh - bar - 60;
  const [bw, bh] = s.box || [1000, phone ? 800 : 850];
  if (s.full) { y = phone ? Hh < 640 ? 56 : 90 : 70; h = Math.max(70, panel.getBoundingClientRect().top - y - (phone ? 16 : 34)); }
  else if (phone) { y = 56; h = clamp(Hh - bar - 300, 220, W * .9); }
  else { x = Math.max(Math.min(400, W * .4), W * .36, s.hook ? readRight() + 8 : 0); w = W - x - 10; }
  const k = Math.min(w / bw, h / bh);
  return { k, ox: x + (w - bw * k) / 2 + (s.full ? 18 * k : 0), oy: y + (h - bh * k) / 2 + (s.full ? 48 * k : 0), x, y, w, h };
}
const measure = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
function along(p, f) { // position and heading
  const c = p.c, D = c.at(-1) * clamp(f); let a = 0, b = c.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; c[m] <= D ? a = m : b = m; }
  const k = (D - c[a]) / (c[b] - c[a] || 1), A = p[a], B = p[b];
  return { x: lerp(A[0], B[0], k), y: lerp(A[1], B[1], k), a: Math.atan2(B[1] - A[1], B[0] - A[0]), i: a, k };
}
function build(s, r) {
  const reg = region(s), run = s.runs[r], S = p => [reg.ox + p[0] * reg.k, reg.oy + p[1] * reg.k];
  let last = run.from; const legs = [];
  const put = d => { const q = flat(last, d); last = q.at(-1); return q; };
  for (const g of run.legs) {
    let q = [last];
    if (g.pre) q = q.concat(put(g.pre));
    if (g.hill) { q = q.concat(hill(0)); last = q.at(-1); } else q = q.concat(put(g.d));
    q = q.map(S); q.c = measure(q); legs.push(q);
  }
  let tail = [last].concat(put(run.tail || 'l 1 0')).map(S); tail.c = measure(tail);
  // the cab starts where the road comes into view
  const top = phone ? 40 : 50; let f0 = 0; const g0 = legs[0];
  for (let i = 0; i < g0.length; i++) if (g0[i][1] > top && g0[i][0] > 10 && g0[i][0] < W - 10) { f0 = g0.c[i] / g0.c.at(-1); break; }
  if (s.full) f0 = Math.max(0, f0 - .01);
  let T = s.hook ? s.areas ? 24 : s.flagship ? 24 : 18 : 0; const time = [];
  const speed = s.full ? 760 * reg.k : 400 * reg.k;
  run.legs.forEach((g, i) => {
    const len = legs[i].c.at(-1) * (i ? 1 : 1 - f0), go = clamp(len / speed / (g.fast ? 2.4 : 1), .5, 6), dwell = s.full ? .2 : g.fast ? 1.4 : s.flagship ? 3 : 2.3;
    time.push({ t0: T, go, t1: T + go, t2: T + go + dwell }); T += go + dwell;
  });
  const extra = (s.roads || []).map(d => { const q = flat([0, 0], d.replace(/^M/, 'l0,0M')).map(S); q.c = measure(q); return q; });
  return { s, r, run, reg, S, legs, tail, f0, time, T, extra, rw: Math.max(phone ? 15 : 20, (s.full ? 34 : 50) * reg.k), cab: clamp(reg.k * (s.full ? 1.5 : 1.45), phone ? .62 : .8, 1.3) };
}
function allRoads(s) { // side roads from the other choices, drawn quietly
  if (s.kind === 'drift') return [];
  return s.runs.map((_, i) => i).filter(i => !(s.kind === 'leap' && i !== s.cur)).flatMap(i => { const b = build(s, i); return [...b.legs, b.tail]; });
}
const line = b => { let p = []; for (const g of [...b.legs, b.tail]) p = p.concat(p.length ? g.slice(1) : g); return p; };
const seen = p => p[0] > -70 && p[0] < W + 70 && p[1] > -70 && p[1] < Hh + 70;
function even(p, n) { // trim to the screen, then n even steps
  let a = p.findIndex(seen), z = p.findLastIndex(seen); p = p.slice(Math.max(0, a - 1), z + 2); p.c = measure(p);
  return Array.from({ length: n }, (_, i) => { const q = along(p, i / (n - 1)); return [q.x, q.y]; });
}

/* ---------- the paper city ---------- */
const boxOf = (r, p) => [r.left - p, r.top - p, r.right + p, r.bottom + p];
function makeCity(b) {
  const s = b.s, rand = rng([...s.id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7)), cell = phone ? 38 : clamp(W / 22, 50, 74), blocks = [];
  const roads = [...allRoads(s), ...b.extra, ...b.legs, b.tail].map(p => p.filter(seen));
  const near = b.rw / 2 + cell * .62, R = b.S, keep = [];
  const add = (x0, y0, x1, y1) => { const a = R([x0, y0]), c = R([x1, y1]); keep.push([a[0], a[1], c[0], c[1]]); };
  if (s.kind === 'drift') add(90, 40, 1010, 660);
  if (s.kind === 'tiny') add(60, 60, 1000, 730);
  if (s.kind === 'roofs') add(-20, 90, 1010, 900);
  if (!phone && s.hook) keep.push([0, 60, panel.offsetLeft + panel.offsetWidth + 8, panel.offsetTop + panel.offsetHeight + (document.body.classList.contains('reading') ? 8 : 90)]); // only as tall as the text: the city fills in below
  if (s.kind === 'leap') add(380, 300, 620, 520);
  if (s.glyph || s.kind === 'hello') add(330, 230, 670, 560);
  if (!(phone && !s.full)) for (const c of panel.children) { const r = c.getBoundingClientRect(); if (r.width) keep.push(boxOf(r, 22)); }
  if (!phone && !s.full && !s.hook) { const r = panel.lastElementChild.getBoundingClientRect(); keep.push([0, 60, panel.getBoundingClientRect().right + 8, r.bottom + (s.contact ? 190 : 95)]); }
  for (const c of labels.children) keep.push(boxOf(c.getBoundingClientRect(), 16));
  if (phone && !s.full) keep.push([-200, b.reg.y + b.reg.h - 6, W + 200, Hh]);
  if (phone && s.full) keep.push([-200, panel.getBoundingClientRect().top - 10, W + 200, Hh]);
  const hit = (x, y) => keep.some(k => x > k[0] - cell * .3 && x < k[2] + cell * .3 && y > k[1] - cell * .3 && y < k[3] + cell * .5);
  for (let y = 10; y < Hh - bar + cell; y += cell * .92) for (let x = -cell * .3; x < W + cell; x += cell) {
    const px = x + rand() * cell * .24, py = y + rand() * cell * .2, r1 = rand(), r2 = rand(), r3 = rand(), r4 = rand();
    if (hit(px, py)) continue;
    let d = 1e9; for (const p of roads) for (let i = 0; i < p.length; i += 2) { const q = Math.hypot(p[i][0] - px, (p[i][1] - py + 6) * (p[i][1] < py ? .8 : 1)); if (q < d) d = q; }
    if (d < near) continue;
    const tree = r1 < .2 || (d < near * 1.2 && r1 < .45);
    blocks.push({ x: px, y: py, w: cell * (.5 + r2 * .3), d: cell * (.42 + r3 * .26), h: tree ? cell * (.25 + r2 * .2) : cell * (.18 + r4 * r4 * .75), tree, c: s.pal.b[(r3 * 97 | 0) % 5], top: r1 > .7, lit: r2 < s.pal.lamp, dl: clamp(x / W * .5 + r4 * .25) , gable: r1 > .55 && r1 < .7 });
  }
  return blocks.sort((p, q) => p.y - q.y);
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join(''); };
const poly = (g, p, close = true) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (close) g.closePath(); };
function solid(g, p, h, col, sc = .16) { // a paper box: base polygon pushed up by h
  const dx = h * .16, dy = -h, up = p.map(q => [q[0] + dx, q[1] + dy]);
  for (let i = 0; i < p.length; i++) {
    const a = p[i], c = p[(i + 1) % p.length], ex = c[0] - a[0], ey = c[1] - a[1], cross = ex * dy - ey * dx;
    if (cross < 0) continue;
    g.fillStyle = shade(col, -(Math.abs(ex) > Math.abs(ey) ? sc : sc * 1.9)); poly(g, [a, c, up[(i + 1) % p.length], up[i]]); g.fill();
  }
  g.fillStyle = col; poly(g, up); g.fill();
  return up;
}
const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160), r = rng(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() > .5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 15; } g.putImageData(d, 0, 0); return c; })();
function drawCity(g, b, blocks, prog) { // prog: function(block) -> 0..1
  const p = b.s.pal, S = b.S, k = b.reg.k;
  g.fillStyle = p.g; g.fillRect(0, 0, W, Hh);
  if (p.water) {
    const a = clamp(prog({ dl: 0 })); g.globalAlpha = a; g.fillStyle = p.water; g.beginPath();
    [[150, 110], [420, 130], [760, 240], [985, 430], [975, 760], [700, 800], [330, 790], [150, 560]].map(S).forEach((q, i, A) => { const z = A[(i + 1) % A.length], m = [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2]; i ? g.quadraticCurveTo(q[0], q[1], m[0], m[1]) : g.moveTo(m[0], m[1]); if (i === A.length - 1) { const f = A[0], n = A[1]; g.quadraticCurveTo(f[0], f[1], (f[0] + n[0]) / 2, (f[1] + n[1]) / 2); } }); g.fill();
    g.globalAlpha = 1;
  }
  const [sx, sy] = p.sun; g.fillStyle = shade(p.g, -.28); g.globalAlpha = .6; g.beginPath();
  const quad = q => { let ar = 0; for (let i = 0; i < 4; i++) { const m = q[i], n = q[(i + 1) % 4]; ar += m[0] * n[1] - n[0] * m[1]; } if (ar < 0) q.reverse(); q.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); };
  const base = (o, z) => [[o.x - o.w / 2 * z, o.y - o.d / 2 * z], [o.x + o.w / 2 * z, o.y - o.d / 2 * z], [o.x + o.w / 2 * z, o.y + o.d / 2 * z], [o.x - o.w / 2 * z, o.y + o.d / 2 * z]];
  for (const o of blocks) {
    const z = prog(o); if (z <= .01) continue; const hx = sx * o.h * z, hy = sy * o.h * z;
    if (o.tree) { const r = o.d * .5 * z; g.moveTo(o.x + hx * .6 + r, o.y + hy * .6); g.ellipse(o.x + hx * .6, o.y + hy * .6, r * 1.2, r * .8, 0, 0, 7); continue; }
    const q = base(o, Math.min(1, z)); for (let i = 0; i < 4; i++) { const a = q[i], c = q[(i + 1) % 4]; quad([a, c, [c[0] + hx, c[1] + hy], [a[0] + hx, a[1] + hy]]); } quad(q.map(v => [v[0] + hx, v[1] + hy]));
  }
  g.fill('nonzero'); g.globalAlpha = 1;
  for (const o of blocks) {
    const z = prog(o); if (z <= .01) continue; const h = o.h * z;
    if (o.tree) { const r = o.d * .52 * z; g.fillStyle = shade(p.leaf, -.2); g.beginPath(); g.ellipse(o.x, o.y - h * .3, r, r * .95, 0, 0, 7); g.fill(); g.fillStyle = p.leaf; g.beginPath(); g.ellipse(o.x + r * .12, o.y - h * .3 - r * .3, r * .86, r * .8, 0, 0, 7); g.fill(); continue; }
    const q = base(o, Math.min(1, z)), up = solid(g, q, h, o.c);
    if (o.lit && h > 16) { g.fillStyle = '#FFDF8A'; const n = Math.max(1, o.w / 13 | 0), rows = h / 13 | 0; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) if ((i * 7 + r * 5 + (o.x | 0)) % 3) { const f = (r + .35) * 13; g.fillRect(q[3][0] + 5 + i * 12.500 + f * .16, o.y + o.d / 2 * Math.min(1, z) - f - 6, 5, 6); } }
    if (o.gable) { g.fillStyle = shade(o.c, .16); poly(g, [up[0], up[1], [(up[1][0] + up[2][0]) / 2, (up[1][1] + up[2][1]) / 2 - h * .1], [(up[0][0] + up[3][0]) / 2, (up[0][1] + up[3][1]) / 2 - h * .1]]); g.fill(); }
    else if (o.top) { const m = { x: (up[0][0] + up[2][0]) / 2, y: (up[0][1] + up[2][1]) / 2 + 2, w: o.w * .42, d: o.d * .42 }; solid(g, base(m, Math.min(1, z)), h * .22 + 5, shade(o.c, .2)); }
  }
  g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W, Hh);
}

/* ---------- roads, line, cab ---------- */
function stroke(g, p, w, col, dash) { g.lineWidth = w; g.strokeStyle = col; g.lineCap = dash ? 'butt' : 'round'; g.lineJoin = 'round'; g.setLineDash(dash || []); poly(g, p, false); g.stroke(); g.setLineDash([]); }
const part = (p, f, from = 0) => { const a = along(p, from), z = along(p, f); return [[a.x, a.y], ...p.slice(a.i + 1, z.i + 1), [z.x, z.y]]; };
const PAX = {
  q: ['M4 3h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-9l-6 6v-6H4a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z', '#FFF3D6'], page: ['M2 0h16l8 8v22H2z', '#FFF3D6'], answer: ['M4 3h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-9l-6 6v-6H4a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z', '#8FE3C0'],
  star: ['M14 0l4.300 9 9.700 1.300-7 6.900 1.700 9.800L14 22.300 5.300 27 7 17.200 0 10.300 9.700 9z', '#FF4F4B'], bug: ['M8 6l-5-6 7 4h8l7-4-5 6a12 12 0 0 1 4 10c0 8-4 13-10 13S4 24 4 16A12 12 0 0 1 8 6z', '#FF8A5C'],
  spark: ['M17 0L3 17h9L9 30 25 12h-9z', '#FFC83D'], bill: ['M3 0h22v30l-3.700-3-3.600 3-3.700-3-3.700 3-3.600-3L3 30z', '#FFF3D6'], card: ['M3 5h24a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z', '#FFC83D'],
  token: ['M5 2h18a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z', '#FF8FB1'], brick: ['M0 8h6V3h6v5h5V3h6v5h6v20H0z', '#FF8A5C'], cup: ['M5 0h18v4h5v6c0 5-3 7-7 7-1 3-3 4-5 5v3h5v4H7v-4h5v-3c-2-1-4-2-5-5-4 0-7-2-7-7V4h5z', '#FFC83D'],
  ghost: ['M2 30V13a12 12 0 0 1 24 0v17l-4-4-4 4-4-4-4 4-4-4z', '#FFF3D6'], heart: ['M14 28C2 19-1 12 1 6 4-1 12 0 14 6 16 0 24-1 27 6c2 6-1 13-13 22z', '#FF4F4B'], key: ['M14 0a9 9 0 0 1 4 17v3h4v4h-4v6h-7V17a9 9 0 0 1 3-17z', '#FFC83D'],
  pen: ['M8 0h12v20l-6 10-6-10z', '#8FE3C0'], umbrella: ['M0 14a14 14 0 0 1 28 0l-4-2-5 3-5-3-5 3-5-3z M12 14h4v16h-4z', '#8FE3C0'], compass: ['M14 0a14 14 0 1 1 0 28 14 14 0 0 1 0-28z', '#FFC83D'], eye: ['M0 15C6 4 22 4 28 15 22 26 6 26 0 15z', '#FFF3D6'],
};
for (const k in PAX) PAX[k][0] = new Path2D(PAX[k][0]);
function rider(g, kind, x, y, z, t, a = 0) {
  const [p, c] = PAX[kind] || PAX.star; g.save(); g.translate(x, y); g.scale(z, z); g.rotate(a);
  g.strokeStyle = INK; g.lineWidth = 2.600; g.lineCap = 'round'; const hop = Math.abs(Math.sin(t * 5)) * 2;
  g.beginPath(); g.moveTo(-5, -10 - hop); g.lineTo(-5, 0); g.moveTo(5, -10 - hop); g.lineTo(5, 0); g.stroke();
  g.translate(-14, -39 - hop); g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(p); g.fillStyle = c; g.fill(p);
  g.fillStyle = INK; const bl = (t % 3.700) < .12 ? .15 : 1; for (const e of [10, 18]) { g.beginPath(); g.ellipse(e, 13, 1.900, 2.600 * bl, 0, 0, 7); g.fill(); }
  g.lineWidth = 1.700; g.beginPath(); g.arc(14, 17, 3, .3, Math.PI - .3); g.stroke(); g.restore();
}
function cab(g, x, y, a, z, kind, t, lamp, ghost) {
  const c = Math.cos(a), s = Math.sin(a), R = (u, v) => [x + (u * c - v * s) * z, y + (u * s + v * c) * z * .94];
  const rr = (l, w, o = 0, n = 5) => { const q = []; for (const [sx, sy, st] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 3; i++) { const th = (st + i / 3) * Math.PI / 2; q.push(R(o + sx * (l - n) + Math.cos(th) * n, sy * (w - n) + Math.sin(th) * n)); } return q; };
  if (lamp > .1) { const m = R(24, 0), e1 = R(120, 34), e2 = R(120, -34); const gr = g.createRadialGradient(m[0], m[1], 4, m[0], m[1], 110 * z); gr.addColorStop(0, `rgba(255,232,160,${.75 * lamp + .15})`); gr.addColorStop(1, 'rgba(255,232,160,0)'); g.fillStyle = gr; poly(g, [R(22, 8), e1, e2, R(22, -8)]); g.fill(); }
  g.fillStyle = 'rgba(10,4,24,.35)'; poly(g, rr(27, 15).map(q => [q[0] - 4 * z, q[1] + 5 * z])); g.fill();
  g.fillStyle = INK; for (const u of [-15, 15]) for (const v of [-13, 13]) { const q = R(u, v); g.beginPath(); g.ellipse(q[0], q[1], 6 * z, 4.500 * z, a, 0, 7); g.fill(); }
  const up = q => q.map(v => [v[0], v[1] - 9 * z]);
  solid(g, rr(25, 13.500), 9 * z, CREAM, .2);
  g.fillStyle = INK; poly(g, up(rr(15, 11, -1))); g.fill();
  g.save(); g.translate(0, -9 * z); solid(g, rr(10, 11, -1), 5 * z, RED, .25); g.restore();
  for (let i = 0; i < 4; i++) { g.fillStyle = INK; poly(g, up([R(16 + (i % 2) * 3, -8 + i * 4), R(19 + (i % 2) * 3, -8 + i * 4), R(19 + (i % 2) * 3, -4 + i * 4), R(16 + (i % 2) * 3, -4 + i * 4)])); g.fill(); }
  if (kind) { const q = R(-2, 0); rider(g, kind, q[0], q[1] - 13 * z, z * .86, t, Math.sin(t * 3) * .04); }
}
function sign(g, txt, x, y, size, col, bg, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.font = `900 ${size}px Overpass,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(txt).width + size * 1.100, h = size * 1.700; if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, size * .22); g.fill(); g.strokeStyle = col; g.lineWidth = size * .11; g.beginPath(); g.roundRect(-w / 2 + size * .16, -h / 2 + size * .16, w - size * .32, h - size * .32, size * .14); g.stroke(); }
  g.fillStyle = col; g.fillText(txt, 0, size * .08); g.restore();
}

/* ---------- state ---------- */
let cur = 0, B, blocks, clock = 0, playing = false, tr = null, shownBeat = -9, now0 = performance.now(), T0 = 0, over = 0, roadsQuiet = [], dirty = true, hold = 0, step = 0;
const spot = () => { // which leg, how far, arrived or not
  let i = B.time.findIndex(t => clock < t.t2); if (i < 0) i = B.time.length - 1;
  const t = B.time[i], raw = clamp((clock - t.t0) / t.go), f = B.s.full ? 1 - (1 - raw) ** 1.600 : raw * raw * (3 - 2 * raw);
  const end = B.s.full ? endOfName() : 1;
  return { i, f: i ? f : lerp(B.f0, end, f), here: clock >= t.t1 - .02 };
};
const reading = () => !!B.s.hook && clock < B.time[0].t0 - .001;
const endOfName = () => { const g = B.legs[0]; let f = 1; const lim = Math.min(W - (phone ? 34 : 90), B.S([1500, 0])[0]); for (let i = g.length - 1; i > 0; i--) if (g[i][0] < lim) { f = g.c[i] / g.c.at(-1); break; } return f; };

/* ---------- special machinery for each stop ---------- */
const FX = {
  under: {
    tiny(g, b) {
      const decks = [[100, 548, 940, 700, '#4FA48C'], [310, 312, 850, 440, '#7CC2A6'], [390, 76, 690, 190, '#F6C98A']];
      for (const [x0, y0, x1, y1, c] of decks) {
        const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(b.S), h = 16 * b.reg.k;
        g.fillStyle = 'rgba(4,30,24,.35)'; poly(g, p.map(q => [q[0] + 18 * b.reg.k, q[1] + 26 * b.reg.k])); g.fill();
        solid(g, p, h, c);
      }
      const read = spot(), n = 40, lit = B.r === 0 && (read.i > 0 || read.f > .5);
      for (let i = 0; i < n; i++) { const a = b.S([130 + i * 20.200, 560]), z = b.S([130 + i * 20.200, 580]); const on = lit && [5, 11, 18, 24, 30, 36].includes(i); g.strokeStyle = on ? '#FF4F4B' : '#2C7A66'; g.lineWidth = (on ? 9 : 5) * b.reg.k; g.beginPath(); g.moveTo(a[0], a[1] - 16 * b.reg.k - (on ? 12 * b.reg.k : 0)); g.lineTo(z[0], z[1] - 16 * b.reg.k); g.stroke(); }
    },
    roofs(g, b, st) {
      const T = [[80, 220, 260, '#D8536B'], [270, 410, 400, '#F6C15C'], [460, 600, 190, '#8E4A9A'], [650, 790, 440, '#E97B4E'], [840, 990, 610, '#5C3B8C']], fl = phone ? b.reg.y + b.reg.h : b.S([0, 1100])[1], k = b.reg.k; if (phone) { g.save(); g.beginPath(); g.rect(0, 0, W, fl); g.clip(); }
      T.forEach(([x0, x1, y, c], i) => {
        const a = b.S([x0, y + 14]), z = b.S([x1, y]); g.fillStyle = shade(c, -.18); g.fillRect(a[0], a[1], z[0] - a[0], fl);
        g.fillStyle = shade(c, -.34); poly(g, [[z[0], a[1]], [z[0] + 26 * k, a[1] - 20 * k], [z[0] + 26 * k, fl], [z[0], fl]]); g.fill();
        g.fillStyle = c; poly(g, [[a[0], a[1]], [z[0], a[1]], [z[0] + 26 * k, a[1] - 44 * k], [a[0] + 26 * k, a[1] - 44 * k]]); g.fill();
        const on = st.i > i || (st.i === i && st.here);
        for (let r = 0; r < 16; r++) for (let q = 0; q < 4; q++) { const wx = a[0] + (14 + q * 30) * k, wy = a[1] + (34 + r * 44) * k; if (wy > Hh) break; g.fillStyle = on && (r * 3 + q * 5 + i) % 4 ? '#FFF0B8' : shade(c, -.36); g.fillRect(wx, wy, 17 * k, 23 * k); }
      });
      if (phone) g.restore();
    },
    drift(g, b, st) {
      const k = b.reg.k, base = hill(0).map(b.S); stroke(g, base, Math.max(3, 6 * k), b.s.pal.line, [14 * k, 10 * k]);
      const now = hill(b.shift || 0).map(b.S); g.globalAlpha = .3; g.fillStyle = '#F49A6C'; poly(g, now.concat(base.slice().reverse())); g.fill(); g.globalAlpha = 1;
      // six lamps: drift found, features explained, drift matters; checked twice
      const w = b.run.windows, font = z => `800 ${Math.max(phone ? 10 : 12, z * k)}px Overpass,sans-serif`;
      const q0 = b.S([455, 26]), z0 = b.S([1000, 236]); solid(g, [[q0[0], q0[1]], [z0[0], q0[1]], [z0[0], z0[1]], [q0[0], z0[1]]], 7 * k, INK);
      g.textBaseline = 'middle'; g.fillStyle = CREAM; g.textAlign = 'center'; g.font = font(17);
      ['PSI', 'SHAP', 'Matters'].forEach((n, i) => { const q = b.S([645 + i * 122, 54]); g.fillText(n, q[0], q[1]); });
      [0, 1].forEach(r => {
        const live = st.i > r + 1 || (st.i === r + 1 && (st.here || st.f > .5)), [sh, sev, drop] = w[r], on = [psi(sh) > .25, sev >= 5, drop >= .01], y = 108 + r * 76, p = b.S([478, y]);
        g.textAlign = 'left'; g.font = font(19); g.fillStyle = live && on.every(Boolean) ? GOLD : CREAM; g.fillText(`Check ${r + 1}`, p[0], p[1]); g.textAlign = 'center'; g.font = font(18);
        on.forEach((o, i) => { const c = b.S([645 + i * 122, y]); g.fillStyle = live ? o ? GOLD : '#4B6A78' : '#3A2A52'; g.beginPath(); g.arc(c[0], c[1], 27 * k, 0, 7); g.fill(); });
      });
    },
    leap(g, b) {
      const c = b.S([500, 420]), k = b.reg.k;
      if (b.run.siding) { const p = [b.S([500, 651]), b.S([500, 470])]; stroke(g, p, b.rw * .8, b.s.pal.road); stroke(g, p, 2, b.s.pal.line, [6, 6]); return; }
      if (!b.run.sundial) return;
      const turn = clock * .9 + (playing ? 0 : 0), h = 120 * k; g.fillStyle = 'rgba(70,12,30,.32)';
      const a = turn, d = [Math.cos(a) * h, Math.sin(a) * h]; const n = [Math.cos(a + 1.570) * 26 * k, Math.sin(a + 1.570) * 26 * k]; poly(g, [[c[0] + n[0], c[1] + n[1]], [c[0] + n[0] + d[0], c[1] + n[1] + d[1]], [c[0] - n[0] + d[0], c[1] - n[1] + d[1]], [c[0] - n[0], c[1] - n[1]]]); g.fill();
      const q = [[-30, -24], [30, -24], [30, 24], [-30, 24]].map(v => [c[0] + v[0] * k, c[1] + v[1] * k]); solid(g, q, 92 * k, '#F7B24A');
      const f = [c[0] + 2 * k + 5 * k, c[1] - 42 * k]; g.fillStyle = CREAM; g.beginPath(); g.arc(f[0], f[1], 19 * k, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3 * k; for (const [m, l] of [[turn, 11], [turn * 12, 15]]) { g.beginPath(); g.moveTo(...f); g.lineTo(f[0] + Math.sin(m) * l * k, f[1] - Math.cos(m) * l * k); g.stroke(); }
    },
  },
  over: {
    leap(g, b, st, t) {
      const k = b.reg.k;
      if (b.run.sundial) for (let i = 0; i < 9; i++) { const a = t * .55 + i * .698, p = b.S(on(500, 420, 228, a * 57.300)); g.fillStyle = i % 3 ? CREAM : GOLD; g.save(); g.translate(...p); g.rotate(a); g.fillRect(-5 * k, -5 * k, 10 * k, 10 * k); g.restore(); }
      if (b.run.siding && (st.i > 1 || (st.i === 1 && st.f > .55))) { const u = st.i > 1 ? 1 : clamp((st.f - .55) / .45), p = b.S([500, lerp(640, 505, u)]); rider(g, 'q', p[0], p[1], Math.max(.55, k), t); }
    },
    hybrid(g, b, st, t) {
      const leg = b.run.legs[st.i]; if (!leg.twin) return; const k = b.reg.k, main = b.legs[st.i];
      const tw = b.twins ||= b.run.legs.map(l => { if (!l.twin) return null; const [m, ...rest] = l.twin.slice(2).split(' C '); const q = [m.split(',').map(Number)].concat(flat(m, 'C ' + rest.join(' '))).map(b.S); q.c = measure(q); return q; });
      const e = along(tw[st.i], st.f); const r = rng(9);
      for (const [p, n, col] of [[main, 40, GOLD], [tw[st.i], 20, '#8FE3C0']]) for (let i = 0; i < n; i++) { const a = along(p, clamp(st.f - .04 - (i / n) * .5 * st.f)), j = (r() - .5) * b.rw * .8, j2 = (r() - .5) * b.rw * .8; g.fillStyle = col; g.beginPath(); g.arc(a.x + j, a.y + j2, 4.500 * k + .8, 0, 7); g.fill(); }
      cab(g, e.x, e.y, e.a, b.cab, 'page', t + 1, b.s.pal.lamp);
    },
  },
};
function flyover(g, b) {
  const p = part(b.extra[0], .82, .2), k = b.reg.k; g.globalAlpha = .35; stroke(g, p.map(q => [q[0] - 14 * k, q[1] + 22 * k]), b.rw, '#070720'); g.globalAlpha = 1;
  stroke(g, p, b.rw + 8 * k, '#8086DB'); stroke(g, p, b.rw, b.s.pal.road); stroke(g, p, 2, b.s.pal.line, [8, 9]);
}

/* ---------- live frame ---------- */
function paintLive(t, dt) {
  const g = L, b = B, p = b.s.pal, st = spot(); g.clearRect(0, 0, W, Hh);
  if (b.s.kind === 'drift') { // the hill moves while the cab is on it
    const w = b.run.windows, target = st.i === 0 ? st.here ? 0 : 0 : st.i === 1 ? w[0][0] * clamp(st.f * 2) : lerp(w[0][0], w[1][0], clamp(st.f * 1.600)); b.shift = target;
    const q = [b.legs[0].at(-1)].concat(hill(target).map(b.S)); q.c = measure(q); b.legs[1] = q; b.legs[2] = [q.at(-1), b.S([900, 640])]; b.legs[2].c = measure(b.legs[2]);
  }
  FX.under[b.s.kind]?.(g, b, st, t, dt);
  const rim = shade(p.g, -.3);
  if (b.s.full) { // the name is written as the cab drives
    const a = part(b.legs[0], st.f), done = clock >= b.time[0].t1; stroke(g, a, b.rw + 7, rim); stroke(g, a, b.rw, p.road);
    const more = done ? part(b.legs[0], 1, st.f).concat(b.tail) : null; if (more) { stroke(g, more, b.rw + 7, rim); stroke(g, more, b.rw, p.road); stroke(g, a, b.rw, p.road); }
    stroke(g, a, Math.max(2, b.rw * .12), p.line);
    const k = b.reg.k; // dots on the i's and the bar of the t: street furniture
    [[512, 130, .3], [832, 130, .52]].forEach(([x, y, f]) => { const z = back(clamp((st.f - f - .06) * 9)); if (z <= 0) return; const q = b.S([x, y]); g.fillStyle = 'rgba(80,30,10,.28)'; g.beginPath(); g.ellipse(q[0] - 22 * k, q[1] + 16 * k, 25 * k * z, 19 * k * z, 0, 0, 7); g.fill(); g.fillStyle = shade(RED, -.2); g.beginPath(); g.arc(q[0], q[1], 25 * k * z, 0, 7); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(q[0] + 2 * k, q[1] - 8 * k, 23 * k * z, 0, 7); g.fill(); });
    const z = clamp((st.f - .64) * 9); if (z > 0) { const a0 = b.S([920, 172]), a1 = b.S([920 + 116 * out(z), 156]); g.globalAlpha = .28; stroke(g, [[a0[0] - 10 * k, a0[1] + 20 * k], [a1[0] - 10 * k, a1[1] + 20 * k]], 24 * k, '#501E0A'); g.globalAlpha = 1; stroke(g, [a0, a1], 26 * k, RED); stroke(g, [a0, a1], 20 * k, CREAM, [7 * k, 7 * k]); }
  } else {
    for (const q of [...roadsQuiet, ...b.extra]) stroke(g, q, b.rw + 6, rim);
    const quietRoad = b.s.kind === 'drift' ? p.road : shade(p.road, .1); for (const q of [...roadsQuiet, ...b.extra]) stroke(g, q, b.rw, quietRoad);
    const route = [...b.legs, b.tail]; for (const q of route) stroke(g, q, b.rw + 6, rim); for (const q of route) stroke(g, q, b.rw, p.road);
    for (const q of [...roadsQuiet, ...b.extra, ...route]) { g.globalAlpha = .55; stroke(g, q, 2, p.line, [9, 10]); } g.globalAlpha = 1;
    if (b.extra.length && b.s.kind === 'pen') flyover(g, b);
    const lw = Math.max(4, b.rw * .17); for (let i = 0; i < st.i; i++) stroke(g, b.legs[i], lw, GOLD); if (st.f > 0) stroke(g, part(b.legs[st.i], st.f), lw, GOLD);
    for (const id in b.nodes) { const n = b.nodes[id], q = b.S(n[1]), here = b.run.legs[st.i].node === id && st.here; g.fillStyle = INK; g.beginPath(); g.arc(q[0], q[1], b.rw * .47 + (here ? 5 : 0), 0, 7); g.fill(); g.fillStyle = here ? RED : p.line; g.beginPath(); g.arc(q[0], q[1], b.rw * .3 + (here ? 4 : 0), 0, 7); g.fill(); }
  }
  const at = along(b.legs[st.i], st.f), bob = st.here || calm ? 0 : Math.sin(t * 22) * .5;
  FX.over[b.s.kind]?.(g, b, st, t);
  cab(g, at.x, at.y + bob, at.a, b.cab, b.run.passenger || b.s.passenger, t, p.lamp);
  const leg = b.run.legs[st.i];
  if (leg.stamp && st.here && b.nodes[leg.node]) {
    const n = b.nodes[leg.node], q = b.S(n[1]), z = calm ? 1 : clamp((clock - b.time[st.i].t1) * 5), sz = Math.max(17, 34 * b.reg.k), off = { t: [0, 74], b: [0, -80], r: [-130, -50], l: [130, -50] }[n[2]];
    const x = clamp(q[0] + off[0] * b.reg.k, 80, W - 90), y = q[1] + off[1] * Math.max(.62, b.reg.k); g.save(); g.translate(x, y); g.scale(lerp(2.200, 1, out(z)), lerp(2.200, 1, out(z))); g.globalAlpha = z; sign(g, leg.stamp, 0, 0, sz, INK, GOLD, -.09); g.restore();
  }
}

/* ---------- text that follows the ride ---------- */
function drawLabels() {
  labels.replaceChildren(); B.nodes = B.run.nodes || B.s.nodes || {};
  for (const id in B.nodes) {
    const [txt, p, side] = B.nodes[id], q = B.S(p), e = el('div', { class: 'lab', text: txt }); e.dataset.id = id; labels.append(e);
    const r = [e.offsetWidth, e.offsetHeight], o = B.rw / 2 + (phone ? 5 : 12);
    let x = side === 'r' ? q[0] + o : side === 'l' ? q[0] - o - r[0] : q[0] - r[0] / 2, y = side === 't' ? q[1] - o - r[1] - (B.s.kind === 'roofs' ? 34 * B.reg.k : 0) : side === 'b' ? q[1] + o : q[1] - r[1] / 2;
x = clamp(x, phone || B.s.full ? 6 + r[0] * .06 : B.reg.x - 14, W - r[0] * 1.06 - 6);
    for (const o of labels.children) if (o !== e) { const L = o.offsetLeft, T = o.offsetTop; if (x < L + o.offsetWidth + 4 && L < x + r[0] + 4 && y < T + o.offsetHeight + 4 && T < y + r[1] + 4) y = T + (y < T ? -r[1] - 6 : o.offsetHeight + 6); }
    e.style.left = x + 'px'; e.style.top = y + 'px';
  }
}
function sync(force) {
  const st = spot(), intro = reading(), beat = intro ? -1 : st.i + (st.here ? .5 : 0), f = clock / B.T;
  if (intro !== document.body.classList.contains('reading')) { document.body.classList.toggle('reading', intro); panel.scrollTop = 0; blocks = makeCity(B); dirty = true; }
  if (document.activeElement !== scrub || playing || force) scrub.value = f * 1000; $('.road').style.setProperty('--p', f);
  if (beat === shownBeat && !force) return; shownBeat = beat;
  const leg = B.run.legs[st.i]; scrub.setAttribute('aria-valuetext', leg.name);
  panel.querySelectorAll('.dir li').forEach((li, i) => { li.className = intro ? '' : i < st.i ? 'done' : i === st.i ? 'here' : ''; !intro && i === st.i ? li.firstChild.setAttribute('aria-current', 'step') : li.firstChild.removeAttribute('aria-current');
    if (i && i === st.i && !tr && panel.scrollHeight > panel.clientHeight + 8 && li.offsetTop + 110 > panel.scrollTop + panel.clientHeight) panel.scrollTo({ top: li.offsetTop - panel.clientHeight * .45, behavior: calm ? 'auto' : 'smooth' }); });
  document.querySelectorAll('#ticks i').forEach((e, i) => e.className = i < st.i || (i === st.i && st.here) ? 'done' : '');
  labels.querySelectorAll('.lab').forEach(e => e.className = 'lab' + (e.dataset.id === leg.node && st.here ? ' here' : ''));
  if (st.here && !B.s.full) { $('#say').textContent = `${leg.name}. ${leg.text || B.s.lead || ''}`; if (playing) Tune.arrive(); }
}
const contacts = () => el('div', { class: 'links' }, el('a', { href: 'mailto:snikitha.vippagunta2@gmail.com', text: 'snikitha.vippagunta2@gmail.com' }), el('a', { href: 'https://www.linkedin.com/in/snikitha-vippagunta/', rel: 'noopener', text: 'LinkedIn' }), el('a', { href: 'https://github.com/Snikitha-V', rel: 'noopener', text: 'GitHub' }));
const repoLink = s => el('a', { class: 'repo', href: GH + s.repo, rel: 'noopener', text: 'GitHub: ' + s.repo });
const areas = s => s.areas ? el('ul', { class: 'areas' }, ...s.areas.map(([t, x]) => el('li', {}, el('b', { text: t }), el('span', { text: x })))) : null;
const formula = s => s.formula ? el('p', { class: 'formula' }, el('b', { text: s.formula[0] })) : null;
const hackLink = g => g.link ? el('a', { class: 'repo', href: GH + g.link[0], rel: 'noopener', text: 'GitHub: ' + g.link[0] + (g.link[1] || '') }) : null;
function beats(s) {
  if (s.side) return '';
  if (s.kind === 'hub') return el('ul', { class: 'streets' }, ...SIDES.map((x, i) => el('li', {}, el('button', { class: 'chip', type: 'button', text: x[1], onclick: () => go(STOPS.length + i, 1) })))); const ol = el('ol', { class: 'dir' });
  s.runs[s.cur || 0].legs.forEach((g, i) => ol.append(el('li', {}, el('button', { type: 'button', text: g.name, onclick: () => { clock = B.time[i].t1; if (calm) setPlay(false); else if (!playing) hold = 0; sync(true); dirty = true; } }), el('div', {}, el('p', { text: g.text })), hackLink(g))));
  return ol;
}
const figures = s => s.nums ? el('dl', { class: 'nums' }, ...s.nums.map(([v, k]) => el('div', {}, el('dt', { text: v }), el('dd', { text: k })))) : null;
const drive1 = () => { clock = B.time[0].t0; if (calm) { clock = B.time[0].t1; dirty = true; } else setPlay(true); sync(true); panel.focus({ preventScroll: true }); };
function writePanel(s) {
  const k = []; s.cur ||= 0; document.body.classList.toggle('home', !!s.full); document.body.classList.toggle('flag', !!s.flagship); document.body.classList.toggle('long', !!s.work);
  if (s.id === 'home') {
    k.push(el('h1', { text: 'Snikitha Vippagunta' }), el('p', { class: 'lead', text: 'Final-year Computer Science student at Manipal (GPA 9.51), specialising in AI, and Software Engineering Intern at Leap Finance. I build agent pipelines, retrieval systems and the backends that carry them.' }),
      el('div', { class: 'cta' }, el('button', { class: 'big go', id: 'start', type: 'button', text: 'Start the ride', onclick: () => { go(1); if (!calm) setPlay(true); } }), el('button', { class: 'big', type: 'button', text: 'See everything', onclick: openAll })));
  } else {
    k.push(el('h1', { class: 't', text: s.title }));
    if (s.badge) k.push(el('p', { class: 'badge', text: s.badge }));
    k.push(el('p', { class: s.hook ? 'hook' : 'lead', text: s.hook || s.lead }));
    if (s.hook) k.push(el('div', { class: 'story' }, el('p', { class: 'idea', text: s.idea }), figures(s), formula(s), s.work ? el('p', { class: 'idea', text: s.work }) : null, s.proof ? el('p', { class: 'proof', text: s.proof }) : null, el('button', { class: 'big go', type: 'button', text: s.kind === 'leap' ? 'Drive through the work' : 'Watch it work', onclick: drive1 }), areas(s)),
      el('button', { class: 'again', type: 'button', text: 'About this ' + (s.kind === 'leap' ? 'role' : 'project'), onclick: () => { setStill(); clock = 0; dirty = true; sync(true); panel.scrollTop = 0; } }));
    if (s.contact) k.push(contacts());
    if (s.runs.length > 1) { const c = el('div', { class: 'chips', role: 'group', 'aria-label': 'Choose what rides along' }); s.runs.forEach((r, i) => c.append(el('button', { class: 'chip', type: 'button', 'aria-pressed': String(i === (s.cur || 0)), text: r.label, onclick: () => choose(i) }))); k.push(c); }
    k.push(beats(s));
    if (s.stack || s.repo || s.demo) { const f = el('p', { class: 'foot' }); if (s.stack) f.append(el('span', { class: 'stack', text: s.stack + '. ' })); if (s.repo) f.append(repoLink(s)); if (s.demo) f.append(' ', el('a', { href: s.demo, rel: 'noopener', text: 'Open the live app' })); if (s.credit) f.append(' ', el('a', { href: s.credit[1], rel: 'noopener', text: s.credit[0] })); k.push(f); }
  }
  panel.replaceChildren(...k); panel.scrollTop = 0;
}
function hue(p) { const r = document.documentElement.style; r.setProperty('--g', p.g); r.setProperty('--ink', p.ink); r.setProperty('--road', p.road); r.setProperty('--line', p.line); $('meta[name=theme-color]').content = p.g; }
function chrome(s) {
  if (!tr && !document.body.classList.contains('moving')) hue(s.pal);
  document.title = (s.full ? '' : s.title + ', ') + 'Snikitha Vippagunta: The Scenic Route';
  $('#now').textContent = s.full ? 'The Scenic Route' : s.title;
  const n = SCENES[nextOf(cur)]; $('#then').textContent = n && nextOf(cur) !== cur ? 'Next: ' + n.title : '';
  $('#ticks').replaceChildren(...(s.full ? [] : B.time.map(t => { const i = el('i'); i.style.left = t.t1 / B.T * 100 + '%'; return i; })));
  $('#next').disabled = nextOf(cur) === cur; $('#prev').disabled = !cur;
}
function seat(s) { // put a scene in place, ready to draw
  s.cur ||= 0; if (phone) { const g = region(s); document.documentElement.style.setProperty('--mapb', g.y + g.h + 'px'); }
  B = build(s, s.cur); roadsQuiet = s.kind === 'leap' ? [] : allRoads(s); shownBeat = -9;
}
function choose(i) { // same stop, a different passenger
  const s = SCENES[cur]; s.cur = i; const old = panel.querySelector('.dir'); seat(s); clock = calm ? B.T : B.time[0].t0;
  panel.querySelectorAll('.chip').forEach((c, j) => c.setAttribute('aria-pressed', String(j === i))); old.replaceWith(beats(s));
  drawLabels(); blocks = makeCity(B); dirty = true; chrome(s); sync(true); if (!calm) setPlay(true); hold = 1;
}

/* ---------- the signature: one unbroken line ---------- */
const N = 520;
const nextOf = i => i === STOPS.length - 1 ? i : i === SCENES.length - 1 ? STOPS.length - 1 : i + 1;
const prevOf = i => i === STOPS.length ? STOPS.length - 2 : Math.max(0, i - 1);
let want = null; // a stop asked for while the road is still redrawing: finish quickly, then go there
const goal = () => want ? want[0] : cur;
function go(i, dir, how = 'push') {
  if (i < 0 || !SCENES[i]) return;
  if (tr) { want = i === cur ? null : [i, dir, how]; showGoal(); return; }
  if (i === cur) return; dir ||= i > cur ? 1 : -1; hold = 0; over = 0;
  const from = { b: B, blocks, line: even(line(B), N), p: B.s.pal, rw: B.rw }, s = SCENES[i];
  cur = i; clock = 0; const to = s.full ? location.pathname : '#' + s.id; if (how === 'push') history.pushState(null, '', to); else if (how === 'replace') history.replaceState(null, '', to); Tune.stop(s.id, i);
  const land = () => { writePanel(s); seat(s); if (calm && !s.hook) clock = B.T; if (s.full) clock = B.T; chrome(s); drawLabels(); blocks = makeCity(B); shownBeat = -9; sync(true); };
  if (calm) { land(); dirty = true; panel.focus({ preventScroll: true }); return; }
  document.body.classList.add('moving'); land(); clock = s.full ? B.T : 0; Tune.snap();
  const hadFocus = panel.contains(document.activeElement) || document.activeElement === document.body;
  tr = { t: 0, dir, from, to: even(line(B), N), hadFocus };
}
const showGoal = () => { const g = goal(), s = SCENES[g], n = SCENES[nextOf(g)]; $('#now').textContent = s.full ? 'The Scenic Route' : s.title; $('#then').textContent = nextOf(g) !== g ? 'Next: ' + n.title : ''; };
function frameTransition(dt) {
  const D = want ? .5 : 1.900; tr.t += dt / D; const u = tr.t, { from, to, dir } = tr, b = B;
  const lowY = $('.road').getBoundingClientRect().top + 15, hiY = phone ? 60 : 72, y0 = dir > 0 ? lowY : hiY, y1 = dir > 0 ? hiY : lowY;
  const a = inOut(clamp(u / .3)), w = inOut(clamp((u - .25) / .27)), z = clamp((u - .42) / .54), wob = Math.sin(clamp((u - .25) / .45) * Math.PI);
  const Y = lerp(y0, y1, w), taut = x => Y + Math.sin(x / W * Math.PI * 3 + u * 26) * 26 * wob * Math.sin(clamp(x / W) * Math.PI) * (phone ? .6 : 1);
  // ground: the line pulls the new hour in behind it
  drawCity(C, from.b, from.blocks, o => clamp(1 - out(clamp((u - (o.dl || 0) * .12) / .2))));
  if (w > 0) { C.save(); C.beginPath(); const edge = dir > 0 ? Hh : 0; C.moveTo(-60, edge); const past = dir * -140 * inOut(clamp((u - .5) / .4)); for (let x = -60; x <= W + 60; x += 14) C.lineTo(x, taut(x) + past); C.lineTo(W + 60, edge); C.clip(); drawCity(C, b, blocks, o => back(clamp((u - .4 - (o.dl || 0) * .36) / .24))); C.restore(); }
  L.clearRect(0, 0, W, Hh);
  const pts = Array.from({ length: N }, (_, i) => {
    const f = i / (N - 1), tx = -60 + f * (W + 120), ty = taut(tx);
    if (z <= 0) return [lerp(from.line[i][0], tx, a), lerp(from.line[i][1], ty, a)];
    const e = inOut(clamp((z - Math.abs(f - .5) * .3) / .7)); return [lerp(tx, to[i][0], e), lerp(ty, to[i][1], e)];
  });
  if (w > .5 && !tr.hued) { tr.hued = true; hue(b.s.pal); }
  const mid = w > .5, thin = 1 - .55 * Math.sin(clamp(u / .8) * Math.PI), rw = lerp(from.rw, b.rw, clamp(u)) * thin, pal = mid ? b.s.pal : from.p;
  if (rw > 5) stroke(L, pts, rw + 6 * thin, shade(pal.g, -.3)); stroke(L, pts, rw, mid ? b.s.pal.road : from.p.road); stroke(L, pts, Math.max(3, rw * .2), GOLD);
  const ci = Math.round(lerp(N * .5, b.s.full ? N * .9 : 6, inOut(clamp((u - .55) / .45)))), c0 = u < .3 ? Math.round(lerp(N * .8, N * .5, inOut(u / .3))) : ci, q = pts[c0], r = pts[Math.min(N - 1, c0 + 3)];
  cab(L, q[0], q[1], Math.atan2(r[1] - q[1], r[0] - q[0]), lerp(from.b.cab, b.cab, clamp(u)), b.run.passenger || b.s.passenger, T0, b.s.pal.lamp);
  if (u >= 1) { document.body.classList.remove('moving'); panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter'); if (tr.hadFocus) panel.focus({ preventScroll: true }); tr = null; dirty = true; sync(true); if (want) { const w = want; want = null; go(...w); } }
}

/* ---------- clock ---------- */
function setPlay(v) { playing = v; document.body.classList.toggle('playing', v); $('#play').setAttribute('aria-label', v ? 'Pause' : 'Play'); if (v && !tr && clock >= B.T - .01) { if (B.s.full) return void go(1); clock = calm ? B.time[0].t1 : 0; step = 0; dirty = true; sync(true); } hold = 0; }
function loop(ms) {
  const dt = Math.min(.05, (ms - now0) / 1000); now0 = ms; if (!all.open) {
    T0 += calm ? 0 : dt;
    if (tr) frameTransition(dt);
    else {
      if (playing) {
        if (calm) { step += dt; if (step > 2.4) { step = 0; const t = B.time.find(t => t.t1 > clock + .05); if (t) { clock = t.t1; dirty = true; } else { clock = B.T; setStill(); } } }
        else if (clock < B.T) { clock = Math.min(B.T, clock + dt); }
        else if (B.s.id === 'hello' || B.s.side || hold === 1) setStill();
        else if (!B.s.full) { over += dt; if (over > .7) go(nextOf(cur), 1, 'replace'); } else setStill();
      } else if (B.s.full && !calm && clock < B.T) clock += dt;
      if (!tr) { if (dirty) { drawCity(C, B, blocks, () => 1); } if (!calm || dirty) paintLive(T0, dt); dirty = false; sync(); }
    }
  }
  requestAnimationFrame(loop);
}
const setStill = () => { playing = false; document.body.classList.remove('playing'); $('#play').setAttribute('aria-label', 'Play'); };
const drive = s => { setStill(); const t0 = B.time[0].t0; clock = s > 0 && clock < t0 ? t0 + .01 : s < 0 && clock <= t0 + .05 ? 0 : clamp(clock + s, 0, B.T); over = 0; if (calm) dirty = true; sync(true); };

/* ---------- everything, as a list ---------- */
function fillAll() {
  const sheet = $('.sheet', all), go2 = i => () => { all.close(); go(i); setPlay(!calm); };
  const item = (s, i) => {
    const b = el('button', { type: 'button', onclick: go2(i) });
    let d, box = '-4 -4 108 108', w = 5;
    if (s.glyph) d = 'M' + s.glyph[0] + spline(s.glyph, SHARP.includes(s.id) ? .035 : 1 / 6);
    else { const run = s.runs[0]; let last = run.from; const q = [last]; for (const g of run.legs) for (const z of [g.pre, g.hill ? hill(150) : g.d]) if (z) { const f = flat(last, z); q.push(...f); last = f.at(-1); } d = 'M' + q.filter(v => v[1] > 20).map(v => v.map(Math.round)).join('L'); box = '0 0 1000 800'; w = 44; }
    const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', box); v.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(v.namespaceURI, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); p.setAttribute('stroke-width', w); v.append(p); b.append(v);
    const words = s.hook ? [el('b', { text: s.title }), s.badge && el('span', { class: 'badge', text: s.badge }), el('em', { text: s.hook }), el('small', { text: s.idea }), figures(s), s.work && el('small', { text: s.work }), s.proof && el('small', { class: 'proof', text: s.proof }), s.stack && el('small', { class: 'stack', text: s.stack + '.' })] : [el('b', { text: s.short || s.title }), el('small', { text: s.lead })];
    b.append(el('span', {}, ...words.filter(Boolean))); return el('li', { class: s.flagship ? 'flagship' : s.hook ? 'wide' : '' }, b, formula(s), areas(s), s.repo && repoLink(s), s.credit && el('a', { class: 'repo', href: s.credit[1], rel: 'noopener', text: s.credit[0] }));
  };
  const ul = (c, a) => el('ul', { class: c }, ...a), sec = (h, ...k) => el('section', {}, el('h3', { text: h }), ...k), li = t => el('li', { text: t }), at = id => STOPS.findIndex(s => s.id === id), main = (...ids) => ul('list main', ids.map(id => item(STOPS[at(id)], at(id))));
  const hello = STOPS[at('hello')].runs[0].legs;
  sheet.append(el('div', { class: 'top' }, el('h2', { id: 'allh', text: 'The whole city' }), el('button', { class: 'big go', type: 'button', text: 'Back to the ride', onclick: () => all.close() })),
    el('p', { class: 'who', text: $('#panel p').textContent }),
    sec('Experience', main('leap-finance')),
    sec('Projects', main('hybrid-rag', 'pentesting', 'aadhaar-analytics', 'cardiac-segmentation', 'tiny-llm')),
    sec('Research', main('drift-attribution')),
    sec('Hackathons and awards', ul('points', STOPS[at('awards')].runs[0].legs.map(g => { const e = li(`${g.name}: ${g.text} `); if (g.link) e.append(hackLink(g)); return e; }))),
    sec('Other projects', ul('list', SCENES.map((s, i) => [s, i]).slice(STOPS.length).map(([s, i]) => item(s, i)))),
    el('div', { class: 'record' },
      sec('Education and community', el('p', { text: hello[0].text }), el('p', { text: hello[1].text })),
      sec('Skills', ...SKILLS.map(text => el('p', { text }))),
      sec('Contact', contacts())),
  );
}
function openAll(e) { e?.preventDefault?.(); setStill(); all.showModal(); all.scrollTop = 0; }

/* ---------- hands ---------- */
for (const ev of ['wheel', 'touchstart', 'pointerdown']) panel.addEventListener(ev, e => { if (reading() && !e.target.closest('button')) setStill(); }, { passive: true }); // reading it: don't drive off
document.querySelectorAll('[data-queue]').forEach(b => b.onclick = openAll);
$('[data-go]').onclick = () => go(0);
$('#prev').onclick = () => clock > B.time[0].t0 + 1.500 && !tr && !B.s.full && !calm ? (clock = 0, sync(true)) : go(prevOf(goal()), -1);
$('#next').onclick = () => { const p = playing || cur === 0; go(nextOf(goal()), 1); if (!calm) setPlay(p); };
$('#play').onclick = () => { if (cur === 0) { go(1); return calm || setPlay(true); } if (!playing && reading()) clock = B.time[0].t0; setPlay(!playing); };
$('#sound').onclick = e => { const v = Tune.toggle(); e.currentTarget.setAttribute('aria-pressed', v); };
scrub.oninput = () => { setStill(); clock = scrub.value / 1000 * B.T; dirty ||= calm; $('.road').style.setProperty('--p', scrub.value / 1000); sync(); };
addEventListener('keydown', e => {
  if (all.open || e.metaKey || e.ctrlKey || e.altKey || /INPUT/.test(e.target.tagName) && e.target !== scrub) return;
  const k = e.key; if (k === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); $('#play').click(); }
  else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); const d = k === 'ArrowRight' ? 1 : -1; if (d > 0 && clock >= B.T && !e.repeat || cur === 0 && d > 0 && !e.repeat) go(nextOf(cur), 1); else if (d < 0 && clock <= 0 && !e.repeat) go(prevOf(cur), -1); else drive(d * .35); }
  else if (k === 'PageDown' || k === 'n') { e.preventDefault(); $('#next').click(); } else if (k === 'PageUp' || k === 'p') { e.preventDefault(); go(prevOf(goal()), -1); }
});
let push = 0, lastWheel = 0;
addEventListener('wheel', e => { // the wheel drives the cab, and carries it on to the next stop
  if (all.open || tr) return; const q = e.target.closest('main'); if (q && q.scrollHeight > q.clientHeight + 4) return;
  const d = (e.deltaY || e.deltaX) * (e.deltaMode ? 30 : 1); if (performance.now() - lastWheel > 400) push = 0; lastWheel = performance.now();
  if (d > 0 && reading()) { if (!q && (push += d) > 260) { push = 0; drive(.35); } return; } // the story is not skipped by a nudge
  if ((d > 0 && (clock >= B.T || cur === 0)) || (d < 0 && clock <= 0)) { push += d; if (push > 260) { push = 0; go(nextOf(cur), 1); } else if (push < -260) { push = 0; go(prevOf(cur), -1); } } else drive(clamp(d, -160, 160) * .0065);
}, { passive: true });
let drag; const down = e => { if (!tr) drag = { x: e.clientX, y: e.clientY, x0: e.clientX, t: performance.now(), m: 0 }; };
city.addEventListener('pointerdown', e => { down(e); city.setPointerCapture(e.pointerId); });
city.addEventListener('pointermove', e => { if (!drag || tr) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.m += Math.abs(dx); if (drag.m > 6 && cur) drive(dx / W * B.T * 1.100); });
city.addEventListener('pointerup', e => { if (!drag) return; const dx = e.clientX - drag.x0, fast = performance.now() - drag.t < 320; if (fast && dx < -60) go(nextOf(cur), 1); else if (fast && dx > 60) go(prevOf(cur), -1); drag = null; });
city.addEventListener('pointercancel', () => drag = null);
all.addEventListener('click', e => { if (e.target === all) all.close(); });
addEventListener('popstate', () => { const i = SCENES.findIndex(s => s.id === location.hash.slice(1)); go(Math.max(0, i), 0, 'stay'); });

/* ---------- start ---------- */
function size() {
  W = innerWidth; Hh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); phone = W < 640 || W <= Hh; bar = phone ? 118 : Hh < 520 ? 66 : 92;
  for (const [c, g] of [[city, C], [live, L]]) { c.width = W * dpr; c.height = Hh * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
}
function settle() { const s = SCENES[cur], f = B ? clock / B.T : 0; tr = null; want = null; document.body.classList.remove('moving'); hue(s.pal); seat(s); clock = f * B.T; chrome(s); drawLabels(); blocks = makeCity(B); sync(true); dirty = true; }
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { size(); settle(); }, 120); });
size(); cur = Math.max(0, SCENES.findIndex(s => s.id === location.hash.slice(1))); fillAll();
writePanel(SCENES[cur]); settle(); if (calm && !SCENES[cur].hook) clock = B.T;
document.fonts.ready.then(() => { settle(); if (calm && !SCENES[cur].hook) clock = B.T; sync(true); }); requestAnimationFrame(t => { now0 = t; loop(t); });
})();
