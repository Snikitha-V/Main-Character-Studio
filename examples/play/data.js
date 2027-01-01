// Every fact on the site lives in this file.
const GH = 'https://github.com/Snikitha-V/';
export const CONTACT = {
  email: 'snikitha.vippagunta2@gmail.com',
  linkedin: 'https://www.linkedin.com/in/snikitha-vippagunta/',
  github: 'https://github.com/Snikitha-V',
};

// The five projects, in order. line: the hook. body: the idea, then the proof. stats: the numbers that pop.
const MAIN = [
  { id: 'hybrid', theme: 'hybrid', repo: 'Java-Based-Hybrid-RAG-Architecture', title: 'Java-Based Hybrid RAG', line: 'Ask anything, and it works out the best way to find the answer.',
    lead: 'Built under the mentorship of ZenOptics’ VP of Software Engineering · Dec 2025 – Jan 2026',
    body: ['Some questions need exact facts, some need meaning, some need both. It reads the intent of each question and routes it to the database, to search, or both. It searches by keyword and by meaning together, ranks the best evidence twice over and answers with its sources.', 'A distributed system of Docker microservices: an intent classifier, hybrid keyword and vector retrieval, diversity re-ranking and a cross-encoder, and Mistral 7B for the answers.'],
    how: ['An intent classifier reads the question and decides what kind it is.', 'It routes it: to the database for exact facts, to search for meaning, or to both.', 'Search looks by keyword and by meaning together.', 'The best evidence is ranked twice: for diversity, then by a cross-encoder.', 'Mistral 7B writes the answer, with its sources.'],
    stats: [['3', 'routes: database, search or both'], ['2x', 'the best evidence is ranked twice over']], tech: 'Java 17, Spring Boot, PostgreSQL, Qdrant, Lucene BM25, ONNX, Docker' },
  { id: 'pentest', theme: 'rooms', flagship: true, repo: 'AgenticAI_PenTesting', title: 'AgenticAI PenTesting', line: 'A team of AI agents that hunts vulnerabilities, checks they are real and shows how to fix them.',
    lead: 'Flagship · Nokia industry-guided · Jul 2026',
    body: ['Security scanners bury teams in noisy, disconnected findings. Here agents take over the whole journey.',
      ['The proof', 'A six-stage agent pipeline, with 2,190 documented findings processed, tested on DVWA and Juice Shop. A full product with a dashboard, roles, an audit log and PDF reports.']],
    how: ['Gather what many scanners report into one picture.', 'Judge how serious each finding is.', 'Test whether it is real, and set false alarms aside.', 'Connect each real finding with related ones.', 'Write the fix.', 'Hand over a report and answer follow-up questions.'],
    stats: [['6', 'stage agent pipeline'], ['2,190', 'documented findings processed']], tech: 'LangGraph, FastAPI, React, PostgreSQL, Redis, Celery, Docker; Semgrep, Trivy, Grype, Bandit, OWASP ZAP, NVD, CVSS' },
  { id: 'uidai', theme: 'uidai', repo: 'security-analytics-on-adhaar-enrollment-data', title: 'UIDAI Security Analytics', line: 'Finding the suspicious needle in millions of identity records.',
    body: ['Turn raw national enrolment data into a risk picture: score every area, flag the unusual patterns and show decision makers where to look first.', ['The proof', 'Built over 5M+ Aadhaar records. Top 15 teams nationally at the UIDAI National Data Hackathon, presented to the national jury (Apr 2026).']],
    how: ['Start from raw national Aadhaar data: enrolments and updates.', 'Score every area for risk.', 'Flag the unusual patterns.', 'Show decision makers where to look first.'],
    stats: [['5M+', 'Aadhaar records'], ['Top 15', 'teams nationally']], tech: 'Python, pandas, NumPy, SciPy, scikit-learn, Plotly, Streamlit' },
  { id: 'cardiac', theme: 'scan', repo: 'CardiacSegmenation', title: 'Cardiac MRI Segmentation', line: 'Teaching AI to read a beating heart.',
    lead: 'Research project · my own attention mechanism, CSFGA',
    body: ['Automatically outline the right ventricle, the heart muscle and the left ventricle in cardiac MRI. The hard parts are the thin, low-contrast structures, so I designed my own attention mechanism for them: CSFGA, Cross-Structure Frequency-Guided Attention. It sharpens faint edges using frequency information and lets each structure’s prediction inform its neighbours.',
      ['The work', 'A full research programme, not one model. 14 architectures head to head: Attention U-Net, nnU-Net, 3D ResUNet, EfficientNet encoders, and layer upon layer of CSFGA variants (frequency edge enhancement, cross-structure gates, residual and wavelet versions, frozen pretrained encoders with trainable CSFGA decoders, ensembles), with the leaders validated by 5-fold cross-validation.'],
      ['The proof', 'Best mean Dice 0.912 on 50 unseen test patients (ACDC, 150 patients). Attention U-Net reaches 0.910 ± 0.006 across 5 folds. Top models meet the target accuracy for every structure. A frozen-encoder CSFGA model does it while training only about a quarter of its 68.9M parameters.']],
    how: ['A cardiac MRI goes in.', 'The model outlines the right ventricle, the heart muscle and the left ventricle.', 'CSFGA sharpens faint edges using frequency information.', 'Each structure’s prediction informs its neighbours.', 'The outlines are scored by Dice overlap on unseen patients.'],
    stats: [['0.912', 'best mean Dice, 50 unseen test patients'], ['14', 'architectures head to head'], ['5-fold', 'cross-validation']], tech: 'PyTorch, EfficientNet, OpenCV, nibabel, albumentations' },
  { id: 'esp32', theme: 'pockets', repo: 'ple-esp32-28.9M', title: 'ESP32 Tiny Language Model', line: 'A 28.9-million-parameter language model, built to fit a chip the size of a thumbnail.',
    body: ['Language models are supposed to need GPUs and gigabytes. This one targets an ESP32-S3 microcontroller: 512KB of fast memory. It fits because most of the model lives in a flash lookup table, fetched only a few rows at a time (Per-Layer Embeddings), and the whole model compresses to 14.9MB at 4-bit.',
      ['My part', 'I trained the model myself on TinyStories on an M1 Pro (validation perplexity 8.91), added GPTQ 4-bit quantisation (12.38 after), verified that the C inference runtime matches PyTorch, and packaged it in Docker running the same inference code as the board.']],
    how: ['Most of the model sits in a lookup table in flash (Per-Layer Embeddings).', 'Only a few rows at a time are fetched into fast memory.', 'The whole model compresses to 14.9MB at 4-bit.', 'The C runtime is verified against PyTorch and runs in Docker with the same code as the board.'],
    stats: [['28.9M', 'parameters'], ['512KB', 'of fast memory on the target chip'], ['14.9MB', 'the whole model at 4-bit']], tech: 'PyTorch, C, GPTQ, Docker', credit: ['Forked from slvDev/esp32-ai', 'https://github.com/slvDev/esp32-ai'] },
];
const POSTER_PROJECT = { id: 'drift', theme: 'bell', repo: 'Data-Drift-Attribution-MLOps', title: 'Data Drift Attribution', line: 'Know why a model is going stale, and retrain only when it matters.',
  body: ['Fraud patterns shift over time. This system spots the shift, explains which signals caused it and decides whether retraining is worth it.', 'Presented as a research poster.'], how: ['PSI spots that the data has shifted.', 'SHAP explains which signals caused it.', 'A retraining rule acts only when the drift is harmful and lasts.'], stats: [['PSI', 'spots the drift'], ['SHAP', 'explains which signals caused it']], tech: 'Python, PSI, SHAP' };
// Listed under awards, never linked.
const PLUTUS = { id: 'plutus', repo: null, name: 'plutus', line: 'A bill-paying agent that knows when not to pay. Built for the webcmd hackathon.' };

const MORE = [
  { id: 'rag', repo: 'self-healing-RAG-for-AI-ML-research', line: 'Answers questions over 1,000+ arXiv papers; a second agent checks for made-up citations.' },
  { id: 'firewall', repo: 'Agent-Action-Firewall', line: 'A policy gateway and investigation console for AI coding agents.' },
  { id: 'pqc', repo: 'PQC', name: 'PQC (QuantumShift)', line: 'A research prototype that finds cryptography in Python code and plans its post-quantum migration.' },
  { id: 'tabs', repo: 'chrome-tab-reaper', name: 'chrome-tab-reaper (Do or Dies)', line: 'A Chrome extension that shows inactive tabs as ghosts you can bring back or close.' },
  { id: 'simpealy', repo: 'SimPEAly', line: 'An OPC UA server simulator that builds its variables from an AutomationML file.' },
  { id: 'checkout', repo: 'PayPal-Hackathon', line: 'A sandbox checkout demo. This repository is a fork.' },
  { id: 'solar', repo: 'Solar-Powered-Homes', line: 'Detects and outlines rooftop solar panels in satellite images.' },
  { id: 'lex', repo: 'lexRAG-India', line: 'Flags risky clauses in Indian contracts and NDAs using retrieval and a local LLM.' },
  { id: 'sepsis', repo: 'Geriatric_sepsis', line: 'A deep learning model for early sepsis prediction in older intensive care patients.' },
  { id: 'lungs', repo: 'non-malignant-pulmonary-clustering', line: 'Groups chest X-rays by similarity without labels, using UMAP and HDBSCAN.' },
  { id: 'tickets', repo: 'Ticketing_System', line: 'A support ticket platform with roles and a fixed ticket lifecycle, in Spring Boot and Next.js.' },
  { id: 'insider', repo: 'Insider-Threat-Anomaly-detection', line: 'Finds unusual user behaviour in login, file, email and web activity data.' },
  { id: 'heart', repo: 'artifact_robust_unet', line: 'Heart MRI segmentation with a U-Net trained on images with added artifacts.' },
  { id: 'heart2', repo: 'artifact_robust_unet2', line: 'Compares U-Net and Attention U-Net on heart MRI scans with artifacts.' },
  { id: 'auth', repo: 'Authentica', line: 'Checks whether a handwritten signature is genuine or forged, using a Siamese network.' },
  { id: 'cifake', repo: 'Riyal-or-Fakeh', line: 'Compares nine models at telling real photos from AI-generated images.' },
  { id: 'retina', repo: 'Diabetic-Retinotherapy', line: 'Classifies diabetic retinopathy severity from retinal images.' },
  { id: 'cloak', repo: 'HARRY-POTTER', line: 'A webcam effect in OpenCV that makes a black cloth look invisible.' },
  { id: 'lost', repo: 'IntelliFind', line: 'A lost-and-found web app.' },
  { id: 'class', repo: 'class-analytics', line: 'A web dashboard for class marks, with charts and custom SQL queries.' },
  { id: 'quiz', repo: 'QuizApp', line: 'Turns pasted text into a three-question multiple-choice quiz.' },
  { id: 'sudofy', repo: 'Sudofy', line: 'A sudoku solver that runs on the web.', live: 'https://sudofy.vercel.app/' },
  { id: 'cine', repo: 'CineFetch', line: 'A command-line tool that lists now-playing, popular, top-rated and upcoming movies.' },
  { id: 'scrape', repo: 'WebScrapingAmazon.com', line: 'A small scraper that reads the title and price from a product page.' },
  { id: 'vaastu', repo: 'Vaastu', line: 'Scores a floor plan by how far each room is from its ideal compass direction.' },
  { id: 'gst', repo: 'GhostSnatch', line: 'Turns GST invoices into sales leads and drafts outreach emails in Hinglish.' },
  { id: 'doodle', repo: 'doodleIRL', line: 'The doodleIRL repository.' },
];
const full = p => ({ name: p.title || p.repo, ...p, url: p.repo && GH + p.repo });
export const FEATURED = MAIN.map(full), POSTER = full(POSTER_PROJECT), REST = MORE.map(full);
export const PROJECTS = [...FEATURED, POSTER, full(PLUTUS), ...REST];
export const project = id => PROJECTS.find(p => p.id === id);

export const WORK = [
  { who: 'Leap Finance', role: 'Software Engineering Intern', when: 'Jul 2026 – present', about: 'Study-abroad startup; the company reports 2M+ students served.', points: [
    'Migrated a course platform covering 250K+ courses and 4,000+ universities across 59 countries (1,800+ partners) to a denormalised PostgreSQL schema, spanning Kotlin/Spring Boot, React and a Python-to-Elasticsearch sync of ~200K course documents.',
    'Cut university data refresh time from 2–3 weeks to 3–5 days with an agent-driven pipeline that scrapes, cleans and normalises data from ~200 university websites, with weekly rolling refreshes.',
    'Built a structured course curriculum editor, country-specific eligibility rules (China, Japan) and a course export API end to end, from API and UI to search sync.',
    'Improved CSV bulk upload for university and course data, and made data-completeness scans faster and more reliable.',
    'Reduced recurring production error noise in the Kotlin/Spring Boot app backend by fixing root causes and reclassifying expected failures: 140+ fixes across 10+ releases in about five weeks.',
    'Improved the RAG assistant that answers students’ study-abroad questions by keeping internal counsellor-intake questions out of student-facing answers.'] },
];
export const INTRO = 'Final-year Computer Science student at Manipal (GPA 9.51), specialising in AI, and Software Engineering Intern at Leap Finance. I build agent pipelines, retrieval systems and the backends that carry them.';
export const BIG = [['250K+', 'courses, 4,000+ universities, 59 countries'], ['3–5 days', 'university data refresh, was 2–3 weeks'], ['140+', 'production fixes across 10+ releases']];
export const AWARDS = [
  ['1st runner-up', 'IBM x AWS hackathon, Aug 2025.'],
  ['2nd runner-up', 'Honeywell hackathon, Sep 2025. SimPEAly, an OPC UA simulator.'],
  ['Top 15 nationally', 'UIDAI National Data Hackathon, Apr 2026.'],
  ['plutus', 'webcmd hackathon. A bill-paying agent that knows when not to pay.'],
  ['Sandbox checkout demo', 'PayPal hackathon.'],
];
export const ALSO = [
  ['B.Tech CSE (Hons)', 'Manipal Institute of Technology, 2023 – 2027. GPA 9.51.'],
  ['Executive Member', 'MITB ACM Student Chapter.'],
];
export const SKILLS = 'Python, Java, SQL, Go, C++, JavaScript, Kotlin. Statistics, feature engineering, evaluation, vision, NLP, SHAP, prompt and harness engineering, multi-agent orchestration. Docker, Git, CI/CD, Jenkins, Linux, REST, AWS, PostgreSQL, Qdrant, Chroma, data pipelines, distributed systems.';
