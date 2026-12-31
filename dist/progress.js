/* Progress is enabled by default; ?features=no-gamification is an opt-out. */
(function(root){
'use strict';
const localStorage=root.SudokuBackupStorage?.storage||root.localStorage;
function featureEnabled(location){
 const flags=new URLSearchParams(location?.search||'').get('features')?.split(',')??[];
 const hostname=location?.hostname??'';
 const supported=['localhost','127.0.0.1','[::1]','rsudoku.pl','www.rsudoku.pl','walczynskir.github.io'].includes(hostname);
 return !flags.includes('no-gamification')&&supported;
}
const enabled=featureEnabled(root.location);
function dateKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
function weekKey(date=new Date()){const monday=new Date(date.getFullYear(),date.getMonth(),date.getDate());monday.setDate(monday.getDate()-(monday.getDay()+6)%7);return dateKey(monday);}
function dateFromKey(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d);}
function createTracker(saved={},legacy=[]){
 const data={records:{},sessions:{},...saved};data.records=data.records&&typeof data.records==='object'?data.records:{};data.sessions=data.sessions&&typeof data.sessions==='object'?data.sessions:{};
 data.goals=data.goals&&typeof data.goals==='object'?data.goals:{};data.awards=data.awards&&typeof data.awards==='object'?data.awards:{};
 if(![0,3,5,7].includes(data.weeklyTarget))data.weeklyTarget=5;
 data.dailyGoals=data.dailyGoals&&typeof data.dailyGoals==='object'?data.dailyGoals:{};data.dailyAwards=data.dailyAwards&&typeof data.dailyAwards==='object'?data.dailyAwards:{};
 if(!Number.isInteger(data.dailyTarget)||data.dailyTarget<0||data.dailyTarget>99)data.dailyTarget=3;
 data.unlockedThemes=Array.isArray(data.unlockedThemes)?data.unlockedThemes:[];
 data.badges=data.badges&&typeof data.badges==='object'?data.badges:{};
 const old=new Set(legacy);
 function restoreDailyBadge(){
  if(data.badges['rhythm-3'])return false;
  const thirdDay=Object.keys(data.dailyAwards).sort()[2];
  if(!thirdDay&&!data.unlockedThemes.includes('aurora'))return false;
  data.badges['rhythm-3']={date:thirdDay||dateKey()};
  return true;
 }
 restoreDailyBadge();
 function daily(date=new Date()){const day=dateKey(date),count=Object.values(data.records).filter(r=>r.date===day).length,target=data.dailyGoals[day]??data.dailyTarget;return {day,count,target,complete:target>0&&count>=target,earned:Boolean(data.dailyAwards[day]),trophies:Object.keys(data.dailyAwards).length};}
 function awardDaily(date){const d=daily(date);if(d.complete&&!d.earned)data.dailyAwards[d.day]={target:d.target};}
 function collection(){const total=new Set([...old,...Object.keys(data.records)]).size,capped=Math.min(total,10000),finished=Math.floor(capped/100);return {total,number:Math.min(100,finished+1),count:capped===10000?100:capped%100,finished};}

 function badges(){const total=collection().total,trophies=Object.keys(data.dailyAwards).length,records=Object.values(data.records),groups=[
  ...[[100,'Pierwsza setka','Ⅰ'],[200,'Dwie setki','Ⅱ'],[500,'Pięć setek','Ⅴ'],[1000,'Dziesięć setek','Ⅹ']].map(([goal,title,icon])=>({id:'hundreds-'+goal,group:'Setki',title,icon,goal,value:total,condition:`Ukończ ${goal} różnych plansz z biblioteki.`})),
  ...[[3,'Dobry początek'],[7,'W swoim rytmie'],[15,'Stały bywalec'],[30,'Miesiąc celów']].map(([goal,title])=>({id:'rhythm-'+goal,group:'Regularność',title,icon:'☀',goal,value:trophies,condition:`Zrealizuj cel dnia ${goal} razy. Dni nie muszą być kolejne.`})),
  ...[['easy','Pierwszy łatwy','1'],['medium','Pierwszy średni','2'],['hard','Pierwszy trudny','3'],['expert','Pierwszy ekspert','4']].map(([level,title,icon])=>({id:'level-'+level,group:'Odkrywca poziomów',title,icon,goal:1,value:records.filter(r=>r.level===level&&!r.techniqueLevel).length,condition:`Ukończ planszę na poziomie: ${({easy:'łatwy',medium:'średni',hard:'trudny',expert:'ekspert'})[level]}.`}))];
 return groups.map(b=>({...b,earned:Boolean(data.badges[b.id]),earnedAt:data.badges[b.id]?.date||null}));}
 function unlockBadges(date=new Date()){const unlocked=[];for(const b of badges())if(b.value>=b.goal&&!b.earned){data.badges[b.id]={date:dateKey(date)};unlocked.push(b.id);}return unlocked;}
 function weekly(date=new Date()){const week=weekKey(date),end=dateFromKey(week);end.setDate(end.getDate()+7);const count=Object.values(data.records).filter(r=>r.date>=week&&r.date<dateKey(end)).length,target=data.goals[week]??data.weeklyTarget;return {week,count,target,complete:target>0&&count>=target,earned:Boolean(data.awards[week]),trophies:Object.keys(data.awards).length};}
 function award(date){const w=weekly(date);if(w.target>0&&w.count>=w.target&&!w.earned)data.awards[w.week]={target:w.target,date:dateKey(date)};}

 return {data,daily,collection,badges,unlockBadges,restoreCompleted(ids){old.clear();for(const id of ids)old.add(id);return restoreDailyBadge();},setDailyGoal(target,date=new Date()){if(!Number.isInteger(target)||target<0||target>99)return false;data.dailyTarget=target;data.dailyGoals[dateKey(date)]=target;awardDaily(date);unlockBadges(date);return true;},weekly,setGoal(target,date=new Date()){if(![0,3,5,7].includes(target))return false;data.weeklyTarget=target;data.goals[weekKey(date)]=target;award(date);return true;},begin(record,dailyDate=null){data.sessions[record.id]={help:false,level:record.level,techniqueLevel:record.techniqueLevel,dailyDate};},assist(id){if(data.sessions[id])data.sessions[id].help=true;},finish(record,date=dateKey()){
  const session=data.sessions[record.id];if(old.has(record.id)||data.records[record.id])return false;
  data.records[record.id]={level:record.level,techniqueLevel:record.techniqueLevel,help:session?session.help:null,date,dailyDate:session?.dailyDate||null};award(dateFromKey(date));awardDaily(dateFromKey(date));unlockBadges(dateFromKey(date));return true;
 },summary(){const records=Object.values(data.records),ids=new Set([...old,...Object.keys(data.records)]);return {total:ids.size,without:records.filter(r=>r.help===false).length,withHelp:records.filter(r=>r.help===true).length,unknown:[...old].filter(id=>!data.records[id]).length+records.filter(r=>r.help===null).length,levels:new Set(records.map(r=>r.level)).size,days:[...new Set(records.filter(r=>r.dailyDate).map(r=>r.date))]};}};
}
if(typeof module!=='undefined')module.exports={createTracker,dateKey,weekKey,featureEnabled};
if(!enabled||typeof document==='undefined')return;
let saved={},legacy=[];try{saved=JSON.parse(localStorage.getItem('sudoku-progress-preview-v1')||'{}');legacy=JSON.parse(localStorage.getItem('sudoku-library-v1')||'{}').completed||[];}catch{}
const tracker=createTracker(saved,legacy);let active=null,storageOK=true;
function recentWeekCount(){
 const start=tracker.weekly().week,end=dateFromKey(start);
 end.setDate(end.getDate()+7);
 const limit=dateKey(end);
 return statisticsReset.records(Object.entries(tracker.data.records))
  .filter(([,record])=>record.date>=start&&record.date<limit).length;
}
function persist(){try{localStorage.setItem('sudoku-progress-preview-v1',JSON.stringify(tracker.data));storageOK=true;}catch{storageOK=false;}}
const button=document.createElement('button');
button.type='button';
button.id='my-progress';
button.dataset.gcPagePart='progress';
button.className='progress-launch secondary';
button.innerHTML=`
 <span class="progress-launch-label goal-title"><span>Cel dzienny</span> <bdi></bdi></span>
 <span class="progress-launch-label collection-launch-title"><span></span> <bdi></bdi></span>
 <progress class="goal-meter" aria-hidden="true"></progress>
 <progress class="collection-launch-meter" max="100" aria-hidden="true"></progress>`;
document.querySelector('.workspace').before(button);
const dialog=document.createElement('dialog');
dialog.id='progress-dialog';
dialog.innerHTML='<section class="goal-settings"><label for="daily-goal">Twój cel dzienny</label><select id="daily-goal"><option value="1">1 sudoku</option><option value="3">3 sudoku</option><option value="5">5 sudoku</option><option value="custom">Własny cel</option><option value="0">Bez celu</option></select><label class="custom-goal-label" for="custom-daily-goal" hidden>Ile sudoku dziennie? (1–99)</label><input id="custom-daily-goal" type="number" min="1" max="99" step="1" hidden><p class="goal-error error" role="alert"></p><p class="goal-summary" role="status"></p><p class="help">Nowy dzień, nowy cel. Każda nowa plansza liczy się tak samo — także z pomocą. Cel możesz zmienić lub wyłączyć.</p></section><section class="collection-card"><h3 class="collection-title"></h3><progress class="collection-meter" max="100" aria-label="Postęp kolekcji"></progress><p class="collection-copy"></p><p class="collection-award"></p><p class="help">Każde 100 różnych plansz tworzy kolekcję. Sam wybierasz poziom.</p></section><details class="progress-details"><summary>Statystyki, osiągnięcia i kalendarz</summary><p class="progress-total"></p><div class="progress-stats"></div><section class="badge-album"><h3>Kolekcje plakietek</h3><p class="badge-album-count"></p><div class="badge-groups"></div></section><h3 class="progress-month">Sudoku dnia — ten miesiąc</h3><div class="progress-calendar"></div><p class="help">● Ukończone Sudoku dnia (lokalna data).</p><p class="help">„Bez podpowiedzi” oznacza brak podpowiedzi techniki i oznaczania błędów. Kandydaci i wypełnianie pojedynczych są dozwolone. Wcześniejsze wyniki nie mają danych o pomocy. Każda plansza liczy się raz.</p></details><p class="progress-storage help"></p>';
const collectionRewardCards=(root.SudokuTheme?.collectionRewards||[]).map(({id,name,goal})=>{
 const card=document.createElement('section');
 card.className='reward-card';
 const title=document.createElement('h3');
 title.textContent=name;
 const condition=document.createElement('p');
 condition.textContent=`Ukończ ${goal} różnych plansz z biblioteki.`;
 const meter=document.createElement('progress');
 meter.max=goal;
 meter.setAttribute('aria-label',name+' — postęp');
 const status=document.createElement('p');
 const choose=document.createElement('button');
 choose.type='button';
 choose.className='secondary';
 choose.textContent='Zastosuj motyw';
 choose.onclick=()=>root.SudokuTheme.set(id);
 card.append(title,condition,meter,status,choose);
 dialog.querySelector('.progress-details').before(card);
 return {goal,meter,status,choose};
});
document.body.append(dialog);
const completedHistory=document.createElement('details');
completedHistory.className='completed-history';
completedHistory.innerHTML=`
 <summary>Ukończone łamigłówki</summary>
 <fieldset class="completed-history__filter" disabled>
  <legend>Poziom trudności</legend>
  <div class="completed-history__choices">
   <label class="completed-history__all"><input type="radio" name="completed-level" value="" checked><span>Wszystkie poziomy</span></label>
  </div>
 </fieldset>
 <p class="completed-history__status" role="status" hidden></p>
 <button class="gc-dialog-button" type="button" data-history-retry hidden>Spróbuj ponownie</button>
 <ul class="completed-history__list" role="list"></ul>
 <button class="gc-dialog-button" type="button" data-history-more hidden>Pokaż więcej</button>`;
dialog.querySelector('.progress-details').before(completedHistory);
const historyLevel=completedHistory.querySelector('fieldset');
const historyChoices=historyLevel.querySelector('.completed-history__choices');
const historyList=completedHistory.querySelector('ul');
const historyStatus=completedHistory.querySelector('[role="status"]');
const historyMore=completedHistory.querySelector('[data-history-more]');
const historyRetry=completedHistory.querySelector('[data-history-retry]');
const historyPageSize=15;
let historyEntries=[],historyLimit=historyPageSize,historyLoading=false,replayRequest;

function setHistoryStatus(text=''){
 historyStatus.textContent=text;
 historyStatus.hidden=!text;
}
function historyRow(entry,dates){
 const row=document.createElement('li');
 row.tabIndex=-1;
 const title=document.createElement('strong');
 const id=document.createElement('bdi');
 id.dir='ltr';
 id.textContent='#'+entry.id;
 title.append('Sudoku ',id);
 const metadata=document.createElement('dl');
 const add=(label,value)=>{
  const term=document.createElement('dt'),data=document.createElement('dd');
  term.textContent=label;
  data.append(value);
  metadata.append(term,data);
 };
 let date='Brak daty';
 if(entry.date){
  date=document.createElement('time');
  date.dateTime=entry.date;
  date.textContent=dates.format(dateFromKey(entry.date));
  date.translate=false;
 }
 let time='Brak rekordu';
 if(entry.seconds!==undefined){
  time=document.createElement('bdi');
  time.dir='ltr';
  time.textContent=root.SudokuSolveTime.formatTime(entry.seconds);
 }
 add('Poziom trudności',root.SudokuLibrary.levelNames[entry.level]??'Nieznany poziom');
 add('Pierwsze ukończenie',date);
 add('Najlepszy czas bez pomocy',time);
 row.append(title,metadata);
 if(entry.canReplay){
  const replay=document.createElement('button');
  replay.type='button';
  replay.className='gc-dialog-button';
  replay.textContent='Zagraj ponownie';
  replay.setAttribute('aria-label',`Zagraj ponownie w sudoku ${entry.id}`);
  replay.onclick=()=>replayCompleted(entry.id);
  row.append(replay);
 }else{
  const unavailable=document.createElement('p');
  unavailable.textContent='Plansza niedostępna w bibliotece.';
  row.append(unavailable);
 }
 return row;
}
function paintHistory(retainRows=false){
 const level=historyLevel.querySelector('input:checked').value;
 const entries=historyEntries.filter(entry=>!level||entry.level===level);
 const dates=new Intl.DateTimeFormat(root.SudokuI18n?.language||'pl',{dateStyle:'medium'});
 if(!retainRows)historyList.replaceChildren();
 for(const entry of entries.slice(historyList.childElementCount,historyLimit))historyList.append(historyRow(entry,dates));
 historyMore.hidden=entries.length<=historyLimit;
 setHistoryStatus(entries.length?'':historyEntries.length?'Brak ukończonych łamigłówek na tym poziomie.':'Brak ukończonych łamigłówek.');
}
async function refreshHistory(){
 if(historyLoading||!completedHistory.open||!root.SudokuLibrary)return;
 if(historyChoices.childElementCount===1){
  for(const [id,name] of Object.entries(root.SudokuLibrary.levelNames)){
   const label=document.createElement('label');
   const radio=document.createElement('input');
   const caption=document.createElement('span');
   radio.type='radio';
   radio.name='completed-level';
   radio.value=id;
   caption.textContent=name;
   label.append(radio,caption);
   historyChoices.append(label);
  }
 }
 historyLoading=true;
 historyLevel.disabled=true;
 historyRetry.hidden=historyMore.hidden=true;
 historyList.replaceChildren();
 setHistoryStatus('Wczytywanie biblioteki…');
 try{
  historyEntries=await root.SudokuLibrary.completedHistory(tracker.data.records);
  paintHistory();
 }catch{
  historyList.replaceChildren();
  historyRetry.hidden=false;
  setHistoryStatus('Nie udało się wczytać biblioteki. Sprawdź internet i spróbuj ponownie.');
 }finally{
  historyLevel.disabled=!historyRetry.hidden;
  historyLoading=false;
 }
}
async function replayCompleted(id){
 if(replayRequest)return;
 const request=new AbortController();
 replayRequest=request;
 setHistoryStatus('Wczytywanie planszy…');
 try{
  const loaded=await root.SudokuLibrary.replay(id,{dialog,opener:button,signal:request.signal});
  if(!loaded&&!request.signal.aborted){
   setHistoryStatus('Nie udało się wczytać planszy. Spróbuj ponownie; obecne sudoku pozostaje bez zmian.');
   historyStatus.scrollIntoView({block:'nearest'});
  }
 }finally{
  if(replayRequest===request)replayRequest=null;
 }
}
historyLevel.onchange=()=>{historyLimit=historyPageSize;paintHistory();};
historyMore.onclick=()=>{
 const firstNewRow=historyList.childElementCount;
 historyLimit+=historyPageSize;
 paintHistory(true);
 historyList.children[firstNewRow]?.focus();
};
historyRetry.onclick=refreshHistory;
completedHistory.addEventListener('toggle',()=>{if(dialog.open)refreshHistory();});
const paintProgress = root.GamesChestProgressOverview.mount({
 trigger:button,dialog,beforeOpen:paint,onOpen:refreshHistory,onClose(){
  replayRequest?.abort();
  replayRequest=null;
 }
});
const statisticsReset=createStatisticsReset('sudoku-statistics-baseline-v1','#progress-dialog .progress-details',
 ()=>({...tracker.summary(),ids:Object.keys(tracker.data.records)}),
 ()=>{if(dialog.open)paint();});
const toast=document.createElement('p');toast.className='badge-toast';toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);let toastTimer;
tracker.setDailyGoal(tracker.daily().target);tracker.unlockBadges();persist();const knownBadges=new Set(tracker.badges().filter(b=>b.earned).map(b=>b.id));
function announceBadges(){const fresh=tracker.badges().filter(b=>b.earned&&!knownBadges.has(b.id));if(!fresh.length)return;for(const b of fresh)knownBadges.add(b.id);toast.replaceChildren(document.createTextNode(fresh.length===1?'Nowa plakietka: ':'Nowe plakietki: '));fresh.forEach((b,i)=>{if(i)toast.append(document.createTextNode(', '));const name=document.createElement('span');name.textContent=b.title;toast.append(name);});toast.append(document.createTextNode('!'));toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},6000);}
function paintBadges(){
 const techniqueLevels=root.SudokuDifficulty?.enabled(root.location);
 const all=tracker.badges().filter(b=>!techniqueLevels||b.group!=='Odkrywca poziomów'||b.earned);
 all.push(...(root.SudokuTechniqueRewards?.badges?.()??[]));
 dialog.querySelector('.badge-album-count').textContent=`Zdobyte: ${all.filter(b=>b.earned).length} / ${all.length}`;
 const container=dialog.querySelector('.badge-groups');
 container.replaceChildren();
 for(const group of new Set(all.map(b=>b.group))){
  const section=document.createElement('section');
  const heading=document.createElement('h4');
  const grid=document.createElement('ul');
  heading.textContent=group==='Odkrywca poziomów'&&techniqueLevels?'Wcześniejsze poziomy':group;
  section.append(heading);
  if(group==='Plakietki samodzielności'){
   const rules=document.createElement('p');
   rules.className='help';
   rules.textContent='Plakietkę zdobywasz za pierwsze samodzielne rozwiązanie na danym poziomie. Podpowiedzi techniki i oznaczanie błędów wykluczają zaliczenie. Kandydaci i wypełnianie pojedynczych są dozwolone.';
   section.append(rules);
   if(root.SudokuTechniqueRewards.storageAvailable===false){
    const warning=document.createElement('p');
    warning.className='help';
    warning.textContent='Nie udało się zapisać nagród. Są dostępne tylko w tej sesji.';
    section.append(warning);
   }
  }
  grid.className='badge-grid';
  for(const badge of all.filter(b=>b.group===group)){
   const card=document.createElement('li');
   card.className='badge-card'+(badge.earned?' earned':'');
   card.dataset.group=group;
   const icon=document.createElement('span');
   icon.className='badge-emblem';
   icon.setAttribute('translate','no');
   icon.textContent=badge.icon;
   icon.setAttribute('aria-hidden','true');
   const title=document.createElement('strong');
   title.textContent=badge.title;
   card.append(icon,title);
   if(badge.condition){
    const condition=document.createElement('p');
    condition.textContent=badge.condition;
    card.append(condition);
   }
   const status=document.createElement('p');
   status.className='badge-state';
   status.dir=badge.earned?'auto':'ltr';
   status.textContent=badge.earned?'✓ Zdobyta':`${Math.min(badge.value,badge.goal)} / ${badge.goal}`;
   const meter=document.createElement('progress');
   meter.max=badge.goal;
   meter.value=Math.min(badge.value,badge.goal);
   meter.setAttribute('aria-label',badge.title+' — postęp');
   card.append(status,meter);
   if(badge.earnedAt){
    const date=document.createElement('small');
    date.textContent='Odblokowana: '+new Intl.DateTimeFormat(root.SudokuI18n?.language||'pl',{dateStyle:'medium'}).format(dateFromKey(badge.earnedAt));
    card.append(date);
   }
   grid.append(card);
  }
  section.append(grid);
  container.append(section);
 }
}
function rewardOverview() {
 const technique = root.SudokuTechniqueRewards;
 if (!technique?.badges || !root.SudokuTheme?.rewardsEnabled) return;
 const themes = Object.values(technique.rewards);
 const unlocked = new Set(root.SudokuTheme.unlockedRewardThemes);
 const next = themes.find(({id}) => !unlocked.has(id));
 const requirements = {
  obsidian: 'Rozwiąż samodzielnie poziom Ekstremalny.',
  crown: 'Rozwiąż samodzielnie poziom Arcymistrzowski.'
 };
 return {
  total: themes.length,
  unlocked: themes.filter(({id}) => unlocked.has(id)).length,
  next: next && {
   name: root.SudokuTheme.themeName(next.id),
   detail: root.SudokuI18n?.text(requirements[next.id]) ?? requirements[next.id]
  }
 };
}
function paintLaunch() {
 const c = tracker.collection(), w = tracker.daily();
 root.SudokuTheme?.syncCollectionRewards?.(c.total);
 const language = root.SudokuI18n?.language ?? 'pl';
 const text = value => root.SudokuI18n?.text(value) ?? value;
 const number = new Intl.NumberFormat(language);
 const daily = w.target ? number.format(w.count) + '/' + number.format(w.target) : '—';
 button.querySelector('.goal-title bdi').textContent = daily;
 const meter = button.querySelector('.goal-meter');
 meter.max = w.target || 1;
 meter.value = Math.min(w.count, w.target);
 button.querySelector('.collection-launch-title span').textContent = `Setka ${c.number}`;
 button.querySelector('.collection-launch-title bdi').textContent = number.format(c.count) + '/' + number.format(100);
 button.querySelector('.collection-launch-meter').value = c.count;
 paintProgress({
  language,
  primary: { kind: 'dailyTrophies', count: w.trophies },
  rewards: rewardOverview(),
  description: [
   w.target ? text('Cel dzienny') + ': ' + daily : text('Bez celu'),
   text(`Setka ${c.number}: ${c.count}/100`),
   text(`Łącznie ${c.total} / 10 000`)
  ]
 });
}
function paint(){paintLaunch();root.SudokuSolveTime?.paintProgress();const w=tracker.daily(),preset=[0,1,3,5].includes(w.target);dialog.querySelector('#daily-goal').value=preset?String(w.target):'custom';dialog.querySelector('.custom-goal-label').hidden=preset;dialog.querySelector('#custom-daily-goal').hidden=preset;if(!preset)dialog.querySelector('#custom-daily-goal').value=String(w.target);
 const c=tracker.collection();dialog.querySelector('.collection-title').textContent=c.number===1?'Pierwsza setka':`Setka ${c.number}`;dialog.querySelector('.collection-meter').value=c.count;dialog.querySelector('.collection-award').textContent=c.finished?`🏅 Zdobyte odznaki setek: ${c.finished}`:'Pierwsza odznaka czeka za ukończenie 100 różnych plansz.';dialog.querySelector('.collection-copy').textContent=`${c.count} / 100 · Ukończone kolekcje: ${c.finished} · Łącznie ${c.total} / 10 000`;
 for(const {goal,meter,status,choose} of collectionRewardCards){
  const count=Math.min(c.total,goal);
  meter.value=count;
  status.textContent=count===goal?'✓ Zdobyta':`${count} / ${goal}`;
  choose.disabled=count<goal;
 }
dialog.querySelector('.goal-summary').textContent=w.complete?`🏆 Cel zrealizowany! Ukończono dzisiaj: ${w.count}. Zdobyte puchary: ${w.trophies}.`:w.target?`Ukończono ${w.count} z ${w.target}. ${w.earned?'Zdobyty wcześniej pucharek zachowujesz.':'Pucharek czeka na realizację celu.'}`:`Cel wyłączony. Nadal zapisujemy postępy. Zdobyte puchary: ${w.trophies}.`;const s=tracker.summary();dialog.querySelector('.progress-total').textContent=`${statisticsReset.count('total',s.total)} / 10 000 ukończonych plansz`;dialog.querySelector('.progress-stats').replaceChildren(...[[recentWeekCount(),'Ukończone w tym tygodniu'],[statisticsReset.count('without',s.without),'Bez podpowiedzi'],[statisticsReset.count('withHelp',s.withHelp),'Z pomocą'],[statisticsReset.count('unknown',s.unknown),'Wcześniejsze — brak danych']].map(([n,label])=>{const el=document.createElement('div');el.textContent=`${n} · ${label}`;return el;}));paintBadges();const now=new Date(),days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();dialog.querySelector('.progress-month').textContent='Sudoku dnia — '+new Intl.DateTimeFormat(root.SudokuI18n?.language||'pl',{month:'long',year:'numeric'}).format(now);dialog.querySelector('.progress-calendar').replaceChildren(...Array.from({length:7},(_,i)=>{const el=document.createElement('b');el.textContent=new Intl.DateTimeFormat(root.SudokuI18n?.language||'pl',{weekday:'short'}).format(new Date(2024,0,1+i));return el;}),...Array.from({length:(new Date(now.getFullYear(),now.getMonth(),1).getDay()+6)%7},()=>document.createElement('i')),...Array.from({length:days},(_,i)=>{const el=document.createElement('span'),key=dateKey(new Date(now.getFullYear(),now.getMonth(),i+1)),done=s.days.includes(key);el.textContent=`${i+1}${done?' ●':''}`;el.className=done?'day-done':'';el.setAttribute('aria-label',`${key}${done?' — ukończone Sudoku dnia':''}`);return el;}));dialog.querySelector('.progress-storage').textContent=storageOK?'Postępy zapisane tylko na tym urządzeniu. Bez konta i synchronizacji.':'Nie udało się zapisać postępów. Dane działają tylko w tej sesji.';}
function setDaily(target){if(!tracker.setDailyGoal(target)){dialog.querySelector('.goal-error').textContent='Wpisz liczbę całkowitą od 1 do 99.';return false;}dialog.querySelector('.goal-error').textContent='';persist();announceBadges();paint();document.dispatchEvent(new Event('sudoku-goal-change'));return true;}
dialog.querySelector('#daily-goal').onchange=event=>{if(event.target.value==='custom'){dialog.querySelector('.custom-goal-label').hidden=false;const input=dialog.querySelector('#custom-daily-goal');input.hidden=false;input.value=String(tracker.daily().target||3);input.focus();return;}setDaily(Number(event.target.value));};
dialog.querySelector('#custom-daily-goal').onchange=event=>{const n=Number(event.target.value);if(n<1){dialog.querySelector('.goal-error').textContent='Wpisz liczbę całkowitą od 1 do 99.';return;}setDaily(n);};
root.GamesChestCoins?.configure({
 rules:()=>root.SudokuDifficulty.levels.map(({id,label},i)=>[root.SudokuLibrary?.levelNames?.[id]||label,[75,100,150,200,250,300][i]])
});
persist();paintLaunch();
let displayedDay=dateKey();function refreshDay(){if(displayedDay===dateKey())return;displayedDay=dateKey();tracker.setDailyGoal(tracker.daily().target);persist();paintLaunch();if(dialog.open)paint();}document.addEventListener('visibilitychange',refreshDay);setInterval(refreshDay,60000);
document.addEventListener('sudoku-language-change',()=>{if(dialog.open){const custom=dialog.querySelector('#daily-goal').value==='custom',draft=dialog.querySelector('#custom-daily-goal').value;paint();if(completedHistory.open&&!historyLevel.disabled&&!replayRequest)paintHistory();if(custom){dialog.querySelector('#daily-goal').value='custom';dialog.querySelector('.custom-goal-label').hidden=false;dialog.querySelector('#custom-daily-goal').hidden=false;dialog.querySelector('#custom-daily-goal').value=draft;}}else paintLaunch();});
root.SudokuProgress={refreshTechniqueBadges(){paintLaunch();if(dialog.open)paintBadges();},backupData:()=>structuredClone(tracker.data),restoreBackup(data,completed){for(const key of ['records','goals','awards','dailyGoals','dailyAwards','badges','unlockedThemes','dailyTarget','weeklyTarget'])tracker.data[key]=structuredClone(data[key]);if(tracker.restoreCompleted(completed))persist();knownBadges.clear();for(const badge of tracker.badges().filter(b=>b.earned))knownBadges.add(badge.id);paintLaunch();if(dialog.open)paint();},retrySave(){persist();return storageOK;},get storageAvailable(){return storageOK;},getDailyGoal:()=>tracker.daily().target,setDailyGoal:setDaily,begin(record,dailyDate){tracker.begin(record,dailyDate);persist();},assist(){if(active){tracker.assist(active.id);persist();}},onBoard(record,solved,options={}){active=record;if(!record)return;if(options.errors)tracker.assist(record.id);if(solved)tracker.finish(record);persist();announceBadges();paintLaunch();if(dialog.open)paint();}};
})(globalThis);
