// The Scenic Route: the main stops, in order: intro, experience, five projects, research, awards, other projects, hello.
// Coordinates live in a 1000 x 800 box. A leg is an SVG path continuing from the last point, or a list of points.
const GH = 'https://github.com/Snikitha-V/';
const arc = (cx, cy, r0, r1, a0, a1) => {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 5)), out = [];
  for (let i = 1; i <= n; i++) {
    const k = i / n, a = (a0 + (a1 - a0) * k) * Math.PI / 180, r = r0 + (r1 - r0) * k;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
};
const curve = (a, b, c, d) => Array.from({ length: 14 }, (_, i) => { const t = (i + 1) / 14, u = 1 - t; return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
const on = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];

// The name, written as one road without lifting the pencil.
const NAME = (() => {
  const S = [[-2600, 440], [-700, 440], [-300, 436], [-120, 430], [0, 400], [80, 300], [150, 180], [185, 85], [165, 30], [110, 40], [85, 110], [120, 190], [185, 260], [200, 340], [150, 405], [80, 410], [60, 370], [110, 350], [200, 385], [250, 370]];
  const n = x => [[x, 300], [x + 28, 225], [x + 44, 235], [x + 42, 320], [x + 40, 408], [x + 52, 330], [x + 90, 240], [x + 128, 232], [x + 138, 290], [x + 136, 360], [x + 160, 405], [x + 200, 380]];
  const i = x => [[x, 300], [x + 28, 222], [x + 38, 240], [x + 34, 330], [x + 50, 400], [x + 80, 400], [x + 110, 360]];
  const k = x => [[x, 270], [x + 45, 130], [x + 62, 50], [x + 40, 25], [x + 18, 80], [x + 14, 220], [x + 12, 408], [x + 28, 320], [x + 75, 240], [x + 112, 250], [x + 95, 305], [x + 45, 318], [x + 80, 345], [x + 112, 400], [x + 150, 400], [x + 178, 360]];
  const t = x => [[x, 280], [x + 36, 150], [x + 48, 95], [x + 50, 180], [x + 44, 320], [x + 60, 400], [x + 92, 400], [x + 122, 360]];
  const h = x => [[x, 270], [x + 45, 130], [x + 62, 50], [x + 40, 25], [x + 18, 80], [x + 14, 220], [x + 12, 408], [x + 26, 325], [x + 64, 240], [x + 102, 232], [x + 114, 290], [x + 112, 360], [x + 138, 405], [x + 176, 385]];
  const a = x => [[x + 30, 300], [x + 110, 240], [x + 80, 218], [x + 22, 250], [x, 330], [x + 30, 402], [x + 80, 385], [x + 112, 300], [x + 122, 235], [x + 118, 320], [x + 130, 392], [x + 175, 412], [x + 260, 425], [x + 480, 432], [x + 1200, 440]];
  return [...S, ...n(262), ...i(480), ...k(605), ...i(800), ...t(925), ...h(1062), ...a(1262)];
})();

/* ---- drift: a PSI computed from the two curves on screen ---- */
const DRIFT = { mu: 440, sd: 92, base: 640, amp: 330 };
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const driftY = (x, shift) => DRIFT.base - DRIFT.amp * gauss(x, DRIFT.mu + shift, DRIFT.sd + shift * .12);
function psi(shift) {
  let total = 0; const p = [], q = [];
  for (let b = 0; b < 10; b++) {
    let a = 0, c = 0;
    for (let k = 0; k < 12; k++) { const x = 160 + (b + k / 12) * 68; a += gauss(x, DRIFT.mu, DRIFT.sd); c += gauss(x, DRIFT.mu + shift, DRIFT.sd + shift * .12) * DRIFT.sd / (DRIFT.sd + shift * .12); }
    p.push(a); q.push(c);
  }
  const sp = p.reduce((a, b) => a + b), sq = q.reduce((a, b) => a + b);
  for (let b = 0; b < 10; b++) { const e = Math.max(p[b] / sp, 1e-3), a = Math.max(q[b] / sq, 1e-3); total += (a - e) * Math.log(a / e); }
  return total;
}
const hill = shift => { const pts = []; for (let x = 150; x <= 860; x += 10) pts.push([x, driftY(x, shift)]); return pts; };
function driftRun(label, w1, w2, retrain, matters) {
  return {
    label, windows: [w1, w2], retrain, from: [60, -700],
    legs: [
      { d: 'L 60,480 C 60,600 70,640 150,640', name: 'Detect drift with PSI', text: 'New data is compared with the original data, shown as the dashed curve. PSI measures how far it has moved.', node: 'base' },
      { hill: true, name: 'Explain it with SHAP', text: 'SHAP shows which features caused the drift.', node: 'w1', at: .5 },
      { d: 'L 900,640', name: retrain ? 'Retrain' : 'Do not retrain', text: matters, node: 'out', stamp: retrain ? 'Retrain' : 'No retrain' },
    ], tail: 'L 2200,640',
  };
}

const ring = [500, 420], RR = 235;
const joinCW = 'L 150,-60 C 150,90 300,185 500,185';
const SKILLS = [
  'Python, Java, SQL, Go, C++, JavaScript, Kotlin.',
  'Statistics, feature engineering, evaluation, vision, NLP, SHAP, prompt and harness engineering, multi-agent orchestration.',
  'Docker, Git, CI/CD, Jenkins, Linux, REST, AWS, PostgreSQL, Qdrant, Chroma, data pipelines, distributed systems.',
];
const STOPS = [
  {
    id: 'home', title: 'Snikitha', full: true, box: [1560, 520], spline: NAME, passenger: 'star', hour: 0,
    pal: { g: '#F3B136', ink: '#2B174B', b: ['#F9C75B', '#E99A28', '#F2875B', '#F9C75B', '#F6BB48'], leaf: '#C98A1C', road: '#2B174B', line: '#FFF3D6', sun: [-.9, .35], lamp: 0 },
  },
  {
    id: 'leap-finance', title: 'Leap Finance', passenger: 'page', kind: 'leap',
    hook: 'Software Engineering Intern at Leap Finance, July 2026 to present.',
    idea: 'Leap Finance is a study-abroad startup; the company reports 2M+ students served. My work spans the course platform, the university data pipeline, production reliability and the assistant that answers students.',
    nums: [['2–3 weeks to 3–5 days', 'university data refresh'], ['250K+', 'courses on the migrated platform'], ['140+', 'production fixes']],
    pal: { g: '#E9683F', ink: '#2A0F33', b: ['#F28760', '#D5532C', '#F7B24A', '#F28760', '#DE5C34'], leaf: '#B9431F', road: '#35133F', line: '#FFEBCB', sun: [-1.1, .45], lamp: 0 },
    areas: [
      ['University data, end to end', 'Owned ingestion from live university sites into production. An agent-driven pipeline scrapes, cleans and normalises data from ~200 university websites, running 24/7 with weekly rolling refreshes, and cut refresh time from 2–3 weeks to 3–5 days.'],
      ['Course platform at scale', 'Migrated a platform of 250K+ courses and 4,000+ universities across 59 countries (1,800+ partners) to a denormalised PostgreSQL schema. The work spanned the Kotlin/Spring Boot backend, the React frontend and a Python-to-Elasticsearch sync of ~200K course documents.'],
      ['Course management tools', 'Built a structured course curriculum editor, eligibility rules for China and Japan and a course export API, from API and UI to search sync. Also improved CSV bulk upload and made data-completeness scans faster and more reliable.'],
      ['Production reliability', 'Traced concurrency, async and input-validation bugs to their root causes and reclassified expected failures: 140+ fixes across 10+ releases in about five weeks, cutting recurring error noise in the Kotlin/Spring Boot app backend.'],
      ['Student counselling assistant', "Improved the RAG assistant that answers students' study-abroad questions, filtering internal counsellor-intake questions out of student-facing answers."],
    ],
    runs: [
      { label: 'Course platform', from: [150, -700], passenger: 'brick', nodes: { a0: ['PostgreSQL', on(...ring, RR, 0), 'r'], a1: ['Kotlin/Spring Boot', on(...ring, RR, 90), 'b'], a2: ['React', on(...ring, RR, 180), 'l'], a3: ['Elasticsearch', on(...ring, RR, 270), 't'] },
        legs: [
          { pre: joinCW, d: arc(...ring, RR, RR, -90, 0), name: 'A denormalised PostgreSQL schema', text: 'Migrated a course platform covering 250K+ courses and 4,000+ universities across 59 countries (1,800+ partners). Its data moved to a denormalised PostgreSQL schema.', node: 'a0' },
          { d: arc(...ring, RR, RR, 0, 90), name: 'Kotlin/Spring Boot', text: 'The migration carried through the Kotlin/Spring Boot backend, moving its flows onto the optimised schema.', node: 'a1' },
          { d: arc(...ring, RR, RR, 90, 180), name: 'React', text: 'The React frontend moved with it, so its flows run on the new schema too.', node: 'a2' },
          { d: arc(...ring, RR, RR, 180, 270), name: 'Python-to-Elasticsearch sync', text: 'A Python-to-Elasticsearch sync keeps search in step, covering ~200K course documents.', node: 'a3' },
        ], tail: 'C 700,185 780,60 1050,40 L 2200,40' },
      { label: 'Data refresh', from: [150, -700], sundial: true, nodes: { a0: ['~200 websites', on(...ring, RR, 0), 'r'], a1: ['Scrape', on(...ring, RR, 90), 'b'], a2: ['Clean, normalise', on(...ring, RR, 180), 'l'], a3: ['3–5 days', on(...ring, RR, 270), 't'] },
        legs: [
          { pre: joinCW, d: arc(...ring, RR, RR, -90, 0), name: '~200 university websites', text: 'Owned university data ingestion end to end, starting at about 200 live university websites.', node: 'a0' },
          { d: arc(...ring, RR, RR - 4, 0, 90), name: 'Scrape', text: 'An agent-driven pipeline runs scrapers against the live sites and collects the data.', node: 'a1' },
          { d: arc(...ring, RR - 4, RR - 8, 90, 180), name: 'Clean and normalise', text: 'What comes back is cleaned and normalised before it lands in denormalised central tables.', node: 'a2' },
          { d: arc(...ring, RR - 8, RR - 12, 180, 270), name: '2–3 weeks cut to 3–5 days', text: 'University data refresh time fell from weeks to days with the new pipeline.', node: 'a3' },
          { d: arc(...ring, RR - 12, RR, 270, 630), fast: true, name: 'Weekly rolling refreshes', text: 'Ingestion is automated 24/7 into production, with weekly rolling refreshes.', node: 'a3' },
        ], tail: 'C 700,185 780,60 1050,40 L 2200,40' },
      { label: 'Course tools', from: [150, -700], passenger: 'brick', nodes: { a0: ['Curriculum editor', on(...ring, RR, 0), 'r'], a1: ['Eligibility rules', on(...ring, RR, 90), 'b'], a2: ['Export API', on(...ring, RR, 180), 'l'], a3: ['Upload and scans', on(...ring, RR, 270), 't'] },
        legs: [
          { pre: joinCW, d: arc(...ring, RR, RR, -90, 0), name: 'Course curriculum editor', text: 'Built a structured editor end to end, from API and UI to search sync.', node: 'a0' },
          { d: arc(...ring, RR, RR, 0, 90), name: 'Eligibility rules', text: 'Built country-specific eligibility rules for China and Japan, from API and UI through to search sync.', node: 'a1' },
          { d: arc(...ring, RR, RR, 90, 180), name: 'Course export API', text: 'Built an API that exports course data, delivered end to end like the editor and the eligibility rules.', node: 'a2' },
          { d: arc(...ring, RR, RR, 180, 270), name: 'CSV upload and data scans', text: 'Improved CSV bulk upload for university and course data, and made data-completeness scans faster and more reliable.', node: 'a3' },
        ], tail: 'C 700,185 780,60 1050,40 L 2200,40' },
      { label: 'Production errors', from: [850, -700], passenger: 'bug', nodes: { a3: ['Recurring errors', on(...ring, RR, 270), 't'], a2: ['Root causes', on(...ring, RR, 180), 'l'], a1: ['Expected failures', on(...ring, RR, 90), 'b'], a0: ['140+ fixes', on(...ring, RR, 0), 'r'] },
        legs: [
          { pre: 'L 850,-60 C 850,90 700,185 500,185', d: [[499, 185]], name: 'Recurring error noise', text: 'Reduced recurring production error noise in the Kotlin/Spring Boot app backend. The work started from the errors that kept coming back.', node: 'a3' },
          { d: arc(...ring, RR, RR, -90, -180), name: 'Fix root causes', text: 'Traced concurrency, async and input-validation bugs to their root causes and fixed them there.', node: 'a2' },
          { d: arc(...ring, RR, RR, -180, -270), name: 'Reclassify expected failures', text: 'Failures that are expected were reclassified, so they no longer add to the noise.', node: 'a1' },
          { d: arc(...ring, RR, RR, -270, -360), name: '140+ fixes', text: 'Across 10+ releases in about five weeks.', node: 'a0' },
        ], tail: 'L 736,380 C 740,200 860,130 1050,130 L 2200,130' },
      { label: 'RAG assistant', from: [150, -700], passenger: 'answer', nodes: { a0: ['Assistant', on(...ring, RR, 0), 'r'], a1: ['Filter', on(...ring, RR, 90), 'b'], a2: ['Student', on(...ring, RR, 180), 'l'], x: ['Counsellor intake', [500, 440], 't'] }, siding: true,
        legs: [
          { pre: joinCW, d: arc(...ring, RR, RR, -90, 0), name: 'RAG assistant', text: "A RAG counselling assistant that answers students' study-abroad questions. I worked on making its answers cleaner.", node: 'a0' },
          { d: arc(...ring, RR, RR, 0, 90), name: 'Filter', text: 'A filter keeps internal counsellor-intake questions from getting into answers.', node: 'a1' },
          { d: arc(...ring, RR, RR, 90, 180), name: 'Student-facing answer', text: 'Students get an answer meant for them, without the internal counsellor questions.', node: 'a2' },
        ], tail: arc(...ring, RR, RR, 180, 270).concat([[640, 170], [780, 110], [1050, 40], [2200, 40]]) },
    ],
  },
  {
    id: 'hybrid-rag', title: 'Java-Based Hybrid RAG Architecture', passenger: 'q', kind: 'hybrid', repo: 'Java-Based-Hybrid-RAG-Architecture',
    badge: "Built under the mentorship of ZenOptics' VP of Software Engineering, Dec 2025 to Jan 2026",
    hook: 'Ask anything, and it works out the best way to find the answer.',
    idea: 'Some questions need exact facts, some need meaning, some need both. It reads the intent of each question and routes it to the database, to search, or both; searches by keyword and by meaning together; ranks the best evidence twice over; and answers with its sources.',
    proof: 'A distributed system of Docker microservices: intent classifier, hybrid keyword and vector retrieval, diversity re-ranking and a cross-encoder, Mistral 7B for answers.',
    stack: 'Java 17, Spring Boot, PostgreSQL, Qdrant, Lucene BM25, ONNX, Docker',
    pal: { g: '#B72F62', ink: '#FFF1DC', b: ['#CB4A7A', '#9E2352', '#F0784F', '#C43C6E', '#A92A59'], leaf: '#861B45', road: '#3A0F33', line: '#FFE3A1', sun: [-1.3, .5], lamp: .12 },
    roads: ['M 500,90 C 500,150 670,170 670,275 C 670,390 500,370 500,460'],
    runs: [
      { label: 'How it answers', from: [500, -700],
        nodes: { ask: ['Read intent', [500, 90], 'r'], dense: ['By meaning: Qdrant', [330, 275], 'l'], bm: ['By keyword: BM25', [670, 275], 'r'], rank: ['Rank the evidence', [500, 460], 'r'], ans: ['Answer + sources', [760, 700], 't'] },
        legs: [
          { d: 'L 500,90', name: 'Understand the question', text: 'An intent classifier routes each question to the database, to search, or to both.', node: 'ask' },
          { d: 'C 500,150 330,170 330,275', name: 'Search both ways at once', text: 'Keyword search and meaning search run together.', node: 'dense', twin: 'M 500,90 C 500,150 670,170 670,275' },
          { d: 'C 330,390 500,370 500,460', name: 'Rank it twice over', text: 'Diversity re-ranking, then a cross-encoder, so the strongest evidence leads.', node: 'rank', twin: 'M 670,275 C 670,390 500,370 500,460' },
          { d: 'C 500,620 580,700 760,700', name: 'Answer with sources', text: 'Mistral 7B writes the answer, with its sources.', node: 'ans' },
        ], tail: 'L 2200,700' },
      { label: 'When it needs exact facts', from: [500, -700],
        nodes: { ask: ['Read intent', [500, 90], 'r'], sql: ['Database: PostgreSQL', [140, 350], 'r'], ans: ['Answer + sources', [760, 700], 't'] },
        legs: [
          { d: 'L 500,90', name: 'Understand the question', text: 'The classifier sees that this one needs exact facts.', node: 'ask' },
          { d: 'C 420,130 140,150 140,350', name: 'Go to the database', text: 'The question is routed to PostgreSQL.', node: 'sql' },
          { d: 'C 140,600 300,700 500,700 L 760,700', name: 'Answer with sources', text: 'The answer comes back with its sources.', node: 'ans' },
        ], tail: 'L 2200,700' },
    ],
  },
  {
    id: 'pentesting', title: 'AgenticAI PenTesting', flagship: true, passenger: 'bug', kind: 'pen', repo: 'AgenticAI_PenTesting',
    hook: 'A team of AI agents that hunts vulnerabilities, checks they are real and shows how to fix them.',
    idea: 'Security scanners bury teams in noisy, disconnected findings. Here agents take over the whole journey: they gather what many scanners report into one picture, judge how serious each finding is, test whether it is real, set false alarms aside, write the fix, answer follow-up questions and hand over a report.',
    nums: [['2,190', 'documented findings processed'], ['6', 'stage agent pipeline']],
    proof: 'Nokia industry-guided, July 2026. Tested on DVWA and Juice Shop. A full product with dashboard, roles, audit log and PDF reports.',
    stack: 'LangGraph, FastAPI, React, PostgreSQL, Redis, Celery, Docker; Semgrep, Trivy, Grype, Bandit, OWASP ZAP, NVD, CVSS',
    pal: { g: '#3A3FA3', ink: '#FFF1DC', b: ['#5257B9', '#2E338C', '#F2894F', '#4449AE', '#343994'], leaf: '#242876', road: '#14143F', line: '#FFD66B', sun: [-1.6, .5], lamp: .45 },
    roads: ['M 870,150 C 760,150 720,290 600,290 C 470,290 330,300 330,420'],
    runs: [
      { label: 'A real finding', from: [130, -700],
        nodes: { gather: ['1 Gather', [330, 150], 't'], judge: ['2 Judge', [600, 150], 't'], test: ['3 Test', [870, 150], 't'], skip: ['False alarms skip ahead', [600, 290], 't'], link: ['4 Connect', [870, 420], 'b'], fix: ['5 Fix', [600, 420], 'b'], report: ['6 Report', [330, 420], 'l'], ask: ['Ask it', [330, 690], 't'] },
        legs: [
          { d: 'L 130,-20 C 130,100 200,150 330,150', name: 'Gather', text: 'What many scanners report becomes one picture.', node: 'gather' },
          { d: 'L 600,150', name: 'Judge', text: 'An agent judges how serious each finding is.', node: 'judge' },
          { d: 'L 870,150', name: 'Test', text: 'Is it real? A false alarm takes the flyover straight to the report.', node: 'test' },
          { d: 'C 1010,150 1010,420 870,420', name: 'Connect', text: 'A real finding gets context from what has been seen before.', node: 'link' },
          { d: 'L 600,420', name: 'Fix', text: 'An agent writes the fix.', node: 'fix' },
          { d: 'L 330,420', name: 'Report', text: 'The findings and their fixes are handed over as a report.', node: 'report' },
          { d: 'C 180,420 180,690 330,690', name: 'Then ask follow-ups', text: 'Have a question about a finding? Ask, and it answers.', node: 'ask' },
        ], tail: 'L 2200,690' },
      { label: 'A false alarm', from: [130, -700],
        nodes: { gather: ['1 Gather', [330, 150], 't'], judge: ['2 Judge', [600, 150], 't'], test: ['3 Test', [870, 150], 't'], skip: ['False alarm', [600, 290], 't'], report: ['6 Report', [330, 420], 'b'] },
        legs: [
          { d: 'L 130,-20 C 130,100 200,150 330,150', name: 'Gather', text: 'Scanner findings arrive as one picture.', node: 'gather' },
          { d: 'L 600,150', name: 'Judge', text: 'An agent judges how serious it is.', node: 'judge' },
          { d: 'L 870,150', name: 'Test', text: 'The test says it is not real.', node: 'test' },
          { d: 'C 760,150 720,290 600,290', name: 'Take the flyover', text: 'A false alarm is set aside. No fix is written for it.', node: 'skip' },
          { d: 'C 470,290 330,300 330,420', name: 'Straight to the report', text: 'It goes directly to reporting, past Connect and Fix.', node: 'report' },
        ], tail: 'C 180,420 180,690 330,690 L 2200,690' },
      { label: 'Tested and shipped', from: [130, -700],
        nodes: { gather: ['DVWA', [330, 150], 't'], judge: ['Juice Shop', [600, 150], 't'], test: ['Dashboard and roles', [870, 150], 't'], link: ['Audit log', [870, 420], 'b'], report: ['PDF reports', [330, 420], 'b'] },
        legs: [
          { d: 'L 130,-20 C 130,100 200,150 330,150', name: 'Tested on DVWA', text: 'The pipeline was tested on DVWA.', node: 'gather' },
          { d: 'L 600,150', name: 'Tested on Juice Shop', text: 'And on Juice Shop. Across both, 2,190 documented findings processed.', node: 'judge' },
          { d: 'L 870,150', name: 'Dashboard and roles', text: 'It is a full product, with a dashboard and roles.', node: 'test' },
          { d: 'C 1010,150 1010,420 870,420', name: 'Audit log', text: 'An audit log comes with it.', node: 'link' },
          { d: 'L 330,420', name: 'PDF reports', text: 'And it hands over PDF reports.', node: 'report' },
        ], tail: 'C 180,420 180,690 330,690 L 2200,690' },
    ],
  },
  {
    id: 'aadhaar-analytics', title: 'Security Analytics on Aadhaar Enrolment Data', passenger: 'card', repo: 'security-analytics-on-adhaar-enrollment-data',
    hook: 'Finding the suspicious needle in millions of identity records.',
    idea: 'We turned raw national enrolment data into a risk picture: every area gets a score from 0 to 10, built from five signals, unusual patterns are flagged and decision makers see where to look first.',
    formula: ['Risk = 0.30 × Enrolment velocity + 0.25 × Update velocity + 0.20 × Demographic anomaly + 0.15 × Geographic outlier + 0.10 × Temporal spike'],
    areas: [
      ['Enrolment velocity: 30%', 'How fast new registrations arrive in a PIN code, against the national median.'],
      ['Update velocity: 25%', 'How often details such as name and address change, against the national median.'],
      ['Demographic anomaly: 20%', 'Z-scores on child, update and biometric re-capture ratios show which PIN codes look unlike the rest.'],
      ['Geographic outlier: 15%', 'How far a PIN code strays from its district and state averages.'],
      ['Temporal spike: 10%', 'Sudden bursts, more than two standard deviations above the 7-day moving average.'],
    ],
    nums: [['5M+', 'Aadhaar records'], ['Top 15', 'teams nationally']],
    proof: 'Isolation Forest and Z-score analysis give a second check for anomalies. UIDAI National Data Hackathon: presented to the national jury, April 2026.',
    stack: 'Python, pandas, NumPy, SciPy, scikit-learn, Plotly, Streamlit',
    pal: { g: '#F3B136', ink: '#2B174B', b: ['#F9C75B', '#E99A28', '#F2875B', '#F9C75B', '#F6BB48'], leaf: '#C98A1C', road: '#2B174B', line: '#FFF3D6', sun: [-.9, .35], lamp: 0 },
    // fingerprint
    glyph: [[50, 60], [50, 48], [58, 48], [59, 64], [54, 76], [42, 74], [40, 52], [48, 38], [62, 38], [69, 50], [68, 70], [60, 88], [40, 90], [30, 72], [30, 46], [42, 28], [62, 26], [77, 40], [80, 62], [76, 84]],
    runs: [
      { label: 'The five signals', beats: [['Enrolment velocity', '30% of the score: new registrations against the national median.'], ['Update velocity', '25%: how often details change, against the national median.'], ['Demographic anomaly', '20%: ratios that look unlike the rest, found with Z-scores.'], ['Geographic outlier', '15%: distance from district and state averages.'], ['Temporal spike', '10%: sudden bursts against the 7-day moving average.']] },
      { label: 'The pipeline', beats: [['5M+ records', 'Raw national Aadhaar data goes in: enrolments and updates.'], ['Score every area', 'The five signals combine into one score from 0 to 10.'], ['Flag the unusual', 'Unusual patterns are flagged.'], ['Where to look first', 'Decision makers see which areas to check first.']] },
    ],
  },
  {
    id: 'cardiac-segmentation', title: 'Cardiac Segmentation', passenger: 'heart', repo: 'CardiacSegmenation',
    badge: 'Research project',
    hook: 'Teaching AI to read a beating heart.',
    idea: 'Automatically outline the right ventricle, the heart muscle and the left ventricle in cardiac MRI. The hard parts are the thin, low-contrast structures, so I designed my own attention mechanism for them: CSFGA, Cross-Structure Frequency-Guided Attention. It sharpens faint edges using frequency information and lets each structure\'s prediction inform its neighbours.',
    nums: [['0.912', 'best mean Dice, 50 unseen test patients'], ['14', 'architectures head to head'], ['5-fold', 'cross-validation of the leaders']],
    work: 'A full research programme, not one model: Attention U-Net, nnU-Net, 3D ResUNet, EfficientNet encoders, and layer upon layer of CSFGA variants (frequency edge enhancement, cross-structure gates, residual and wavelet versions, frozen pretrained encoders with trainable CSFGA decoders, ensembles), with the leaders validated by 5-fold cross-validation.',
    proof: 'ACDC, 150 patients. Attention U-Net: 0.910 ± 0.006 across 5 folds. Top models meet the target accuracy for every structure. A frozen-encoder CSFGA model does it while training only about a quarter of its 68.9M parameters.',
    stack: 'PyTorch, EfficientNet, OpenCV, nibabel, albumentations',
    pal: { g: '#6A3AA8', ink: '#FFF1DC', b: ['#7F52BC', '#582C92', '#E8648C', '#7446B2', '#5F329B'], leaf: '#472080', road: '#24104A', line: '#FFE08A', sun: [-1.5, .5], lamp: .3 },
    // the heart in cross-section: right ventricle, then the ring of the myocardium, then the left ventricle inside it
    glyph: [[34, 18], [18, 24], [6, 40], [4, 58], [14, 76], [30, 84], [24, 68], [21, 50], [26, 34], [42, 20], [62, 14], [82, 22], [95, 40], [95, 62], [82, 80], [62, 88], [44, 80], [34, 64], [34, 44], [46, 34], [62, 31], [76, 39], [80, 52], [74, 65], [62, 70], [52, 62], [51, 52]],
    cuts: [.31, .7, 1],
    runs: [
      { label: 'CSFGA, my attention', beats: [['Thin, faint structures', 'The hard parts of the scan are thin and low in contrast.'], ['Sharpen with frequency', 'CSFGA uses frequency information to sharpen faint edges.'], ['Structures inform each other', "Each structure's prediction informs its neighbours."]] },
      { label: 'The research', beats: [['14 architectures', 'Attention U-Net, nnU-Net, 3D ResUNet and EfficientNet encoders, head to head.'], ['Layers of CSFGA', 'Residual and wavelet versions, frozen pretrained encoders with trainable CSFGA decoders, ensembles.'], ['5-fold validated', 'The leaders are validated by 5-fold cross-validation.']] },
      { label: 'Results', beats: [['Best Dice 0.912', 'Best mean Dice on 50 unseen test patients.'], ['0.910 ± 0.006', 'Attention U-Net across 5 folds.'], ['Every structure', 'The top models meet the target accuracy for every structure.']] },
    ],
  },
  {
    id: 'tiny-llm', title: '28.9M-Parameter Language Model', passenger: 'token', kind: 'tiny', repo: 'ple-esp32-28.9M',
    credit: ['Forked from slvDev/esp32-ai', 'https://github.com/slvDev/esp32-ai'],
    hook: 'A 28.9-million-parameter language model, built to fit a chip the size of a thumbnail.',
    idea: 'Language models are supposed to need GPUs and gigabytes. This one targets an ESP32-S3 microcontroller: 512KB of fast memory. It fits because most of the model lives in a flash lookup table, fetched only a few rows at a time (Per-Layer Embeddings), and the whole model compresses to 14.9MB at 4-bit.',
    nums: [['28.9M', 'parameters'], ['512KB', 'fast memory on the target chip'], ['14.9MB', 'whole model at 4-bit']],
    work: 'My part: I trained the model on TinyStories on an M1 Pro (validation perplexity 8.91), added GPTQ 4-bit quantisation (12.38 after), verified the C inference runtime matches PyTorch, and packaged it in Docker running the same inference code as the board.',
    stack: 'PyTorch, C, GPTQ, Docker',
    pal: { g: '#2C7A66', ink: '#FFF6E2', b: ['#48947F', '#236553', '#F6A98A', '#3A8772', '#277060'], leaf: '#1A5243', road: '#0F332B', line: '#FFE59A', sun: [1.3, .5], lamp: .2 },
    runs: [{ label: 'How it fits', from: [60, -700], nodes: { f: ['Flash lookup table', [330, 620], 'b'], p: ['A few rows at a time', [560, 375], 'b'], s: ['512KB fast memory', [520, 130], 'b'] },
      legs: [
        { d: 'L 60,480 C 60,580 90,620 200,620 L 780,620', name: 'Keep the bulk in flash', text: 'Most of the model lives in a lookup table in flash (Per-Layer Embeddings).', node: 'f' },
        { d: 'C 990,620 990,375 780,375 L 420,375', name: 'Fetch only a few rows', text: 'Each step pulls just the rows it needs.', node: 'p' },
        { d: 'C 200,375 200,130 420,130 L 640,130', name: 'Fit the budget', text: 'Sized for an ESP32-S3 with 512KB of fast memory. 14.9MB at 4-bit.', node: 's' },
      ], tail: 'C 760,130 800,20 1050,10 L 2200,0' },
      { label: 'How I made it', from: [60, -700], nodes: { f: ['Train on TinyStories', [330, 620], 'b'], p: ['Quantise to 4 bits', [560, 375], 'b'], s: ['Check the C runtime', [520, 130], 'b'] },
      legs: [
        { d: 'L 60,480 C 60,580 90,620 200,620 L 780,620', name: 'Train', text: 'Trained on TinyStories on an M1 Pro. Validation perplexity 8.91.', node: 'f' },
        { d: 'C 990,620 990,375 780,375 L 420,375', name: 'Quantise', text: '4-bit GPTQ quantisation makes the model smaller. Validation perplexity 12.38.', node: 'p' },
        { d: 'C 200,375 200,130 420,130 L 640,130', name: 'Check', text: 'Verified the C runtime matches PyTorch, and packaged it in Docker running the same inference code as the board.', node: 's' },
      ], tail: 'C 760,130 800,20 1050,10 L 2200,0' }],
  },
  {
    id: 'drift-attribution', title: 'Data Drift Attribution MLOps', passenger: 'card', kind: 'drift', repo: 'Data-Drift-Attribution-MLOps',
    badge: 'Research poster',
    hook: 'Know why a model is going stale, and retrain only when it matters.',
    idea: 'Fraud patterns shift over time. This system spots the shift, explains which signals caused it and decides whether retraining is worth it.',
    proof: 'Presented as a research poster. PSI measures the drift and SHAP explains it.',
    pal: { g: '#9C3D2E', ink: '#FFF1DC', b: ['#B34F3B', '#852F24', '#F6B26B', '#A84534', '#8F3628'], leaf: '#6E241C', road: '#3A0F12', line: '#FFE08A', sun: [-1.0, .5], lamp: .45 },
    nodes: { out: ['Decision', [900, 640], 'b'] },
    runs: [
      driftRun('Drift that matters', [150, 7, .03], [170, 8, .04], true, 'The drift matters, so the model is retrained.'),
      driftRun('Drift that does not matter', [130, 6, 0], [130, 6, 0], false, 'The data moved, but the drift does not matter, so the model is not retrained.'),
    ],
  },
  {
    id: 'awards', title: 'Awards and hackathons', short: 'Five hackathons', passenger: 'cup', kind: 'roofs',
    lead: '1st runner-up, 2nd runner-up and a national top 15, across five hackathons.',
    pal: { g: '#F19AA0', ink: '#3A1240', b: ['#F8B7B2', '#E5808C', '#FFD08A', '#F6A9A9', '#EA8D96'], leaf: '#D16F80', road: '#4A1A4E', line: '#FFF3D6', sun: [1.5, .4], lamp: 0 },
    nodes: { r0: ['IBM x AWS', [150, 260], 't'], r1: ['Honeywell', [340, 400], 't'], r2: ['UIDAI', [530, 190], 't'], r3: ['webcmd', [720, 440], 't'], r4: ['PayPal', [900, 610], 't'] },
    runs: [{ label: 'Awards', from: [-20, -700],
      legs: [
        { d: 'L -20,60 C -20,200 20,260 90,260 L 150,260', name: 'IBM x AWS hackathon', text: '1st runner-up, August 2025.', node: 'r0' },
        { d: 'L 205,260 C 250,260 240,400 285,400 L 340,400', name: 'Honeywell hackathon', text: '2nd runner-up, September 2025. SimPEAly, an OPC UA simulator.', node: 'r1', link: ['SimPEAly'] },
        { d: 'L 395,400 C 440,400 430,190 475,190 L 530,190', name: 'UIDAI National Data Hackathon', text: 'Top 15 nationally, April 2026, presented to the national jury.', node: 'r2', link: ['security-analytics-on-adhaar-enrollment-data'] },
        { d: 'L 585,190 C 630,190 620,440 665,440 L 720,440', name: 'webcmd hackathon', text: 'plutus, a bill-paying agent that knows when not to pay.', node: 'r3' },
        { d: 'L 775,440 C 820,440 800,610 850,610 L 900,610', name: 'PayPal hackathon', text: 'Sandbox checkout demo.', node: 'r4', link: ['PayPal-Hackathon', ' (fork)'] },
      ], tail: 'L 2200,610' }],
  },
  {
    id: 'more', title: 'Other projects', passenger: 'compass', kind: 'hub',
    lead: 'The rest of my work. Pick a side street and drive it.',
    pal: { g: '#6A3AA8', ink: '#FFF1DC', b: ['#7F52BC', '#582C92', '#E8648C', '#7446B2', '#5F329B'], leaf: '#472080', road: '#24104A', line: '#FFE08A', sun: [-1.5, .5], lamp: .3 },
    runs: [{ label: 'Side streets', from: [120, -700], legs: [{ d: 'L 120,120 C 120,320 900,200 880,400 C 860,600 300,500 320,660 C 330,720 420,720 500,720', name: 'Side streets', text: 'The rest of my work.', node: '' }], tail: 'L 2200,720' }],
  },
  {
    id: 'hello', title: 'Say hello', passenger: 'star', kind: 'hello',
    lead: 'Education, community, skills and contact.', contact: true,
    pal: { g: '#FFD98C', ink: '#3A1240', b: ['#FFE7B3', '#F9C468', '#F79C8A', '#FFE0A0', '#FBD07A'], leaf: '#E8AE4C', road: '#3A1240', line: '#FFF6E0', sun: [1.8, .35], lamp: 0 },
    runs: [{ label: 'Drive the last bend', from: [610, -700],
      legs: [
        { pre: 'L 610,240', d: arc(500, 400, 110, 110, -12, -352).concat(curve([609, 385], [612, 470], [622, 520], [668, 520]), curve([668, 520], [725, 520], [747, 470], [747, 435])), name: 'Education', text: 'B.Tech CSE (Hons), Manipal Institute of Technology, 2023 to 2027. GPA 9.51.', node: 'a' },
        { d: arc(500, 400, 250, 256, 8, -141), name: 'Community', text: 'Executive Member, MITB ACM Student Chapter.', node: 'b' },
        { d: arc(500, 400, 256, 262, -141, -290), name: 'Skills', text: SKILLS.join(' '), node: 'c' },
      ], tail: 'C 720,600 860,690 1060,690 L 2200,690' }],
  },
];
