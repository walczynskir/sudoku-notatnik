(function(root) {
'use strict';

function createTimer(now) {
 const newAttempt = partial => ({ms:0, partial, candidates:false, singles:0, hint:false, errors:false, edited:false, puzzle:null, finished:false, paused:false});
 let attempt = null;
 let started = null;
 let visible = false;
 const elapsed = () => attempt ? attempt.ms + (started === null ? 0 : Math.max(0, Math.floor(now() - started))) : 0;
 function pause() {
  if (attempt) attempt.ms = elapsed();
  started = null;
 }
 function resume() {
  if (visible && attempt && !attempt.finished && !attempt.paused && started === null) started = now();
 }
 return {
  restore(saved, hasBoard, solved) {
   if (saved && Number.isSafeInteger(saved.ms) && saved.ms >= 0) {
    attempt = {...newAttempt(true), ...saved};
   }
   else if (hasBoard && !solved) attempt = newAttempt(true);
   resume();
  },
  reset(puzzle = null) {
   attempt = puzzle ? {...newAttempt(false), puzzle} : null;
   started = null;
  },
  setVisible(value) {
   visible = value;
   if (visible) resume();
   else pause();
  },
  togglePause() {
   if (!attempt || attempt.finished) return false;
   attempt.paused = !attempt.paused;
   if (attempt.paused) pause();
   else resume();
   return true;
  },
  get paused() { return Boolean(attempt?.paused); },
  update(hasBoard, solved, errors) {
   if (!attempt && hasBoard && !solved) attempt = newAttempt(false);
   if (!attempt || attempt.finished || attempt.paused) return false;
   resume();
   if (errors) attempt.errors = true;
   if (!solved) return false;
   pause();
   attempt.finished = true;
   return true;
  },
  use(tool, count = 0) {
   if (!attempt || attempt.finished || attempt.paused) return;
   if (tool === 'singles') attempt.singles += count;
   else attempt[tool] = true;
  },
  snapshot: () => attempt && {...attempt, ms:elapsed()},
 };
}

function ranked(result) {
 return Boolean(result?.finished && result.puzzle && !(
  result.partial || result.edited || result.candidates || result.singles || result.hint || result.errors
 ));
}

function formatTime(seconds) {
 const pad = number => String(number).padStart(2, '0');
 const hours = Math.floor(seconds / 3600);
 const minutes = Math.floor(seconds / 60) % 60;
 return hours ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}` : `${minutes}:${pad(seconds % 60)}`;
}

if (typeof module !== 'undefined') module.exports = {createTimer, ranked, formatTime};
if (typeof document === 'undefined') return;

const timer = createTimer(() => performance.now());
const storage = root.SudokuBackupStorage?.storage || root.localStorage;
const preview = root.SudokuDifficulty.isPreview(root.location);
const lastResultKey = preview ? 'sudoku-last-time-preview-v1' : 'sudoku-last-time-v1';
let lastResult = null;
let checkpoint;
let refreshControls;
try { lastResult = JSON.parse(storage.getItem(lastResultKey) || 'null'); } catch {}

const clock = document.getElementById('solve-clock');
const resultElement = document.getElementById('solve-result');
const summary = document.getElementById('solve-times-summary');
const timeLabel = clock.querySelector('time');
const pauseButton = document.getElementById('solve-pause');
const board = document.getElementById('board');
const pausedControls = ['board', 'entry-controls', 'fullscreen-hint']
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

function paintClock() {
 const attempt = timer.snapshot();
 clock.hidden = !attempt;
 if (!attempt) return;
 const display = formatTime(Math.floor(attempt.ms / 1000));
 if (timeLabel.textContent !== display) {
  timeLabel.textContent = display;
  timeLabel.dateTime = `PT${Math.floor(attempt.ms / 1000)}S`;
 }
}

function paintPause() {
 const attempt = timer.snapshot();
 pauseButton.hidden = !attempt || attempt.finished;
 const label = translate(timer.paused ? 'Wznów pomiar czasu' : 'Wstrzymaj pomiar czasu');
 if (pauseButton.title !== label) {
  pauseButton.title = label;
  pauseButton.setAttribute('aria-label', label);
 }
 document.body.toggleAttribute('data-sudoku-paused', timer.paused);
 for (const element of pausedControls) element.inert = timer.paused;
 if (timer.paused) board.dataset.pauseLabel = translate('Gra wstrzymana');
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

root.SudokuSolveTime = {
 restore(saved, hasBoard, solved, saveCheckpoint, onPauseChange) {
  checkpoint = saveCheckpoint;
  refreshControls = onPauseChange;
  timer.restore(saved, hasBoard, solved);
  timer.setVisible(!document.hidden);
 },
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
  paintClock();
  paintPause();
  if (solved && result?.finished) {
   if (resultElement.hidden || finished) displayResult(resultElement, result);
  }
  else resultElement.hidden = true;
  return finished || Boolean(result?.errors && !alreadyChecked);
 },
 ranked,
 paintProgress,
};

pauseButton.addEventListener('click', () => {
 if (!timer.togglePause()) return;
 checkpoint?.();
 refreshControls?.();
 pauseButton.focus({preventScroll:true});
});

function syncVisibility(visible) {
 timer.setVisible(visible);
 paintClock();
 if (!visible) checkpoint?.();
}
document.addEventListener('visibilitychange', () => syncVisibility(!document.hidden));
root.addEventListener('pagehide', () => syncVisibility(false));
root.addEventListener('pageshow', () => syncVisibility(!document.hidden));
setInterval(paintClock, 1000);
setInterval(() => { if (!document.hidden && !timer.paused && timer.snapshot()?.finished === false) checkpoint?.(); }, 15000);
document.addEventListener('sudoku-language-change', () => {
 paintPause();
 const result = timer.snapshot();
 if (!resultElement.hidden) displayResult(resultElement, result);
 if (document.getElementById('progress-dialog')?.open) paintProgress();
});
})(globalThis);
