import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const argument=process.argv[2];
const version=argument==='--check'?read('VERSION').trim():argument;
if(!/^\d+\.\d+\.\d+$/.test(version||''))throw Error('Użycie: node scripts/version.mjs X.Y.Z lub --check');
const html=read('dist/index.html');
const credits=read('dist/credits.html');
const pattern=/<span id="app-version"[^>]*>v\d+\.\d+\.\d+<\/span>/;
if(!pattern.test(html))throw Error('Brak oznaczenia wersji w stopce.');
if(argument==='--check'){
 if(!html.includes(`aria-label="Wersja ${version}">v${version}</span>`))throw Error('Wersja stopki różni się od VERSION. Uruchom skrypt z numerem wydania.');
 if(!html.includes('href="manifest.webmanifest?v=1.50.0"'))throw Error('Zachowaj stały adres manifestu PWA.');
 if(!credits.includes(`themes.css?v=${version}`)||!credits.includes(`studio.css?v=${version}`))throw Error('Wersja stylów motywów różni się od VERSION.');
 for(const asset of ['locales','i18n','theme','progress-backup','backup-recovery'])if(!credits.includes(`${asset}.js?v=${version}`))throw Error('Wersja plików strony licencji różni się od VERSION.');
 for(const page of [html,credits])for(const asset of ['themes','studio','forma','energy','tangerine','porcelain','accessibility','aurora','ukraine','technique-rewards','palette-themes'])if(!page.includes(`${asset}.css?v=${version}`))throw Error(`Niezgodna wersja arkusza ${asset}.css`);
 for(const page of [html,credits])if(!page.includes('vendor/games-chest-ui/shared-palettes.css'))throw Error('Brak palet z pakietu Games Chest UI.');
 const ui=JSON.parse(read('dist/vendor/games-chest-ui/manifest.json'));
 const stamp=ui.revision ? ui.version+'-'+ui.revision.slice(0,12) : ui.version;
 if(!html.includes(`href="vendor/games-chest-ui/shared-settings.css?v=${stamp}"`))throw Error('Niezgodna wersja arkusza ustawień UI.');
 for(const asset of ['shared-preferences.js','shared-progress-backup.js'])if(!html.includes(`src="vendor/games-chest-ui/${asset}?v=${stamp}"`))throw Error(`Brak pliku z pakietu Games Chest UI: ${asset}`);
 for(const asset of ['progress.js','progress.css','solve-time.js','help.js','help.css','preferences.js','install.js','fullscreen.css','fullscreen.js','toolbar.css','toolbar.js','settings-strings.js','settings-sudoku.css','settings-sudoku.js','progress-backup.js','backup-recovery.js','preferences-strings.js','backup-strings.js','backup-ui.js','backup.css'])if(!html.includes(`${asset}?v=${version}`))throw Error(`Niezgodna wersja ${asset}`);
 console.log(`Wersja ${version}: VERSION i stopka są zgodne.`);
}else{
 const {buildGameCredits}=await import('../node_modules/@games-chest/ui/bin/build-game-credits.mjs');
 for(const source of ['credits/head.html','credits/scripts.html']){
  writeFileSync(new URL(source,root),read(source).replace(/((?:src="(?:locales|i18n|theme|progress-backup|backup-recovery)\.js|href="(?:themes|studio|forma|energy|tangerine|porcelain|accessibility|aurora|ukraine|technique-rewards|palette-themes)\.css))(?:\?v=[^"]*)?"/g,`$1?v=${version}"`));
 }
 buildGameCredits(fileURLToPath(new URL('dist',root)),'vendor/games-chest-ui',false,fileURLToPath(new URL('credits',root)));
 writeFileSync(new URL('VERSION',root),version+'\n');
 writeFileSync(new URL('dist/index.html',root),html.replace(/((?:href|src)="(?:progress-backup\.js|backup-recovery\.js|preferences-strings\.js|backup-strings\.js|backup-ui\.js|backup\.css|settings-strings\.js|settings-sudoku\.css|settings-sudoku\.js|toolbar\.css|toolbar\.js|fullscreen\.css|help\.css|palette-themes\.css|style\.css|themes\.css|studio\.css|forma\.css|energy\.css|tangerine\.css|porcelain\.css|accessibility\.css|aurora\.css|ukraine\.css|progress\.css|technique-rewards\.css|favicon\.ico|favicon\.svg|apple-touch-icon\.png|(?:solve-time|fullscreen|install|logic|hints|ocr|app|camera|locales|i18n|library|theme|progress|help|preferences|difficulty|technique-rewards)\.js))(?:\?v=[^"]*)?"/g,`$1?v=${version}"`).replace(pattern,`<span id="app-version" aria-label="Wersja ${version}">v${version}</span>`));
 console.log(`Ustawiono wersję ${version}. Zaktualizuj CHANGELOG.md i utwórz tag v${version} po sprawdzeniu zmian.`);
}
