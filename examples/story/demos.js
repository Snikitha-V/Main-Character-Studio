// One small working thing per room. Each is a hand-made sketch of the real mechanism, run in the page.
const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids.flat(3).filter(x => x != null && x !== false)); return e; };
const S = (tag, props = {}, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); e.append(...kids); return e; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export { h };

// The Mouse's tale: the prizes in order, each line larger than the last.
export function caucus() {
  const t = [['Aug 2025', '1st runner-up, IBM x AWS hackathon'], ['Sep 2025', '2nd runner-up, Honeywell hackathon, with SimPEAly, an OPC UA simulator'], ['Apr 2026', 'Top 15 nationally, UIDAI National Data Hackathon']];
  return h('ol', { className: 'tail' }, t.map(([d, x], i) => { const li = h('li', {}, h('time', {}, d), ' ', x); li.style.setProperty('--i', i * 3); li.style.setProperty('--x', (Math.sin(i * .95) + 1).toFixed(2)); return li; }));
}

// Two keys: exact words, then meaning, then both.
const SHELF = [
  { t: 'Gradient descent walks downhill to a lower error', m: ['learn', 'train'] },
  { t: 'Neural networks learn from labelled examples', m: ['learn', 'train', 'net'] },
  { t: 'Photosynthesis turns light into sugar', m: ['plant'] },
  { t: 'Backpropagation sends the mistake back through each layer', m: ['learn', 'net'] },
  { t: 'Examples of common grammar errors', m: ['lang'] },
];
const ASK = { q: 'How does a machine learn from examples?', w: ['learn', 'examples', 'machine'], m: ['learn', 'train', 'net'] };
export function hall() {
  const keys = { word: true, mean: false };
  const list = h('ol', { className: 'shelf' });
  const say = h('p', { className: 'verdict', role: 'status' });
  const btn = (k, label) => h('button', { type: 'button', className: 'key', onclick() { keys[k] = !keys[k]; draw(); } }, label);
  const b1 = btn('word', 'Keyword search'), b2 = btn('mean', 'Vector search');
  function draw() {
    b1.setAttribute('aria-pressed', keys.word); b2.setAttribute('aria-pressed', keys.mean);
    const rows = SHELF.map(r => { const words = r.t.toLowerCase().split(/\W+/); const w = keys.word ? ASK.w.filter(x => words.includes(x)).length : 0; const m = keys.mean ? ASK.m.filter(x => r.m.includes(x)).length : 0; return { ...r, w, m, s: w + m }; }).sort((a, b) => b.s - a.s);
    list.replaceChildren(...rows.map(r => h('li', { className: r.s ? 'on' : '' }, h('span', {}, r.t), h('small', {}, !r.s ? 'not found' : [r.w && 'keyword', r.m && 'meaning'].filter(Boolean).join(' and ')))));
    say.textContent = keys.word && keys.mean ? 'Both together. The best page moves to the top, and pages that share no words with the question are still found.' : keys.word ? 'Keyword search finds only pages that share a word with the question. One of them is about grammar.' : keys.mean ? 'Vector search finds only pages with a similar meaning.' : 'Both searches are off, so nothing is found.';
  }
  draw();
  return h('div', { className: 'demo' }, h('p', { className: 'ask' }, ASK.q), h('div', { className: 'keys' }, b1, b2), say, list, note('A small example with five pages. The project uses Lucene BM25 for keywords and Qdrant for vectors.'));
}

// The bottle: real numbers either side, a sketch of rounding in between.
export function bottle() {
  const N = 72, W = Array.from({ length: N }, (_, i) => Math.sin(i * .21) * .55 + Math.sin(i * .53 + 1) * .3 + Math.sin(i * 1.7) * .1);
  const svg = S('svg', { viewBox: '0 0 360 150', class: 'weights', role: 'img', 'aria-label': 'Seventy-two example weights, drawn as dots' });
  const dots = W.map((w, i) => svg.appendChild(S('circle', { cx: 6 + i * 4.9, r: 2.7, cy: 0 })));
  const out = h('p', { className: 'verdict', role: 'status' });
  const range = h('input', { type: 'range', min: 2, max: 9, step: 1, value: 9, id: 'sip' });
  const draw = () => {
    const b = +range.value, L = 2 ** b;
    dots.forEach((d, i) => { const q = b === 9 ? W[i] : Math.round((W[i] + 1) / 2 * (L - 1)) / (L - 1) * 2 - 1; d.setAttribute('cy', 75 - q * 66); });
    range.setAttribute('aria-valuetext', b === 9 ? 'full size' : b + ' bits');
    out.textContent = b === 9 ? 'Not quantised. The trained model has a validation perplexity of 8.91.' : b === 4 ? '4 bits. Every weight now sits on one of 16 steps. The real model has a perplexity of 12.38 at this size.' : `${b} bits. Every weight sits on one of ${L} steps.`;
  };
  range.oninput = draw; draw();
  return h('div', { className: 'demo' }, svg, h('label', { htmlFor: 'sip' }, 'Bits per weight'), range, h('div', { className: 'ends' }, h('span', {}, '2 bits'), h('button', { type: 'button', onclick() { range.value = 4; draw(); } }, 'Jump to 4 bits'), h('span', {}, 'full')), out, note('A small example with 72 made-up weights and simple rounding. The project uses GPTQ.'));
}

// The tea table: the cup moves from the scan to the structure you pick.
export function tea() {
  const seats = ['MRI scan', 'RV', 'Myocardium', 'LV'];
  const svg = S('svg', { viewBox: '0 0 360 190', class: 'table', 'aria-hidden': 'true' });
  svg.append(S('ellipse', { cx: 180, cy: 95, rx: 118, ry: 58, class: 'cloth' }));
  const at = [[180, 26], [310, 95], [180, 164], [50, 95]];
  seats.forEach((s, i) => { const t = S('text', { x: at[i][0], y: at[i][1] + 5 }); t.textContent = s; svg.append(S('ellipse', { cx: at[i][0], cy: at[i][1], rx: i === 2 ? 60 : 49, ry: 19, class: 'seat' }), t); });
  const cup = S('g', { class: 'cup' }, S('path', { d: 'M-15-10h30c0 14-6 20-15 20s-15-6-15-20z' }), S('path', { d: 'M15-6c9-2 9 9-2 9', class: 'ear' }));
  svg.append(cup);
  const spot = [[180, 62], [243, 95], [180, 124], [117, 95]];
  const part = [, ['Right ventricle', 'Right ventricle (RV): the chamber that pumps blood to the lungs.'], ['Myocardium', 'Myocardium: the muscle wall that makes the heart beat.'], ['Left ventricle', 'Left ventricle (LV): the chamber that pumps blood to the rest of the body.']];
  const out = h('p', { className: 'verdict', role: 'status' }, 'The model starts from an MRI scan of the heart and outlines each structure.');
  const put = i => { cup.style.transform = `translate(${spot[i][0]}px,${spot[i][1]}px)`; }; put(0);
  const keys = [1, 2, 3].map(i => h('button', { type: 'button', onclick() { put(i); out.textContent = part[i][1]; keys.forEach(k => k.setAttribute('aria-pressed', k === this)); } }, part[i][0]));
  keys.forEach(k => k.setAttribute('aria-pressed', 'false'));
  return h('div', { className: 'demo' }, svg, h('div', { className: 'keys three' }, keys), out);
}

// The Caterpillar: the rule in src/policy/retraining_policy.py.
export function cater() {
  const P = [['psi', 'Largest shift in any feature (PSI)', 0, .6, .01, .12, v => v > .25, 'above 0.25'], ['sev', 'Features severely shifted', 0, 12, 1, 3, v => v >= 5, '5 or more'], ['drop', 'Performance lost', 0, .05, .001, .004, v => v >= .01, '0.01 or more'], ['win', 'Windows in a row', 1, 5, 1, 1, v => v >= 2, '2 or more']];
  const v = {}; const rows = {}; const out = h('p', { className: 'verdict', role: 'status' });
  const draw = () => { let ok = 0; for (const p of P) { const t = p[6](v[p[0]]); ok += t; rows[p[0]].className = t ? 'dial yes' : 'dial'; rows[p[0]].querySelector('output').textContent = +(+v[p[0]]).toFixed(3); }
    out.textContent = ok === 4 ? 'All 4 conditions met. The drift matters, so retrain.' : v.psi > .25 && v.drop < .01 ? 'The data drifted, but performance held. Do not retrain.' : ok >= 2 ? `${ok} of 4 conditions met. Do not retrain yet.` : 'No meaningful drift. Do not retrain.'; };
  const els = P.map(p => { v[p[0]] = p[5]; const id = 'd-' + p[0]; return rows[p[0]] = h('div', { className: 'dial' }, h('label', { htmlFor: id }, p[1]), h('output', {}, ''), h('input', { id, type: 'range', min: p[2], max: p[3], step: p[4], value: p[5], oninput() { v[p[0]] = +this.value; draw(); } }), h('small', {}, p[7])); });
  draw(); return h('div', { className: 'demo' }, out, els);
}

// Six hoops.
export const STAGES = [['Analysis', 'What many scanners report is gathered into one picture.'], ['Classification', 'Each finding is judged: how serious is it?'], ['Validation', 'It is tested to see whether it is real, and false alarms are set aside.'], ['Correlation', 'Each finding is checked against known patterns, to add context.'], ['Remediation', 'An agent writes the fix.'], ['Reporting', 'A report is handed over, and follow-up questions get answers.']];
export function croquet() {
  const st = STAGES;
  const svg = S('svg', { viewBox: '0 0 372 92', class: 'hoops', 'aria-hidden': 'true' });
  svg.append(S('path', { d: 'M0 78h372', class: 'lawn' })); const hoops = st.map((_, i) => svg.appendChild(S('path', { d: `M${26 + i * 60} 78V42a13 17 0 0 1 26 0v36`, class: 'hoop' })));
  const ball = S('g', { class: 'hog' }, ...Array.from({ length: 11 }, (_, i) => S('path', { d: 'M0-8V-15', transform: `rotate(${i * 32.7})` })), S('circle', { r: 10 })); svg.append(ball);
  let i = -1; const title = h('h3', {}, 'One finding, ready to go'), text = h('p', {}, 'Each hit moves it to the next stage of the pipeline.');
  const go = () => { i = i >= 5 ? -1 : i + 1; ball.style.transform = `translate(${i < 0 ? 12 : 39 + i * 60}px,68px) rotate(${(i + 1) * 360}deg)`; hoops.forEach((e, k) => e.classList.toggle('done', k <= i)); if (i < 0) { title.textContent = 'One finding, ready to go'; text.textContent = 'Each hit moves it to the next stage of the pipeline.'; btn.textContent = 'Hit the hedgehog'; } else { [title.textContent, text.textContent] = st[i]; btn.textContent = i === 5 ? 'Play again' : 'Hit it again'; } };
  const btn = h('button', { type: 'button', onclick: go }, 'Hit the hedgehog'); ball.style.transform = 'translate(12px,68px)';
  return h('div', { className: 'demo' }, svg, h('div', { role: 'status' }, title, text), btn);
}

// The court: the project's own weights, each sign at its most (out of ten).
const SIGNS = [['Enrolment velocity', 3], ['Update velocity', 2.5], ['Demographic anomaly', 2], ['Geographic outlier', 1.5], ['Temporal spike', 1]];
export function court() {
  const on = new Set([0]);
  const v = h('strong', { className: 'stamp' }), ev = h('ul', { className: 'evidence' });
  const keys = SIGNS.map(([l], i) => h('button', { type: 'button', onclick() { on.has(i) ? on.delete(i) : on.add(i); draw(); } }, l));
  const draw = () => { const hit = SIGNS.filter((_, i) => on.has(i)), s = hit.reduce((a, x) => a + x[1], 0); keys.forEach((k, i) => k.setAttribute('aria-pressed', on.has(i))); v.textContent = v.dataset.v = s >= 6 ? 'High' : s >= 4 ? 'Medium' : 'Low'; ev.replaceChildren(...(hit.length ? hit.map(([l, n]) => h('li', {}, l, h('b', {}, '+' + n))) : [h('li', {}, 'No warning signs.')])); v.classList.remove('hit'); void v.offsetWidth; v.classList.add('hit'); };
  draw();
  return h('div', { className: 'demo' }, h('div', { className: 'keys wrap' }, keys), h('div', { role: 'status', className: 'bench' }, v, ev), note('Each sign counts here at its most, with the project\u2019s own weights. High is 6 and above, medium 4 and above.'));
}

// The garden: it kept growing while the visitor was in other rooms.
const born = performance.now();
export function garden(onStop) {
  const svg = S('svg', { viewBox: '0 0 360 170', class: 'bed', 'aria-hidden': 'true' }); svg.append(S('path', { d: 'M0 150h360v20H0z', class: 'soil' }));
  const p = Array.from({ length: 24 }, (_, i) => { const x = 10 + i * 14.8, H = 52 + 62 * Math.abs(Math.sin(i * 2.3)); const g = S('g', { transform: `translate(${x} 152)` }); const st = S('g', { class: 'stem' }, S('path', { d: `M0 0C${4 * Math.sin(i)} ${-H / 2} ${-4 * Math.sin(i)} ${-H / 2} 0 ${-H}`, class: 'stalk' }), S('path', { d: `M0 ${-H * .4}q9-9 14-2-6 7-14 2M0 ${-H * .58}q-9-9-14-2 6 7 14 2`, class: 'leaf' }), S('g', { transform: `translate(0 ${-H})`, class: 'bloom b' + i % 3 }, S('circle', { r: 8.5 }), S('path', { d: 'M-4 1a4 4 0 1 1 4 4 6 6 0 0 0 5-6' }))); g.append(st); svg.append(g); return st; });
  const out = h('p', { className: 'verdict' });
  const tick = () => { const s = (performance.now() - born) / 1000; const grown = Math.min(24, 3 + s / 7); p.forEach((e, i) => { const k = Math.max(.2, Math.min(1, grown - (i * 7) % 24)); e.style.transform = `scale(${k})`; }); const m = Math.floor(s / 60), r = Math.floor(s % 60); out.textContent = `These flowers have been growing for ${m ? m + ' min ' : ''}${r} s, since you opened the page.`; };
  tick(); const t = setInterval(tick, 1000); onStop(() => clearInterval(t));
  const w = [['250K+ courses', 'from 4,000+ universities across 59 countries, with 1,800+ partners, on the migrated course platform.'], ['3\u20135 days', 'to refresh university data, down from 2\u20133 weeks.'], ['~200 websites', 'scraped, cleaned and normalised by the agent-driven pipeline.'], ['140+ fixes', 'to recurring production errors across 10+ releases, in about five weeks.']];
  return h('div', { className: 'demo' }, svg, out, h('dl', { className: 'chores' }, w.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])));
}
function note(t) { return h('p', { className: 'note' }, t); }
