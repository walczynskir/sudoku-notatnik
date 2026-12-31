const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const html = readFileSync(require.resolve('../dist/index.html'), 'utf8');

test('the game picker loads the shared catalog and retains the Sudoku analytics tag', () => {
  assert.match(html, /<dialog id="game-picker" translate="no"><\/dialog>/);
  assert.match(html, /src="vendor\/games-chest-ui\/games-chest-menu\.js\?v=[^"]+" data-game="sudoku"/);
  const footer = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
  assert.doesNotMatch(footer, /class="all-games"|recent-games/);
  const tracker = html.match(/<script\b[^>]*src="https:\/\/cloud\.umami\.is\/script\.js"[^>]*>/)?.[0];
  assert.match(tracker, /data-website-id="a4d24ffd-fa55-44e7-8c3b-dc5a5e42a2f2"/);
  assert.match(tracker, /data-tag="sudoku"/);
  assert.match(tracker, /data-domains="rsudoku\.pl"/);
});

test('one picker grid omits Sudoku and puts recent games first', async () => {
  let legacyLink = { remove() { legacyLink = null; } };
  function element() {
    const children = [];
    const selectors = new Map();
    return {
      children,
      dataset: {},
      classList: { add() {} },
      getAttribute() { return null; },
      toggleAttribute() {},
      contains() { return false; },
      before() {},
      querySelector(selector) {
        if (selector === '.all-games') return legacyLink;
        if (selector === ':scope > .game-picker-header') return null;
        if (!selectors.has(selector)) selectors.set(selector, element());
        return selectors.get(selector);
      },
      replaceChildren(...items) { children.splice(0, children.length, ...items); },
      append(item) { children.push(item); },
      setAttribute() {},
      addEventListener() {},
      dispatchEvent() {}
    };
  }
  const nodes = element();
  const document = {
    currentScript: { src: 'https://rsudoku.pl/vendor/games-chest-ui/games-chest-menu.js', dataset: { game: 'sudoku' } },
    documentElement: { lang: 'pl' },
    querySelector: nodes.querySelector,
    createElement: element
  };
  const ids = ['sudoku', 'domino', 'eight-aces', 'garibaldka', 'piec-w-rzedzie', 'kierki'];
  const catalog = ids.map(id => ({
    id, url: 'https://games-chest.com/' + id, icon: id + '.svg', en: id, pl: 'Gra ' + id
  }));
  vm.runInNewContext(readFileSync(require.resolve('../dist/vendor/games-chest-ui/games-chest-menu.js'), 'utf8'), {
    document, URL, URLSearchParams, Event, performance,
    GamesChestDialogWindow: { mount: () => ({ body: element(), close: element(), render() {} }) },
    indexedDB: { open() { throw new Error('Storage unavailable'); } },
    window: { addEventListener() {} },
    navigator: { onLine: false },
    location: { search: '?gc-recent=sudoku,piec-w-rzedzie,garibaldka' },
    MutationObserver: class { observe() {} },
    fetch: async () => ({ ok: true, json: async () => catalog })
  });
  await new Promise(resolve => setImmediate(resolve));
  const picker = document.querySelector('#game-picker');
  const links = picker.querySelector('#game-picker-list').children.map(item => item.children[0]);
  assert.deepEqual(links.map(link => new URL(link.href).pathname),
    ['/piec-w-rzedzie', '/garibaldka', '/domino', '/eight-aces', '/kierki']);
  for (const link of links) {
    assert.equal(link.target, undefined);
    const id = new URL(link.href).pathname.slice(1);
    assert.equal(link.children[1].textContent, id === 'piec-w-rzedzie' ? 'Gomoku' : 'Gra ' + id);
  }
  assert.equal(picker.querySelector('.all-games'), null);
  assert.deepEqual(picker.children, [picker.querySelector('#game-picker-list')]);
});
