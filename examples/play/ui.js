import { g, save, persist, start, resize, pad, keyboard, lampOnScreen, thumb, toWorld, draw, step } from './game.js';
import { LEVELS } from './levels.js';
import { FEATURED, POSTER, REST, CONTACT, WORK, AWARDS, ALSO, SKILLS, INTRO, BIG } from './data.js';
import * as R from './rules.js';
import * as S from './sound.js';

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ext = 'target="_blank" rel="noopener noreferrer"';
const title = p => esc(p.name);
const link = p => p.url ? `<a class="linkish" href="${p.url}" ${ext}>GitHub</a>` : '';
const stats = list => `<ul class="stats">${list.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul>`;
const small = p => `<p class="tech">${esc(p.tech)}</p>${p.credit ? `<p class="tech"><a href="${p.credit[1]}" ${ext}>${esc(p.credit[0])}</a></p>` : ''}`;
// badge, hook, idea, numbers, the rest, stack: the order everywhere a project is told
const lead = p => p.lead ? `<p class="lead">${esc(p.lead)}</p>` : '';
const idea = p => `<p class="idea">${esc(p.body[0])}</p>`;
const depth = p => p.body.slice(1).map(x => Array.isArray(x) ? `<h5>${x[0]}</h5><p>${esc(x[1])}</p>` : `<p>${esc(x)}</p>`).join('');
const steps = p => `<h5>How it works</h5><ol class="steps">${p.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
const detail = p => `${idea(p)}${stats(p.stats)}${steps(p)}${depth(p)}${small(p)}`;
const told = p => `<p class="lede">${esc(p.line)}</p>${detail(p)}`;

/* ---------- messages ---------- */
const say = $('#say'); let sayT, scrapT, scrapAt = -1e4;
g.on.say = m => { say.textContent = m; say.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 2600 + m.length * 42); };
g.on.scrap = p => { const el = $('#scrap'); if (!el.hidden && performance.now() - scrapAt < 2500) return; scrapAt = performance.now(); el.hidden = true; el.innerHTML = `<b>${title(p)}</b><span>${esc(p.line)}</span>`; el.onclick = () => { facts(); open('facts', el); $(`#facts [data-p="${p.id}"]`)?.scrollIntoView({ block: 'center' }); }; void el.offsetWidth; el.hidden = false; clearTimeout(scrapT); scrapT = setTimeout(() => { el.hidden = true; }, 5000); };
g.on.secret = ([q, a]) => { g.on.say(`A second door. ${q} ${a} Hunch takes a hat.`); };
let ruleKey = ''; g.on.rule = r => { if (!r) return; const k = r.join('|'); if (k === ruleKey) return; ruleKey = k; $('#rule-text').textContent = r[0]; $('#rule-verdict').textContent = r[1]; $('#rule').dataset.tone = r[2]; };
g.on.swap = () => { const b = $('[data-k=swap]'); if (b) b.setAttribute('aria-label', g.active === g.hunch ? 'Swap to Proof' : 'Swap to Hunch'); };
g.on.win = () => { if (g.index === LEVELS.length - 1) { map(true); return open('map', null, true); } sheet(g.index, 'done'); open('sheet', null, true); };

/* ---------- pages of light ---------- */
let current = null, returnTo = null, viaPointer = false; // only a keyboard opening gets its focus back, so Space still jumps
addEventListener('pointerdown', () => { viaPointer = true; }, true); addEventListener('keydown', () => { viaPointer = false; }, true);
addEventListener('popstate', () => { if (current && !['#facts', '#map', '#sheet'].includes(location.hash)) close(); });
function open(id, from, flat) {
  const el = $('#' + id); if (current && current !== el) { current.classList.remove('open'); current.hidden = true; } else if (!current) { returnTo = !viaPointer && from && document.activeElement === from ? from : null; if (location.hash !== '#' + id) history.pushState({ page: id }, '', '#' + id); }
  let [x, y] = lampOnScreen(); if (from?.getBoundingClientRect) { const r = from.getBoundingClientRect(); x = r.x + r.width / 2; y = r.y + r.height / 2; }
  el.style.setProperty('--lx', x + 'px'); el.style.setProperty('--ly', y + 'px'); current = el; g.paused = true; S.hush(true); keyboard.clear(); el.classList.toggle('flat', !!flat); el.hidden = false; el.scrollTop = 0; void el.offsetWidth; el.classList.add('open'); $('#hud').inert = true;
  el.querySelector('[data-first]')?.focus({ preventScroll: true });
}
function close(done) { const el = current; if (!el) return; if (g.won) return g.on.win(); const [x, y] = lampOnScreen(); el.classList.remove('flat'); el.style.setProperty('--lx', x + 'px'); el.style.setProperty('--ly', y + 'px'); void el.offsetWidth; el.classList.remove('open'); current = null; $('#hud').inert = false; g.paused = false; S.hush(false); setTimeout(() => { if (current !== el) el.hidden = true; }, g.calm ? 20 : 660); if (returnTo?.isConnected && !done) returnTo.focus({ preventScroll: true }); else document.activeElement?.blur?.(); returnTo = null; if (hello) { const m = hello; hello = ''; setTimeout(() => !g.paused && g.on.say(m), 600); } if (history.state?.page) history.back(); else history.replaceState(null, '', location.pathname); }
let hello = '';
function visit(i) { g.load(i, { wait: .35 }); place(); if (current) { const el = current; g.lampR = 1900; draw(); el.classList.add('flat'); el.classList.remove('open'); el.hidden = true; current = null; $('#hud').inert = false; g.paused = false; S.hush(false); returnTo = null; } history.replaceState(null, '', location.pathname); document.activeElement?.blur?.(); say.classList.remove('on'); hello = ''; howto(false); }
// every place says how to play it first; the whole story comes after, or on request
function enter(i) { visit(i); if (!i) return; hello = LEVELS[i].hello; sheet(i, 'brief'); open('sheet', null, true); }
function read(i) { visit(i); hello = LEVELS[i].hello || ''; sheet(i, 'read'); open('sheet', null, true); }
const howto = on => { $('#howto-name').hidden = !!g.index; $('#howto').classList.toggle('on', on); $('#howto').inert = !on; $('#btn-how').setAttribute('aria-expanded', on); };
function place() { clearTimeout(scrapT); $('#scrap').hidden = true; $('#place').textContent = g.index ? g.level.name : INTRO; $('#btn-rule').textContent = !g.index ? 'Who is this?' : g.level.p ? 'Read the project' : 'Read more'; document.querySelector('meta[name=theme-color]').content = '#231a4d'; }

/* ---------- what each place is about ---------- */
const range = (id, label, min, max, st, v, f = '') => `<label>${label}<output id="${id}-o"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${v}" data-f="${f}"></label>`;
const FINDS = [['Scanner A: SQL injection, login page', 1, 'critical'], ['Scanner B: SQL injection, same login page', 2, 'critical'], ['Scanner C: old library with a known flaw', 1, 'high'], ['Scanner A: odd string in a comment', 0, 'low'], ['Scanner D: missing security header', 1, 'medium'], ['Scanner B: password that is only a test stub', 0, 'low']];
const TOYS = {
  hybrid: ['Ask it something', `<div class="picks" role="group" aria-label="Sample question"><button data-v="exact" aria-pressed="true">When is Assignment 3 due?</button><button data-v="meaning" aria-pressed="false">Which topic is about guessing what comes next?</button><button data-v="both" aria-pressed="false">What is Assignment 3 really about?</button></div>`,
    el => ({ exact: ['To the database', 'An exact fact, looked up where facts are kept.'], meaning: ['To search', 'Keyword and meaning search run together to find the idea.'], both: ['To both', 'The fact and the meaning, then the best evidence is ranked first.'] })[el.querySelector('[aria-pressed=true]').dataset.v]],
  pentest: ['Run the agents on sample findings', `<ol class="finds">${FINDS.map(f => `<li><span>${f[0]}</span><em></em></li>`).join('')}</ol><div class="picks"><button data-next>Run the next stage</button></div>`,
    el => { const n = +(el.dataset.n || 0), says = [['Six raw findings', 'From four scanners, noisy and disconnected.'], ['Gathered', 'Everything the scanners reported, in one picture.'], ['Judged', 'Each finding gets a severity.'], ['Tested', 'False alarms are set aside.'], ['Connected', 'Related findings are linked.'], ['Fixes written', 'Every real finding comes with a way to close it.'], ['Report ready', 'Four real findings, each with its fix. Two false alarms set aside.']];
      el.querySelectorAll('.finds li').forEach((li, i) => { const [, real, sev] = FINDS[i], gone = n >= 3 && !real, linked = n === 4 && FINDS[i][0].includes('SQL'); li.className = gone ? 'gone' : n >= 5 ? 'ok' : ''; li.querySelector('em').textContent = gone ? 'false alarm' : linked ? 'related' : n >= 5 ? 'fix written' : n >= 2 ? sev : n >= 1 ? 'in' : ''; });
      el.querySelector('[data-next]').textContent = n >= 6 ? 'Start over' : `Run stage ${n + 1}: ${R.STAGES[n]}`; return says[n]; }],
  uidai: ['Decide where to look first', range('t-u', 'Flag sample areas scoring at least', 0, 100, 1, 60),
    el => { const t = +el.querySelector('#t-u').value, hit = [['C', 95], ['E', 78], ['B', 62], ['D', 48], ['A', 30]].filter(a => a[1] >= t); return [hit.length ? `${hit.length} flagged` : 'Nothing flagged', hit.length ? `Look first at area ${hit[0][0]}, then ${hit.slice(1).map(a => a[0]).join(', ') || 'nowhere else'}.` : 'Lower the bar a little.']; }],
  cardiac: ['Slide your outline onto the heart', `<svg class="dice" viewBox="0 0 300 140" role="img" aria-label="Two circles, the true outline and yours"><circle cx="110" cy="70" r="55"></circle><circle id="t-mine" cy="70" r="55"></circle></svg>${range('t-d', 'Where your outline sits', 0, 180, 1, 130)}`,
    el => { const x = +el.querySelector('#t-d').value, r = 55, d = Math.min(2 * r, Math.abs(x - 90)), dice = (2 * r * r * Math.acos(d / (2 * r)) - d / 2 * Math.sqrt(4 * r * r - d * d)) / (Math.PI * r * r); el.querySelector('#t-mine').setAttribute('cx', x + 20); return [`Dice ${Math.max(0, dice).toFixed(3)}`, dice > .99 ? 'A perfect outline.' : 'Dice measures overlap: 1 is a perfect match.']; }],
  esp32: ['Fetch only what a word needs', `<div class="rows" role="img" aria-label="A sample lookup table kept in flash">${'<i></i>'.repeat(160)}</div><div class="picks"><button data-next>Next word</button></div>`,
    el => { const n = +(el.dataset.n || 0); el.querySelectorAll('.rows i').forEach((c, i) => c.classList.toggle('on', n > 0 && [0, 1, 2].some(k => Math.floor(i / 8) === (n * 7 + k * 6) % 20))); return n ? ['Three rows fetched', 'A sample: the rest of the table stays in flash.'] : ['The table waits in flash', 'Most of the model lives here.']; }],
  drift: ['Move the world', range('t-psi', 'How much it moved (PSI)', 0, .6, .01, .32) + range('t-n', 'Features badly affected', 0, 10, 1, 6) + range('t-l', 'Performance lost', 0, .05, .001, .02) + '<label class="tick"><input type="checkbox" id="t-b"> The window before was harmful too</label>',
    el => { const w = { max_psi: +el.querySelector('#t-psi').value, num_severe: +el.querySelector('#t-n').value, perf_drop: +el.querySelector('#t-l').value }, before = { max_psi: 1, num_severe: 9, perf_drop: 1 }, h = R.harmful(w); return R.shouldRetrain(el.querySelector('#t-b').checked ? [before, w] : [{ ...w, max_psi: 0 }, w]) ? ['Retrain', 'Large, harmful, and it lasted.'] : h ? ['Wait one more window', 'Harmful, but it may pass.'] : ['Leave the model alone', 'Things moved. Nothing broke.']; }],
};
const job = () => WORK.map(w => `<div class="jobs one"><h4>${w.role}, ${w.who}</h4><p class="when">${w.when}</p><p>${esc(w.about)}</p>${stats(BIG)}<ul>${w.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
const contact = () => `<div class="contact"><a class="go" href="mailto:${CONTACT.email}">${CONTACT.email}</a><a class="go quiet" href="${CONTACT.linkedin}" ${ext}>LinkedIn</a><a class="go quiet" href="${CONTACT.github}" ${ext}>GitHub</a></div>`;
const others = () => `<ul class="shelf">${REST.map(p => `<li data-p="${p.id}"><a href="${p.url}" ${ext}>${title(p)}</a><p>${esc(p.line)}${p.live ? ` <a style="font:inherit" href="${p.live}" ${ext}>Open it</a>` : ''}</p></li>`).join('')}</ul>`;
const also = () => `<section class="jobs"><div><h3>Education and ACM</h3>${ALSO.map(([a, b]) => `<p style="margin-top:8px"><strong>${a}.</strong> ${esc(b)}</p>`).join('')}</div><div><h3>Skills</h3><p>${esc(SKILLS)}</p></div></section>`;

// mode: 'brief' before playing (how to play), 'read' for the whole story any time, 'done' after winning
const BOTH = () => `To finish, get both Hunch and Proof to the door. ${g.coarse ? 'Tap Call' : 'Press Q'} to bring the other one over.`;
function sheet(i, mode) {
  const l = LEVELS[i], p = l.p, el = $('#sheet'), nxt = LEVELS[i + 1], toy = p && TOYS[p.id], done = mode === 'done', brief = mode === 'brief' && i > 0;
  const name = p ? title(p) : i ? 'Hackathons, awards and more' : 'Snikitha Vippagunta';
  const where = !i ? 'Who is this?' : p === POSTER ? `Research. ${esc(l.name)}` : esc(l.name);
  const head = `<p class="where">${where}</p>${p ? lead(p) : ''}<h2 id="sheet-title" class="solid"${brief ? '' : ' tabindex="-1" data-first'}>${name}</h2>`;
  const play = `<button class="go" data-close${brief ? ' data-first' : ''}>${g.clock < 1 ? 'Play this level' : 'Back to the game'}</button>`;
  // onward: from a finished level to the next one; while reading, to the next page without playing
  const onward = done ? (nxt ? [`data-go="${i + 1}"`, `Next: ${esc(nxt.name)}`] : ['data-go="0"', 'Play it again'])
    : nxt ? [`data-read="${i + 1}"`, nxt.p ? 'Next project' : 'Next: hackathons and more'] : ['data-open="map"', 'See the map'];
  const gh = p ? `<a class="linkish" href="${p.url}" ${ext}>See it on GitHub</a>` : '';
  const end = done
    ? `<div class="finish"><p class="time"><b>${g.time.toFixed(1)} s</b>${g.record ? 'Your best yet' : `Your best: ${save.best[l.id]} s`}</p><div class="row"><button class="go big" ${onward[0]}>${onward[1]}</button><button class="go quiet" data-go="${i}">Play again</button>${gh}</div></div>`
    : `<div class="row">${play}<button class="go quiet" ${onward[0]}>${onward[1]}</button>${gh}</div>`;
  const toyBox = toy ? `<div class="toy" id="toy"><h3>${toy[0]}</h3>${toy[1]}<p class="out" aria-live="polite"></p></div>` : '';
  const story = done && p?.id === 'esp32' && g.L.story?.() ? `<div class="toy"><h3>The story you wrote</h3><p class="lede">${esc(g.L.story())}</p></div>` : '';
  const more = `<section><h3>Hackathons and awards</h3>${awards()}</section><section><h3>Other projects</h3>${others()}</section>${also()}`;
  let body;
  if (brief) body = `${head}${p ? `<p class="lede">${esc(p.line)}</p>` : ''}<div class="how"><h3>How to play</h3><p>${esc(l.how)}</p><p>${BOTH()}</p></div><div class="row">${play}<button class="go quiet" data-read="${i}">${p ? 'Read about the project' : 'Read without playing'}</button>${nxt ? `<button class="linkish" data-go="${i + 1}">Skip to ${esc(nxt.name)}</button>` : ''}</div>`;
  else if (p) body = `${head}<p class="lede">${esc(p.line)}</p>${toy || story ? `<div class="two"><div>${detail(p)}</div><div>${toyBox}${story}</div></div>` : detail(p)}${end}`;
  else if (i === 0) body = `${head}<p class="lede">${esc(INTRO)}</p><section><h3>Experience</h3>${job()}</section>${contact()}${end}`;
  else body = `${head}${more}${end}`;
  const chip = brief ? '<button class="chip play" data-close>Play</button>' : done ? `<button class="chip play" ${onward[0]}>${nxt ? 'Next' : 'Play again'}</button>` : `<button class="chip play" data-close>${g.clock < 1 ? 'Play' : 'Back'}</button><button class="chip" ${onward[0]}>Next</button>`;
  el.innerHTML = `<div class="bar">${chip}<button class="chip" data-open="facts">Just the facts</button><button class="chip" data-open="map">Map</button></div><div class="wrap${p?.flagship ? ' flag' : ''}">${body}</div>`;
  const t = el.querySelector('#toy'); if (t) { const up = () => { const [a, b] = toy[2](t); t.querySelector('.out').innerHTML = `${esc(a)}<small>${esc(b)}</small>`; t.querySelectorAll('input[type=range]').forEach(r => { t.querySelector(`#${r.id}-o`).textContent = r.id === 't-d' ? '' : r.value + r.dataset.f; }); }; t.oninput = up; t.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) t.querySelectorAll('[data-v]').forEach(q => q.setAttribute('aria-pressed', q === b)); if ('next' in b.dataset) t.dataset.n = (+(t.dataset.n || 0) + 1) % 7; up(); }; up(); }
}
const awards = () => `<ul class="wins">${AWARDS.map(([a, b]) => `<li><b>${a}</b>${esc(b)}</li>`).join('')}</ul>`;
const tally = () => `You found ${save.secrets.length} of ${LEVELS.length} second doors and ${save.scraps.filter(id => REST.some(p => p.id === id)).length} of ${REST.length} loose pages.`;

function map(end) {
  $('#map').innerHTML = `<div class="bar"><button class="chip" data-open="facts">Just the facts</button>${end ? '<button class="chip play" data-go="0">Play it again</button>' : '<button class="chip" data-close data-first>Back to the game</button>'}</div><div class="wrap" >${end
    ? `<h2 id="map-title" class="solid" tabindex="-1" data-first>Thank you for playing</h2><p class="lede" style="margin-top:10px">The last lamps took you ${g.time.toFixed(1)} seconds. ${tally()} Every place is still open below.</p>${contact()}<div class="row"><button class="go" data-go="0">Play it again</button><button class="go quiet" data-read="${LEVELS.length - 1}">Hackathons, awards and more</button></div>`
    : `<h2 id="map-title">Go anywhere</h2><p class="lede" style="margin-top:10px">Every place is open. ${tally()}</p>`}<ol class="trail">${LEVELS.map((l, i) => `<li${l.p?.flagship ? ' class="star"' : ''}><button data-go="${i}" ${i === g.index ? 'aria-current="true"' : ''}><canvas width="344" height="344" data-theme="${l.theme}" aria-hidden="true"></canvas><b>${esc(l.name)}</b><span>${l.p ? title(l.p) : esc(l.about)}</span>${save.best[l.id] ? `<span>${save.best[l.id]} s${save.secrets.includes(i) ? ', second door found' : ''}</span>` : ''}</button></li>`).join('')}</ol><div class="row"><button class="go quiet" id="duo" aria-pressed="${g.two}">${g.two ? 'Two players: on' : 'Play with a friend'}</button><p style="max-width:34em">One keyboard, two people. Hunch uses A, D and W. Proof uses the arrow keys. Q brings you back together, and both of you must reach the door. Alone: arrows and Space, E to swap, Q to call.</p></div></div>`;
  thumbs($('#map')); $('#duo').onclick = () => { g.two = !g.two; close(); g.on.say(g.two ? 'Hunch: A, D, W. Proof: arrow keys.' : 'One player. Press E to swap.'); };
}
const pics = {}; const thumbs = root => root.querySelectorAll('canvas[data-theme]').forEach(c => { const k = c.dataset.theme; if (!pics[k]) { pics[k] = document.createElement('canvas'); pics[k].width = pics[k].height = 344; thumb(k, pics[k]); } c.getContext('2d').drawImage(pics[k], 0, 0, c.width, c.height); });

function facts() {
  const level = p => LEVELS.findIndex(l => l.p === p);
  const proj = p => `<article id="p-${p.id}" class="proj${p.flagship ? ' flag' : ''}"><div>${lead(p)}<h4>${title(p)}</h4>${told(p)}<div class="acts">${link(p)}<button class="linkish" data-go="${level(p)}">Play the level</button></div></div><canvas width="344" height="344" data-theme="${p.theme}" aria-hidden="true"></canvas></article>`;
  $('#facts').innerHTML = `<div class="bar"><button class="chip" data-open="map">Map</button><button class="chip" data-close data-first>Back to the game</button></div><div class="wrap facts"><h2 id="facts-title" class="solid">Snikitha Vippagunta</h2><p class="lede">${esc(INTRO)}</p>${contact()}
  <section><h3>Experience</h3>${job()}</section>
  <section><h3>Projects</h3>${FEATURED.map(proj).join('')}</section>
  <section><h3>Research</h3>${proj(POSTER)}</section>
  <section><h3>Hackathons and awards</h3>${awards()}</section>
  <section><h3>Other projects</h3>${others()}</section>
  ${also()}
  <section><h3>Contact</h3>${contact()}</section></div>`;
  thumbs($('#facts'));
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (e.detail) b.blur(); const d = b.dataset;
  if (d.go !== undefined) enter(+d.go); else if (d.read !== undefined) read(+d.read); else if ('close' in d) close(); else if (d.open) { d.open === 'facts' ? facts() : map(); open(d.open, b); } });
$('#btn-facts').onclick = e => { e.preventDefault(); facts(); open('facts', e.currentTarget); };
$('#btn-map').onclick = e => { e.preventDefault(); map(); open('map', e.currentTarget); };
$('#btn-rule').onclick = e => { sheet(g.index, 'read'); open('sheet', e.currentTarget); };
const snd = $('#btn-sound'), paintSound = () => { snd.textContent = save.muted ? 'Sound off' : 'Sound on'; }; snd.onclick = () => { save.muted = !save.muted; S.wake(); S.mute(save.muted); persist(); paintSound(); }; paintSound();

const GAME = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyE', 'KeyQ', 'KeyC', 'ShiftLeft', 'ShiftRight', 'Enter']);
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Escape') { close(); return; } if (current) { trap(e); return; } const onButton = document.activeElement?.matches?.('button, a'); if (onButton && (e.code === 'Space' || e.code === 'Enter')) return; if (e.code === 'KeyM' && !e.repeat) return $('#btn-map').click(); if (e.code === 'KeyF' && !e.repeat) return $('#btn-facts').click(); if (!GAME.has(e.code)) return; if (e.code !== 'Enter') e.preventDefault(); S.wake(); if (onButton) document.activeElement.blur(); howto(false); if (!e.repeat) keyboard.down(e.code); });
addEventListener('keyup', e => keyboard.up(e.code)); addEventListener('blur', () => keyboard.clear());
function trap(e) { if (e.code !== 'Tab') return; const f = [...current.querySelectorAll('a[href],button,input,pre[tabindex]')].filter(x => x.offsetParent !== null); if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || !current.contains(a))) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && (a === f.at(-1) || !current.contains(a))) { e.preventDefault(); f[0].focus(); } }
document.addEventListener('visibilitychange', () => { keyboard.clear(); });
$('#pad').querySelectorAll('button').forEach(b => { const k = b.dataset.k; b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('pointerdown', () => howto(false));
  if (k === 'swap' || k === 'call') { let at = -1e4; b.addEventListener('pointerdown', e => { e.preventDefault(); S.wake(); at = performance.now(); g[k](); }); b.addEventListener('click', () => { if (performance.now() - at > 900) g[k](); }); return; }
  const set = v => () => { pad[k] = v; }; b.addEventListener('pointerdown', e => { e.preventDefault(); S.wake(); if (k !== 'j') b.releasePointerCapture?.(e.pointerId); pad[k] = 1; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, set(0)); if (k !== 'j') b.addEventListener('pointerenter', e => { if (e.buttons || e.pointerType === 'touch') pad[k] = 1; }); });
$('#stage').addEventListener('pointerdown', e => { S.wake(); const [x, y] = toWorld(e.clientX, e.clientY), o = g.other(); if (Math.hypot(o.x - x, o.y - 18 - y) < 60) g.swap(); });
$('#btn-how').onclick = () => howto(!$('#howto').classList.contains('on'));
$('#howto-x').onclick = () => howto(false);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 80); });

const route = () => { const h = location.hash.slice(1), i = LEVELS.findIndex(l => l.id === h); if (h === 'facts') { facts(); open('facts', null, true); } else if (h === 'map') { map(); open('map', null, true); } else if (i >= 0) enter(i); };

Promise.all(['400 20px "Londrina Solid"', '900 20px "Londrina Solid"', '20px "Londrina Outline"', '400 20px "Alegreya Sans"', '700 20px "Alegreya Sans"'].map(f => document.fonts.load(f))).catch(() => {}).then(() => {
  resize(); g.load(0); if (!g.calm) { g.dawn = true; g.lampR = 14; } start(); place();
  route(); addEventListener('hashchange', route);
  setTimeout(() => { if (g.index === 0 && !g.paused && g.hunch.x < 130) howto(true); }, g.calm ? 100 : 900);
});
window.play = { g, step, draw, pad, keyboard, visit, LEVELS }; // for the curious, and for the bot that finishes every level
