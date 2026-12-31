const sudokuStorage=globalThis.SudokuBackupStorage?.storage||globalThis.localStorage;
const $=id=>document.getElementById(id),empty=()=>({values:Array(81).fill(0),notes:Array.from({length:81},()=>[])});
let hint=null,hintRevealed=false;
let checkEntries=false;try{checkEntries=sudokuStorage.getItem('sudoku-check-entries')==='true';}catch{}
let configuredCheckEntries=checkEntries;
try{const active=JSON.parse(sudokuStorage.getItem('sudoku-active-options-v1')||'null');if(active&&typeof active.checkEntries==='boolean')checkEntries=active.checkEntries;}catch{}
function beginAttemptPreferences(){checkEntries=configuredCheckEntries;try{sudokuStorage.removeItem('sudoku-active-options-v1');}catch{}}
globalThis.SudokuAttemptPreferences={get:()=>({configured:configuredCheckEntries,active:checkEntries}),restore(configured){configuredCheckEntries=configured;}};
const checkEntryState=Sudoku.createEntryChecker();
let initial=empty(),state=empty(),selected=0,mode='value',history=[],future=[],pendingConfirm=null,photo=null,originalPhoto=null,ocrBusy=false;
let savedTiming,lastSavedBoard;
try{const saved=sudokuStorage.getItem('sudoku-notatnik-v1');if(saved){const data=JSON.parse(saved);state=Sudoku.validate(data);savedTiming=data.timing;}}catch{}
try{const saved=sudokuStorage.getItem('sudoku-notatnik-initial-v1');initial=saved?Sudoku.validate(JSON.parse(saved)):Sudoku.validate({values:state.values});}catch{initial=empty();}
SudokuSolveTime.restore(savedTiming,state.values.some(Boolean),state.values.every(Boolean)&&!Sudoku.conflicts(state.values).some(Boolean),()=>{
 try {
  if(lastSavedBoard&&sudokuStorage.getItem('sudoku-notatnik-v1')===lastSavedBoard)saveBoard();
 }catch{}
},()=>{closeToolbarMenus();render();});
function saveBoard(){
 const saved=JSON.stringify({...state,timing:SudokuSolveTime.snapshot()});
 sudokuStorage.setItem('sudoku-notatnik-v1',saved);
 lastSavedBoard=saved;
}
function message(text){$('status').textContent=text;}
function save(){
 const errorMessage='Nie udało się zapisać na urządzeniu. Możesz pobrać planszę do pliku.';
 let saved=true;
 try{
  saveBoard();
  sudokuStorage.setItem('sudoku-notatnik-initial-v1',JSON.stringify(initial));
 }catch{
  saved=false;
  message(errorMessage);
 }
 const note=$('save-note');
 note.hidden=saved;
}
function change(fn){clearHint();history.push(JSON.stringify({state,initial}));future=[];fn();render();save();}
const showConfirmation=GamesChestNewGameDialog.mount($('confirm-dialog'),{sharedWindow:true});
function confirmAction(title,description,action,opener,warnsAboutProgress=false){$('confirm-description').toggleAttribute('data-gc-dialog-warning',warnsAboutProgress);$('confirm-title').textContent=title;$('confirm-description').textContent=description;pendingConfirm=action;showConfirmation({opener});}
$('confirm-dialog').addEventListener('close',()=>{pendingConfirm=null;});
$('confirm-yes').onclick=()=>{const fn=pendingConfirm;pendingConfirm=null;$('confirm-dialog').close();fn?.();};
const cells=Array.from({length:81},(_,i)=>{const b=document.createElement('button');b.className='cell';b.onclick=()=>{selected=i;render();};b.onfocus=()=>{if(selected!==i){selected=i;render();}};$('board').append(b);return b;});
function candidateCalculationBlock(){if(!state.values.some(Boolean))return 'Najpierw wpisz lub wczytaj sudoku.';if(Sudoku.conflicts(state.values).some(Boolean))return 'Najpierw popraw konflikty liczb na planszy.';if(state.values.every(Boolean))return 'Plansza jest pełna — nie ma kandydatów do obliczenia.';return '';}
function render(){const candidateBlock=candidateCalculationBlock();for(const button of [$('calculate'),...document.querySelectorAll('[data-action="calculate"]')]){button.disabled=Boolean(candidateBlock);button.title=candidateBlock;}const entryCheck=checkEntryState(state,checkEntries);$('check-entries').checked=configuredCheckEntries;$('entry-check-status').hidden=!checkEntries;$('entry-check-status').textContent={off:'',ready:'Sprawdzanie wpisów włączone. Błędne cyfry oznaczamy symbolem ×.',unlocked:'Aby sprawdzać wpisy, najpierw wybierz „Zablokuj liczby początkowe”.',multiple:'Ta plansza ma wiele rozwiązań — sprawdzanie wpisów jest wstrzymane.',invalid:'Liczby początkowe nie mają rozwiązania — sprawdzanie wpisów jest wstrzymane.',limit:'Nie udało się potwierdzić jednego rozwiązania — sprawdzanie wpisów jest wstrzymane.'}[entryCheck.status];$('clue-lock').hidden=!state.values.some(Boolean);$('clue-lock').textContent=state.givens?.some(Boolean)?'Edytuj liczby początkowe':'Zablokuj liczby początkowe';$('erase').disabled=Sudoku.isGiven(state,selected);for(let n=1;n<=9;n++){const key=$('keypad').children[n-1],info=Sudoku.digitState(state.values,n);key.disabled=info.disabled;key.classList.toggle('digit-complete',info.complete);key.setAttribute('aria-label',info.complete?`${n}: komplet, 9 z 9 pól`:`${n}: ${info.count} z 9 pól${info.disabled?', sprawdź konflikty':''}`);key.title=info.complete?'Komplet: 9 z 9 pól':info.disabled?'Wpisano już co najmniej 9 razy — sprawdź konflikty':`${info.count} z 9 pól`;}const bad=Sudoku.conflicts(state.values),filled=state.values.filter(Boolean).length;const solved=filled===81&&!bad.some(Boolean);GameVictory(solved,globalThis.SudokuI18n?.text('✓ Sudoku rozwiązane!')??'✓ Sudoku rozwiązane!',$('board'));$('board').classList.toggle('solved',solved);cells.forEach((b,i)=>{b.className='cell'+(Sudoku.isGiven(state,i)?' given':'')+(Sudoku.peers(selected,i)?' peer':'')+(state.values[selected]&&state.values[i]===state.values[selected]?' same':'')+(selected===i?' selected':'')+(bad[i]?' conflict':'')+(entryCheck.wrong[i]?' wrong-entry':'')+(hintRevealed&&hint?.sources.includes(i)?' hint-source':'')+(hintRevealed&&hint?.groups?.[0].includes(i)?' hint-color-a':'')+(hintRevealed&&hint?.groups?.[1].includes(i)?' hint-color-b':'')+(hintRevealed&&hint?.targets.includes(i)?' hint-target':'');b.setAttribute('aria-invalid',String(entryCheck.wrong[i]));b.tabIndex=selected===i?0:-1;b.setAttribute('aria-label',`Wiersz ${Math.floor(i/9)+1}, kolumna ${i%9+1}: ${state.values[i]||'puste'}${!state.values[i]&&state.notes[i].length?', kandydaci '+state.notes[i].join(', '):''}${bad[i]?', konflikt':''}`);b.setAttribute('aria-pressed',String(selected===i));b.title=Sudoku.isGiven(state,i)?'Liczba początkowa — zablokowana':entryCheck.wrong[i]?'Błędny wpis':'';b.replaceChildren();if(state.values[i])b.textContent=state.values[i];else{const notes=document.createElement('span');notes.className='notes';for(let n=1;n<=9;n++){const x=document.createElement('span');x.textContent=state.notes[i].includes(n)?n:'';if(hintRevealed&&hint?.groups&&hint.sources.includes(i)&&n===hint.coloringDigit)x.className='colored-candidate';notes.append(x);}b.append(notes);}});$('filled').textContent=`${filled} / 81 pól`;$('board-state').textContent=bad.some(Boolean)?'Konflikt liczb':filled===81?'Sudoku ukończone ✓':filled?'W trakcie':'Pusta plansza';$('undo').disabled=SudokuSolveTime.paused||!history.length;$('redo').disabled=SudokuSolveTime.paused||!future.length;$('value-mode').classList.toggle('active',mode==='value');$('note-mode').classList.toggle('active',mode==='note');$('value-mode').setAttribute('aria-pressed',String(mode==='value'));$('note-mode').setAttribute('aria-pressed',String(mode==='note'));$('mode-help').textContent=mode==='value'?'Wpisz cyfrę w wybranym polu.':'Kliknij cyfrę, aby dodać lub usunąć kandydata.';const timingChanged=SudokuSolveTime.onBoard(filled>0,solved,entryCheck.status==='ready');
 globalThis.SudokuLibrary?.onRender?.(initial.values.join(''),solved,state.values,solved?SudokuSolveTime.snapshot():null,timingChanged);
 if(timingChanged)save();}
function clearHint(){$('hint-guide').open=false;$('hint-guide').hidden=true;$('hint-guide-text').textContent='';hint=null;hintRevealed=false;$('hint-result').hidden=true;$('hint-name').textContent='';$('hint-explanation').textContent='';$('hint-explanation').hidden=true;$('hint-legend').hidden=true;$('hint-reveal').hidden=true;}
$('check-entries').onclick=()=>{closeToolbarMenus();checkEntries=!configuredCheckEntries;configuredCheckEntries=checkEntries;try{sudokuStorage.removeItem('sudoku-active-options-v1');sudokuStorage.setItem('sudoku-check-entries',String(checkEntries));}catch{if($('preferences-status'))$('preferences-status').textContent='Nie udało się zapisać ustawień. Działają tylko w tej sesji.';}render();};
$('hint-technique').onclick=()=>{clearHint();const found=SudokuHints.findHint(state.values,state.notes,globalThis.SudokuLibrary?.hintOptions?.());$('hint-result').hidden=false;if(found.kind==='hint'){SudokuSolveTime.use('hint');save();globalThis.SudokuProgress?.assist();globalThis.SudokuTechniqueRewards?.assist?.();hint=found;$('hint-guide-text').textContent=SudokuHints.guides[found.technique]||'';$('hint-guide').hidden=!SudokuHints.guides[found.technique];$('hint-name').textContent='Technika: '+found.technique;$('hint-reveal').hidden=false;}else $('hint-name').textContent=found.message;render();};
$('hint-reveal').onclick=()=>{if(!hint)return;hintRevealed=true;$('hint-explanation').textContent=hint.explanation;$('hint-explanation').hidden=false;$('hint-legend').textContent=hint.groups?'Grupa A: niebieskie tło i ciągła ramka. Grupa B: fioletowe tło i przerywana ramka. Wyróżniona cyfra jest kolorowanym kandydatem. Bursztynowa ramka: eliminacje. Gruba ramka: wybrane pole.':'Gruba ramka: wybrane przez Ciebie pole. Niebieskie tło: pola tworzące wskazówkę. Bursztynowa obwódka: pola do usunięcia kandydatów.';$('hint-legend').hidden=false;$('hint-reveal').hidden=true;render();$('board').scrollIntoView({behavior:'smooth',block:'nearest'});};
$('hint-dismiss').onclick=()=>{clearHint();render();};
function setMode(m){mode=m;render();}
function enter(n){if(Sudoku.isGiven(state,selected)){message('To liczba początkowa. Aby ją zmienić, wybierz „Edytuj liczby początkowe”.');return;}if(Sudoku.digitState(state.values,n).disabled){message(`Cyfra ${n} występuje już 9 razy na planszy. Usuń lub cofnij wpis, aby użyć jej ponownie.`);return;}if(mode==='note'&&state.values[selected]){message('Aby dodać kandydatów, najpierw usuń liczbę z tego pola.');return;}change(()=>{if(mode==='value'){Sudoku.placeValue(state,selected,n);}else{const a=state.notes[selected];state.notes[selected]=a.includes(n)?a.filter(x=>x!==n):[...a,n].sort();}});message(mode==='note'?'Zmieniono kandydatów w wybranym polu.':'Wpisano liczbę i zaktualizowano kandydatów w wierszu, kolumnie i kwadracie 3 × 3.');}
for(let n=1;n<=9;n++){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-label',`Wpisz ${n}`);b.onclick=()=>enter(n);$('keypad').append(b);}
$('value-mode').onclick=()=>setMode('value');$('note-mode').onclick=()=>setMode('note');
$('erase').onclick=()=>{if(Sudoku.isGiven(state,selected))return;change(()=>{state.values[selected]=0;state.notes[selected]=[];});message('Wyczyszczono wybrane pole.');};
$('undo').onclick=()=>{if(history.length){clearHint();future.push(JSON.stringify({state,initial}));const previous=JSON.parse(history.pop());state=previous.state;initial=previous.initial;save();render();message('Cofnięto ostatnią zmianę.');}};
$('redo').onclick=()=>{if(future.length){clearHint();history.push(JSON.stringify({state,initial}));const next=JSON.parse(future.pop());state=next.state;initial=next.initial;save();render();message('Przywrócono ostatnią cofniętą zmianę.');}};
$('fill-singles').onclick=()=>{const result=Sudoku.fillSingles(state);if(result.error){message(result.error);return;}if(!result.count){message('Nie ma pustych pól z dokładnie jednym kandydatem w notatkach.');return;}SudokuSolveTime.use('singles',result.count);change(()=>{state=result.state;});message(`Wypełniono ${result.count} pól z pojedynczym kandydatem. Całą operację możesz cofnąć jednym krokiem.`);};
$('calculate').onclick=()=>{const blocked=candidateCalculationBlock();if(blocked){message(blocked);return;}globalThis.SudokuSolveTime?.use('candidates');change(()=>{state.notes=state.values.map((_,i)=>Sudoku.candidates(state.values,i));});const impossible=state.values.some((v,i)=>!v&&!state.notes[i].length);message(Sudoku.conflicts(state.values).some(Boolean)?'Obliczono kandydatów. Popraw zaznaczone na czerwono konflikty.':impossible?'Obliczono kandydatów. Co najmniej jedno puste pole nie ma możliwej cyfry — sprawdź wpisane liczby.':'Obliczono kandydatów. Możesz teraz edytować ich w trybie „Kandydaci”.');};
function replace(data,label,onAccepted,opener,timedPuzzle=null){const apply=()=>{beginAttemptPreferences();clearHint();history=[];future=[];state=structuredClone(data);initial=Sudoku.validate({values:data.givens?.some(Boolean)?data.givens:data.values,...(data.givens?{givens:data.givens}:{})});SudokuSolveTime.reset(timedPuzzle);if(timedPuzzle&&data.notes.some(notes=>notes.length))SudokuSolveTime.use('candidates');onAccepted?.();selected=0;render();save();message(label);};const hasBoard=state.values.some(Boolean)||state.notes.some(notes=>notes.length);
 const finished=timedPuzzle&&state.values.every(Boolean)&&!Sudoku.conflicts(state.values).some(Boolean);
 if(hasBoard&&!finished)confirmAction('Zastąpić obecną planszę?','Bieżąca plansza i notatki zostaną zastąpione.',apply,opener,true);
 else apply();
}
$('clear-notes').onclick=()=>{change(()=>{state.notes=Array.from({length:81},()=>[]);});message('Wyczyszczono wszystkich kandydatów. Liczby pozostały na planszy.');};
$('restart').onclick=()=>confirmAction('Rozpocząć sudoku od początku?','Przywrócisz liczby z punktu restartu i usuniesz kandydatów. Rozpoczniesz nową historię cofania. Ukończenia pozostaną zapisane.',()=>{beginAttemptPreferences();clearHint();history=[];future=[];state=structuredClone(initial);globalThis.SudokuSolveTime?.reset(globalThis.SudokuLibrary?.restart?.());render();save();message('Przywrócono początkową planszę.');},$('restart'),true);
$('clue-lock').onclick=()=>{if(state.givens?.some(Boolean)){confirmAction('Edytować liczby początkowe?','Blokada zostanie zdjęta. Po poprawieniu planszy wybierz „Zablokuj liczby początkowe”, aby ponownie zablokować liczby początkowe.',()=>{globalThis.SudokuSolveTime?.use('edited');change(()=>{state.givens=Array(81).fill(0);initial.givens=Array(81).fill(0);});message('Możesz poprawić liczby początkowe.');},$('clue-lock').closest?.('.toolbar-menu')?.querySelector('summary'));return;}if(!state.values.some(Boolean))return;if(Sudoku.conflicts(state.values).some(Boolean)){message('Najpierw popraw konflikty liczb na planszy.');return;}change(()=>{state.givens=[...state.values];initial=Sudoku.validate({values:state.values,givens:state.givens});});message('Liczby początkowe zablokowane. Miłego rozwiązywania!');};
$('reset').onclick=()=>replace(empty(),'Gotowe. Nowa plansza czeka na pierwszą liczbę.');
document.addEventListener('keydown',e=>{const key=Sudoku.normalizeDigits(e.key);if(SudokuSolveTime.paused||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.altKey)return;if((e.ctrlKey||e.metaKey)&&key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();return;}if((e.ctrlKey||e.metaKey)&&key.toLowerCase()==='y'){e.preventDefault();$('redo').click();return;}if(e.ctrlKey||e.metaKey)return;if(/^[1-9]$/.test(key)){e.preventDefault();enter(Number(key));}else if(['Backspace','Delete','0','.'].includes(key)){e.preventDefault();$('erase').click();}else if(key.toLowerCase()==='n'){e.preventDefault();setMode(mode==='value'?'note':'value');}else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)){e.preventDefault();const r=Math.floor(selected/9),c=selected%9;selected=key==='ArrowUp'?Math.max(0,r-1)*9+c:key==='ArrowDown'?Math.min(8,r+1)*9+c:key==='ArrowLeft'?r*9+Math.max(0,c-1):r*9+Math.min(8,c+1);render();cells[selected].focus();}});
const textDialog = $('text-dialog');
let textOpener;
let textRead = 0;
const textWindow = GamesChestDialogWindow.mount(textDialog, {
 accentHeader: true,
 restoreFocus: () => textOpener?.focus({ preventScroll: true }),
});
function openTextImport(opener) {
 textOpener = opener;
 textRead++;
 $('text-error').textContent = '';
 textWindow.render({ heading: SudokuI18n.text('Wczytaj sudoku z tekstu'), closeLabel: SudokuI18n.text('Zamknij') });
 textWindow.open();
}
$('import-text').onclick = () => openTextImport($('import-text'));
$('choose-text').onclick = () => $('text-file').click();
$('apply-text').onclick = () => {
 try {
  const data = Sudoku.parse($('text-input').value);
  textDialog.close();
  replace(data, 'Wczytano planszę z tekstu.', undefined, textOpener);
 } catch (error) {
  $('text-error').textContent = error.message;
 }
};
$('text-file').onchange = async ({ currentTarget: input }) => {
 const file = input.files[0];
 input.value = '';
 if (!file) return;
 const request = ++textRead;
 try {
  if (file.size > 1024 * 1024) throw Error('Plik tekstowy jest zbyt duży (maks. 1 MB).');
  const data = Sudoku.parse(await file.text());
  if (textDialog.open && request === textRead) {
   textDialog.close();
   replace(data, 'Wczytano planszę z pliku.', undefined, textOpener);
  }
 } catch (error) {
  if (textDialog.open && request === textRead) $('text-error').textContent = error.message;
 }
};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({...state,format:'sudoku-notatnik-v1'},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sudoku-notatnik.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Pobrano planszę i kandydatów. Możesz przywrócić je opcją „Z tekstu” → „Wybierz plik”.');};
const imageDialog = $('image-dialog');
let imageOpener;
let photoFileOpener;
const imageWindow = GamesChestDialogWindow.mount(imageDialog, {
 accentHeader: true,
 headingId: 'image-title',
 restoreFocus: () => imageOpener?.focus({ preventScroll: true }),
});
function renderImageWindow(heading) {
 imageWindow.render({ heading: SudokuI18n.text(heading), closeLabel: SudokuI18n.text('Zamknij') });
}
function choosePhotoFile(input, opener) {
 photoFileOpener = opener;
 input.click();
}
const importActions = {
 'import-text': openTextImport,
 'import-image': opener => choosePhotoFile($('image-file'), opener),
};
$('retake-photo').onclick = () => {
 if (ocrBusy) return;
 imageDialog.close();
 importActions['open-camera'](imageOpener);
};
$('import-image').onclick = () => importActions['import-image']($('import-image'));
function crop(){const size=Math.min(photo.width,photo.height)*Number($('crop-size').value)/100;return {size,x:(photo.width-size)*Number($('crop-x').value)/100,y:(photo.height-size)*Number($('crop-y').value)/100};}
function drawPhoto(){if(!photo)return;const c=$('image-preview'),ctx=c.getContext('2d'),scale=600/Math.max(photo.width,photo.height);c.width=Math.round(photo.width*scale);c.height=Math.round(photo.height*scale);ctx.drawImage(photo,0,0,c.width,c.height);ctx.fillStyle='#142b2960';ctx.fillRect(0,0,c.width,c.height);const {size,x,y}=crop();ctx.drawImage(photo,x,y,size,size,x*scale,y*scale,size*scale,size*scale);ctx.strokeStyle='#91bf65';ctx.lineWidth=2;ctx.strokeRect(x*scale,y*scale,size*scale,size*scale);ctx.lineWidth=.7;for(let n=1;n<9;n++){ctx.beginPath();ctx.moveTo((x+size*n/9)*scale,y*scale);ctx.lineTo((x+size*n/9)*scale,(y+size)*scale);ctx.moveTo(x*scale,(y+size*n/9)*scale);ctx.lineTo((x+size)*scale,(y+size*n/9)*scale);ctx.stroke();}ctx.fillStyle='#355e4c';for(const [cx,cy]of [[x,y],[x+size,y],[x,y+size],[x+size,y+size]]){ctx.fillRect(cx*scale-6,cy*scale-6,12,12);ctx.strokeRect(cx*scale-6,cy*scale-6,12,12);}}
// Pointer coordinates include object-fit letterboxing on wide webcam photos.
let cropDrag=null;
function photoPoint(e){const c=$('image-preview'),r=c.getBoundingClientRect(),scale=Math.min(r.width/photo.width,r.height/photo.height);return {x:(e.clientX-r.left-(r.width-photo.width*scale)/2)/scale,y:(e.clientY-r.top-(r.height-photo.height*scale)/2)/scale};}
$('image-preview').onpointerdown=e=>{if(!photo||ocrBusy)return;const p=photoPoint(e),region=crop();const r=e.currentTarget.getBoundingClientRect(),hit=24/Math.min(r.width/photo.width,r.height/photo.height),corner=[[0,0],[1,0],[0,1],[1,1]].find(([a,b])=>Math.hypot(p.x-region.x-a*region.size,p.y-region.y-b*region.size)<=hit);cropDrag=corner?{id:e.pointerId,corner,anchorX:region.x+(1-corner[0])*region.size,anchorY:region.y+(1-corner[1])*region.size}:{id:e.pointerId,dx:p.x-region.x,dy:p.y-region.y};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();};
$('image-preview').onpointermove=e=>{if(!cropDrag||cropDrag.id!==e.pointerId||ocrBusy)return;const p=photoPoint(e),region=crop(),clamp=v=>Math.max(0,Math.min(100,v));let x=p.x-cropDrag.dx,y=p.y-cropDrag.dy,size=region.size;if(cropDrag.corner){const [right,bottom]=cropDrag.corner,max=Math.min(right?photo.width-cropDrag.anchorX:cropDrag.anchorX,bottom?photo.height-cropDrag.anchorY:cropDrag.anchorY),min=Math.min(photo.width,photo.height)*.1;size=Math.max(min,Math.min(max,((p.x-cropDrag.anchorX)*(right?1:-1)+(p.y-cropDrag.anchorY)*(bottom?1:-1))/2));x=right?cropDrag.anchorX:cropDrag.anchorX-size;y=bottom?cropDrag.anchorY:cropDrag.anchorY-size;$('crop-size').value=size/Math.min(photo.width,photo.height)*100;size=crop().size;}$('crop-x').value=photo.width===size?50:clamp(x/(photo.width-size)*100);$('crop-y').value=photo.height===size?50:clamp(y/(photo.height-size)*100);drawPhoto();$('ocr-review').hidden=true;$('apply-image').hidden=true;};
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('image-preview').addEventListener(event,()=>{cropDrag=null;});
function fineRotatePhoto(){if(!originalPhoto||ocrBusy)return;const angle=Number($('photo-angle').value),c=document.createElement('canvas');c.width=originalPhoto.width;c.height=originalPhoto.height;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.translate(c.width/2,c.height/2);ctx.rotate(angle*Math.PI/180);ctx.drawImage(originalPhoto,-c.width/2,-c.height/2);photo=c;$('photo-angle-value').textContent=angle.toFixed(1)+'°';drawPhoto();$('ocr-review').hidden=true;$('apply-image').hidden=true;}
$('photo-angle').oninput=fineRotatePhoto;
$('reset-photo-angle').onclick=()=>{$('photo-angle').value=0;fineRotatePhoto();};
async function rotatePhoto(direction){if(!photo||ocrBusy)return;try{const c=document.createElement('canvas');c.width=photo.height;c.height=photo.width;const ctx=c.getContext('2d');ctx.translate(c.width/2,c.height/2);ctx.rotate(direction*Math.PI/2);ctx.drawImage(photo,-photo.width/2,-photo.height/2);await openPhoto(c);}catch(error){$('ocr-status').textContent='Nie udało się obrócić zdjęcia. Spróbuj ponownie.';}}
$('rotate-photo-left').onclick=()=>rotatePhoto(-1);
$('rotate-photo-right').onclick=()=>rotatePhoto(1);
for(const id of ['crop-size','crop-x','crop-y'])$(id).oninput=()=>{drawPhoto();$('ocr-review').hidden=true;$('apply-image').hidden=true;};
function showImageReview(){ const thumbnail=$('ocr-thumbnail'),context=thumbnail.getContext('2d'),region=crop();context.fillStyle='white';context.fillRect(0,0,thumbnail.width,thumbnail.height);context.drawImage(photo,region.x,region.y,region.size,region.size,0,0,thumbnail.width,thumbnail.height);$('image-source').open=false;renderImageWindow('Sprawdź rozpoznaną planszę');$('ocr-review').hidden=false;$('apply-image').hidden=false;$('edit-image-crop').hidden=false;$('recognize').textContent='Rozpoznaj ponownie';$('recognize').classList.replace('primary','secondary');$('ocr-review-title').focus({preventScroll:true});imageWindow.body.scrollTop=0;}
$('edit-image-crop').onclick=()=>{$('image-source').open=true;imageWindow.body.scrollTop=0;$('recognize').focus({preventScroll:true});};
async function openPhoto(source,opener=imageOpener){$('image-source').open=true;renderImageWindow('Dopasuj ramkę do planszy');$('recognize').textContent='Rozpoznaj cyfry';$('recognize').classList.replace('secondary','primary');$('edit-image-crop').hidden=true;const next=await createImageBitmap(source);originalPhoto?.close?.();originalPhoto=next;photo=next;$('photo-angle').value=0;$('photo-angle-value').textContent='0.0°';$('crop-size').value=90;$('crop-x').value=50;$('crop-y').value=50;$('ocr-status').textContent='Przeciągnij narożnik ramki, aby zmienić jej rozmiar, lub jej środek, aby ją przesunąć. Suwak „Wyprostuj zdjęcie” pozwala skorygować lekkie pochylenie; zielone linie powinny pokrywać się z siatką. Ramka powinna obejmować dokładnie całą siatkę 9 × 9 pól, bez marginesów. Następnie wybierz „Rozpoznaj cyfry” i sprawdź wynik przed wczytaniem planszy.';$('ocr-review').hidden=true;$('apply-image').hidden=true;drawPhoto();imageOpener=opener;if(!imageDialog.open)imageWindow.open();else imageWindow.body.scrollTop=0;}
async function importPhotoFile(e){const file=e.target.files[0];if(!file)return;try{if(file.size>20*1024*1024)throw Error('Obraz jest zbyt duży. Wybierz plik do 20 MB.');await openPhoto(file,photoFileOpener);}catch(err){message('Nie udało się otworzyć obrazu. '+err.message);}finally{e.target.value='';}}
$('image-file').onchange=importPhotoFile;
$('camera-file').onchange=importPhotoFile;
let enginePromise;
function loadEngine(){if(!enginePromise)enginePromise=new Promise((resolve,reject)=>{if(window.Tesseract)return resolve(window.Tesseract);const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';script.onload=()=>resolve(window.Tesseract);script.onerror=()=>{enginePromise=null;script.remove();reject(Error('Nie udało się przygotować rozpoznawania cyfr. Sprawdź połączenie z internetem i spróbuj ponownie.'));};document.head.append(script);});return enginePromise;}
$('image-dialog').addEventListener('cancel',e=>{if(ocrBusy)e.preventDefault();});
$('recognize').onclick=async()=>{if(!photo||ocrBusy)return;ocrBusy=true;imageWindow.close.disabled=true;$('recognize').disabled=true;$('apply-image').hidden=true;$('ocr-review').hidden=true;document.querySelectorAll('#image-dialog input,#retake-photo,#rotate-photo-left,#rotate-photo-right,#reset-photo-angle').forEach(e=>e.disabled=true);let worker,fallbackWorker,fallbackPromise;try{$('ocr-status').textContent='Przygotowuję rozpoznawanie cyfr… Pierwsze uruchomienie może potrwać chwilę.';const T=await loadEngine();worker=await T.createWorker('eng');await worker.setParameters({tessedit_char_whitelist:'123456789',tessedit_pageseg_mode:'10',user_defined_dpi:'300'});const region=crop(),values=Array(81).fill(0),uncertain=new Set();for(let i=0;i<81;i++){$('ocr-status').textContent=`Rozpoznawanie pola ${i+1} z 81…`;const prepared=SudokuOCR.prepareCell(photo,region,i);if(prepared){const result=await SudokuOCR.recognizeCell(worker,prepared,async()=>{if(!fallbackPromise)fallbackPromise=T.createWorker('eng',0,{legacyCore:true,legacyLang:true,cachePath:'sudoku-ocr-legacy-v1'}).then(w=>{fallbackWorker=w;return w;});return fallbackPromise;});values[i]=result.digit;if(result.uncertain)uncertain.add(i);}}$('review-grid').replaceChildren();values.forEach((v,i)=>{const input=document.createElement('input');input.type='text';input.inputMode='numeric';input.maxLength=1;input.value=v||'';if(uncertain.has(i)){input.classList.add('ocr-uncertain');input.title='Niepewny odczyt — sprawdź z obrazkiem';}input.setAttribute('aria-label',`Wiersz ${Math.floor(i/9)+1}, kolumna ${i%9+1}`);input.oninput=()=>input.value=Sudoku.normalizeDigits(input.value).replace(/[^1-9]/g,'').slice(0,1);$('review-grid').append(input);});showImageReview();$('ocr-status').textContent=`Rozpoznano ${values.filter(Boolean).length} cyfr. Sprawdź wynik z obrazkiem. Pola z niepewnym odczytem (${uncertain.size}) mają bursztynowe tło.`;}catch(err){$('ocr-status').textContent='Rozpoznawanie nie powiodło się. '+err.message;}finally{if(worker)await worker.terminate();if(fallbackWorker)await fallbackWorker.terminate();ocrBusy=false;imageWindow.close.disabled=false;$('recognize').disabled=false;document.querySelectorAll('#image-dialog input,#retake-photo,#rotate-photo-left,#rotate-photo-right,#reset-photo-angle').forEach(e=>e.disabled=false);}};
$('apply-image').onclick=()=>{const data=empty();data.values=[...$('review-grid').children].map(x=>Number(x.value)||0);$('image-dialog').close();replace(data,'Wczytano sprawdzoną planszę z obrazka.',undefined,imageOpener);};
save();
render();

// Keep a single set of editing controls; relocate it next to the board on phones.
const phoneLayout=window.matchMedia('(max-width: 640px)');
function positionEntryControls(){
 const entry=$('entry-controls');
 if(phoneLayout.matches||document.body.classList.contains('sudoku-fullscreen')){$('mobile-entry-slot').append(entry);}
 else{$('desktop-entry-slot').append(entry);}
}
phoneLayout.addEventListener('change',positionEntryControls);
positionEntryControls();

const toolbarMenus=[...document.querySelectorAll('.toolbar-menu')];
function closeToolbarMenus(){toolbarMenus.forEach(menu=>menu.open=false);}
for(const menu of toolbarMenus)menu.addEventListener('toggle',()=>{if(menu.open)toolbarMenus.filter(other=>other!==menu).forEach(other=>other.open=false);});
document.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
 const action = button.dataset.action;
 const opener = button.closest('.toolbar-menu')?.querySelector('summary') ?? button;
 closeToolbarMenus();
 if (Object.hasOwn(importActions, action)) importActions[action](opener);
 else $(action).click();
 if (action === 'hint-technique') $('hint-name').focus();
}));
$('clue-lock').addEventListener('click',event=>{
 const menu=event.currentTarget.closest('.toolbar-menu');
 menu.open=false;
 if(!document.querySelector('dialog[open]'))menu.querySelector('summary').focus();
});
document.addEventListener('click',event=>{if(!event.target.closest('.quick-toolbar'))closeToolbarMenus();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){const open=toolbarMenus.find(menu=>menu.open);if(open){event.preventDefault();closeToolbarMenus();open.querySelector('summary').focus();}}});
