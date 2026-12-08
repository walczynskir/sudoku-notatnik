/* Achievements for unaided technique-level attempts. */
(function(root){
'use strict';
const localStorage=root.SudokuBackupStorage?.storage||root.localStorage;
const D=root.SudokuDifficulty||(typeof require==='function'?require('./difficulty.js'):null),key=D?.isPreview(root.location)?'sudoku-technique-achievements-preview-v1':'sudoku-technique-achievements-v1';
const rewards={advanced:{id:'obsidian',name:'Obsydian'},extreme:{id:'crown',name:'Korona'}};
function createTracker(saved={}){
 const data={sessions:{},badges:{},...saved};for(const k of ['sessions','badges'])if(!data[k]||typeof data[k]!=='object'||Array.isArray(data[k]))data[k]={};
 const badges=()=>D.levels.map(({id,label})=>{
  const earned=Boolean(data.badges[id]);
  const reward=rewards[id];
  return {
   id:'technique-'+id,group:'Plakietki samodzielności',title:label,icon:'◇',
   condition:reward?reward.name+' · nagroda':'',
   goal:1,value:Number(earned),earned,earnedAt:data.badges[id]?.date||null
  };
 });
 return {data,badges,begin(record){if(!D.levels.some(l=>l.id===record.previewLevel))return;data.sessions[record.id]={level:record.previewLevel,help:false};},assist(id){if(data.sessions[id])data.sessions[id].help=true;},finish(record,date=new Date().toISOString().slice(0,10)){const s=data.sessions[record.id];if(!s||s.help||s.level!==record.previewLevel||data.badges[s.level])return null;data.badges[s.level]={date,puzzleId:record.id};return s.level;},earned(level){return Boolean(data.badges[level]);},unlocked(){return Object.entries(rewards).filter(([level])=>data.badges[level]).map(([,r])=>r.id);}};
}
const api={createTracker,rewards};root.SudokuTechniqueRewards=api;if(typeof module!=='undefined')module.exports=api;
if(typeof document==='undefined'||!D.enabled(root.location)||new URLSearchParams(root.location?.search||'').get('features')?.split(',').includes('no-gamification'))return;
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}');}catch{}
const tracker=createTracker(saved);let active=null,notice=null,storageOK=true;
api.badges=tracker.badges;
Object.defineProperty(api,'storageAvailable',{get:()=>storageOK});
function persist(){
 try{localStorage.setItem(key,JSON.stringify(tracker.data));storageOK=true;}catch{storageOK=false;}
 paint();
}
function register(){for(const id of tracker.unlocked())root.SudokuTheme?.registerTechniqueTheme(id);}
function paint(){
 register();
 for(const badge of document.querySelectorAll('[data-level-achievement]'))badge.hidden=!tracker.earned(badge.dataset.levelAchievement);
 root.SudokuProgress?.refreshTechniqueBadges?.();
}
api.bind=()=>{
 if(notice)return;
 for(const {id} of D.levels){
  const badge=document.createElement('span');
  badge.className='level-achievement';
  badge.dataset.levelAchievement=id;
  badge.textContent='✓ Samodzielnie';
  document.getElementById('library-level-'+id).nextElementSibling.append(badge);
 }
 notice=document.createElement('p');
 notice.className='badge-toast';
 notice.setAttribute('role','status');
 notice.hidden=true;
 document.body.append(notice);
 paint();
};
api.backupData=()=>structuredClone(tracker.data);
api.restoreBackup=badges=>{tracker.data.badges=structuredClone(badges);paint();};
api.begin=record=>{tracker.begin(record);persist();};
api.assist=()=>{if(active){tracker.assist(active.id);persist();}};
api.onBoard=(record,solved,{errors=false}={})=>{active=record||null;if(!record)return;if(errors)tracker.assist(record.id);const awarded=solved?tracker.finish(record):null;persist();if(awarded&&notice){notice.textContent='🏅 Plakietka samodzielności: '+D.levels.find(l=>l.id===awarded).label;notice.hidden=false;clearTimeout(api.toastTimer);api.toastTimer=setTimeout(()=>{notice.hidden=true;},6000);}};
register();
})(globalThis);
