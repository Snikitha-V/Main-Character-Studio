#!/usr/bin/env node
// Guard rails for a portfolio update: snapshot, check every site, gate, roll back. Progress goes to
// arena/update.json, which the town draws on the Update Board.
//   node tools/update.js start "what changed"
//   node tools/update.js mark <who> <state> [note]
//   node tools/update.js check [--has TEXT]... [--gone TEXT]...
//   node tools/update.js done
//   node tools/update.js rollback
// Your facts and sites are ignored by the project's git (so they never reach a public repo). Updates are
// tracked in a private local history, .history/, which is never pushed.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

process.chdir(path.join(__dirname, '..'));
const FILE = 'arena/update.json';
const CONTENT = ['arena/facts.md', 'arena/content.md', 'arena/linkedin.md', 'entries'].filter(p => fs.existsSync(p));
const SITES = fs.readdirSync('entries').filter(w => fs.existsSync(`entries/${w}/index.html`));
const PORT = process.env.TOWN_PORT || 8787;

const HISTORY = '.history';
const git = (...a) => execFileSync('git', [`--git-dir=${HISTORY}`, '--work-tree=.', '-c', 'user.name=portfolio', '-c', 'user.email=portfolio@localhost',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' }).trim();
// -f because .gitignore lists these files; --others without --exclude-standard sees new ones for the same reason
const others = p => git('ls-files', '--others', '--exclude=.DS_Store', '--', p);
const add = paths => git('add', '-f', '--', ...paths, ':(exclude,glob)**/.DS_Store');
const die = msg => { console.error(msg); process.exit(1); };
const load = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : die('No update started. Run: node tools/update.js start "..."'));
const save = u => fs.writeFileSync(FILE, JSON.stringify(u, null, 1));
// Known limit: hashes tracked diffs plus new file names; edits inside a brand-new file after `check` go unnoticed
const stamp = (u, w) => crypto.createHash('sha1')
  .update(git('diff', u.base, '--', `entries/${w}`) + others(`entries/${w}`)).digest('hex');
const changed = (u, w) => !!(git('diff', '--name-only', u.base, '--', `entries/${w}`) || others(`entries/${w}`));
const source = w => fs.readdirSync(`entries/${w}`).filter(f => /\.(html|js)$/.test(f))
  .map(f => fs.readFileSync(`entries/${w}/${f}`, 'utf8')).join('\n')
  .replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/&amp;/g, '&');

async function inspect(browser, who) {
  const bad = new Set();
  for (const [view, opts] of Object.entries({
    desk: { viewport: { width: 1280, height: 800 } },
    phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    calm: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' },
  })) {
    const page = await browser.newPage(opts);
    page.on('pageerror', e => bad.add(`${view}: ${e.message}`));
    page.on('console', m => m.type() === 'error' && bad.add(`${view}: ${m.text()}`));
    page.on('requestfailed', r => bad.add(`${view}: failed ${new URL(r.url()).pathname}`));
    page.on('response', r => r.status() >= 400 && bad.add(`${view}: ${r.status()} ${new URL(r.url()).pathname}`));
    try {
      await page.goto(`http://127.0.0.1:${PORT}/entries/${who}/`);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `arena/shots/update/${who}-${view}.png` });
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad.add(`${view}: sideways overflow`);
      for (const key of ['ArrowDown', 'ArrowRight', 'Space', 'Escape']) { await page.keyboard.press(key); await page.waitForTimeout(250); }
      await page.mouse.wheel(0, 900);
      await page.waitForTimeout(600);
    } catch (e) { bad.add(`${view}: ${e.message.split('\n')[0]}`); }
    await page.close();
  }
  return [...bad];
}

const commands = {
  start(request) {
    if (!request) die('Say what changed: start "..."');
    if (fs.existsSync(FILE) && !['done', 'rolled back'].includes(load().state)) die('An update is still open. Finish it (done) or undo it (rollback) first.');
    if (!fs.existsSync(HISTORY)) git('init', '-q');
    add([...CONTENT, 'arena/checks']); // snapshot what rollback will restore, hand edits included
    git('commit', '-q', '--allow-empty', '-m', `before: ${request}`);
    save({ request, state: 'editing', base: git('rev-parse', 'HEAD'), started: Date.now(),
      sites: Object.fromEntries(SITES.map(w => [w, { state: 'waiting', note: '' }])) });
    console.log('Started. Sites:', SITES.join(' '));
  },
  mark(who, state, note = '') {
    const u = load();
    if (!u.sites[who] || !state) die(`mark <${SITES.join('|')}> <state> [note]`);
    u.sites[who] = { ...u.sites[who], state, note };
    save(u);
  },
  async check(...args) {
    const want = { '--has': [], '--gone': [] };
    for (let i = 0; i < args.length; i += 2) (want[args[i]] || die(`unknown option ${args[i]}`)).push(args[i + 1] || die(`${args[i]} needs text`));
    const u = load();
    const { chromium } = require('./node_modules/playwright');
    fs.mkdirSync('arena/shots/update', { recursive: true });
    const browser = await chromium.launch();
    u.state = 'checking';
    for (const who of SITES) {
      const prev = u.sites[who];
      u.sites[who] = { ...prev, state: 'checking', note: '' };
      save(u);
      const text = source(who);
      const bad = [...want['--has'].filter(t => !text.includes(t)).map(t => `missing "${t}"`),
        ...want['--gone'].filter(t => text.includes(t)).map(t => `still says "${t}"`),
        ...await inspect(browser, who)];
      const now = stamp(u, who); // `at`: when this exact code was first checked; a verdict must be newer
      u.sites[who] = { state: bad.length ? 'broken' : 'checked', note: bad.slice(0, 3).join('; '), stamp: now, at: prev.stamp === now ? prev.at : Date.now() };
      save(u);
      console.log(who, bad.length ? `BROKEN\n  ${bad.join('\n  ')}` : 'ok');
    }
    await browser.close();
    if (SITES.some(w => u.sites[w].state === 'broken')) { u.state = 'broken'; save(u); process.exit(1); }
    u.state = 'checked';
    save(u);
    console.log('Screenshots in arena/shots/update/. Look at them, then run the Warden on changed sites.');
  },
  done() {
    const u = load();
    if (u.state === 'done' || u.state === 'rolled back') die(`Nothing to finish: the update is ${u.state}.`);
    const blockers = [];
    for (const w of SITES) {
      const s = u.sites[w];
      if (!['checked', 'ok'].includes(s.state)) blockers.push(`${w}: ${s.state} ${s.note}`);
      else if (s.stamp !== stamp(u, w)) blockers.push(`${w}: edited after its check, run check again`);
      else if (changed(u, w)) {
        const report = `arena/checks/warden-on-${w}.md`;
        const fresh = fs.existsSync(report) && fs.statSync(report).mtimeMs > s.at;
        const verdict = fresh && [...fs.readFileSync(report, 'utf8').matchAll(/PRODUCTION READY:\**\s*(YES|NO)\b/g)].pop();
        if (!verdict) blockers.push(`${w}: no Warden verdict for this update (warden: recheck ${w})`);
        else if (verdict[1] !== 'YES') {
          blockers.push(`${w}: Warden says NO-SHIP, see ${report}`);
          u.sites[w] = { ...s, state: 'broken', note: `Warden says NO-SHIP, see ${report}` };
          u.state = 'broken';
          save(u);
        }
      }
    }
    if (blockers.length) die(`Not done:\n  ${blockers.join('\n  ')}`);
    for (const w of SITES) u.sites[w] = { ...u.sites[w], state: 'ok', note: changed(u, w) ? 'updated' : 'unchanged' };
    const paths = [...CONTENT, 'arena/checks'];
    add(paths);
    if (git('diff', '--cached', '--name-only', '--', ...paths)) {
      git('commit', '-m', `update: ${u.request}`, '--', ...paths);
      u.commit = git('rev-parse', 'HEAD');
    }
    u.state = 'done';
    save(u);
    console.log('Done', u.commit || '(nothing changed)');
  },
  rollback() {
    const u = load();
    if (u.state === 'rolled back') die('Already rolled back.');
    if (u.commit) git('revert', '--no-edit', u.commit);
    else if (u.state !== 'done') {
      const paths = [...CONTENT, 'arena/checks'];
      git('restore', `--source=${u.base}`, '--staged', '--worktree', '--', ...paths);
      git('clean', '-fdqx', '--', ...CONTENT);
    }
    u.state = 'rolled back';
    u.sites = Object.fromEntries(SITES.map(w => [w, { state: 'restored', note: '' }]));
    save(u);
    console.log('Rolled back.');
  },
};

const [cmd, ...args] = process.argv.slice(2);
Promise.resolve((commands[cmd] || (() => die(`commands: ${Object.keys(commands).join(' ')}`)))(...args)).catch(e => die(e.message));
