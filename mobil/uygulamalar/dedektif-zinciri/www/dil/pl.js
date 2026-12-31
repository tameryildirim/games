"use strict";
// Dedektif Zinciri · Polski (alle UI- und Fall-Schablonen-Texte)
DIL.pl = {
  ad: "Łańcuch Detektywa", baslik: "ŁAŃCUCH DETEKTYWA", altyazi: "Jedna sprawa dziennie. Nie zerwij łańcucha.", ana: "Start", dur: "Pauza", kapat: "Zamknij", geri: "Wstecz", devam: "Wznów", menu: "Menu",
  gunVaka: "Sprawa dnia", yanDosya: "Akta poboczne", arsiv: "Archiwum", golge: "Akta Powiernika", rozetler: "Odznaki", nasil: "Jak grać?", ayarlar: "Ustawienia",
  seri: "Seria: {n} dni", seriYok: "Brak serii", enUzun: "Rekord: {n}", rutbe: "Ranga", xp: "{n} pkt",
  vakaNo: "Sprawa {n}", yanNo: "Akta poboczne {n}", kurban: "Ofiara", dosyayiAc: "Otwórz akta", basla: "Rozpocznij śledztwo",
  bugunBitti: "Rozwiązano dzisiejszą sprawę.", yarin: "Nowa sprawa jutro. Na razie graj w akta poboczne lub archiwum.", kilitYok: "Dzisiejsza sprawa jest gotowa.",
  sezonBasla: "Nowy sezon", sezonBitti: "Sezon ukończony", zincirBitti: "Łańcuch ukończony!",
  sekmeIfade: "Zeznania", sekmeDelil: "Dowody", sekmeDefter: "Notatki", ifadeler: "Podejrzani", delil: "Dowody", defter: "Notatnik",
  kural: "Zasada", suclaBtn: "OSKARŻ", ipucuBtn: "Podpowiedź", ipucuHak: "{n} gratis", ipucuUcret: "−1 ★", elenmis: "Wykluczony", yalanci: "Kłamca?", durust: "Uczciwy?", isaretYok: "—",
  onay: "Aresztować: {ad}?", evet: "Tak, aresztuj", vazgec: "Anuluj", suclu: "Winny", yanlis: "Pomyłka: {ad} to osoba niewinna!", yanlisAlt: "Błędne oskarżenie. Z zarzutów oczyszczono: {ad}.",
  dogru: "Sprawa zamknięta!", tutuklandi: "Aresztowano: {ad}", itiraf: "Przyznanie się", yildiz: "Gwiazdki", sure: "Czas", ipucuSay: "Podpowiedzi", yanlisSay: "Pomyłki",
  yeniBelge: "Nowy dokument", mozaikParca: "Odsłonił się nowy kawałek mozaiki Powiernika.", xpKazandi: "+{n} pkt", rozetKazandi: "Nowa odznaka", seriArtti: "Seria: {n} dni",
  sonraki: "Następna sprawa", yeniden: "Zacznij od nowa", tekrar: "Zagraj ponownie", arsivBos: "Brak rozwiązanych spraw.", bonusAcik: "Nowe akta poboczne",
  ayarSes: "Dźwięk", ayarMuzik: "Muzyka i deszcz", ayarAz: "Mniej ruchu", ayarDil: "Język", ayarSinirsiz: "Zdejmij limit dzienny", ayarSinirsizAlt: "Graj historię we własnym tempie; seria nadal liczy się dziennie.",
  acik: "Wł.", kapali: "Wył.", otomatik: "Auto", duraklatildi: "Wstrzymano", sayfa: "Strona {a}/{b}",
  mozaik: "Mozaika Powiernika", mozaikAlt: "Odsłonięto {n}/60", belgeler: "Dokumenty", bilgiler: "Co wiemy", belgeYok: "Brak dokumentów.",
  suresiz: "Nie ma czasomierza. Myśl spokojnie.",
  ipucuIfade: "To zeznanie wygląda ważnie: {ad}", ipucuDelil: "Ten dowód wygląda ważnie: karta {no}", ipucuMasum: "Osoba niewinna: {ad}.", ipucuYok: "Nie ma już podpowiedzi.",
  rutbeler: ["Uczeń", "Stażysta", "Detektyw", "Starszy detektyw", "Inspektor", "Główny inspektor", "Legenda"],
  rutbeAcik: ["Biurko ucznia", "Lampka", "Roślina", "Tablica spraw", "Kot", "Gramofon", "Puchar i medal"],
  rozet: {
    ilk: ["Pierwsza sprawa", "Rozwiąż pierwszą sprawę."], seri3: ["Trzy dni", "Rozwiązuj sprawy 3 dni z rzędu."], seri7: ["Tydzień", "Osiągnij serię 7 dni."], seri14: ["Dwa tygodnie", "Osiągnij serię 14 dni."], seri30: ["Miesiąc", "Osiągnij serię 30 dni."],
    temiz: ["Bez skazy", "Rozwiąż sprawę bez błędnego oskarżenia i bez podpowiedzi."], ipucusuz5: ["Własnym rozumem", "Rozwiąż łącznie 5 spraw bez podpowiedzi."], hizli: ["Bystre oko", "Rozwiąż sprawę w mniej niż 90 sekund."],
    s1: ["Port we Mgle", "Ukończ sezon 1."], s2: ["Niebieska Pieczęć", "Ukończ sezon 2."], s3: ["Powiernik", "Ukończ sezon 3."],
    yan10: ["Mistrz akt", "Rozwiąż 10 akt pobocznych."], arsiv5: ["Archiwista", "Zagraj ponownie 5 spraw z archiwum."], yarim: ["W połowie", "Odsłoń 30 kawałków mozaiki."], uc: ["Trzy rodzaje", "Rozwiąż co najmniej raz sprawę Kłamcy, Alibi i Osi czasu."]
  },
  tur: { A: "Kłamca", B: "Alibi", C: "Oś czasu" },
  turAlt: { A: "Kto kłamie?", B: "Kto, w którym pokoju?", C: "Kto, przed kim?" },
  A: {
    kural: {
      R1: "Winny kłamie; niewinni zawsze mówią prawdę.",
      R2: "Liczba kłamców: {k}. Winny jest jednym z nich.",
      R3: "Liczba kłamców: {k}. Winny nie kłamie: zręczny oszust mówi prawdę.",
      R4: "Winny kłamie. Niektórzy niewinni też mogą kłamać, ale co najmniej jedna osoba mówi prawdę."
    },
    st: {
      N0: ["Nie było mnie tam tamtej nocy. To nie ja.", "Źle mnie oceniacie. To nie moja sprawka.", "Przysięgam, nie mam z tym nic wspólnego."],
      A: ["Winny to {a}. Widziano tam tę osobę.", "Moim zdaniem winny to {a}.", "Jeśli wzrok mnie nie myli, winny to {a}."],
      N: ["Winny to nie {a}, to pewne.", "Sprawcą nie jest {a}, wiem to.", "Szukacie nie tej osoby: {a} ma czyste ręce."],
      L: ["{a} kłamie. Widać to po oczach.", "{a} nie mówi prawdy, absolutnie.", "{a} wszystko zmyśla."],
      H: ["{a} mówi prawdę. Można wierzyć w każde słowo.", "{a} mówi prawdę, uwierzcie.", "{a} nie kłamie."],
      E: ["Winny to albo {a}, albo {b}. Trzeciej możliwości nie ma.", "To sprawka albo {a}, albo {b}.", "Szukajcie tylko wśród dwojga: {a} i {b}."],
      S: ["{a} i {b} są po tej samej stronie: oboje mówią prawdę albo oboje kłamią.", "{a} i {b}: albo oboje mówią prawdę, albo oboje kłamią.", "{a} i {b} mają tę samą historię: oboje są uczciwi albo oboje kłamią."],
      D: ["Wśród dwojga: {a} i {b} dokładnie jedna osoba kłamie.", "{a} i {b} to przeciwieństwa: jedno mówi prawdę, drugie kłamie.", "{a} i {b} nie mogą naraz kłamać ani naraz mówić prawdy."]
    },
    ob: {
      T: ["Na podłodze świeży niedopałek: winny pali.", "Odłamki szkła z okularów: winny nosi okulary.", "Na zasłonie włókno z kapelusza: winny nosi kapelusz.", "Na oknie nitka od szalika: winny miał szalik."],
      F: ["W pokoju nie czuć dymu: winny nie pali.", "Świadek dobrze widział twarz winnego: bez okularów.", "Świadek: winny nie miał nakrycia głowy, bez kapelusza.", "Świadek: winny nie miał nic na szyi, bez szalika."]
    }
  },
  B: {
    kural: "W każdym przedziale czasu w każdym pokoju była jedna osoba i nikt nie wszedł do tego samego pokoju dwa razy. Śmierć nastąpiła około {t} {r}: winny to ten, kto był tam w tej chwili. Wszyscy poza winnym mówią prawdę; winny kłamie.",
    koridor: "Kolejność korytarza", zaman: "Przedziały czasu",
    claim: ["Około {t} jestem {r}.", "W okolicach {t} przebywam {r}.", "Mam świadków: około {t} jestem {r}."],
    claimD: ["Około {t} jestem {r}.", "W okolicach {t} przebywam {r}.", "Około {t} spokojnie siedzę {r}."],
    P: ["{t} · Nagranie z kamery: {a} przebywa {r}.", "{t} · Księga wejść: {a} — {r}.", "{t} · Świadek: {a} jest {r}."],
    X: ["{t} · Portier: {a} nie przebywa {r}.", "{t} · Kamera: {a} — nie widać {r}.", "{t} · Świadek: {a} nie jest {r}."],
    J: ["{t} · Odgłosy zza ściany: {a} i {b} są w sąsiednich pokojach.", "{t} · Obsługa: {a} i {b} są w pokojach obok siebie.", "{t} · Zapis: {a} i {b} są w pokojach sąsiadujących."],
    tabloIpucu: "Dotknij komórki, by wybrać pokój. Winny to osoba, która w chwili śmierci była w pokoju zbrodni."
  },
  C: {
    kural: "Ofiara zmarła, gdy zegar stanął; wcześniej słyszano ją żywą przez telefon. JEDYNA osoba, która odwiedziła ofiarę między rozmową telefoniczną a chwilą śmierci, jest winna. Wizyty nie nakładały się. Wszyscy poza winnym mówią prawdę; winny kłamie.",
    etkP: "rozmowa telefoniczna", etkD: "chwila śmierci", etkSira: "Oś czasu", cizelgeBos: "Dotykaj zdarzeń, by ustawić je w kolejności.", cizelgeTemizle: "Wyczyść", erken: "wcześnie", gec: "późno",
    B: ["Kolejność wizyt: najpierw {a}, potem {b}.", "Najpierw wizyta: {a}, później wizyta: {b}.", "Wizyta: {a} odbyła się przed wizytą: {b}."],
    Bp: ["Wizyta: {a} — przed rozmową telefoniczną.", "Przed telefonem była wizyta: {a}.", "Wizyta: {a} odbyła się przed rozmową telefoniczną."],
    pB: ["Wizyta: {a} — po rozmowie telefonicznej.", "Po telefonie nastąpiła wizyta: {a}.", "Wizyta: {a} odbyła się po rozmowie telefonicznej."],
    Bd: ["Wizyta: {a} — przed śmiercią.", "Przed zatrzymaniem zegara była wizyta: {a}.", "Wizyta: {a} odbyła się przed chwilą śmierci."],
    dB: ["Wizyta: {a} — po śmierci.", "Po zatrzymaniu zegara nastąpiła wizyta: {a}; ta osoba znalazła ciało.", "Wizyta: {a} odbyła się po chwili śmierci."],
    Z: ["Najpierw wizyta: {a}, zaraz potem: {b}. Nikogo pomiędzy.", "Wizyty jedna po drugiej: najpierw {a}, potem {b}.", "Zaraz po wizycie: {a} nastąpiła wizyta: {b}."],
    Zp: ["Wizyta: {a}, a zaraz potem zadzwonił telefon.", "Zaraz po wizycie: {a} odbyła się rozmowa telefoniczna.", "Nikogo pomiędzy: najpierw {a}, potem telefon."],
    pZ: ["Zaraz po rozmowie telefonicznej nastąpiła wizyta: {a}.", "Gdy tylko telefon ucichł, zaczęła się wizyta: {a}.", "Po telefonie pierwsza była wizyta: {a}."],
    Zd: ["Wizyta: {a}, a zaraz potem zegar stanął.", "Zaraz po wizycie: {a} nastąpiła śmierć.", "Nikogo pomiędzy: najpierw {a}, potem śmierć."],
    dZ: ["Gdy tylko zegar stanął, nastąpiła wizyta: {a}.", "Zaraz po śmierci odbyła się wizyta: {a}.", "Po śmierci pierwsza była wizyta: {a}."],
    me: {
      B_a: ["Najpierw moja wizyta, później wizyta: {b}.", "Moja wizyta była przed wizytą: {b}.", "Zanim nastąpiła wizyta: {b}, była moja."],
      B_b: ["Najpierw wizyta: {a}, potem moja.", "Wizyta: {a} była przed moją.", "Wizyta: {a} już była; moja nastąpiła później."],
      Z_a: ["Moja wizyta, a zaraz po niej wizyta: {b}. Nikogo pomiędzy.", "Po mojej wizycie od razu nastąpiła wizyta: {b}.", "Nasze wizyty jedna po drugiej: najpierw moja, potem {b}."],
      Z_b: ["Wizyta: {a}, a zaraz po niej moja. Nikogo pomiędzy.", "Po wizycie: {a} od razu nastąpiła moja.", "Nasze wizyty jedna po drugiej: najpierw {a}, potem moja."],
      Bp: ["Moja wizyta była przed rozmową telefoniczną.", "Przed telefonem moja wizyta już się odbyła.", "Moja wizyta odbyła się przed rozmową telefoniczną."],
      pB: ["Moja wizyta była po rozmowie telefonicznej.", "Po telefonie nastąpiła moja wizyta.", "Moja wizyta odbyła się po rozmowie telefonicznej."],
      Bd: ["Moja wizyta była przed śmiercią.", "Moja wizyta była przed zatrzymaniem zegara.", "Moja wizyta odbyła się przed chwilą śmierci."],
      dB: ["Moja wizyta była po śmierci.", "Moja wizyta była po zatrzymaniu zegara.", "Moja wizyta odbyła się po chwili śmierci."],
      Zp: ["Moja wizyta, a zaraz po niej zadzwonił telefon.", "Zaraz po mojej wizycie odbyła się rozmowa telefoniczna.", "Nikogo pomiędzy: najpierw moja wizyta, potem telefon."],
      pZ: ["Zaraz po rozmowie telefonicznej nastąpiła moja wizyta.", "Gdy tylko telefon ucichł, zaczęła się moja wizyta.", "Po telefonie pierwsza była moja wizyta."],
      Zd: ["Moja wizyta, a zaraz po niej zegar stanął.", "Zaraz po mojej wizycie nastąpiła śmierć.", "Nikogo pomiędzy: najpierw moja wizyta, potem śmierć."],
      dZ: ["Gdy tylko zegar stanął, nastąpiła moja wizyta.", "Zaraz po śmierci odbyła się moja wizyta.", "Po śmierci pierwsza była moja wizyta."]
    },
    kaynak: ["Rejestr drzwi", "Księga stróża", "Świadek"]
  },
  rozetBilgi: "Odznaki: {a}/{b}",
  hedefGoster: "Kto to zrobił?",
  ogretA: "Wskazówka: dotknij podejrzanego i przeczytaj zeznanie. Pamiętaj o zasadzie: kto kłamie, a kto mówi prawdę?",
  ogretB: "Wskazówka: zaznaczaj pokoje w tabeli na karcie Notatki. Winny to ten, kto w chwili śmierci był w pokoju zbrodni.",
  ogretC: "Wskazówka: ułóż zdarzenia w kolejności na karcie Notatki. Jedyny gość między telefonem a śmiercią jest winny.",
  ipucuAcik: "Twoja dzisiejsza darmowa podpowiedź jest gotowa.", ipucuUcretliNot: "Darmowa podpowiedź na dziś wykorzystana. Każda kolejna kosztuje 1 gwiazdkę.",
  dilAd: "Polski", delilTek: "Dowód", cizelge: "Kolejność", odaHarf: "Pokój", hucre: "Komórka", kapaliBelge: "???", nehir: "Kto to?", zamanSn: "{n} s", ayarTamam: "Ustawienia są zapisane.",
  kilitliVaka: "Dzisiejsza sprawa rozwiązana", arsivNot: "Powtórki z archiwum nie wpływają na serię.", sezonDevam: "Historia toczy się dalej…", hikayeBitti: "Rozwiązano wszystkie sprawy łańcucha.", ilkAcilis: "Witaj w Łańcuchu Detektywa.",
  yerIn: "w miejscu «{r}»", dilSec: "Język", demoBtn: "▶ Obejrzyj demo", nasilBtn: "❓ Jak grać?", hikayeNot: "Historie spraw nie są jeszcze przetłumaczone na ten język; pokazujemy je po angielsku.",
  harita: "Mapa", sandik: "Skrzynia", album: "Album", susler: "Dodatki", bilgi: "Karty wiedzy", ogretmen: "Nauczyciel / rodzic", koleksiyon: "Kolekcja",
  yer: {
    liman: ["Molo", "Skład celny", "Szopa rybacka", "Latarnia", "Biuro portu"], otel: ["Hol", "Ogród zimowy", "Kuchnia", "Poddasze", "Piwnica"],
    tiyatro: ["Scena", "Za kulisami", "Loża", "Garderoba kostiumów", "Piwnica"], muze: ["Sala rzeźb", "Archiwum", "Ogród", "Pracownia konserwacji", "Skarbiec"],
    tren: ["Wagon restauracyjny", "Wagon sypialny", "Lokomotywa", "Wagon bagażowy", "Wagon pocztowy"], konak: ["Biblioteka", "Salon", "Cieplarnia", "Piwniczka z winami", "Gabinet"],
    hastane: ["Sala chorych", "Laboratorium", "Ogród", "Apteka", "Gabinet dyrektora"], kabare: ["Bar", "Scena", "Garderoba", "Taras", "Kasa"],
    rasat: ["Kopuła", "Biblioteka", "Laboratorium", "Ogród", "Piwnica"], gemi: ["Pokład", "Kajuta", "Maszynownia", "Mostek", "Ładownia"],
    carsi: ["Dziedziniec", "Herbaciarnia", "Antykwariat", "Dach", "Piwnica"], gazete: ["Redakcja", "Drukarnia", "Archiwum", "Dach", "Gabinet redaktora"]
  },
  nh: {
    baslik: "Jak grać?", onceki: "Wstecz", sonraki: "Dalej", tamam: "Rozumiem", izle: "▶ Obejrzyj demo", sayfa: "{a} / {b}",
    s: [
      { b: "Cel", m: "Każdego dnia otwiera się jedna sprawa. Ktoś nie żyje, a spośród podejrzanych winna jest <b>tylko jedna osoba</b>. Czytaj zeznania, badaj dowody i wskaż winnego.<br>Sprawy tworzą <b>łańcuch</b>: rozwiąż sprawę dnia, a jutro historia toczy się dalej i rośnie twoja seria. Opuść dzień, a seria się zerwie, ale rozwiązane sprawy zostają." },
      { b: "Trzy karty", m: "<b>Zeznania</b> — dotknij podejrzanego, by przeczytać, co mówi. Przyciskiem znacznika oznacz go jako <b>Kłamca?</b>, <b>Uczciwy?</b> lub <b>Wykluczony</b>.<br><b>Dowody</b> — przedmioty i zapisy, które zawsze są prawdziwe.<br><b>Notatki</b> — twoje miejsce pracy: lista, tabela pokoi albo oś czasu. Nic nie jest sprawdzane, dopóki kogoś nie oskarżysz." },
      { b: "Sprawy Kłamcy", m: "U góry każdej sprawy jest <b>zasada</b>, na przykład „Winny kłamie; niewinni zawsze mówią prawdę.” Słowa kłamcy są fałszywe, słowa uczciwego — prawdziwe.<br><b>Przykład.</b> Ayla: „Berk kłamie.” · Berk: „To nie ja.” · Cem: „Deniz mówi prawdę.” · Deniz: „To Ayla albo Cem.”<br><b>1.</b> Kłamie tylko jedna osoba: winny.<br><b>2.</b> Gdyby Berk kłamał, byłby winny, a wtedy Deniz mówiłby prawdę. Ale Deniz mówi „Ayla albo Cem”: sprzeczność! Zatem Berk mówi prawdę.<br><b>3.</b> Skoro Berk mówi prawdę, zdanie „Berk kłamie” jest fałszywe: kłamcą jest Ayla, czyli to ona jest winna. Zeznanie Deniza też pasuje. Sprawa rozwiązana." },
      { b: "Sprawy Alibi", m: "W sprawach <b>alibi</b> każdy podejrzany mówi, gdzie przebywa w trzech porach. Wszyscy poza winnym mówią prawdę; winny kłamie w kluczowej chwili. W każdym pokoju w każdym przedziale czasu była dokładnie jedna osoba i nikt nie wszedł do tego samego pokoju dwa razy.<br><b>Przykład.</b> Pokoje: A Salon, B Gabinet, C Ogród. Śmierć nastąpiła o 21:30 w B. Dowody: „21:00 · Ayla w Salonie”, „21:30 · Berk w Salonie”, „21:30 · Ayla w Ogrodzie”.<br><b>1.</b> O 21:30 Berk jest w Salonie, a Ayla w Ogrodzie: w B może być tylko Cem.<br><b>2.</b> Cem mówi „O 21:30 jestem w Ogrodzie”, ale była tam Ayla (w pokoju jedna osoba): Cem kłamie. Winny to Cem." },
      { b: "Sprawy Osi czasu", m: "W sprawach <b>osi czasu</b> ofiarę słychać żywą przez telefon, a potem ona umiera. JEDYNA osoba, która odwiedziła ją <b>między rozmową telefoniczną a śmiercią</b>, jest winna. Wizyty nie nakładają się.<br><b>Przykład.</b> Dowody: „Berk przyszedł przed telefonem”, „Zaraz po telefonie przyszedł Cem”, „Ayla przyszła po śmierci”.<br><b>1.</b> Kolejność: Berk · ☎ telefon · Cem · ☠ śmierć · Ayla.<br><b>2.</b> Między telefonem a śmiercią jest tylko Cem: winny to Cem. Na karcie Notatki możesz ułożyć zdarzenia w tej kolejności." },
      { b: "Podpowiedzi, gwiazdki, nagrody", m: "Każda sprawa daje do <b>3 gwiazdek</b>; każde błędne oskarżenie i każda płatna podpowiedź kosztuje 1 gwiazdkę (zawsze zostaje co najmniej 1). Raz dziennie masz darmową podpowiedź: wskazuje ważne zeznanie lub dowód albo oczyszcza niewinną osobę.<br>Każda rozwiązana sprawa fabularna odsłania nowy kawałek <b>mozaiki Powiernika</b>. Stąd biorą się też punkty, rangi, odznaki, mapa, skrzynia z gwiazdkami, album i dodatki." },
      { b: "Częste błędy", m: "• Wierzenie zeznaniu bez przeczytania zasady.<br>• Zapominanie, że przy niektórych zasadach winny może mówić prawdę („zręczny oszust”).<br>• Oskarżanie bez sprawdzenia wszystkich zeznań.<br>• W alibi: zapominanie, że w pokoju jest naraz jedna osoba.<br>• W osi czasu: zapominanie, że rozmowa telefoniczna i śmierć to też zdarzenia do ustawienia w kolejności.<br>Błędne oskarżenie nie kończy sprawy: podejrzany zostaje oczyszczony, a ty grasz dalej; kosztuje to tylko gwiazdkę." }
    ]
  },
  demo: {
    oner: { b: "Chcesz krótkie demo?", m: "Detektyw sam rozwiązuje sprawę i tłumaczy każdy krok. To około minuty.", izle: "▶ Obejrzyj demo", atla: "Nie teraz" },
    baslik: "Sprawa demo: Małe molo", atla: "Pomiń ▶▶", tekrar: "↻ Obejrzyj ponownie", bitir: "Zacznij grać", izliyor: "Trwa demo — nie musisz niczego dotykać",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Rybak", "Latarnik", "Majtek", "Tragarz"], kurban: "Kapitan Rey|kierownik mola", itiraf: "Ayla dowiedziała się, że kapitan zauważył jej przemycany ładunek, i zepchnęła go z mola.", kanca: "Sprawa demo: nic nie zapisuje się w twoim prawdziwym postępie.",
    d: [
      "Witaj! Rozwiążmy razem małą sprawę. Detektyw będzie dotykał ekranu sam; ty tylko patrz i ucz się.",
      "Najpierw zasada: winny kłamie, a wszyscy pozostali mówią prawdę. Czyli kłamie dokładnie jedna osoba.",
      "Ayla mówi: „Berk kłamie.” Zapamiętajmy to.",
      "Berk mówi: „To nie ja.”",
      "Deniz mówi: „To Ayla albo Cem.”",
      "Sprawdźmy pewien pomysł: załóżmy, że Berk jest kłamcą. Wtedy winny to Berk, a Deniz mówi prawdę. Ale Deniz mówi, że winna jest Ayla albo Cem, a nie Berk. Sprzeczność!",
      "Zatem Berk nie jest kłamcą. Oznaczamy go jako „Uczciwy”.",
      "Skoro Berk jest uczciwy, zdanie „Berk kłamie” jest fałszywe. Kto mówi coś fałszywego, jest kłamcą, a kłamca jest winny.",
      "Oznaczamy Aylę jako „Kłamca”.",
      "Sprawdźmy jeszcze z Denizem: „Ayla albo Cem” to prawda, bo winna jest Ayla. Wszystko do siebie pasuje.",
      "Wszystko pasuje, więc oskarżamy Aylę. Oskarżaj tylko wtedy, gdy masz pewność: błędne oskarżenie kosztuje gwiazdkę.",
      "Tak, aresztuj!",
      "Sprawa zamknięta! Tak działają sprawy Kłamcy. Sprawy Alibi i Osi czasu wyjaśnia ekran „Jak grać?”."
    ]
  },
  bal: {
    kural: "To zasada sprawy. Wszystko na niej się opiera.", sup: "Dotknij podejrzanego, by usłyszeć zeznanie.", sek: "Przełączaj karty, by zobaczyć dowody i notatki.",
    isaret: "Zaznacz, co myślisz: Kłamca?, Uczciwy? lub Wykluczony.", sucla: "Masz pewność? Dotknij OSKARŻ. Błędne oskarżenie kosztuje gwiazdkę.", ip: "Problem? Jedna podpowiedź dziennie jest gratis.", tamam: "Rozumiem", sonraki: "Dalej"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Port we Mgle", tema1: "Niebieska Pieczęć", tema2: "Powiernik",
    setA: "Mozaika Powiernika", setB: "Miejsca", setC: "Torba dowodów",
    mozParca: "Kawałek mozaiki {n}",
    mek: { liman: "Port", otel: "Hotel", tiyatro: "Teatr", muze: "Muzeum", tren: "Pociąg nocny", konak: "Dwór", hastane: "Szpital", kabare: "Kabaret", rasat: "Obserwatorium", gemi: "Statek", carsi: "Bazar", gazete: "Gazeta" },
    kan: { sigara: "Niedopałek", gozluk: "Stłuczone szkło okularów", sapka: "Włókno z kapelusza", atki: "Nitka od szalika", telefon: "Dzwoniący telefon", saat: "Zatrzymany zegar", anahtar: "Stary klucz", defter: "Zapieczętowana księga" },
    yuvaSapka: "Kapelusz", yuvaGozluk: "Okulary", yuvaAtki: "Szalik", yuvaEl: "Ręka",
    sus: { fotr: "Fedora", kasket: "Kaszkiet", gozluk: "Okrągłe okulary", atki: "Czerwony szalik", buyutec: "Lupa", defter: "Notatnik" },
    rozetBilgi: "Te odznaki zdobywasz, rozwiązując sprawy.",
    kart: {
      A: { b: "Logika kłamcy", m: "Jeśli zasada mówi „dokładnie jedna osoba kłamie”, sprawdzaj każde zeznanie pytaniem „a gdyby było prawdziwe?”. Jeśli prowadzi to do sprzeczności, zeznanie jest kłamstwem.", q: "Zgodnie z zasadą kłamie tylko winny. Ktoś mówi „to ja”, ale jego słowa przeczą innym prawdziwym zeznaniom. Co z tego wynika?", o: ["Zeznanie jest prawdziwe", "Zeznanie jest kłamstwem; kłamca jest winny", "Zasada jest błędna"] },
      B: { b: "Tabela alibi", m: "W każdym pokoju w każdym przedziale czasu jest dokładnie jedna osoba. Gdy znasz jedną komórkę, pozostałe opcje w jej wierszu i kolumnie odpadają.", q: "O 21:30 Berk jest w Salonie, a Ayla w Ogrodzie. Kto może być w Gabinecie?", o: ["Berk", "Ayla", "Pozostała osoba"] },
      C: { b: "Oś czasu", m: "Gdy ustawiasz zdarzenia w kolejności, „zaraz po” oznacza, że nikogo pomiędzy nie było.", q: "Zadzwonił telefon, zaraz potem przyszedł Cem, potem nastąpiła śmierć. Kto jest między telefonem a śmiercią?", o: ["Cem", "Ten, kto przyszedł przed Cemem", "Ten, kto przyszedł po śmierci"] },
      celiski: { b: "Sprzeczność", m: "Jeśli dwa zeznania nie mogą być prawdziwe naraz, co najmniej jedno jest kłamstwem. Znalezienie sprzeczności to najkrótsza droga do kłamcy.", q: "Czy „Berk mówi prawdę” i „Berk kłamie” mogą być prawdziwe jednocześnie?", o: ["Tak", "Nie", "Czasami"] },
      eleme: { b: "Metoda eliminacji", m: "Wykluczaj osoby na pewno niewinne; im mniej opcji, tym wyraźniejsza odpowiedź.", q: "Trzech z czterech podejrzanych jest na pewno wykluczonych. Co robisz?", o: ["Mieszam wszystkich od nowa", "Oskarżam pozostałą osobę", "Rezygnuję ze sprawy"] },
      defter: { b: "Robienie notatek", m: "Zapisywanie tego, co wiesz, odciąża głowę. Trudne sprawy to suma małych notatek.", q: "Do czego służy karta Notatki?", o: ["Do porządkowania moich notatek", "Do automatycznego znalezienia wyniku", "Do zdobywania punktów"] },
      delil: { b: "Dowody i zeznania", m: "Dowody są zawsze prawdziwe; zeznania zależą od zasady. Zacznij od dowodów, potem przejdź do zeznań.", q: "Co jest zawsze prawdziwe?", o: ["Każde zeznanie", "Dowody", "Słowa winnego"] },
      kontrol: { b: "Podwójna kontrola", m: "Gdy dojdziesz do wniosku, przeczytaj ponownie wszystkie zeznania pod jego kątem. Jeśli choć jedno nie pasuje, pomyśl jeszcze raz.", q: "Co zrobić po znalezieniu winnego?", o: ["Oskarżam od razu", "Sprawdzam, czy wszystkie zeznania pasują", "Biorę jeszcze jedną podpowiedź"] },
      sabir: { b: "Cierpliwość", m: "Błędne oskarżenie nie kończy gry, ale kosztuje gwiazdkę. Zamiast się spieszyć, sprawdź jeszcze raz.", q: "Co się stanie po błędnym oskarżeniu?", o: ["Sprawa się kończy", "Podejrzany jest oczyszczony, a 1 gwiazdka przepada", "Nic się nie dzieje"] }
    }
  }
};
