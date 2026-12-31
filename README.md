# Trener Sudoku

Aplikacja internetowa do rozwiązywania sudoku 9 × 9. Biblioteka zawiera 10 000 sprawdzonych plansz w sześciu poziomach według technik: Na początek, Łatwy, Wymagający, Ekspert, Ekstremalny i Arcymistrzowski oraz osobną, wspólną dla wszystkich łamigłówkę dnia na każdym poziomie. Pozwala wpisywać liczby, obliczać i edytować kandydatów oraz wczytywać plansze z tekstu, plików i zdjęć. Podpowiedzi najpierw ujawniają tylko technikę, a na życzenie pola i wyjaśnienie. Interfejs, komunikaty i wyjaśnienia technik są dostępne po polsku, angielsku, hiszpańsku, niemiecku, w chińskim uproszczonym, hindi, francusku, arabsku, włosku i ukraińsku. Język można wybrać w nagłówku. Przycisk motywu obok języka pokazuje nazwę i próbkę kolorów oraz otwiera pełną galerię. Galeria zawiera dziesięć motywów standardowych. Odblokowane Zorza, Obsydian i Korona pojawiają się w sekcji „Za osiągnięcia”. Zapisane odblokowania dawnych ilustrowanych motywów pozostają w danych postępu i kopiach zapasowych. Klasyczny jest domyślny dla nowych graczy. Osobne kontrolki Kontrast i A+ zmieniają dostępność. Aplikacja wcześniej nosiła nazwę Sudoku · Notatnik; adresy, repozytorium i zapisane dane pozostają takie same.

**Strona:** https://rsudoku.pl/

**GitHub Pages:** https://walczynskir.github.io/sudoku-notatnik/

**Kopia Sites (publikowana osobno):** https://sudoku-notatnik-rw.walczynskir.chatgpt.site/

Opcjonalne **Więcej → Oznaczaj błędne cyfry** oznacza cyfry niezgodne z jedynym rozwiązaniem, bez ujawniania odpowiedzi. Domyślnie jest wyłączone; wymaga zablokowanych cyfr początkowych i potwierdzenia jednoznaczności.

Aplikacja działa w przeglądarce, bez backendu, kont i bazy danych. Każdy użytkownik ma własny stan na swoim urządzeniu. Zbiorcze statystyki odwiedzin są zbierane przez Umami Cloud; panel statystyk jest zewnętrzny, bez publicznego licznika w aplikacji.

## Dokumentacja

- [Instrukcja użytkownika](docs/INSTRUKCJA.md) — wpisywanie, kandydaci, import, aparat, zapis i cofanie.
- [Biblioteka łamigłówek](docs/BIBLIOTEKA.md) — źródło, walidacja, oceny, codzienna plansza i postępy.
- [Języki i tłumaczenia](docs/JEZYKI.md) — wybór języka i rozwijanie katalogu tłumaczeń.
- [Techniki i ich wyjaśnienia](docs/TECHNIKI.md) — obsługiwane warianty, zasady, ograniczenia i podział v1/v2.
- [Założenia i ograniczenia](docs/ZALOZENIA.md) — zakres produktu, prywatność i dokładne zasady działania.
- [Autorzy i licencje](THIRD_PARTY_NOTICES.md) — biblioteki, fonty, dane i pełne teksty warunków.
- [Widoczność w Google](docs/WYSZUKIWARKI.md) — Search Console, weryfikacja i mapa witryny.
- [Motywy i dostępność](docs/LOKALNE-STEROWANIE.md) — wygląd, kontrast, większy tekst i menu akcji.
- [Rozwój i publikacja](docs/ROZWOJ.md) — struktura kodu, testy, hosting i dalsze kierunki.

## Cele, postępy i nagrody

Od wersji 1.22.0 cele dzienne, kolekcje setek i album 12 plakietek są dostępne w zwykłym widoku https://rsudoku.pl/ we wszystkich dziesięciu językach. Postępy pozostają na urządzeniu. Cel można wyłączyć w panelu; parametr `?features=no-gamification` wyłącza cały interfejs postępów bez usuwania danych. Stary link `?features=gamification` pozostaje zgodny. [Zasady i ograniczenia](docs/POSTEPY-PODGLAD.md).

## Czas rozwiązania

Od wersji 1.50.3 pomiar, pauzę i wznowienie obsługuje wspólny moduł `game-clock` z Games Chest UI. Sudoku nadal ustala początek próby, użycie pomocy i kwalifikację wyników. Format zapisu i klucze danych pozostają bez zmian.

Licznik przy planszy mierzy czas od wczytania łamigłówki albo od pierwszej cyfry na pustej planszy. Pomiar zatrzymuje się po poprawnym rozwiązaniu, po ukryciu karty i po jej zamknięciu. Przycisk obok licznika wstrzymuje pomiar i zasłania planszę. Ponowne naciśnięcie odkrywa planszę i wznawia pomiar od zapisanego czasu. Starsza, rozpoczęta plansza pokazuje czas od wznowienia.

W „Moich postępach” są ostatni wynik z informacją o użytych narzędziach oraz rekordy bez pomocy według poziomu. Dla każdej planszy z biblioteki, w tym łamigłówki dnia, zapisujemy najlepszy pełny czas bez automatycznych kandydatów, automatycznego wpisywania cyfr, podpowiedzi techniki i oznaczania błędów. Ręczne notatki są dozwolone. W sekcji „Ukończone łamigłówki” możesz filtrować plansze według poziomu, sprawdzić datę pierwszego ukończenia i rekord oraz rozpocząć ponowną próbę. Zasady zdobywania plakietek opisano w [dokumentacji poziomów](docs/POZIOMY-PODGLAD.md).

## Uruchomienie lokalne

Wymagania: Python 3 do serwera lokalnego. Node.js z obsługą `node:test` do testów (zweryfikowano na Node.js 22). Do używania opublikowanej strony wystarczy przeglądarka.

```bash
git clone https://github.com/walczynskir/sudoku-notatnik.git
cd sudoku-notatnik
python3 -m http.server 5173 --directory dist
```

Otwórz http://localhost:5173/. Zatrzymanie serwera: `Ctrl+C`.

Nie potrzeba `npm install`, kompilacji ani kluczy API. OCR pobiera bibliotekę i dane z internetu przy pierwszym użyciu; fonty również są zewnętrzne. Repozytorium jest publiczne.

## Sprawdzenie kodu

```bash
for file in dist/*.js; do
  node --check "$file"
done
node scripts/version.mjs --check
node --test tests/*.test.cjs
```

Testy obejmują integralność i jednoznaczność 10 000 plansz, codzienną planszę na każdym poziomie, wybór trudności, lokalizację interfejsu i strony licencji, reguły kandydatów, konflikty, import, historię, techniki (również zaawansowane i jednoznaczność), przygotowanie obrazów do OCR, przegląd wyników, przeciąganie i zmianę rozmiaru kadru, prostowanie zdjęcia oraz cykl życia i przełączanie kamery z atrapą urządzenia. Rzeczywisty aparat, jakość OCR i układ na fizycznych telefonach wymagają testów ręcznych.

## Hosting

Do publikacji wystarcza **zawartość katalogu `dist/`**. GitHub Actions sprawdza składnię i testy przy zmianach na `main` i pull requestach. Po udanych testach zmiana na `main` jest automatycznie publikowana na GitHub Pages. Dostępne jest także ręczne uruchomienie w zakładce Actions. Opublikowana strona działa niezależnie od komputera właściciela. Poprzednia strona Sites nie aktualizuje się automatycznie z GitHuba. Szczegóły: [Rozwój i publikacja](docs/ROZWOJ.md).

## Licencja

Nie wybrano jeszcze licencji dla kodu projektu. Publiczny dostęp do aplikacji nie oznacza udzielenia licencji open source na jej kod. Zależności zewnętrzne podlegają własnym licencjom. Dane biblioteki Sudoku Exchange są osobnym zbiorem w domenie publicznej (Unlicense); pełna deklaracja: `licenses/sudoku-exchange-LICENSE.txt`. Nie zmienia to statusu licencji kodu aplikacji.

## Wersje

Aktualne wydanie: **1.48.15**, numer również w stopce strony. Stosujemy `MAJOR.MINOR.PATCH`, tagi `vX.Y.Z` i [historię zmian](CHANGELOG.md). Procedura: [Wersjonowanie](docs/ROZWOJ.md#wersjonowanie).

Wersja 1.x obejmuje analizę i wyjaśnienia technik, także Unique Rectangles, kolorowania i łańcuchów. Dokładne warianty i ograniczenia: [Zakres technik](docs/TECHNIKI.md). Generowanie plansz do nauki, ścieżki treningowe i ewentualny płatny dostęp są planowane na wersję 2; nie są częścią obecnej aplikacji.

Pełne informacje o bibliotekach, fontach i danych: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). W aplikacji znajduje się też odnośnik „Autorzy i licencje” w stopce.

Od wersji 1.23.0 dostępne są język ukraiński i niebiesko-żółty motyw Ukraina. Motyw wybiera się niezależnie od języka; nie zmienia zapisanej gry ani domyślnych preferencji.

Stopka we wszystkich motywach i językach zawiera dobrowolne linki wsparcia: PAH — pomoc Ukrainie oraz OTOZ Animals Ciapkowo w Gdyni — pomoc psom i kotom. Prowadzą do oficjalnych stron w nowej karcie, bez osadzonych płatności, przekazywania danych gry i prowizji aplikacji.

Autorem projektu jest Robert Walczyński (pomysł, rozwój i kierunek projektu). Aplikacja rozwijana z pomocą OpenAI Codex. Informacje te znajdują się na stronie Autorzy i licencje; nie zmieniają zasad licencjonowania.

Podział na sześć poziomów według potwierdzonej ścieżki technik oraz plakietki samodzielności i nagrody opisano w [POZIOMY-PODGLAD.md](docs/POZIOMY-PODGLAD.md). Domyślnie dostępny od 1.24.0. Jawny lokalny `?features=technique-levels` zachowuje osobny zapis testowy.

Od 1.25.0 **? Jak grać?** na pasku nad panelem gry otwiera krótki opis zasad, sterowany pokaz na osobnej planszy i rozwijane objaśnienia narzędzi. Pomoc jest dostępna we wszystkich dziesięciu językach i nie wpływa na grę ani postępy.

W pasku nad planszą przycisk **Nowa gra** (**+** na wąskim ekranie) uruchamia sudoku na ostatnim użytym poziomie i powtarza wybór między losowaniem a łamigłówką dnia. Strzałka obok otwiera okno wyboru. Przy pierwszej grze oba przyciski otwierają wybór. Po ukończeniu planszy przycisk główny od razu rozpoczyna kolejną grę. Wymiana nieukończonej planszy wymaga potwierdzenia. Przycisk **? Jak grać?** otwiera pomoc z pokazem, zasadami i opisem narzędzi.

Od 1.27.0 **⚙ Preferencje gry** obok pomocy zbiera oznaczanie błędnych cyfr, opcję automatycznych kandydatów przy szybkim starcie z ostatnim wyborem i cel dzienny. W oknie „Nowa gra” pole kandydatów jest początkowo odznaczone i dotyczy jednej planszy. Język, motyw, kontrast i większy tekst pozostają w nagłówku.

Wspólne palety pochodzą z pakietu `@games-chest/ui`. Arkusze Sudoku przypisują ich kolory do elementów gry.

## Kopia konfiguracji i postępów

W ustawieniach wybierz **Eksportuj kopię**, aby przenieść konfigurację, ukończone sudoku, najlepsze czasy z biblioteki, cele, plakietki i odblokowane motywy na inne urządzenie. **Importuj kopię** pokazuje zakres przed zatwierdzeniem i łączy dorobek bez duplikatów. Bieżąca plansza i historia pozostają na urządzeniu. Dotychczasowy przycisk Zapisz nadal pobiera planszę i kandydatów. Szczegóły: [Kopia konfiguracji i postępów](docs/KOPIA-POSTEPOW.md).

## Wspólna galeria motywów

Gotowa gra w `dist/` zawiera galerię, palety i ilustracje z pakietu `@games-chest/ui`. Komplet tych plików generuje `npm run sync:ui` do świeżego katalogu `dist/vendor/games-chest-ui`. Przypięty commit pakietu zapisują `package.json`, `package-lock.json` i manifest publikacji. Pobrany pakiet można sprawdzić poleceniem `npm run check:ui`. `npm run test:gallery` uruchamia test przeglądarkowy po zainstalowaniu przeglądarki poleceniem `npx playwright install chromium`.

### Test zegara

Po instalacji zależności i przeglądarek uruchom `npm run test:clock -- chromium` oraz `npm run test:clock -- webkit`. Dla lokalnego Chrome ustaw `GC_BROWSER_CHANNEL=chrome` tylko przy pierwszym poleceniu. Zmienna `SUDOKU_PREVIOUS_DIST` może wskazywać katalog `dist` poprzedniego wydania, aby rozpocząć i wstrzymać partię w starszej wersji. Test wznawia ją w bieżącym wydaniu, sprawdza wyniki z pomocą i bez pomocy, A+, RTL, obrót, pełny ekran oraz powrót do ręcznie wpisywanej planszy bez połączenia z serwerem.

## Chest Coins

W oknie „Moje postępy” znajdziesz saldo Chest Coins (GC), zasady i pięć ostatnich operacji. Pierwsze rozwiązanie planszy z biblioteki daje od 75 do 300 GC zależnie od poziomu (75, 100, 150, 200, 250 lub 300).

Ramka „Szmaragd” kosztuje 500 GC, a „Północ” 1500 GC. Saldo jest lokalne i oddzielne dla każdej gry. Monety działają offline. Odtworzenie kopii postępów nie przyznaje monet. Wyczyszczenie danych witryny może usunąć saldo.
