(function(root){
'use strict';
const localStorage=root.SudokuBackupStorage?.storage||root.localStorage;
const preview=root.SudokuDifficulty?.enabled(root.location)===true,previewLevels=root.SudokuDifficulty?.levels||[],isolated=root.SudokuDifficulty?.isPreview(root.location)===true,storageKey=isolated?'sudoku-library-technique-preview-v1':'sudoku-library-v1';
const levels=['easy','medium','hard','expert'],labels={easy:'Łatwy',medium:'Średni',hard:'Trudny',expert:'Ekspert'};
function dailyId(ids,date=new Date().toISOString().slice(0,10)){if(!ids.length)return null;let hash=2166136261;for(const c of 'sudoku-exchange-v1:'+date)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;return ids[hash%ids.length];}
function chooseId(ids,completed,random=Math.random,exclude){const fresh=ids.filter(id=>!completed.has(id)&&id!==exclude),pool=fresh.length?fresh:ids.filter(id=>id!==exclude);return pool.length?pool[Math.min(pool.length-1,Math.floor(Math.max(0,random())*pool.length))]:ids[0]||null;}
function levelProgress(ids,completed){
 const unique=[...new Set(ids)];
 const count=unique.filter(id=>completed.has(id)).length;
 return {count,total:unique.length,exhausted:unique.length>0&&count===unique.length};
}
function matchesGivens(givens,values){return /^[0-9]{81}$/.test(givens)&&values.length===81&&[...givens].every((d,i)=>d==='0'||Number(d)===values[i]);}
const api={dailyId,chooseId,matchesGivens,levels,levelProgress};root.SudokuLibrary=api;if(typeof module!=='undefined')module.exports=api;
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),dialog=$('library-dialog'),levelSelect=$('library-level'),status=$('library-status'),start=$('library-start'),daily=$('library-daily');
const quickStart=$('new-sudoku'),openPicker=$('open-library');
const notesCheckbox=$('library-notes');let autoNotes=false;
try{autoNotes=localStorage.getItem('sudoku-library-notes')==='true';}catch{}
api.setAutoNotes=value=>{if(typeof value!=='boolean')return false;autoNotes=value;let saved=true;try{localStorage.setItem('sudoku-library-notes',String(value));}catch{saved=false;}if(typeof root.Event==='function')document.dispatchEvent?.(new root.Event('sudoku-library-notes-change'));return saved;};
api.getAutoNotes=()=>autoNotes;
const pickerLevels=preview?previewLevels.map(l=>l.id):levels;
const levelNames=preview?Object.fromEntries(previewLevels.map(({id,label})=>[id,label])):labels;
api.levelNames=levelNames;
if(preview){
 const tile=(l,i)=>`<label class="difficulty-choice"><input type="radio" name="library-difficulty" id="library-level-${l.id}" value="${l.id}" ${l.id==='gentle'?'checked':''}><span class="difficulty-tile gc-new-game-dialog__option"><span class="difficulty-bars gc-new-game-dialog__option-accent" aria-hidden="true">${'●'.repeat(i+1)}</span><span>${l.label}</span><small data-gc-option-status class="difficulty-progress" id="library-progress-${l.id}" hidden><span id="library-progress-${l.id}-label" class="difficulty-progress-label"></span><span aria-hidden="true">✓ <bdi id="library-progress-${l.id}-value" dir="ltr"></bdi></span></small></span></label>`;
 const fieldset=dialog.querySelector('.difficulty-picker');
 fieldset.classList.add('technique-picker');
 fieldset.innerHTML=`
  <legend><span data-gc-info-for="difficulty-info"><span>Poziom trudności</span></span></legend>
  <div id="difficulty-info" class="setting-description" hidden>
   ${previewLevels.map(l=>`<p><strong>${l.label}</strong> · <span>${l.description}</span></p>`).join('')}
  </div>
  <div class="difficulty-options">${previewLevels.slice(0,4).map(tile).join('')}</div>
  <section class="advanced-levels" aria-labelledby="library-advanced-title">
   <h3 id="library-advanced-title">Szukasz ekstremalnego wyzwania?</h3>
   <div class="difficulty-options">${previewLevels.slice(4).map((l,i)=>tile(l,i+4)).join('')}</div>
  </section>`;
 levelSelect.value='gentle';
 if(isolated){const badge=document.createElement('p');badge.className='help difficulty-preview-note';badge.textContent='Test nowych poziomów. Ukończenia i plakietki są zapisywane osobno.';fieldset.before(badge);}
 root.SudokuProgress?.onBoard(null,false);
 root.SudokuTechniqueRewards?.bind?.();
}
const levelInputs=pickerLevels.map(level=>$('library-level-'+level));
function selectedLevel(){return preview?(levelInputs.find(input=>input.checked)?.value||'gentle'):levelSelect.value;}
for(const input of levelInputs)input.onchange=()=>{if(input.checked){levelSelect.value=input.value;paintRepeatNotice();}};
const completed=new Set(),recent=new Map(),cache=new Map();let manifestPromise,manifest=null,puzzleLevels,epoch=0,current=null;
const progressByLevel=new Map();
const backup=root.SudokuProgressBackup;
let times={};
function readProgress(){
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const id of saved.completed||[])if(/^[a-f0-9]{16}$/.test(id))completed.add(id);
 if(backup?.validTimes(saved.times))times=backup.mergeTimes(times,saved.times);
 return saved;
}
try{for(const record of readProgress().recent||[])if(/^[a-f0-9]{16}$/.test(record.id)&&/^[0-9]{81}$/.test(record.givens)&&levels.includes(record.level)&&Number.isFinite(record.rating))recent.set(record.givens,record);}catch{}
api.backupData=()=>{try{readProgress();}catch{}return {completed:[...completed],recent:[...recent.values()],times};};
api.restoreBackup=(ids,best)=>{completed.clear();for(const id of ids)completed.add(id);times=best??{};paintLevelProgress();};
api.bestTimes=()=>{
 try{readProgress();}catch{}
 const best={};
 for(const [level,seconds] of Object.values(times))best[level]=Math.min(best[level]??Infinity,seconds);
 return best;
};
api.completedHistory=async function(records={}){
 try{readProgress();}catch{}
 const dates=isolated?{}:records;
 const ids=new Set([...completed,...Object.keys(dates)]);
 if(!ids.size)return [];
 await getManifest();
 puzzleLevels??=new Map(pickerLevels.flatMap(level=>
  manifest.levels[level].chunks.flatMap(chunk=>chunk.ids.map(id=>[id,level]))));
 return [...ids].filter(id=>/^[a-f0-9]{16}$/.test(id)).map(id=>{
  const record=dates[id],best=times[id],libraryLevel=puzzleLevels.get(id);
  const knownLevel=preview?record?.techniqueLevel:record?.level;
  const level=libraryLevel??[knownLevel,best?.[0]].find(value=>pickerLevels.includes(value));
  const date=record?.date;
  return {id,level,date:/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))?date:null,
   seconds:best?.[1],canReplay:Boolean(libraryLevel)};
 }).sort((a,b)=>(b.date??'').localeCompare(a.date??''));
};
function persist(){try{readProgress();localStorage.setItem(storageKey,JSON.stringify({completed:[...completed],recent:[...recent.values()].slice(-1000),times}));}catch{status.textContent='Postęp nie może być zapisany na tym urządzeniu. Nadal możesz grać.';}}
function timedPuzzle(record){
 const level=preview?record?.previewLevel:record?.level;
 return pickerLevels.includes(level)?{id:record.id,level}:null;
}
function recordTime(record,result){
 if(!root.SudokuSolveTime?.ranked(result)||record.id!==result.puzzle.id||
    timedPuzzle(record)?.level!==result.puzzle.level)return false;
 const level=result.puzzle.level,seconds=Math.floor(result.ms/1000),previous=times[record.id];
 if(previous?.[0]===level&&previous[1]<=seconds)return false;
 times[record.id]=[level,Math.min(seconds,previous?.[1]??seconds)];
 return true;
}
function paintRepeatNotice(){
 const exhausted=progressByLevel.get(selectedLevel())?.exhausted;
 const repeat=$('library-repeat');
 repeat.hidden=!exhausted;
 repeat.textContent=exhausted?'Poziom ukończony. Losowanie wybierze powtórkę. Łamigłówka dnia może być powtórką.':'';
}
function paintLevelProgress(){
 if(!manifest)return;
 const number=new Intl.NumberFormat(root.SudokuI18n?.language||'pl');
 for(const level of pickerLevels){
  const progress=levelProgress(manifest.levels[level].chunks.flatMap(chunk=>chunk.ids),completed);
  progressByLevel.set(level,progress);
  const ratio=`${number.format(progress.count)} / ${number.format(progress.total)}`;
  const counter=$('library-progress-'+level);
  const label=`Ukończone na tym urządzeniu: ${ratio}`;
  $('library-progress-'+level+'-value').textContent=ratio;
  $('library-progress-'+level+'-label').textContent=label;
  counter.title=label;
  counter.hidden=false;
 }
 paintRepeatNotice();
}
async function json(file){const response=await fetch(new URL('puzzles/'+file,document.baseURI));if(!response.ok)throw Error('library-fetch');return response.json();}
function getManifest(){if(!manifestPromise)manifestPromise=json(preview?'technique-levels.json':'manifest.json').then(data=>{if(data.format!==1||!pickerLevels.every(l=>data.levels?.[l]?.chunks?.length))throw Error('manifest');manifest=data;if(preview){for(const l of previewLevels)for(const c of data.levels[l.id].chunks)for(const r of recent.values())if(c.ids.includes(r.id))r.previewLevel=l.id;persist();api.onRender(initial.values.join(''),state.values.every(Boolean)&&!Sudoku.conflicts(state.values).some(Boolean),state.values);}return data;}).catch(error=>{manifestPromise=null;throw error;});return manifestPromise;}
function getChunk(file){if(!/^(easy|medium|hard|expert)-\d+\.json$/.test(file))return Promise.reject(Error('chunk'));if(!cache.has(file))cache.set(file,json(file).catch(e=>{cache.delete(file);throw e;}));return cache.get(file);}
function setBusy(busy){quickStart.disabled=openPicker.disabled=start.disabled=daily.disabled=busy;levelSelect.disabled=busy;for(const input of levelInputs)input.disabled=busy;}
api.onRender=(givens,solved,values,result,justFinished=false)=>{current=recent.get(givens)||null;const info=$('library-current');info.hidden=!current;if(current)info.textContent=preview&&current.previewLevel?`Poziom: ${previewLevels.find(l=>l.id===current.previewLevel)?.label||labels[current.level]} · Sudoku #${current.id}`:`Poziom: ${labels[current.level]} · Sudoku #${current.id} · Ocena SE: ${current.rating.toFixed(1)}`;if(current&&solved&&matchesGivens(current.givens,values)){
 const first=!completed.has(current.id),best=recordTime(current,result);
 if(first && justFinished && !isolated && !result?.edited && result?.puzzle?.id===current.id && root.SudokuProgress) {
   const level=previewLevels.findIndex(item=>item.id===current.previewLevel);
   if(level>=0) root.GamesChestCoins?.submit(String(current.id),{won:true,builtIn:true,level});
 }
 if(first||best){completed.add(current.id);persist();if(first)paintLevelProgress();}
 }if(preview)root.SudokuTechniqueRewards?.onBoard?.(current,Boolean(current&&solved&&matchesGivens(current.givens,values)),{errors:typeof checkEntries!=='undefined'&&checkEntries});if(!isolated&&(!preview||!current||current.previewLevel))root.SudokuProgress?.onBoard(current?{...current,techniqueLevel:current.previewLevel}:null,Boolean(current&&solved&&matchesGivens(current.givens,values)),{errors:typeof checkEntries!=='undefined'&&checkEntries});};
function lastChoice(){
 const record=[...recent.values()].at(-1);
 const level=preview?record?.previewLevel:record?.level;
 return pickerLevels.includes(level)?{level,isDaily:Boolean(record.dailyDate)}:null;
}
const restoredChoice=lastChoice();
if(restoredChoice){
 levelSelect.value=restoredChoice.level;
 for(const [index,input] of levelInputs.entries())input.checked=pickerLevels[index]===restoredChoice.level;
}
let pickerOpener;
async function showPicker(opener){
 if(start.disabled)return;
 pickerOpener=opener;
 const request=++epoch;
 openNewGameDialog(opener);
 setBusy(true);
 status.textContent='Wczytywanie biblioteki…';
 try{
  await getManifest();
  if(request!==epoch||!dialog.open)return;
  try{readProgress();}catch{}
  paintLevelProgress();
  status.textContent='';
 }catch{
  if(request===epoch&&dialog.open)status.textContent='Nie udało się wczytać biblioteki. Sprawdź internet i spróbuj ponownie.';
 }finally{
  if(request===epoch)setBusy(false);
 }
}
openPicker.onclick=()=>showPicker(openPicker);
quickStart.onclick=()=>{
 const choice=lastChoice();
 return choice?loadPuzzle(choice):showPicker(quickStart);
};
dialog.addEventListener('close',()=>{epoch++;setBusy(false);});
const showNewGameDialog=root.GamesChestNewGameDialog.mount(dialog,{sharedWindow:true});
function openNewGameDialog(opener){
 notesCheckbox.checked=false;
 showNewGameDialog({opener});
}
levelSelect.onchange=paintRepeatNotice;
document.addEventListener?.('sudoku-language-change',paintLevelProgress);

async function loadPuzzle({isDaily=false,level=selectedLevel(),replay}={}){
 if(start.disabled)return;
 const fromPicker=!replay&&dialog.open;
 const fillNotes=!replay&&(fromPicker?notesCheckbox.checked:autoNotes);
 const request=++epoch;
 const dailyDate=isDaily?new Date().toISOString().slice(0,10):null;
 setBusy(true);
 if(fromPicker)status.textContent='Wczytywanie planszy…';
 try{
  const data=await getManifest();
  const entries=data.levels[level].chunks;
  const ids=entries.flatMap(c=>c.ids);
  const id=replay?.id??(isDaily?dailyId(ids,dailyDate):chooseId(ids,completed,Math.random,current?.id));
  const chunk=entries.find(c=>c.ids.includes(id));
  if(!chunk)throw Error('puzzle');
  const records=await getChunk(chunk.file);
  const record=records.find(p=>p.id===id);
  if(!record||!/^[0-9]{81}$/.test(record.givens)||!Number.isFinite(record.rating))throw Error('puzzle');
  if(request!==epoch||(fromPicker&&!dialog.open))return;
  if(replay){
   if(replay.signal.aborted||!replay.dialog.open)return;
  }else if(!fromPicker&&document.querySelector('dialog[open]'))return;

  const sourceLevel=preview?chunk.file.split('-')[0]:level,previewLevel=preview?level:undefined;
  const values=[...record.givens].map(Number);
  const board=Sudoku.validate({values,givens:values});
  if(fillNotes)board.notes=board.values.map((_,i)=>Sudoku.candidates(board.values,i));
  if(fromPicker)dialog.close();
  replay?.dialog.close();
  let accepted=false;
  replace(board,isDaily?'Wczytano dzisiejszą łamigłówkę. Miłego rozwiązywania!':'Wczytano sudoku z biblioteki. Miłego rozwiązywania!',()=>{
   if(accepted)return;
   accepted=true;
   recent.delete(record.givens);
   recent.set(record.givens,{id:record.id,givens:record.givens,level:sourceLevel,previewLevel,rating:record.rating,dailyDate});
   while(recent.size>1000)recent.delete(recent.keys().next().value);
   persist();
   if(preview)root.SudokuTechniqueRewards?.begin?.({...record,previewLevel});
   if(!isolated)root.SudokuProgress?.begin({...record,level:sourceLevel,techniqueLevel:previewLevel},dailyDate);
  },replay?.opener??(fromPicker?pickerOpener:quickStart),{id:record.id,level});
  return true;
 }catch{
  if(replay)return false;
  if(request!==epoch||(fromPicker&&!dialog.open))return;
  const error='Nie udało się wczytać planszy. Spróbuj ponownie; obecne sudoku pozostaje bez zmian.';
  if(!fromPicker){
   if(document.querySelector('dialog[open]'))return;
   openNewGameDialog(quickStart);
  }
  status.textContent=error;
 }finally{
  if(request===epoch)setBusy(false);
 }
}
api.replay=(id,source)=>loadPuzzle({level:puzzleLevels?.get(id),replay:{id,...source}});
api.restart=()=>{if(!current)return;if(preview)root.SudokuTechniqueRewards?.begin?.({...current,previewLevel:current.previewLevel});if(!isolated)root.SudokuProgress?.begin({...current,techniqueLevel:current.previewLevel},current.dailyDate||null);return timedPuzzle(current);};
api.hintOptions=()=>preview&&current?.previewLevel?{maxTier:previewLevels.find(l=>l.id===current.previewLevel)?.tier}:{};
start.onclick=()=>loadPuzzle();daily.onclick=()=>loadPuzzle({isDaily:true});
if(!state.givens&&recent.has(initial.values.join(''))&&matchesGivens(initial.values.join(''),state.values)){state.givens=[...initial.values];initial.givens=[...initial.values];save();render();}
api.onRender(initial.values.join(''),state.values.every(Boolean)&&!Sudoku.conflicts(state.values).some(Boolean),state.values);
if(preview&&current)getManifest().catch(()=>{});
})(globalThis);
