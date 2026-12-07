(() => {
  const storage = globalThis.SudokuBackupStorage?.storage || globalThis.localStorage;
  const get = id => document.getElementById(id);
  const preference = get('preference-history');
  const updateNewGame = GamesChestNewGame.mount(get('new-game-controls'), {
    startId: 'new-sudoku',
    dialog: get('library-dialog'),
    optionsId: 'open-library'
  });
  const refresh = GamesChestToolbar.mount(get('play-launch'));
  let showHistory = true;
  try { showHistory = storage.getItem('sudoku-show-history') !== 'false'; } catch {}

  function applyHistory() {
    preference.checked = showHistory;
    get('undo').hidden = get('redo').hidden = !showHistory;
    refresh();
  }

  preference.addEventListener('change', () => {
    showHistory = preference.checked;
    try { storage.setItem('sudoku-show-history', String(showHistory)); }
    catch {
      get('preferences-status').textContent = 'Nie udało się zapisać ustawień. Działają tylko w tej sesji.';
    }
    applyHistory();
  });
  // This preference also disables the keyboard shortcuts.
  for (const id of ['undo', 'redo']) {
    get(id).addEventListener('click', event => {
      if (!showHistory) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
  }

  function renderLabels() {
    const translate = globalThis.SudokuI18n?.text ?? (text => text);
    updateNewGame({
      label: translate('Nowa gra'),
      optionsLabel: translate('Wybierz poziom i rodzaj łamigłówki')
    });
    refresh();
  }
  document.addEventListener('sudoku-language-change', renderLabels);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-text-size', 'data-theme']
  });
  get('game-picker').addEventListener('close', () => GamesChestToolbar.focus(get('game-picker-button')));
  globalThis.SudokuToolbar = { refresh };
  globalThis.SudokuHistoryPreference = { get: () => showHistory, restore(value) { showHistory = value; applyHistory(); } };
  renderLabels();
  applyHistory();
})();
