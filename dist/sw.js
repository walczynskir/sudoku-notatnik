const cachePrefix = 'sudoku-offline-';
const cacheName = cachePrefix + '1.56.0';
const scope = self.registration.scope;
const assetNames = [

  "backup-recovery.js",
    "progress-backup.js",
  "preferences-strings.js",
  "backup-strings.js",
  "backup-ui.js",
  "backup.css",
  "accessibility.css",
  // Keep the board controller and pause behavior in the same offline release.
  "welcome-content.js",
  "app.js",
  "solve-time.js",
  "vendor/games-chest-ui/game-clock.css",
  "vendor/games-chest-ui/game-clock.js",
  "apple-touch-icon.png",
  "aurora.css",
  "camera.js",
  "credits.html",
  "difficulty.js",
  "energy.css",
  "favicon.ico",
  "favicon.svg",
  "forma.css",
  "settings-strings.js",
  "settings-sudoku.css",
  "settings-sudoku.js",
  "toolbar.css",
  "toolbar.js",
  "fullscreen.css",
  "fullscreen.js",
  "help.css",
  "help.js",
  "hints.js",
  "i18n.js",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable.png",
  "index.html",
  "install.js",
  "library.js",
  "licenses/buffer-LICENSE.txt",
  "licenses/core-LICENSE.txt",
  "licenses/dist_tesseract.min.js.LICENSE.txt",
  "licenses/dist_worker.min.js.LICENSE.txt",
  "licenses/dm-sans-OFL.txt",
  "licenses/eng-data-LICENSE.txt",
  "licenses/idb-keyval-LICENSE.txt",
  "licenses/ieee754-LICENSE.txt",
  "licenses/manrope-OFL.txt",
  "licenses/native-giflib-COPYING.txt",
  "licenses/native-leptonica-leptonica-license_txt.txt",
  "licenses/native-libjpeg-README.txt",
  "licenses/native-libpng-LICENSE.txt",
  "licenses/native-libtiff-COPYRIGHT.txt",
  "licenses/native-libwebp-COPYING.txt",
  "licenses/native-libwebp-PATENTS.txt",
  "licenses/native-openlibm-LICENSE_md.txt",
  "licenses/native-tesseract-LICENSE.txt",
  "licenses/native-zlib-README.txt",
  "licenses/regenerator-LICENSE.txt",
  "licenses/sudoku-exchange-LICENSE.txt",
  "licenses/tesseract-js-LICENSE.txt",
  "licenses/wasm-feature-detect-LICENSE.txt",
  "licenses/zlibjs-LICENSE.txt",
  "locales.js",
  "logic.js",
  "manifest.webmanifest",
  "ocr.js",
  "palette-themes.css",
  "porcelain.css",
  "preferences.js",
  "progress.css",
  "progress.js",
  "puzzles/LICENSE.txt",
  "puzzles/easy-1.json",
  "puzzles/easy-2.json",
  "puzzles/easy-3.json",
  "puzzles/easy-4.json",
  "puzzles/easy-5.json",
  "puzzles/expert-1.json",
  "puzzles/expert-2.json",
  "puzzles/expert-3.json",
  "puzzles/expert-4.json",
  "puzzles/expert-5.json",
  "puzzles/hard-1.json",
  "puzzles/hard-2.json",
  "puzzles/hard-3.json",
  "puzzles/hard-4.json",
  "puzzles/hard-5.json",
  "puzzles/manifest.json",
  "puzzles/medium-1.json",
  "puzzles/medium-2.json",
  "puzzles/medium-3.json",
  "puzzles/medium-4.json",
  "puzzles/medium-5.json",
  "puzzles/technique-levels.json",
  "settings-gear.svg",
  "shared-game.css",
    "studio.css",
  "style.css",
  "tangerine.css",
  "technique-rewards.css",
  "technique-rewards.js",
  "theme.js",
  "themes.css",
  "ukraine.css",
  // Games Chest UI assets
  "vendor/games-chest-ui/andromeda-portrait.webp",
  "vendor/games-chest-ui/beach.webp",
  "vendor/games-chest-ui/copper-portrait.webp",
  "vendor/games-chest-ui/copper-table.webp",
  "vendor/games-chest-ui/pwa-manifest.js",
  "vendor/games-chest-ui/pwa-identity.js",
  "vendor/games-chest-ui/game-install.js",
  "vendor/games-chest-ui/game-update.js",
  "vendor/games-chest-ui/game-update.css",
  "vendor/games-chest-ui/games-chest-menu.css",
  "vendor/games-chest-ui/games-chest-menu.js",
  "vendor/games-chest-ui/games-chest/domino-icon.png",
  "vendor/games-chest-ui/games-chest/domino-logo.svg",
  "vendor/games-chest-ui/games-chest/eightaces-icon.png",
  "vendor/games-chest-ui/games-chest/dice-poker-icon.svg",
  "vendor/games-chest-ui/games-chest/358-icon.png",
  "vendor/games-chest-ui/games-chest/farkle-icon-192.png",
  "vendor/games-chest-ui/games-chest/peg-solitaire-icon.png",
  "vendor/games-chest-ui/games-chest/bisley-icon.png",
  "vendor/games-chest-ui/games-chest/demon-icon.png",
  "vendor/games-chest-ui/games-chest/grand-solitaire-icon.png",
  "vendor/games-chest-ui/games-chest/fifteen-puzzle-koral.png",
  "vendor/games-chest-ui/games-chest/monte-carlo-icon.png",
  "vendor/games-chest-ui/games-chest/flower-garden-icon.png",
  "vendor/games-chest-ui/games-chest/klondike-icon.png",
  "vendor/games-chest-ui/games-chest/sir-tommy-icon.png",
  "vendor/games-chest-ui/games-chest/games.json",
  "vendor/games-chest-ui/games-chest/garibaldka-icon.png",
  "vendor/games-chest-ui/games-chest/gomoku-icon.png",
  "vendor/games-chest-ui/games-chest/kierki-icon.png",
  "vendor/games-chest-ui/games-chest/pan-icon.png",
  "vendor/games-chest-ui/games-chest/sudoku-logo.svg",
  "vendor/games-chest-ui/games-chest/tysiac-icon.svg",
  "vendor/games-chest-ui/garden.webp",
  "vendor/games-chest-ui/orange-grove.webp",
  "vendor/games-chest-ui/dialog-window.css",
  "vendor/games-chest-ui/dialog-window.js",
  "vendor/games-chest-ui/help-dialog.css",
  "vendor/games-chest-ui/help-dialog.js",
  "vendor/games-chest-ui/progress-overview.css",
  "vendor/games-chest-ui/progress-overview.js",
  "vendor/games-chest-ui/progress-summary.css",
  "vendor/games-chest-ui/shared-footer.css",
  "vendor/games-chest-ui/shared-footer.js",
  "vendor/games-chest-ui/classic-control-borders.css",
  "vendor/games-chest-ui/shared-palettes.css",
  "vendor/games-chest-ui/game-clock.js",
  "vendor/games-chest-ui/game-clock.css",
  "vendor/games-chest-ui/game-panel.css",
  "vendor/games-chest-ui/game-header.css",
  "vendor/games-chest-ui/game-header.js",
  "vendor/games-chest-ui/language-menu.js",
  "vendor/games-chest-ui/language-flags.png",
  "vendor/games-chest-ui/shared-preferences.js",
  "vendor/games-chest-ui/shared-progress-backup.js",
  "vendor/games-chest-ui/shared-settings.css",
  "vendor/games-chest-ui/shared-settings.js",
  "vendor/games-chest-ui/shared-theme-components.css",
  "vendor/games-chest-ui/shared-theme-gallery.css",
  "vendor/games-chest-ui/shared-theme-gallery.js",
  "vendor/games-chest-ui/shared-victory.css",
  "vendor/games-chest-ui/shared-victory.js",
  "vendor/games-chest-ui/shared-welcome.css",
  "vendor/games-chest-ui/shared-welcome.js",
  "vendor/games-chest-ui/starry-sky.webp",
  "vendor/games-chest-ui/statistics-reset.js",
  "vendor/games-chest-ui/tropics.webp",
  "vendor/games-chest-ui/new-game-button.css",
  "vendor/games-chest-ui/new-game-button.js",
  "vendor/games-chest-ui/game-toolbar.css",
  "vendor/games-chest-ui/game-toolbar.js",
  "vendor/games-chest-ui/contrast-control.css",
  "vendor/games-chest-ui/new-game-dialog.css",
  "vendor/games-chest-ui/new-game-dialog.js",
  "vendor/games-chest-ui/dialog-buttons.css",
  "vendor/games-chest-ui/game-page.js",
  "vendor/games-chest-ui/game-page.css",
  "vendor/games-chest-ui/credits-page.css",
  "vendor/games-chest-ui/credits-page.js",
  "vendor/games-chest-ui/credits-notices.js",
  "vendor/games-chest-ui/manifest.json",
  // End Games Chest UI assets
];
const assets = new Set(assetNames.map(name => new URL(name, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'game-update-activate') event.waitUntil(self.skipWaiting());
  if (event.data === 'game-update-version') event.ports[0]?.postMessage(cacheName.slice(cachePrefix.length));
});

importScripts('./vendor/games-chest-ui/pwa-manifest.js');
const handleManifest = self.createGameManifestHandler(cacheName, assetNames);

self.addEventListener('fetch', event => {
  if (handleManifest(event)) return;
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.href === new URL('version.json?check-update=1', scope).href) return;
  url.search = '';
  url.hash = '';
  const key = url.href === scope ? new URL('index.html', scope).href : url.href;
  // Serve a consistent release, including versioned asset URLs and gallery queries.
  if (!assets.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) ?? fetch(event.request);
  })());
});
