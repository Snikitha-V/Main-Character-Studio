// The painted town. All markup here is fixed and trusted; anything from the arena goes in through textContent (town.js).
"use strict";
const RIVALS = {
  loud:   { name: "Rani",         title: "Riot Rani, the maximalist",   color: "#ff4f9a", dark: "#b3215f" },
  motion: { name: "Flip",         title: "Flip, the animator",          color: "#ff8a2a", dark: "#b4530c" },
  play:   { name: "Patch",        title: "Patch, the game maker",       color: "#4fc36a", dark: "#24803d" },
  quiet:  { name: "Ma",           title: "Ma, the minimalist",          color: "#38c5d6", dark: "#137f90" },
  story:  { name: "Scheherazade", title: "Scheherazade, the presenter", color: "#9d6cf0", dark: "#5e35ad" },
};
const PLACES = {
  archive:     ["The Archive", "Dusty ladders, card drawers, one green lamp.", [200, 522]],
  loft:        ["The Lantern Loft", "Attic, paper lanterns, rain on a skylight. Visitors may look, not critique.", [455, 522]],
  board:       ["The Clocktower Board", "A huge board that chimes on every pin.", [652, 560]],
  cafe:        ["The Compile Café", "Hissing espresso, sticky tables, glowing terminals.", [1048, 522]],
  well:        ["The Well", "A stone well where voices echo.", [800, 750]],
  gallery:     ["Gallery Street", "Five lit shop windows.", [330, 790]],
  bench:       ["The Rickety Bench", "Vices, magnifiers, a phone taped to a stick.", [1030, 724]],
  guardhouse:  ["The Guardhouse", "A lantern, a ledger, one creaky gate.", [1215, 748]],
  house:       ["The House of Five Chairs", "A crooked house by a fire. Judge the other four, join a union or not.", [1060, 838]],
  press:       ["The Update Board", "One change, five windows. Nothing is done until all five pass.", [1284, 950]],
  "home-loud":   ["Rani's house", "Above the sweet shop. Painted five colours, soon six.", [1262, 522]],
  "home-motion": ["Flip's projection booth", "The old cinema. Something is always flickering.", [1428, 522]],
  "home-play":   ["Patch's workshop", "Under the bridge. It has a second door.", [1354, 858]],
  "home-quiet":  ["Ma's house", "Narrow, white, behind the Archive. One chair, a very good kettle.", [62, 500]],
  "home-story":  ["Scheherazade's lighthouse", "At the edge of town. One story a night.", [1500, 528]],
};

const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

const win = (x, y, w, h, fill = "url(#lit)", frame = "#3b2233") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w > 30 ? 4 : 2}" fill="${fill}" stroke="${frame}" stroke-width="3"/>
   <path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${frame}" stroke-width="2" fill="none"/>`;
const halo = (x, y, r, c = "url(#halo)") => `<circle class="glow" cx="${x}" cy="${y}" r="${r}" fill="${c}" style="animation-delay:-${(x % 40) / 10}s"/>`;
const smoke = (x, y) => many(4, i => `<circle class="smoke" cx="${x}" cy="${y}" r="9" fill="#e9e4ff" opacity="0" style="animation-delay:${i * 1.25}s"/>`);
const snowRoof = d => `<path d="${d}" fill="#eef1ff" stroke="#c3cbee" stroke-width="2" stroke-linejoin="round"/>`;
const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-8" width="10" height="16" fill="#4a2c2a"/>
  <path d="M0-92L26-52H12L34-24H16L40-4H-40L-16-24H-34L-12-52H-26Z" fill="#1f4a57"/>
  <path d="M0-92L17-64Q0-72-17-64ZM-30-24L-12-33 0-26 14-35 30-24Q0-40-30-24Z" fill="#dfe6ff"/></g>`;
const lantern = (x, y, c, d = 0) => `<g class="sway" style="animation-delay:-${d}s"><path d="M${x} ${y}v12" stroke="#2a1c2e" stroke-width="2"/>
  ${halo(x, y + 23, 22)}<ellipse cx="${x}" cy="${y + 23}" rx="9" ry="12" fill="${c}"/><path d="M${x - 6} ${y + 12}h12M${x - 5} ${y + 34}h10" stroke="#3b2233" stroke-width="3"/></g>`;

function sign(x, y, label) {
  const w = label.length * 8.9 + 26;
  return `<g class="sign"><rect x="${x - w / 2}" y="${y}" width="${w}" height="27" rx="7" fill="#f4e4c1" stroke="#6b3f33" stroke-width="3"/>
    <text x="${x}" y="${y + 19}" text-anchor="middle" font-size="17" font-weight="700" fill="#2a1c2e">${label}</text></g>`;
}
const place = (id, art, sx, sy, label) =>
  `<g class="place" data-id="${id}" tabindex="0" role="button" aria-label="Open ${PLACES[id][0].replace("'", "’")}"><g class="art">${art}</g>${sign(sx, sy, label)}</g>`;

function backdrop() {
  const stars = many(130, () => `<circle class="${rnd() < .4 ? "twinkle" : ""}" cx="${(rnd() * 2600 - 500) | 0}" cy="${(rnd() * 330 - 60) | 0}" r="${(rnd() * 1.5 + .5).toFixed(1)}" fill="#fff" style="animation-delay:-${(rnd() * 3).toFixed(1)}s"/>`);
  return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1236"/><stop offset=".55" stop-color="#39306f"/><stop offset=".82" stop-color="#8a4f85"/><stop offset="1" stop-color="#f0a46b"/></linearGradient>
    <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe3fb"/><stop offset="1" stop-color="#97a2d4"/></linearGradient>
    <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#ff9e45"/></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d5f93"/><stop offset="1" stop-color="#1f3566"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <radialGradient id="green"><stop offset="0" stop-color="#b9ffcf"/><stop offset="1" stop-color="#3ddc84" stop-opacity="0"/></radialGradient>
    <linearGradient id="ray" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff2bd" stop-opacity=".55"/><stop offset="1" stop-color="#fff2bd" stop-opacity="0"/></linearGradient>
  </defs>
  <rect x="-800" y="-600" width="3200" height="1040" fill="url(#sky)"/>
  ${stars}
  ${halo(330, 95, 90)}<path d="M340 50a47 47 0 1 0 34 78a38 38 0 0 1-34-78z" fill="#fff3cf"/>
  <path d="M-800 440V360Q-300 300 40 372Q260 270 520 372Q690 310 880 366Q1110 262 1330 360Q1520 300 1700 350Q2000 320 2400 360V440Z" fill="#4b3a75"/>
  <path d="M-800 440V404Q-200 360 180 410Q420 350 700 412Q980 360 1180 405Q1420 352 1660 408Q2000 380 2400 404V440Z" fill="#6a558f"/>
  <rect x="-800" y="428" width="3200" height="1200" fill="url(#snow)"/>
  ${[[-40,452,.8],[335,448,.75],[352,462,.55],[575,444,.6],[905,458,.9],[935,446,.6],[1160,452,.8],[1348,446,.6],[1508,470,.7],[1585,520,1],[-120,620,1.2],[1680,640,1.3]].map(p => pine(...p)).join("")}
  <!-- river -->
  <path d="M1700 612C1560 640 1420 700 1420 790S1330 930 1300 1100H1520C1540 960 1590 900 1620 830S1660 740 1700 730Z" fill="url(#water)" stroke="#dfe6ff" stroke-width="7"/>
  <g stroke="#a9c8ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7">
    <path class="ripple" stroke-dasharray="14 46" d="M1660 650C1540 690 1460 720 1470 800S1390 930 1370 1010"/>
    <path class="ripple" stroke-dasharray="9 61" d="M1680 690C1570 720 1520 760 1525 820S1450 940 1440 1010" style="animation-duration:7s"/></g>
  <!-- roads -->
  <g fill="none" stroke="#c4b3c6" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".85">
    <path id="road" d="M62 500Q70 560 200 558L455 556L652 572L800 578L1048 562L1262 556L1428 558L1545 520"/>
    <path d="M200 522V558M455 522V556M1048 522V562M1262 522V556M1428 522V558"/>
    <path d="M800 578V750L800 790M800 750L632 790L330 790M920 728Q990 800 1060 838M800 750L920 728L1030 724L1215 748L1330 738Q1390 700 1490 712M1330 738Q1380 850 1445 852"/></g>
  <use href="#road" fill="none" stroke="#f3ecf6" stroke-width="3" stroke-dasharray="2 17" stroke-linecap="round"/>
  <ellipse cx="800" cy="712" rx="118" ry="56" fill="#cdbdd0" stroke="#f3ecf6" stroke-width="5" stroke-dasharray="14 8"/>`;
}

function clocktower() {
  return `<g id="tower">
    <path d="M736 520L748 170H852L864 520Z" fill="#8f5a63" stroke="#3b2233" stroke-width="4"/>
    <path d="M800 170H852L864 520H800Z" fill="#70414f"/>
    ${many(9, i => `<path d="M${750 + (i % 3) * 30} ${392 + (i % 5) * 24}h18" stroke="#b98287" stroke-width="5" stroke-linecap="round"/>`)}
    <path d="M730 172L800 52L870 172Z" fill="#2f4a78" stroke="#3b2233" stroke-width="4"/>
    ${snowRoof("M762 117L800 52L838 117Q820 104 806 118Q790 102 777 118Q770 108 762 117Z")}
    <path d="M800 52V22" stroke="#3b2233" stroke-width="4"/><path class="sway" d="M800 24h30l-8 8 8 8h-30z" fill="#ff4f9a"/>
    <rect x="734" y="166" width="132" height="14" rx="4" fill="#eef1ff"/>
    ${halo(800, 236, 100)}
    <circle cx="800" cy="236" r="52" fill="#fff6da" stroke="#3b2233" stroke-width="7"/>
    ${many(12, i => `<path d="M800 190v${i % 3 ? 5 : 10}" stroke="#3b2233" stroke-width="3" transform="rotate(${i * 30} 800 236)"/>`)}
    <path id="hand-h" d="M800 236V208" stroke="#3b2233" stroke-width="6" stroke-linecap="round"/>
    <path id="hand-m" d="M800 236V194" stroke="#3b2233" stroke-width="4" stroke-linecap="round"/>
    <path id="hand-s" d="M800 246V192" stroke="#d6336c" stroke-width="2"/>
    <circle cx="800" cy="236" r="5" fill="#d6336c"/>
    <path d="M722 302h156l-12 22 12 22H722l12-22z" fill="#b0306a" stroke="#3b2233" stroke-width="3"/>
    <text id="countdown" x="800" y="323" text-anchor="middle" font-size="19" font-weight="700" fill="#fff6da"></text>
    <text x="800" y="340" text-anchor="middle" font-size="12" fill="#ffd9ea">until the New Year</text>
    ${win(785, 364, 30, 40)}
    <path d="M776 520V472a24 24 0 0 1 48 0v48z" fill="#3b2233"/></g>`;
}

function archive() {
  return `<path d="M98 500V360H304V500Z" fill="#a98467" stroke="#3b2233" stroke-width="4"/>
    <path d="M82 362L201 296L320 362Z" fill="#6d4c62" stroke="#3b2233" stroke-width="4"/>
    ${snowRoof("M82 362L201 296L320 362L292 356L201 312L112 356Z")}
    <circle cx="201" cy="340" r="13" fill="url(#lit)" stroke="#3b2233" stroke-width="3"/>
    ${many(4, i => `<rect x="${108 + i * 52}" y="368" width="15" height="132" fill="#e8d5b7" stroke="#3b2233" stroke-width="2"/>`)}
    <rect x="128" y="380" width="28" height="48" fill="#4a2f3d"/>
    ${many(8, i => `<rect x="${130 + (i % 2) * 13}" y="${383 + ((i / 2) | 0) * 11}" width="11" height="9" fill="#c99a62"/>`)}
    <circle class="glow" cx="246" cy="402" r="34" fill="url(#green)"/>${win(232, 380, 28, 48, "#2c5446")}
    <path d="M238 402q8-12 16 0z" fill="#8affb4"/><path d="M246 402v14M240 418h12" stroke="#e8d5b7" stroke-width="2"/>
    <path d="M182 500v-54a19 19 0 0 1 38 0v54z" fill="#4a2f3d"/>
    <path d="M278 500L296 366M298 500L316 366" stroke="#5a3626" stroke-width="5"/>
    ${many(8, i => `<path d="M${281 + i * 2.2} ${484 - i * 16}h20" stroke="#5a3626" stroke-width="4"/>`)}`;
}

function homeQuiet() {
  return `<path d="M36 476V300L66 268L96 300V476Z" fill="#f7f5ef" stroke="#8d8aa6" stroke-width="3"/>
    <path d="M30 304L66 264L102 304" fill="none" stroke="#2f4a78" stroke-width="7" stroke-linecap="round"/>
    ${win(55, 318, 22, 28)}${win(55, 376, 22, 28, "#31406e")}
    <path d="M54 476v-38h24v38z" fill="#38c5d6"/>${smoke(84, 270)}<rect x="80" y="274" width="9" height="20" fill="#8d8aa6"/>`;
}

function loft() {
  return `<path d="M380 500V386H532V500Z" fill="#7d4e57" stroke="#3b2233" stroke-width="4"/>
    <path d="M362 394L456 286L550 394Z" fill="#c0684f" stroke="#3b2233" stroke-width="4"/>
    ${snowRoof("M430 316L456 286L482 316Q468 308 458 318Q446 306 430 316Z")}
    <path d="M466 322L516 379L490 390L446 338Z" fill="#9fd4ff" stroke="#3b2233" stroke-width="4" opacity=".9"/>
    <g fill="#e6e1ff"><ellipse cx="500" cy="262" rx="30" ry="15"/><ellipse cx="524" cy="268" rx="24" ry="12"/><ellipse cx="478" cy="270" rx="20" ry="10"/></g>
    ${many(14, i => `<path class="rain" d="M${470 + (i * 17) % 66} ${280 + (i * 13) % 40}l-3 11" stroke="#bfe3ff" stroke-width="2.5" stroke-linecap="round" style="animation-delay:-${(i % 7) / 10}s"/>`)}
    ${win(398, 408, 34, 40)}${win(482, 408, 34, 40)}
    <path d="M440 500v-48a17 17 0 0 1 34 0v48z" fill="#3b2233"/>
    <path d="M366 396Q456 428 546 396" fill="none" stroke="#2a1c2e" stroke-width="2"/>
    ${lantern(386, 401, "#ff6f61", .2)}${lantern(422, 409, "#ffc857", 1.1)}${lantern(492, 409, "#9d6cf0", 2)}${lantern(526, 401, "#4fc36a", .7)}`;
}

function board() {
  return `<path d="M598 548V424M708 548V424" stroke="#5a3626" stroke-width="10" stroke-linecap="round"/>
    <rect x="582" y="414" width="142" height="104" rx="5" fill="#8a5a3c" stroke="#3b2233" stroke-width="5"/>
    <path d="M572 416L653 388L734 416Z" fill="#2f4a78" stroke="#3b2233" stroke-width="4"/>${snowRoof("M620 399L653 388L686 399Q670 395 660 401Q646 394 620 399Z")}
    <text x="653" y="434" text-anchor="middle" font-size="13" font-weight="700" fill="#ffe9c4">Pin your card</text>
    ${[600, 643, 686].map(x => `<circle cx="${x + 10}" cy="458" r="3" fill="#3b2233"/><circle cx="${x + 10}" cy="500" r="3" fill="#3b2233"/>`).join("")}
    <g id="pins"></g>`;
}

function cafe() {
  return `<path d="M958 500V372H1138V500Z" fill="#3f7d86" stroke="#3b2233" stroke-width="4"/>
    <path d="M946 376L972 330H1124L1150 376Z" fill="#5a3626" stroke="#3b2233" stroke-width="4"/>${snowRoof("M966 340L972 330H1124L1131 342Q1090 336 1060 345Q1020 334 966 340Z")}
    <rect x="1096" y="300" width="18" height="36" fill="#70414f" stroke="#3b2233" stroke-width="3"/>${smoke(1105, 296)}
    ${many(7, i => `<path d="M${958 + i * 25.7} 388h25.7v16a12.8 12.8 0 0 1-25.7 0z" fill="${i % 2 ? "#fff1dc" : "#ef6351"}"/>`)}
    <rect x="970" y="424" width="62" height="52" rx="4" fill="#142b35" stroke="#3b2233" stroke-width="4"/>
    <g class="glow" stroke="#6dffb0" stroke-width="3" stroke-linecap="round"><path d="M978 436h24M984 446h36M978 456h18M990 466h28"/></g>
    ${win(1070, 424, 54, 52)}
    <path d="M1040 500v-72h24v72z" fill="#3b2233"/>
    <circle cx="1124" cy="352" r="17" fill="#fff1dc" stroke="#3b2233" stroke-width="3"/><path d="M1115 348h14v7a7 7 0 0 1-14 0zM1129 350q7 0 0 7" fill="#70414f"/>`;
}

function homeLoud() {
  const c = ["#ff4f9a", "#ffc857", "#38c5d6", "#9d6cf0", "#4fc36a"];
  return `${c.map((f, i) => `<rect x="${1196 + i * 27}" y="340" width="27" height="94" fill="${f}"/>`).join("")}
    <rect x="1196" y="340" width="135" height="94" fill="none" stroke="#3b2233" stroke-width="4"/>
    <path d="M1182 344L1263 282L1346 344Z" fill="#ef6351" stroke="#3b2233" stroke-width="4"/>${snowRoof("M1238 301L1263 282L1289 301Q1274 296 1266 305Q1254 294 1238 301Z")}
    ${win(1214, 362, 32, 40)}${win(1282, 362, 32, 40)}
    <rect x="1190" y="434" width="147" height="66" fill="#fbe3c6" stroke="#3b2233" stroke-width="4"/>
    <path d="M1184 434h159l-8 18h-143z" fill="#b3215f"/>
    ${many(12, i => `<circle cx="${1206 + (i % 6) * 12}" cy="${474 + ((i / 6) | 0) * 12}" r="6" fill="${c[i % 5]}" stroke="#3b2233" stroke-width="1.5"/>`)}
    <path d="M1294 500v-42h26v42z" fill="#3b2233"/>
    <text x="1242" y="447" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">SWEETS</text>`;
}

function homeMotion() {
  return `<path d="M1378 500V346H1486V500Z" fill="#4a3f7a" stroke="#3b2233" stroke-width="4"/>
    <path d="M1372 350Q1432 300 1492 350Z" fill="#ff8a2a" stroke="#3b2233" stroke-width="4"/>
    <path d="M1392 380L1180 190L1150 232Z" fill="#fff2bd" opacity=".09" class="glow"/>
    <circle cx="1400" cy="382" r="16" fill="url(#lit)" stroke="#3b2233" stroke-width="4"/>
    <g><circle cx="1454" cy="382" r="20" fill="#221a3a"/><g><animateTransform attributeName="transform" type="rotate" from="0 1454 382" to="360 1454 382" dur="6s" repeatCount="indefinite"/>
      ${many(4, i => `<circle cx="1454" cy="370" r="5" fill="#cfc4ff" transform="rotate(${i * 90} 1454 382)"/>`)}</g></g>
    <rect x="1372" y="416" width="120" height="30" rx="4" fill="#fff6da" stroke="#3b2233" stroke-width="3"/>
    ${many(9, i => `<circle class="twinkle" cx="${1379 + i * 13.2}" cy="420" r="2.5" fill="#ff8a2a" style="animation-delay:-${i * .2}s"/>`)}
    <text x="1432" y="439" text-anchor="middle" font-size="15" font-weight="700" fill="#3b2233">CINEMA</text>
    <path d="M1416 500v-42h26v42z" fill="#3b2233"/>`;
}

function homeStory() {
  return `<path class="beam" d="M1542 232L1130 150V300Z" fill="url(#ray)"/>
    <path d="M1496 500Q1510 462 1542 468T1600 500Z" fill="#6a558f"/>
    <path d="M1518 480L1528 250H1556L1568 480Z" fill="#fff6ee" stroke="#3b2233" stroke-width="4"/>
    <path d="M1524 334h36l2 34h-40zM1521 406h43l2 34h-47z" fill="#9d6cf0"/>
    <rect x="1520" y="246" width="44" height="9" fill="#3b2233"/>${halo(1542, 232, 46)}
    <rect x="1530" y="218" width="24" height="28" fill="url(#lit)" stroke="#3b2233" stroke-width="3"/>
    <path d="M1524 220L1542 194L1560 220Z" fill="#5e35ad" stroke="#3b2233" stroke-width="3"/>
    <path d="M1533 480v-30a9 9 0 0 1 18 0v30z" fill="#3b2233"/>`;
}

function gallery() {
  return `<rect x="66" y="626" width="540" height="134" rx="6" fill="#59395f" stroke="#3b2233" stroke-width="4"/>
    ${snowRoof("M60 630Q70 612 100 616H580Q612 614 612 630Q560 624 520 632Q440 620 360 633Q270 620 190 632Q120 622 60 630Z")}
    ${Object.entries(RIVALS).map(([who, r], i) => {
      const x = 78 + i * 105;
      return `<g class="shop" data-who="${who}"><path d="M${x - 4} 652h104l-6 16h-92z" fill="${r.color}" stroke="#3b2233" stroke-width="3"/>
        <rect x="${x}" y="672" width="96" height="68" fill="#26183a" stroke="#f4e4c1" stroke-width="4"/>
        <g class="shutter">${many(5, k => `<path d="M${x + 6} ${682 + k * 12}h84" stroke="#4c3b66" stroke-width="5"/>`)}</g>
        <image class="shot" x="${x + 3}" y="675" width="90" height="62" preserveAspectRatio="xMidYMin slice" style="display:none"/>
        <text x="${x + 48}" y="754" text-anchor="middle" font-size="13" font-weight="700" fill="#ffe9c4">${r.name}</text></g>`;
    }).join("")}
    ${[70, 180, 285, 390, 495, 600].map((x, i) => lantern(x, 630, "#ffc857", i * .5)).join("")}`;
}

function well() {
  return `<ellipse class="echo" cx="800" cy="646" rx="50" ry="18" fill="none" stroke="#fff" stroke-width="2" opacity="0"/>
    <ellipse class="echo" cx="800" cy="646" rx="50" ry="18" fill="none" stroke="#fff" stroke-width="2" opacity="0" style="animation-delay:-1.5s"/>
    <path d="M760 650v42q40 20 80 0v-42z" fill="#8e86a8" stroke="#3b2233" stroke-width="4"/>
    <path d="M766 668h20m12 4h24m10-4h12M778 686h24m14-1h18" stroke="#5f587d" stroke-width="3"/>
    <ellipse cx="800" cy="650" rx="40" ry="14" fill="#1c1f4d" stroke="#d8d2ee" stroke-width="7"/>
    <path d="M766 650V592M834 650V592" stroke="#5a3626" stroke-width="7"/>
    <path d="M748 598L800 564L852 598Z" fill="#c0684f" stroke="#3b2233" stroke-width="4"/>${snowRoof("M780 577L800 564L820 577Q808 573 801 581Q792 572 780 577Z")}
    <path d="M766 604h68M800 604v22" stroke="#3b2233" stroke-width="3"/><path d="M790 626h20l-4 15h-12z" fill="#a9744f" stroke="#3b2233" stroke-width="2.5"/>`;
}

function bench() {
  return `<path d="M962 678l140-6 3 14-141 6z" fill="#a9744f" stroke="#3b2233" stroke-width="3"/>
    <path d="M976 692l-8 28M990 691l8 28M1076 686l-9 30M1090 685l9 29" stroke="#5a3626" stroke-width="7" stroke-linecap="round"/>
    <path d="M974 678v-18h26v17M987 660v-9M977 651h20" fill="#6d7694" stroke="#3b2233" stroke-width="3"/>
    <circle cx="1030" cy="654" r="14" fill="#bfe3ff" fill-opacity=".55" stroke="#3b2233" stroke-width="4"/><path d="M1040 664l13 12" stroke="#5a3626" stroke-width="6" stroke-linecap="round"/>
    <path d="M1080 674l6-44" stroke="#5a3626" stroke-width="5"/><rect x="1072" y="592" width="28" height="46" rx="5" fill="#2a1c2e" transform="rotate(7 1086 615)"/>
    <rect class="glow" x="1076" y="598" width="20" height="32" fill="#8fe8ff" transform="rotate(7 1086 615)"/><path d="M1076 634l20 6M1096 632l-20 10" stroke="#e8d5b7" stroke-width="5"/>`;
}

function guardhouse() {
  return `<path d="M1150 720V630H1230V720Z" fill="#7a7f9e" stroke="#3b2233" stroke-width="4"/>
    <path d="M1138 634L1190 588L1242 634Z" fill="#2f4a78" stroke="#3b2233" stroke-width="4"/>${snowRoof("M1170 606L1190 588L1210 606Q1198 602 1191 610Q1182 601 1170 606Z")}
    ${win(1164, 646, 26, 30)}<path d="M1200 720v-50h22v50z" fill="#3b2233"/>
    <path d="M1242 726V648M1330 726V648" stroke="#5a3626" stroke-width="9" stroke-linecap="round"/>
    <g class="sway" style="animation-duration:6s"><path d="M1246 672h80M1246 704h80M1256 668v42M1272 668v42M1288 668v42M1304 668v42M1318 668v42" stroke="#3b2233" stroke-width="4"/></g>
    ${lantern(1242, 640, "#ffc857", .4)}
    <path d="M1150 702l20-4 4 12-20 5z" fill="#f4e4c1" stroke="#3b2233" stroke-width="2"/>`;
}

function homePlay() {
  return `<path d="M1334 736Q1450 652 1580 728V748Q1450 682 1334 752Z" fill="#8a5a3c" stroke="#3b2233" stroke-width="4"/>
    <path d="M1334 718Q1450 634 1580 710" fill="none" stroke="#3b2233" stroke-width="4"/>
    ${[1352, 1392, 1436, 1480, 1524, 1566].map((x, i) => `<path d="M${x} ${[722, 693, 677, 676, 690, 715][i] - 12}v34" stroke="#3b2233" stroke-width="4"/>`).join("")}
    <path d="M1378 850V776Q1440 716 1512 772V850Z" fill="#5b6a55" stroke="#3b2233" stroke-width="4"/>
    <path d="M1398 850v-40a15 15 0 0 1 30 0v40z" fill="#4fc36a" stroke="#3b2233" stroke-width="3"/>
    <path d="M1478 850v-27a9 9 0 0 1 18 0v27z" fill="#3b2233"/>
    ${halo(1455, 800, 30)}<circle cx="1455" cy="800" r="13" fill="url(#lit)" stroke="#3b2233" stroke-width="3"/>
    <text x="1487" y="813" text-anchor="middle" font-size="12" fill="#f4e4c1">?</text>`;
}

function house() {
  const chairs = [[928, 878], [974, 940], [1060, 962], [1146, 940], [1192, 878]];
  return `<g transform="rotate(-4 830 940)"><path d="M748 940V846H900V940Z" fill="#6d4c62" stroke="#3b2233" stroke-width="4"/>
      <path d="M732 852Q800 830 822 778Q850 836 918 852Z" fill="#3f7d86" stroke="#3b2233" stroke-width="4"/>${snowRoof("M796 815L822 778L842 814Q830 808 822 819Q812 808 796 815Z")}
      <rect x="862" y="788" width="18" height="44" fill="#70414f" stroke="#3b2233" stroke-width="3" transform="rotate(9 871 810)"/>${smoke(874, 782)}
      ${win(764, 868, 34, 36)}${win(852, 874, 30, 32)}<path d="M808 940v-52q16-22 34 2l-2 50z" fill="#3b2233"/></g>
    ${halo(1060, 905, 120)}
    ${chairs.map(([x, y], i) => `<g class="chair" data-who="${Object.keys(RIVALS)[i]}">
      <path d="M${x - 13} ${y + 14}v12M${x + 13} ${y + 14}v12" stroke="#3b2233" stroke-width="5"/>
      <rect x="${x - 16}" y="${y - 24}" width="32" height="30" rx="9" fill="${Object.values(RIVALS)[i].color}" stroke="#3b2233" stroke-width="3"/>
      <rect x="${x - 19}" y="${y + 4}" width="38" height="12" rx="5" fill="${Object.values(RIVALS)[i].dark}" stroke="#3b2233" stroke-width="3"/>
      <g class="stand"></g></g>`).join("")}
    <path d="M1036 916l50-12M1036 904l50 12" stroke="#5a3626" stroke-width="9" stroke-linecap="round"/>
    <path class="flame" d="M1060 858q28 30 16 46q-8 12-20 8q-22-8-10-32q4 8 8 8q-4-14 6-30z" fill="#ff7b32"/>
    <path class="flame" d="M1061 880q16 18 6 28q-12 8-17-6q0-10 11-22z" fill="#ffd25e" style="animation-delay:-.25s"/>`;
}

function press() {
  return `<path d="M1236 930V898M1332 930V898" stroke="#5a3626" stroke-width="9" stroke-linecap="round"/>
    <rect x="1216" y="826" width="136" height="80" rx="6" fill="#f4e4c1" stroke="#6b3f33" stroke-width="5"/>
    <text id="press-head" x="1284" y="848" text-anchor="middle" font-size="14" font-weight="700" fill="#2a1c2e"></text>
    <g id="lamps"></g>`;
}

function picksWall() {
  return `<rect x="78" y="818" width="556" height="158" rx="6" fill="#8e4f55" stroke="#3b2233" stroke-width="4"/>
    ${many(48, i => `<path d="M${90 + (i % 8) * 70 + ((i / 8) | 0) % 2 * 30} ${830 + ((i / 8) | 0) * 26}h26" stroke="#a8686a" stroke-width="3" stroke-linecap="round"/>`)}
    ${snowRoof("M70 822Q76 806 110 810H604Q640 808 642 824Q560 816 500 824Q400 812 320 825Q200 812 70 822Z")}
    <g id="wall"></g>`;
}

// Garlands, lamp posts, drifts and the small things that make it somewhere people live.
function dressing() {
  const cols = ["#ff6f91", "#ffd25e", "#6fe3c1", "#8fc7ff", "#c7a0ff"];
  const garland = (x1, y1, x2, y2, sag) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="#2a1c2e" stroke-width="1.5"/>
    ${many(9, i => { const t = (i + 1) / 10, u = 1 - t;
      const x = u * u * x1 + 2 * u * t * (x1 + x2) / 2 + t * t * x2, y = u * u * y1 + 2 * u * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2;
      return `<circle class="twinkle" cx="${x.toFixed(0)}" cy="${(y + 5).toFixed(0)}" r="4.5" fill="${cols[i % 5]}" style="animation-delay:-${(i * .37).toFixed(2)}s"/>`; })}`;
  const lamp = (x, y) => `<path d="M${x} ${y}v-62" stroke="#3b2233" stroke-width="5" stroke-linecap="round"/><path d="M${x - 14} ${y}h28" stroke="#eef1ff" stroke-width="7" stroke-linecap="round"/>
    ${halo(x, y - 68, 30)}<rect x="${x - 7}" y="${y - 78}" width="14" height="18" rx="3" fill="url(#lit)" stroke="#3b2233" stroke-width="3"/><path d="M${x - 11} ${y - 78}L${x} ${y - 90}L${x + 11} ${y - 78}Z" fill="#3b2233"/>`;
  const drift = (x, y, w) => `<path d="M${x - w} ${y}q${w * .6} -${w * .34} ${w} -${w * .12}t${w} ${w * .12}z" fill="#f4f6ff" opacity=".85"/>`;
  const fence = (x, y, n) => `<path d="M${x} ${y - 9}h${n * 14}" stroke="#7b5a63" stroke-width="3"/>${many(n + 1, i => `<path d="M${x + i * 14} ${y}v-18" stroke="#7b5a63" stroke-width="4" stroke-linecap="round"/><circle cx="${x + i * 14}" cy="${y - 19}" r="3" fill="#fff"/>`)}`;
  const tree = `<g transform="translate(676 752)">${halo(0, -48, 62)}<rect x="-6" y="-8" width="12" height="14" fill="#4a2c2a"/>
    <path d="M0-104L24-66H12L32-36H18L40-6H-40L-18-36H-32L-12-66H-24Z" fill="#20585a" stroke="#3b2233" stroke-width="2.500" stroke-linejoin="round"/>
    ${many(16, i => `<circle class="twinkle" cx="${((i * 37) % 44) - 22}" cy="${-14 - ((i * 23) % 70)}" r="3.500" fill="${cols[i % 5]}" style="animation-delay:-${(i * .29).toFixed(2)}s"/>`)}
    <path d="M0-120l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#ffd25e"/></g>`;
  const snowman = `<g transform="translate(712 946)"><ellipse cy="14" rx="30" ry="7" fill="#7f8ac0" opacity=".35"/>
    <circle r="22" cy="-6" fill="#fbfcff" stroke="#8d96c8" stroke-width="2"/><circle r="15" cy="-36" fill="#fbfcff" stroke="#8d96c8" stroke-width="2"/>
    <path d="M-15-28q15 7 30 0l-2 8q-13 5-26 0z" fill="#d6336c"/><path d="M-13-48h26M-8-49v-14h16v14" stroke="#2a1c2e" stroke-width="4" fill="#2a1c2e"/>
    <circle cx="-5" cy="-39" r="2" fill="#2a1c2e"/><circle cx="5" cy="-39" r="2" fill="#2a1c2e"/><path d="M0-35l13 3-13 2z" fill="#ff8a2a"/></g>`;
  const post = `<g transform="translate(892 700)"><path d="M0 0v-52" stroke="#5a3626" stroke-width="6" stroke-linecap="round"/>
    <path d="M-30-52h52l8 8-8 8h-52z" fill="#f4e4c1" stroke="#6b3f33" stroke-width="2.500"/><text x="-4" y="-40" text-anchor="middle" font-size="11" font-weight="700" fill="#2a1c2e">this way</text>
    <path d="M-16 0h32" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;
  return [[120, 938, 60], [700, 862, 70], [1190, 880, 90], [560, 604, 46], [1110, 800, 54], [300, 530, 40], [900, 640, 40], [1290, 930, 50], [760, 988, 80]].map(d => drift(...d)).join("")
    + garland(296, 362, 374, 392, 26) + garland(538, 392, 744, 262, 40) + garland(856, 262, 966, 336, 34) + garland(1128, 336, 1190, 342, 18)
    + garland(1336, 342, 1376, 348, 14)
    + lamp(326, 540) + lamp(560, 544) + lamp(926, 552) + lamp(1360, 542) + lamp(968, 800)
    + fence(140, 612, 9) + fence(1160, 790, 6) + fence(560, 1000, 8) + tree + snowman + post
    + `<g fill="#7f8ac0" opacity=".45">${many(14, i => `<ellipse cx="${344 + i * 19}" cy="${600 + (i % 2) * 9 + i * 1.5}" rx="3" ry="4.5" transform="rotate(75 ${344 + i * 19} ${600 + (i % 2) * 9 + i * 1.5})"/>`)}</g>`
    + many(46, i => `<rect class="${i % 3 ? "" : "twinkle"}" x="${(20 + rnd() * 1560) | 0}" y="${(392 + rnd() * 34) | 0}" width="4" height="5" fill="#ffd98a" opacity=".8" style="animation-delay:-${(rnd() * 3).toFixed(1)}s"/>`);
}

function scene() {
  const flakes = many(70, i => {
    const d = 9 + rnd() * 12;
    return `<circle class="flake" cx="${(rnd() * 1800 - 120) | 0}" cy="0" r="${(rnd() * 2 + 1).toFixed(1)}" fill="#fff" opacity="${(rnd() * .5 + .35).toFixed(2)}" style="animation-duration:${d.toFixed(1)}s;animation-delay:-${(rnd() * d).toFixed(1)}s"/>`;
  });
  return backdrop() + dressing()
    + place("home-story", homeStory(), 1522, 146, "Lighthouse")
    + place("home-quiet", homeQuiet(), 66, 236, "Ma’s house")
    + place("archive", archive(), 201, 272, "The Archive")
    + place("loft", loft(), 424, 236, "Lantern Loft")
    + place("cafe", cafe(), 1048, 296, "Compile Café")
    + place("home-loud", homeLoud(), 1263, 250, "Rani’s house")
    + place("home-motion", homeMotion(), 1432, 296, "Flip’s booth")
    + clocktower()
    + place("board", board(), 653, 360, "Clocktower Board")
    + place("well", well(), 800, 528, "The Well")
    + place("gallery", gallery(), 336, 588, "Gallery Street")
    + place("bench", bench(), 1018, 612, "Rickety Bench")
    + place("guardhouse", guardhouse(), 1196, 554, "Guardhouse")
    + place("home-play", homePlay(), 1476, 862, "Patch’s workshop")
    + place("house", house(), 828, 950, "House of Five Chairs")
    + place("press", press(), 1284, 792, "Update Board")
    + `<g class="place" data-id="picks" tabindex="0" role="button" aria-label="Open the picks wall"><g class="art">${picksWall()}</g>${sign(356, 804, "Who picked what")}</g>`
    + pine(690, 990, 1.1) + pine(30, 990, 1.4) + pine(1250, 1000, 1.2) + pine(1590, 1010, 1.3)
    + `<g id="walkers"></g><g id="bubbles"></g><g pointer-events="none">${flakes}</g>
       <g transform="rotate(-2 1170 80)" pointer-events="none"><path d="M1060 0v48M1280 0v48" stroke="#8a6a55" stroke-width="3"/>
         <rect x="1020" y="44" width="300" height="70" rx="10" fill="#6b3f33" stroke="#3b2233" stroke-width="4"/>
         ${snowRoof("M1016 50Q1020 36 1050 40H1296Q1322 38 1324 52Q1270 44 1230 52Q1170 40 1110 52Q1060 44 1016 50Z")}
         <text x="1170" y="92" text-anchor="middle" font-size="25" font-weight="700" fill="#f4e4c1">Main Character Studio</text></g>`;
}
