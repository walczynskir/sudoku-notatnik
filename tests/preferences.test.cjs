const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),S=require('../dist/logic.js'),{createTracker}=require('../dist/progress.js');
function library(storage=new Map(),blocked=false){const elements=new Map(),events=[];const el=id=>{if(!elements.has(id))elements.set(id,{value:'medium',checked:false,classList:{toggle(){}},addEventListener(){},showModal(){this.open=true;}});return elements.get(id);};const state={values:Array(81).fill(0),notes:Array.from({length:81},()=>[])},c={Sudoku:S,state,initial:{values:Array(81).fill(0)},document:{baseURI:'http://localhost/',getElementById:el,dispatchEvent:e=>events.push(e.type)},Event:class{constructor(type){this.type=type;}},URL,localStorage:{getItem(k){if(blocked)throw Error('blocked');return storage.get(k)??null;},setItem(k,v){if(blocked)throw Error('blocked');storage.set(k,v);}},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/puzzles/manifest.json')))}),save(){},render(){}};c.GamesChestNewGameDialog={mount:dialog=>()=>dialog.showModal()};vm.createContext(c);vm.runInContext(fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),c);return {api:c.SudokuLibrary,elements,events,state};}
test('the new game picker resets candidates without changing the saved preference or the board',async()=>{
 const storage=new Map([['board','sentinel']]);
 const a=library(storage),before=JSON.stringify(a.state);
 const checkbox=a.elements.get('library-notes');
 const openPicker=a.elements.get('open-library');
 assert.equal(a.api.getAutoNotes(),false);
 assert(a.api.setAutoNotes(true));
 await openPicker.onclick();
 assert.equal(checkbox.checked,false);
 checkbox.checked=true;
 assert.equal(a.api.getAutoNotes(),true);
 assert.equal(JSON.stringify(a.state),before);
 assert.equal(storage.get('board'),'sentinel');
 await openPicker.onclick();
 assert.equal(checkbox.checked,false);
 assert.equal(storage.get('sudoku-library-notes'),'true');
 assert.equal(library(storage).api.getAutoNotes(),true);
 assert(a.events.includes('sudoku-library-notes-change'));
 assert.equal(a.api.setAutoNotes('true'),false);
});
test('candidate preference for quick start remains usable in memory if storage is blocked',async()=>{
 const a=library(new Map(),true);
 assert.equal(a.api.setAutoNotes(true),false);
 assert.equal(a.api.getAutoNotes(),true);
 await a.elements.get('open-library').onclick();
 assert.equal(a.elements.get('library-notes').checked,false);
});
function preferences(progress=true){const nodes=new Map(),listeners={};let focused=false,notes=false;const el=id=>{if(!nodes.has(id))nodes.set(id,{value:'',checked:false,focus(){focused=true;},showModal(){this.open=true;},addEventListener(n,fn){listeners[n]=fn;}});return nodes.get(id);};const t=createTracker({dailyTarget:3,records:{old:{level:'easy',date:'2020-01-01',help:false}},dailyAwards:{'2020-01-01':{target:3}}}),c={document:{getElementById:el,querySelectorAll(){return [];},activeElement:{focus(){focused=true;}},addEventListener(n,fn){listeners[n]=fn;}},SudokuLibrary:{getAutoNotes:()=>notes,setAutoNotes:n=>{notes=n;return true;}}};if(progress)c.SudokuProgress={getDailyGoal:()=>t.daily().target,setDailyGoal:n=>t.setDailyGoal(n)};vm.createContext(c);vm.runInContext(fs.readFileSync(require.resolve('../dist/preferences.js'),'utf8'),c);c.SudokuPreferences.prepare();el('preferences-dialog').showModal();return {c,nodes,listeners,t,el,focused:()=>focused};}
test('goal controls use the existing tracker, allow custom targets and preserve progress and rewards when disabled',()=>{const a=preferences(),p=a.el;assert.equal(p('preference-goal').value,'3');p('preference-goal').value='custom';p('preference-goal').onchange();assert.equal(p('preference-custom').hidden,false);p('preference-custom').value='2';p('preference-custom').onchange();assert.equal(a.t.daily().target,2);p('preference-custom').value='2.5';p('preference-custom').onchange();assert.equal(a.t.daily().target,2);assert(p('preference-goal-error').textContent);p('preference-goal').value='0';p('preference-goal').onchange();assert.equal(a.t.daily().target,0);assert.equal(a.t.summary().total,1);assert.equal(Object.keys(a.t.data.dailyAwards).length,1);a.c.SudokuProgress.setDailyGoal(5);a.listeners['sudoku-goal-change']();assert.equal(p('preference-goal').value,'5');});
test('goal opt-out is respected and candidate settings still work',()=>{const a=preferences(false);assert(a.el('preference-goal').disabled);assert.equal(a.el('preference-goal-unavailable').hidden,false);a.el('preference-notes').checked=true;a.el('preference-notes').onchange();assert(a.c.SudokuLibrary.getAutoNotes());});
test('error highlighting retains its existing preference key and never creates a board edit',()=>{const source=fs.readFileSync(require.resolve('../dist/app.js'),'utf8'),storage=new Map(),nodes={'preferences-status':{}},c={checkEntries:false,configuredCheckEntries:false,localStorage:{removeItem:k=>storage.delete(k),setItem:(k,v)=>storage.set(k,v)},closeToolbarMenus(){},render(){c.rendered=true;},$:id=>nodes[id]||(nodes[id]={})};c.sudokuStorage=c.localStorage;vm.createContext(c);vm.runInContext(source.split('\n').find(l=>l.startsWith("$('check-entries').onclick")),c);nodes['check-entries'].onclick();assert(c.checkEntries);assert.equal(storage.get('sudoku-check-entries'),'true');assert(c.rendered);nodes['check-entries'].onclick();assert(!c.checkEntries);assert.equal(storage.get('sudoku-check-entries'),'false');const html=fs.readFileSync(require.resolve('../dist/index.html'),'utf8');assert.equal((html.match(/id="check-entries"/g)||[]).length,1);assert(html.includes('<input id="check-entries" type="checkbox"'));});
