(function(root){
'use strict';
const localStorage=root.SudokuBackupStorage?.storage||root.localStorage;
const techniquePreview=['localhost','127.0.0.1','[::1]'].includes(root.location?.hostname)&&new URLSearchParams(root.location?.search||'').get('features')?.split(',').includes('technique-levels')===true;
const themes=['sage','ink','contrast','studio','forma','energy','tangerine','porcelain','ukraine'],key=techniquePreview?'sudoku-technique-theme-preview':'sudoku-theme',sizeKey='sudoku-large-text',previousKey=techniquePreview?'sudoku-technique-previous-theme-preview':'sudoku-previous-theme';
const rewardEnabled=['localhost','127.0.0.1','[::1]','rsudoku.pl','www.rsudoku.pl','walczynskir.github.io'].includes(root.location?.hostname)&&new URLSearchParams(root.location?.search||'').get('features')?.split(',').includes('no-gamification')!==true;
const defaultTheme='sage';
const ordinaryThemes = themes.filter(id => id !== 'contrast');
const featured = ordinaryThemes.slice(0, 4);
let completedPuzzles = 0;
let current=defaultTheme,largeText=false,previousTheme=defaultTheme;
const collectionRewards=Object.freeze([
 Object.freeze({id:'copper',name:'Miedź i patyna',goal:3}),
 Object.freeze({id:'night-sky',name:'Nocne niebo',goal:10})
]);
function syncCollectionRewards(total){
 if(!rewardEnabled)return;
 completedPuzzles = total;
 for(const {id,goal} of collectionRewards){
  if(total>=goal&&!themes.includes(id))themes.push(id);
 }
 ensureRewardOption(document.getElementById('theme-select'));
}
if(rewardEnabled){try{for(const id of JSON.parse(localStorage.getItem('sudoku-unlocked-themes-v1')||'[]'))if(['aurora','obsidian','crown','copper','night-sky'].includes(id)&&!themes.includes(id))themes.push(id);}catch{}}
function readProgressIds(key,select){
 try{return select(JSON.parse(localStorage.getItem(key)||'{}'));}catch{return [];}
}
if(rewardEnabled){
 const legacy=readProgressIds('sudoku-library-v1',saved=>Array.isArray(saved.completed)?saved.completed:[]);
 const records=readProgressIds('sudoku-progress-preview-v1',saved=>Object.keys(saved.records||{}));
 syncCollectionRewards(new Set([...legacy,...records]).size);
}
const rewardThemes = [
  ...collectionRewards,
  { id: 'aurora', name: 'Zorza', goal: 3, description: 'Zdobądź 3 pucharki dnia' },
  { id: 'obsidian', name: 'Obsydian', goal: 1, description: 'Zdobądź odznakę zaawansowanych technik' },
  { id: 'crown', name: 'Korona', goal: 1, description: 'Zdobądź odznakę ekstremalnych technik' }
];
const ordinaryNames = { sage:'Klasyczny', ink:'Atrament i papier', studio:'Pracownia', forma:'Forma',
  energy:'Energia', tangerine:'Mandarynka', porcelain:'Porcelana', ukraine:'Ukraina' };
function themeText(value) { return root.SudokuI18n?.text(value) ?? value; }
function themeName(id) { return themeText(ordinaryNames[id] ?? rewardThemes.find(reward => reward.id === id)?.name ?? id); }
function ensureRewardOption(select) {
  if (!select || typeof select.querySelector !== 'function' || !root.GamesChestThemeGallery) return;
  const active = current === 'contrast' ? previousTheme : current;
  const ids = [...new Set([...featured, active])].filter(id => themes.includes(id));
  select.replaceChildren(...ids.map(id => new Option(themeName(id), id)), new Option(GamesChestThemeGallery.more, 'gallery'));
  select.value = ids.includes(active) ? active : defaultTheme;
}
function openGallery(select) {
  const active = current === 'contrast' ? previousTheme : current;
  select.value = active;
  const progress = root.SudokuProgress?.backupData?.();
  GamesChestThemeGallery.open(document.getElementById('theme-gallery'), {
    entries: [...ordinaryThemes.map(id => ({ id, label: themeName(id) })),
      ...(rewardEnabled ? rewardThemes.map(({ id, goal, description }) => ({
        id, label: themeName(id), available: themes.includes(id),
        reward: { goal, description: description ? themeText(description) : themeText('Ukończone łamigłówki'),
          count: id === 'aurora' ? Object.keys(progress?.dailyAwards ?? {}).length
            : description ? Number(themes.includes(id)) : completedPuzzles }
      })) : [])],
    featured, current: active, trigger: select,
    preview: ({ id }) => GamesChestThemeGallery.scene({ palette: id, layout: 'board', columns: 7,
      items: [...'5  639  68  2  4 791   2  8  63  1 '] }),
    choose: id => api.set(id)
  });
}
function apply(value){current=themes.includes(value)?value:defaultTheme;document.documentElement.dataset.theme=current;const meta=document.querySelector('meta[name="theme-color"]');if(meta&&['copper','night-sky'].includes(current)){const color=root.getComputedStyle?.(document.documentElement).getPropertyValue('--palette-bg').trim();if(color)meta.content=color;}else if(meta)meta.content={ink:'#f5f0e5',sage:'#f6f5f0',contrast:'#ffffff',studio:'#ffffff',forma:'#ffffff',energy:'#7134cf',tangerine:'#ffab00',porcelain:'#ede2ce',aurora:'#f4f2fa',ukraine:'#0755a1',obsidian:'#131d2b',crown:'#faf6e9'}[current];const select=document.getElementById('theme-select');ensureRewardOption(select);if(select)select.value=current==='contrast'?previousTheme:current;updateContrastControl();return current;}
function updateContrastControl(){const button=document.getElementById('contrast-toggle');if(button)button.setAttribute('aria-pressed',String(current==='contrast'));}
function applySize(value){largeText=value;document.documentElement.dataset.textSize=largeText?'large':'normal';const input=document.getElementById('large-text');if(input)input.checked=largeText;}
try{if(rewardEnabled&&JSON.parse(localStorage.getItem('sudoku-progress-preview-v1')||'{}').unlockedThemes?.includes('aurora'))themes.push('aurora');}catch{}
try{if(rewardEnabled){const badges=JSON.parse(localStorage.getItem(techniquePreview?'sudoku-technique-achievements-preview-v1':'sudoku-technique-achievements-v1')||'{}').badges||{};if(badges.advanced)themes.push('obsidian');if(badges.extreme)themes.push('crown');}}catch{}
try{current=localStorage.getItem(key)||(techniquePreview?localStorage.getItem('sudoku-theme'):null)||defaultTheme;}catch{}
try{largeText=localStorage.getItem(sizeKey)==='true';}catch{}
try{const saved=localStorage.getItem(previousKey);if(themes.includes(saved)&&saved!=='contrast')previousTheme=saved;}catch{}
// Local preview convenience only; this is not access control.
try{if(current!=='contrast'&&['localhost','127.0.0.1','[::1]'].includes(root.location?.hostname)&&['forma','energy','tangerine','porcelain','ukraine'].includes(new URLSearchParams(root.location.search).get('preview')))current=new URLSearchParams(root.location.search).get('preview');}catch{}
try{const demo=new URLSearchParams(root.location?.search||'').get('preview');if(techniquePreview&&['obsidian','crown'].includes(demo)){if(!themes.includes(demo))themes.push(demo);current=demo;}}catch{}
if(current!=='contrast'&&themes.includes(current))previousTheme=current;
apply(current);applySize(largeText);
const api={themes,collectionRewards,get rewardsEnabled(){return rewardEnabled;},get baseTheme(){return current==='contrast'?previousTheme:current;},restoreUnlocks(ids){if(rewardEnabled)for(const id of ids)if(['aurora','obsidian','crown','copper','night-sky'].includes(id)&&!themes.includes(id))themes.push(id);ensureRewardOption(document.getElementById('theme-select'));},syncCollectionRewards,registerTechniqueTheme(id){if(!rewardEnabled||!['obsidian','crown'].includes(id))return false;if(!themes.includes(id))themes.push(id);ensureRewardOption(document.getElementById('theme-select'));return true;},registerRewardTheme(){if(!rewardEnabled)return false;if(!themes.includes('aurora'))themes.push('aurora');return true;},get current(){return current;},get largeText(){return largeText;},set(value){if(!themes.includes(value))return false;if(value!=='contrast')previousTheme=value;else if(current!=='contrast')previousTheme=current;apply(value);try{localStorage.setItem(key,current);localStorage.setItem(previousKey,previousTheme);}catch{}return true;},toggleContrast(){return api.set(current==='contrast'?previousTheme:'contrast');},setLargeText(value){if(typeof value!=='boolean')return false;applySize(value);try{localStorage.setItem(sizeKey,String(value));}catch{}return true;}};
root.SudokuTheme=api;if(typeof module!=='undefined')module.exports=api;
document.addEventListener('DOMContentLoaded',()=>{apply(current);const contrast=document.getElementById('contrast-toggle');if(contrast)contrast.addEventListener('click',()=>api.toggleContrast());const select=document.getElementById('theme-select');if(select){ensureRewardOption(select);select.value=current==='contrast'?previousTheme:current;select.addEventListener('change',()=>select.value==='gallery'?openGallery(select):api.set(select.value));document.addEventListener('sudoku-language-change',()=>ensureRewardOption(select));}const input=document.getElementById('large-text');if(input){input.checked=largeText;input.addEventListener('change',()=>api.setLargeText(input.checked));}});
})(globalThis);
