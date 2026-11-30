// Close-up screenshots of specific scene objects (door, wall signs) for visual review.
// Usage: node tools/closeup-props.js [--ep <id>]
const path = require('path');
const fs = require('fs');
const { startServer } = require('./serve');
const { resolveEp } = require('./ep');

const { id: EP, ROOT, EP_DIR } = resolveEp();
const OUT = path.join(EP_DIR, 'render', 'closeups');
const PORT = 8099;

(async () => {
  const puppeteer = require('puppeteer');
  fs.mkdirSync(OUT, { recursive: true });
  const server = startServer(PORT, ROOT);
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--hide-scrollbars'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 900 });
  await page.goto('http://127.0.0.1:' + PORT + '/src/index.html?ep=' + EP + '&render=1', { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true', { timeout: 60000 });
  await page.evaluate(() => window.__seek(10));

  // Targets: [name, x, y, z, lookX, lookY, lookZ]
  const targets = [
    ['door-wide',   38, 20, -18, 38, 15, -54],
    ['door-right',  60, 20, -20, 42, 15, -54],
    ['welcomePoster', -28, 24, -26, -28, 25, -54],
    ['heartPoster1', -6, 25, -24, -6, 27, -54],
    ['heartPoster2',  8, 25, -24, 8, 27, -54],
    ['growthChart', 46, 22, -20, 58, 24, -54],
    ['clock', -48, 25, -24, -48, 28, -54],
  ];
  for (const [name, px, py, pz, tx, ty, tz] of targets) {
    await page.evaluate((p) => {
      window.__seek(10);
      const cam = window.__camera;
      cam.position.set(p[0], p[1], p[2]);
      cam.lookAt(p[3], p[4], p[5]);
      cam.updateMatrixWorld(true);
      window.__renderOnce();
    }, [px, py, pz, tx, ty, tz]);
    await new Promise((r) => setTimeout(r, 120));
    const file = path.join(OUT, name + '.png');
    await page.screenshot({ path: file });
    console.log('wrote', path.relative(ROOT, file));
  }
  await browser.close();
  server.close();
  process.exit(0);
})();
