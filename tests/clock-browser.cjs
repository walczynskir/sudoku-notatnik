const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { join, extname } = require('node:path');
const assert = require('node:assert/strict');
const engine = process.argv[2] || 'chromium';
const dist = join(__dirname, '../dist');
let site = process.env.SUDOKU_PREVIOUS_DIST || dist;
const types = { '.svg':'image/svg+xml', '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.json':'application/json' };
let offline = false;
const server = createServer(async (req, res) => {
 if (offline) return res.destroy();
 const file = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
 try {
  const data = await readFile(join(site, file));
  res.writeHead(200, {'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store'});
  res.end(data);
 } catch { res.writeHead(404).end(); }
});

async function check(browser) {
 const page = await browser.newPage({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true,
  reducedMotion:'reduce', locale:'pl-PL', serviceWorkers:'block' });
 const errors = [];
 page.on('pageerror', e => errors.push(e.message));
 page.setDefaultTimeout(7500);
 const origin = 'http://127.0.0.1:' + server.address().port + '/';
 await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
 await page.addInitScript(() => {
  window.elapsed = 0;
  performance.now = () => window.elapsed;
 });
 const advance = ms => page.evaluate(ms => window.elapsed += ms, ms);
 const snapshot = () => page.evaluate(() => SudokuSolveTime.snapshot());
 const reload = async () => {
  await page.reload();
  await page.waitForFunction(() => window.SudokuLibrary?.bestTimes);
  await page.keyboard.press('Escape');
 };
 const pause = page.locator('#solve-pause');
 const face = page.locator('#solve-clock time');
 const board = page.locator('.board-viewport');
 const saved = () => page.evaluate(() => JSON.parse(localStorage['sudoku-notatnik-v1']));
 await page.goto(origin);
 await page.keyboard.press('Escape');
 await page.evaluate(() => {
  localStorage['sudoku-large-text'] = 'true';
  localStorage['sudoku-language'] = 'pl';
  const id = 'fedcba9876543210';
  localStorage['sudoku-library-v1'] = JSON.stringify({ completed:[id], recent:[], times:{[id]:['extreme',89]} });
 });
 await reload();
 await advance(20000);
 assert.equal(await snapshot(), null);
 await page.locator('#open-library').click();
 await page.locator('#library-notes').uncheck();
 await page.locator('#library-start').click();
 await pause.waitFor();
 const puzzle = (await snapshot()).puzzle;
 assert.ok(puzzle);
 await advance(62000);
 await pause.tap();
 const before = await saved();
 assert.equal(before.timing.ms, 62000);
 assert.equal(before.timing.paused, true);
 site = dist;
 await reload();
 assert.deepEqual(await saved(), before);
 assert.equal(await face.textContent(), '1:02');
 assert.equal(await page.locator('#solve-clock.gc-game-clock').count(), 1);
 assert.equal(await page.locator('html').getAttribute('data-text-size'), 'large');
 assert.equal(await page.evaluate(() => SudokuLibrary.bestTimes().extreme), 89);
 for (const language of ['pl','ar']) {
  await page.evaluate(lang => SudokuI18n.setLanguage(lang), language);
  assert.equal(await page.locator('html').getAttribute('dir'), language === 'ar' ? 'rtl' : 'ltr');
  for (const fullscreen of [false,true]) {
   if (fullscreen) await page.locator('#fullscreen').click();
   for (const [width,height] of [[320,640],[568,300],[844,390],[390,844]]) {
    await page.setViewportSize({width,height});
    await page.locator('.board-scroll').evaluate(n => n.scrollLeft = document.dir === 'rtl' ? -100 : 100);
    await page.waitForTimeout(100);
    assert.equal(await board.evaluate(n => n.inert), true);
    assert.ok(await board.evaluate(n => {
     const box = n.getBoundingClientRect();
     return box.left >= 0 && box.right <= innerWidth && getComputedStyle(n).position==='relative';
    }));
    assert.equal(await board.locator('.cell').first().isVisible(), false);
    await page.keyboard.press('5');
    await advance(15000);
    assert.deepEqual(await saved(), before);
    assert.equal(await face.getAttribute('dir'), 'ltr');
    const box = await pause.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44 && box.x >= 0 && box.x + box.width <= width, JSON.stringify(box));
    assert.equal(await pause.getAttribute('aria-label'), language === 'ar' ? 'استئناف اللعب' : 'Wznów grę');
    assert.equal(await page.locator('#solve-clock').evaluate(n => n.scrollWidth <= n.clientWidth + 1),true);
    if (process.env.SHOTS && fullscreen && language === 'ar' && width <= 568) {
     await page.screenshot({path:join(process.env.SHOTS,engine+'-'+width+'.png')});
    }
    await pause.tap();
    assert.equal(await board.evaluate(n => n.inert), false);
    assert.ok(await board.locator('.cell').first().isVisible());
    assert.equal(await page.locator('#entry-controls').evaluate(n => n.inert),false);
    await pause.tap();
   }
   if (fullscreen) await page.locator('#fullscreen').click();
  }
 }
 await pause.press('Enter');
 await advance(1200);
 await page.evaluate(() => dispatchEvent(new Event('pagehide')));
 await advance(80000);
 await page.evaluate(() => dispatchEvent(new Event('pageshow')));
 await advance(1800);
 assert.equal((await snapshot()).ms,65000);
 assert.equal((await saved()).timing.ms,63200);
 await reload();
 assert.equal((await snapshot()).ms,65000);
 await page.evaluate(() => {
  const result = Sudoku.solutionCount(initial.values,2,200000,true);
  change(() => state.values = result.solution);
 });
 const solved = await snapshot();
 assert.ok(solved.finished);
 assert.equal(await pause.isVisible(),false);
 const best = () => page.evaluate(id => SudokuLibrary.backupData().times[id], puzzle.id);
 assert.deepEqual(await best(),[puzzle.level,Math.floor(solved.ms/1000)]);
 await advance(10000);
 await reload();
 assert.deepEqual(await snapshot(), solved);
 await page.locator('.progress-launch').first().click();
 await page.locator('#solve-times-summary').waitFor();
 await page.keyboard.press('Escape');
 assert.ok((await page.locator('#solve-times-summary dl').textContent()).includes('1:29'));
 // Replay the same puzzle with help. A shorter assisted time cannot replace the record.
 await page.evaluate(() => {
  SudokuSolveTime.reset(SudokuLibrary.restart());
  SudokuSolveTime.use('candidates');
  change(() => state.values = initial.values.slice());
 });
 await advance(3000);
 await page.evaluate(() => change(() => state.values = Sudoku.solutionCount(initial.values,2,200000,true).solution));
 assert.equal((await snapshot()).candidates,true);
 assert.deepEqual(await best(),[puzzle.level,Math.floor(solved.ms/1000)]);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(engine,'Sudoku clock, A+, RTL, rotation, pause, visibility, save and records OK');
}

async function checkOffline(browser) {
 const page = await browser.newPage({ viewport:{width:360,height:720}, locale:'pl-PL', hasTouch:true });
 page.setDefaultTimeout(15000);
 await page.route('https://**/*', route => route.abort());
 await page.goto('http://127.0.0.1:' + server.address().port + '/');
 await page.keyboard.press('Escape');
 await page.waitForFunction(() => navigator.serviceWorker.controller);
 const timer = page.locator('#solve-clock');
 assert.ok(await timer.isHidden());
 await page.locator('#keypad button').first().tap();
 const pause = timer.locator('button');
 await pause.tap();
 const before = await page.evaluate(() => SudokuSolveTime.snapshot());
 assert.ok(before.paused && !before.partial && !before.puzzle);
 // WebKit's offline emulation can abort navigation before the service worker.
 // Disconnect the origin itself in both engines, including uncached requests.
 offline = true;
 if (engine === 'chromium') await page.context().setOffline(true);
 await page.reload();
 await page.keyboard.press('Escape');
 await pause.waitFor();
 assert.deepEqual(await page.evaluate(() => SudokuSolveTime.snapshot()), before);
 await pause.tap();
 await page.waitForFunction(ms => SudokuSolveTime.snapshot().ms > ms, before.ms);
 await page.close();
 console.log(engine, 'first digit, offline reload and resume OK');
}

(async () => {
 const browser = await require('playwright')[engine].launch({channel:engine==='chromium' ? process.env.GC_BROWSER_CHANNEL : undefined});
 try {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  await check(browser);
  await checkOffline(browser);
 } finally { await browser.close(); server.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
