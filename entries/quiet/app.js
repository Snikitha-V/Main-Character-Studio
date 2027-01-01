'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:760px)');
const room = $('#room'), front = $('#front'), cabinet = $('#cabinet'), index = $('#index'), topbar = $('.top');
const KEYS = $$('.drawer').map(d => d.dataset.k);
const FIVE = Object.fromEntries($$('.featured>li').map(li => [li.dataset.k, {
  name: $('a', li).textContent, lead: $('.lead', li)?.textContent, work: $('.work', li)?.textContent, short: li.dataset.short, repo: $('a', li).href, hook: $('em', li).textContent, idea: $('.idea', li).textContent, proof: $('.proof', li).innerHTML, stack: $('.stack', li).textContent,
  math: $('.math', li)?.innerHTML, novel: $('.novel', li)?.innerHTML,
  nums: li.dataset.nums.split(';').map(n => n.split('|')), steps: li.dataset.steps?.split(';') }]));
const TAB = { record: 'Experience', rag: 'Hybrid RAG', pentest: 'PenTesting', aadhaar: 'Aadhaar', cardiac: 'Cardiac', tiny: 'Tiny LLM', drift: 'Research', awards: 'Awards', swatches: 'Other', about: 'About' };
const GROUP = { record: 'Experience', awards: 'Hackathons and awards', about: 'Education, ACM, skills and contact' };
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

/* ---------- motion: every step can be hurried, reduced motion lands at once ---------- */
let rate = 1; const running = new Set();
const E = { out: 'cubic-bezier(.16,1,.3,1)', io: 'cubic-bezier(.6,0,.2,1)', drop: 'cubic-bezier(.5,0,.75,.3)', set: 'cubic-bezier(.3,1.25,.5,1)' };
async function move(node, frames, ms, easing = E.out, delay = 0) {
  const a = node.animate(frames, { duration: calm.matches ? 1 : ms, delay: calm.matches ? 0 : delay, easing, fill: 'both' });
  a.playbackRate = rate; running.add(a);
  try { await a.finished; a.commitStyles(); } catch { /* interrupted: the last frame stands */ }
  running.delete(a); a.cancel();
}
const hurry = () => { rate = 5; running.forEach(a => a.updatePlaybackRate(5)); };

/* ---------- the name, one piece on each drawer ---------- */
function layName() {
  const box = cabinet.getBoundingClientRect(), pad = small.matches ? 12 : 22;
  const rows = [['Snikitha', '#d-record'], ['Vippagunta', '#d-aadhaar']];
  const low = innerHeight <= 540 && !small.matches; const probe = el('<i class="slice" style="visibility:hidden"></i>'); document.body.append(probe);
  const on = {};
  rows.forEach(([word, id]) => {
    const r = $(id).getBoundingClientRect(); probe.textContent = word;
    const size = Math.min((box.width - pad * 2) / probe.offsetWidth * 100, (r.height - (small.matches ? 70 : low ? 50 : 88)) * 1.08);
    on[Math.round(r.top)] = [word, size, small.matches ? r.top + r.height * .33 - size * .46 : r.top + (r.height - (low ? 40 : 78)) / 2 - size * .5 + (low ? 4 : 16)];
  });
  probe.remove();
  $$('.drawer').forEach(d => {
    const r = d.getBoundingClientRect(), hit = on[Math.round(r.top)], s = $('.slice', d);
    s.textContent = hit && hit[1] > 24 ? hit[0] : ''; // too short a drawer: no sliver of a name
    if (hit) Object.assign(s.style, { fontSize: hit[1] + 'px', left: pad - r.left - hit[1] * .03 + 'px', top: hit[2] - r.top + 'px' });
  });
}

/* ---------- the swatch data comes from the index, so it is written once ---------- */
const REST = $$('.rest li').map(li => ({ name: $('b', li).textContent, line: $('.line', li).innerHTML, url: $('a', li)?.href }));
const DYES = [['#f03e23', '#17122b'], ['#1f46d8', '#fff'], ['#ffb50a', '#17122b'], ['#00805a', '#fff'], ['#ff8fb8', '#17122b'], ['#5a2ca0', '#fff'], ['#fff', '#17122b']];
$('#d-swatches').append(el(`<span class="chips" aria-hidden="true">${REST.map((_, i) => `<i style="background:${DYES[i % 7][0]};--i:${i};--w:${(i * 37 % 9) * 3}%"></i>`).join('')}</span>`));

/* ================= five paper machines. Each runs the rule from its repository. ================= */
const pick = (group, b) => $$('[aria-pressed]', group).forEach(x => x.setAttribute('aria-pressed', x === b));

/* 1. IntentClassifier.java, classify(): what kind of question is it, so which way to search */
const FACT = /\b(when|date|how many|count|which|list|what\s+is\s+the\s+date|earliest|latest|first|last|what.*courses|what.*topics|all\s+courses|all\s+topics)\b/i;
const MEAN = /\b(why|explain|explanation|compare|recommend|pros|cons|benefit|how\s+to)\b/i;
const intentOf = q => FACT.test(q) ? (MEAN.test(q) ? 'MIXED' : 'FACTUAL') : 'SEMANTIC';
function loop(m, floor, say) {
  const at = { ask: [160, 44], lex: [312, 178], merge: [160, 312], dense: [8, 178], sql: [160, 178], out: [470, 312] };
  m.innerHTML = `<div class="pop" style="inset:0"><div class="pp disc" style="left:62px;top:40px;width:320px;height:320px;--x:var(--c)"></div><div class="disc" style="left:122px;top:100px;width:200px;height:200px;background:var(--s);box-shadow:inset 0 8px 14px #17122b59"></div><div class="pp" style="left:62px;bottom:0;width:320px;height:36px;--x:var(--d)"></div><div class="pp" style="left:380px;bottom:44px;width:130px;height:44px;--x:var(--c)"></div></div>
    <div class="pop" style="inset:0;transform:translateZ(24px)">${[['ask', 'Question'], ['lex', 'Keyword'], ['sql', 'Exact facts'], ['merge', 'Rank'], ['dense', 'Meaning'], ['out', 'Answer']].map(([k, t]) => `<div class="stn" data-s="${k}" style="left:${at[k][0]}px;top:${at[k][1]}px">${t}</div>`).join('')}</div>
    <div class="pop" style="inset:0;transform:translateZ(54px)">${'<div class="runner" style="left:0;top:0"></div>'.repeat(3)}</div>
    <div class="pop" style="inset:0;transform:translateZ(40px)"><div class="sign" style="right:0;top:36px;width:176px" role="status"></div></div>`;
  const ASK = ['How many classes cover deadlocks?', 'Explain how paging works', 'Which courses cover SQL, and why?'];
  floor.innerHTML = `<p>Ask a sample question, or type one. The system picks the route.</p><div class="slips">${ASK.map(q => `<button class="slip" aria-pressed="false">${q}</button>`).join('')}</div>
    <form class="own"><input aria-label="Your question" placeholder="When was recursion first taught?" maxlength="80" autocomplete="off"><button class="btn ink">Ask</button></form>`;
  const runs = $$('.runner', m), sign = $('.sign', m); let turn = 0;
  const ROUTE = { FACTUAL: ['sql'], SEMANTIC: ['dense', 'lex'], MIXED: ['dense', 'sql', 'lex'] };
  const TELL = { FACTUAL: 'Exact facts: it looks them up in PostgreSQL.', SEMANTIC: 'Meaning: it searches by meaning and by keyword.', MIXED: 'Both: facts first, then both searches.' };
  const on = (...ks) => $$('.stn', m).forEach(s => s.classList.toggle('on', ks.includes(s.dataset.s)));
  const spot = k => `translate(${at[k][0] + 39}px,${at[k][1] - 57}px)`;
  const hop = async (rs, keys, me) => { await Promise.all(rs.map((r, i) => move(r, [{ transform: r.style.transform }, { transform: spot(keys[i]) }], 460, E.io).then(() => { if (me === turn) r.style.transform = spot(keys[i]); }))); return me === turn; };
  async function ask(q, b) {
    pick(floor, b); const me = ++turn, kind = intentOf(q), L = ROUTE[kind], rs = runs.slice(0, L.length);
    say(kind, q); sign.textContent = TELL[kind];
    runs.forEach((r, i) => { r.style.visibility = i < L.length ? '' : 'hidden'; r.style.transform = spot('ask'); });
    on('ask'); await move(sign, [{ opacity: 1 }, { opacity: 1 }], 260); if (me !== turn) return;
    if (!await hop(rs, L, me)) return; on(...L); await move(sign, [{ opacity: 1 }, { opacity: 1 }], 380);
    if (me !== turn || !await hop(rs, rs.map(() => 'merge'), me)) return; on('merge'); await move(sign, [{ opacity: 1 }, { opacity: 1 }], 240);
    if (me === turn && await hop(rs, rs.map(() => 'out'), me)) on('out');
  }
  const slips = $$('.slip', floor);
  slips.forEach((b, i) => b.onclick = () => ask(ASK[i], b));
  $('.own', floor).onsubmit = e => { e.preventDefault(); const i = $('input', floor); ask(i.value.trim() || i.placeholder); };
  runs.forEach(r => r.style.transform = spot('ask'));
  return () => ask(ASK[2], slips[2]);
}

/* 2. backend/app/agents/workflows/graph.py, the branch after validation */
const STAGES = ['Analysis', 'Classification', 'Validation', 'Correlation', 'Remediation', 'Reporting'];
const routeAfterValidation = status => status === 'FALSE_POSITIVE' ? 'Reporting' : 'Correlation';
function pathFor(status) { return ['Analysis', 'Classification', 'Validation', ...(routeAfterValidation(status) === 'Reporting' ? [] : ['Correlation', 'Remediation']), 'Reporting']; }
function stairs(m, floor, say) {
  const h = i => 270 - i * 42;
  m.innerHTML = STAGES.map((s, i) => `<div class="pop" style="inset:0;transform:translateZ(${i * 9}px)"><div class="pp step" data-s="${s}" style="left:${i * 100}px;height:${h(i)}px;--x:${i % 2 ? 'var(--c)' : 'var(--p)'};${i % 2 ? 'color:#fff' : ''}">${s}</div></div>`).join('')
    + `<div class="pop" style="inset:0;transform:translateZ(70px)"><div class="card" style="left:14px;bottom:286px">CVE<br>finding</div><div class="sign" style="right:0;top:0;min-width:190px" role="status"></div></div>`;
  floor.innerHTML = `<p>Send a finding through the six stages. Validation decides its path.</p><div class="slips"><button class="slip" aria-pressed="false" data-v="VALIDATED">A confirmed finding</button><button class="slip" aria-pressed="false" data-v="FALSE_POSITIVE">A false positive</button></div>`;
  const card = $('.card', m), sign = $('.sign', m); let turn = 0;
  async function drop(status, b) {
    pick(floor, b); const me = ++turn, path = pathFor(status); say(status);
    let at = null; $$('.step', m).forEach(s => s.classList.remove('on'));
    for (const s of path) {
      const i = STAGES.indexOf(s), x = i * 100, y = i * 42, px = at === null ? x : at * 100, py = at === null ? -90 : at * 42, up = Math.min(py, y) - (at !== null && i - at > 1 ? 110 : 34);
      await move(card, [{ transform: `translate(${px}px,${py}px)`, easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: `translate(${(px + x) / 2}px,${up}px) rotate(${(x - px) / 14}deg)`, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${x}px,${y}px)` }], at === null ? 420 : i - at > 1 ? 760 : 430, 'linear');
      if (me !== turn) return;
      card.style.transform = `translate(${x}px,${y}px)`;
      $$('.step', m).forEach(q => q.classList.toggle('on', q.dataset.s === s)); sign.textContent = s; at = i;
      await move(card, [{ opacity: 1 }, { opacity: 1 }], 150);
      if (me !== turn) return;
    }
    sign.textContent = status === 'FALSE_POSITIVE' ? 'Reported. Two steps skipped.' : 'Reported, with remediation.';
  }
  $$('.slip', floor).forEach(b => b.onclick = () => drop(b.dataset.v, b));
  return () => drop('VALIDATED', $('.slip', floor));
}

/* 3. README.md, Risk Scoring Model: five parts, each 0 to 10, weighted */
const WEIGHT = [.3, .25, .2, .15, .1];
function riskScore(parts) {
  const score = +WEIGHT.reduce((s, w, i) => s + w * Math.min(10, +parts[i] || 0), 0).toFixed(2);
  return { score: Math.floor(score * 10) / 10, decision: score >= 6 ? 'high' : score >= 3 ? 'medium' : 'low' };
}
function gate(m, floor, say) {
  m.innerHTML = `
    <div class="pop" style="inset:0"><div class="pp gwall" style="left:240px;width:300px"></div><div class="pp gpost" style="left:230px"></div><div class="pp gpost" style="left:516px"></div></div>
    <div class="pop" style="inset:0;transform:translateZ(26px)"><div class="pp gboard" style="left:272px"><b></b><span></span></div><div class="pp gtop" style="left:212px;width:356px"></div></div>
    <div class="pop" style="inset:0;transform:translateZ(52px)"><div class="gslip" style="left:0"></div></div>
    <div class="pop" style="inset:0;transform:translateZ(66px)"><div class="pp" style="left:210px;bottom:0;width:60px;height:26px;--x:var(--ink)"></div><div class="pp" style="left:510px;bottom:0;width:60px;height:26px;--x:var(--ink)"></div></div>`;
  const acts = [['Normal', [1, 2, 1, 1, 1]], ['Updates', [4, 8, 5, 3, 3]], ['Sudden surge', [10, 9, 6, 8, 7]]];
  floor.innerHTML = `<p>Score an example, or type five scores (0–10).</p><div class="slips">${acts.map(([t]) => `<button class="slip" aria-pressed="false">${t}</button>`).join('')}</div>
    <form class="own"><input aria-label="Enrolment speed, update speed, demographics, location and time spike, each 0 to 10" placeholder="9, 8, 7, 6, 5" maxlength="40" autocomplete="off" inputmode="text"><button class="btn ink">Score it</button></form>`;
  const board = $('.gboard', m), slip = $('.gslip', m); let turn = 0;
  async function send(text, parts, b) {
    pick(floor, b); const me = ++turn, r = riskScore(parts);
    slip.textContent = text;
    board.style.transform = 'translateY(-128px)'; say(r, text, parts);
    await move(slip, [{ transform: 'translateX(-170px)', opacity: 0 }, { transform: 'translateX(-6px)', opacity: 1 }], 420);
    if (me !== turn) return;
    slip.style.cssText += ';transform:translateX(-6px);opacity:1';
    $('b', board).textContent = r.score; $('span', board).textContent = { high: 'High risk', medium: 'Medium risk', low: 'Low risk' }[r.decision];
    board.style.setProperty('--x', { high: 'var(--ink)', medium: 'var(--p)', low: '#00805a' }[r.decision]);
    board.style.transform = `translateY(${{ high: 0, medium: -78, low: -128 }[r.decision]}px)`;
    if (r.decision === 'low') { await move(slip, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(345px)' }], 900, E.io, 260); if (me === turn) slip.style.transform = 'translateX(345px)'; }
    else if (r.decision === 'high') { await move(slip, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(-6px)' }], 420, 'ease-out', 160); }
    else { await move(slip, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(262px)' }], 700, E.io, 260); if (me === turn) slip.style.transform = 'translateX(262px)'; }
  }
  $$('.slip', floor).forEach((b, i) => b.onclick = () => send(...acts[i], b));
  $('.own', floor).onsubmit = e => { e.preventDefault(); const i = $('input', floor), p = ((i.value.trim() || i.placeholder).match(/\d+(\.\d+)?/g) || []).slice(0, 5); send(p.join(', ') || '0', p); };
  return () => send(...acts[2], $$('.slip', floor)[2]);
}

/* 4. README.md, test set ranking: all fourteen models, 50 patients */
const MODELS = [["EfficientNet Only", "0.9123"], ["Attention U-Net", "0.9118"], ["EfficientNet+CSFGA (Pretrained)", "0.9109"], ["Fixed Frozen CSFGA (3 Fixes)", "0.9106"], ["Frozen CSFGA Scratch", "0.9091"], ["CSFGA Day 2 (SoftWavelet)", "0.9066"], ["EfficientNet+Attention", "0.9059"], ["Frozen Encoder + Attention", "0.9053"], ["Frozen Encoder + CSFGA", "0.9052"], ["CSFGA Day 1", "0.9050"], ["CSFGA Full Training", "0.9025"], ["EfficientNet+CSFGA (Scratch)", "0.9001"], ["nnU-Net", "0.8991"], ["3D ResUNet (single split)", "0.8719"]];
const MET = 5; // the first five meet every target in that table
function scanner(m, floor, say) {
  const lh = 25.4;
  m.innerHTML = `<div class="pop" style="inset:0"><div class="page">${MODELS.map(([n, d]) => `<code>${d}  ${n}</code>`).join('')}</div></div>
    <div class="pop" style="inset:0;transform:translateZ(6px)">${MODELS.slice(0, MET).map((_, i) => `<div class="tag" data-l="${i + 1}" style="left:${small.matches ? 440 : 420}px;right:auto;width:${small.matches ? 160 : 150}px;top:${27 + i * lh}px">Meets targets</div>`).join('')}</div>
    <div class="pop" style="inset:0;transform:translateZ(14px)"><div class="frame"></div></div>`;
  floor.innerHTML = `<p><label for="rd">Slide through the 14 models, ranked by test mean Dice.</label> <span role="status"></span></p><input id="rd" type="range" min="1" max="14" value="1">`;
  const r = $('input', floor), set = () => {
    const n = +r.value; $('.frame', m).style.bottom = 392 - 18 - n * lh - 9 + 'px';
    $$('code', m).forEach((c, i) => c.classList.toggle('hit', i < n && i < MET));
    $$('.tag', m).forEach(t => t.classList.toggle('out', +t.dataset.l <= n));
    $('span', floor).textContent = `${MODELS[n - 1][0]}: ${MODELS[n - 1][1]}.`; r.setAttribute('aria-valuetext', MODELS[n - 1].join(', ')); say(n);
  };
  let t; r.oninput = () => { clearInterval(t); set(); }; set();
  return () => { if (calm.matches) { r.value = MET; return set(); } t = setInterval(() => { if (+r.value >= MET || !m.isConnected) return clearInterval(t); r.value++; set(); }, 260); };
}

/* 5. research/tinystories/export.py, gptq_pack(): round one weight, pass its error to the rest */
const TOY = (() => {
  const w = [3.42, 5.18, 2.64, 6.31, 4.46, 1.25, 5.43, 3.79, 6.15, 2.36, 4.41, 5.27], N = w.length;
  const H = w.map((_, i) => w.map((_, j) => .86 ** Math.abs(i - j) + (i === j ? .05 : 0)));
  const inv = A => { const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]); for (let i = 0; i < n; i++) { const p = M[i][i]; M[i] = M[i].map(v => v / p); for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i]; M[k] = M[k].map((v, j) => v - f * M[i][j]); } } return M.map(r => r.slice(n)); };
  const I = inv(H), U = w.map(() => w.map(() => 0)); // upper factor: Uᵀ U = H⁻¹
  for (let i = 0; i < N; i++) for (let j = i; j < N; j++) { let s = I[i][j]; for (let k = 0; k < i; k++) s -= U[k][i] * U[k][j]; U[i][j] = i === j ? Math.sqrt(s) : s / U[i][i]; }
  return { w, N, run(steps, pass) {
    const W = [...w], Q = [];
    for (let i = 0; i < steps; i++) { Q[i] = Math.max(-7, Math.min(7, Math.round(W[i]))); const err = (W[i] - Q[i]) / U[i][i]; if (pass) for (let j = i + 1; j < N; j++) W[j] -= err * U[i][j]; }
    const d = w.map((v, i) => i < steps ? v - Q[i] : 0); let e = 0; d.forEach((a, i) => d.forEach((b, j) => e += a * H[i][j] * b));
    return { now: W.map((v, i) => i < steps ? Q[i] : v), err: e };
  } };
})();
function strips(m, floor, say) {
  m.innerHTML = `<div class="pop" style="inset:0">${TOY.w.map((v, i) => `<div class="bar" style="left:${i * 50}px;height:380px"><i class="got"></i><i class="want" style="height:${v * 44}px"></i></div>`).join('')}</div>
    <div class="pop" style="inset:0;transform:translateZ(30px)"><div class="sign" style="left:0;top:-14px;width:270px"><span>Rounded alone</span> <b class="a" style="float:right"></b></div><div class="sign" style="left:290px;top:-14px;width:300px"><span>Error passed on, GPTQ</span> <b class="b" style="float:right"></b></div></div>`;
  floor.innerHTML = `<p><label for="wt">Round twelve sample weights, one by one.</label> <span role="status"></span></p><input id="wt" type="range" min="0" max="12" value="0"><div class="slips"><button class="slip" aria-pressed="true" data-p="1">Pass the error on</button><button class="slip" aria-pressed="false" data-p="0">Round each alone</button></div>`;
  let pass = 1; const r = $('input', floor);
  const set = () => {
    const n = +r.value, s = TOY.run(n, pass);
    $$('.bar', m).forEach((b, i) => { b.classList.toggle('done', i < n); $('.got', b).style.height = Math.max(0, s.now[i]) * 44 + 'px'; });
    $('.a', m).textContent = TOY.run(n, 0).err.toFixed(2); $('.b', m).textContent = TOY.run(n, 1).err.toFixed(2);
    $$('.sign', m).forEach((x, i) => { x.style.background = i === +pass ? 'var(--ink)' : '#fff'; x.style.color = i === +pass ? '#fff' : ''; });
    $('span', floor).textContent = `${n} of 12.`; say(pass);
  };
  $$('.slip', floor).forEach(b => b.onclick = () => { pick(floor, b); pass = +b.dataset.p; set(); });
  let t; r.oninput = () => { clearInterval(t); set(); }; set();
  return () => { if (calm.matches) { r.value = 12; return set(); } t = setInterval(() => { if (+r.value >= 12 || !m.isConnected) return clearInterval(t); r.value++; set(); }, 210); };
}

/* 6. src/policy/retraining_policy.py, apply_policy(): retrain only on harmful drift that lasts */
const RULES = [['PSI above 0.25', w => w[0] > .25], ['5+ severe features', w => w[1] >= 5], ['Performance drop 0.01+', w => w[2] >= .01]];
const bad = w => RULES.every(([, f]) => f(w));
function policy(m, floor, say) {
  const CASES = [['A one-off spike', [.08, 1, 0], [.41, 7, .03]], ['Drift that does no harm', [.38, 6, .002], [.39, 6, .002]], ['Harmful drift that lasts', [.31, 5, .012], [.44, 8, .03]]];
  const names = [...RULES.map(r => r[0]), 'Held for 2 windows'];
  m.innerHTML = names.map((t, i) => `<div class="pop" style="inset:0;transform:translateZ(${i * 14}px)"><div class="pp lamp" style="left:${i * 150}px;height:${170 + i * 36}px">${t}<b></b></div></div>`).join('')
    + `<div class="pop" style="inset:0;transform:translateZ(70px)"><div class="sign verdict" style="left:0;top:0" role="status"></div></div>`;
  floor.innerHTML = `<p>Give the policy a sample case.</p><div class="slips">${CASES.map(([t]) => `<button class="slip" aria-pressed="false">${t}</button>`).join('')}</div>`;
  const lamps = $$('.lamp', m), sign = $('.sign', m); let turn = 0;
  async function judge([name, before, now], b) {
    pick(floor, b); const me = ++turn, pass = [...RULES.map(([, f]) => f(now)), bad(before) && bad(now)], go = pass[3];
    say(name, before, now, go); sign.textContent = 'Checking';
    lamps.forEach(l => { l.classList.remove('yes', 'no'); $('b', l).textContent = ''; });
    for (const [i, l] of lamps.entries()) {
      await move(l, [{ transform: 'translateY(0)' }, { transform: 'translateY(-22px)' }, { transform: 'translateY(0)' }], 300, E.out); if (me !== turn) return;
      l.classList.add(pass[i] ? 'yes' : 'no'); $('b', l).textContent = pass[i] ? 'Yes' : 'No';
    }
    sign.textContent = go ? 'Retrain the model' : 'Hold. Keep the model';
  }
  const slips = $$('.slip', floor); slips.forEach((b, i) => b.onclick = () => judge(CASES[i], b));
  return () => judge(CASES[2], slips[2]);
}

const MACHINE = { rag: loop, pentest: stairs, aadhaar: gate, cardiac: scanner, tiny: strips, drift: policy };

/* ================= rooms: every drawer holds a file folder ================= */
const ICON = { shut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM9 5a3 3 0 0 0 6 0"/></svg>' };
const tabs = k => `<nav class="tabs" aria-label="Drawers">${KEYS.map(x => `<a href="#${x}" data-k="${x}" ${x === k ? 'aria-current="page"' : ''} aria-label="${TAB[x]}">${TAB[x]}</a>`).join('')}</nav>`;
let view = null; // the open room: {k, enter, leave, fit, step?}
const scrolls = matchMedia('(max-width:760px),(max-height:640px)'); // small screens: the folder stacks or grows and the room scrolls
const here = { transform: 'none', opacity: 1 }, under = { transform: 'translateY(40%)', opacity: 0 };

/* one rubber stamp each, only with facts already on the site */
const STAMP = { rag: FIVE.rag.lead, pentest: 'Nokia industry-guided, Jul 2026', aadhaar: 'Presented to the national jury, Apr 2026', cardiac: FIVE.cardiac.lead, drift: 'Presented as a research poster' };

function folder(k, cover, right, button) {
  room.innerHTML = `${tabs(k)}<div class="stage"><article class="folder" aria-labelledby="hh"><div class="cover">${cover}</div><div class="right">${right}</div></article></div>
    <div class="lip"><a class="btn" href="#">${ICON.shut}Close drawer</a>${button}</div>`;
  const box = $('.folder', room), lid = $('.cover', room), stamp = $('.stamp', room);
  const shut = () => small.matches ? { transform: 'rotateX(-80deg)', filter: 'brightness(.55)' } : { transform: 'rotateY(88deg)', filter: 'brightness(.55)' };
  const flat = { transform: 'none', filter: 'brightness(1)' };
  return {
    async enter() { // the folder slides up, then its cover swings open on the spine
      if (stamp) stamp.style.opacity = 0;
      lid.style.transform = shut().transform;
      await move(box, [{ transform: 'translateY(70px)', opacity: 0 }, here], 300, E.out);
      await move(lid, [shut(), flat], 560, E.io); lid.style.transform = lid.style.filter = box.style.transform = box.style.opacity = '';
      if (!stamp) return;
      move(stamp, [{ opacity: 0, transform: 'scale(2) rotate(-12deg)' }, { opacity: 1, transform: 'scale(.95) rotate(-2.5deg)', offset: .7 }, { opacity: 1, transform: 'scale(1) rotate(-2.5deg)' }], 340, 'cubic-bezier(.6,0,.8,1)').then(() => stamp.style.opacity = stamp.style.transform = '');
    },
    async leave() {
      await move(lid, [flat, shut()], 200, E.drop);
      await move(box, [here, { transform: 'translateY(110%)', opacity: 0 }], 180, E.drop); box.style.visibility = 'hidden';
    }
  };
}

function projectRoom(k) {
  const f = FIVE[k], nums = k === 'pentest' ? f.nums.slice(0, 2) : f.nums; // Nokia is on the stamp
  const v = folder(k,
    `${STAMP[k] ? `<p class="stamp">${STAMP[k]}</p>` : ''}<h2 id="hh" tabindex="-1">${f.name}</h2>
     <ul class="nums">${nums.map(([n, t]) => `<li><b>${n}</b> <span>${t}</span></li>`).join('')}</ul><p class="stack">${f.stack}</p>`,
    `<div class="paper"><div class="brief"><p class="hook">${f.hook}</p><p class="idea">${f.idea}</p>${f.work ? `<p class="idea work">${f.work}</p>` : ''}${f.math ? `<div class="math">${f.math}</div><div class="novel">${f.novel}</div>` : ''}${f.steps ? `<ol class="journey${f.steps.length > 5 || f.work ? ' two' : ''}">${f.steps.map(t => `<li>${t}</li>`).join('')}</ol>` : ''}<p class="proof">${f.short || f.proof}</p></div>
       <div class="demo" hidden><p class="mini">${f.hook}</p><div class="well"><div class="mach"></div></div><div class="floor"></div></div></div><button class="mark">Try the demo</button>`,
    `<a class="btn" href="${f.repo}">GitHub repo</a>`);
  const paper = $('.paper', room), brief = $('.brief', room), demo = $('.demo', room), well = $('.well', room), mach = $('.mach', room), floor = $('.floor', room), mark = $('.mark', room);
  const start = MACHINE[k](mach, floor, () => {});
  if ($('.sign,.gboard', mach)) { // the machine's signs shrink with it, so the answer is repeated at reading size
    const read = $('p', floor).appendChild(el('<span class="read" aria-hidden="true"></span>'));
    new MutationObserver(() => { read.textContent = $$('.sign,.gboard', mach).map(s => s.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join('. '); }).observe(mach, { subtree: true, childList: true, characterData: true });
  }
  let played = false, on = false, turning = false;
  floor.addEventListener('click', () => { played = true; }, { capture: true });
  const fit = () => { if (on) mach.style.setProperty('--k', Math.min(1.3, well.clientWidth / 610, well.clientHeight / 400)); };
  async function turnPage() { // the bookmark pulls out the next sheet, and puts it back
    on = !on;
    await move(paper, [here, under], 240, E.drop);
    brief.hidden = on; demo.hidden = !on; paper.scrollTop = 0; mark.textContent = on ? 'Back to the file' : 'Try the demo'; fit();
    if (scrolls.matches) { if (on) $('.right', room).scrollIntoView({ block: 'start' }); else room.scrollTop = 0; }
    await move(paper, [under, here], 440, E.out); paper.style.transform = paper.style.opacity = '';
    if (on && !played) { played = true; start(); }
  }
  mark.onclick = async () => { if (turning) return; turning = true; await turnPage(); turning = false; };
  return { ...v, k, fit };
}

/* Awards and About: everything on one page, so nothing is a lone number on an empty sheet */
const part = (s, sel) => $(sel, s)?.innerHTML || '';
const rest = s => [...s.children].filter(c => !c.matches('h4,.when,.fig')).map(c => c.outerHTML).join('');
function pageRoom(k) {
  const R = $$(`.record[data-g=${k}] section`), awards = k === 'awards';
  const cover = awards
    ? `<h2 id="hh" tabindex="-1">${GROUP[k]}</h2><ul class="rosettes">${R.filter(s => $('.fig', s)).map(s => { const [, n, what] = $('.fig', s).textContent.match(/^(Top \d+|\S+) (.+)$/); return `<li><b>${n}<small>${what}</small></b><span>${$('h4', s).textContent.replace(/( National Data)? hackathon/i, '')}</span></li>`; }).join('')}</ul>`
    : `<h2 id="hh" tabindex="-1">${GROUP[k]}</h2><ul class="nums"><li><b>9.51</b> <span>GPA, B.Tech CSE (Hons)</span></li></ul>`;
  const rows = R.map(s => awards
    ? `<section class="row"><div class="res"><strong>${part(s, '.fig')}</strong><small>${part(s, '.when')}</small></div><div><h3>${part(s, 'h4')}</h3>${rest(s)}</div></section>`
    : `<section class="row"><div class="res"><h3>${part(s, 'h4') === 'MITB ACM Student Chapter' ? 'ACM' : part(s, 'h4')}</h3><small>${$('h4', s).textContent === 'Contact' || $('h4', s).textContent === 'Skills' ? '' : part(s, '.when')}</small></div><div>${$('h4', s).textContent === 'Skills'
      ? $$('p:not(.when)', s).map(p => `<ul class="chiplist">${p.textContent.replace(/\.$/, '').split(', ').map(t => `<li>${t}</li>`).join('')}</ul>`).join('')
      : $('h4', s).textContent === 'Contact' ? `<div class="links">${$$('a', s).map(x => x.outerHTML).join('')}</div>` : rest(s)}</div></section>`).join('');
  const v = folder(k, cover, `<div class="paper rows">${rows}</div>`, `<a class="btn" href="https://www.linkedin.com/in/snikitha-vippagunta/">See it on LinkedIn</a>`);
  return { ...v, k, fit() {} };
}

/* Experience: the same folder, with index cards */
function cardsRoom(k) {
  const R = $$(`.record[data-g=${k}] section`);
  const v = folder(k,
    `<h2 id="hh" tabindex="-1">${GROUP[k]}</h2><div class="list">${R.map(s => `<button aria-pressed="false">${$('h4', s).textContent}</button>`).join('')}</div>`,
    `<div class="paper"><div class="card-page"></div></div>`,
    `<a class="btn" href="https://www.linkedin.com/in/snikitha-vippagunta/">See it on LinkedIn</a>`);
  const B = $$('.list button', room), paper = $('.paper', room), page = $('.card-page', room);
  let at = 0;
  const open = (i, slide) => {
    at = i; B.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    page.innerHTML = `<h3>${$('h4', R[i]).textContent}</h3>${[...R[i].children].slice(1).map(c => c.outerHTML).join('')}`; paper.scrollTop = 0;
    if (slide) move(paper, [under, here], 420, E.out).then(() => paper.style.transform = paper.style.opacity = '');
  };
  B.forEach((b, i) => b.onclick = () => open(i, true));
  open(0);
  return { ...v, k, fit() {}, step(d) { if (R[at + d]) { open(at + d, true); B[at].focus(); } } };
}

function swatchRoom() {
  room.innerHTML = `${tabs('swatches')}<h2 class="fanhead" id="hh" tabindex="-1">Other projects</h2><div class="fan"><ol>${REST.map((p, i) => `<li class="chip" style="--cc:${DYES[i % 7][0]};--ci:${DYES[i % 7][1]}"><button>${p.name}</button><div class="more"><h3>${p.name}</h3><p>${p.line}</p>${p.url ? `<a class="btn" href="${p.url}">Open on GitHub</a>` : ''}</div></li>`).join('')}</ol><div class="rivet" aria-hidden="true"></div></div>
    <div class="lip"><a class="btn" href="#">${ICON.shut}Close drawer</a><span style="display:flex;gap:8px"><button class="btn ink" data-d="-1">Previous</button><button class="btn ink" data-d="1">Next</button></span></div>`;
  const fan = $('.fan', room), C = $$('.chip', room); let at = 0;
  const set = (i, focus) => { at = (i + C.length * 9) % C.length; C.forEach((c, j) => { const N = C.length, o = ((j - at + N * 1.5) % N) - N / 2, gap = o && Math.sign(o) * (small.matches ? 1.5 : .95); c.style.setProperty('--o', o + gap); c.style.zIndex = 60 - Math.abs(o); c.style.visibility = Math.abs(o) > 10 ? 'hidden' : ''; c.classList.toggle('on', !o); }); if (focus) $('a', C[at])?.focus({ preventScroll: true }); };
  C.forEach((c, i) => $('button', c).onclick = () => { if (!dragged) set(i, true); });
  $$('[data-d]', room).forEach(b => b.onclick = () => set(at + +b.dataset.d));
  let y0 = null, from = 0, last = 0, dragged = false, wheel = 0;
  fan.onpointerdown = e => { if (e.target.closest('.more')) { if (e.pointerType === 'mouse') return; } y0 = e.clientY; from = last = at; dragged = false; };
  onpointermove = e => { if (y0 === null) return; const d = Math.round((y0 - e.clientY) / 54); if (Math.abs(y0 - e.clientY) > 8) dragged = true; if (from + d !== last) set(last = from + d); };
  onpointerup = onpointercancel = () => { y0 = null; setTimeout(() => dragged = false); };
  fan.onwheel = e => { wheel += e.deltaY; if (Math.abs(wheel) > 46) { set(at + Math.sign(wheel)); wheel = 0; } };
  set(0);
  return { k: 'swatches', fit() { set(at); }, step: d => set(at + d),
    async enter() { set(0); await Promise.all(C.map(c => { const o = parseFloat(c.style.getPropertyValue('--o')) || 0; return Math.abs(o) > 11 ? 0 : move(c, [{ transform: 'rotate(100deg)' }, { transform: getComputedStyle(c).transform }], 900, E.set, 80 + (11 - o) * 22); }).concat(move($('.rivet', room), [{ transform: 'scale(0)' }, { transform: 'none' }], 500, E.set))); C.forEach(c => c.style.transform = ''); },
    async leave() { await Promise.all(C.map(c => { const o = parseFloat(c.style.getPropertyValue('--o')) || 0; return Math.abs(o) > 11 ? 0 : move(c, [{ transform: getComputedStyle(c).transform }, { transform: 'rotate(100deg)' }], 400, E.drop, (11 - o) * 9); })); fan.style.visibility = 'hidden'; } };
}
const build = k => k === 'record' ? cardsRoom(k) : GROUP[k] ? pageRoom(k) : k === 'swatches' ? swatchRoom() : projectRoom(k);

/* ================= one transition: pull the drawer, its front falls, the sheet rises ================= */
const full = () => ({ left: '0px', top: topbar.offsetHeight + 'px', width: innerWidth + 'px', height: innerHeight - topbar.offsetHeight + 'px' });
const px = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
function put(o) { Object.assign(front.style, o); }
const dress = d => { front.innerHTML = $('.slice', d).outerHTML + $('.plate', d).outerHTML; };
const ink = (from, to, ms, delay) => move($('.slice', front), [{ opacity: from }, { opacity: to }], ms, 'linear', delay);
async function openDrawer(k) {
  const d = $('#d-' + k), r = px(d.getBoundingClientRect()), F = full();
  front.dataset.k = room.dataset.k = k; dress(d); put({ ...r, visibility: 'visible', transform: 'none' });
  d.classList.remove('held'); d.style.removeProperty('--pull');
  ink(1, 0, 150);
  await move(front, [{ ...r, transform: 'scale(1)' }, { ...r, transform: 'scale(1.07) translateY(1.5%)' }], 240, E.out);
  await move(front, [{ ...r, transform: 'scale(1.07) translateY(1.5%)' }, { ...F, transform: 'none' }], 480, E.io);
  put(F); room.hidden = false; room.scrollTop = 0; view = build(k); cabinet.inert = true; cabinet.style.visibility = 'hidden';
  await fall();
}
async function fall() {
  const lip = $('.lip', room).offsetHeight, T = 'perspective(1300px) ';
  const e = view.enter.bind(view); hideStage(true);
  const falling = move(front, [{ transform: T + 'rotateX(0deg)', filter: 'brightness(1)' }, { transform: T + 'rotateX(-84deg)', filter: 'brightness(.55)' }], 420, 'cubic-bezier(.4,0,.6,1)').then(() => put({ visibility: 'hidden' }));
  await move(room, [{ opacity: 1 }, { opacity: 1 }], 150); hideStage(false);
  await Promise.all([falling, e()]);
  $('#hh', room).focus({ preventScroll: true });
}
const hideStage = on => { const s = $('.stage,.fan', room); s.style.visibility = on ? 'hidden' : ''; };
async function rise(k) { // the drawer front stands up again
  front.dataset.k = k; dress($('#d-' + k)); $('.slice', front).style.opacity = 0; put({ ...full(), visibility: 'visible' }); const T = 'perspective(1300px) ';
  await move(front, [{ transform: T + 'rotateX(-84deg)', filter: 'brightness(.55)' }, { transform: T + 'rotateX(0deg)', filter: 'brightness(1)' }], 380, E.out); put({ transform: 'none' });
}
async function closeDrawer() {
  const k = view.k; await Promise.all([view.leave(), rise(k)]);
  room.hidden = true; room.innerHTML = ''; view = null; cabinet.inert = false; cabinet.style.visibility = '';
  const d = $('#d-' + k), r = px(d.getBoundingClientRect());
  ink(0, 1, 180, 280);
  await move(front, [{ ...full() }, { ...r }], 460, E.io); put({ visibility: 'hidden' }); d.focus({ preventScroll: true });
}
async function swapDrawer(k) { // the tabs are folders in the same drawer: one goes down, the next comes up
  await view.leave(); room.dataset.k = k; view = build(k); room.scrollTop = 0; await view.enter(); $('#hh', room).focus({ preventScroll: true });
}

async function indexDown(on) {
  if (on === index.classList.contains('down')) return;
  const T = 'perspective(1400px) ', a = { transform: T + 'rotateX(-88deg)', filter: 'brightness(.6)' }, b = { transform: T + 'rotateX(0deg)', filter: 'brightness(1)' };
  if (on) { index.classList.add('down'); index.scrollTop = 0; await move(index, [a, b], 620, E.out); index.style.transform = index.style.filter = ''; index.focus({ preventScroll: true }); }
  else { await move(index, [b, a], 340, E.drop); index.classList.remove('down'); index.style.transform = index.style.filter = ''; $('.top nav a').focus({ preventScroll: true }); }
  (view ? room : cabinet).inert = on;
}

/* ---------- one queue: the address bar says where we are ---------- */
let busy = false, going = '';
const PACE = 1.7; // one knob for how fast drawers move
async function run(job) { if (busy) { if (target() !== going) hurry(); return; } busy = true; going = target(); rate = PACE; try { await job(); } finally { busy = false; rate = PACE; } if (target() !== state()) route(); }
const target = () => { const h = location.hash.slice(1); return h === 'index' || KEYS.includes(h) ? h : ''; };
const state = () => index.classList.contains('down') ? 'index' : view ? view.k : '';
function route() {
  run(async () => {
    const t = target(); if (t === 'index') return indexDown(true);
    if (index.classList.contains('down')) { await indexDown(false); }
    if (t && view && view.k !== t) await swapDrawer(t); else if (t && !view) await openDrawer(t); else if (!t && view) await closeDrawer();
  });
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#"]'); if (!a) return; e.preventDefault();
  const to = a.classList.contains('shut') && view ? '#' + view.k : location.pathname + location.search;
  history.pushState(null, '', to); route();
});
addEventListener('popstate', () => setTimeout(route));
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const typing = e.target.matches('input'), i = view ? KEYS.indexOf(view.k) : -1;
  if (e.key === 'Escape' && state()) { history.pushState(null, '', index.classList.contains('down') && view ? '#' + view.k : location.pathname); return route(); }
  if (typing || state() === 'index') return;
  if (/^[0-9]$/.test(e.key)) return void (location.hash = KEYS[(+e.key + 9) % 10]);
  if (view?.step && /^Arrow/.test(e.key)) { e.preventDefault(); return view.step(/Down|Right/.test(e.key) ? 1 : -1); }
  if (view && /^Arrow(Left|Right)$/.test(e.key)) return void (location.hash = KEYS[(i + (e.key === 'ArrowRight' ? 1 : KEYS.length - 1)) % KEYS.length]);
  if (!view && /^Arrow/.test(e.key)) {
    const D = $$('.drawer'), n = Math.max(0, D.indexOf(document.activeElement)), a = D[n].getBoundingClientRect(), x = a.left + a.width / 2;
    e.preventDefault();
    if (document.activeElement !== D[n]) return D[0].focus();
    if (/Left|Right/.test(e.key)) return D[Math.max(0, Math.min(D.length - 1, n + (e.key === 'ArrowRight' ? 1 : -1)))].focus();
    const down = e.key === 'ArrowDown', off = r => Math.abs(r.top - a.top) * 9 + Math.abs(r.left + r.width / 2 - x);
    D.filter(d => down ? d.getBoundingClientRect().top > a.top + 2 : d.getBoundingClientRect().top < a.top - 2).sort((p, q) => off(p.getBoundingClientRect()) - off(q.getBoundingClientRect()))[0]?.focus();
  }
});

/* ---------- a drawer can be pulled by hand ---------- */
let pull = null;
cabinet.addEventListener('pointerdown', e => { const d = e.target.closest('.drawer'); if (d) pull = { d, y: e.clientY, by: 0 }; });
addEventListener('pointermove', e => { if (!pull) return; pull.by = Math.max(0, e.clientY - pull.y); if (pull.by > 5) { pull.d.classList.add('held'); pull.d.style.setProperty('--pull', Math.min(230, pull.by * 1.5) + 'px'); } });
const letGo = () => { if (!pull) return; const { d, by } = pull; pull = null; d.classList.remove('held'); d.style.removeProperty('--pull'); if (by > 60) location.hash = d.dataset.k; };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

/* ---------- the paper leans a little toward the hand ---------- */
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
  const s = $('.stage', room); if (s && !calm.matches) s.style.perspectiveOrigin = `${50 + (e.clientX / innerWidth - .5) * 34}% ${20 + (e.clientY / innerHeight - .5) * 22}%`;
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layName(); view?.fit(); }, 80); });

/* ---------- opening: one folded sheet unfolds into the cabinet ---------- */
async function unfold() {
  if (calm.matches || target()) return;
  const d = $('#d-pentest'), c = d.getBoundingClientRect();
  const hinge = (n, i) => { const r = n.getBoundingClientRect(), side = Math.abs(r.top - c.top) < 2, ax = side ? 'rotateY' : 'rotateX', deg = side && r.left > c.left ? -94 : 94;
    n.style.transformOrigin = side ? (r.left < c.left ? '100% 50%' : '0 50%') : '50% 0';
    return move(n, [{ transform: `${ax}(${deg}deg)`, filter: 'brightness(.35)', opacity: 0 }, { opacity: 1, offset: .05 }, { transform: `${ax}(0deg)`, filter: 'brightness(1)', opacity: 1 }], 620, 'cubic-bezier(.3,.7,.3,1.06)', 520 + i * 110).then(() => { n.style.transformOrigin = n.style.transform = n.style.filter = n.style.opacity = ''; }); };
  const first = move(d, [{ transform: 'translateZ(-900px) rotateX(38deg) rotateZ(-7deg)', opacity: 0 }, { transform: 'translateZ(160px)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 760, E.out).then(() => { d.style.transform = d.style.opacity = ''; });
  await Promise.all([first, ...$$('.drawer').filter(n => n !== d).map(hinge)]);
}
(async () => {
  cabinet.style.visibility = 'hidden'; await Promise.race([document.fonts.load('900 100px Recursive'), new Promise(r => setTimeout(r, 1500))]);
  layName(); cabinet.style.visibility = '';
  await run(unfold); if (target()) route();
})();
addEventListener('pointerdown', () => { if (busy) hurry(); });
