const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createSolveTimer, ranked, formatTime} = require('../dist/solve-time.js');
const backup = require('../dist/progress-backup.js');

const {createGameClock} = require('../dist/vendor/games-chest-ui/game-clock.js');

function createTimer(now) {
 const model = createGameClock(now);
 const timer = createSolveTimer(({saved, started}) => {
  model.restore(saved, {started});
  return model;
 });
 timer.restore(null, false, false);
 timer.setVisible = model.setVisible;
 timer.togglePause = model.togglePause;
 return timer;
}

const puzzle = {id:'1234567890abcdef', level:'starter'};

test('only visible time accumulates and the first finish survives reload and subsequent edits', () => {
 let now = 0;
 const timer = createTimer(() => now);
 timer.setVisible(true);
 timer.reset(puzzle);
 timer.update(true, false, false);
 now = 2500;
 timer.setVisible(false);
 now += 60_000;
 assert.equal(timer.snapshot().ms, 2500);

 const restored = createTimer(() => now);
 restored.restore(timer.snapshot(), true, false);
 restored.setVisible(true);
 now += 1200;
 assert.equal(restored.update(true, true, false), true);
 now += 60_000;
 restored.use('hint');
 assert.equal(restored.update(true, true, true), false);
 assert.equal(restored.snapshot().ms, 3700);
 assert.equal(ranked(restored.snapshot()), true);
 assert.equal(formatTime(3662), '1:01:02');
});

test('each tool and changing givens excludes timing records, even with no assisted digits remaining', () => {
 for (const tool of ['candidates', 'singles', 'hint', 'errors', 'edited']) {
  const timer = createTimer(() => 0);
  timer.reset(puzzle);
  timer.update(true, false, false);
  timer.use(tool, 3);
  timer.update(true, false, false);
  timer.update(true, true, false);
  assert.equal(ranked(timer.snapshot()), false, tool);
 }
});

test('manual pause survives hiding the tab and reloading without counting the break', () => {
 let now = 0;
 const timer = createTimer(() => now);
 timer.setVisible(true);
 assert.equal(timer.togglePause(), false);
 timer.reset(puzzle);
 timer.update(true, false, false);
 now = 1240;
 assert.equal(timer.togglePause(), true);
 assert.equal(timer.paused, true);
 timer.setVisible(false);
 now += 60_000;
 timer.setVisible(true);
 assert.equal(timer.update(true, true, false), false);
 const restored = createTimer(() => now);
 restored.restore(timer.snapshot(), true, false);
 restored.setVisible(true);
 now += 5000;
 assert.equal(restored.snapshot().ms, 1240);
 assert.equal(restored.paused, true);
 assert.equal(restored.togglePause(), true);
 now += 2110;
 assert.equal(restored.update(true, true, false), true);
 assert.equal(restored.snapshot().ms, 3350);
 assert.equal(restored.togglePause(), false);
 assert.equal(ranked(restored.snapshot()), true);
 restored.reset(puzzle);
 assert.equal(restored.paused, false);
});

test('old in-progress boards get a partial time and older completed boards keep their original result', () => {
 let now = 0;
 const timer = createTimer(() => now);
 timer.setVisible(true);
 timer.restore(null, true, false);
 now = 3000;
 timer.update(true, true, false);
 assert.equal(timer.snapshot().ms, 3000);
 assert.equal(timer.snapshot().partial, true);
 assert.equal(ranked(timer.snapshot()), false);
 const completed = createTimer(() => now);
 completed.restore(null, true, true);
 assert.equal(completed.update(true, true, false), false);
 assert.equal(completed.snapshot(), null);
});

test('portable times are optional, tied to completed puzzles, and merged by fastest time', () => {
 const old = backup.empty();
 old.completed = [puzzle.id];
 const first = {...old, times:{[puzzle.id]:['starter', 91]}};
 const faster = {...old, times:{[puzzle.id]:['starter', 75]}};
 assert.equal(backup.validProgress(old), true);
 assert.equal(backup.validProgress(first), true);
 assert.deepEqual(backup.merge(first, faster).times, faster.times);
 assert.deepEqual(backup.merge(faster, old).times, faster.times);
 assert.equal(backup.validProgress({...first, completed:[]}), false);
 assert.equal(backup.validProgress({...first, times:{[puzzle.id]:['starter', -1]}}), false);
});
