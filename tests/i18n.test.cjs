const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),I=require('../dist/i18n.js'),C=require('../dist/locales.js'),H=require('../dist/hints.js'),S=require('../dist/logic.js');
const langs=['en','es','de','zh-Hans','hi','fr','ar','it','uk'];
test('all catalog entries contain all nine translations and matching placeholders',()=>{
 for(const [source,targets]of Object.entries(C)){assert.equal(targets.length,9,source);const slots=s=>[...s.matchAll(/\{(\d+)\}/g)].map(m=>m[1]).sort().join();for(const target of targets){assert(target.trim(),source);assert.equal(slots(target),slots(source),source);}}
});
test('every supported technique and guide is translated',()=>{
 for(const [name,guide]of Object.entries(H.guides))for(const lang of langs){assert(C[name],name);assert(C[guide],name);assert.notEqual(I.text(guide,lang),guide,name);assert(!/[ąćęłńśźż]/i.test(I.text(guide,lang)),name);}
});
test('browser language negotiation and unsupported fallback',()=>{
 assert.equal(I.resolveLanguage(['pt-BR','es-MX']),'es');assert.equal(I.resolveLanguage(['de-AT']),'de');assert.equal(I.resolveLanguage(['fr-CA']),'fr');assert.equal(I.resolveLanguage(['it-IT']),'it');assert.equal(I.resolveLanguage(['ar-EG']),'ar');assert.equal(I.resolveLanguage(['hi-IN']),'hi');assert.equal(I.resolveLanguage(['zh-CN']),'zh-Hans');assert.equal(I.resolveLanguage(['zh-TW']),'zh-Hans');assert.equal(I.resolveLanguage(['pl-PL']),'pl');assert.equal(I.resolveLanguage(['pt']),'en');assert.equal(I.resolveLanguage([]),'en');assert.equal(I.resolveLanguage(undefined),'en');assert.equal(I.resolveLanguage(null),'en');assert.equal(I.resolveLanguage(['']),'en');
});
test('dynamic progress, coordinates, proof histories and OCR summaries preserve values',()=>{
 const cases=['Wiersz 3, kolumna 8: puste, kandydaci 2, 6, konflikt','Rozpoznawanie pola 47 z 81…','Rozpoznano 24 cyfr. Sprawdź wynik z obrazkiem. Pola z niepewnym odczytem (3) mają bursztynowe tło.','Wypełniono 17 pól z pojedynczym kandydatem. Całą operację możesz cofnąć jednym krokiem.','W aktualnym układzie: W wierszu 4 wszystkie miejsca dla cyfry 6 leżą także w kwadracie 5. Usuń wyłącznie wskazanych kandydatów: wiersz 5, kolumna 8 → 6; wiersz 6, kolumna 8 → 6.'];
 for(const source of cases)for(const lang of langs){const translated=I.text(source,lang);assert.notEqual(translated,source,source);assert(!/[ąćęłńśźż]/i.test(translated),translated);assert.deepEqual((translated.match(/\d+/g)||[]).sort(),(source.match(/\d+/g)||[]).sort(),translated);}
});
test('actual deduction explanations translate without losing elimination coordinates',()=>{
 const solved=[...'534678912672195348198342567859761423426853791713924856961537284287419635345286179'].map(Number);let seed=123;
 for(let trial=0;trial<8;trial++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const values=solved.map((n,i)=>(i*13+seed)%10<3?n:0),notes=values.map((_,i)=>S.candidates(values,i));let count=0;for(const h of H.deductions(notes)){for(const lang of langs){const translated=I.text(h.explanation,lang);assert(!/[ąćęłńśźż]/i.test(translated),translated);assert.deepEqual(translated.match(/\d+/g),h.explanation.match(/\d+/g));}if(++count>20)break;}}
});
test('Polish source remains unchanged and unknown text is not invented',()=>{assert.equal(I.text('Wczytaj','pl'),'Wczytaj');assert.equal(I.text('Device busy: camera 2','en'),'Device busy: camera 2');});
test('switching language restores original text, preserves input and tolerates blocked storage',()=>{
 const handlers={},storage=new Map(),nodes=[{nodeValue:' Wczytaj ',parentElement:{closest(){return null;}}}],select={value:'',getAttribute(name){return this[name];},setAttribute(name,value){this[name]=value;},addEventListener(n,fn){handlers[n]=fn;}},input={value:'123',hidden:true},document={documentElement:{lang:'pl'},getElementById(){return select;},createTreeWalker(){let i=0;return {nextNode:()=>nodes[i++]||null};},querySelectorAll(){return [];},querySelector(){return null;},body:{},dispatchEvent(event){handlers[event.type]=(handlers[event.type]||0)+1;}};
 const c={Event:class{constructor(type){this.type=type;}},SudokuLocales:C,document,navigator:{languages:['en-US']},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},NodeFilter:{SHOW_TEXT:4},MutationObserver:class{observe(){}},queueMicrotask};vm.createContext(c);vm.runInContext(fs.readFileSync(require.resolve('../dist/i18n.js'),'utf8'),c);assert.equal(nodes[0].nodeValue,' Import ');c.SudokuI18n.setLanguage('es');assert.equal(nodes[0].nodeValue,' Cargar ');assert.equal(select['aria-label'],'Idioma');assert.equal(storage.get('sudoku-language'),'es');c.SudokuI18n.setLanguage('pl');assert.equal(nodes[0].nodeValue,' Wczytaj ');assert.equal(select['aria-label'],'Język');assert.equal(input.value,'123');assert(input.hidden);assert.equal(document.documentElement.lang,'pl');c.SudokuI18n.setLanguage('ar');assert.equal(document.documentElement.dir,'rtl');assert(handlers['sudoku-language-change']>=4);c.SudokuI18n.setLanguage('pl');assert.equal(document.documentElement.dir,'ltr');c.localStorage.setItem=()=>{throw Error('blocked');};assert.doesNotThrow(()=>c.SudokuI18n.setLanguage('de'));
});

test('all static interface labels have catalog or dynamic-template coverage',()=>{
 const html=fs.readFileSync(require.resolve('../dist/index.html'),'utf8').replace(/<([a-z][a-z0-9]*)\b[^>]*translate="no"[^>]*>[\s\S]*?<\/\1>/gi,''),labels=[...html.matchAll(/>([^<>]+)</g)].map(m=>m[1]),attributes=[...html.matchAll(/(?:aria-label|title)="([^"]+)"/g)].map(m=>m[1]),keys=new Set(Object.keys(C).map(s=>s.replace(/\s+/g,' ').trim()));
 for(let source of [...labels,...attributes]){source=source.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();if(!/[A-Za-zĄąĆćĘęŁłŃńÓóŚśŹźŻż]/.test(source)||['Polski','English','Español','Deutsch','Language / Język','हिन्दी','Français','العربية','Italiano'].includes(source)||/^v\d+\.\d+\.\d+$/.test(source))continue;assert(keys.has(source)||I.text(source,'en')!==source,source);}
});

test('every technique has a multi-paragraph lesson in every language without board coordinates',()=>{
 for(const [name,guide]of Object.entries(H.guides))for(const lang of ['pl',...langs]){const lesson=I.text(guide,lang);assert(lesson.split(/\n\s*\n/).length>=3,name+' '+lang);assert(lesson.length>(lang==='zh-Hans'?100:300),name+' '+lang);assert(!/wiersz \d+, kolumna \d+|row \d+, column \d+/.test(lesson),name);}
});

test('translated coordinates keep row and column identities in Hindi and Arabic',()=>{assert.equal(I.text('wiersz 3, kolumna 8','hi'),'पंक्ति 3, स्तंभ 8');const ar=I.text('wiersz 3, kolumna 8','ar').replace(/[\u2068\u2069]/g,'');assert.equal(ar,'الصف 3، العمود 8');});

test('Skyscraper explanation translates in every language and preserves coordinates',()=>{
 const values=[...'030107400006000053000006000904000500200030009000040800020700080500928000000000060'].map(Number),notes=values.map((_,i)=>S.candidates(values,i));const h=[...H.deductions(notes)].find(h=>h.technique==='Skyscraper');assert(h);for(const lang of langs){const text=I.text(h.explanation,lang);assert(!/[ąćęłńśźż]/i.test(text),text);assert.deepEqual(text.match(/\d+/g),h.explanation.match(/\d+/g));}
});

test('credits page uses shared return links on either end of its content and translates all labels',()=>{
 const html=fs.readFileSync(require.resolve('../dist/credits.html'),'utf8');
 const main=html.match(/<main class="gc-credits-page__main">\s*([\s\S]*?)<\/main>/)[1];
 const backLink='<p class="gc-credits-page__return"><a href="./" data-gc-back-link translate="no">Wróć do gry</a></p>';
 assert.ok(main.startsWith(backLink));
 assert.ok(main.trimEnd().endsWith(backLink));
 const panels = [...main.matchAll(/<section (?:data-gc-project-credits|[^>]*?data-gc-credits-section="([^"]+)")/g)]
  .map(([, section]) => section || 'project');
 assert.deepEqual(panels, ['project', 'data', 'dependencies', 'shared', 'code-license']);
 assert.match(html, /data-gc-shared-credit="artworkSource"/);
 assert.doesNotMatch(html, /data-gc-shared-credit="courtCards"/);
 const linkedLicenses = [...main.matchAll(/href="licenses\/([^"]+)"/g)].map(([, file]) => file);
 assert.deepEqual(linkedLicenses.sort(), fs.readdirSync(require('node:path').join(__dirname, '../dist/licenses')).sort());
 assert.doesNotMatch(html, /github\.com\/walczynskir\/sudoku-notatnik/);
 assert.doesNotMatch(html, /data-gc-game-header/);
 assert.doesNotMatch(html, /id="(?:language-select|theme-select|contrast-toggle|large-text)"/);
 assert(html.includes('src="i18n.js?v='));
 const readable=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g,'').replace(/<([a-z][a-z0-9]*)\b[^>]*translate="no"[^>]*>[\s\S]*?<\/\1>/g,'');
 for(const match of readable.matchAll(/>([^<>]+)</g)){const key=match[1].trim();if(!key)continue;assert(C[key],key);for(const [i,lang] of langs.entries())assert.equal(I.text(key,lang),C[key][i],key+' '+lang);}
});
test('progress interface, rewards and badge conditions are translated in every supported language',()=>{const P=require('../dist/progress.js'),tracker=P.createTracker();const source=fs.readFileSync(require.resolve('../dist/progress.js'),'utf8'),html=source.match(/dialog\.innerHTML='([^']+)';/)[1],labels=[...html.matchAll(/>([^<>]+)</g)].map(m=>m[1]),attrs=[...html.matchAll(/(?:aria-label|title)="([^"]+)"/g)].map(m=>m[1]);for(const label of [...labels,...attrs,...tracker.badges().flatMap(b=>[b.title,b.condition,b.group])]){if(!/[A-Za-zĄąĆćĘęŁłŃńÓóŚśŹźŻż]/.test(label))continue;for(const lang of langs){const t=I.text(label,lang);assert(C[label]||(/^[135] sudoku$/.test(label)&&C['{0} sudoku'])||t!==label,`${lang}: ${label}`);assert(!/[ąćęłńśźż]/i.test(t),`${lang}: ${t}`);}}});
test('progress counters and accessibility descriptions preserve every numeric value',()=>{const samples=['Dzisiaj: 2 z 3 sudoku','Setka 2: 23/100','23 / 100 · Ukończone kolekcje: 1 · Łącznie 123 / 10 000','Zdobyte: 3 / 12','3 · Bez podpowiedzi','Ukończono 2 z 3. Pucharek czeka na realizację celu.','🏆 Cel zrealizowany! Ukończono dzisiaj: 3. Zdobyte puchary: 7.','Dzisiaj: 2 z 3 sudoku. Setka 2: 23 ze 100. Łącznie 123 z 10 000. Zdobyte puchary: 7. Otwórz moje postępy'];for(const text of samples)for(const lang of langs){const t=I.text(text,lang);assert.notEqual(t,text,`${lang}: ${text}`);assert(!/[ąćęłńśźż]/i.test(t),`${lang}: ${t}`);assert.deepEqual((t.match(/\d+/g)||[]).sort(),(text.match(/\d+/g)||[]).sort(),`${lang}: ${t}`);}});

test("Ukrainian browser detection and coordinates",()=>{assert.equal(I.resolveLanguage(["uk-UA"]),"uk");assert.equal(I.text("wiersz 3, kolumna 8","uk"),"рядок 3, стовпець 8");assert.equal(I.text("Nowa gra","uk"),"Нова гра");});

test('footer mutations do not rewrite an unchanged document language',()=>{
 const writes=[];
 const pending=[];
 let observeBody;
 const values={lang:'pl',dir:'ltr'};
 const html=new Proxy(values,{set(target,key,value){writes.push(key);target[key]=value;return true;}});
 const select={addEventListener(){},getAttribute(name){return this[name];},setAttribute(name,value){this[name]=value;}};
 const document={
  documentElement:html,body:{},getElementById:()=>select,
  createTreeWalker:()=>({nextNode:()=>null}),querySelectorAll:()=>[],
  querySelector:()=>null,dispatchEvent(){}
 };
 const context={
  document,navigator:{languages:['pl']},Node:{ELEMENT_NODE:1},NodeFilter:{SHOW_TEXT:4},
  Event:class{},localStorage:{getItem:()=>null,setItem(){}},
  MutationObserver:class{constructor(callback){observeBody=callback; }observe(){}},
  queueMicrotask:callback=>pending.push(callback)
 };
 vm.runInNewContext(fs.readFileSync(require.resolve('../dist/i18n.js'),'utf8'),context);
 context.SudokuI18n.setLanguage('ar');
 assert.deepEqual(values,{lang:'ar',dir:'rtl'});
 assert.deepEqual(writes,['lang','dir']);
 const gallery={nodeType:1,closest:selector=>selector.includes('.gc-theme-gallery')?gallery:null};
 observeBody([{target:gallery}]);
 assert.equal(pending.length,0);
 const footer={nodeType:1,closest:()=>null};
 observeBody([{target:footer}]);
 pending.shift()();
 assert.deepEqual(writes,['lang','dir']);
});
