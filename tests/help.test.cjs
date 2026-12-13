const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../dist/help.js'),'utf8');
function boot() {
 const nodes=new Map(),events={},timers=new Map();
 let id=0,focused=false;
 function el() {
  return {
   children:[], dataset:{}, classList:{add(){}},
   append(...n){this.children.push(...n);},
   replaceChildren(...n){this.children=n;},
   setAttribute(){},
   querySelector(selector){if(!nodes.has(selector))nodes.set(selector,el());return nodes.get(selector);},
   addEventListener(name,fn){events[name]=fn;},
   focus(){focused=true;},
  };
 }
 const trigger=el();
 nodes.set('open-help',trigger);
 const c={
  document:{body:el(),hidden:false,createElement:el,getElementById:name=>nodes.get(name),
   addEventListener(name,fn){events[name]=fn;}},
  setInterval(fn){timers.set(++id,fn);return id;},
  clearInterval(key){timers.delete(key);},
  localStorage:new Proxy({},{get(){throw Error('Help must not access saved games');}}),
  SudokuI18n:{text:label=>label},
  GamesChestToolbar:{focus:node=>node.focus()},
  GamesChestHelpDialog:{mount(dialog,{opener,beforeOpen,restoreFocus}){
   opener.onclick=beforeOpen;
   dialog.close=()=>{events.close();restoreFocus();};
   nodes.set('dialog',dialog);
   return ()=>{};
  }},
 };
 vm.createContext(c);
 vm.runInContext(source,c);
 return {c,nodes,events,timers,focused:()=>focused};
}
test('demo is paused initially, uses 81 sample cells and reveals the hint only on request',()=>{const b=boot(),n=b.nodes;n.get('open-help').onclick();assert.equal(b.timers.size,0);assert(n.get('#help-prev').disabled);assert(n.get('#help-demo').hidden);assert(n.get('#help-prev').hidden);n.get('#help-play').onclick();assert(!n.get('#help-demo').hidden);n.get('#help-play').onclick();assert.equal(n.get('#help-scene').children[0].children.length,81);for(let i=0;i<4;i++)n.get('#help-next').onclick();assert(n.get('#help-next').disabled);assert(!n.get('#help-reveal').hidden);assert(n.get('#help-hint-detail').hidden);assert(!n.get('#help-description').textContent.includes('5'));n.get('#help-reveal').onclick();assert(!n.get('#help-hint-detail').hidden);assert.equal(n.get('#help-scene').children[0].children[40].textContent,'5');n.get('#help-prev').onclick();assert(n.get('#help-hint-detail').hidden);});
test('manual navigation, closing and backgrounding stop autoplay; reopening resets the demo',()=>{const b=boot(),n=b.nodes;n.get('open-help').onclick();n.get('#help-play').onclick();assert.equal(b.timers.size,1);[...b.timers.values()][0]();assert.equal(n.get('#help-step').textContent,'2 / 5');n.get('#help-next').onclick();assert.equal(b.timers.size,0);n.get('#help-play').onclick();b.c.document.hidden=true;b.events.visibilitychange();assert.equal(b.timers.size,0);n.get('#help-play').onclick();n.get('dialog').close();assert.equal(b.timers.size,0);assert(b.focused());n.get('open-help').onclick();assert.equal(n.get('#help-step').textContent,'1 / 5');assert.equal(b.timers.size,0);assert(n.get('#help-demo').hidden);});
test('all help text has translations in all ten supported languages',()=>{const I=require('../dist/i18n.js'),C=require('../dist/locales.js'),strings=require('./fixtures/help-strings.json');for(const s of strings){assert(C[s],s);for(const lang of I.languages){assert(I.text(s,lang));if(lang!=='pl')assert.notEqual(I.text(s,lang),s,`${lang}: ${s}`);}}});
test('sample candidate and single demonstrations are consistent with Sudoku rules',()=>{const S=require('../dist/logic.js'),g=source.match(/const givens='(\d+)'/)[1],values=[...g].map(Number);assert.deepEqual(S.candidates(values,2),[1,2,4]);assert.deepEqual(S.candidates(values,40),[5]);values[2]=4;assert(!S.conflicts(values).some(Boolean));});
