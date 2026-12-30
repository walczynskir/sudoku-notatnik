# Wspólne zasady gier

## Ikony gier · standard 3

- Rysuj na kwadracie SVG 96 × 96 z pełnym, nieprzezroczystym tłem do krawędzi. Znak ma być czytelny w 32 px także w skali szarości. Nie zmieniaj go z motywem gry. Zachowuj charakterystyczny element rozgrywki, kontrast i delikatną głębię.
- W pasjansach pokaż po lewej granatowo-złoty wzorzysty rewers spod odkrytej karty. Na awersie umieść rangę, kolor i motyw konkretnego pasjansa. W grach karcianych z przeciwnikiem pokazuj wyłącznie awersy w wachlarzu z czytelnymi indeksami. W grach planszowych i logicznych pokaż fragment planszy lub piony, w kościanych rozpoznawalny układ kości.
- Używaj tego samego PNG 192 × 192 w nagłówku (zwykle 40 px), katalogu (64 px) i „Innych grach” (32–64 px). Promień 19% nadaj w CSS, bez dodatkowego marginesu. Synchronizuj wersjonowane ikony i `games.json` z modułem `catalog` w Games Chest UI oraz sprawdzaj kopię offline. Podgląd Texas Hold’em pozostaje poza katalogiem.
- Przygotuj favicon SVG i PNG 16/32 px, dla iOS pełny PNG 180 × 180 jako `apple-touch-icon`. We wszystkich manifestach językowych i instalacyjnych podaj PNG 192 i 512 px z `purpose: any` oraz oddzielny PNG 512 px z `purpose: maskable`. W tym ostatnim zachowaj kluczowe szczegóły w środkowym kole o średnicy 80% boku. Nie zaokrąglaj plików instalacyjnych. Przy zmianie rysunku zmień adresy ikon, zachowaj adresy i tożsamość manifestów. Sprawdź maski i odczyt po aktualizacji bez sieci.

## Zasady projektu

- Od Games Chest UI 1.35.0 moduł `dialog-window` automatycznie pokazuje przycisk ↓ do przewijania, gdy poniżej pozostała treść. Przycisk mieści się w wolnym miejscu stopki lub przy tytule. Używaj wspólnego obszaru treści, a niezależnie przewijaną listę oznaczaj `data-gc-dialog-scroll`. Zachowaj widoczność akcji. Sprawdź znikanie strzałki na końcu, powrót po przewinięciu w górę, obrót, A+ i RTL.

- Od Games Chest UI 1.34.0 `bindGamePageFullscreen` włącza Screen Wake Lock w widoku gry na pełnym ekranie. `mountSettingsDialog` dodaje lokalną opcję „Nie wygaszaj ekranu podczas gry” na obsługiwanych urządzeniach. Pauzę i koniec pomiaru zgłasza `game-clock`. Sprawdź zmianę opcji, pauzę, wznowienie, powrót z tła i wyjście z pełnego ekranu. Nie ponawiaj automatycznie żądania odrzuconego przez system.

- [Games Chest UI 1.x](https://github.com/walczynskir/games-chest-ui/blob/v1.0.0/COMPATIBILITY.md) zachowuje udokumentowane interfejsy i sposób użycia komponentów. Wersję gry ustalaj niezależnie. Przypnij pełny SHA wydania UI w `package.json` i `package-lock.json`. Przy aktualizacji zachowaj profil, odtwórz zasoby z pakietu i uruchom `npm run check:ui` oraz testy gry i galerii. Sprawdź odczyt starszego zapisu i kopii, A+, RTL, obrót oraz tryb offline w PWA. Wspólne poprawki wprowadzaj w bibliotece. Wygenerowanych plików `vendor` nie edytuj ręcznie.

- Nie używaj przeglądarkowych `alert()`, `confirm()` ani `prompt()`. Potwierdzenia i pytania pokazuj w dostępnych, tłumaczonych oknach aplikacji, a krótkie komunikaty o wyniku umieszczaj przy akcji, której dotyczą. Okna obsługuj klawiaturą, w tym klawiszem Escape, i po zamknięciu przywracaj fokus do elementu, który je otworzył.

- Nową grę umieszczaj w osobnym katalogu i prowadź w osobnym repozytorium, na wzór Domino. Utrzymuj samodzielny katalog publikacyjny `dist/`. W projekcie gry zapisz odwołanie do tych zasad lub przenieś je do jego `AGENTS.md`, aby obowiązywały również po osobnym sklonowaniu.
- Przed projektowaniem interfejsu obejrzyj bieżące wersje Sudoku i Domino. Domino jest wzorcem rozmieszczenia wspólnych elementów w nowej grze, a Sudoku punktem odniesienia dla wyglądu i dostępności. Zachowaj wspólny styl nagłówka, przycisków, paska gry, ustawień i pomocy. Dopasuj planszę i sterowanie do mechaniki gry.
- Zacznij od wspólnych stylów `shared-game.css` i `shared-palettes.css`. Korzystaj z ich palet i zmiennych również na planszy. Zachowaj nazwy i wygląd wspólnych motywów oraz działanie wysokiego kontrastu i powiększonego tekstu.
- Obsłuż zestaw języków z aktualnego katalogu Domino. Tłumacz także reguły, ustawienia, komunikaty gry i etykiety dostępności. Ustawiaj język i kierunek dokumentu, w tym RTL dla arabskiego. Zachowaj kolejność elementów planszy tam, gdzie ma znaczenie dla gry.
- Wydziel silnik reguł od renderowania i zapisu. Używaj własnych kluczy zapisu gry i preferencji. Zasady konkretnej gry zapisuj w jej dokumentacji.
- Przy zmianach interfejsu sprawdź w przeglądarce szeroki i wąski ekran, sterowanie klawiaturą i dotykiem, motywy, zmianę języka, RTL oraz odtworzenie zapisu po przeładowaniu. Testuj reguły silnika niezależnie od przeglądarki.
- Zachowaj wspólne elementy wsparcia Ukrainy i Ciapkowa. Sprawdź aktualne odnośniki i ich umiejscowienie w Sudoku i Domino oraz przenieś motyw Ukrainy w ramach wspólnych palet.
- Umieść odnośnik do strony licencji i autorstwa w stopce. Udokumentuj pochodzenie i licencje wykorzystanych bibliotek, fontów, ikon, grafik oraz innych materiałów. Zachowaj wymagane informacje o autorstwie i dołącz wymagane teksty licencji.
- Udostępnij przełączniki wysokiego kontrastu i powiększonego tekstu w tym samym miejscu co w grach wzorcowych. Sprawdź ich działanie także na planszy, w pomocy i ustawieniach.
- W pierwszej kolejności wykorzystuj gotowe elementy z Sudoku i Domino: strukturę HTML, style i zachowanie nagłówka, stopki, paska gry, ustawień, pomocy oraz przełączników dostępności. Używaj tych samych ikon dla tych samych funkcji, tych samych zasobów graficznych i fontów oraz pełnego zestawu wspólnych motywów. Zachowuj etykiety i obsługę klawiatury.
- Jeśli element jest dostępny jako wspólny plik lub moduł, wykorzystaj go bezpośrednio w procesie budowania. Gdy jest częścią jednej gry, przenieś go z możliwie małymi zmianami i wskaż źródło w dokumentacji projektu. Każda gra ma mieć komplet potrzebnych zasobów w swoim `dist/`, aby mogła działać niezależnie.
- Uwzględniaj gamifikację na wzór Sudoku i Domino. Miedź i Nocne niebo są motywami za osiągnięcia i mają być zablokowane na starcie. Pokazuj próg i postęp przy zablokowanych motywach. Zapisuj osiągnięcia osobno od stanu bieżącej partii i dobieraj warunki do mechaniki gry.

- Udostępniaj nowe gry pod stałym adresem HTTPS, tak jak Domino i Sudoku, i otwieraj gotową wersję w prawym panelu Codexa. Przy wdrożeniach przez Sites zachowuj identyfikator strony i jej ustawienia dostępu. Przed podaniem adresu potwierdź zakończenie wdrożenia.
- Przy opcjach ustawień dodawaj przyciski ⓘ na wzór Sudoku i Domino. Krótki opis ma wyjaśniać działanie opcji i moment zastosowania zmiany. Tłumacz opisy i udostępniaj je klawiaturą oraz dotykiem.
- Przy zwycięstwie używaj modułu `victory` z `@games-chest/ui`. Przekaż element planszy lub stołu oraz przetłumaczony komunikat, żeby puchar pojawił się nad środkiem rozgrywki.

- Przycisk pełnego ekranu umieszczaj na pasku gry. Na szerokim ekranie pokazuj przetłumaczony tekst „Pełny ekran” lub „Wyjdź z pełnego ekranu”. Na wąskim ekranie pokazuj wspólną ikonę ⛶. W obu układach aktualizuj dostępną nazwę i stan `aria-pressed`.

- W stopce każdej gry pokazuj do trzech ikon ostatnio otwieranych gier na podstawie historii Games Chest. Pomijaj aktualną grę. Każda ikona ma przetłumaczoną nazwę dostępną dla klawiatury i czytnika ekranu. Zawsze pokazuj link „Wszystkie gry” do https://games-chest.com/. Otwieraj gry w tej samej karcie.

- W pełnym ekranie centruj grupy przycisków gry względem stołu i uwzględniaj bezpieczne odstępy ekranu, na wzór Domino. Sprawdź układ na szerokim ekranie i telefonie w poziomie.

- Przed zmianą lub publikacją pobierz aktualny main źródeł i GitHub Pages, porównaj oba z kopią roboczą i zachowaj nowsze zmiany. Zachowaj wspólny identyfikator Umami Games Chest oraz tag eight-aces. Po publikacji sprawdź publiczny adres i zapisz oba commity.

# Wydania Sudoku

- Pomiar, pauzę i maskę planszy podłączaj przez moduł `game-clock` Games Chest UI. W `solve-time.js` zachowuj zasady kwalifikacji rekordu, metadane pomocy, te same klucze i format czasu. Kolejność ładowania modułu przed `app.js` jest istotna dla odtworzenia partii. Przed zmianami zegara i po nich sprawdzaj testy z `tests/solve-time.test.cjs` i oba silniki opisane w [teście zegara](README.md#test-zegara).

- Przed zmianami i publikacją pobierz aktualny `main` z repozytorium źródłowego i porównaj go z lokalnymi zmianami. GitHub Pages publikuje `dist/` bezpośrednio z tego repozytorium przez GitHub Actions.
- Zachowaj wspólny identyfikator witryny Umami Games Chest i tag `sudoku` dla `rsudoku.pl`.
- Jeśli aktualizacja gry wymaga zmiany wpisu katalogowego, przekaż konkretną zmianę w wątku Games Chest.
- Po publikacji sprawdź https://rsudoku.pl/ i podaj commit źródłowy.

## Wydania

Stosuj [wspólne zasady wersjonowania Games Chest](docs/RELEASES.md) i skrypt `scripts/release-version.mjs` przed każdą publikacją.

## Wspólny pasek przycisków gry


- W pionie i poziomie umieszczaj „Nowa gra” po lewej, a „Cofnij” i „Przywróć” w grupie przycisków po prawej, obok pełnego ekranu, pomocy i ustawień. Wszystkie te przyciski mają znajdować się w jednej linii. Cofanie i przywracanie są przysunięte do prawej grupy. Na wąskim ekranie stosuj ikony z przetłumaczonymi nazwami dostępnymi.
- Układ obejmuje także Garibaldkę w poziomie. Przymierz go na rzeczywistej planszy, z A+ i pełnym ekranem, przed przeniesieniem do pozostałych gier. Szczegóły gęstości i rozmiarów wymagają weryfikacji podglądu.
- Przełącznik wysokiego kontrastu ma widoczną etykietę „Kontrast” (z odpowiednim tłumaczeniem). Pełną nazwę „Wysoki kontrast” zachowaj jako przetłumaczoną nazwę dostępną. Aktualizuj aria-pressed. W nagłówku zapewnij miejsce na nazwę gry, Kontrast i A+ bez nakładania i obcinania, także na wąskim ekranie oraz przy powiększonym tekście.
- W pasku gry pokazuj przetłumaczoną etykietę „Nowa gra”, gdy przyciski mieszczą się w jednym wierszu. Gdy brakuje miejsca, użyj „+” z pełną przetłumaczoną nazwą dostępną. Dobieraj wariant do dostępnego miejsca, uwzględniając A+, język i pełny ekran. Etykiety „Cofnij” i „Przywróć” pokazuj, gdy mieszczą się w dostępnym miejscu, także w poziomie i pełnym ekranie. Ikony stosuj w ciasnym układzie. Pasek w pełnym ekranie wyrównuj względem stołu i uwzględniaj bezpieczne odstępy od obu krawędzi oraz safe-area.

- Cofnij/Przywróć jest domyślnie wyłączone poza Sudoku; w Sudoku jest domyślnie włączone. Zachowuj zapisany wybór. Wyłączenie ukrywa oba przyciski; włączenie pokazuje oba stale, nieaktywne przy braku historii. Ustawienie ma przetłumaczoną nazwę „Cofnij i Przywróć” oraz opis.

## Wspólne ustawienia Games Chest

- Stosuj zaakceptowany układ z Ośmiu Asów (`shared-settings.css`, `settings-strings.js`): nagłówek, przewijana treść i grupy opcji. Zachowuj własne opcje gry, ich klucze i moment zastosowania.
- Zamykaj okno wyłącznie przyciskiem × w prawym górnym rogu z pełną przetłumaczoną nazwą dostępną i celem minimum 44 × 44 px; bez dolnego przycisku Zamknij. Escape zamyka okno i przywraca fokus do przycisku ustawień.
- Zapisuj poprawne wartości automatycznie. Pokazuj błąd zapisu i umożliwiaj ponowienie. Opisy pod ⓘ i etykiety przy opcjach wyjaśniają moment zastosowania. Zamykanie zachowuje zmiany. Eksport/import to osobny zakres.

## Kopia konfiguracji i postępów

- Udostępniaj eksport i import kopii konfiguracji oraz trwałego postępu gry do pliku, do odtworzenia po reinstalacji lub przeniesienia na inne urządzenie. Kopia obejmuje język, motyw, dostępność, opcje gry, statystyki, osiągnięcia, odblokowane motywy oraz identyfikatory ukończonych łamigłówek Sudoku i postęp poziomów.
- Bieżąca partia i historia jej ruchów pozostają w lokalnym automatycznym zapisie. Kopia przenośna obejmuje trwały dorobek i konfigurację. Import zachowuje bieżącą partię urządzenia docelowego; opcje nowej partii obowiązują od kolejnej gry.
- Plik oznacz identyfikatorem gry i wersją formatu. Zweryfikuj całość przed zastosowaniem. Czytelnie obsłuż błąd odczytu, zapisu, obcą grę i nieobsługiwaną wersję. Pokaż zakres importowanych danych przed potwierdzeniem. Zasady łączenia określa sekcja „Odtwarzanie konfiguracji i dorobku z kopii”.
- Eksport i import konfiguracji oraz osiągnięć są docelowym zakresem wspólnej kopii. Istniejące formaty pełnych zapisów uwzględnij przy projektowaniu zgodności, aby zachować możliwość odtworzenia wcześniejszego dorobku.

## Odtwarzanie konfiguracji i dorobku z kopii

- Po potwierdzonym imporcie przyjmuj konfigurację z pliku. Łącz trwały dorobek z istniejącym na urządzeniu, zachowując lokalne osiągnięcia i odblokowania. Wyniki deduplikuj według identyfikatorów partii, a ukończone łamigłówki Sudoku według ich identyfikatorów. Ponowny import tej samej kopii nie zwiększa liczników.
- Przy konflikcie tego samego identyfikatora wyniku zachowaj wpis urządzenia docelowego. Odblokowane motywy łącz jako zbiór. Bieżąca partia i historia ruchów urządzenia docelowego pozostają zachowane wraz z aktywnymi regułami.
- Dla dawnych liczników bez identyfikatorów zachowuj wyższą wartość zamiast sumowania. Przed potwierdzeniem wyjaśnij ograniczenie odtwarzania takich danych. Wyliczenia z rozpoznawalnych rekordów i dawnych liczników muszą uwzględniać istniejącą migrację, aby ograniczyć podwójne naliczanie.
- Kopie konfiguracji i postępów korzystają z modułu `backup` pakietu `@games-chest/ui`. Gra dostarcza adapter danych i zachowuje zgodność ze starszymi kopiami, bieżącą partię oraz historię ruchów.

- W pasku rozgrywki udostępniaj „Inne gry” zgodnie z zaakceptowanym wzorcem Domino. Utrzymuj przycisk w pełnym ekranie, dopasowuj tekst do miejsca i zachowuj tłumaczoną nazwę ikony. Okno pokazuje ikony i nazwy pozostałych gier, maksymalnie trzy ostatnio otwierane na początku oraz link „Wszystkie gry”. Linki otwieraj w tej samej karcie, z możliwością wznowienia partii po powrocie.
- W każdej sekcji ustawień umieszczaj najczęściej używane opcje na początku, a rzadziej używane niżej. Sekcję kopii konfiguracji i postępów umieszczaj na końcu ustawień.

- W oknie „Inne gry” pokazuj siatkę zaokrąglonych ikon z podpisami poniżej. Ikona i podpis są jednym celem dotykowym. Link „Wszystkie gry” umieszczaj osobno pod siatką.
- W „Innych grach” pobieraj listę tytułów i ikony z `https://games-chest.com/games.json`. Pokazuj od razu ostatnią kompletną kopię lub zasoby dołączone do aplikacji. Dodanie tytułu publikuj w katalogu Games Chest. W poziomie daj menu więcej kolumn, aby siedem ikon mieściło się w dwóch rzędach.

- Od sekcji „Dobra gra może zrobić coś dobrego” używaj wspólnej stopki wzorowanej na Garibaldce. Zachowaj odnośniki do organizacji, autorów i licencji, numer wersji oraz komunikat w razie błędu zapisu. W pomocy opisz wznowienie partii po ponownym otwarciu gry na tym samym urządzeniu. Mów o grze lub aplikacji, a nazwę przeglądarki podawaj wtedy, gdy instrukcja dotyczy jej funkcji, np. instalacji w Safari. Sekcję „Ostatnio otwierane” i link „Wszystkie gry” umieszczaj w oknie „Inne gry”.

- HTML stopki strony oraz jej style i tłumaczenia generuj z modułu `footer` w `@games-chest/ui` przez `npm run sync:ui`. Zachowaj `data-gc-footer`, informacje o licencjach oraz zaczepy wersji i błędu zapisu. Sprawdzaj stopkę przez `npm run check:ui`, z A+ i RTL oraz offline.

- Po uruchomieniu gry jako zainstalowanej aplikacji przycisk pełnego ekranu powiększa samą planszę bez wywoływania przeglądarkowego Fullscreen API.

- Przy pierwszym uruchomieniu w sesji pokaż krótkie wprowadzenie z polem „Nie wyświetlaj więcej”. Zapisuj wybór lokalnie i pozwól ponownie otworzyć wprowadzenie w Ustawieniach. Korzystaj ze wspólnego modułu i stylów `shared-welcome` z szablonu Games Chest.

- Gra przekazuje miniatury, katalog i warunki odblokowania. Komponent obsługuje podział na motywy zwykłe i nagrody, postęp, wybór i fokus.

- Belkę gry i przycisk „Nowa gra” generuj z modułu `game-toolbar` pakietu `@games-chest/ui`. Gra podłącza akcje, zachowuje reguły rozpoczęcia partii i sprawdza powrót fokusu także po użyciu „Więcej opcji”.

## Wybór motywu i galeria

- Wspólny motyw strony włącz przez `data-gc-page-theme` na kontenerze `game-page`. Na `html` ustaw `data-gc-palette` z identyfikatorem palety, a `data-scenic-reward` tylko dla aktywnej ilustracji. Biblioteka ustala tło strony, kadrowanie i zachowanie w pełnym ekranie oraz w wysokim kontraście. Gra styluje stół i planszę. Przy migracji zachowaj tryb przewijania oraz zapisane motywy i usuń zastąpione lokalne reguły tła strony.
- Sudoku używa wspólnego tła i palet standardowych oraz motywów Obsydian i Korona. Galeria Sudoku zachowuje `illustratedRewards: false`.

- Palety motywów edytuj w `assets/base/shared-palettes.css` pakietu Games Chest UI. Rozgrywka i miniatury ustawiają `data-gc-palette` według katalogu. Style gry mapują wspólne zmienne na własne elementy planszy i stołu.

- Przyciski narzędzi planszy, przełącznik trybu, klawiaturę 1–9 oraz panele szybkich akcji i narzędzi powiąż z `--palette-control-radius` w `palette-themes.css`. Zachowaj to przypisanie w układzie mobilnym i pełnoekranowym.

- W motywie Klasyczny kontrolki nagłówka, przyciski belki i pasek „Moje postępy” mają prostokątne narożniki (0 px). W Szałwii promień wspólnych kontrolek wynosi 8 px.

- Galeria motywów ma własne prostokątne kafelki, neutralną paletę i wariant wysokiego kontrastu. Kolory poszczególnych motywów pokazują miniatury plansz i stołów.
- Miniatura używa klasy `gc-theme-preview-scene` i identyfikatora `data-gc-palette`. Kadrowanie i pas koloru pochodzą z biblioteki UI. Gra dostarcza przykładowy układ kart lub planszy.

- Galeria motywów korzysta z `dialog-window` dla nagłówka, przewijania, powrotu fokusu i wspólnego × 44 × 44 px. Zachowuje neutralną paletę oraz osobny wariant wysokiego kontrastu.

- W nagłówku gry używaj przycisku `GamesChestThemeGallery.mountTrigger` z nazwą i próbką palety. Otwieraj galerię bezpośrednio i dopasuj wielkość tekstu do pola języka także z A+.

- Galerię, wspólne palety i ilustracje generuj z przypiętego pakietu `@games-chest/ui` przez `npm run sync:ui`. Przed publikacją lub przekazaniem podglądu uruchom `npm run check:ui` i test galerii.

- Galeria motywów we wszystkich grach zawiera sekcję standardową. **Standardowe** to dziesięć motywów bez ilustracji dostępnych od razu: Klasyczny, Porcelana, Atrament i papier, Ukraina, Szałwia, Zorza, Forma, Energia, Mandarynka i Granat. Klasyczny jest pierwszy i domyślny. Pracownia pozostaje dostępna w osobnej sekcji, jeśli wcześniej była zapisana jako aktywny motyw. Jeśli gra używa ilustrowanych nagród, sekcja **Za osiągnięcia** zawiera sześć ilustrowanych motywów zawsze w tej kolejności: Ogród, Tropiki, Plaża, Pomarańczowy gaj, Miedź i patyna, Nocne niebo. Gra określa warunek każdej nagrody i chroni zapisane odblokowania. Sudoku wyłącza ilustrowane nagrody opcją `illustratedRewards: false` i zachowuje zapis ich odblokowań. Wysoki kontrast pozostaje osobną opcją dostępności.

- Przycisk „Kontrast” w nagłówku korzysta z `contrast-control.css` z biblioteki `@games-chest/ui` i atrybutu `data-gc-contrast`. Promień narożników określa aktywna paleta, z osobną wartością dla włączonego wysokiego kontrastu.

- Pasek „Moje postępy” korzysta z tego samego promienia narożników co kontrolki nagłówka, przez `--palette-progress-radius` oparty na `--palette-control-radius`.

- Kolory nagłówka, jego selektorów i paska „Moje postępy” określa aktywna paleta `@games-chest/ui`. Klasyczny używa wspólnego jasnozielonego tła tych elementów.

- Wspólny moduł `new-game-dialog` z `@games-chest/ui` odpowiada za układ okna „Nowa gra”, zamykanie i powrót fokusu. Opcje oraz skutki rozpoczęcia nowej partii należą do gry. Reguły układu aktualizuj w bibliotece. Nagłówek zajmuje całą szerokość okna. Jego tło i tekst używają pary kolorów głównego przycisku z aktywnego motywu. Przycisk × ma tę samą geometrię, ikonę i kolory aktywnego motywu co „Ustawienia”. Widoczne akcje w stopce mają jednakową szerokość wyznaczaną przez najdłuższą etykietę. „Anuluj” zajmuje pierwszą pozycję. Wszystkie akcje mieszczą się w jednym wierszu albo przechodzą do jednej kolumny. Zachowują kolejność. Wiersz jest wyrównany do końca w LTR i RTL, a kolumna jest wyśrodkowana.

- Wybór poziomu i potwierdzenie zastąpienia planszy montuj przez `GamesChestNewGameDialog.mount(dialog, { sharedWindow: true })`. Sprawdź przewijanie listy poziomów i kolejność „Anuluj”, „Sudoku dnia”, „Zagraj” na wąskim i niskim ekranie z A+ oraz RTL.
- Kafelki wyboru poziomu w oknie „Nowa gra” używają `gc-new-game-dialog__option` z biblioteki UI. Biblioteka stosuje aktywną paletę, zaznaczenie i fokus. Sudoku dostarcza układ, nazwy poziomów, opisy i liczniki.

- Nagłówek korzysta z modułu `game-header` biblioteki `@games-chest/ui`. Zachowuj istniejące elementy marki, identyfikatory kontrolek i zapis preferencji gry. Układ i listę języków z flagami rozwijaj w bibliotece.
- `game-update.js`, `game-update.css` i `game-install.js` generuj z modułu `pwa` przypiętej biblioteki `@games-chest/ui`. Komunikat pobiera kolory i promienie z aktywnej palety. Gra wskazuje `version.json` względem strony i zachowuje własną obsługę service workera.

- Wprowadzenie korzysta z modułu `welcome` przypiętej biblioteki UI. Zachowuj treść gry, zapis wyboru „Nie wyświetlaj więcej” i przywracanie fokusu po zamknięciu.

- Ustawienia montuj przez `mountSettingsDialog(dialog, { opener, sharedWindow: true })` z pakietu `@games-chest/ui`. Wspólna baza `dialog-window` ustala pasek tytułowy w kolorach głównego przycisku motywu, ×, przewijanie i powrót fokusu.
- Przyciski akcji w tym samym wierszu stopki okna mają domyślnie równą szerokość i wysokość. Dopasuj je do najdłuższej etykiety, uwzględniając A+ i RTL. Inny rozmiar stosuj, gdy uzasadnia go funkcja kontrolki. Wspólne reguły rozwijaj w bibliotece UI.

- Etykiety aktywnych pól w Ustawieniach, ich wartości i tekst terminu zastosowania opcji korzystają z głównego koloru tekstu aktywnego motywu. Termin wyróżnia mniejsza czcionka. Arkusz `shared-settings.css` pochodzi z modułu `settings` w `@games-chest/ui`.

- Typografię, obramowania i kolory wspólnych kontrolek nagłówka, paska postępów, belki i okien określa `@games-chest/ui`. Arkusze gry mapują paletę na własną planszę, stół i kontrolki rozgrywki.

- Wprowadzenie montuj przez `GamesChestWelcome.mount`. Moduł `welcome` korzysta z `dialog-window` dla nagłówka, przewijania, stopki i × 44 × 44 px. Zachowuj treść, klucz zapisu „Nie wyświetlaj więcej”, otwieranie z Ustawień i powrót fokusu.

- W module `progress-overview` pokazuj główny licznik z nazwą odpowiadającą jego znaczeniu, a dla gier z nagrodami 🎁 z liczbą odblokowanych i dostępnych nagród. Próg następnej nagrody jest widoczny w oknie „Moje postępy”. Gra przekazuje zapisane dane i własną treść.

- W oknie „Jak grać?” używaj modułu `help-dialog` z `@games-chest/ui`. Gra zachowuje własną treść i przykłady, a biblioteka ustala nagłówek, ×, przewijanie i opcjonalną stopkę. Sprawdzaj A+, RTL i powrót fokusu do belki.
- Okno „Jak grać?” zamykaj przez wspólny × lub Escape. Przywracaj fokus do belki także po otwarciu z „…”. Stopkę okna stosuj przy akcjach lub decyzjach. Przyciski interaktywnego pokazu umieszczaj przy pokazie.

- W zwykłym widoku `game-page` ustala 12 px od widocznego paska „Moje postępy” do belki i 12 px od belki do panelu gry. Kontrola `npm run check:ui` sprawdza oba odstępy. Zachowuj układ pełnego ekranu podczas zmian zwykłego widoku.

- Okno „Moje postępy” z modułu `progress-overview` korzysta z bazy `dialog-window`. Nagłówek używa kolorów głównego przycisku motywu. Gra przekazuje dane i treść. Sprawdzaj ×, Escape, przewijanie i powrót fokusu z A+ i RTL.

- „Inne gry” korzystają z modułu `catalog` w `@games-chest/ui`. Gra przekazuje identyfikator przez `data-game` na skrypcie katalogu i udostępnia pusty `#game-picker`. Pakiet dostarcza okno, obsługę fokusu oraz katalog zapasowy z ikonami do pamięci offline.

- W manifestach PWA zachowaj `display: fullscreen`. Obsługę ⛶ prowadź przez `bindGamePageFullscreen` z `game-page`. Start z ikony pokazuje pełną stronę. W PWA zmieniaj tylko widok gry. Sprawdź `npm run check:ui` z A+ i RTL po obrocie.

- Od Games Chest UI 0.110.1 w service workerze gry PWA ładuj `vendor/games-chest-ui/pwa-manifest.js` przez `importScripts`. Wywołaj obsługę z `self.createGameManifestHandler(cacheName, files)` przed odczytem pozostałych zasobów. Zachowuj adresy manifestów między wydaniami. Umieść wszystkie wersje językowe i skrypt w pamięci offline. Przed publikacją uruchom `npm run check:ui`, który przez `verifyGamePage` sprawdza aktualizację manifestów z sieci i ostatnią poprawną kopię po utracie połączenia, błędzie HTTP oraz błędnej odpowiedzi.

- W całym interfejsie gry, także w „Nowej grze” i „Ustawieniach”, nie używaj standardowych list rozwijanych przeglądarki (combobox, `<select>`). Korzystaj ze wspólnych kontrolek Games Chest UI dopasowanych do motywu. Dla kilku wariantów użyj przycisków radiowych lub kafelków z opcjami radiowymi, dla uporządkowanych wartości suwaka z widoczną wartością, a dla opcji tak/nie pola wyboru lub przełącznika. Przy długiej liście użyj wspólnego menu lub okna wyboru. Natywny `<select>` może pozostać wewnątrz komponentu, który wyświetla własne menu, jak wybór języka w nagłówku. Sprawdź obsługę klawiaturą i dotykiem, A+ oraz RTL.
- W „Nowej grze” i „Ustawieniach” objaśnienia opcji umieszczaj pod ⓘ z modułu `settings`. Jedna grupa wyboru ma jedno ⓘ obok wspólnej etykiety. Przy niezależnych opcjach umieść je przy każdej objaśnianej opcji. Użyj `data-gc-info-for="id-opisu"` na wierszu z etykietą oraz `.setting-description#id-opisu[hidden]` w tym samym oknie. W „Nowej grze” po utworzeniu treści wywołaj `bindSettingsInfo(dialog)`, w „Ustawieniach” robi to `mountSettingsDialog`. Dla suwaków użyj `help` i `helpLabel`. Kafelki zawierają nazwy, wartości i postępy. Ostrzeżenia, terminy działania, błędy i bieżące instrukcje pozostają widoczne. Sprawdź `npm run check:ui`, dotyk, klawiaturę, ponowne otwarcie, A+ i RTL. Przykład w `@games-chest/ui/examples/starter/web` od 1.2.0.

Od Games Chest UI 1.11.1 opisy pod ⓘ w Ustawieniach i Nowej grze otwierają się i zwijają po kliknięciu, dotknięciu, Enter lub spacji. Najechanie i sam fokus zachowują stan. Używaj `bindSettingsInfo` oraz `help` i `helpLabel` suwaka. Wysokość okna i przewijanie obsługuje wspólna biblioteka. Sprawdź `npm run check:ui`.

- Od UI 1.15.0 uruchom `game-ui.mjs sync` po przygotowaniu plików strony i przed obliczeniem rewizji PWA. Polecenie ustawia `v` w adresach CSS, JS i MJS biblioteki według manifestu UI. Przy własnym budowaniu przez `games-chest-ui.mjs` wywołaj `versionUIAssets` z `@games-chest/ui/bin/asset-versions.mjs`. Zachowaj stabilne adresy manifestów PWA i klucze pamięci offline bez zapytania. Uruchom `npm run check:ui` i sprawdź ponowne otwarcie gry offline po aktualizacji.
- Od Games Chest UI 1.14.0 zachowaj typografię z `game-page`. Dłuższe podpowiedzi oznacz `data-gc-page-copy`. Do belki dołącz `shell`. Style lokalnych akcji ogranicz do ich kontenera. Z włączonym `gamesChestUI.pageLayout` uruchom `npm run check:ui` dla kontroli tekstu, ikon belki i edytowalnych awatarów.

- Od Games Chest UI 1.18.0 zachowaj `data-gc-settings-toolbar="sudoku-notatnik"`, `data-gc-toolbar-default="auto"` i stały kontener `data-gc-toolbar-anchor`. Wspólna biblioteka obsługuje ☰, ⓘ, zapis trybu i powrót fokusu. Sprawdź `npm run check:ui`, dostęp do planszy po obrocie z A+ i RTL, zmianę trybu oraz ponowne otwarcie offline.

- Od Games Chest UI 1.18.3 przypięta belka w pionowym pełnym ekranie ma przezroczyste tło. Jej przyciski używają wypełnienia, obramowania i narożników aktywnej palety. Pola motywu i języka używają powierzchni z biblioteki. Sprawdzaj `npm run check:ui` po zmianie motywu i obrocie z A+ oraz RTL.

- Od Games Chest UI 1.31.0 moduł `pwa` pobiera aktualizacje w tle. Zachowaj `game-update.js`, `game-update.css`, `dialog-window`, stały adres `sw.js`, import `pwa-manifest.js`, osobną pamięć każdego wydania i instalację całego zestawu plików. Zwykle gotowa wersja zaczyna działać po zamknięciu ostatniej karty gry. Pięć szybkich dotknięć numeru w stopce (`#footer-version` lub `#app-version`) otwiera ukrytą diagnostykę. Tylko jawna akcja „Aktualizuj i uruchom ponownie” pozwala wcześniej zastosować gotową wersję, gdy pozostałe okna gry są zamknięte. Nie dodawaj stałego przycisku, automatycznego przeładowania ani aktywacji w `install`. Zachowaj `game-update-version`, obsługę `game-update-activate` dla starszych klientów oraz `clients.claim()`. Sprawdź `npm run check:ui`, przerwane pobieranie, powrót z tła, dwie karty, ręczny restart i zapis offline.

- Od Games Chest UI 1.22.0 zachowaj test aktualizacji PWA w `npm run check:ui`. W `gamesChestUI.pageLayout.pwaUpdate` lub w opcjach `verifyGamePage` podaj `saveKey` zapisu JSON, opcjonalne pole `field`, ruchy `moves` i czas na odpowiedź komputera `settleMs`. Sprawdź też aktualizację z prawdziwej poprzedniej wersji i starszą kopię.

- Od Games Chest UI 1.27.1 filtry „Inne gry” dostarcza moduł `catalog`. Zachowaj `data-game`, pełny katalog z ikonami offline i stały rozmiar okna przy zmianie kategorii. Sprawdź A+, RTL i obrót także bez sieci.

- Od Games Chest UI 1.31.1 wygląd pauzy i wznowienia określa `game-clock`. Zachowaj pole dotykowe 44 × 44 px, widoczny fokus klawiatury i kontrast ikony z tłem zegara. Sprawdź obie akcje z A+ i RTL po obrocie.
