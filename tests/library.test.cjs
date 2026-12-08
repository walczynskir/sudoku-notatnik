const dialogComponent={mount: dialog=>()=>dialog.showModal()};
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),S=require('../dist/logic.js'),L=require('../dist/library.js'),{validatePuzzle}=require('../scripts/library/validate.cjs');

test('a finished grid starts another library puzzle directly and unfinished edits still prompt',()=>{
 const vm=require('node:vm');
 const source=fs.readFileSync(require.resolve('../dist/app.js'),'utf8');
 const completed=[...'534678912672195348198342567859761423426853791713924856961537284287419635345286179'].map(Number);
 const puzzle={id:'1234567890abcdef',level:'starter'};
 const next=S.validate({values:[0,...completed.slice(1)]});
 let started=0,confirmation;
 const context={
  Sudoku:S,state:S.validate({values:completed}),structuredClone,SudokuSolveTime:{reset(){}},
  initial:S.validate({values:completed}),selected:0,history:[],future:[],beginAttemptPreferences(){},clearHint(){},save(){},render(){},message(){},
  confirmAction(title,description,accept){confirmation={title,description,accept};},
 };
 vm.createContext(context);
 vm.runInContext(source.slice(source.indexOf('function replace('),source.indexOf("\n$('clear-notes').onclick")),context);
 context.replace(next,'library',()=>started++,undefined,puzzle);
 assert.equal(started,1);
 assert.equal(confirmation,undefined);
 assert.equal(context.state.values[0],0);
 context.replace(next,'library',()=>started++,undefined,puzzle);
 assert.equal(started,1);
 assert.equal(confirmation.description,'Bieżąca plansza i notatki zostaną zastąpione.');
 confirmation.accept();
 assert.equal(started,2);
});
const base=path.join(__dirname,'../dist/puzzles'),manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));
test('10,000 unique catalog records are intact and uniquely solvable, with complete solving profiles',()=>{
 const ids=new Set(),givens=new Set();let total=0;
 for(const level of L.levels){let count=0;for(const chunk of manifest.levels[level].chunks){const content=fs.readFileSync(path.join(base,chunk.file),'utf8');assert.equal(crypto.createHash('sha256').update(content).digest('hex'),chunk.sha256);const records=JSON.parse(content);assert.equal(records.length,chunk.count);assert.deepEqual(records.map(r=>r.id),chunk.ids);for(const record of records){assert(!ids.has(record.id));ids.add(record.id);assert(!givens.has(record.givens));givens.add(record.givens);assert.equal(crypto.createHash('sha256').update(record.givens).digest('hex').slice(0,16),record.id);assert(/^[0-9]{81}$/.test(record.givens));assert(record.rating>=1);assert(record.totalSteps>0);assert.equal(Object.values(record.steps).reduce((a,b)=>a+b,0),record.totalSteps);const result=S.solutionCount([...record.givens].map(Number));assert.deepEqual(result,{count:1,complete:true});count++;}const sample=records[0],checked=validatePuzzle(sample.givens,{maxMs:10000});assert(!checked.error,chunk.file);assert(checked.totalSteps>0); /* Historical step counts describe the engine used at import; newer rules may choose another valid path. */}assert.equal(count,2500);total+=count;}assert.equal(total,10000);assert.equal(manifest.total,total);
});
test('random choice avoids completed and active puzzles until fresh puzzles run out',()=>{const ids=['a','b','c'];assert.equal(L.chooseId(ids,new Set(['a']),()=>0,'b'),'c');assert.equal(L.chooseId(ids,new Set(ids),()=>0,'a'),'b');assert.equal(L.chooseId([],new Set()),null);});
test('daily selection is stable across users and ignores their personal progress',()=>{const ids=Array.from({length:2500},(_,i)=>String(i));assert.equal(L.dailyId(ids,'2026-11-01'),L.dailyId([...ids],'2026-11-01'));assert.notEqual(L.dailyId(ids,'2026-11-01'),L.dailyId(ids,'2026-11-02'));assert.equal(L.dailyId([],'2026-11-01'),null);});
test('completion requires original clues to remain intact',()=>{const solved=[...'534678912672195348198342567859761423426853791713924856961537284287419635345286179'].map(Number),givens='530070000600195000098000060800060003400803001700020006060000280000419005000080079';assert(L.matchesGivens(givens,solved));solved[0]=3;assert(!L.matchesGivens(givens,solved));});
test('offline validator rejects malformed, conflicting and nonunique puzzles',()=>{assert.equal(validatePuzzle('bad').error,'format');assert.equal(validatePuzzle('11'+'0'.repeat(79)).error,'conflict');assert.equal(validatePuzzle('0'.repeat(81)).error,'uniqueness');});

test('completion tracking persists once and does not count a board with altered starting clues',()=>{
 const vm=require('node:vm'),source=fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),givens='530070000600195000098000060800060003400803001700020006060000280000419005000080079',solution=[...'534678912672195348198342567859761423426853791713924856961537284287419635345286179'].map(Number),record={id:'0123456789abcdef',givens,level:'easy',rating:1.2};
 function context(){const storage={value:JSON.stringify({recent:[record],completed:[]})},elements=new Map(),c={save(){},render(){},Sudoku:S,initial:{values:[...givens].map(Number)},state:{values:[...givens].map(Number)},document:{getElementById(id){if(!elements.has(id))elements.set(id,{value:'medium',classList:{toggle(){}},addEventListener(){}});return elements.get(id);}},localStorage:{getItem:()=>storage.value,setItem:(k,v)=>storage.value=v},Map,Set,Date,URL,fetch(){throw Error('unexpected fetch');}};c.GamesChestNewGameDialog=dialogComponent;vm.createContext(c);vm.runInContext(source,c);return {c,storage,elements};}
 let {c,storage,elements}=context();assert.equal(c.state.givens.join(''),givens);for(const level of ['easy','medium','hard','expert']){const input=elements.get('library-level-'+level);input.value=level;input.checked=true;input.onchange();assert.equal(elements.get('library-level').value,level);}c.SudokuLibrary.onRender(givens,true,solution);c.SudokuLibrary.onRender(givens,true,solution);assert.deepEqual(JSON.parse(storage.value).completed,[record.id]);assert.equal(elements.get('library-current').hidden,false);c.SudokuLibrary.onRender('0'.repeat(81),false,Array(81).fill(0));assert.equal(elements.get('library-current').hidden,true);
 ({c,storage}=context());const wrong=[...solution];wrong[0]=3;c.SudokuLibrary.onRender(givens,true,wrong);assert.deepEqual(JSON.parse(storage.value).completed,[]);
});

test('closing the picker during a delayed puzzle load never replaces the existing board',async()=>{
 const vm=require('node:vm'),source=fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),elements=new Map(),handlers={},pending={};let replaced=0;
 const c={save(){},render(){},Sudoku:S,initial:{values:Array(81).fill(0)},state:{values:Array(81).fill(0)},document:{baseURI:'http://localhost/',getElementById(id){if(!elements.has(id))elements.set(id,{value:'medium',checked:false,open:false,classList:{toggle(){}},addEventListener(name,fn){handlers[name]=fn;},showModal(){this.open=true;},close(){this.open=false;handlers.close?.();}});return elements.get(id);}},localStorage:{getItem:()=>null,setItem(){}},URL,replace(){replaced++;},fetch:async url=>{if(url.pathname.endsWith('manifest.json'))return {ok:true,json:async()=>manifest};return new Promise(resolve=>{pending.resolve=()=>resolve({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(base,path.basename(url.pathname)),'utf8'))});});}};
 c.GamesChestNewGameDialog=dialogComponent;vm.createContext(c);vm.runInContext(source,c);await elements.get('open-library').onclick();const load=elements.get('library-start').onclick();await new Promise(resolve=>setImmediate(resolve));assert(pending.resolve);elements.get('library-dialog').close();pending.resolve();await load;assert.equal(replaced,0);
});

for(const level of L.levels)test('daily button loads the chosen difficulty: '+level,async()=>{
 const vm=require('node:vm'),source=fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),elements=new Map(),handlers={},requests=[];let loaded=null,saved=null;
 class FixedDate extends Date{constructor(...args){super(...(args.length?args:['2026-11-01T12:00:00Z']));}}
 const c={save(){},render(){},Sudoku:S,initial:{values:Array(81).fill(0)},state:{values:Array(81).fill(0)},Date:FixedDate,URL,document:{baseURI:'http://localhost/',getElementById(id){if(!elements.has(id))elements.set(id,{value:'medium',checked:false,open:false,classList:{toggle(){}},addEventListener(name,fn){handlers[name]=fn;},showModal(){this.open=true;},close(){this.open=false;handlers.close?.();}});return elements.get(id);}},localStorage:{getItem:()=>null,setItem(k,v){saved=JSON.parse(v);}},replace(board,label,accept){loaded=board;accept();},fetch:async url=>{const file=path.basename(url.pathname);requests.push(file);return {ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(base,file),'utf8'))};}};
 c.GamesChestNewGameDialog=dialogComponent;vm.createContext(c);vm.runInContext(source,c);await elements.get('open-library').onclick();const radio=elements.get('library-level-'+level);radio.value=level;radio.checked=true;radio.onchange();await elements.get('library-daily').onclick();
 const ids=manifest.levels[level].chunks.flatMap(c=>c.ids),expectedId=L.dailyId(ids,'2026-11-01'),chunk=manifest.levels[level].chunks.find(c=>c.ids.includes(expectedId)),record=JSON.parse(fs.readFileSync(path.join(base,chunk.file),'utf8')).find(r=>r.id===expectedId);
 assert(loaded);assert.equal(loaded.values.join(''),record.givens);assert.equal(saved.recent[0].level,level);assert.equal(saved.recent[0].id,expectedId);assert.deepEqual(requests,['manifest.json',chunk.file]);
});

test('level progress intersects unique catalog IDs and ignores legacy foreign IDs',()=>{
 const completed=new Set(['a','b','legacy']);
 assert.deepEqual(L.levelProgress(['a','b','b'],completed),{count:2,total:2,exhausted:true});
 assert.deepEqual(L.levelProgress(['a','c'],completed),{count:1,total:2,exhausted:false});
 assert.deepEqual(L.levelProgress([],completed),{count:0,total:0,exhausted:false});
 assert.equal(L.chooseId(['a','b'],completed,()=>0,'a'),'b');
 assert.equal(L.chooseId(['a'],completed,()=>0,'a'),'a');
});

test('pending replacement does not change library storage and commits once on acceptance',async()=>{
 const vm=require('node:vm'),source=fs.readFileSync(require.resolve('../dist/library.js'),'utf8');
 const elements=new Map(),handlers={},storage={},begun=[];
 let accept;
 const c={save(){},render(){},Sudoku:S,initial:{values:Array(81).fill(0)},state:{values:Array(81).fill(0)},
 document:{baseURI:'http://localhost/',querySelector(){return null;},getElementById(id){
  if(!elements.has(id))elements.set(id,{value:'easy',checked:false,open:false,classList:{toggle(){}},
   addEventListener(name,fn){handlers[name]=fn;},showModal(){this.open=true;},close(){this.open=false;handlers.close?.();}});
  return elements.get(id);
 }},
 localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},
 URL,replace(board,label,fn){accept=fn;},
 SudokuProgress:{begin:r=>begun.push(r.id),onBoard(){}},
 fetch:async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(base,path.basename(url.pathname)),'utf8'))})};
 c.GamesChestNewGameDialog=dialogComponent;vm.createContext(c);vm.runInContext(source,c);
 await elements.get('open-library').onclick();
 await elements.get('library-start').onclick();
 assert.equal(storage['sudoku-library-v1'],undefined);
 assert.equal(begun.length,0);
 // Cancellation leaves the old save and its counters intact.
 await elements.get('open-library').onclick();
 await elements.get('library-start').onclick();
 accept();accept();
 assert.equal(begun.length,1);
 const saved=JSON.parse(storage['sudoku-library-v1']);
 assert.equal(saved.recent.length,1);assert.deepEqual(saved.completed,[]);
 // Restore an old save, complete it twice, and restore again.
 storage['sudoku-library-v1']=JSON.stringify({...saved,completed:[saved.recent[0].id,saved.recent[0].id]});
 vm.runInContext(source,c);
 assert.equal(c.SudokuLibrary.levelProgress([saved.recent[0].id],new Set(JSON.parse(storage['sudoku-library-v1']).completed)).count,1);
 // The shortcut uses the accepted difficulty even after the picker previews another level.
 elements.get('library-level').value='hard';
 await elements.get('new-sudoku').onclick();
 assert.equal(elements.get('library-dialog').open,false);
 assert.equal(JSON.parse(storage['sudoku-library-v1']).recent.at(-1).id,saved.recent[0].id);
 accept();
 const shortcut=JSON.parse(storage['sudoku-library-v1']).recent.at(-1);
 assert.equal(shortcut.level,'easy');
 assert.notEqual(shortcut.id,saved.recent[0].id);
});
