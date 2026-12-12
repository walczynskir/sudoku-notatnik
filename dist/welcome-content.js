document.addEventListener('DOMContentLoaded', () => {
  const introduction = {
    pl: "Wybierz łamigłówkę przez „+”. Dotknij pustego pola, a potem cyfry. Uzupełnij planszę tak, aby cyfry od 1 do 9 wystąpiły raz w każdym wierszu, kolumnie i kwadracie 3 × 3.",
    en: "Choose a puzzle with “+”. Tap an empty square, then a number. Use each number from 1 to 9 once in every row, column and 3 × 3 box.",
    de: "Wähle mit „+“ ein Rätsel. Tippe auf ein leeres Feld und dann auf eine Zahl. Jede Zahl von 1 bis 9 muss in jeder Zeile, Spalte und jedem 3 × 3-Block genau einmal vorkommen.",
    es: "Elige un sudoku con «+». Toca una casilla vacía y luego un número. Cada número del 1 al 9 debe aparecer una vez por fila, columna y bloque de 3 × 3.",
    fr: "Choisissez une grille avec « + ». Touchez une case vide, puis un chiffre. Chaque chiffre de 1 à 9 doit figurer une fois par ligne, colonne et bloc de 3 × 3.",
    it: "Scegli un sudoku con «+». Tocca una casella vuota e poi una cifra. Usa ogni cifra da 1 a 9 una volta in ogni riga, colonna e riquadro 3 × 3.",
    uk: "Виберіть головоломку кнопкою «+». Торкніться порожньої клітинки, а потім цифри. Кожна цифра від 1 до 9 має зустрічатися один раз у кожному рядку, стовпці й блоці 3 × 3.",
    ar: "اختر لغزًا بالضغط على «+». اضغط على خانة فارغة ثم اختر رقمًا. استخدم كل رقم من 1 إلى 9 مرة واحدة في كل صف وعمود ومربع 3 × 3.",
    hi: "«+» से पहेली चुनें। किसी खाली खाने पर टैप करें, फिर अंक चुनें। हर पंक्ति, स्तंभ और 3 × 3 के खंड में 1 से 9 तक के अंक एक-एक बार रखें।",
    "zh-Hans": "点击“+”选择谜题。先点空格，再选数字。每行、每列和每个 3 × 3 宫内，1 到 9 各出现一次。",
  };

  window.GamesChestWelcome.mount({
    game: "sudoku",
    destination: document.querySelector("dialog.shared-settings .settings-body"),
    getContent: language => introduction[language] ?? introduction.en,
  });
});
