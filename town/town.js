"use strict";
const NS = "http://www.w3.org/2000/svg";
const svg = document.getElementById("town");
svg.innerHTML = scene(); // fixed markup only
const $ = (s, root = document) => root.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  return n;
};
const html = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const rivalName = w => RIVALS[w]?.name || (w === "all" ? "everyone" : w);

/* ---------- characters ---------- */
const LOOK = {
  loud: `<path d="M-15 0L-10-30h20L15 0z" fill="#ff4f9a"/><path d="M-12-10h24M-10-20h20" stroke="#ffc857" stroke-width="4"/><circle cy="-41" r="12" fill="#c98a63"/>
    <path d="M-12-44q2-14 12-12t12 12q-6-6-12-5t-12 5z" fill="#2a1c2e"/><circle cx="9" cy="-55" r="7" fill="#2a1c2e"/><circle cx="12" cy="-57" r="4" fill="#ffc857"/>`,
  motion: `<path d="M-12 0l2-28h20l2 28h-8l-4-10-4 10z" fill="#ff8a2a"/><circle cx="-14" cy="-20" r="9" fill="#3b2233"/><circle cx="-14" cy="-20" r="3" fill="#cfc4ff"/>
    <circle cy="-40" r="12" fill="#e0a87e"/><path d="M-13-43q3-15 15-13t11 13z" fill="#4a3f7a"/><path d="M8-45l12 2-10 4z" fill="#4a3f7a"/>`,
  play: `<path d="M-13 0l3-28h20l3 28z" fill="#4fc36a"/><path d="M-16-32q2-28 16-28t16 28q-8 8-16 6t-16-6z" fill="#24803d"/><circle cy="-39" r="11" fill="#b97a55"/>
    <path d="M13-20v8" stroke="#3b2233" stroke-width="2"/><circle cx="13" cy="-8" r="5" fill="#ffd25e"/><path d="M-9-24l16 16" stroke="#8a5a3c" stroke-width="4"/>`,
  quiet: `<path d="M-13 0l4-30h18l4 30z" fill="#f2f4fb"/><path d="M-11-30Q0-16 11-30l5 18q-16 10-32 0z" fill="#38c5d6"/><circle cy="-41" r="12" fill="#d7a47f"/>
    <path d="M-13-42q0-17 13-15t13 15q-4-8-13-8t-13 8z" fill="#cfd2de"/><circle cy="-57" r="6" fill="#cfd2de"/><path d="M11-17h9v5a4.500 4.500 0 0 1-9 0zM20-16q5 1 0 6" fill="#fff" stroke="#3b2233" stroke-width="1.500"/>`,
  story: `<path d="M-17 0Q-14-34 0-34T17 0z" fill="#9d6cf0"/><path d="M-9-28L0-2l9-26" fill="#5e35ad"/><circle cy="-41" r="12" fill="#a8704f"/>
    <path d="M-13-40q-4-20 13-19t14 17l5 18-10-12q2-14-9-13t-13 9z" fill="#5e35ad"/><circle cx="-4" cy="-54" r="2.500" fill="#ffe9a8"/><circle cx="6" cy="-52" r="1.800" fill="#ffe9a8"/>`,
};

// Road graph the walkers follow.
const NODES = {
  r0: [62, 540], r1: [200, 558], r2: [455, 556], r3: [652, 572], r4: [800, 578], r5: [1048, 562], r6: [1262, 556], r7: [1428, 558], r8: [1545, 520],
  plaza: [800, 750], south: [800, 790], west: [632, 790], g1: [920, 728], gate: [1330, 738], bank: [1380, 832],
};
for (const id in PLACES) NODES[id] = PLACES[id][2];
const EDGES = ("r0-r1 r1-r2 r2-r3 r3-r4 r4-r5 r5-r6 r6-r7 r7-r8 r0-home-quiet r1-archive r2-loft r3-board r4-plaza r4-well r5-cafe r6-home-loud r7-home-motion r8-home-story " +
  "plaza-well plaza-south g1-house plaza-west west-gallery plaza-g1 g1-bench bench-guardhouse guardhouse-gate gate-bank bank-home-play").split(" ");
const LINKS = {};
for (const e of EDGES) {
  // place ids contain a dash, so split on the known node names
  const a = Object.keys(NODES).find(k => e.startsWith(k + "-") && NODES[e.slice(k.length + 1)]);
  const b = e.slice(a.length + 1);
  (LINKS[a] ||= []).push(b);
  (LINKS[b] ||= []).push(a);
}
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function route(from, to) {
  const best = { [from]: 0 }, prev = {}, open = new Set([from]);
  while (open.size) {
    const u = [...open].reduce((a, b) => (best[a] <= best[b] ? a : b));
    open.delete(u);
    if (u === to) break;
    for (const v of LINKS[u] || []) {
      const d = best[u] + dist(NODES[u], NODES[v]);
      if (best[v] === undefined || d < best[v]) { best[v] = d; prev[v] = u; open.add(v); }
    }
  }
  const path = [to];
  while (path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]);
  return path;
}

const walkers = {};
for (const [who, r] of Object.entries(RIVALS)) {
  const g = el("g", { class: "walker", tabindex: "0", role: "button", "data-who": who });
  g.innerHTML = `<ellipse rx="19" ry="6" fill="#2a1c2e" opacity=".28"/><g class="breathe" style="animation-delay:-${Object.keys(RIVALS).indexOf(who) * .5}s">
    <g stroke="#2a1c2e" stroke-width="1.6" stroke-linejoin="round">${LOOK[who]}</g>
    <g class="blink" fill="#2a1c2e"><circle cx="-4" cy="-41" r="1.900"/><circle cx="5" cy="-41" r="1.900"/></g><path d="M-3-35q3 3 7 0" fill="none" stroke="#2a1c2e" stroke-width="1.500"/></g>
    <g class="name"><rect x="${-r.name.length * 3.8 - 7}" y="7" width="${r.name.length * 7.6 + 14}" height="18" rx="9" fill="${r.dark}"/><text y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${r.name}</text></g>`;
  $("#walkers").append(g);
  walkers[who] = { g, at: "home-" + who, pos: [...NODES["home-" + who]], queue: [], walking: false };
}

function slot(who) {
  // Stand side by side when several share a place; names alternate height so they stay readable.
  const at = walkers[who].at;
  const here = Object.keys(walkers).filter(w => walkers[w].at === at);
  const i = here.indexOf(who);
  return [(i - (here.length - 1) / 2) * 54, here.length > 1 ? (i % 2) * 20 : 0];
}
function draw(who) {
  const w = walkers[who];
  const [dx, dy] = w.walking ? [0, 0] : slot(who);
  w.g.setAttribute("transform", `translate(${w.pos[0] + dx} ${w.pos[1] + dy})`);
  w.g.setAttribute("aria-label", `${RIVALS[who].title}, at ${PLACES[w.at][0]}`);
  const b = w.bubble;
  if (b) b.setAttribute("transform", `translate(${Math.max(130, Math.min(1470, w.pos[0] + dx))} ${w.pos[1] + dy - 64})`);
}
const drawAll = () => Object.keys(walkers).forEach(draw);

function glide(w, who, to) {
  return new Promise(done => {
    const from = [...w.pos], ms = dist(from, to) * 6.5, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / (ms || 1));
      w.pos = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
      draw(who);
      k < 1 && !document.hidden ? requestAnimationFrame(step) : ((w.pos = [...to]), draw(who), done());
    };
    requestAnimationFrame(step);
  });
}

function say(who, text) {
  const w = walkers[who];
  w.bubble?.remove();
  clearTimeout(w.hush);
  const line = clip(text.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim(), 120);
  if (!line) return;
  const open = Object.values(walkers).filter(o => o.bubble);
  if (open.length > 2) { open[0].bubble.remove(); open[0].bubble = null; }
  const g = el("g", {}), inner = el("g", { class: "say" }), fo = el("foreignObject", { x: -125, y: -170, width: 250, height: 170 });
  const box = html("div", { className: "bubblebox" }, html("div", { className: "bubble", textContent: line }));
  box.style.setProperty("--who", RIVALS[who].dark);
  fo.append(box);
  inner.append(fo);
  g.append(inner);
  $("#bubbles").append(g);
  w.bubble = g;
  draw(who);
  w.hush = setTimeout(() => { g.remove(); if (w.bubble === g) w.bubble = null; }, 6500);
}

async function perform(who) {
  const w = walkers[who];
  if (w.busy) return;
  w.busy = true;
  while (w.queue.length) {
    const e = w.queue.shift();
    const target = PLACES[e.place] ? e.place : w.at;
    if (target !== w.at) {
      w.bubble?.remove(); w.bubble = null;
      const path = route(w.at, target);
      w.at = target;
      if (!still.matches && !document.hidden) {
        w.walking = true; w.g.classList.add("walking");
        for (const n of path.slice(1)) await glide(w, who, NODES[n]);
        w.walking = false; w.g.classList.remove("walking");
      }
      w.pos = [...NODES[target]];
      drawAll();
    }
    say(who, e.says || e.did);
    $("#crier").textContent = `${rivalName(who)} at ${PLACES[w.at][0]}: ${e.did}`;
    if (w.queue.length) await new Promise(r => setTimeout(r, still.matches ? 100 : 1600));
  }
  w.busy = false;
}

/* ---------- state ---------- */
let state = { events: [], forum: [], board: {}, checks: [], union: [], entries: {}, docs: [] };
const seen = new Set();
let first = true;

const header = (text, key) => (text.match(new RegExp(`^\\W*${key}\\s*:\\s*(.+)$`, "im")) || [, ""])[1].replace(/\*+/g, "").trim();
const latestUnion = () => {
  const out = {};
  for (const u of [...state.union].sort((a, b) => a.n - b.n)) out[u.who] = u;
  return out;
};

const LAMP = { updating: "#ffc857", checking: "#ffc857", checked: "#8fc7ff", ok: "#4fc36a", broken: "#e0304e", restored: "#c7a0ff" };
const LINE = { updating: "Updating my window.", checked: "My site passes its checks.", ok: "My site is ready.", broken: "Something broke on my site.", restored: "My site is back as it was." };

function paint() {
  // Cards pinned on the Clocktower Board
  const pins = $("#pins");
  pins.replaceChildren();
  Object.keys(RIVALS).forEach((who, i) => {
    if (!state.board[who]) return;
    const x = 592 + (i % 3) * 43, y = 442 + Math.floor(i / 3) * 38;
    pins.append(el("rect", { x, y, width: 36, height: 34, fill: "#fff6da", stroke: RIVALS[who].dark, "stroke-width": 2, transform: `rotate(${i % 2 ? 4 : -4} ${x + 18} ${y + 17})` }),
      el("text", { x: x + 18, y: y + 23, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: RIVALS[who].dark }, RIVALS[who].name[0]),
      el("circle", { cx: x + 18, cy: y + 5, r: 4, fill: RIVALS[who].color }));
  });
  // Gallery windows light up once a site exists
  for (const g of svg.querySelectorAll(".shop")) {
    const who = g.dataset.who, e = state.entries[who] || {};
    const img = $(".shot", g), shutter = $(".shutter", g);
    const lit = e.index;
    shutter.style.display = lit && e.shot ? "none" : "";
    shutter.setAttribute("opacity", lit ? .35 : 1);
    $("rect", g).setAttribute("fill", lit ? "#ffd98a" : "#26183a");
    img.style.display = lit && e.shot ? "" : "none";
    if (lit && e.shot) {
      const src = `/entries/${who}/shot.png?v=${e.shotv}`;
      if (img.getAttribute("href") !== src) img.setAttribute("href", src);
    }
  }
  // The picks wall
  const wall = $("#wall");
  wall.replaceChildren();
  Object.keys(RIVALS).forEach((who, i) => {
    const y = 843 + i * 28;
    const picks = header(state.board[who] || "", "picks");
    wall.append(el("rect", { x: 92, y: y - 15, width: 528, height: 23, rx: 4, fill: "#f4e4c1", transform: `rotate(${(i % 2 ? .35 : -.35)} 356 ${y})` }),
      el("circle", { cx: 104, cy: y - 3, r: 5, fill: RIVALS[who].color, stroke: "#3b2233" }),
      el("text", { x: 116, y: y + 2, "font-size": 14, "font-weight": 700, fill: RIVALS[who].dark }, RIVALS[who].name),
      el("text", { x: 214, y: y + 2, "font-size": 13, fill: "#2a1c2e" }, picks ? clip(picks, 66) : "nothing pinned yet"));
  });
  // The Update Board: one lamp per site
  const u = state.update, lamps = $("#lamps");
  $("#press-head").textContent = u ? u.state : "no update yet";
  lamps.replaceChildren(...Object.keys(RIVALS).flatMap((who, i) => {
    const x = 1222 + i * 24;
    return [el("circle", { cx: x, cy: 870, r: 9, fill: LAMP[u?.sites?.[who]?.state] || "#b9b2c4", stroke: "#3b2233", "stroke-width": 2 }),
      el("text", { x, y: 896, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: RIVALS[who].dark }, RIVALS[who].name[0])];
  }));
  // Who stands with whom
  const stands = latestUnion();
  for (const chair of svg.querySelectorAll(".chair")) {
    const who = chair.dataset.who, slotG = $(".stand", chair);
    slotG.replaceChildren();
    const u = stands[who];
    if (!u) continue;
    const pick = header(u.text, "stands-with").toLowerCase().match(/loud|motion|play|quiet|story/)?.[0];
    if (pick === who) continue; // nobody may stand with their own site
    const r = $("rect", chair), x = +r.getAttribute("x") + 16, y = +r.getAttribute("y");
    const label = pick ? "with " + RIVALS[pick].name : "no vote yet";
    const w = label.length * 6.4 + 12;
    slotG.append(el("path", { d: `M${x} ${y}v-22`, stroke: "#3b2233", "stroke-width": 2 }),
      el("path", { d: `M${x} ${y - 22}h20l-6 7 6 7h-20z`, fill: pick ? RIVALS[pick].color : "#eee", stroke: "#3b2233", "stroke-width": 1.5 }),
      el("rect", { x: x - w / 2, y: y + 26, width: w, height: 17, rx: 8, fill: pick ? RIVALS[pick].dark : "#555" }),
      el("text", { x, y: y + 39, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#fff" }, label));
  }
}

async function poll() {
  try {
    const next = await (await fetch("/api/state")).json();
    const changed = JSON.stringify({ ...next, now: 0 }) !== JSON.stringify({ ...state, now: 0 });
    // each rival speaks up when their own site changes state
    const news = first ? [] : Object.entries(next.update?.sites || {}).filter(([w, s]) => walkers[w] && s.state !== state.update?.sites?.[w]?.state);
    state = next;
    if (changed || first) paint();
    for (const [w, s] of news) if (LINE[s.state] && !walkers[w].busy) say(w, LINE[s.state]);
    const fresh = state.events.filter(e => !seen.has(e.id));
    fresh.forEach(e => seen.add(e.id));
    const posts = state.forum.filter(p => !seen.has(p.id));
    posts.forEach(p => seen.add(p.id));
    if (first) {
      for (const e of fresh) if (PLACES[e.place]) walkers[e.who].at = e.place;
      for (const w of Object.values(walkers)) w.pos = [...NODES[w.at]];
      drawAll();
      first = false;
    } else {
      for (const e of fresh) { walkers[e.who].queue.push(e); perform(e.who); }
      for (const p of posts) if (walkers[p.from] && !walkers[p.from].busy) say(p.from, `To ${rivalName(p.to)}: ${p.text}`);
    }
  } catch { /* the town keeps its last picture if the server blinks */ }
  setTimeout(poll, 2500);
}

// Between events, the town murmurs real quotes, one at a time.
let turn = 0;
setInterval(() => {
  const quotes = [...state.events.filter(e => e.says).map(e => [e.who, e.says]),
    ...state.forum.filter(p => walkers[p.from]).map(p => [p.from, `To ${rivalName(p.to)}: ${p.text}`])];
  if (!quotes.length || document.hidden || Object.values(walkers).some(w => w.busy || w.bubble)) return;
  const [who, text] = quotes[(turn++ * 7) % quotes.length];
  say(who, text);
}, 4000);

/* ---------- clock ---------- */
function tick() {
  const now = new Date(), left = Math.max(0, new Date(now.getFullYear() + 1, 0, 1) - now);
  const p = n => String(n).padStart(2, "0");
  const s = Math.floor(left / 1000);
  $("#countdown").textContent = `${Math.floor(s / 86400)}d ${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
  const turnTo = (id, deg) => $(id).setAttribute("transform", `rotate(${deg} 800 236)`);
  turnTo("#hand-s", now.getSeconds() * 6);
  turnTo("#hand-m", now.getMinutes() * 6);
  turnTo("#hand-h", (now.getHours() % 12) * 30 + now.getMinutes() / 2);
}
tick();
setInterval(tick, 1000);

/* ---------- drawers: every building opens to real files ---------- */
function markdown(text, base) {
  const box = html("div", { className: "doc" });
  let list = null;
  const safe = url => {
    try {
      const u = new URL(url, location.origin + base);
      return ["http:", "https:", "mailto:"].includes(u.protocol) ? u : null;
    } catch { return null; }
  };
  const inline = (node, line) => {
    for (const part of line.split(/(!?\[[^\]]*\]\([^)\s]+\)|\*\*[^*]+\*\*|https?:\/\/[^\s)>\]]+)/)) {
      const m = part.match(/^(!?)\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (m) {
        const u = safe(m[3]);
        if (u && m[1] && u.origin === location.origin) node.append(html("img", { src: u.href, alt: m[2] }));
        else if (u && !m[1]) node.append(html("a", { href: u.href, textContent: m[2], target: "_blank", rel: "noopener" }));
        else node.append(part);
      } else if (/^\*\*.+\*\*$/.test(part)) node.append(html("strong", { textContent: part.slice(2, -2) }));
      else if (/^https?:/.test(part)) node.append(html("a", { href: part, textContent: part, target: "_blank", rel: "noopener" }));
      else node.append(part);
    }
    return node;
  };
  for (const line of text.split("\n")) {
    const item = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)/), head = line.match(/^#{1,6}\s+(.*)/);
    if (item) { if (!list) box.append((list = html("ul"))); list.append(inline(html("li"), item[1])); continue; }
    list = null;
    if (head) box.append(inline(html("h3"), head[1]));
    else if (line.trim()) box.append(inline(html("p"), line));
  }
  return box;
}
const fold = (title, content, open) => html("details", { open: !!open }, html("summary", { textContent: title }), content);
const link = (href, text) => html("a", { href, textContent: text, target: "_blank", rel: "noopener" });
const fileDoc = (path) => {
  const box = html("div", { textContent: "Opening the file." });
  fetch(path).then(r => (r.ok ? r.text() : Promise.reject())).then(t => box.replaceChildren(markdown(t, path), link(path, "Open the raw file")))
    .catch(() => (box.textContent = "That file could not be opened."));
  return box;
};
const none = text => html("p", { textContent: text });

function footprints(filter) {
  const rows = state.events.filter(filter).slice(-12).reverse().map(e => {
    const li = html("li", {}, html("b", { textContent: rivalName(e.who) + " " }), e.did);
    if (e.says) li.append(html("br"), `“${e.says}”`);
    if (/^\/?(arena|entries)\//.test(e.link)) li.append(" ", link("/" + e.link.replace(/^\//, ""), "See it"));
    li.style.setProperty("--who", RIVALS[e.who].color);
    return li;
  });
  return rows.length ? fold("Footprints here", html("ul", { className: "steps" }, ...rows), true) : none("No footprints yet.");
}
const cardFold = (who, open) => state.board[who] ? fold(`${RIVALS[who].name}’s card`, markdown(state.board[who], `/arena/board/${who}.md`), open) : null;
const entryFold = who => {
  const e = state.entries[who] || { files: [] };
  if (!e.files.length) return null;
  const body = html("div", {}, html("ul", {}, ...e.files.map(f => html("li", {}, link(`/entries/${who}/${encodeURIComponent(f)}`, f)))));
  if (e.shot) body.prepend(html("div", { className: "doc" }, html("img", { src: `/entries/${who}/shot.png?v=${e.shotv}`, alt: `${RIVALS[who].name}’s site` })));
  return fold(`${RIVALS[who].name}’s folder`, body);
};
const each = f => Object.keys(RIVALS).map(f).filter(Boolean);
const orNone = (items, text) => (items.length ? items : [none(text)]);

function updateBoard() {
  const u = state.update;
  const ask = none("To change the sites, tell Claude Code in this folder what is new, for example: “Update my portfolio: I won …”. To undo the latest one: “Roll back the last update”.");
  if (!u) return [none("No update yet."), ask];
  const sites = each(w => {
    const s = u.sites?.[w];
    if (!s) return null;
    const body = html("div", { className: "doc" }, html("p", { textContent: s.note || "No notes." }), html("p", {}, link(`/entries/${w}/`, "Open the site")));
    if (s.stamp) body.append(html("img", { src: `/arena/shots/update/${w}-desk.png?v=${u.started}-${s.stamp}`, alt: `${RIVALS[w].name}’s site at the last check` }));
    return fold(`${RIVALS[w].name}: ${s.state}`, body, s.state === "broken");
  });
  return [html("p", {}, html("b", { textContent: u.request }), ` (${u.state})`), ...sites, ask];
}

const DRAWERS = {
  press: updateBoard,
  archive: () => orNone(state.docs.map(d => fold(d, fileDoc("/arena/" + d))), "The drawers are empty."),
  loft: () => orNone(each(entryFold), "No designs up here yet."),
  cafe: () => orNone(each(entryFold), "No code yet. The espresso machine is warming."),
  board: () => orNone(each(w => cardFold(w)), "Nothing pinned yet."),
  picks: () => orNone(each(w => cardFold(w)), "Nobody has picked a project yet."),
  well: () => orNone([...state.forum].reverse().map(p => fold(`${rivalName(p.from)} to ${rivalName(p.to)}`, markdown(p.text, "/arena/forum/" + p.id), true)), "The well is quiet."),
  gallery: () => orNone(each(w => state.entries[w]?.index && html("p", {}, link(`/entries/${w}/`, `Walk into ${RIVALS[w].name}’s site`))), "All five windows are still shuttered."),
  bench: () => orNone(state.checks.map(c => fold(`${rivalName(c.from)} tests ${rivalName(c.on)}`, markdown(c.text, "/arena/checks/" + c.id))), "The bench is clear. Nothing tested yet."),
  guardhouse: () => orNone(state.checks.map(c => fold(`${rivalName(c.from)}’s ledger on ${rivalName(c.on)}`, markdown(c.text, "/arena/checks/" + c.id))), "The ledger is blank."),
  house: () => orNone([...state.union].sort((a, b) => b.n - a.n || a.who.localeCompare(b.who))
    .map(u => fold(`${rivalName(u.who)}, ${u.n ? "gathering " + u.n : "first position"}`, markdown(u.text, "/arena/union/" + u.id))), "Five empty chairs and a good fire."),
};

const drawer = $("#drawer");
function openDrawer(id) {
  const who = id.startsWith("home-") ? id.slice(5) : null;
  const [title, mood] = id === "picks" ? ["Who picked what", "Pinned from each rival’s card."] : PLACES[id];
  $("#drawer-title").textContent = title;
  $("#drawer-mood").textContent = mood;
  const body = who
    ? [none(RIVALS[who].title + "."), cardFold(who, true), entryFold(who), footprints(e => e.who === who)].filter(Boolean)
    : [...DRAWERS[id](), ...(id === "picks" ? [] : [footprints(e => e.place === id)])];
  $("#drawer-body").replaceChildren(...body);
  drawer.showModal();
  drawer.scrollTop = 0;
}
function activate(target) {
  const walker = target.closest(".walker"), shop = target.closest(".shop"), p = target.closest(".place");
  if (walker) openDrawer("home-" + walker.dataset.who);
  else if (shop && state.entries[shop.dataset.who]?.index) window.open(`/entries/${shop.dataset.who}/`, "_blank", "noopener");
  else if (p) openDrawer(p.dataset.id);
}
svg.addEventListener("click", e => activate(e.target));
svg.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(e.target); }
});
drawer.addEventListener("click", e => e.target === drawer && drawer.close());

// On narrow screens, start at the clocktower.
const scroll = $("#scroll");
scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2;
if (still.matches) svg.pauseAnimations();
drawAll();
poll();
