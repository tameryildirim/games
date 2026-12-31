"use strict";
DILLER.pl = {
  ad: "Trzy Sekundy", baslik: "TRZY SEKUNDY", ana: "Strona główna", dur: "Pauza",
  puan: "PUNKTY", tur: "RUNDA", seri: "SERIA", can: "ŻYCIA", sure: "Czas",
  oyna: "Graj", gunluk: "Gra dnia", gunlukAlt: "Dziś te same zasady dla wszystkich", serbest: "Wolna gra",
  nasil: "Jak grać?", rozetler: "Odznaki", ayarlar: "Ustawienia", menu: "Menu", kapat: "Zamknij", devam: "Wznów", yeniden: "Zacznij od nowa", bitir: "Zakończ grę",
  rekor: "Rekord", gunSeri: "{n} dni z rzędu", gunSeriYok: "Seria: zagraj w grę dnia", hafta: "W tym tygodniu (na tym urządzeniu)", haftaBos: "Brak gier. Twój pierwszy wynik pojawi się tutaj.",
  altyazi: "Na rundę masz trzy sekundy. Zasady się kumulują: nie zapominaj starych!",
  klavye: "Klawiatura: 1–6 pola · Spacja: POMIŃ · P: pauza",
  yeniKural: "NOWA ZASADA", anladim: "Rozumiem", hazir: "Dotknij, gdy będziesz gotowy. Czas jeszcze nie płynie.",
  atla: "POMIŃ", duraklatildi: "Wstrzymano",
  bitti: "Koniec gry", skor: "Wynik", yeniRekor: "Nowy rekord!", rekoraKaldi: "Do rekordu brakuje {n} pkt", turSayisi: "Rundy", isabet: "Trafność", enSeri: "Najdłuższa seria",
  gunRekor: "Najlepszy dziś: {n}", yarin: "Gra dnia zmienia się codziennie. Seria: {n} dni.", tekrar: "Jeszcze raz", yeniRozet: "Nowa odznaka", haftaSira: "W tym tygodniu jesteś na miejscu {n}",
  nedenYanlis: "Źle", nedenSure: "Koniec czasu", dogruSuydu: "Dobra była ta",
  ses: "Dźwięk", muzik: "Muzyka", dil: "Język", acik: "Wł.", kapali: "Wył.", otomatik: "Auto", az: "Mniej ruchu", azAlt: "Wyłącza wstrząsy i błyski.", desen: "Wzory kolorów", desenAlt: "Dodaje wzory do kolorów dla osób z daltonizmem.", tema: "Motyw", kilitli: "Odblokuje się przy {n} pkt",
  temalar: { gece: "Noc", neon: "Neon", gunbatimi: "Zachód słońca" },
  renkler: ["Czerwony", "Niebieski", "Zielony", "Żółty", "Fioletowy"], renkYe: ["czerwonych", "niebieskich", "zielonych", "żółtych", "fioletowych"],
  sekiller: ["Koło", "Kwadrat", "Trójkąt", "Romb"], sekilYe: ["kół", "kwadratów", "trójkątów", "rombów"],
  kisa: { banRenk: "Zakaz: {a}", banSekil: "Zakaz: {a}", cift: "Tylko parzyste", tek: "Tylko nieparzyste", enBuyuk: "Największa", enKucuk: "Najmniejsza", ayna: "Lustro", atla: "Inaczej POMIŃ" },
  uzun: {
    banRenk: "Nie dotykaj {a}!", banSekil: "Nie dotykaj {a}!", cift: "Dotykaj tylko liczb PARZYSTYCH.", tek: "Dotykaj tylko liczb NIEPARZYSTYCH.",
    enBuyuk: "Spośród pozostałych wybierz NAJWIĘKSZĄ liczbę.", enKucuk: "Spośród pozostałych wybierz NAJMNIEJSZĄ liczbę.",
    ayna: "LUSTRO! Twoje dotknięcia są odwrócone w poziomie: dotknij pola po przeciwnej stronie celu.", atla: "Jeśli żadne pole nie pasuje, naciśnij POMIŃ."
  },
  rozetAd: { ilk: "Pierwszy krok", p100: "Setka", p500: "Pięćset", p1000: "Tysiąc", p2500: "Mistrz", kombo10: "Seria 10", kombo25: "Seria 25", tur10: "Dziesięć rund", tur25: "Dwadzieścia pięć rund", tur40: "Czterdzieści rund", kural8: "Władca zasad", gunluk1: "Gracz dnia", seri3: "3 dni z rzędu", seri7: "7 dni z rzędu", ayna: "Mistrz lustra", atla: "Trafne pominięcie", kusursuz: "Bezbłędnie" },
  rozetAlt: { ilk: "Ukończ swoją pierwszą grę.", p100: "Zdobądź 100 punktów w jednej grze.", p500: "Zdobądź 500 punktów w jednej grze.", p1000: "Zdobądź 1000 punktów w jednej grze.", p2500: "Zdobądź 2500 punktów w jednej grze.", kombo10: "10 dobrych odpowiedzi z rzędu.", kombo25: "25 dobrych odpowiedzi z rzędu.", tur10: "Wytrzymaj 10 rund.", tur25: "Wytrzymaj 25 rund.", tur40: "Wytrzymaj 40 rund.", kural8: "Zagraj ze wszystkimi ośmioma zasadami naraz (runda 36).", gunluk1: "Ukończ grę dnia raz.", seri3: "Zagraj w grę dnia 3 dni z rzędu.", seri7: "Zagraj w grę dnia 7 dni z rzędu.", ayna: "10 dobrych odpowiedzi przy aktywnym Lustrze.", atla: "5 dobrych odpowiedzi przez POMIŃ.", kusursuz: "Zagraj co najmniej 15 rund bez błędu i zakończ grę." },
  izle: "Zobacz przykładową grę", tekrarIzle: "Obejrzyj jeszcze raz", demoAtla: "Pomiń", ileri: "Dalej", onceki: "Wstecz", adim: "{a}/{b}", basla: "Zacznij grać",
  ilkOneri: "Pierwszy raz? Obejrzyj przykładową grę w 30 sekund.", simdiDegil: "Nie teraz", demoEtiket: "PRZYKŁADOWA GRA", digerAyar: "Więcej ustawień", izliyorsun: "Przykładowa gra: nic nie jest zapisywane.",
  adimB: ["Cel", "Trzy sekundy", "Jedno dobre pole", "Zasady się kumulują", "Osiem zasad", "Mnożnik", "Życia", "POMIŃ i LUSTRO", "Wskazówki i częste błędy"],
  adimM: [
    "Twój cel: wytrzymać jak najwięcej rund i zdobyć najwięcej punktów.",
    "Na rundę masz trzy sekundy. Pasek u góry się kurczy; dotknij, zanim się skończy.",
    "W każdej rundzie dobre jest tylko JEDNO pole. Przeczytaj zasady, znajdź je i dotknij.",
    "Co 5 rund pojawia się nowa zasada. Stare nadal obowiązują: myśl o wszystkich naraz!",
    "Poniżej widać każdą z ośmiu zasad. Zielona ramka to dobre pole, krzyżyk to złe.",
    "Każde 5 dobrych odpowiedzi z rzędu zwiększa mnożnik punktów (do ×5). Błąd go zeruje.",
    "Masz 3 życia. Złe pole lub koniec czasu zabiera jedno. Przy zerze gra się kończy.",
    "POMIŃ: naciśnij, gdy żadne pole nie spełnia zasad. LUSTRO: twoje dotknięcia są odwrócone w poziomie.",
    "Wskazówka: najpierw odrzuć zakazane pola, potem wybierz największe/najmniejsze. Częste błędy: zapomnieć starą zasadę, zapomnieć o Lustrze, dotykać w panice."
  ],
  ornek: { banRenk: "Czerwony zakazany: dotknij niebieskiego.", banSekil: "Koło zakazane: dotknij kwadratu.", cift: "Tylko parzyste: dotknij 4.", tek: "Tylko nieparzyste: dotknij 5.", enBuyuk: "Największa z reszty: 9.", enKucuk: "Najmniejsza z reszty: 3.", ayna: "Dobre pole jest po lewej; dotknij prawego.", atla: "Żadne nie pasuje: POMIŃ!" },
  dm: [
    "To przykładowa gra. Po prostu patrz: nic nie jest zapisywane.",
    "Na rundę masz 3 sekundy. Pasek u góry się kurczy.",
    "Przeczytaj zasadę: «{k}»",
    "Tylko jedno pole spełnia zasadę. Dotykamy go!",
    "Dobrze! Im więcej czasu zostaje, tym więcej punktów.",
    "Pojawiła się nowa zasada: «{k}» Stare nadal obowiązują!",
    "Dobre odpowiedzi z rzędu zwiększają mnożnik.",
    "Żadne pole nie pasuje. Wtedy naciska się POMIŃ!",
    "Jesteś gotowy! Teraz twoja kolej."
  ],
  bal: ["Przeczytaj zasadę i dotknij jedynego pasującego pola. Zanim skończy się pasek!", "Złe dotknięcie zabiera życie. Bez pośpiechu, przeczytaj zasadę jeszcze raz.", "Dobre odpowiedzi z rzędu zwiększają mnożnik!", "Pojawiła się nowa zasada: nie zapominaj starych!"],
  cek: {
    parilti: "Iskierka", refleks: "Refleks", maskot: "Pixi",
    bolge: ["Ulica Startowa", "Plac Kolorów", "Warsztat Kształtów", "Sala Luster", "Tunel Prędkości", "Wieża Trzech Sekund"],
    set: { renk: "Kolorowe kamienie", sekil: "Kolekcja kształtów" },
    oge: { r0: "Czerwony kamień", r1: "Niebieski kamień", r2: "Zielony kamień", r3: "Żółty kamień", r4: "Fioletowy kamień", s0: "Koło", s1: "Kwadrat", s2: "Trójkąt", s3: "Romb", s4: "Zegar" },
    yuva: { sapka: "Kapelusz", gozluk: "Okulary", fular: "Szalik" },
    sus: { sapka1: "Czerwony kapelusz", sapka2: "Kapelusz z koroną", gozluk1: "Okulary przeciwsłoneczne", gozluk2: "Okulary w gwiazdki", fular1: "Niebieski szalik", fular2: "Złoty szalik" },
    kart: [
      { b: "Czas reakcji", m: "Oko coś widzi, mózg decyduje, palec się rusza. Ta droga trwa około ćwierć sekundy.", h: "Hamowanie podczas jazdy od tego zależy.", q: "Co pokazuje czas reakcji?", s: ["Jak szybko reagujesz na to, co widzisz", "Jak jesteś silny", "Jak jesteś wysoki"] },
      { b: "Pamięć krótkotrwała", m: "Mózg potrafi trzymać w głowie kilka rzeczy naraz. Większość ludzi zapamiętuje naraz około 4 do 7 rzeczy.", h: "Pamiętasz numer telefonu, dopóki go nie zapiszesz.", q: "Do czego służy pamięć krótkotrwała?", s: ["Do zapamiętania czegoś na krótko", "Do śnienia podczas snu", "Do jedzenia"] },
      { b: "Liczby parzyste i nieparzyste", m: "Liczby podzielne przez 2 są parzyste: 2, 4, 6, 8. Pozostałe są nieparzyste: 1, 3, 5, 7, 9.", h: "Na ulicy numery domów są po jednej stronie parzyste, a po drugiej nieparzyste.", q: "Która liczba jest parzysta?", s: ["7", "8", "9"] },
      { b: "Lustro i lewo-prawo", m: "W lustrze twoja prawa ręka pojawia się po lewej. Mózg zwalnia, gdy musi odwrócić coś, do czego jest przyzwyczajony.", h: "Czesząc się przed lustrem, uważasz na rękę.", q: "Po której stronie w odbiciu widać twoją prawą rękę?", s: ["Po lewej", "Po prawej", "Po żadnej"] },
      { b: "Popełnianie błędów", m: "Błędy są częścią nauki. Wzięcie oddechu i uważne spojrzenie daje więcej dobrych odpowiedzi niż pośpiech.", h: "Ucząc się jeździć na rowerze, upadasz i próbujesz znowu.", q: "Co pomaga po błędzie?", s: ["Od razu się poddać", "Spróbować jeszcze raz", "Wyjść z gry"] },
      { b: "Odpocznij oczami", m: "Długie patrzenie w ekran męczy oczy. Od czasu do czasu spojrzenie w dal je odpręża.", h: "Patrzenie na drzewa za oknem robi dobrze.", q: "Co zrobić, gdy oczy są zmęczone?", s: ["Patrzeć na ekran z bliska", "Przez chwilę patrzeć w dal", "Ustawić bardzo jasny ekran"] }
    ]
  }
};
