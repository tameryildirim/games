"use strict";
DILLER.it = {
  ad: "Tre Secondi", baslik: "TRE SECONDI", ana: "Home", dur: "Pausa",
  puan: "PUNTI", tur: "TURNO", seri: "SERIE", can: "VITE", sure: "Tempo",
  oyna: "Gioca", gunluk: "Partita del giorno", gunlukAlt: "Oggi le stesse regole per tutti", serbest: "Partita libera",
  nasil: "Come si gioca?", rozetler: "Distintivi", ayarlar: "Impostazioni", menu: "Menu", kapat: "Chiudi", devam: "Riprendi", yeniden: "Ricomincia", bitir: "Termina la partita",
  rekor: "Record", gunSeri: "{n} giorni di fila", gunSeriYok: "Serie: gioca la partita del giorno", hafta: "Questa settimana (su questo dispositivo)", haftaBos: "Ancora nessuna partita. Il tuo primo punteggio comparirà qui.",
  altyazi: "Hai tre secondi per turno. Le regole si accumulano: non dimenticare quelle vecchie!",
  klavye: "Tastiera: 1–6 caselle · Spazio: SALTA · P: pausa",
  yeniKural: "NUOVA REGOLA", anladim: "Capito", hazir: "Tocca quando sei pronto. Il tempo non scorre ancora.",
  atla: "SALTA", duraklatildi: "In pausa",
  bitti: "Partita finita", skor: "Punteggio", yeniRekor: "Nuovo record!", rekoraKaldi: "Mancano {n} punti al record", turSayisi: "Turni", isabet: "Precisione", enSeri: "Serie più lunga",
  gunRekor: "Migliore di oggi: {n}", yarin: "La partita del giorno cambia ogni giorno. Serie: {n} giorni.", tekrar: "Ancora", yeniRozet: "Nuovo distintivo", haftaSira: "Sei {n}º questa settimana",
  nedenYanlis: "Sbagliato", nedenSure: "Tempo scaduto", dogruSuydu: "Questa era giusta",
  ses: "Suono", muzik: "Musica", dil: "Lingua", acik: "Sì", kapali: "No", otomatik: "Auto", az: "Meno movimento", azAlt: "Disattiva scosse e lampi.", desen: "Motivi dei colori", desenAlt: "Aggiunge motivi ai colori per il daltonismo.", tema: "Tema", kilitli: "Si sblocca a {n} punti",
  temalar: { gece: "Notte", neon: "Neon", gunbatimi: "Tramonto" },
  renkler: ["Rosso", "Blu", "Verde", "Giallo", "Viola"], renkYe: ["il rosso", "il blu", "il verde", "il giallo", "il viola"],
  sekiller: ["Cerchio", "Quadrato", "Triangolo", "Rombo"], sekilYe: ["i cerchi", "i quadrati", "i triangoli", "i rombi"],
  kisa: { banRenk: "No {a}", banSekil: "No {a}", cift: "Solo pari", tek: "Solo dispari", enBuyuk: "Il più grande", enKucuk: "Il più piccolo", ayna: "Specchio", atla: "Se no SALTA" },
  uzun: {
    banRenk: "Non toccare {a}!", banSekil: "Non toccare {a}!", cift: "Tocca solo i numeri PARI.", tek: "Tocca solo i numeri DISPARI.",
    enBuyuk: "Tra le caselle rimaste, scegli il numero PIÙ GRANDE.", enKucuk: "Tra le caselle rimaste, scegli il numero PIÙ PICCOLO.",
    ayna: "SPECCHIO! I tuoi tocchi sono invertiti in orizzontale: tocca la casella sul lato opposto al bersaglio.", atla: "Se nessuna casella va bene, premi SALTA."
  },
  rozetAd: { ilk: "Primo passo", p100: "Un centinaio", p500: "Cinquecento", p1000: "Un migliaio", p2500: "Maestro", kombo10: "Serie 10", kombo25: "Serie 25", tur10: "Dieci turni", tur25: "Venticinque turni", tur40: "Quaranta turni", kural8: "Signore delle regole", gunluk1: "Giocatore del giorno", seri3: "3 giorni di fila", seri7: "7 giorni di fila", ayna: "Maestro dello specchio", atla: "Salto giusto", kusursuz: "Impeccabile" },
  rozetAlt: { ilk: "Finisci la tua prima partita.", p100: "Fai 100 punti in una partita.", p500: "Fai 500 punti in una partita.", p1000: "Fai 1000 punti in una partita.", p2500: "Fai 2500 punti in una partita.", kombo10: "10 risposte giuste di fila.", kombo25: "25 risposte giuste di fila.", tur10: "Resisti per 10 turni.", tur25: "Resisti per 25 turni.", tur40: "Resisti per 40 turni.", kural8: "Gioca con tutte e otto le regole attive (turno 36).", gunluk1: "Finisci una volta la partita del giorno.", seri3: "Gioca la partita del giorno 3 giorni di fila.", seri7: "Gioca la partita del giorno 7 giorni di fila.", ayna: "10 risposte giuste con lo Specchio attivo.", atla: "5 risposte giuste con SALTA.", kusursuz: "Gioca almeno 15 turni senza errori e finisci la partita." },
  izle: "Guarda una partita d'esempio", tekrarIzle: "Guarda di nuovo", demoAtla: "Salta", ileri: "Avanti", onceki: "Indietro", adim: "{a}/{b}", basla: "Inizia a giocare",
  ilkOneri: "Prima volta? Guarda una partita d'esempio in 30 secondi.", simdiDegil: "Non ora", demoEtiket: "PARTITA D'ESEMPIO", digerAyar: "Altre impostazioni", izliyorsun: "Partita d'esempio: non viene salvato nulla.",
  adimB: ["Obiettivo", "Tre secondi", "Una sola casella giusta", "Le regole si accumulano", "Otto regole", "Moltiplicatore", "Vite", "SALTA e SPECCHIO", "Consigli ed errori comuni"],
  adimM: [
    "Il tuo obiettivo: resistere il più possibile e fare il punteggio più alto.",
    "Hai tre secondi per turno. La barra in alto si accorcia; tocca prima che finisca.",
    "In ogni turno è giusta UNA sola casella. Leggi le regole, trovala e toccala.",
    "Ogni 5 turni arriva una nuova regola. Quelle vecchie restano valide: pensa a tutte insieme!",
    "Qui sotto vedi ciascuna delle otto regole. La cornice verde è la casella giusta, la croce è sbagliata.",
    "Ogni 5 risposte giuste di fila aumentano il moltiplicatore (fino a ×5). Un errore lo azzera.",
    "Hai 3 vite. Una casella sbagliata o il tempo scaduto ne toglie una. A zero la partita finisce.",
    "SALTA: premilo quando nessuna casella rispetta le regole. SPECCHIO: i tuoi tocchi sono invertiti in orizzontale.",
    "Consiglio: scarta prima le caselle vietate, poi scegli la più grande/piccola. Errori comuni: dimenticare una regola vecchia, dimenticare lo Specchio, toccare di fretta."
  ],
  ornek: { banRenk: "Rosso vietato: tocca quella blu.", banSekil: "Cerchio vietato: tocca il quadrato.", cift: "Solo pari: tocca il 4.", tek: "Solo dispari: tocca il 5.", enBuyuk: "Il più grande dei rimasti: 9.", enKucuk: "Il più piccolo dei rimasti: 3.", ayna: "La casella giusta è a sinistra; tocca quella a destra.", atla: "Nessuna va bene: SALTA!" },
  dm: [
    "Questa è una partita d'esempio. Guarda e basta: non viene salvato nulla.",
    "Hai 3 secondi per turno. La barra in alto si accorcia.",
    "Leggi la regola: «{k}»",
    "Solo una casella rispetta la regola. La tocchiamo!",
    "Giusto! Più tempo resta, più punti ottieni.",
    "È arrivata una nuova regola: «{k}» Quelle vecchie valgono ancora!",
    "Le risposte giuste di fila aumentano il moltiplicatore.",
    "Nessuna casella va bene. In questo caso si preme SALTA!",
    "Sei pronto! Ora tocca a te."
  ],
  bal: ["Leggi la regola e tocca l'unica casella giusta. Prima che la barra finisca!", "Un tocco sbagliato costa una vita. Niente fretta, rileggi la regola.", "Le risposte giuste di fila aumentano il moltiplicatore!", "È arrivata una nuova regola: non dimenticare le vecchie!"],
  cek: {
    parilti: "Scintilla", refleks: "Riflessi", maskot: "Pixi",
    bolge: ["Via di Partenza", "Piazza dei Colori", "Officina delle Forme", "Sala degli Specchi", "Tunnel della Velocità", "Torre dei Tre Secondi"],
    set: { renk: "Gemme colorate", sekil: "Collezione di forme" },
    oge: { r0: "Gemma rossa", r1: "Gemma blu", r2: "Gemma verde", r3: "Gemma gialla", r4: "Gemma viola", s0: "Cerchio", s1: "Quadrato", s2: "Triangolo", s3: "Rombo", s4: "Orologio" },
    yuva: { sapka: "Cappello", gozluk: "Occhiali", fular: "Sciarpa" },
    sus: { sapka1: "Cappello rosso", sapka2: "Cappello con corona", gozluk1: "Occhiali da sole", gozluk2: "Occhiali a stella", fular1: "Sciarpa blu", fular2: "Sciarpa dorata" },
    kart: [
      { b: "Tempo di reazione", m: "L'occhio vede qualcosa, il cervello decide, il dito si muove. Questo percorso dura circa un quarto di secondo.", h: "Frenare mentre si guida dipende da questo.", q: "Che cosa mostra il tempo di reazione?", s: ["Quanto in fretta rispondi a ciò che vedi", "Quanto sei forte", "Quanto sei alto"] },
      { b: "Memoria a breve termine", m: "Il cervello può tenere a mente alcune cose insieme. La maggior parte delle persone ne tiene circa da 4 a 7 per volta.", h: "Ricordi un numero di telefono finché non lo hai scritto.", q: "A cosa serve la memoria a breve termine?", s: ["A tenere a mente qualcosa per poco tempo", "A sognare mentre dormi", "A mangiare"] },
      { b: "Numeri pari e dispari", m: "I numeri divisibili per 2 sono pari: 2, 4, 6, 8. Gli altri sono dispari: 1, 3, 5, 7, 9.", h: "In una strada i numeri civici sono pari da un lato e dispari dall'altro.", q: "Quale è un numero pari?", s: ["7", "8", "9"] },
      { b: "Specchio e destra-sinistra", m: "Nello specchio la tua mano destra appare a sinistra. Il cervello rallenta un po' quando deve invertire ciò a cui è abituato.", h: "Quando ti pettini davanti allo specchio, fai attenzione alla mano.", q: "Nell'immagine allo specchio, da che lato appare la tua mano destra?", s: ["A sinistra", "A destra", "Da nessun lato"] },
      { b: "Sbagliare", m: "Sbagliare fa parte dell'imparare. Fare un respiro e guardare bene dà più risposte giuste che avere fretta.", h: "Quando impari ad andare in bici, cadi e riprovi.", q: "Che cosa aiuta dopo un errore?", s: ["Arrendersi subito", "Riprovare", "Lasciare il gioco"] },
      { b: "Riposa gli occhi", m: "Guardare a lungo uno schermo stanca gli occhi. Guardare lontano ogni tanto li riposa.", h: "Guardare gli alberi fuori dalla finestra fa bene.", q: "Che cosa fare quando gli occhi sono stanchi?", s: ["Guardare lo schermo più da vicino", "Guardare lontano per un po'", "Rendere lo schermo molto luminoso"] }
    ]
  }
};
