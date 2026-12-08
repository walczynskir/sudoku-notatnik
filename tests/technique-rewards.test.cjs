const {test}=require('node:test'),assert=require('node:assert/strict'),R=require('../dist/technique-rewards.js'),D=require('../dist/difficulty.js');
const record=(level,id='puzzle')=>({id,previewLevel:level});
test('all six independent badges award only after a tracked clean attempt',()=>{for(const l of D.levels){const t=R.createTracker(),r=record(l.id);assert.equal(t.finish(r),null);t.begin(r);assert.equal(t.finish(r,'2026-11-04'),l.id);assert(t.earned(l.id));assert.equal(t.finish(r),null);}});
test('help survives save, reload, undo-like board visits and disabling error checks',()=>{let t=R.createTracker(),r=record('advanced');t.begin(r);t.assist(r.id);t=R.createTracker(JSON.parse(JSON.stringify(t.data)));assert.equal(t.finish(r),null);assert.deepEqual(t.unlocked(),[]);t.begin(r);assert.equal(t.finish(r),'advanced');assert.deepEqual(t.unlocked(),['obsidian']);});
test('only extreme and grandmaster earn themes, permanently and independently',()=>{const t=R.createTracker();for(const l of D.levels.slice(0,4)){const r=record(l.id,l.id);t.begin(r);t.finish(r);}assert.deepEqual(t.unlocked(),[]);const r=record('extreme');t.begin(r);t.finish(r);assert.deepEqual(t.unlocked(),['crown']);t.assist(r.id);assert.deepEqual(t.unlocked(),['crown']);const restored=R.createTracker(JSON.parse(JSON.stringify(t.data)));assert(restored.earned('extreme'));});
test('no badge for unknown levels or session metadata changed to a harder level',()=>{const t=R.createTracker();t.begin(record('bogus'));assert.equal(t.finish(record('bogus')),null);t.begin(record('starter'));assert.equal(t.finish(record('extreme')),null);});

test('the progress album projects restored technique badges with their dates and rewards',()=>{
 const saved={badges:{advanced:{puzzleId:'old-puzzle',date:'2026-11-04'}}};
 const tracker=R.createTracker(saved);
 const badges=tracker.badges();
 assert.equal(badges.length,6);
 assert.deepEqual(badges.filter(badge=>badge.earned).map(badge=>[
  badge.title,badge.earnedAt,badge.condition,badge.value
 ]),[['Ekstremalny','2026-11-04','Obsydian · nagroda',1]]);
 assert.equal(badges.find(badge=>badge.id==='technique-extreme').value,0);
 assert.deepEqual(tracker.unlocked(),['obsidian']);
});
