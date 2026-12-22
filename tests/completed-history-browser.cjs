const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { extname, join } = require('node:path');
const { chromium, webkit } = require('playwright');
const { starter, gentle } = require('../dist/puzzles/technique-levels.json').levels;

const engine = process.argv[2] || 'chromium';
const live = process.env.SUDOKU_PUBLIC;
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json' };
let offline = false;
const server = createServer(async (req, res) => {
 if (offline) return res.destroy();
 const path = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
 try {
  const data = await readFile(join(__dirname, '../dist', path));
  res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(data);
 } catch { res.writeHead(404).end(); }
});

const datedIds = starter.chunks[0].ids.slice(0, 16);
const [recordId] = datedIds;
const legacyId = gentle.chunks[0].ids[0];
const unavailable = 'ffffffffffffffff';
const dates = Object.fromEntries(datedIds.map((id,index) => [id, {
 level:'easy',techniqueLevel:'starter',help:false,date:`2025-12-${String(16-index).padStart(2,'0')}`,dailyDate:null
}]));
const completed = [...datedIds,legacyId,unavailable];
const times = { [recordId]:['starter',120], [legacyId]:['gentle',89] };
const original = require('../dist/puzzles/' + starter.chunks[0].file).find(puzzle => puzzle.id === recordId);

async function verify(browser, url) {
 const context = await browser.newContext({ viewport:{ width:393,height:740 }, hasTouch:true, isMobile:true });
 await context.route(request => request.origin !== new URL(url).origin, route => route.abort());
 await context.addInitScript(({completed,dates,times}) => {
  localStorage.setItem('games-chest-sudoku-hide-welcome','true');
  if (localStorage.getItem('history-fixture')) return;
  localStorage.setItem('history-fixture','1');
  localStorage.setItem('sudoku-library-v1',JSON.stringify({completed,times,recent:[]}));
  localStorage.setItem('sudoku-progress-preview-v1',JSON.stringify({records:dates}));
  localStorage.setItem('sudoku-library-notes','true');
  localStorage.setItem('sudoku-language','pl');
 },{completed,dates,times});
 await context.addInitScript(() => {
  globalThis.testClock = 0;
  performance.now = () => globalThis.testClock;
 });
 const page = await context.newPage();
 page.setDefaultTimeout(10000);
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 const progress = page.locator('#my-progress');
 const details = page.locator('.completed-history');
 const rows = details.locator('.completed-history__list > li');
 const filter = details.locator('.completed-history__filter');
 const radio = value => filter.locator(`input[value="${value}"]`);
 const selectLevel = async value => {
  await radio(value).locator('..').tap();
  assert.ok(await radio(value).isChecked());
 };
 const confirmation = page.locator('#confirm-dialog');
 const state = () => page.evaluate(() => JSON.parse(localStorage['sudoku-notatnik-v1']));
 const showing = id => rows.filter({ hasText:'#'+id });
 const waitForCount = (selector, count) => page.waitForFunction(
  ({selector,count}) => document.querySelectorAll(selector).length === count,{selector,count});
 const open = async () => {
  await progress.tap();
  await details.waitFor();
  if (await details.getAttribute('open') === null) await details.locator('summary').tap();
  await page.waitForFunction(() => {
   const group = document.querySelector('.completed-history__filter');
   return group.querySelectorAll('input').length > 1 && !group.disabled;
  });
 };
 const close = async () => {
  await page.keyboard.press('Escape');
  await details.waitFor({state:'hidden'});
 };
 const replay = async (id,confirm) => {
  await showing(id).locator('button').tap();
  if (confirm) await page.locator('#confirm-yes').tap();
  await details.waitFor({state:'hidden'});
  await page.waitForFunction(id => SudokuSolveTime.snapshot()?.puzzle?.id === id && !SudokuSolveTime.snapshot().finished,id);
 };
 const start = async () => {
  await page.locator('#open-library').tap();
  await page.locator('#library-start').tap();
  await page.locator('#library-dialog').waitFor({state:'hidden'});
  await page.waitForFunction(() => SudokuSolveTime.snapshot()?.puzzle && !SudokuSolveTime.snapshot().finished);
 };
 const finish = (seconds, assisted=false) => page.evaluate(({seconds,assisted}) => {
  globalThis.testClock += seconds * 1000;
  if (assisted) SudokuSolveTime.use('candidates');
  change(() => state.values = Sudoku.solutionCount(initial.values,2,200000,true).solution);
 },{seconds,assisted});
 const best = id => page.evaluate(id=>SudokuLibrary.backupData().times[id],id);

 try {
  await page.goto(url);
  if(live)assert.equal((await page.locator('#app-version').textContent()).trim(),'v1.51.1');
  await start();
  const previous = await state();
  await open();
  assert.equal(await filter.getByRole('radio').count(),7);
  assert.ok(await radio('').isChecked());
  await radio('').press('ArrowDown');
  assert.ok(await radio('starter').isChecked());
  assert.equal(await radio('starter').evaluate(input=>document.activeElement===input),true);
  assert.equal(await radio('starter').evaluate(input=>getComputedStyle(input.parentElement).outlineStyle),'solid');
  await selectLevel('');
  assert.equal(await rows.count(),15);
  assert.match(await rows.first().innerText(), new RegExp(recordId));
  assert.equal(await showing(recordId).locator('time').getAttribute('datetime'),dates[recordId].date);
  assert.match(await showing(recordId).innerText(), /2:00/);
  assert.match(await showing(datedIds[1]).innerText(), /Brak rekordu/);
  await details.locator('[data-history-more]').press('Enter');
  await waitForCount('.completed-history__list > li',18);
  assert.equal(await showing(unavailable).locator('button').count(),0);
  await selectLevel('advanced');
  assert.match(await details.locator('[role=status]').innerText(), /Brak ukończonych/);
  await selectLevel('gentle');
  assert.equal(await rows.count(),1);
  assert.match(await showing(legacyId).innerText(), /1:29/);
  assert.match(await showing(legacyId).innerText(), /Brak daty/);
  await selectLevel('starter');
  await showing(recordId).locator('button').tap();
  await confirmation.waitFor();
  await page.locator('#confirm-no').tap();
  assert.deepEqual(await state(),previous);
  await page.waitForFunction(() => document.activeElement?.id === 'my-progress');

  await open();
  assert.ok(await radio('starter').isChecked());
  await replay(recordId,true);
  const restarted = await state();
  assert.equal(restarted.values.join(''),original.givens);
  assert.ok(restarted.notes.every(notes=>notes.length===0));
  assert.equal(restarted.timing.ms,0);
  await finish(130);
  assert.deepEqual(await best(recordId),['starter',120]);
  await open();
  await replay(recordId,false);
  await finish(10,true);
  assert.deepEqual(await best(recordId),['starter',120]);
  await open();
  await replay(recordId,false);
  await finish(20);
  assert.deepEqual(await best(recordId),['starter',20]);
  assert.equal(await page.evaluate(() => SudokuLibrary.backupData().completed.length),completed.length);

  await start();
  const newId = await page.evaluate(() => SudokuSolveTime.snapshot().puzzle.id);
  await finish(42);
  await open();
  await selectLevel('');
  assert.match(await rows.first().innerText(),new RegExp(newId));
  assert.equal(await rows.first().locator('time').count(),1);
  assert.match(await showing(recordId).innerText(), /0:20/);
  assert.equal(await showing(recordId).locator('time').getAttribute('datetime'),dates[recordId].date);
  await close();

  await page.evaluate(() => {
   SudokuTheme.setLargeText(true);
   SudokuI18n.setLanguage('ar');
  });
  await page.setViewportSize({width:320,height:640});
  await open();
  await selectLevel('starter');
  assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
  assert.equal(await page.locator('html').getAttribute('data-text-size'),'large');
  assert.equal(await details.locator('summary').innerText(),'الألغاز المكتملة');
  for(const [width,height] of [[320,640],[568,300]]){
   await page.setViewportSize({width,height});
   assert.ok(await details.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   assert.ok(await filter.locator('label').evaluateAll(labels=>labels.every(label=>
    label.getBoundingClientRect().height>=44&&label.scrollWidth<=label.clientWidth+1)));
  }
  await close();
  if(!live){
   await page.waitForFunction(() => navigator.serviceWorker.controller);
   offline=true;
   if(engine==='chromium')await context.setOffline(true);
   await page.reload();
   await open();
   await selectLevel('gentle');
   await replay(legacyId,false);
   assert.equal(await page.evaluate(() => SudokuSolveTime.snapshot().puzzle.id),legacyId);
  }
  assert.deepEqual(errors,[]);
  console.log(engine,'completed history, first date, filter, pagination, replay, records, A+ and RTL'+(live?' on production':', also offline'));
 } finally {
  offline=false;
  await context.close();
 }
}

(async()=>{
 const browser=await ({chromium,webkit})[engine].launch({channel:engine==='chromium' ? process.env.GC_BROWSER_CHANNEL : undefined});
 try {
  if(!live)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await verify(browser,live||'http://127.0.0.1:'+server.address().port+'/');
 } finally {
  await browser.close();
  if (server.listening) server.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
