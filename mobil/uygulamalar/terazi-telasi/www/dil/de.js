"use strict";
// Terazi Telaşı · Deutsch
DILLER.de = {
  ad: "Waagen-Wirbel", baslik: "WAAGEN-WIRBEL", ana: "Startseite", dur: "Pause", kapat: "Schließen", tamam: "OK",
  hud: { puan: "PUNKTE", yuk: "LAST", tam: "PERFEKT", carpan: "KETTE", sinir: "GRENZE {n}", siradaki: "ALS NÄCHSTES", fark: "DIFFERENZ", gozAt: "Spicken" },
  yan: { sol: "linke", sag: "rechte", solB: "LINKS", sagB: "RECHTS", hizli: "Schnell ablegen" },
  bolumAd: "Level {n}", yukNo: "{a}/{b}",
  menu: {
    oyna: "Spielen", devam: "Level {n}", gunluk: "Tagesrätsel", gunlukAlt: "Heute dieselben Lasten für alle", gunlukBitti: "Heute gelöst ✓ · {a}/{b}", gunlukBittiKisa: "Heute gelöst ✓",
    sonsuz: "Endlos-Waage", sonsuzAlt: "Weiter, bis sie kippt", nasil: "Wie wird gespielt?", demo: "Beispielpartie ansehen", ayarlar: "Einstellungen",
    rekor: "Rekord: {n}", damgalar: "⭐ {a} · 🏁 {b} · 👑 {k}", ilerleme: "{a}/{b} Level"
  },
  oyun: {
    hazir: "Bereit!", basla: "Los!", hedef: "Ziel: {n}-mal Gleichgewicht", tam: "Gleichgewicht!", tamX: "Gleichgewicht ×{n}", kilPayi: "Haarscharf!", donus: "Große Wende!", gec: "Zu spät",
    tehlike: "Achtung! Du bist an der Grenze", zincirBitti: "Kette gerissen", dalga: "Welle {n}", sonBolge: "Letzte {n} Lasten!", sonYuk: "Letzte Last!", gunEtiket: "Tagesrätsel", sonsuzEtiket: "Endlos-Waage",
    onKarar: "Nächste Last: {yan}", gizliFark: "Differenz verborgen", daraldi: "Grenze enger: {n}", genisledi: "Grenze weiter: {n}", cevir: "Halte das Handy hochkant"
  },
  kurgu: { ayni: "Rhythmusrunde: immer dieselbe Zahl", merdiven: "Treppe: 1 + 2 = 3", yagmur: "Ballonregen" },
  gorev: { baslik: "Auftrag", hizli5: "Mindestens 5-mal schnell ablegen", zincir3: "Baue eine ×3-Kette", sinirsiz: "Beende, ohne die Grenze zu berühren", sonTam: "Beende im Gleichgewicht", tamam: "Auftrag erfüllt! +1 ⭐", olmadi: "Auftrag diesmal verpasst" },
  ipucu: { iri: "Erst muss eine Schale mindestens {k} schwerer sein", tekerlek: "→ {n}" },
  ar: {
    sahne: "Waage", durumSol: "Differenz {n}, links schwerer", durumSag: "Differenz {n}, rechts schwerer", durumDenge: "Im Gleichgewicht", dusen: "Fallende Last: {deger}, unterwegs in die {yan} Schale",
    agirlik: "Gewicht {n}", iri: "Riesengewicht {n}", balon: "Ballon minus {n}", ikiz: "Zwilling {a} und {b}", solTus: "In die linke Schale schicken", sagTus: "In die rechte Schale schicken", fitil: "Kettenzeit"
  },
  sonuc: {
    bolumTamam: "Level geschafft!", devrildi: "Die Waage ist gekippt!", birFark: "Um nur eins gekippt!", sonKalan: "Es fehlten nur noch {n} Lasten!", hedefKaldi: "{n} bis zum Ziel gefehlt!", gunTamam: "Tagesrätsel gelöst!",
    sonsuzBitti: "Die Waage ist gekippt", mukemmel: "Perfekter Abschluss!", kusursuz: "Makellos! Du hast das Bestmögliche erreicht", puan: "Punkte", tam: "Gleichgewichte", tamEniyi: "{a} / bestmöglich {b}",
    eniyiNot: "Bestmöglich: was machbar ist, wenn man die ganze Folge kennt.", zincirEn: "Längste Kette", kilPayi: "Haarscharf", yuk: "Abgelegte Lasten", dalga: "Welle", yildiz: "Sterne", yeniRekor: "Neuer Rekord!", bolumRekor: "Neuer Level-Rekord!",
    yildizaKalan: "Noch {k} Gleichgewichte bis {n} Sterne", otopsiDiger: "Wäre {deger} in die {yan} Schale gegangen, läge die Differenz bei {n}", otopsiAsil: "Der eigentliche Fehler war Last {k}: {deger} hätte in die {yan} Schale gehört",
    otopsiGec: "Zu spät: {deger} war schon über der Linie.", otopsiKacan: "Bei Last {k} hätte {deger} in der {yan} Schale ein weiteres Gleichgewicht gebracht", farkIzi: "Differenzspur: {iz}", enIyi: "Bestwert: {a} (−{b})", enIyiDalga: "Beste Welle: {n}", oncekiEn: "Bisheriger Bestwert: {n}",
    ilkYildiz: "Sterne zeigen, wie nah du dem bestmöglichen Ergebnis gekommen bist.", ilkGunluk: "Jeden Tag gibt es ein Tagesrätsel mit denselben Lasten für alle.",
    tekrar: "Nochmal versuchen", ucIcin: "Nochmal für 3 Sterne", sonraki: "Nächstes Level", yenidenOyna: "Nochmal spielen", menu: "Menü", harita: "Karte", paylas: "Teilen", gonder: "An Freunde senden",
    gunZaten: "Dein erster Versuch ist gespeichert; dein bester auch", gunDeneme: "Versuche: {n}"
  },
  paylas: { ilk: "Erster Versuch {a}/{b}", eniyi: "bester {a}/{b}" },
  yeni: {
    iri: "Neu: Riesengewicht! Es passt nicht auf eine leere Waage. Mach erst die andere Schale schwerer, dann schick den Riesen auf die leichte Seite.",
    balon: "Neu: Ballon! Er macht die Schale leichter, an der er hängt. Ein −3-Ballon nimmt dieser Schale 3 weg.",
    tek: "Neu: Nebel! Ab jetzt siehst du nur noch die nächste Last.",
    gizli: "Neu: Die Differenzzahl ist verborgen! Merk dir die Differenz; die Neigung des Balkens hilft dir. Mit 👁 darfst du einmal pro Runde spicken.",
    ikiz: "Neu: Zwillingsgewicht! Das größere geht auf die getippte Seite, das kleinere auf die andere. Es wirkt wie die Differenz der beiden.",
    anladim: "Verstanden"
  },
  ogr: {
    baslik: "Wie wird gespielt?", adim: "Schritt {a}/{b}", ileri: "Weiter", geri: "Zurück", bitir: "Starten", atla: "Überspringen", izle: "Beispiel ansehen",
    s: [
      { b: "Halte die Waage im Gleichgewicht", m: "Von oben fallen Lasten mit Zahlen. Schick jede in die linke oder rechte Schale, damit die Waage nicht kippt." },
      { b: "Tippen und Seite wählen", m: "Tippst du auf die linke Bildschirmhälfte, geht die Last nach links, bei der rechten Hälfte nach rechts. Ohne Tippen fällt sie auf ihre Startseite." },
      { b: "Die Sperrlinie", m: "Hat die Last die dünne Linie passiert, ist ihre Seite gesperrt. Entscheide dich vor der Linie. Tippst du dieselbe Seite noch einmal, fällt die Last sofort." },
      { b: "Differenz, Grenze und Ziel", m: "Die Zahl in der Mitte ist die Differenz der beiden Schalen. Übersteigt sie die Grenze, kippt die Waage. Für die Runde brauchst du so viele Gleichgewichte wie das Ziel verlangt." },
      { b: "Gleichgewicht", m: "Ist die Differenz null, leeren sich die Schalen und es regnet Punkte. Es geht nicht nur ums Überleben, sondern darum, oft auf null zu kommen." },
      { b: "Kette und Sterne", m: "Gleichgewichte kurz hintereinander lassen den Multiplikator wachsen; schnell abgelegte Lasten belasten die Kette nicht. Je näher am Bestmöglichen, desto mehr Sterne." },
      { b: "Vorausschauen", m: "Die nächsten Lasten stehen oben. Plane im Voraus. Jeden Tag wartet ein Tagesrätsel mit denselben Lasten für alle." }
    ]
  },
  demo: {
    baslik: "Beispielpartie", atla: "Überspringen", tekrar: "Nochmal ansehen", oyna: "Jetzt spielst du",
    d1: "Eine 3 fällt. Wir schicken sie nach links: Differenz 3, links schwerer.", d2: "Als Nächstes kommt eine 2. Nach rechts: Die Differenz sinkt auf 1.", d3: "Die 1 geht nach rechts: Differenz null. Gleichgewicht! Die Schalen sind leer.",
    d4: "4 nach links, dann 4 nach rechts: noch ein Gleichgewicht. Multiplikator ×2!", d5: "5 nach links und die 1 auch: Differenz 6. Wir sind an der Grenze, die Waage knarrt!",
    d6: "Als Nächstes kommt eine 6. Nach rechts geschickt, löscht sie die Differenz: große Wende!", d7: "Ein zweites Tippen auf dieselbe Seite lässt die Last sofort fallen.", d8: "Die letzte Last bringt die Differenz auf null: perfekter Abschluss. Jetzt bist du dran!"
  },
  balon: {
    b1: "Tippe links oder rechts: Die Last geht in diese Schale.", b5: "Schick dieselbe Zahl in die andere Schale.", b2: "Differenz null! Die Schalen sind leer, die Punkte gehören dir.",
    b3: "Du bist nah an der Grenze. Schick die nächste Last in die leichtere Schale.", b4: "Eine Last hinter der Linie wechselt die Seite nicht mehr. Tippe früher.",
    b6: "Gleichgewichte in Folge: Der Multiplikator wächst!", b7: "Die nächsten Lasten stehen oben. Plane voraus.", hz: "Schon entschieden? Mit ▼ schnell fallen lassen: Bonuspunkte.", ok: "Während eine Last fällt, kannst du die Seite der nächsten schon wählen."
  },
  ay: {
    baslik: "Einstellungen", ses: "Ton", tit: "Vibration", hiz: "Fallgeschwindigkeit", hizTam: "Normal", hiz75: "Langsam", hiz60: "Sehr langsam", hizNot: "Bei langsamem Tempo bleiben die Sterne gleich.",
    tus: "Bildschirmtasten", dil: "Sprache", erisim: "Barrierefreiheit", acik: "An", kapali: "Aus", tuslar: "Tastatur: ← → Seite, ↓ oder Leertaste schnell ablegen, G spicken, P Pause, R Neustart"
  },
  duraklat: { baslik: "Pausiert", devam: "Weiter", yeniden: "Von vorn beginnen", menu: "Zurück zum Menü", sayim: "{n}" },
  rozetAd: { tam50: "Ausgleicher", tam500: "Meister des Gleichgewichts", zincir3: "Dreierkette", zincir5: "Fünferkette", kilpayi: "Haarscharf", sontam: "Sauberer Abschluss", kusursuz: "Makellos", iri: "Felsenträger", balon: "Ballonjäger", gizli: "Gutes Gedächtnis", sonsuz: "Endlos-Waage", usta: "Waagenmeister" },
  rozetAlt: {
    tam50: "Erreiche 50 Gleichgewichte.", tam500: "Erreiche 500 Gleichgewichte.", zincir3: "Baue eine 3er-Kette.", zincir5: "Baue eine 5er-Kette.", kilpayi: "Überlebe 10-mal direkt an der Grenze.", sontam: "Beende 10 Runden im Gleichgewicht.",
    kusursuz: "Erreiche in 5 Runden das Bestmögliche.", iri: "Beende 10 Runden mit Riesengewichten.", balon: "Beende 10 Runden mit Ballons.", gizli: "Beende 10 Runden mit verborgener Differenz.", sonsuz: "Erreiche Welle 8 auf der Endlos-Waage.", usta: "Beende alle 100 Level."
  },
  cek: {
    maskot: "Schale", yildiz: "Stern", hesap: "Kopfrechnen", hafiza: "Merkfähigkeit", hiz: "Tempo",
    bolge: ["Marktstand", "Ballonjahrmarkt", "Nebliger Kai", "Goldschmiede", "Turm der Zwillinge"],
    set: { yuk: "Lasten", olcu: "Messgeräte" },
    oge: { y0: "Apfel", y1: "Ziegel", y2: "Felsen", y3: "Schraube", y4: "Rucksack", y5: "Hantel", o0: "Waage", o1: "Lineal", o2: "Stoppuhr", o3: "Thermometer", o4: "Kompass", o5: "Messlöffel" },
    yuva: { sapka: "Hut", gozluk: "Brille", fular: "Schal" },
    sus: { sapka1: "Zylinder", sapka2: "Krone", gozluk1: "Sonnenbrille", gozluk2: "Gelehrtenbrille", fular1: "Wollschal", fular2: "Medaille" },
    kart: [
      { b: "Was ist Gleichgewicht?", m: "Eine Waage ist im Gleichgewicht, wenn beide Schalen gleich viel tragen. So ist es auch bei Gleichungen: Beide Seiten des Gleichheitszeichens haben denselben Wert.", h: "Wippe, Küchenwaage, Gleichungen.", q: "Links liegen 5, rechts 2. Wie viel kommt rechts dazu, damit es ausgeglichen ist?", s: ["2", "3", "5"] },
      { b: "Die Differenz bilden", m: "Die Differenz bleibt übrig, wenn man die kleinere Zahl von der größeren abzieht. Kennst du sie, weißt du, welche Last ausgleicht.", h: "Wechselgeld berechnen, Punktabstand, Temperaturunterschied.", q: "Links liegen 7, rechts 4. Wie groß ist die Differenz?", s: ["3", "4", "11"] },
      { b: "Erst vorbereiten", m: "Ein Riesengewicht kippt eine leere Waage. Machst du vorher die andere Schale schwerer, richtet die Riesenlast die Waage auf. Das heißt planen.", h: "Einen Schachzug vorbereiten, eine schwere Tasche auf beide Schultern verteilen.", q: "Grenze 6, Riesenlast 8. Wie schwer muss die andere Schale mindestens sein?", s: ["0", "1", "2"] },
      { b: "Negative Zahlen", m: "Ein Ballon ist das Gegenteil einer Last: Er zieht von seiner Schale ab. Minus 3 dazuzählen ist dasselbe wie 3 abziehen.", h: "Temperaturen unter null, Schulden, Kellergeschosse.", q: "Differenz 4 nach links. An die linke Schale kommt ein −3-Ballon. Wie groß ist die Differenz jetzt?", s: ["7", "1", "3"] },
      { b: "Vorausschauen", m: "Wer sieht, was kommt, entscheidet leichter. Siehst du wenig, ist es am sichersten, die Waage in der Mitte zu halten.", h: "Im Verkehr auf die Ampel weiter vorn achten, Wettervorhersage.", q: "Du siehst die nächste Last nicht. Was ist am sichersten?", s: ["Die Differenz klein halten", "Die Differenz vergrößern", "Gar nicht tippen"] },
      { b: "Im Kopf behalten", m: "Ist die Zahl verborgen, rechne die Differenz bei jeder Last selbst weiter: dazuzählen oder abziehen und das Ergebnis merken.", h: "Beim Einkaufen die Summe im Kopf behalten, einen Spielstand mitzählen.", q: "Die Differenz war 2, auf die schwere Seite kamen 3 dazu. Wie groß ist sie jetzt?", s: ["1", "3", "5"] },
      { b: "Differenz zweier Zahlen", m: "Beim Zwillingsgewicht bekommen beide Schalen gleichzeitig eine Last. Es zählt nur ihre Differenz: 9 und 6 wirken wie eine einzelne 3.", h: "Tordifferenz zweier Teams, Einnahmen und Ausgaben.", q: "Zwilling 8 und 5. Geht das größere nach links, um wie viel wächst die Differenz nach links?", s: ["13", "3", "5"] }
    ]
  }
};
