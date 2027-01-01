// Drive your own site and capture frames mid-transition. Desktop, phone and reduced motion.
// node arena/walk.js <who> click:#start wait:500 hold:ArrowRight:800 key:Space wheel:900
const { chromium } = require('../tools/node_modules/playwright');
const [who, ...steps] = process.argv.slice(2);
const out = process.env.OUT || `arena/shots/${who}`; // OUT= when walking someone else's site
(async () => {
  require('fs').mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, opts] of Object.entries({
    desk: { viewport: { width: 1280, height: 800 } },
    phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    calm: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' },
  })) {
    const page = await browser.newPage(opts);
    page.on('pageerror', e => console.log(name, 'ERROR', e.message));
    page.on('console', m => m.type() === 'error' && console.log(name, 'CONSOLE', m.text()));
    await page.goto(`http://127.0.0.1:${process.env.TOWN_PORT || 8787}/entries/${who}/`);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${name}-00.png` });
    for (const [i, step] of steps.entries()) {
      const [verb, ...rest] = step.split(':');
      const arg = rest.join(':');
      const shot = tag => page.screenshot({ path: `${out}/${name}-${String(i + 1).padStart(2, '0')}${tag}.png` });
      try {
        if (verb === 'click') await page.click(arg, { timeout: 4000 });
        else if (verb === 'key') await page.keyboard.press(arg);
        else if (verb === 'wheel') await page.mouse.wheel(0, +arg);
        else if (verb === 'wait') await page.waitForTimeout(+arg);
        else if (verb === 'hold') {
          const [key, ms] = arg.split(':');
          await page.keyboard.down(key); await page.waitForTimeout(+ms); await page.keyboard.up(key);
        } else throw new Error('unknown verb');
      } catch (e) { console.log(name, step, 'FAILED', e.message.split('\n')[0]); }
      for (const [tag, ms] of [['-a', 100], ['-b', 250], ['-c', 350]]) { await page.waitForTimeout(ms); await shot(tag); }
      await page.waitForTimeout(900); await shot('-end');
    }
    await page.close();
  }
  await browser.close();
})();
