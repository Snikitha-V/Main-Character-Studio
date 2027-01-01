// Eight places. Units: 1 = one paper pixel. y = 0 is the ground, up is negative.
import { INK, BUTTER, cut, box, disc, poly, THEMES } from './art.js';
import * as R from './rules.js';
import { project, WORK, REST } from './data.js';

const ground = (a, b, y = 0) => ({ x: a, y, w: b - a, h: 900, kind: 'ground', seed: a + 7 });
const plat = (x, y, w, o = {}) => ({ x, y, w, h: 18, kind: 'plat', oneway: true, seed: x + y + 5000, ...o });
const wall = (x, y, h, o = {}) => ({ x, y: y - h, w: 34, h, kind: 'gate', seed: x, ...o });
const near = (h, x, y, r) => Math.hypot(h.x - x, h.y - 18 - y) < r;

export function drawSolid(P, s, g) {
  const th = THEMES[g.level.theme], c = P.c;
  if (s.off && !s.draw) return;
  s.path ||= cut(0, 0, s.w, s.h, s.seed | 0, s.kind === 'ground' ? 5 : 3);
  if (s.truth === 'hidden' && !P.plan) { // a few loose threads give it away
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) { const a = g.t * 1.4 + i * 1.7; c.beginPath(); c.arc(s.x + s.w * (i + .5) / 4 + Math.sin(a) * 5, s.y + 8 + Math.cos(a * .8) * 6, 1.8 + Math.sin(a * 2), 0, 7); c.fill(); } return;
  }
  c.save(); c.translate(s.x, s.y);
  if (s.draw) s.draw(P, s, g);
  else if (s.kind === 'ground') {
    P.shape(s.path, th.ground, { lift: 0 });
    if (P.plan) { c.save(); c.clip(s.path); c.globalAlpha = .22; P.line(p => { for (let i = -s.h; i < s.w; i += 26) { p.moveTo(i, 0); p.lineTo(i + 420, 420); } }, INK, 1); c.restore(); }
    else { c.save(); c.clip(s.path); c.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 70 + i * 74); for (let x = 0; x <= s.w + 60; x += 60) c.lineTo(x, 70 + i * 74 + Math.sin((x + s.x) * .013 + i * 2) * 13); c.lineTo(s.w, 900); c.lineTo(0, 900); c.fill(); } c.restore(); }
    s.cap ||= cut(-4, -3, s.w + 8, 13, s.seed + 1 | 0, 4); P.shape(s.cap, th.top, { lift: 4 });
  } else if (s.truth === 'false' && P.plan) {
    P.shape(s.path, '', { open: true, dash: [5, 6] }); P.text('not there', s.w / 2, s.h + 15, 13, { body: true });
  } else P.shape(s.path, s.color || th.plat, { lift: 6, wash: s.truth === 'hidden' ? '#fffbe6' : undefined });
  c.restore();
}
const sign = (x, y, lines, o = {}) => ({ draw(P, g) {
  const c = P.c, w = o.w || 170, h = 20 + lines.length * 21; c.save(); c.translate(x, y); c.rotate(o.tilt ?? -.02);
  P.line(p => { p.moveTo(0, 0); p.lineTo(0, -40); }, INK, 5); P.shape(this.p ||= cut(-w / 2, -40 - h, w, h, x | 0, 4), o.color || '#fff6d6', { lift: 5 });
  lines.forEach((l, i) => P.text(l, 0, -40 - h + 25 + i * 21, 19, { color: INK })); c.restore(); } });

/* ---------- 0. The doorstep ---------- */
function doorstep(g) {
  const solids = [ground(-200, 860), ground(1120, 2500), plat(850, -4, 280, { truth: 'false' }), plat(952, -46, 86, { truth: 'hidden' })];
  const cols = ['#ffb627', '#ff8fa8', '#7be0c0', '#8fd0ff', '#cdb4ff', '#ffd76e', '#ff9a6b', '#a8e27a'];
  const c = g.ctx; c.font = '900 178px "Londrina Solid"'; let x = 150;
  [...'SNIKITHA'].forEach((ch, i) => { const w = c.measureText(ch).width;
    solids.push({ x: x + 3, y: -128, w: w - 6, h: 10, oneway: true, kind: 'letter', note: i, dip: 0, bg: true,
      land(h) { this.dip = 1; g.sfx('note', this.note); g.burst(h.x, -128, [cols[this.note]], 7); if (!this.rung) { this.rung = 1; if (solids.filter(s => s.kind === 'letter' && !s.rung).length === 0) { g.say('All eight letters. That is the name to remember.'); g.confetti(); } } },
      draw(P, s) { s.dip = Math.max(0, s.dip - g.dt * 4); const cc = P.c, d = Math.sin(s.dip * Math.PI) * 8; cc.save(); cc.translate(-3, 128 + d); cc.scale(1, 1 - d * .004); cc.textAlign = 'left'; cc.textBaseline = 'alphabetic';
        if (P.plan) { cc.font = '400 178px "Londrina Outline"'; const nat = cc.measureText(ch).width; cc.scale(w / nat, 1); cc.fillStyle = INK; cc.fillText(ch, 0, 0); }
        else { cc.font = '900 178px "Londrina Solid"'; cc.fillStyle = 'rgba(15,10,45,.3)'; cc.fillText(ch, 5, 7); cc.fillStyle = cols[i]; cc.fillText(ch, 0, 0); } cc.restore(); } });
    x += w; });
  return { w: 2320, solids, cps: [40, 760, 1160], door: [2180, 0], secret: [500, -300], start: [70, 0],
    scraps: [],
    ents: [...[plat(330, -230, 70), plat(560, -230, 70)].map(e => (solids.push(e), null)).filter(Boolean),
      sign(1250, 0, ['Leap Finance', 'Software Engineering Intern', WORK[0].when], { w: 232, color: '#ffe27a' }),
      ...[[1470, '250K+', 'courses migrated', '4,000+ universities'], [1700, '3–5 days', 'data refresh', 'was 2–3 weeks'], [1930, '140+', 'production fixes', '10+ releases']].map(([x, big, a, b], i) => ({
        update() { if (!this.on && g.heroes.some(h => Math.abs(h.x - x) < 60)) { this.on = g.t; g.sfx('note', i * 2 + 1); g.burst(x, -170, ['#ffb627', '#fff', '#ff5470'], 16); } },
        draw(P) { const k = this.on ? 1 + Math.max(0, .5 - (g.t - this.on)) * .5 : 1; P.c.save(); P.c.translate(x, -182); P.c.scale(k, k); P.line(p => { p.moveTo(0, 0); p.lineTo(0, 182 / k); }, '#0c3f52', 6); P.shape(this.p ||= cut(-104, -118, 208, 128, x, 4), '#fff6d6', { lift: 7, wash: '#fffbe6' }); P.text(big, 0, -56, 56, { color: this.on ? '#c22643' : INK, w: 900 }); P.text(a, 0, -28, 19, { color: INK, body: true, w: 700 }); P.text(b, 0, -7, 18, { color: INK, body: true }); P.c.restore(); } }))],
    fell: () => g.say(g.coarse ? 'That bridge was only a hunch. Tap Swap and hold the lamp to it.' : 'That bridge was only a hunch. Press E and hold the lamp to it.'),
    rule: () => g.lit(solids[2]) ? ['Lamp on the bridge', 'not there', 'no'] : ['', '', 'wait'] };
}

/* ---------- 1. Ask Anything: hybrid RAG ---------- */
function hybrid(g) {
  const SW = 720, solids = [], ents = [], st = [['When is Assignment 3 due?', 'exact'], ['Which topic helps me guess what comes next?', 'meaning'], ['What is Assignment 3 really about?', 'both']].map(([q, need], i) => ({ q, need, i, x0: 200 + i * SW, k: false, m: false, done: 0 }));
  const names = { exact: 'the database', meaning: 'search', both: 'both at once' };
  st.forEach(s => { const x0 = s.x0; solids.push(ground(s.i ? x0 : -200, x0 + 430));
    s.ledge = plat(x0 + 270, -110, 108, { color: '#7be0c0', draw(P, p) { P.shape(p.path ||= cut(0, 0, 108, 18, s.i + 3, 3), s.m ? '#7be0a0' : '#7be0c0', { lift: 6, wash: s.m ? '#fff' : undefined }); P.text('search', 54, 42, 21, { color: '#ffe9ff' }); if (P.plan) P.text('Hunch leaps to it', 54, 60, 14, { body: true }); } });
    s.bridge = plat(x0 + 424, -2, 302, { off: true, draw(P, b) { const k = Math.min(1, (g.t - s.done) * 1.6); for (let j = 0; j < 3; j++) { if (k < j / 3) return; P.shape(cut(j * 101, 0, 99, 20, j + s.i * 3, 3), ['#ffe27a', '#fff6d6', '#ffd0dc'][j], { lift: 6 }); P.text(`source ${j + 1}`, j * 101 + 50, 16, 16, { color: INK }); } } });
    solids.push(s.ledge, s.bridge);
    ents.push({ draw(P) { const c = P.c; c.save(); c.translate(x0 + 40, -268);
      c.font = '400 24px "Londrina Solid"'; const w = Math.max(250, c.measureText(s.q).width + 36); P.line(p => { p.moveTo(30, 0); p.lineTo(30, -900); p.moveTo(w - 30, 0); p.lineTo(w - 30, -900); }, '#2c0f3d', 2);
      P.shape(s.card ||= cut(0, 0, w, 84, s.i + 8, 4), s.done ? '#d6ffe6' : '#fff6d6', { lift: 7, wash: '#fffbe6' }); P.text('sample question', w / 2, 22, 14, { body: true, color: '#6d5a86' }); P.text(s.q, w / 2, 49, 24, { color: INK }); P.text(s.done ? 'answered, with sources' : P.plan ? `needs ${names[s.need]}` : 'what kind is it?', w / 2, 72, 16, { body: true, w: 700, color: '#b0204a' }); c.restore(); } });
    ents.push({ draw(P) { const c = P.c; c.save(); c.translate(x0 + 180, 0); P.shape(box(-42, -8 + (s.k ? 4 : 0), 84, 10, 3), s.k ? '#7be0a0' : '#ffb627', { lift: 2 }); P.text('database', 0, 28, 21, { color: '#ffe9ff' }); if (P.plan) P.text('Proof reads it', 0, 46, 14, { body: true }); c.restore(); } });
  });
  solids.push(ground(200 + SW * 3, 200 + SW * 3 + 760));
  let cur = st[0]; const told = new Set(), once = (k, m) => { if (!told.has(k)) { told.add(k); g.say(m); } };
  return { w: 200 + SW * 3 + 440, solids, ents, cps: [40, ...st.slice(1).map(s => s.x0 + 30), 200 + SW * 3 + 40], door: [200 + SW * 3 + 300, 0], secret: [200 + SW * 2 + 330, -235], start: [70, 0], scraps: [],
    update() { cur = st[Math.max(0, Math.min(2, Math.floor((g.active.x - 200) / SW)))];
      for (const s of st) { if (s.done) continue; const p = g.proof, h = g.hunch;
        s.k = p.ground && p.y > -6 && Math.abs(p.x - s.x0 - 180) < 44; s.m = h.on === s.ledge;
        if (h.ground && h.y > -6 && Math.abs(h.x - s.x0 - 180) < 40 && h === g.active) once('h' + s.i, 'The database wants the exact words. That is Proof’s job.');
        const ok = s.need === 'exact' ? s.k : s.need === 'meaning' ? s.m : s.k && s.m;
        if (ok) { s.done = g.t; s.bridge.off = false; g.sfx('good'); g.sfx('gate'); g.shake(5); g.burst(s.x0 + 430, -60, ['#ffe27a', '#fff', '#7be0c0'], 20); g.say(s.i < 2 ? 'Right route. The best evidence is ranked and laid down, sources and all.' : 'Database and search together. Three questions, three answers with sources.'); }
        else if (s.need === 'exact' && s.m) once('m' + s.i, 'Close in meaning, but a date is an exact fact. Who keeps exact facts?');
        else if (s.need === 'meaning' && s.k) once('k' + s.i, 'The database has no row for that. Search by what it means.');
        else if (s.need === 'both' && (s.k || s.m)) once('b', g.coarse ? 'One route is on. This needs both: leave this hero here and tap Swap.' : 'One route is on. This needs both: leave this hero here and press E.'); } },
    fell: () => g.say('No answer without evidence. Take the right route and the sources make a bridge.'),
    rule: () => cur.done ? ['Evidence ranked, sources cited', 'answered', 'yes'] : [`Database ${cur.k ? 'on' : 'off'}, search ${cur.m ? 'on' : 'off'}`, `needs ${names[cur.need]}`, 'wait'] };
}

/* ---------- 3. Where to Look First: UIDAI risk analytics ---------- */
function uidai(g) {
  const risk = [30, 62, 95, 48, 78], order = [2, 4, 1], solids = [ground(-200, 2200)], ents = []; let flags = 0;
  const areas = risk.map((v, i) => { const H = v * 3, s = plat(380 + i * 190, -H, 110, { off: true, k: 0, i, draw(P, s) { const c = P.c, hot = v > 90, col = v > 70 ? '#e8476a' : v > 45 ? '#ff9a3c' : '#3aa99f';
        if (!s.k) { P.shape(box(0, H - 14, 110, 14, 3), '#fff0c0', { lift: 3, dash: [5, 4] }); P.text(`area ${'ABCDE'[i]}`, 55, H - 24, 20, { color: '#4a0f22' }); return; }
        const top = H * (1 - s.k); P.shape(box(8, top, 94, H - top, 4), col, { lift: 6, wash: hot ? '#ffb0bd' : undefined }); if (!P.plan) for (let y = top + 34; y < H - 20; y += 30) P.line(p => { p.moveTo(24, y); p.lineTo(86, y); }, 'rgba(255,255,255,.45)', 5);
        P.shape(box(0, top - 2, 110, 16, 3), '#ffd35c', { lift: 3 }); P.text(`area ${'ABCDE'[i]}`, 55, H - 8, 20, { color: '#fff' }); if (s.k > .9) { P.text(`risk ${v}`, 55, top + 34, 22, { color: '#fff' }); if (hot) P.text('unusual!', 55, top + 54, 17, { color: '#fff', body: true, w: 700 }); }
        if (s.flag) { P.line(p => { p.moveTo(86, top - 2); p.lineTo(86, top - 46); }, '#4a0f22', 4); P.shape(p => { p.moveTo(86, top - 46); p.lineTo(46, top - 35); p.lineTo(86, top - 24); p.closePath(); }, '#d92c4c', { lift: 3 }); P.text(String(s.flag), 74, top - 30, 17, { color: '#fff' }); } } }); solids.push(s); return s; });
  const gate = wall(1560, 0, 620); solids.push(gate); let nagged = false;
  ents.push(sign(150, 0, ['Light every area', 'to score it.'], { w: 172, color: '#fff0c0' }), sign(1420, 0, ['Flag the riskiest', 'three, worst first.'], { w: 186, color: '#fff0c0' }));
  const scored = () => areas.filter(s => !s.off).length;
  return { w: 1880, solids, ents, cps: [40], door: [1740, 0], secret: [815, -400], start: [70, 0], scraps: [],
    update(dt) { for (const s of areas) { if (s.off && g.lit({ x: s.x, y: -24, w: 110, h: 24 })) { s.off = false; g.sfx('note', s.i * 2); g.burst(s.x + 55, -20, ['#ffd35c', '#fff'], 10); if (scored() === 5) g.say(g.coarse ? 'Every area scored. Tap Swap: Hunch plants a flag on the worst first.' : 'Every area scored. Press E: Hunch plants a flag on the worst first.'); } if (!s.off) s.k = Math.min(1, s.k + dt * 2.5); }
      if (scored() === 5 && flags < 3) { const s = areas[order[flags]]; if (g.heroes.some(h => h.on === s)) { s.flag = ++flags; g.sfx('good'); g.shake(4); g.burst(s.x + 55, s.y, ['#d92c4c', '#fff', '#ffd35c'], 18); g.say(flags === 1 ? `Flag 1. Look here first: risk ${risk[order[0]]}.` : flags === 2 ? 'Flag 2. Next worst.' : 'Raw records, scored, flagged and ranked. The way opens.'); } }
      const wrong = scored() === 5 && flags < 3 && areas.find(s => !s.flag && s.i !== order[flags] && g.active.on === s && risk[s.i] < risk[order[flags]]);
      if (wrong && !nagged) { nagged = true; g.say(`Risk ${risk[wrong.i]}. Something stands taller.`); }
      if (flags === 3 && gate.y > -900) gate.y -= dt * 600; },
    rule: () => scored() < 5 ? [`Areas scored: ${scored()} of 5`, 'light them', 'wait'] : flags < 3 ? [`Flags planted: ${flags} of 3`, ['worst first', 'next worst', 'one more'][flags], 'wait'] : ['Flags planted: 3 of 3', 'look here', 'yes'] };
}

/* ---------- 4. The Beating Outline: cardiac MRI segmentation ---------- */
function cardiac(g) {
  const solids = [ground(-200, 2200)], ents = [];
  const parts = [['right ventricle', '#7cc6fe'], ['heart muscle', '#ff8fa8'], ['left ventricle', '#ffd35c']].map(([name, col], i) => ({ name, col, cx: 440 + i * 380, dots: Array.from({ length: 8 }, (_, j) => ({ a: j * Math.PI / 4 + Math.PI / 2, on: false })) }));
  const beat = () => g.calm ? 0 : Math.pow(Math.max(0, Math.sin(g.t * 5.2)), 6);
  const at = (p, d) => { const k = 1 + beat() * .07; return [p.cx + Math.cos(d.a) * 105 * k, -105 + Math.sin(d.a) * 78 * k]; };
  const got = p => p.dots.filter(d => d.on).length, dice = p => 2 * got(p) / (8 + got(p)), full = () => parts.filter(p => got(p) === 8).length;
  parts.forEach(p => ents.push({ draw(P) { const c = P.c, k = 1 + beat() * .07, done = got(p) === 8;
    c.save(); c.translate(p.cx, -105); c.scale(k, k); c.globalAlpha = done ? .9 : P.plan ? .25 : .16; P.shape(q => q.ellipse(0, 0, 105, 78, 0, 0, 7), p.col, { lift: 0, ghost: false }); c.restore();
    p.dots.forEach((d, j) => { const n = p.dots[(j + 1) % 8]; if (d.on && n.on) P.line(q => { q.moveTo(...at(p, d)); q.lineTo(...at(p, n)); }, p.col, 7); });
    p.dots.forEach(d => { const [x, y] = at(p, d); P.shape(disc(x, y, d.on ? 9 : 8 + beat() * 2), d.on ? p.col : '#eafcff', { lift: 3, edge: d.on ? '#fff' : p.col, ew: 3, wash: d.on ? INK : '#fff' }); });
    P.text(p.name, p.cx, -236, 26, { color: '#eafcff' }); P.text(done ? 'outlined: overlap 1.00' : `your overlap ${dice(p).toFixed(2)}`, p.cx, -212, 18, { body: true, w: 700, color: '#ffd35c' }); } }));
  const gate = wall(1420, 0, 620); solids.push(gate);
  ents.push(sign(150, 0, ['Trace the outline:', 'touch every point.'], { w: 184, color: '#eafcff' }), sign(1610, -150, ['Best of 14 models,', 'head to head:', 'mean Dice 0.912.'], { w: 236, color: '#ffe27a' }));
  return { w: 1880, solids, ents, cps: [40], door: [1760, 0], secret: [820, -105], start: [70, 0], scraps: [], parts, at,
    update(dt) { for (const p of parts) for (const d of p.dots) { if (d.on) continue; const [x, y] = at(p, d); if (g.heroes.some(h => near(h, x, y, 36))) { d.on = true; g.sfx('note', got(p)); g.burst(x, y, [p.col, '#fff'], 8); if (got(p) === 8) { g.sfx('good'); g.shake(5); g.burst(p.cx, -105, [p.col, '#fff', '#ffd35c'], 24); g.say(full() < 3 ? `The ${p.name} is outlined.` : 'Right ventricle, muscle, left ventricle. The whole heart is read.'); } } }
      if (full() === 3 && gate.y > -900) gate.y -= dt * 600; },
    rule: () => full() === 3 ? ['Three structures outlined', 'heart read', 'yes'] : [`Outlined ${full()} of 3, points ${parts.reduce((n, p) => n + got(p), 0)} of 24`, 'keep tracing', 'wait'] };
}

/* ---------- 6. The Patient Bell: drift attribution (research) ---------- */
function bell(g) {
  const solids = [ground(-200, 520), ground(1130, 1560), ground(2230, 3000), plat(300, -92, 90), plat(1290, -92, 90), plat(1420, -180, 90)], ents = [];
  const W = (max_psi, num_severe, perf_drop) => ({ max_psi, num_severe, perf_drop });
  const seqs = [[W(.08, 1, 0), W(.41, 7, .002), W(.36, 6, .021), W(.39, 8, .034), W(.4, 8, .03)], [W(.33, 6, .02), W(.1, 1, .001), W(.44, 9, .004), W(.31, 6, .018), W(.42, 7, .027)]];
  const B = [[445, 520, 4, -150], [1500, 1560, 4, -235]].map(([bx, x0, n, by], k) => {
    const o = { bx, by, x0, x1: k ? 2230 : 1130, seq: seqs[k], i: 0, t: 0, done: 0, swing: 0, hist: [], cool: 0, stones: [], w: seqs[k][0] }; o.hist = [o.w]; const gap = o.x1 - x0;
    for (let i = 0; i < n; i++) { const sx = x0 + gap * (i + .5) / n - 45, s = plat(sx, 120, 90, { h: 26, sx, color: '#ffd35c', i, sy: k ? [-20, -90, -150, -70][i] : [-8, -40, -8, -40][i] }); o.stones.push(s); solids.push(s); }
    return o; });
  B.forEach((o, k) => { ents.push({ draw(P) { const c = P.c; // water
      const top = o.level ?? 40; P.shape(p => { p.moveTo(o.x0 - 4, 900); for (let x = o.x0 - 4; x <= o.x1 + 4; x += 14) p.lineTo(x, top + Math.sin(x * .03 + g.t * (o.done ? 1 : 3)) * (o.done ? 3 : 4 + o.w.max_psi * 22)); p.lineTo(o.x1 + 4, 900); p.closePath(); }, '#2a62b8', { lift: 0, open: P.plan }); if (!P.plan) P.shape(p => { p.moveTo(o.x0, 900); for (let x = o.x0; x <= o.x1; x += 14) p.lineTo(x, top + 26 + Math.sin(x * .025 - g.t * 2) * 7); p.lineTo(o.x1, 900); p.closePath(); }, '#1f4c9c', { lift: 0 });
    } }, { draw(P) { const c = P.c; c.save(); c.translate(o.bx, o.by); P.line(p => { p.moveTo(-34, -o.by); p.lineTo(-34, -44); p.lineTo(0, -44); p.lineTo(0, -34); }, '#7a2f4b', 7); c.rotate(Math.sin(g.t * 12) * o.swing * .5);
      P.shape(p => { p.moveTo(-26, 14); p.quadraticCurveTo(-16, 0, -15, -18); p.arc(0, -20, 15, Math.PI, 0); p.quadraticCurveTo(16, 0, 26, 14); p.closePath(); }, o.done ? '#7be0a0' : '#ffb627', { lift: 6, edge: '#fff6d6', ew: 2 }); P.shape(disc(0, 18, 6), '#7a2f4b', { lift: 0 }); c.restore();
      const gx = o.bx - 210; c.save(); c.translate(gx, 0); P.line(p => { p.moveTo(0, 0); p.lineTo(0, -60); }, '#7a2f4b', 6); P.shape(this.p ||= cut(-78, -178, 156, 122, k + 9, 4), '#fff9e8', { lift: 6, wash: '#fffbe6' });
      [['How much moved', o.w.max_psi / .5, .5], ['How many features', o.w.num_severe / 10, .5], ['Did it hurt', o.w.perf_drop / .04, .25]].forEach(([n, v, lim], i) => { const y = -158 + i * 34; P.text(n, -68, y + 8, 14, { body: true, w: 700, color: INK, align: 'left' }); P.shape(box(-68, y + 13, 136, 9, 3), '#d8d3ea', { lift: 0, lw: 1 }); P.shape(box(-68, y + 13, Math.max(4, 136 * Math.min(1, v)), 9, 3), v >= lim ? '#ff5d5d' : '#4fb58a', { lift: 0, lw: 1, wash: v >= lim ? INK : '#fff' }); P.line(p => { p.moveTo(-68 + 136 * lim, y + 9); p.lineTo(-68 + 136 * lim, y + 26); }, INK, 2); }); c.restore(); } });
    solids.filter(s => o.stones.includes(s)).forEach(s => s.path = null); });
  ents.push(sign(130, 0, ['Ring when it hurts', 'twice in a row.'], { w: 170 }));
  let cur = B[0];
  return { w: 2560, solids, ents, cps: [40, 400, 1150, 1450, 2250], door: [2420, 0], secret: [1330, -330], start: [40, 0], kill: 200,
    scraps: [],
    fell: () => g.say(cur.done ? 'Splash. The stones are steady now, take your time.' : 'Too much drift. Ring the bell at the right moment and the stones settle.'),
    update(dt) { cur = g.active.x < 1130 ? B[0] : B[1];
      for (const o of B) { o.t += dt; o.cool -= dt; o.swing *= 1 - dt * 1.6; if (!o.done && o.t > 1.7) { o.t = 0; o.i = (o.i + 1) % o.seq.length; o.w = o.seq[o.i]; o.hist.push(o.w); if (o === cur) g.sfx(R.harmful(o.w) ? 'low' : 'tick'); }
        const lv = o.done ? 70 : 60 - o.w.max_psi * 110; o.level = (o.level ?? 40) + (lv - (o.level ?? 40)) * dt * 4;
        o.stones.forEach((s, i) => { const ty = o.done ? s.sy : 96 + Math.sin(g.t * 2 + i) * 10, tx = o.done ? s.sx : s.sx + Math.sin(g.t * 1.3 + i * 2) * 50; s.y += (ty - s.y) * Math.min(1, dt * 5); s.x += (tx - s.x) * Math.min(1, dt * 5); });
        if (o.cool < 0 && !o.done) for (const h of g.heroes) if (near(h, o.bx, o.by, 44)) { o.cool = 1; o.swing = 1; g.sfx('bell'); if (R.shouldRetrain(o.hist)) { o.done = 1; g.shake(6); g.burst(o.bx, o.by, ['#ffd35c', '#fff', '#ff7d5c'], 22); g.say('Large, harmful, and two windows in a row. Retrain. The stones settle.'); } else g.say(R.harmful(o.w) ? 'Harmful, but only once so far. Ring again if it lasts.' : o.w.max_psi > .25 ? 'It moved a lot and hurt nothing. No need to retrain.' : 'All calm. The bell keeps its breath.'); } } },
    rule() { if (cur.done) return ['Harmful for 2 windows', 'retrain', 'yes']; const w = cur.w, yes = R.shouldRetrain(cur.hist); return [`Drift ${w.max_psi.toFixed(2)}, features ${w.num_severe}, loss ${w.perf_drop.toFixed(3)}`, yes ? 'ring it now' : R.harmful(w) ? 'once, wait' : 'leave it', yes ? 'yes' : R.harmful(w) ? 'wait' : 'no']; } };
}

/* ---------- 5. Small Pockets: ESP32 tiny language model ---------- */
function pockets(g) {
  const pool = [['The', 'One'], ['tiny', 'brave'], ['robot', 'snail'], ['found', 'hid'], ['a warm', 'a quiet'], ['moon', 'button'], ['and smiled.', 'and slept.']];
  const x0 = 420, ww = 118, end = x0 + ww * 7 + 40, solids = [ground(-200, x0), ground(end, end + 1100)], ents = [], said = []; let cool = 0, rows = 0;
  const chips = [[end + 260, -66], [end + 400, -132], [end + 560, -198], [end + 720, -264], [end + 880, -330]];
  chips.forEach(([x, y], i) => solids.push(plat(x, y, 110, { h: 30, draw(P, s) { for (let k = 0; k < 6; k++) P.shape(box(10 + k * 17, -5, 7, 40, 1), '#ffd0dc', { lift: 2, lw: 1 }); P.shape(s.path ||= cut(0, 0, 110, 30, i + 4, 3), '#4a0d38', { lift: 6, wash: '#fffbe6' }); P.text(['pocket', 'pocket', 'pocket', 'shelf', 'basement'][i], 55, 21, 17, { color: '#7ff0d0' }); } })));
  solids.push(plat(end + 1010, -330, 300, { h: 30 }));
  const spot = u => [x0 + said.length * ww + 62, u ? -168 : -70];
  ents.push({ draw(P) { if (said.length >= 7) return; pool[said.length].forEach((w, u) => { const [x, y] = spot(u), c = P.c; c.save(); c.translate(x, y + Math.sin(g.t * 3 + u * 2) * 5); c.font = '400 25px "Londrina Solid"'; const tw = c.measureText(w).width + 30; P.shape(box(-tw / 2, -20, tw, 40, 6), u ? '#ffc93c' : '#7ff0d0', { lift: 6, edge: '#fff', ew: 2, wash: '#fffbe6' }); P.text(w, 0, 9, 25, { color: INK }); if (P.plan) P.text('one row', 0, 38, 14, { body: true }); c.restore(); }); } },
    sign(270, 0, ['Touch a word.', 'Tell it your way.'], { w: 160 }), sign(end + 130, 0, ['Big shelf, small', 'pockets. Climb.'], { w: 160 }));
  return { w: end + 1290, solids, ents, cps: [40, 330, end + 30], door: [end + 1200, -330], secret: [end + 60, -210], start: [70, 0], story: () => said.join(' '),
    scraps: [],
    update(dt) { cool -= dt; if (said.length >= 7 || cool > 0) return; for (const h of g.heroes) for (const u of [0, 1]) { const [x, y] = spot(u); if (said.length < 7 && cool <= 0 && Math.abs(h.x - x) < 44 && Math.abs(h.y - 20 - y) < 40) { const w = pool[said.length][u], i = said.length; said.push(w); rows++; cool = .22;
          solids.push(plat(x0 + i * ww - 2, -4, ww + 4 + (i === 6 ? 42 : 0), { h: 32, t0: g.t, draw(P, s) { const k = Math.min(1, (g.t - s.t0) * 5); P.c.scale(k, 1); P.shape(s.path ||= cut(0, 0, s.w, 32, i + 2, 3), i % 2 ? '#fff6d6' : '#ffe7ef', { lift: 6, wash: '#fffbe6' }); P.text(w, s.w / 2, 25, 24, { color: INK }); } }));
          g.sfx('note', i); g.burst(x, y, ['#7ff0d0', '#ffc93c', '#fff'], 10); if (said.length === 7) { g.say(`“${said.join(' ')}” You wrote that.`); g.confetti(); } return; } } },
    fell: () => g.say('Mind the gap. The next word is floating at the end of the line.'),
    rule: () => [`Words picked: ${rows} of 7`, rows > 6 ? 'story told' : rows ? 'keep going' : 'pick a word', rows ? 'yes' : 'wait'] };
}

/* ---------- 2. Six Rooms for a Bug: AgenticAI PenTesting, the flagship ---------- */
function rooms(g) {
  const RW = 370, solids = [ground(-200, RW * 6 + 700)], ents = [], stage = []; let room = 0;
  const conf = [[[250, 0, 1], [150, 0, 0]], [[250, -84, 1], [240, 0, 0]], [[120, 0, 0], [270, 0, 1]], [[250, -84, 0], [140, 0, 1], [270, 0, 0]], [[120, 0, 0], [240, 0, 0], [250, -84, 1]], [[110, 0, 0], [200, 0, 1], [290, 0, 0]]];
  R.STAGES.forEach((name, i) => { const x = 60 + i * RW, w = wall(x + RW - 20, 0, 520, { draw(P, s) { P.shape(s.path, '#6b1a2c', { lift: 6 }); P.shape(disc(17, s.h - 60, 7), '#ffb35c', { lift: 0 }); } }); solids.push(w); stage.push(w);
    if (conf[i].some(c => c[1])) solids.push(plat(x + 200, -84, 120));
    ents.push({ draw(P) { const on = i < room; P.shape(this.p ||= cut(x + 70, -268, 220, 44, i + 1, 4), on ? '#7be0a0' : '#ffe7c2', { lift: 6, wash: on ? '#fff' : undefined }); P.text(name, x + 180, -237, 28, { color: INK }); P.line(p => { p.moveTo(x + 100, -268); p.lineTo(x + 100, -900); p.moveTo(x + 260, -268); p.lineTo(x + 260, -900); }, '#6b1a2c', 2); } });
    conf[i].forEach(([bx, by, real], k) => ents.push({ x: x + bx, y: by, home: x + bx, d: k % 2 ? 1 : -1, cool: 0, wait: 0,
      update(dt) { if (this.gone) { this.gone += dt; return; } this.cool -= dt; this.wait -= dt; if (this.wait > 0) return; this.x += this.d * (real ? 62 : 48) * dt; if (Math.abs(this.x - this.home) > 42) this.d = -Math.sign(this.x - this.home);
        for (const h of g.heroes) if (Math.abs(h.x - this.x) < 32 && h.y > this.y - 34 && h.y - 38 < this.y) { if (h.vy > 40 && h.y < this.y - 2) { h.vy = -500; if (real) { this.gone = .01; room = i + 1; g.sfx('good'); g.shake(6); g.burst(this.x, this.y - 12, ['#ffb35c', '#7be0a0', '#fff'], 18); g.say(i < 5 ? `Confirmed. ${name[0].toUpperCase() + name.slice(1)} done, on to ${R.STAGES[i + 1]}.` : 'Report handed over. Six stages, real bugs fixed, noise set aside.'); } else { this.wait = 1.6; g.sfx('bad'); g.burst(this.x, this.y - 12, ['#c9b7c9'], 8); g.say('False alarm. That one was only noise. The lamp can tell them apart.'); } } else if (this.cool < 0 && h === g.active && h.ground) { this.cool = .8; h.vx = Math.sign(h.x - this.x || -1) * 330; h.vy = -180; h.stun = .16; g.sfx('bump'); } } },
      draw(P) { if (this.gone > .5) return; const c = P.c, t = g.t * 14, nap = this.wait > 0; c.save(); c.translate(this.x, this.y); if (this.gone) c.scale(1.3, .25); c.scale(this.d, nap ? -.8 : 1); if (nap) c.translate(0, 22);
        P.line(p => { for (let q = -1; q < 2; q++) { p.moveTo(q * 10, -8); p.lineTo(q * 12 + Math.sin(t + q * 2) * (nap ? 1 : 4), 0); } p.moveTo(15, -14); p.lineTo(24, -24); p.moveTo(17, -12); p.lineTo(28, -18); }, INK, 3);
        P.shape(p => { p.moveTo(-22, -5); p.bezierCurveTo(-22, -34, 16, -34, 18, -5); p.closePath(); }, '#3f8f7c', { lift: 4, edge: '#fff0d9', ew: 1.6, wash: real ? '#fff' : BUTTER, dash: !real ? [4, 4] : null }); P.line(p => { p.moveTo(-3, -26); p.lineTo(-3, -6); }, INK, 2); P.shape(disc(16, -10, 7), INK, { lift: 0 });
        c.restore(); if (P.plan && !this.gone) P.text(real ? 'confirmed' : 'noise', this.x, this.y - 42, 18, {}); } })); });
  ents.push(sign(110, 0, ['Scanners shout.', 'Stomp the real bugs.'], { w: 190 }));
  return { w: RW * 6 + 420, solids, ents, cps: [40, ...R.STAGES.map((_, i) => 60 + (i + 1) * RW + 40)], door: [RW * 6 + 290, 0], secret: [60 + RW * 3 + 60, -190], start: [40, 0],
    scraps: [],
    update(dt) { stage.forEach((w, i) => { if (i < room && w.y > -850) w.y -= dt * 700; }); },
    rule: () => [`Stage ${Math.min(6, room + 1)} of 6`, room < 6 ? R.STAGES[room] : 'report ready', room < 6 ? 'wait' : 'yes'] };
}

/* ---------- 7. The Long Table: hackathons, awards, other projects ---------- */
function table(g) {
  const items = [['1st runner-up', 'IBM x AWS hackathon'], ['2nd runner-up', 'Honeywell hackathon, SimPEAly'], ['Top 15 nationally', 'UIDAI National Data Hackathon'], ['plutus', 'webcmd hackathon'], ['Checkout demo', 'PayPal hackathon'], [`${REST.length} more projects`, 'Every page on the floor is one'], ['GPA 9.51', 'Manipal Institute of Technology'], ['MITB ACM', 'Executive Member']];
  const solids = [ground(-200, 2700)], ents = [], cols = ['#ff5470', '#ffb627', '#5ed3a8', '#7cc6fe', '#cdb4ff', '#ff8a5c', '#7be0a0', '#ffd76e']; let lit = 0;
  items.forEach(([a, b], i) => { const x = 230 + i * 232, y = [-70, -130, -190, -130, -70, -130, -190, -100][i]; if (y < -120) solids.push(plat(x - 150, y / 2 - 6, 80)); solids.push(plat(x - 44, y, 88, { color: '#fff6d6' }));
    ents.push({ update() { if (this.on) return; for (const h of g.heroes) if (near(h, x, y - 26, 44)) { this.on = g.t; lit++; g.sfx('note', i); g.sfx('good'); g.burst(x, y - 40, [cols[i], '#fff', BUTTER], 16); g.say(`${a}. ${b}.`); if (lit === 8) { g.fireworks(); g.say('Every lamp is lit. Happy new year from Hunch, Proof and Snikitha.'); } } },
      draw(P) { const c = P.c, on = !!this.on, k = on ? Math.min(1, (g.t - this.on) * 4) : 0; c.save(); c.translate(x, y); if (on && !P.plan) { const r = c.createRadialGradient(0, -28, 4, 0, -28, 100); r.addColorStop(0, '#ffe9a0bb'); r.addColorStop(1, '#ffe9a000'); c.fillStyle = r; c.fillRect(-100, -128, 200, 200); }
        P.shape(box(-13, -46, 26, 36, 9), on ? cols[i] : '#4b3c8f', { lift: 4, edge: on ? '#fff' : '#8f7fd6', ew: 2 }); P.shape(box(-9, -52, 18, 7, 2), '#ffd35c', { lift: 0 }); P.shape(box(-15, -11, 30, 11, 2), '#ffd35c', { lift: 2 });
        if (on || P.plan) { c.translate(0, -66); if (!P.plan) c.scale(1, k); c.font = '400 16px "Alegreya Sans"'; const wb = c.measureText(b).width; c.font = '400 25px "Londrina Solid"'; const w = Math.max(wb, c.measureText(a).width) + 34; P.shape(cut(-w / 2, -58, w, 56, i + 2, 3), '#fff9e8', { lift: 6, wash: '#fffbe6' }); P.text(a, 0, -33, 25, { color: INK }); P.text(b, 0, -13, 16, { color: INK, body: true }); } c.restore(); } }); });
  ents.push({ draw(P) { for (let x = 40; x < 2160; x += 212) { P.shape(p => p.ellipse(x, 26, 44, 9, 0, 0, 7), '#ffe9ec', { lift: 3 }); P.shape(p => p.ellipse(x, 24, 26, 5, 0, 0, 7), '#f4b7c4', { lift: 0 }); } } });
  return { w: 2330, solids, ents, cps: [40, 700, 1400, 2000], door: [2190, 0], secret: [1520, -330], start: [60, 0], scraps: REST.map((p, i) => [p.id, 130 + i * 74, i % 2 ? -34 : -18]), rule: () => [`Lamps lit: ${lit} of 8`, lit < 8 ? 'touch the lamps' : 'happy new year', lit < 8 ? 'wait' : 'yes'] };
}

export const LEVELS = [
  { id: 'doorstep', name: 'The Doorstep', theme: 'doorstep', build: doorstep, about: 'Who I am, and Leap Finance' },
  { id: 'hybrid', name: 'Ask Anything', theme: 'hybrid', build: hybrid, how: 'Read each question and route it. Stand Proof on “database” for an exact fact. Leap Hunch to “search” for meaning. Some need both.', hello: 'Read the question. What kind is it?' },
  { id: 'pentest', name: 'Six Rooms for a Bug', theme: 'rooms', build: rooms, how: 'Land on the real bug in each room to pass its stage. Proof’s lamp shows which is real and which is noise.', hello: 'Six stages. Land on the real bug.' },
  { id: 'uidai', name: 'Where to Look First', theme: 'uidai', build: uidai, how: 'Walk Proof past every area to score it. The scores become a skyline. Then climb as Hunch and flag the three riskiest, worst first.', hello: 'Proof scores. Hunch climbs.' },
  { id: 'cardiac', name: 'The Beating Outline', theme: 'scan', build: cardiac, how: 'Run and jump through every point to outline the three structures of a beating heart. The overlap score climbs as you trace.', hello: 'Trace all three. It beats while you work.' },
  { id: 'esp32', name: 'Small Pockets', theme: 'pockets', build: pockets, how: 'Touch one word at a time to write a tiny story, then climb the chip.', hello: 'Build the bridge out of words.' },
  { id: 'drift', name: 'The Patient Bell', theme: 'bell', build: bell, how: 'Ring the bell only when the drift is harmful twice in a row.', hello: 'The river is drifting. Wait for the harm that lasts.' },
  { id: 'table', name: 'The Long Table', theme: 'table', build: table, about: 'Hackathons, awards and other projects', how: 'Jump up to all eight lamps to light them. The pages on the floor are the other projects.', hello: 'Light the lamps. Pick up the pages.' },
].map(l => ({ ...l, p: project(l.id) }));

export const RIDDLES = [
  ['What do you check by falling through it?', 'A bridge nobody checked.'],
  ['I am asked one way and searched two. What am I?', 'A good question.'],
  ['Everyone shouts my name and only one of them saw me. What am I?', 'A bug.'],
  ['I hide in millions and stand tallest once scored. What am I?', 'The needle.'],
  ['I am never still, and still you draw me. What am I?', 'A beating heart.'],
  ['I hold a whole library and carry three words at a time. What am I?', 'A very small machine.'],
  ['Everything about me moves, and still you should wait. What am I?', 'Harmless drift.'],
  ['Eight of us hid from you and only a lamp gives us away. What am I?', 'The last second door.'],
];
