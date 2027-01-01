import { makePress } from './gl.js';
import * as demo from './demos.js';
import { PACK, SUITS } from './pack.js';
const { h } = demo, $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-aspect-ratio: 1/1)');
const GH = 'https://github.com/Snikitha-V/';
const B = t => h('b', {}, t);
const list = (cls, ...items) => h('ul', { className: cls }, items.map(x => h('li', {}, x)));

// d is the view of a room as you arrive (centre x, centre y, width; p on a phone); r is where it settles beside the notes.
// kick is read first, then the name, the hook and the cards; story is what you scroll into.
const ROOMS = [
  { id: 'hole', n: 'Start', d: [.499, .51, 1.02], p: [.499, .51, .62], r: [.499, .51, .97] },
  { id: 'garden', n: 'Leap Finance', d: [.5, .6, 1], p: [.55, .78, .66], r: [.40, .57, .78],
    kick: 'Software Engineering Intern, Jul 2026 \u2013 present', t: 'Leap Finance',
    hook: 'From university websites to search results: the data, the platform and the backend.',
    cards: [['250K+', 'courses on the platform I migrated', 'heart'], ['3\u20135', 'days to refresh university data, was 2\u20133 weeks', 'club'], ['140+', 'production fixes in about five weeks', 'spade']],
    idea: () => ['Leap Finance is a study-abroad startup; the company reports 2M+ students served. I work on the course platform, the university data behind it and the app backend.'],
    howT: 'What I did',
    howB: () => list('did',
      ['Migrated a course platform covering ', B('250K+ courses'), ' and 4,000+ universities across 59 countries (1,800+ partners) to a denormalised PostgreSQL schema, spanning Kotlin/Spring Boot, React and a Python-to-Elasticsearch sync of ~200K course documents.'],
      ['Cut university data refresh time from ', B('2\u20133 weeks to 3\u20135 days'), ' with an agent-driven pipeline that scrapes, cleans and normalises data from ~200 university websites, with weekly rolling refreshes.'],
      ['Built a structured course curriculum editor, country-specific eligibility rules (China, Japan) and a course export API end to end, from API and UI to search sync.'],
      ['Improved CSV bulk upload for university and course data, and made data-completeness scans faster and more reliable.'],
      ['Reduced recurring production error noise in the Kotlin/Spring Boot app backend by fixing root causes and reclassifying expected failures: ', B('140+ fixes across 10+ releases'), ' in about five weeks.'],
      ['Improved the RAG assistant that answers students\u2019 study-abroad questions by keeping internal counsellor-intake questions out of student-facing answers.']),
    deep: () => proof('The size of it',
      [['59', 'countries', 'covered by the course platform'], ['4,000+', 'universities', 'with 1,800+ partners'], ['~200', 'university websites', 'read, cleaned and refreshed weekly']]),
    q: '"\u2026among the bright flower-beds and the cool fountains."', c: 'ch. VII' },
  { id: 'hall', n: 'Hybrid RAG', d: [.5, .6, 1], p: [.58, .76, .56], r: [.43, .6, .8],
    kick: 'Built under the mentorship of ZenOptics\u2019 VP of Software Engineering, Dec 2025 \u2013 Jan 2026', t: 'Java-Based Hybrid RAG',
    hook: 'Ask anything, and it works out the best way to find the answer.',
    cards: [['Intent', 'reads each question and picks the route', 'diamond'], ['Both', 'keyword and meaning, searched together', 'heart'], ['Twice', 'the best evidence is ranked twice over', 'spade']],
    idea: () => ['Some questions need exact facts, some need meaning, some need both. It ', B('reads the intent'), ' of each question and routes it to the database, to search, or both. It searches by keyword and by meaning together, ', B('ranks the best evidence twice over'), ' and answers with its sources.'],
    howT: 'How it works',
    howB: () => rows(['Read the intent', 'Facts, meaning, or a mix of the two: each question gets its own route.'],
      ['Ask the database', 'Questions with exact answers go straight to PostgreSQL.'],
      ['Search twice', 'Lucene finds the keywords while Qdrant finds the meaning.'],
      ['Rank twice', 'A diversity pass drops repeats, then a cross-encoder scores what is left.'],
      ['Answer with sources', 'Mistral 7B writes the reply and shows where it came from.']),
    deep: () => proof('From many passages to a few',
      [['150', 'passages gathered', '100 by meaning, 50 by keyword'], ['20', 'kept for variety', 'so the evidence does not repeat itself'], ['4', 'handed to the model', 'the best evidence, ranked twice']],
      ['It runs as ', B('a distributed system of Docker microservices'), ', with the intent classifier, the searches, the re-ranking and the language model each doing one job.']),
    try_: ['hall', 'Keyword and vector search', 'Turn each kind of search on or off and see which pages it finds.'],
    stack: 'Java 17, Spring Boot, PostgreSQL, Qdrant, Lucene BM25, ONNX, Docker', repo: 'Java-Based-Hybrid-RAG-Architecture',
    q: '"There were doors all round the hall, but they were all locked."', c: 'ch. I' },
  { id: 'croquet', n: 'AgenticAI PenTesting', d: [.5, .53, 1], p: [.6, .8, .66], r: [.53, .48, .8], flag: true,
    kick: 'Nokia industry-guided, Jul 2026', t: 'AgenticAI PenTesting',
    hook: 'A team of AI agents that hunts vulnerabilities, checks they are real and shows how to fix them.',
    cards: [['2,190', 'documented findings processed', 'heart'], ['6', 'stages in the agent pipeline', 'spade']],
    steps: ['Analysis', 'Classification', 'Validation', 'Correlation', 'Remediation', 'Reporting'],
    idea: () => ['Security scanners bury teams in noisy, disconnected findings. Here ', B('agents take over the whole journey'), ': they gather what many scanners report into one picture, judge how serious each finding is, test whether it is real, set false alarms aside, write the fix, answer follow-up questions and hand over a report.'],
    howT: 'How it works',
    howB: () => rows(...demo.STAGES),
    deep: () => proof('A full product, tested',
      [['5', 'scanners, one picture', 'Semgrep, Trivy, Grype, Bandit and OWASP ZAP'], ['3', 'roles', 'admin, analyst and viewer'], ['2', 'practice targets', 'DVWA and Juice Shop']],
      [B('2,190 documented findings'), ' processed. People work from a ', B('dashboard with roles, an audit log and PDF reports'), '.']),
    try_: ['croquet', 'The six stages', 'Send one finding through the pipeline, a stage at a time.'],
    stack: 'LangGraph, FastAPI, React, PostgreSQL, Redis, Celery, Docker; Semgrep, Trivy, Grype, Bandit, OWASP ZAP, NVD, CVSS', repo: 'AgenticAI_PenTesting',
    q: '"The balls were live hedgehogs, the mallets live flamingoes."', c: 'ch. VIII' },
  { id: 'court', n: 'Aadhaar Risk Analytics', d: [.5, .54, 1], p: [.58, .76, .62], r: [.41, .53, .78],
    kick: 'UIDAI National Data Hackathon, Apr 2026', t: 'Aadhaar Risk Analytics',
    hook: 'Finding the suspicious needle in millions of identity records.',
    cards: [['5M+', 'Aadhaar records', 'diamond'], ['5', 'signs in one risk score', 'heart'], ['Top 15', 'teams nationally', 'spade']],
    idea: () => ['Turn raw national enrolment data into a ', B('risk picture'), ': score every area out of ten, flag the unusual patterns and show decision makers where to look first. The score is ', B('rule-based on purpose'), '. It splits back into its five signs, so anyone can see why an area was flagged.'],
    howT: 'How it works',
    howB: () => rows(['Enrolment velocity, 30%', 'Sign-ups measured against the national median.'],
      ['Update velocity, 25%', 'How often people’s details are being changed.'],
      ['Demographic anomaly, 20%', 'Statistical outliers in the age and update mix.'],
      ['Geographic outlier, 15%', 'An area that is unlike the rest of its own district.'],
      ['Temporal spike, 10%', 'A sudden burst of activity in a short time.']),
    deep: () => proof('Three streams of records',
      [['1.0M', 'enrolment records', 'sign-ups by age group'], ['2.1M', 'demographic updates', 'changes of name and address'], ['1.9M', 'biometric updates', 'fingerprint and iris re-captures']],
      [B('Top 15 teams nationally'), ' at the UIDAI National Data Hackathon, presented to the national jury (Apr 2026). The data is totalled by PIN code, so no individual Aadhaar numbers are involved.']),
    try_: ['court', 'How risk scoring works', 'Switch warning signs on and off, and watch the risk level change.'],
    stack: 'Python, pandas, NumPy, SciPy, scikit-learn, Plotly, Streamlit', repo: 'security-analytics-on-adhaar-enrollment-data',
    q: '"Sentence first\u2014verdict afterwards."', c: 'ch. XII' },
  { id: 'tea', n: 'Cardiac Segmentation', d: [.5, .55, 1], p: [.64, .78, .62], r: [.45, .55, .8],
    kick: 'Research project', t: 'Cardiac MRI Segmentation',
    hook: 'Teaching AI to read a beating heart.',
    cards: [['0.912', 'best mean Dice on 50 unseen test patients', 'heart'], ['14', 'architectures head to head', 'club'], ['5-fold', 'cross-validation for the leaders', 'diamond']],
    idea: () => ['A research project: outline the right ventricle, the heart muscle and the left ventricle in cardiac MRI. The hard parts are the thin, low-contrast structures, so ', B('I designed my own attention mechanism'), ' for them: ', B('CSFGA, Cross-Structure Frequency-Guided Attention'), '. It sharpens faint edges using frequency information and lets each structure\u2019s prediction inform its neighbours.'],
    howT: 'How it works',
    howB: () => rows(['Compare fairly', 'Attention U-Net, nnU-Net, 3D ResUNet and EfficientNet encoders, side by side.'],
      ['Sharpen the edges', 'CSFGA uses frequency information to bring out faint borders.'],
      ['Share between structures', 'Gates let each structure’s prediction inform its neighbours.'],
      ['Push the idea further', 'Residual and wavelet versions, and ensembles of the best.'],
      ['Train less', 'Frozen pretrained encoders with trainable CSFGA decoders.']),
    deep: () => proof('The results',
      [['150', 'patients', 'the ACDC dataset, 50 of them unseen until the test'], ['0.910', 'mean Dice, ± 0.006', 'Attention U-Net across 5 folds'], ['¼', 'of the model trained', 'about a quarter of its 68.9M parameters']],
      ['Top models meet the target accuracy ', B('for every structure'), ', and a frozen-encoder CSFGA model does it while training only that quarter.']),
    try_: ['tea', 'The three structures', 'Pick a part of the heart to see what the models look for.'],
    stack: 'PyTorch, EfficientNet, OpenCV, nibabel, albumentations', repo: 'CardiacSegmenation',
    q: '"Let\u2019s all move one place on."', c: 'ch. VII' },
  { id: 'bottle', n: 'Tiny Language Model', d: [.5, .55, 1], p: [.57, .76, .6], r: [.41, .55, .78],
    kick: 'Trained by me on TinyStories', t: 'Tiny Language Model',
    hook: 'A 28.9-million-parameter language model, built to fit a chip the size of a thumbnail.',
    cards: [['28.9M', 'parameters', 'club'], ['14.9MB', 'the whole model at 4-bit', 'heart'], ['512KB', 'of fast memory on the target chip', 'spade']],
    idea: () => ['Language models are supposed to need GPUs and gigabytes. This one targets an ', B('ESP32-S3 microcontroller: 512KB of fast memory'), '. It fits because most of the model lives in a flash lookup table, fetched only a few rows at a time (', B('Per-Layer Embeddings'), '), and the whole model compresses to 14.9MB at 4-bit.'],
    howT: 'How it works',
    howB: () => rows(['Train it', 'I trained the model myself on TinyStories, on an M1 Pro.'],
      ['Move the bulk to flash', 'The big lookup table stays in slow storage, read a few rows at a time.'],
      ['Shrink it', 'I added GPTQ, which rounds the model\u2019s dense core to 4 bits with more care.'],
      ['Check it', 'I verified that the C inference runtime matches PyTorch.'],
      ['Package it', 'Docker runs the same inference code as the board.']),
    deep: () => proof('What it costs to shrink',
      [['25M', 'weights in flash', 'of the 28.9M in the whole model'], ['8.91', 'perplexity, full size', 'on the validation stories'], ['12.38', 'perplexity at 4-bit', 'the price of fitting in 14.9MB']],
      ['Lower perplexity means better guesses at the next word. The small version gives up some of that to ', B('fit the chip’s storage'), '.']),
    try_: ['bottle', 'What quantisation does', 'Fewer bits make each weight smaller to store, but less exact.'],
    stack: 'PyTorch, C, GPTQ, Docker', repo: 'ple-esp32-28.9M',
    credit: () => h('p', {}, 'Forked from ', h('a', { href: 'https://github.com/slvDev/esp32-ai', rel: 'noopener' }, 'slvDev/esp32-ai'), '.'),
    q: '"I must be shutting up like a telescope."', c: 'ch. I' },
  { id: 'cater', n: 'Research: Data Drift', d: [.5, .5, 1], p: [.6, .72, .62], r: [.48, .44, .8],
    kick: 'Research, presented as a research poster', t: 'Data Drift Attribution',
    hook: 'Know why a model is going stale, and retrain only when it matters.',
    cards: [['PSI', 'spots the shift', 'diamond'], ['SHAP', 'explains which signals caused it', 'club'], ['When?', 'decides whether retraining is worth it', 'heart']],
    idea: () => ['Fraud patterns shift over time, and a model trained on last year quietly goes stale. Retraining at every wobble is wasteful. This system ', B('spots the shift'), ', ', B('explains which signals caused it'), ' and ', B('decides whether retraining is worth it'), '.'],
    howT: 'How it works',
    howB: () => rows(['Watch in windows', 'Each new stretch of time is compared with one fixed baseline.'],
      ['Spot the shift', 'PSI and a KS test measure how far every feature has moved.'],
      ['Find the cause', 'The shift is multiplied by SHAP importance, so what matters rises.'],
      ['Sum it up', 'Each window is boiled down to a handful of signals.'],
      ['Decide', 'A plain set of rules says retrain, or leave it alone.']),
    deep: () => proof('One rule, tested widely',
      [['3', 'fraud datasets', 'the same rules, unchanged, on all three'], ['4', 'tests to pass', 'before a retrain is allowed'], ['2', 'windows in a row', 'one bad day is not enough']],
      [B('Presented as a research poster.'), ' It was also stress-tested: a strong shift that did no harm to accuracy was left alone, as it should be.']),
    try_: ['cater', 'When to retrain', 'Move the four dials. The model retrains only when all four pass.'],
    repo: 'Data-Drift-Attribution-MLOps',
    q: '"I think I must have been changed several times since then."', c: 'ch. V' },
  { id: 'caucus', n: 'Hackathons and awards', d: [.5, .51, 1], p: [.6, .74, .6], r: [.45, .5, .8],
    kick: 'IBM x AWS, Honeywell, UIDAI, webcmd and PayPal', t: 'Hackathons and awards',
    hook: 'Three placements in nine months, and two more hackathon builds.',
    cards: [['1st\nrunner-up', 'IBM x AWS hackathon, Aug 2025', 'spade'], ['2nd\nrunner-up', 'Honeywell hackathon, Sep 2025', 'heart'], ['Top 15', 'nationally, UIDAI hackathon, Apr 2026', 'diamond']],
    howT: 'Every hackathon',
    howB: () => h('ul', { className: 'medals' }, [
      ['m1', '1st runner-up, IBM x AWS', 'Aug 2025. The first of three placements in nine months.'],
      ['m3', '2nd runner-up, Honeywell', 'Sep 2025. SimPEAly, an OPC UA simulator: it reads a plant description file and turns it into variables that control software can read, write and follow.'],
      ['m2', 'Top 15 nationally, UIDAI', 'Apr 2026. Aadhaar Risk Analytics, presented to the national jury. Its whole story is in chapter IV.'],
      ['m0', 'webcmd hackathon', 'plutus, a bill-paying agent that knows when not to pay. It refuses bills that are already paid, unknown or unusual, and a person approves the rest.'],
      ['m0', 'PayPal hackathon', 'A checkout demo in PayPal\u2019s sandbox, with a declined payment to try as well.']].map(([c, t, x]) => h('li', { className: c }, B(t), x))),
    q: '"Everybody has won, and all must have prizes."', c: 'ch. III' },
  { id: 'pack', n: 'Other projects', d: [.5, .6, 1], p: [.5, .74, .6], r: [.5, .55, .97], t: 'Other projects' },
];
const LAST = ROOMS.length - 1;

// every project is told in the same five parts: the idea, how it works, the proof, something to try, and the small print
function rows(...l) { return h('ol', { className: 'layers' }, l.map(([n, t]) => h('li', {}, B(n + '. '), t))); }
function proof(title, figures, line) {
  return note('deep wide streams', h('h2', {}, title), h('ul', {}, figures.map(([n, what, more]) => h('li', {}, B(n), h('span', {}, what), h('small', {}, more)))), line && h('p', {}, line));
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const HOLES = { hole: [.4475, .4582, .1038], hall: [.5813, .48, .0962], bottle: [.535, .4363, .2112], tea: [.61, .4263, .1813], cater: [.3925, .25, .195], croquet: [.5437, .3312, .1288], court: [.5437, .3088, .1426], garden: [.5288, .4, .1812], pack: [.4188, .385, .1612] };
// squares that circumscribe each opening, centred on it
for (const [k, b] of Object.entries({ hall: [.6775, .62], bottle: [.7462, .6837], tea: [.7913, .6075], cater: [.5875, .4412], croquet: [.6725, .4875], court: [.6863, .4512], garden: [.71, .6175], pack: [.58, .6138], hole: [.5513, .5613] })) { const [x, y] = HOLES[k], w = b[0] - x, t = b[1] - y, s = Math.max(w, t) * 1.03; HOLES[k] = [x + w / 2 - s / 2, y + t / 2 - s / 2, s]; }
// the prizes room has no doorway of its own: its painted sun opens instead
HOLES.caucus = [.385, .186, .133];

const canvas = $('#press'), page = $('#page'), runner = $('#runner'), bubble = $('#bubble');
let press = (() => { try { return makePress(canvas); } catch (e) { return null; } })();
if (!press) document.body.classList.add('flat');
let at = 0, busy = false, stopDemo = null, drift = 0, look = [0, 0], aim = [0, 0], view = null, falling = 0;

// ---------- the camera ----------
// the same view with no page over it: held inside the picture, whatever the shape of the screen
const rest = i => i ? hold(i) : narrow.matches ? ROOMS[0].p : ROOMS[0].d;
const beside = i => narrow.matches ? hold(i) : hold(i, ROOMS[i].r);
const hold = (i, v = narrow.matches ? ROOMS[i].p : ROOMS[i].d) => { const [x, y, w] = v, a = innerHeight / innerWidth, W = Math.min(w, 1, 1 / a), H = W * a, in_ = (v, s) => Math.max(s / 2, Math.min(1 - s / 2, v)); return [in_(x, W), in_(y, H), W]; };
const glideTo = (a, b, k) => { const e = k * k * (3 - 2 * k); return a.map((v, i) => v + (b[i] - v) * e); };
const inner = (i, v) => { const e = HOLES[ROOMS[i].id]; return [e[0] + v[0] * e[2], e[1] + v[1] * e[2], v[2] * e[2]]; };
const between = (a, b, u) => { const s = a[2] ** (1 - u) * b[2] ** u, d = a[2] - b[2], k = Math.abs(d) < 1e-6 ? 1 - u : (s - b[2]) / d; return [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k, s]; };
// forward is inwards: the opening in each room shows the next one
// (the last room's painted card looks back down the rabbit hole)
const chainFrom = i => i === LAST ? ['pack', 'hole'] : [...ROOMS.slice(i, i + 4).map(r => r.id), 'hole'].slice(0, 4);
const smooth = t => t * t * (3 - 2 * t);
let want = null;
const shifted = c => [c[0] + look[0] * c[2] * .012, c[1] + look[1] * c[2] * .012, c[2]];
function paint(o) { view = o; if (!press) return; if (!want) want = requestAnimationFrame(() => { want = null; press.draw({ ...view, holes: HOLES, cam: shifted(view.cam) }); }); }
canvas.addEventListener('webglcontextlost', () => { press = null; falling = 0; document.body.classList.add('flat'); document.body.style.backgroundImage = `url(art/${ROOMS[at].id}.webp)`; });
const run = (ms, f) => new Promise(done => { const t0 = performance.now(); const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); f(k); k < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
const wait = ms => new Promise(r => setTimeout(r, ms));
// no words wait on a picture for more than 2.5s, once per picture; a late one is painted in when it lands
const due = {};
const loaded = ids => Promise.all(press ? ids.map(id => due[id] ??= Promise.race([press.load(id).then(() => { if (view) paint(view); }, () => {}), wait(2500)])) : []);
const nearby = i => ROOMS.slice(Math.max(0, i - 1), i + 4).map(r => r.id);

// how things look part of the way through the doorway of a room: 0 is this room, 1 is the next
const step = (lo, depth, A = hold(lo)) => ({ chain: chainFrom(lo), cam: between(A, inner(lo, hold(lo + 1)), depth), depth,
  open: Math.min(1, Math.max(0, ROOMS[lo].id === 'caucus' ? (depth - .1) / .85 : (depth - .3) / .68)) });
// past the last line of a page, scrolling walks the camera through the next door at the reader's own pace.
// It never changes the chapter; the button does that.
function scene() {
  if (at === 0 || busy) return;
  const door = page.querySelector('.door'), notes = page.querySelector('.notes'), H = page.clientHeight;
  const f = door && !calm.matches ? Math.max(0, Math.min(1, (page.scrollTop + H - door.offsetTop) / door.offsetHeight)) : 0;
  // the camera steps aside while the title leaves, then holds still for as long as the notes are read
  const k = calm.matches ? 0 : Math.max(0, Math.min(1, (page.scrollTop - H * .12) / (notes.offsetTop - H * .55)));
  f ? paint(step(at, smooth(Math.max(0, Math.min(1, (f - .3) / .62))), glideTo(beside(at), hold(at), Math.min(1, f / .3)))) : paint({ chain: chainFrom(at), cam: glideTo(hold(at), beside(at), k) });
  document.body.classList.toggle('atdoor', !!door && page.scrollTop + H - door.offsetTop > H * .6);
}
// where the doorway is on screen right now
const doorway = (i, cam) => { const e = HOLES[ROOMS[i].id], k = innerWidth / cam[2]; return [(e[0] + e[2] / 2 - cam[0]) * k + innerWidth / 2, (e[1] + e[2] / 2 - cam[1]) * k + innerHeight / 2, e[2] * k]; };

// ---------- the pages ----------
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, props, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in props) e.setAttribute(k, props[k]); e.append(...kids); return e; };
const pip = s => svg('svg', { viewBox: '0 0 32 32', 'aria-hidden': 'true', class: 'pip' }, svg('path', { d: SUITS[s][1] }));
// a ragged edge of paper; every note is torn a little differently
let sheet = 0;
const torn = cls => { const o = ++sheet * 1.7; let d = 'M0 24'; for (let k = 0; k <= 80; k++) d += `L${k * 15} ${(9 + Math.sin(k * 2.7 + o) * 4 + Math.sin(k * 7.3 + o * 2) * 3).toFixed(1)}`; return svg('svg', { class: 'torn ' + cls, viewBox: '0 0 1200 24', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, svg('path', { d: d + 'L1200 24Z' })); };
const note = (cls, ...kids) => h('section', { className: 'leaf ' + cls }, torn('top'), ...kids, torn('foot'));
const bottleIcon = () => svg('svg', { viewBox: '0 0 48 60', class: 'bottle-icon', 'aria-hidden': 'true' }, svg('path', { class: 'k', d: 'M18 3h12v8H18z' }), svg('path', { class: 'g', d: 'M19 11h10v9c0 5 11 7 11 17v14c0 4-3 6-6 6H14c-3 0-6-2-6-6V37c0-10 11-12 11-17z' }), svg('path', { class: 'p', d: 'M12 35h24v14H12z' }), svg('path', { class: 'l', d: 'M16 40h16M19 45h10' }));
// the big buttons carry the keyboard; the Rabbit himself is one more thing to tap
const rabbit = (cls, label) => h('button', { type: 'button', className: 'hare ' + cls, tabIndex: -1, 'aria-label': label, onclick: () => follow() }, h('img', { src: 'art/rabbit-stand.webp', alt: '', width: 425, height: 948 }), h('span', { className: 'speech', 'aria-hidden': 'true' }, 'Follow me'));
const next = i => i < LAST ? ROOMS[i + 1].n : 'the start';

const playing = ([v, l, s], k) => { const c = h('li', { className: 'stat ' + s }, pip(s), h('b', {}, v), h('span', {}, l), pip(s)); c.style.setProperty('--len', Math.max(2.4, ...v.split('\n').map(x => x.length))); c.style.setProperty('--k', k); return c; };

function chapter(i) {
  const r = ROOMS[i];
  if (i === 0) return h('div', { className: 'intro' },
    h('h1', {}, h('span', {}, 'Snikitha'), h('span', {}, 'Vippagunta')),
    h('p', { className: 'lede' }, 'Final-year Computer Science student at Manipal (GPA 9.51), specialising in AI, and Software Engineering Intern at Leap Finance. I build agent pipelines, retrieval systems and the backends that carry them.'),
    h('div', { className: 'go' }, h('button', { type: 'button', id: 'open', onclick: () => follow() }, 'Follow the Rabbit'), h('button', { type: 'button', className: 'plain', id: 'skip', onclick: () => go(LAST) }, 'Skip to other projects')),
    rabbit('late', 'Follow the Rabbit'));
  if (r.id === 'pack') return deal();
  const [demoId, demoT, demoB] = r.try_ || [];
  return h('article', { className: 'chapter' + (r.flag ? ' flag' : '') },
    h('header', { className: 'open' },
      h('div', { className: 'say' },
        h('p', { className: 'kick' }, r.kick),
        h('h1', { className: 'name' }, r.t),
        h('p', { className: 'hook' }, r.hook),
        r.steps && h('ol', { className: 'steps', 'aria-label': 'The six stages' }, r.steps.map(s => h('li', {}, s)))),
      h('ul', { className: 'stats', 'aria-label': 'In numbers' }, r.cards.map(playing))),
    h('div', { className: 'notes' },
      r.idea && note('idea', rabbit('ledge', 'Follow the Rabbit to ' + next(i)), h('h2', {}, i === 1 ? 'Where I work' : 'The idea'), h('p', { className: 'drop' }, r.idea())),
      note('how' + (i === 1 ? ' wide' : ''), r.idea ? null : rabbit('ledge', 'Follow the Rabbit to ' + next(i)), h('h2', {}, r.howT), r.howB()),
      r.deep?.(),
      demoId && h('section', { className: 'try', id: 'try' }, h('header', {}, bottleIcon(), h('div', {}, h('h2', {}, 'Drink me'), h('p', {}, B(demoT + '. '), demoB))), demo[demoId](f => (stopDemo = f))),
      note('colophon',
        r.stack && h('p', { className: 'stack' }, 'Built with ' + r.stack),
        r.repo && h('p', { className: 'src' }, h('a', { href: GH + r.repo, rel: 'noopener', 'aria-label': `View ${r.repo} on GitHub` }, 'View on GitHub')),
        r.credit?.(),
        h('blockquote', {}, r.q, h('cite', {}, 'Alice\u2019s Adventures in Wonderland, ' + r.c)))),
    h('div', { className: 'door' }, h('div', { className: 'stand' }, rabbit('gate', 'Follow the Rabbit to ' + next(i)), h('button', { type: 'button', className: 'through', onclick: () => follow() }, h('span', {}, 'Follow the Rabbit'), h('small', {}, 'Chapter ' + ROMAN[i + 1] + ', ' + next(i))))));
}

// ---------- the pack ----------
function deal() {
  let pick = 'all'; const grid = h('ul', { className: 'spread' });
  const nm = t => t.replace(/_|[a-z](?=[A-Z][a-z])/g, '$&\n').split('\n').flatMap((x, i) => i ? [h('wbr'), x] : [x]);
  const draw = () => grid.replaceChildren(...PACK.filter(c => pick === 'all' || c.s === pick).map((c, i) => {
    const li = h('li', { className: c.s }); li.style.setProperty('--i', i); li.style.setProperty('--r', ((i * 37) % 7 - 3) * .5 + 'deg');
    li.append(pip(c.s), h('h2', {}, nm(c.t)), h('p', {}, c.d), c.x ? h('p', { className: 'credit' }, c.x) : '', h('a', { href: GH + c.t, rel: 'noopener', 'aria-label': `View ${c.t} on GitHub` }, 'View on GitHub')); return li; }));
  const tabs = h('div', { className: 'suits', role: 'group', 'aria-label': 'Sort the projects' }, [['all', 'All ' + PACK.length], ...Object.entries(SUITS).map(([k, v]) => [k, v[0]])].map(([k, l]) => { const b = h('button', { type: 'button', onclick() { pick = k; tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); } }, k !== 'all' && pip(k), l); b.setAttribute('aria-pressed', k === 'all'); return b; }));
  draw();
  return h('article', { className: 'chapter pk' }, h('header', { className: 'open' }, h('div', { className: 'say' }, h('h1', { className: 'name' }, 'Other projects'), h('p', { className: 'hook' }, 'One line on each, and a link to the code.'), tabs)),
    h('div', { className: 'notes' }, grid,
      note('end', h('p', { className: 'king' }, '"Begin at the beginning," the King said gravely, "and go on till you come to the end: then stop."'),
        h('h2', {}, 'Education and community'), h('p', {}, 'B.Tech CSE (Hons), Manipal Institute of Technology, 2023 \u2013 2027, GPA 9.51. Executive Member, MITB ACM Student Chapter.'),
        h('h2', {}, 'Skills'), h('p', {}, 'Python, Java, SQL, Go, C++, JavaScript, Kotlin. Statistics, feature engineering, evaluation, vision, NLP, SHAP, prompt and harness engineering, multi-agent orchestration. Docker, Git, CI/CD, Jenkins, Linux, REST, AWS, PostgreSQL, Qdrant, Chroma, data pipelines, distributed systems.'),
        h('p', { className: 'bye' }, h('a', { href: 'mailto:snikitha.vippagunta2@gmail.com' }, 'snikitha.vippagunta2', h('wbr'), '@gmail.com'), h('a', { href: 'https://www.linkedin.com/in/snikitha-vippagunta/', rel: 'noopener' }, 'LinkedIn'), h('a', { href: 'https://github.com/Snikitha-V', rel: 'noopener' }, 'GitHub')),
        h('button', { type: 'button', className: 'again', onclick: () => go(0) }, 'Eat me, and fall in again'))));
}

function words(i) {
  stopDemo?.(); stopDemo = null; const r = ROOMS[i];
  document.body.dataset.room = r.id; document.body.classList.remove('atdoor');
  page.replaceChildren(chapter(i)); page.scrollTop = 0;
  fit();
  if (!press) document.body.style.backgroundImage = `linear-gradient(#0003,#0003),url(art/${r.id}.webp)`;
  document.title = (i ? r.t + ', ' : '') + 'Snikitha Vippagunta' + (i ? '' : ': Changed Several Times');
  $('#dock').hidden = i === 0; $('#back').textContent = 'Back';
  $('#follow b').textContent = i === LAST ? 'Fall in again' : 'Follow the Rabbit'; $('#follow small').textContent = i === LAST ? 'back to the start' : 'next: ' + next(i);
  document.querySelectorAll('#chart button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
}

// every card's big value is pressed to the width of its own card
function fit() {
  for (const n of page.querySelectorAll('.name')) { n.style.fontSize = ''; if (n.scrollWidth > n.clientWidth) n.style.fontSize = parseFloat(getComputedStyle(n).fontSize) * n.clientWidth / n.scrollWidth * .985 + 'px'; }
  for (const b of page.querySelectorAll('.stat b')) {
    b.style.fontSize = ''; const room = b.parentElement.clientWidth - 26;
    if (b.offsetWidth > room) b.style.fontSize = parseFloat(getComputedStyle(b).fontSize) * room / b.offsetWidth + 'px';
  }
}
document.fonts.ready.then(fit);

// ---------- the Rabbit on the move ----------
// hops from one screen point to another, shrinking or growing as it goes; to() may move while it runs
let hopping = 0;
function hop(from, to, ms, fade) {
  const mine = ++hopping; runner.style.display = 'block';
  return run(ms, k => {
    if (mine !== hopping) return; // a newer hop has the Rabbit now
    const [tx, ty, th] = to(), e = k * k * (3 - 2 * k), w = from[2] * (1 - e) + th * e, px = from[0] + (tx - from[0]) * e, py = from[1] + (ty - from[1]) * e - Math.abs(Math.sin(k * Math.PI * 3)) * from[2] * .55 * (1 - e * .7);
    runner.style.width = w + 'px'; runner.style.transform = `translate(${px - w / 2}px,${py - w * .4}px) rotate(${Math.cos(k * Math.PI * 6) * 7}deg) scaleX(${tx < from[0] ? -1 : 1})`;
    runner.style.opacity = fade ? Math.min(1, k * 8) * Math.min(1, (1 - k) * 5) : Math.min(1, k * 8);
  }).then(() => { if (mine === hopping) runner.style.display = 'none'; });
}
const sitting = () => { const e = [...page.querySelectorAll('.hare')].find(e => { const b = e.getBoundingClientRect(); return b.height && b.bottom > 80 && b.top < innerHeight - 40; }); if (!e) return [innerWidth * .9, innerHeight * .85, 150]; const b = e.getBoundingClientRect(); e.style.visibility = 'hidden'; return [b.left + b.width / 2, b.top + b.height * .6, b.height * .9]; };

// through the doorway, in three beats: the paper drops and the Rabbit runs to the opening,
// the camera follows at a walk, and the new room is held clear before its page rises.
// Backwards it is the same walk in reverse.
async function dive(from, to) {
  const lo = Math.min(from, to), into = to > from;
  await loaded(chainFrom(lo).slice(0, 3));
  const own = { chain: chainFrom(from), cam: view.cam }, held = hold(from), gone = into ? view.depth || 0 : 0; // gone: already walked by scrolling
  const seat = into && gone < .3 ? sitting() : null;
  page.dataset.go = 'down';
  if (seat) hop(seat, () => { const [x, y, s] = doorway(lo, view.cam); return [x, y + s * .15, Math.max(24, s * .3)]; }, 1200, true);
  if (!gone) await run(into ? 700 : 500, k => paint({ ...own, cam: glideTo(own.cam, held, k) }));
  await run(Math.max(350, 2300 * (1 - gone)), k => { const w = .5 - .5 * Math.cos(Math.PI * k); paint(step(lo, into ? gone + (1 - gone) * w : 1 - w)); });
  await wait(250);
}

// ---------- moving ----------
async function go(to, { push = true, focus = true } = {}) {
  if (busy || to === at) return; busy = true; document.body.classList.add('moving');
  hopping++; runner.style.display = 'none'; bubble.classList.remove('say'); document.body.classList.remove('arriving');
  const from = at, near = Math.abs(to - from) === 1;
  if (push) history.pushState(null, '', '#' + (to ? ROOMS[to].id : ''));
  falling = 0;
  const arrive = async cam => { await loaded(chainFrom(to).slice(0, 2)); at = to; words(to); page.dataset.go = 'below'; to ? paint({ chain: chainFrom(to), cam }) : paint(holeView(drift)); };
  const settle = async () => { // the page rises, and the camera makes room for it
    await arrive(hold(to)); void page.offsetWidth; page.dataset.go = 'here'; const a = hold(to), b = rest(to);
    if (to && a.some((v, i) => Math.abs(v - b[i]) > .002)) await run(700, k => paint({ chain: chainFrom(to), cam: glideTo(a, b, k) })); };
  if (calm.matches || !press || !near) { // a jump across the book is a plain fade
    document.body.classList.add('fade'); await Promise.all([wait(300), loaded(chainFrom(to).slice(0, 2))]); await arrive(rest(to)); page.dataset.go = 'here'; await wait(60); document.body.classList.remove('fade');
  } else if (from === 0) {
    page.dataset.go = 'gone'; await fall(); await settle();
  } else {
    await dive(from, to); await settle();
  }
  void page.offsetWidth; page.dataset.go = 'here';
  document.body.classList.remove('moving'); busy = false;
  if (to === 0) idleHole(); else scene();
  wait(900).then(() => { if (!busy && at === to) loaded(nearby(to).concat(chainFrom(to))); }); // the rooms beyond, once all is still
  if (focus) page.focus({ preventScroll: true });
}
const follow = () => go(at === LAST ? 0 : at + 1), goBack = () => { if (at > 0) go(at - 1); };

// the hole contains the hole, so falling never needs to end until we say so
function holeView(u) { const A = rest(0); return { chain: ['hole', 'hole', 'hole', 'hole'], cam: between(A, inner(0, A), u) }; }
let spin = 0;
function idleHole() { if (calm.matches || !press) { paint(holeView(.12)); return; } if (falling) return; falling = 1; let t0 = performance.now(); const f = t => { if (!falling || at !== 0) { falling = 0; return; } drift = (drift + (t - t0) * .000022) % 1; t0 = t; if (!document.hidden) paint({ ...holeView(drift), rot: spin }); spin += .00035; requestAnimationFrame(f); }; requestAnimationFrame(f); }
async function fall() {
  const first = ROOMS[1].id; await loaded(['hole', first]); const A = rest(0), turns = 2, u0 = drift, s0 = spin % (2 * Math.PI), total = turns - u0 + 1, tgt = 2 * Math.PI;
  const B = inner(0, hold(1)), H = inner(0, A);
  await run(2800, k => { const w = k < .75 ? (k / .75) ** 2 * .8 : .8 + .2 * (1 - (1 - (k - .75) / .25) ** 2), x = u0 + w * total, cyc = Math.floor(x), u = Math.min(1, x - cyc), last = cyc >= turns; const v = Math.sin(k * Math.PI);
    paint({ chain: last ? ['hole', first, ROOMS[2].id] : cyc === turns - 1 ? ['hole', 'hole', first, ROOMS[2].id] : ['hole', 'hole', 'hole', 'hole'], cam: x >= turns + 1 ? B : between(A, last ? B : H, u), rot: s0 + (tgt - s0) * w, warp: -.5 * v, slip: -2 * v, open: last ? Math.max(0, (u - .55) / .45) : 0 }); });
  drift = 0; spin = 0;
}

// ---------- hands ----------
$('#follow').onclick = follow; $('#back').onclick = goBack;
const card = $('#card'); $('#name').onclick = () => card.showModal(); card.addEventListener('click', e => { if (e.target === card) card.close(); }); $('#all').onclick = () => { card.close(); go(LAST); };
const closeChart = () => { document.body.classList.remove('charting'); $('#rooms').setAttribute('aria-expanded', 'false'); };
ROOMS.forEach((r, k) => $('#chart ol').append(h('li', {}, h('button', { type: 'button', 'aria-label': k ? `Chapter ${ROMAN[k]}, ${r.n}` : 'Start', onclick() { closeChart(); go(k); } }, h('i', {}, k ? ROMAN[k] : 'Start'), h('span', {}, r.n)))));
$('#rooms').onclick = () => { const o = document.body.classList.toggle('charting'); $('#rooms').setAttribute('aria-expanded', o); if (o) $('#chart button').focus(); };
addEventListener('pointerdown', e => { if (!e.target.closest('#chart,#rooms')) closeChart(); });
const SCROLL = { ArrowDown: 90, ArrowUp: -90, PageDown: .85, PageUp: -.85, ' ': .85, Home: -1e6, End: 1e6 };
addEventListener('keydown', e => {
  if (card.open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return; const k = e.key, by = SCROLL[k];
  if (k === 'Escape' && document.body.classList.contains('charting')) { e.preventDefault(); closeChart(); $('#rooms').focus(); return; }
  if (k === ' ' && e.target.closest('button,a')) return;
  if (k === 'ArrowRight' || k === 'e') { e.preventDefault(); follow(); }
  else if (k === 'ArrowLeft' || k === 'Escape') { e.preventDefault(); goBack(); }
  else if (k === 'd' && page.querySelector('#try')) { e.preventDefault(); page.querySelector('#try').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); }
  else if (at === 0 && k === 'ArrowDown') { e.preventDefault(); follow(); }
  else if (by) { e.preventDefault(); page.scrollBy({ top: Math.abs(by) < 1 ? by * page.clientHeight : by, behavior: calm.matches || Math.abs(by) > 999 ? 'auto' : 'smooth' }); }
});
// scrolling only reads; it never changes chapter. On the very first screen it starts the fall.
let ticking = 0; page.addEventListener('scroll', () => { if (!ticking) ticking = requestAnimationFrame(() => { ticking = 0; scene(); }); }, { passive: true });
const bottomed = () => page.scrollTop + page.clientHeight >= page.scrollHeight - 4;
addEventListener('wheel', e => {
  if (card.open || busy || e.ctrlKey || e.target.closest('#chart')) return;
  if (at === 0) { if (e.deltaY > 30 && bottomed()) follow(); }
  else if (!page.contains(e.target)) page.scrollBy(0, e.deltaY * [1, 16, page.clientHeight][e.deltaMode]); // the buttons float over the page; the wheel still reads it
}, { passive: true });
// so does a swipe that begins on them, down where thumbs are
let dy = 0; const dock = $('#dock');
dock.addEventListener('touchstart', e => { dy = e.touches[0].clientY; }, { passive: true });
dock.addEventListener('touchmove', e => { const y = e.touches[0].clientY; page.scrollTop += dy - y; dy = y; }, { passive: true });
let ty = null; addEventListener('touchstart', e => { ty = at === 0 ? e.touches[0].clientY : null; }, { passive: true });
addEventListener('touchend', e => { if (ty !== null && at === 0 && !busy && ty - e.changedTouches[0].clientY > 60 && bottomed()) follow(); }, { passive: true });
let glide = null; addEventListener('pointermove', e => { if (e.pointerType === 'touch' || calm.matches) return; aim = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; glide ??= requestAnimationFrame(function g() { if (busy) { glide = null; return; } look = look.map((v, i) => v + (aim[i] - v) * .09); if (!busy && at && view) paint(view); glide = Math.hypot(aim[0] - look[0], aim[1] - look[1]) > .002 ? requestAnimationFrame(g) : null; }); });
const size = () => { const k = Math.min(devicePixelRatio, 2); canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k); if (!busy) at ? scene() : view && paint(view); };
addEventListener('resize', () => { size(); fit(); }); size();
const fromHash = () => { const i = ROOMS.findIndex(r => r.id === location.hash.slice(1).split('/')[0]); return Math.max(0, i); };
$('.skip').onclick = e => { e.preventDefault(); page.focus(); };
addEventListener('popstate', async () => { closeChart(); while (busy) await wait(80); go(fromHash(), { push: false }); });

// ---------- opening: a watch draws itself, its face becomes the hole, and someone is late ----------
async function late() {
  const stand = () => document.body.classList.remove('arriving');
  await wait(600); const sat = page.querySelector('.hare.late');
  if (at !== 0 || busy || !sat?.offsetHeight) return stand();
  await hop([-120, innerHeight * .97, Math.min(180, innerWidth * .32)], () => { const b = sat.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height * .6, b.height * .9]; }, 2000);
  stand(); if (at !== 0 || busy) return;
  bubble.classList.add('say'); await wait(2800); bubble.classList.remove('say');
}
async function start() {
  const i = fromHash(); at = i;
  if (i) { document.body.classList.add('lit'); words(i); page.dataset.go = 'here'; scene(); loaded(chainFrom(i).concat(nearby(i))); }
  else {
    if (!calm.matches) document.body.classList.add('arriving'); // one Rabbit: he hops in, then stands
    words(0); const w = $('#watch'), add = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); e.setAttribute('pathLength', 1); w.append(e); };
    [150, 141, 118].forEach(r => add('circle', { r })); add('circle', { cy: -177, r: 17 }); add('path', { d: 'M-12-150v-12h24v12' }); for (let k = 0; k < 60; k++) add('path', { d: `M0 ${k % 5 ? -136 : -132}V-126`, transform: `rotate(${k * 6})` }); add('path', { d: 'M0 14V-96' }); add('path', { d: 'M-10 0L62 0' }); add('circle', { r: 5 });
    const ready = loaded(['hole']); if (!calm.matches) await wait(1500); await ready; document.body.classList.add('lit'); page.dataset.go = 'here'; idleHole(); loaded([ROOMS[1].id, ROOMS[2].id]); if (!calm.matches) late();
  }
}
start();
