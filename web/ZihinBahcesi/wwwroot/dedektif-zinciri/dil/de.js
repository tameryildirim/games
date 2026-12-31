"use strict";
// Dedektif Zinciri · Deutsch (alle UI- und Fall-Schablonen-Texte)
DIL.de = {
  ad: "Detektiv-Kette", baslik: "DETEKTIV-KETTE", altyazi: "Jeden Tag ein Fall. Reiß die Kette nicht ab.", ana: "Start", dur: "Pause", kapat: "Schließen", geri: "Zurück", devam: "Weiter", menu: "Menü",
  gunVaka: "Fall des Tages", yanDosya: "Nebenakte", arsiv: "Archiv", golge: "Vertrauten-Akte", rozetler: "Abzeichen", nasil: "Spielanleitung", ayarlar: "Einstellungen",
  seri: "{n} Tage Serie", seriYok: "Noch keine Serie", enUzun: "Rekord: {n}", rutbe: "Rang", xp: "{n} Pkt.",
  vakaNo: "Fall {n}", yanNo: "Nebenakte {n}", kurban: "Opfer", dosyayiAc: "Akte öffnen", basla: "Ermittlung starten",
  bugunBitti: "Du hast den heutigen Fall gelöst.", yarin: "Morgen gibt es einen neuen Fall. Bis dahin: Nebenakten oder Archiv.", kilitYok: "Der heutige Fall ist bereit.",
  sezonBasla: "Neue Staffel", sezonBitti: "Staffel geschafft", zincirBitti: "Die Kette ist komplett!",
  sekmeIfade: "Aussagen", sekmeDelil: "Beweise", sekmeDefter: "Notizbuch", ifadeler: "Verdächtige", delil: "Beweise", defter: "Notizbuch",
  kural: "Regel", suclaBtn: "ANKLAGEN", ipucuBtn: "Tipp", ipucuHak: "{n} gratis", ipucuUcret: "−1 ★", elenmis: "Entlastet", yalanci: "Lügner?", durust: "Ehrlich?", isaretYok: "—",
  onay: "{ad} festnehmen?", evet: "Ja, festnehmen", vazgec: "Abbrechen", suclu: "Schuldig", yanlis: "{ad} war unschuldig!", yanlisAlt: "Falsche Anklage. {ad} ist jetzt entlastet.",
  dogru: "Fall gelöst!", tutuklandi: "Festgenommen: {ad}", itiraf: "Geständnis", yildiz: "Sterne", sure: "Zeit", ipucuSay: "Tipps", yanlisSay: "Fehler",
  yeniBelge: "Neues Dokument", mozaikParca: "Ein neues Teil des Vertrauten-Mosaiks wurde freigeschaltet.", xpKazandi: "+{n} Pkt.", rozetKazandi: "Neues Abzeichen", seriArtti: "Serie: {n} Tage",
  sonraki: "Nächster Fall", yeniden: "Neu starten", tekrar: "Nochmal spielen", arsivBos: "Noch keine gelösten Fälle.", bonusAcik: "Neue Nebenakte",
  ayarSes: "Ton", ayarMuzik: "Musik & Regen", ayarAz: "Weniger Bewegung", ayarDil: "Sprache", ayarSinirsiz: "Tageslimit aufheben", ayarSinirsizAlt: "Spiel die Geschichte in deinem Tempo; die Serie zählt trotzdem pro Tag.",
  acik: "An", kapali: "Aus", otomatik: "Auto", duraklatildi: "Pausiert", sayfa: "Seite {a}/{b}",
  mozaik: "Vertrauten-Mosaik", mozaikAlt: "{n}/60 Teile offen", belgeler: "Dokumente", bilgiler: "Was wir wissen", belgeYok: "Noch keine Dokumente.",
  suresiz: "Es gibt keine Zeitgrenze. Lass dir Zeit.",
  ipucuIfade: "Diese Aussage wirkt wichtig: {ad}", ipucuDelil: "Dieser Beweis wirkt wichtig: Karte {no}", ipucuMasum: "{ad} ist unschuldig.", ipucuYok: "Keine Tipps mehr übrig.",
  rutbeler: ["Lehrling", "Praktikant", "Detektiv", "Oberdetektiv", "Inspektor", "Chefinspektor", "Legende"],
  rutbeAcik: ["Lehrlingsschreibtisch", "Schreibtischlampe", "Pflanze", "Fallwand", "Katze", "Grammophon", "Pokal und Medaille"],
  rozet: {
    ilk: ["Erste Akte", "Löse deinen ersten Fall."], seri3: ["Drei Tage", "Löse 3 Tage in Folge Fälle."], seri7: ["Eine Woche", "Erreiche eine 7-Tage-Serie."], seri14: ["Zwei Wochen", "Erreiche eine 14-Tage-Serie."], seri30: ["Ein Monat", "Erreiche eine 30-Tage-Serie."],
    temiz: ["Makellos", "Löse einen Fall ohne falsche Anklage und ohne Tipps."], ipucusuz5: ["Auf eigene Faust", "Löse insgesamt 5 Fälle ohne Tipps."], hizli: ["Scharfes Auge", "Löse einen Fall in unter 90 Sekunden."],
    s1: ["Nebelhafen", "Beende Staffel 1."], s2: ["Blaues Siegel", "Beende Staffel 2."], s3: ["Der Vertraute", "Beende Staffel 3."],
    yan10: ["Aktenjäger", "Löse 10 Nebenakten."], arsiv5: ["Archivar", "Spiele 5 Fälle aus dem Archiv erneut."], yarim: ["Halbzeit", "Schalte 30 Mosaikteile frei."], uc: ["Drei Arten", "Löse mindestens einen Lügner-, Alibi- und Zeitleisten-Fall."]
  },
  tur: { A: "Lügner", B: "Alibi", C: "Zeitleiste" },
  turAlt: { A: "Wer lügt?", B: "Wer, in welchem Raum?", C: "Wer, vor wem?" },
  A: {
    kural: {
      R1: "Der Täter lügt; Unschuldige sagen immer die Wahrheit.",
      R2: "Genau {k} Personen lügen, und der Täter ist einer der Lügner.",
      R3: "Genau {k} Personen lügen. Der Täter ist kein Lügner: Ein geschickter Betrüger sagt die Wahrheit.",
      R4: "Der Täter lügt. Auch manche Unschuldige können lügen, aber mindestens eine Person sagt die Wahrheit."
    },
    st: {
      N0: ["Ich war in der Nacht nicht dort. Ich bin nicht der Täter.", "Ihr habt mich falsch eingeschätzt. Ich war es nicht.", "Ich schwöre, ich habe damit nichts zu tun."],
      A: ["Es war {a}. Ich habe {a} am Tatort gesehen.", "Ich glaube, {a} hat es getan.", "Wenn mich meine Augen nicht täuschen, war es {a}."],
      N: ["{a} ist nicht der Täter, das weiß ich.", "{a} kann das nicht getan haben.", "Ihr sucht den Falschen: {a} ist nicht der Täter."],
      L: ["{a} lügt. Das sieht man an den Augen.", "{a} sagt ganz sicher nicht die Wahrheit.", "{a} erfindet alles."],
      H: ["{a} ist ehrlich. Ihr könnt jedem Wort glauben.", "{a} sagt die Wahrheit, glaubt es.", "{a} lügt nie."],
      E: ["Es war entweder {a} oder {b}. Eine dritte Möglichkeit gibt es nicht.", "Entweder {a} oder {b} hat es getan.", "Sucht nur unter {a} und {b}."],
      S: ["{a} und {b} stehen auf derselben Seite: beide ehrlich oder beide Lügner.", "{a} und {b} sagen entweder beide die Wahrheit oder beide lügen.", "{a} und {b} teilen dieselbe Geschichte: beide wahrhaftig oder beide Lügner."],
      D: ["Von {a} und {b} lügt genau einer.", "{a} und {b} sind Gegensätze: einer sagt die Wahrheit, einer lügt.", "{a} und {b} können nicht beide lügen und nicht beide ehrlich sein."]
    },
    ob: {
      T: ["Eine frische Zigarettenkippe auf dem Boden: Der Täter raucht.", "Glassplitter einer Brille: Der Täter trägt eine Brille.", "Eine Hutfaser am Vorhang: Der Täter trägt einen Hut.", "Ein Schalfaden am Fenster: Der Täter trug einen Schal."],
      F: ["Kein Rauchgeruch im Raum: Der Täter raucht nicht.", "Ein Zeuge hat das Gesicht des Täters klar gesehen: keine Brille.", "Zeuge: Der Täter hatte keinen Hut auf.", "Zeuge: Der Täter hatte nichts um den Hals, keinen Schal."]
    }
  },
  B: {
    kural: "In jedem Zeitfenster war jeder Raum von genau einer Person besetzt, und niemand betrat denselben Raum zweimal. Der Tod geschah gegen {t} {r}: Täter ist, wer in diesem Moment dort war. Alle außer dem Täter sagen die Wahrheit; der Täter lügt.",
    koridor: "Flurreihenfolge", zaman: "Zeitfenster",
    claim: ["Gegen {t} war ich {r}.", "Um {t} herum war ich {r}.", "Ich habe Zeugen: Gegen {t} war ich {r}."],
    claimD: ["Gegen {t} war ich {r}.", "Um {t} herum war ich {r}.", "Gegen {t} saß ich {r}."],
    P: ["{t} · Kameraaufzeichnung: {a} wurde {r} gesehen.", "{t} · Türbuch: {a} war {r}.", "{t} · Zeuge: {a} war {r}."],
    X: ["{t} · Pförtner: {a} war nicht {r}.", "{t} · Kamera: {a} wurde nicht {r} gesehen.", "{t} · Zeuge: {a} war nicht {r}."],
    J: ["{t} · Geräusche durch die Wand: {a} und {b} waren in Nachbarräumen.", "{t} · Hausdiener: {a} und {b} waren in angrenzenden Räumen.", "{t} · Protokoll: {a} und {b} waren in Räumen nebeneinander."],
    tabloIpucu: "Tippe auf ein Feld, um einen Raum zu wählen. Täter ist, wer im Tatraum war, als der Tod eintrat."
  },
  C: {
    kural: "Das Opfer starb, als die Uhr stehen blieb; davor wurde es zuletzt am Telefon lebend gehört. Die EINZIGE Person, die zwischen dem Telefonat und dem Todeszeitpunkt zu Besuch kam, ist der Täter. Die Besuche überschnitten sich nie. Alle außer dem Täter sagen die Wahrheit; der Täter lügt.",
    etkP: "Telefonat", etkD: "Todeszeitpunkt", etkSira: "Zeitleiste", cizelgeBos: "Tippe Ereignisse an, um sie zu ordnen.", cizelgeTemizle: "Leeren", erken: "früh", gec: "spät",
    B: ["{a} kam zuerst, {b} später.", "Erst ging {a} hinein, dann {b}.", "{a} war schon da, bevor {b} kam."],
    Bp: ["{a} kam vor dem Telefonat.", "{a} war schon da, bevor das Telefon klingelte.", "Der Besuch von {a} war vor dem Telefonat."],
    pB: ["{a} kam nach dem Telefonat.", "Nachdem das Telefon geklingelt hatte, kam {a} herein.", "Der Besuch von {a} war nach dem Telefonat."],
    Bd: ["{a} kam vor dem Tod.", "{a} war schon da, bevor die Uhr stehen blieb.", "Der Besuch von {a} war vor dem Todeszeitpunkt."],
    dB: ["{a} kam nach dem Tod.", "Nachdem die Uhr stehen geblieben war, kam {a}: {a} fand die Leiche.", "Der Besuch von {a} war nach dem Todeszeitpunkt."],
    Z: ["{a} kam, direkt danach {b}: dazwischen niemand.", "{a} und {b} kamen direkt hintereinander: zuerst {a}.", "Direkt nach {a} ging {b} hinein."],
    Zp: ["{a} kam, direkt danach klingelte das Telefon.", "Kaum war {a} da, fand das Telefonat statt.", "Nach {a}, ohne jemanden dazwischen, klingelte das Telefon."],
    pZ: ["Direkt nach dem Telefonat kam {a}.", "Kaum war das Gespräch zu Ende, ging {a} hinein.", "Nach dem Telefonat kam zuerst {a}."],
    Zd: ["{a} kam, direkt danach blieb die Uhr stehen.", "Kaum war {a} da, trat der Tod ein.", "Nach {a}, ohne jemanden dazwischen, trat der Tod ein."],
    dZ: ["Kaum war die Uhr stehen geblieben, kam {a}.", "Direkt nach dem Tod ging {a} hinein.", "Nach dem Tod kam zuerst {a}."],
    me: {
      B_a: ["Ich kam zuerst, {b} später.", "Ich ging hinein; {b} kam später.", "Ich war schon da, bevor {b} kam."],
      B_b: ["{a} kam zuerst, ich später.", "Erst ging {a} hinein, dann ich.", "{a} war da; ich kam danach."],
      Z_a: ["Ich kam, direkt danach {b}: dazwischen niemand.", "Ich ging hinaus, {b} ging sofort hinein.", "{b} und ich kamen direkt hintereinander: zuerst ich."],
      Z_b: ["{a} kam, direkt danach ich: dazwischen niemand.", "{a} ging hinaus, ich ging sofort hinein.", "{a} und ich kamen direkt hintereinander: zuerst {a}."],
      Bp: ["Ich kam vor dem Telefonat.", "Ich war schon da, bevor das Telefon klingelte.", "Mein Besuch war vor dem Telefonat."],
      pB: ["Ich kam nach dem Telefonat.", "Nachdem das Telefon geklingelt hatte, ging ich hinein.", "Mein Besuch war nach dem Telefonat."],
      Bd: ["Ich kam vor dem Tod.", "Ich war schon da, bevor die Uhr stehen blieb.", "Mein Besuch war vor dem Todeszeitpunkt."],
      dB: ["Ich kam nach dem Tod.", "Ich kam, nachdem die Uhr stehen geblieben war.", "Mein Besuch war nach dem Todeszeitpunkt."],
      Zp: ["Ich kam, direkt danach klingelte das Telefon.", "Kaum war ich da, fand das Telefonat statt.", "Nach mir, ohne jemanden dazwischen, klingelte das Telefon."],
      pZ: ["Direkt nach dem Telefonat kam ich.", "Kaum war das Gespräch zu Ende, ging ich hinein.", "Nach dem Telefonat kam zuerst ich."],
      Zd: ["Ich kam, direkt danach blieb die Uhr stehen.", "Kaum war ich da, trat der Tod ein.", "Nach mir, ohne jemanden dazwischen, trat der Tod ein."],
      dZ: ["Kaum war die Uhr stehen geblieben, kam ich.", "Direkt nach dem Tod ging ich hinein.", "Nach dem Tod kam zuerst ich."]
    },
    kaynak: ["Türprotokoll", "Wächterbuch", "Zeuge"]
  },
  rozetBilgi: "Abzeichen: {a}/{b}",
  hedefGoster: "Wer war es?",
  ogretA: "Tipp: Tippe auf einen Verdächtigen und lies die Aussage. Denk an die Regel: Wer lügt, wer sagt die Wahrheit?",
  ogretB: "Tipp: Trage im Notizbuch die Räume in die Tabelle ein. Wer im Tatraum war, als der Tod eintrat, ist schuldig.",
  ogretC: "Tipp: Ordne im Notizbuch die Ereignisse. Der einzige Besucher zwischen Telefonat und Tod ist schuldig.",
  ipucuAcik: "Dein gratis Tipp für heute ist bereit.", ipucuUcretliNot: "Der gratis Tipp für heute ist verbraucht. Jeder weitere Tipp kostet 1 Stern.",
  dilAd: "Deutsch", delilTek: "Beweis", cizelge: "Reihenfolge", odaHarf: "Raum", hucre: "Feld", kapaliBelge: "???", nehir: "Wer ist das?", zamanSn: "{n} s", ayarTamam: "Einstellungen sind gespeichert.",
  kilitliVaka: "Heutiger Fall gelöst", arsivNot: "Archiv-Wiederholungen beeinflussen die Serie nicht.", sezonDevam: "Die Geschichte geht weiter…", hikayeBitti: "Du hast alle Fälle der Kette gelöst.", ilkAcilis: "Willkommen, Detektiv.",
  yerIn: "in „{r}“", dilSec: "Sprache", demoBtn: "▶ Demo ansehen", nasilBtn: "❓ Spielanleitung", hikayeNot: "Die Fallgeschichten sind noch nicht in dieser Sprache verfügbar; sie werden auf Englisch gezeigt.",
  harita: "Karte", sandik: "Truhe", album: "Album", susler: "Zubehör", bilgi: "Wissenskarten", ogretmen: "Lehrer / Eltern", koleksiyon: "Sammlung",
  yer: {
    liman: ["Pier", "Zollschuppen", "Fischerhütte", "Leuchtturm", "Hafenbüro"], otel: ["Lobby", "Wintergarten", "Küche", "Dachboden", "Keller"],
    tiyatro: ["Bühne", "Hinterbühne", "Balkonloge", "Kostümraum", "Untergeschoss"], muze: ["Skulpturensaal", "Archiv", "Garten", "Restaurierungslabor", "Tresorraum"],
    tren: ["Speisewagen", "Schlafwagen", "Lokomotive", "Gepäckwagen", "Postwagen"], konak: ["Bibliothek", "Salon", "Gewächshaus", "Weinkeller", "Arbeitszimmer"],
    hastane: ["Krankensaal", "Labor", "Garten", "Apotheke", "Direktionsbüro"], kabare: ["Bar", "Bühne", "Garderobe", "Terrasse", "Kassenraum"],
    rasat: ["Kuppel", "Bibliothek", "Labor", "Garten", "Keller"], gemi: ["Deck", "Kabine", "Maschinenraum", "Brücke", "Laderaum"],
    carsi: ["Hof", "Teestube", "Antiquitätenladen", "Dach", "Keller"], gazete: ["Redaktion", "Druckerei", "Archiv", "Dach", "Chefbüro"]
  },
  nh: {
    baslik: "Spielanleitung", onceki: "Zurück", sonraki: "Weiter", tamam: "Verstanden", izle: "▶ Demo ansehen", sayfa: "{a} / {b}",
    s: [
      { b: "Das Ziel", m: "Jeden Tag gibt es einen Fall. Jemand ist tot, und <b>nur ein</b> Verdächtiger ist schuldig. Lies, was die Verdächtigen sagen, prüfe die Beweise und nenne den Täter.<br>Die Fälle bilden eine <b>Kette</b>: Löst du den Fall des Tages, geht die Geschichte morgen weiter und deine Serie wächst. Verpasst du einen Tag, reißt die Serie ab, aber gelöste Fälle bleiben gelöst." },
      { b: "Drei Tabs", m: "<b>Aussagen</b> — tippe auf einen Verdächtigen, um zu lesen, was die Person sagt. Mit dem Markierknopf kennzeichnest du sie als <b>Lügner?</b>, <b>Ehrlich?</b> oder <b>Entlastet</b>.<br><b>Beweise</b> — Gegenstände und Aufzeichnungen, die immer stimmen.<br><b>Notizbuch</b> — dein eigener Arbeitsbereich: eine Liste, eine Raumtabelle oder eine Zeitleiste. Nichts wird geprüft, bevor du jemanden anklagst." },
      { b: "Lügner-Fälle", m: "Über jedem Fall steht eine <b>Regel</b>, zum Beispiel „Der Täter lügt; Unschuldige sagen immer die Wahrheit.“ Die Worte eines Lügners sind falsch, die eines Ehrlichen wahr.<br><b>Beispiel.</b> Ayla: „Berk lügt.“ · Berk: „Ich war es nicht.“ · Cem: „Deniz ist ehrlich.“ · Deniz: „Es war Ayla oder Cem.“<br><b>1.</b> Nur eine Person lügt: der Täter.<br><b>2.</b> Würde Berk lügen, wäre er der Täter, und Deniz wäre ehrlich. Aber Deniz sagt „Ayla oder Cem“: ein Widerspruch! Also ist Berk ehrlich.<br><b>3.</b> Ist Berk ehrlich, ist Aylas „Berk lügt“ falsch: Ayla ist die Lügnerin, also die Täterin. Die Aussage von Deniz passt auch. Fall gelöst." },
      { b: "Alibi-Fälle", m: "In <b>Alibi</b>-Fällen sagt jeder Verdächtige, wo er zu drei Zeitpunkten war. Alle außer dem Täter sagen die Wahrheit; der Täter lügt über den entscheidenden Moment. In jedem Zeitfenster war jeder Raum von genau einer Person besetzt, und niemand betrat denselben Raum zweimal.<br><b>Beispiel.</b> Räume: A Halle, B Arbeitszimmer, C Garten. Der Tod geschah um 21:30 in B. Beweise: „21:00 · Ayla war in der Halle“, „21:30 · Berk war in der Halle“, „21:30 · Ayla war im Garten“.<br><b>1.</b> Um 21:30 ist Berk in der Halle und Ayla im Garten: Die einzige Person, die in B sein kann, ist Cem.<br><b>2.</b> Cem sagt „Um 21:30 war ich im Garten“, aber dort war Ayla (eine Person pro Raum): Cem lügt. Der Täter ist Cem." },
      { b: "Zeitleisten-Fälle", m: "In <b>Zeitleisten</b>-Fällen wird das Opfer am Telefon lebend gehört und stirbt danach. Die EINZIGE Person, die <b>zwischen Telefonat und Tod</b> zu Besuch kam, ist der Täter. Besuche überschneiden sich nie.<br><b>Beispiel.</b> Beweise: „Berk kam vor dem Telefonat“, „Direkt nach dem Telefonat kam Cem“, „Ayla kam nach dem Tod“.<br><b>1.</b> Reihenfolge: Berk · ☎ Telefon · Cem · ☠ Tod · Ayla.<br><b>2.</b> Nur Cem liegt zwischen Telefonat und Tod: Der Täter ist Cem. Im Notizbuch kannst du die Ereignisse in dieser Reihenfolge anordnen." },
      { b: "Tipps, Sterne, Belohnungen", m: "Jeder Fall gibt bis zu <b>3 Sterne</b>; jede falsche Anklage und jeder bezahlte Tipp kostet 1 Stern (mindestens 1 bleibt immer). Du hast jeden Tag einen gratis Tipp: Er zeigt auf eine wichtige Aussage oder einen wichtigen Beweis oder entlastet einen Unschuldigen.<br>Jeder gelöste Story-Fall schaltet ein neues Teil des <b>Vertrauten-Mosaiks</b> frei. Punkte, Ränge, Abzeichen, Karte, Sternentruhe, Album und Zubehör kommen auch von dort." },
      { b: "Häufige Fehler", m: "• Einer Aussage glauben, ohne die Regel zu lesen.<br>• Vergessen, dass der Täter bei manchen Regeln die Wahrheit sagen kann („geschickter Betrüger“).<br>• Anklagen, bevor alle Aussagen getestet sind.<br>• Bei Alibi-Fällen: vergessen, dass ein Raum immer nur eine Person fasst.<br>• Bei Zeitleisten: vergessen, dass Telefonat und Tod Ereignisse sind, die man einordnen muss.<br>Eine falsche Anklage beendet den Fall nicht: Die Person wird entlastet und du machst weiter; es kostet nur einen Stern." }
    ]
  },
  demo: {
    oner: { b: "Lust auf eine Kurz-Demo?", m: "Der Detektiv löst einen Fall von allein und erklärt jeden Schritt. Das dauert etwa eine Minute.", izle: "▶ Demo ansehen", atla: "Jetzt nicht" },
    baslik: "Demofall: Der kleine Pier", atla: "Überspringen ▶▶", tekrar: "↻ Nochmal ansehen", bitir: "Spielen", izliyor: "Demo läuft — du musst nichts antippen",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Fischer", "Leuchtturmwärter", "Matrose", "Träger"], kurban: "Kapitän Rey|Pier-Aufseher", itiraf: "Ayla erfuhr, dass der Kapitän ihre Schmuggelware bemerkt hatte, und stieß ihn vom Pier.", kanca: "Demofall: Dein echter Fortschritt wird nicht verändert.",
    d: [
      "Willkommen! Lass uns gemeinsam einen kleinen Fall lösen. Der Detektiv tippt von selbst; du schaust nur zu und lernst.",
      "Zuerst die Regel: Der Täter lügt, alle anderen sagen die Wahrheit. Also lügt genau eine Person.",
      "Ayla sagt: „Berk lügt.“ Merken wir uns das.",
      "Berk sagt: „Ich war es nicht.“",
      "Deniz sagt: „Es war Ayla oder Cem.“",
      "Testen wir eine Idee: Angenommen, Berk ist der Lügner. Dann ist Berk der Täter und Deniz ehrlich. Aber Deniz sagt, der Täter sei Ayla oder Cem, nicht Berk. Widerspruch!",
      "Also ist Berk kein Lügner. Wir markieren Berk als „Ehrlich“.",
      "Ist Berk ehrlich, ist Aylas „Berk lügt“ falsch. Wer etwas Falsches sagt, ist ein Lügner, und der Lügner ist der Täter.",
      "Wir markieren Ayla als „Lügner“.",
      "Prüfen wir mit Deniz: „Ayla oder Cem“ stimmt, denn es ist Ayla. Alles passt zusammen.",
      "Alles passt, also klagen wir Ayla an. Klage nur an, wenn du sicher bist: Eine falsche Anklage kostet einen Stern.",
      "Ja, festnehmen!",
      "Fall gelöst! So funktionieren Lügner-Fälle. Alibi- und Zeitleisten-Fälle werden in der „Spielanleitung“ erklärt."
    ]
  },
  bal: {
    kural: "Das ist die Regel des Falls. Alles hängt von ihr ab.", sup: "Tippe auf einen Verdächtigen, um die Aussage zu hören.", sek: "Wechsle die Tabs für Beweise und Notizen.",
    isaret: "Markiere, was du denkst: Lügner?, Ehrlich? oder Entlastet.", sucla: "Sicher? Tippe auf ANKLAGEN. Eine falsche Anklage kostet einen Stern.", ip: "Hängst du fest? Ein Tipp pro Tag ist gratis.", tamam: "Verstanden", sonraki: "Weiter"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Nebelhafen", tema1: "Das Blaue Siegel", tema2: "Der Vertraute",
    setA: "Vertrauten-Mosaik", setB: "Schauplätze", setC: "Beweistasche",
    mozParca: "Mosaikteil {n}",
    mek: { liman: "Hafen", otel: "Hotel", tiyatro: "Theater", muze: "Museum", tren: "Nachtzug", konak: "Herrenhaus", hastane: "Krankenhaus", kabare: "Kabarett", rasat: "Sternwarte", gemi: "Schiff", carsi: "Basar", gazete: "Zeitung" },
    kan: { sigara: "Zigarettenkippe", gozluk: "Zerbrochenes Brillenglas", sapka: "Hutfaser", atki: "Schalfaden", telefon: "Klingelndes Telefon", saat: "Stehengebliebene Uhr", anahtar: "Alter Schlüssel", defter: "Versiegeltes Hauptbuch" },
    yuvaSapka: "Hut", yuvaGozluk: "Brille", yuvaAtki: "Schal", yuvaEl: "Hand",
    sus: { fotr: "Filzhut", kasket: "Schiebermütze", gozluk: "Runde Brille", atki: "Roter Schal", buyutec: "Lupe", defter: "Notizbuch" },
    rozetBilgi: "Diese Abzeichen verdienst du durch gelöste Fälle.",
    kart: {
      A: { b: "Lügner-Logik", m: "Sagt eine Regel „genau eine Person lügt“, teste jede Aussage mit „Was, wenn sie wahr wäre?“. Führt das zu einem Widerspruch, ist die Aussage gelogen.", q: "Laut Regel lügt nur der Täter. Jemand sagt „Ich war es“, aber die Aussage widerspricht den anderen wahren Aussagen. Was folgt daraus?", o: ["Die Aussage ist wahr", "Die Aussage ist gelogen; der Lügner ist der Täter", "Die Regel ist falsch"] },
      B: { b: "Alibi-Tabelle", m: "Jeder Raum ist in jedem Zeitfenster von genau einer Person besetzt. Ist ein Feld bekannt, scheiden die anderen Möglichkeiten in seiner Zeile und Spalte aus.", q: "Um 21:30 ist Berk in der Halle und Ayla im Garten. Wer kann im Arbeitszimmer sein?", o: ["Berk", "Ayla", "Die übrige Person"] },
      C: { b: "Zeitleiste", m: "Beim Ordnen der Ereignisse heißt „direkt danach“, dass niemand dazwischen kam.", q: "Das Telefon klingelte, direkt danach kam Cem, dann trat der Tod ein. Wer liegt zwischen Telefonat und Tod?", o: ["Cem", "Wer vor Cem kam", "Wer nach dem Tod kam"] },
      celiski: { b: "Widerspruch", m: "Können zwei Aussagen nicht gleichzeitig wahr sein, ist mindestens eine gelogen. Einen Widerspruch zu entdecken ist der kürzeste Weg zum Lügner.", q: "Können „Berk ist ehrlich“ und „Berk lügt“ gleichzeitig wahr sein?", o: ["Ja", "Nein", "Manchmal"] },
      eleme: { b: "Ausschlussverfahren", m: "Schließe die sicher Unschuldigen aus; je kleiner die Auswahl, desto klarer die Antwort.", q: "Du hast drei der vier Verdächtigen sicher entlastet. Was tust du?", o: ["Alle wieder durchmischen", "Die übrige Person anklagen", "Den Fall aufgeben"] },
      defter: { b: "Notizen machen", m: "Wer aufschreibt, was er weiß, hat den Kopf frei. Schwere Fälle sind nur die Summe kleiner Notizen.", q: "Wofür ist das Notizbuch da?", o: ["Um meine eigenen Notizen zu ordnen", "Um das Ergebnis automatisch zu finden", "Um Punkte zu verdienen"] },
      delil: { b: "Beweis und Aussage", m: "Beweise stimmen immer; Aussagen hängen von der Regel ab. Fang mit den Beweisen an, dann geh zu den Aussagen.", q: "Was stimmt immer?", o: ["Jede Aussage", "Die Beweise", "Die Worte des Täters"] },
      kontrol: { b: "Doppelt prüfen", m: "Bist du zu einem Ergebnis gekommen, lies alle Aussagen noch einmal danach. Passt auch nur eine nicht, denk neu nach.", q: "Was solltest du tun, nachdem du deinen Täter gefunden hast?", o: ["Sofort anklagen", "Prüfen, ob alle Aussagen passen", "Noch einen Tipp nehmen"] },
      sabir: { b: "Geduld", m: "Eine falsche Anklage beendet das Spiel nicht, kostet aber einen Stern. Statt zu hetzen, prüfe noch einmal.", q: "Was passiert nach einer falschen Anklage?", o: ["Der Fall endet", "Die Person wird entlastet, 1 Stern geht verloren", "Nichts"] }
    }
  }
};
