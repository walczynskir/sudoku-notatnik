import { mountGameClock, formatGameTime } from './vendor/games-chest-ui/game-clock.js?v=1.21.2-03e1919a93a5';

// Keep the original flat Sudoku save format. The clock owns all elapsed time
// and pause state. Sudoku owns the puzzle identity and use of assistance.
export function createSolveTimer(mount) {
 const metadata = () => ({ candidates:false, singles:0, hint:false, errors:false, edited:false, puzzle:null });
 let flags = metadata();
 let clock;
 return {
  restore(saved, hasBoard, solved, onCheckpoint, onPauseChange) {
   const valid = saved && Number.isSafeInteger(saved.ms) && saved.ms >= 0;
   flags = valid ? {...metadata(), ...saved} : metadata();
   // An old completed board without a measurement must not acquire a time.
   clock = mount({ saved: valid ? saved : null, started: hasBoard && !solved, onCheckpoint, onPauseChange });
  },
  reset(puzzle = null) {
   flags = {...metadata(), puzzle};
   clock.reset();
  },
  get paused() { return clock.paused; },
  update(hasBoard, solved, errors) {
   const current = clock.snapshot();
   if (current?.finished || clock.paused) return false;
   if (!current) {
    if (!flags.puzzle && (!hasBoard || solved)) return false;
    clock.start();
   }
   if (errors) flags.errors = true;
   return solved && clock.finish();
  },
  use(tool, count = 0) {
   const current = clock.snapshot();
   // Automatic notes can be supplied before the first render after reset.
   if ((!current && !flags.puzzle) || current?.finished || clock.paused) return;
   if (tool === 'singles') flags.singles += count;
   else flags[tool] = true;
  },
  snapshot() {
   const timing = clock.snapshot();
   return timing && {...flags, ...timing};
  },
 };
}

export function ranked(result) {
 return Boolean(result?.finished && result.puzzle && !(
  result.partial || result.edited || result.candidates || result.singles || result.hint || result.errors
 ));
}

export const formatTime = seconds => formatGameTime(seconds * 1000);

if (typeof document !== 'undefined') setup(globalThis);

function setup(root) {
const storage = root.SudokuBackupStorage?.storage || root.localStorage;
const preview = root.SudokuDifficulty.isPreview(root.location);
const lastResultKey = preview ? 'sudoku-last-time-preview-v1' : 'sudoku-last-time-v1';
let lastResult = null;
try { lastResult = JSON.parse(storage.getItem(lastResultKey) || 'null'); } catch {}

const host = document.getElementById('solve-clock');
let clock;
const resultElement = document.getElementById('solve-result');
const summary = document.getElementById('solve-times-summary');
// In A+ the grid can scroll beyond the viewport. Center the cover in the visible area.
const board = document.querySelector('.board-viewport');
const pausedControls = ['entry-controls', 'fullscreen-hint']
 .map(id => document.getElementById(id));
pausedControls.push(document.querySelector('.quick-toolbar'), document.querySelector('.workspace > aside'));
const translate = text => root.SudokuI18n?.text(text) ?? text;

function time(seconds) {
 const node = document.createElement('time');
 node.dir = 'ltr';
 node.dateTime = `PT${seconds}S`;
 node.textContent = formatTime(seconds);
 return node;
}

function describe(result) {
 const items = [];
 if (result.candidates) items.push(translate('Obliczono kandydatów'));
 if (result.singles) items.push(translate(`Cyfry wpisane automatycznie: ${result.singles}`));
 if (result.hint) items.push(translate('Podpowiedź techniki'));
 if (result.errors) items.push(translate('Oznaczanie błędnych cyfr'));
 if (result.partial) items.push(translate('Pomiar od wznowienia planszy'));
 return items.length ? items.join(' · ') : translate('Bez pomocy');
}

function displayResult(container, result) {
 container.hidden = !result;
 if (!result) return;
 const label = container === resultElement ? [translate('Czas rozwiązania'), ' '] : [];
 container.replaceChildren(...label, time(Math.floor(result.ms / 1000)), ' · ', describe(result));
}

function paintPause(result) {
 host.hidden = !result;
 document.body.toggleAttribute('data-sudoku-paused', timer.paused);
 for (const element of pausedControls) element.inert = timer.paused;
}

function paintProgress() {
 const dialog = document.getElementById('progress-dialog');
 if (!dialog) return;
 if (summary.parentElement !== dialog) dialog.querySelector('.goal-settings').before(summary);
 summary.hidden = false;
 displayResult(summary.querySelector('.last-solve-time'), lastResult);
 summary.querySelector('.last-solve').hidden = !lastResult;
 const records = summary.querySelector('dl');
 const best = root.SudokuLibrary?.bestTimes() ?? {};
 const levels = root.SudokuDifficulty.enabled(root.location) ? root.SudokuDifficulty.levels :
  [{id:'easy',label:'Łatwy'}, {id:'medium',label:'Średni'}, {id:'hard',label:'Trudny'}, {id:'expert',label:'Ekspert'}];
 records.replaceChildren(...levels.map(({id, label}) => {
  const row = document.createElement('div');
  const term = document.createElement('dt');
  const value = document.createElement('dd');
  term.textContent = translate(label);
  value.append(Number.isFinite(best[id]) ? time(best[id]) : '—');
  row.append(term, value);
  return row;
 }));
}

const timer = createSolveTimer(options => {
 clock = mountGameClock(host, {
  ...options, cover: board, language: root.SudokuI18n?.language ?? 'pl',
 });
 const readout = host.querySelector('time');
 const button = host.querySelector('button');
 readout.id = 'solve-clock-readout';
 button.id = 'solve-pause';
 button.setAttribute('aria-describedby', readout.id);
 return clock;
});

root.SudokuSolveTime = {
 restore: timer.restore,
 reset: timer.reset,
 get paused() { return timer.paused; },
 use: timer.use,
 snapshot: timer.snapshot,
 onBoard(hasBoard, solved, errors) {
  const alreadyChecked = timer.snapshot()?.errors;
  const finished = timer.update(hasBoard, solved, errors);
  const result = timer.snapshot();
  if (finished) {
   lastResult = result;
   try { storage.setItem(lastResultKey, JSON.stringify(lastResult)); } catch {}
  }
  paintPause(result);
  if (solved && result?.finished) {
   if (resultElement.hidden || finished) displayResult(resultElement, result);
  }
  else resultElement.hidden = true;
  return finished || Boolean(result?.errors && !alreadyChecked);
 },
 ranked,
 formatTime,
 paintProgress,
};

document.addEventListener('sudoku-language-change', () => {
 clock.setLanguage(root.SudokuI18n.language);
 const result = timer.snapshot();
 if (!resultElement.hidden) displayResult(resultElement, result);
 if (document.getElementById('progress-dialog')?.open) paintProgress();
});
}
