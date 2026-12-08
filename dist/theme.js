(function(root){
'use strict';
const localStorage=root.SudokuBackupStorage?.storage||root.localStorage;
const techniquePreview=['localhost','127.0.0.1','[::1]'].includes(root.location?.hostname)&&new URLSearchParams(root.location?.search||'').get('features')?.split(',').includes('technique-levels')===true;
const catalogue=root.GamesChestThemeGallery?.catalogue;
const standardIds=['sage','porcelain','ink','ukraine','herbal','studio','forma','energy','tangerine','navy'];
const themes=[...standardIds,'contrast'],key=techniquePreview?'sudoku-technique-theme-preview':'sudoku-theme',sizeKey='sudoku-large-text',previousKey=techniquePreview?'sudoku-technique-previous-theme-preview':'sudoku-previous-theme';
const rewardEnabled=['localhost','127.0.0.1','[::1]','rsudoku.pl','www.rsudoku.pl','walczynskir.github.io'].includes(root.location?.hostname)&&new URLSearchParams(root.location?.search||'').get('features')?.split(',').includes('no-gamification')!==true;
const illustratedRewards = false;
const defaultTheme='sage';
const featured = standardIds.slice(0, 4);
let completedPuzzles = 0;
let current=defaultTheme,largeText=false,previousTheme=defaultTheme;
let updateTrigger;
const {collectionGoals,archivedRewardIds,rewardIds} = root.SudokuProgressBackup ||
  (typeof require === 'function' ? require('./progress-backup.js') : {});
const appearanceRewardIds = illustratedRewards ? rewardIds : archivedRewardIds;
const supportsTheme = id => standardIds.includes(id) || appearanceRewardIds.includes(id);
const archivedNames = {aurora:'Zorza',obsidian:'Obsydian',crown:'Korona'};
const localSlot = id => ({sage:'classic',herbal:'sage','night-sky':'starry-sky'})[id] ?? id;
const collectionRewards=Object.freeze(Object.entries(collectionGoals).map(([id,goal]) =>
  Object.freeze({id,name:catalogue?.name(localSlot(id)) || id,goal}))
);
function syncCollectionRewards(total){
 if(!rewardEnabled || !illustratedRewards)return;
 completedPuzzles = total;
 for(const {id,goal} of collectionRewards){
  if(total>=goal&&!themes.includes(id))themes.push(id);
 }
 ensureRewardOption(document.getElementById('theme-select'));
}
function restoreUnlocks(ids) {
  if (!rewardEnabled) return;
  for (const id of ids) {
    if (appearanceRewardIds.includes(id) && !themes.includes(id)) themes.push(id);
  }
  ensureRewardOption(document.getElementById('theme-select'));
}
if(rewardEnabled){try{restoreUnlocks(JSON.parse(localStorage.getItem('sudoku-unlocked-themes-v1')||'[]'));}catch{}}
function readProgressIds(key,select){
 try{return select(JSON.parse(localStorage.getItem(key)||'{}'));}catch{return [];}
}
if(rewardEnabled){
 const legacy=readProgressIds('sudoku-library-v1',saved=>Array.isArray(saved.completed)?saved.completed:[]);
 const records=readProgressIds('sudoku-progress-preview-v1',saved=>Object.keys(saved.records||{}));
 syncCollectionRewards(new Set([...legacy,...records]).size);
}
function themeText(value) { return root.SudokuI18n?.text(value) ?? value; }
function themeName(id) {
  return archivedNames[id] ? themeText(archivedNames[id]) : catalogue.name(localSlot(id));
}
function themePalette(id) {
  return ({garden:'sage',navy:'night-sky','orange-grove':'tangerine'})[id] ?? id;
}
function ensureRewardOption(select) {
  if (!select || typeof select.querySelector !== 'function' || !root.GamesChestThemeGallery) return;
  const active = current === 'contrast' ? previousTheme : current;
  const ids = [...new Set([...featured, active, ...archivedRewardIds])].filter(id => themes.includes(id));
  select.replaceChildren(...ids.map(id => new Option(themeName(id), id)), new Option(GamesChestThemeGallery.more, 'gallery'));
  select.value = ids.includes(active) ? active : defaultTheme;
}
const galleryPuzzle = [
  '530070000', '600195000', '098000060',
  '800060003', '400803001', '700020006',
  '060000280', '000419005', '000080079'
].join('');
function previewBoard(theme) {
  const board = document.createElement('span');
  board.className = 'gc-gallery-sudoku-grid';
  for (const [index, digit] of Array.from(galleryPuzzle).entries()) {
    const selected = index === 40;
    if (digit === '0' && !selected) continue;
    const cell = document.createElement('span');
    cell.style.insetBlockStart = `${Math.floor(index / 9) * 100 / 9}%`;
    cell.style.insetInlineStart = `${(index % 9) * 100 / 9}%`;
    if (selected) cell.className = 'gc-gallery-sudoku-selected';
    else cell.textContent = digit;
    board.append(cell);
  }
  return GamesChestThemeGallery.scene({ theme, image: catalogue.pictures[theme], layout: 'sudoku', items: [board] });
}
function openGallery(trigger) {
  const active = current === 'contrast' ? previousTheme : current;
  GamesChestThemeGallery.open(document.getElementById('theme-gallery'), {
    entries: [...standardIds.map(id => ({ id, label: themeName(id) })),
      ...(rewardEnabled ? collectionRewards.map(({ id, goal }) => ({
        id, label: themeName(id), available: themes.includes(id),
        reward: { goal, description: themeText('Ukończone łamigłówki'), count: completedPuzzles }
      })) : []),
      ...api.unlockedRewardThemes.map(id => ({
        id, label: themeName(id), reward: { goal: 1 }
      }))],
    featured, current: active, trigger, illustratedRewards,
    preview: ({ id }) => previewBoard(localSlot(id)),
    choose: id => api.set(id)
  });
}
function apply(value) {
 current=themes.includes(value)?value:defaultTheme;
 const html=document.documentElement;
 const palette=themePalette(current);
 html.dataset.theme=palette;
 html.dataset.gcPalette=localSlot(current);
 if(illustratedRewards && Object.hasOwn(collectionGoals,current)) html.dataset.scenicReward=localSlot(current);
 else delete html.dataset.scenicReward;
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta){
  const literal={ink:'#f5f0e5',sage:'#f6f5f0',contrast:'#ffffff',studio:'#ffffff',forma:'#ffffff',
   energy:'#7134cf',tangerine:'#ffab00',porcelain:'#ede2ce',aurora:'#f4f2fa',ukraine:'#0755a1',obsidian:'#131d2b',crown:'#faf6e9'}[palette];
  const color=literal||root.getComputedStyle?.(html).getPropertyValue('--palette-bg').trim();
  if(color)meta.content=color;
 }
 const select=document.getElementById('theme-select');
 ensureRewardOption(select);
 if(select)select.value=current==='contrast'?previousTheme:current;
 renderThemeTrigger();
 updateContrastControl();
 return current;
}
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
const api={themes,illustratedRewards,supportsTheme,themeName,restoreUnlocks,syncCollectionRewards,
 collectionRewards:illustratedRewards?collectionRewards:[],
 get unlockedRewardThemes(){return archivedRewardIds.filter(id=>themes.includes(id));},
 get rewardsEnabled(){return rewardEnabled;},get baseTheme(){return current==='contrast'?previousTheme:current;},registerTechniqueTheme(id){if(!rewardEnabled||!['obsidian','crown'].includes(id))return false;if(!themes.includes(id))themes.push(id);ensureRewardOption(document.getElementById('theme-select'));return true;},registerRewardTheme(){if(!rewardEnabled)return false;if(!themes.includes('aurora'))themes.push('aurora');return true;},get current(){return current;},get largeText(){return largeText;},set(value){if(!themes.includes(value))return false;if(value!=='contrast')previousTheme=value;else if(current!=='contrast')previousTheme=current;apply(value);try{localStorage.setItem(key,current);localStorage.setItem(previousKey,previousTheme);}catch{}return true;},toggleContrast(){return api.set(current==='contrast'?previousTheme:'contrast');},setLargeText(value){if(typeof value!=='boolean')return false;applySize(value);try{localStorage.setItem(sizeKey,String(value));}catch{}return true;}};
root.SudokuTheme=api;if(typeof module!=='undefined')module.exports=api;
function renderThemeTrigger() {
  updateTrigger?.(themeName(api.baseTheme), themeText('Wygląd'));
}

document.addEventListener('DOMContentLoaded', () => {
  const trigger = document.getElementById('theme-trigger');
  if (trigger) {
    const dialog = document.getElementById('theme-gallery');
    updateTrigger = GamesChestThemeGallery.mountTrigger(trigger, { dialog, open: () => openGallery(trigger) });
  }
  apply(current);
  document.getElementById('contrast-toggle')?.addEventListener('click', () => api.toggleContrast());
  const select = document.getElementById('theme-select');
  select?.addEventListener('change', () => api.set(select.value));
  document.addEventListener('sudoku-language-change', () => {
    ensureRewardOption(select);
    renderThemeTrigger();
  });
  const input = document.getElementById('large-text');
  if (input) {
    input.checked = largeText;
    input.addEventListener('change', () => api.setLargeText(input.checked));
  }
});
})(globalThis);
