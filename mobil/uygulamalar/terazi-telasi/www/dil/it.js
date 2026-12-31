"use strict";
// Terazi Telaşı · Italiano
DILLER.it = {
  ad: "Bilancia Frenetica", baslik: "BILANCIA FRENETICA", ana: "Pagina iniziale", dur: "Pausa", kapat: "Chiudi", tamam: "Va bene",
  hud: { puan: "PUNTI", yuk: "CARICO", tam: "PERFETTI", carpan: "CATENA", sinir: "LIMITE {n}", siradaki: "IN ARRIVO", fark: "DIFFERENZA", gozAt: "Sbircia" },
  yan: { sol: "sinistra", sag: "destra", solB: "SINISTRA", sagB: "DESTRA", hizli: "Caduta rapida" },
  bolumAd: "Livello {n}", yukNo: "{a}/{b}",
  menu: {
    oyna: "Gioca", devam: "Livello {n}", gunluk: "Rompicapo del giorno", gunlukAlt: "Oggi gli stessi carichi per tutti", gunlukBitti: "Risolto oggi ✓ · {a}/{b}", gunlukBittiKisa: "Risolto oggi ✓",
    sonsuz: "Bilancia infinita", sonsuzAlt: "Continua finché non si ribalta", nasil: "Come si gioca?", demo: "Guarda una partita di esempio", ayarlar: "Impostazioni",
    rekor: "Primato: {n}", damgalar: "⭐ {a} · 🏁 {b} · 👑 {k}", ilerleme: "{a}/{b} livelli"
  },
  oyun: {
    hazir: "Pronti!", basla: "Via!", hedef: "Obiettivo: {n} equilibri perfetti", tam: "Equilibrio perfetto!", tamX: "Equilibrio perfetto ×{n}", kilPayi: "Per un pelo!", donus: "Grande rimonta!", gec: "Troppo tardi",
    tehlike: "Attenzione! Sei al limite", zincirBitti: "Catena spezzata", dalga: "Ondata {n}", sonBolge: "Ultimi {n} carichi!", sonYuk: "Ultimo carico!", gunEtiket: "Rompicapo del giorno", sonsuzEtiket: "Bilancia infinita",
    onKarar: "Prossimo carico: {yan}", gizliFark: "Differenza nascosta", daraldi: "Limite ristretto: {n}", genisledi: "Limite allargato: {n}", cevir: "Tieni il telefono in verticale"
  },
  kurgu: { ayni: "Turno a ritmo: sempre lo stesso numero", merdiven: "Scala: 1 + 2 = 3", yagmur: "Pioggia di palloncini" },
  gorev: { baslik: "Missione", hizli5: "Fai almeno 5 cadute rapide", zincir3: "Crea una catena ×3", sinirsiz: "Finisci senza mai toccare il limite", sonTam: "Finisci in equilibrio perfetto", tamam: "Missione compiuta! +1 ⭐", olmadi: "Missione mancata stavolta" },
  ipucu: { iri: "Prima un piatto deve pesare almeno {k} in più", tekerlek: "→ {n}" },
  ar: {
    sahne: "Bilancia", durumSol: "Differenza {n}, pesa di più la sinistra", durumSag: "Differenza {n}, pesa di più la destra", durumDenge: "In equilibrio", dusen: "Carico in caduta: {deger}, verso il piatto di {yan}",
    agirlik: "peso {n}", iri: "peso gigante {n}", balon: "palloncino meno {n}", ikiz: "gemelli {a} e {b}", solTus: "Manda sul piatto sinistro", sagTus: "Manda sul piatto destro", fitil: "Tempo della catena"
  },
  sonuc: {
    bolumTamam: "Livello completato!", devrildi: "La bilancia si è ribaltata!", birFark: "Ribaltata per un solo punto!", sonKalan: "Mancavano solo {n} carichi!", hedefKaldi: "Ne mancavano {n} all'obiettivo!", gunTamam: "Rompicapo del giorno risolto!",
    sonsuzBitti: "La bilancia si è ribaltata", mukemmel: "Finale perfetto!", kusursuz: "Impeccabile! Hai raggiunto il massimo possibile", puan: "Punti", tam: "Equilibri perfetti", tamEniyi: "{a} / massimo {b}",
    eniyiNot: "Massimo: ciò che è possibile conoscendo tutta la sequenza.", zincirEn: "Catena più lunga", kilPayi: "Per un pelo", yuk: "Carichi posati", dalga: "Ondata", yildiz: "Stelle", yeniRekor: "Nuovo primato!", bolumRekor: "Nuovo primato del livello!",
    yildizaKalan: "Ancora {k} equilibri perfetti per {n} stelle", otopsiDiger: "Se {deger} fosse andato sul piatto di {yan}, la differenza sarebbe {n}", otopsiAsil: "Il vero errore è stato il carico {k}: {deger} doveva andare sul piatto di {yan}",
    otopsiGec: "Troppo tardi: {deger} aveva già superato la linea.", otopsiKacan: "Al carico {k}, mandare {deger} sul piatto di {yan} dava un equilibrio perfetto in più", farkIzi: "Traccia della differenza: {iz}", enIyi: "Migliore: {a} (−{b})", enIyiDalga: "Ondata migliore: {n}", oncekiEn: "Record precedente: {n}",
    ilkYildiz: "Le stelle mostrano quanto ti sei avvicinato al miglior risultato possibile.", ilkGunluk: "Ogni giorno c'è un rompicapo con gli stessi carichi per tutti.",
    tekrar: "Riprova", ucIcin: "Riprova per 3 stelle", sonraki: "Livello successivo", yenidenOyna: "Gioca ancora", menu: "Menu", harita: "Mappa", paylas: "Condividi", gonder: "Invia a un amico",
    gunZaten: "Il tuo primo tentativo è salvato; anche il migliore", gunDeneme: "Tentativi: {n}"
  },
  paylas: { ilk: "Primo tentativo {a}/{b}", eniyi: "migliore {a}/{b}" },
  yeni: {
    iri: "Novità: peso gigante! Non si può posare su una bilancia vuota. Appesantisci prima l'altro piatto, poi manda il gigante sul lato leggero.",
    balon: "Novità: palloncino! Alleggerisce il piatto a cui è legato. Un palloncino −3 toglie 3 a quel piatto.",
    tek: "Novità: nebbia! D'ora in poi vedi solo il carico successivo.",
    gizli: "Novità: il numero della differenza è nascosto! Tienila a mente; l'inclinazione dell'asta ti aiuta. Con 👁 puoi sbirciare una volta per turno.",
    ikiz: "Novità: pesi gemelli! Il più grande va dal lato che tocchi, il più piccolo dall'altro. L'effetto è la differenza tra i due.",
    anladim: "Ho capito"
  },
  ogr: {
    baslik: "Come si gioca?", adim: "Passo {a}/{b}", ileri: "Avanti", geri: "Indietro", bitir: "Inizia", atla: "Salta", izle: "Guarda un esempio",
    s: [
      { b: "Tieni la bilancia in equilibrio", m: "Dall'alto cadono carichi numerati. Manda ciascuno sul piatto sinistro o destro e non far ribaltare la bilancia." },
      { b: "Tocca e scegli il lato", m: "Tocca la metà sinistra dello schermo e il carico va a sinistra; tocca la metà destra e va a destra. Se non tocchi, cade dal lato in cui è comparso." },
      { b: "La linea di blocco", m: "Quando il carico supera la linea sottile, il lato resta bloccato. Decidi prima della linea. Tocca di nuovo lo stesso lato e il carico scende subito." },
      { b: "Differenza, limite e obiettivo", m: "Il numero al centro è la differenza tra i due piatti. Se supera il limite, la bilancia si ribalta. Per superare il livello raggiungi l'obiettivo di equilibri perfetti." },
      { b: "Equilibrio perfetto", m: "Quando la differenza arriva a zero i piatti si svuotano e piovono punti. Lo scopo non è solo resistere, ma azzerare spesso." },
      { b: "Catena e stelle", m: "Fai equilibri perfetti uno dopo l'altro e il moltiplicatore cresce; i carichi lasciati cadere in fretta non consumano la catena. Più ti avvicini al massimo, più stelle ottieni." },
      { b: "Guarda avanti", m: "I prossimi carichi compaiono in alto. Pianifica in anticipo. Ogni giorno ti aspetta un rompicapo uguale per tutti." }
    ]
  },
  demo: {
    baslik: "Partita di esempio", atla: "Salta", tekrar: "Guarda di nuovo", oyna: "Ora gioca tu",
    d1: "Sta cadendo un 3. Mandiamolo a sinistra: differenza 3, pesa di più la sinistra.", d2: "Poi arriva un 2. A destra: la differenza scende a 1.", d3: "L'1 va a destra: differenza zero. Equilibrio perfetto! I piatti sono vuoti.",
    d4: "4 a sinistra, poi 4 a destra: un altro equilibrio perfetto. Moltiplicatore ×2!", d5: "5 a sinistra e anche l'1: differenza 6. Siamo al limite, la bilancia cigola!",
    d6: "Poi arriva un 6. Mandato a destra azzera la differenza: grande rimonta!", d7: "Un secondo tocco sullo stesso lato fa scendere subito il carico.", d8: "L'ultimo carico ha azzerato la differenza: finale perfetto. Adesso tocca a te!"
  },
  balon: {
    b1: "Tocca a sinistra o a destra: il carico va su quel piatto.", b5: "Manda lo stesso numero sull'altro piatto.", b2: "Differenza zero! I piatti sono vuoti e i punti sono tuoi.",
    b3: "Sei vicino al limite. Manda il prossimo carico sul piatto più leggero.", b4: "Un carico oltre la linea non cambia più lato. Tocca prima.",
    b6: "Equilibri perfetti di fila: il moltiplicatore cresce!", b7: "I prossimi carichi sono in alto. Pianifica in anticipo.", hz: "Hai deciso? Lascia cadere veloce con ▼ per punti bonus.", ok: "Mentre un carico cade, puoi già scegliere il lato del prossimo."
  },
  ay: {
    baslik: "Impostazioni", ses: "Audio", tit: "Vibrazione", hiz: "Velocità di caduta", hizTam: "Normale", hiz75: "Lenta", hiz60: "Molto lenta", hizNot: "A velocità lenta le stelle restano uguali.",
    tus: "Pulsanti sullo schermo", dil: "Lingua", erisim: "Accessibilità", acik: "Attivo", kapali: "Spento", tuslar: "Tastiera: ← → lato, ↓ o Spazio caduta rapida, G sbircia, P pausa, R ricomincia"
  },
  duraklat: { baslik: "In pausa", devam: "Riprendi", yeniden: "Ricomincia da capo", menu: "Torna al menu", sayim: "{n}" },
  rozetAd: { tam50: "Equilibrista", tam500: "Maestro d'equilibrio", zincir3: "Catena tripla", zincir5: "Catena da cinque", kilpayi: "Per un pelo", sontam: "Finale pulito", kusursuz: "Impeccabile", iri: "Portatore di massi", balon: "Cacciatore di palloncini", gizli: "Buona memoria", sonsuz: "Bilancia infinita", usta: "Maestro della bilancia" },
  rozetAlt: {
    tam50: "Fai 50 equilibri perfetti.", tam500: "Fai 500 equilibri perfetti.", zincir3: "Crea una catena da 3.", zincir5: "Crea una catena da 5.", kilpayi: "Resisti al limite 10 volte.", sontam: "Finisci 10 livelli in equilibrio perfetto.",
    kusursuz: "Raggiungi il massimo possibile in 5 turni.", iri: "Finisci 10 livelli con pesi giganti.", balon: "Finisci 10 turni con i palloncini.", gizli: "Finisci 10 turni con la differenza nascosta.", sonsuz: "Raggiungi l'ondata 8 nella bilancia infinita.", usta: "Finisci tutti i 100 livelli."
  },
  cek: {
    maskot: "Piatto", yildiz: "Stella", hesap: "Calcolo a mente", hafiza: "Memoria", hiz: "Velocità",
    bolge: ["Banco del mercato", "Fiera dei palloncini", "Molo nebbioso", "Bottega dell'orafo", "Torre dei Gemelli"],
    set: { yuk: "Carichi", olcu: "Strumenti di misura" },
    oge: { y0: "Mela", y1: "Mattone", y2: "Roccia", y3: "Bullone", y4: "Zaino", y5: "Bilanciere", o0: "Bilancia", o1: "Righello", o2: "Cronometro", o3: "Termometro", o4: "Bussola", o5: "Cucchiaio dosatore" },
    yuva: { sapka: "Cappello", gozluk: "Occhiali", fular: "Foulard" },
    sus: { sapka1: "Cilindro", sapka2: "Corona", gozluk1: "Occhiali scuri", gozluk2: "Occhiali da studioso", fular1: "Sciarpa", fular2: "Medaglia" },
    kart: [
      { b: "Che cos'è l'equilibrio?", m: "Una bilancia è in equilibrio quando i due piatti portano lo stesso totale. Un'equazione funziona così: i due lati dell'uguale hanno lo stesso valore.", h: "Altalena, bilancia da cucina, equazioni.", q: "A sinistra c'è 5, a destra 2. Quanto aggiungi a destra per pareggiare?", s: ["2", "3", "5"] },
      { b: "Trovare la differenza", m: "La differenza è ciò che resta togliendo il numero più piccolo dal più grande. Se la conosci, sai quale carico riporta l'equilibrio.", h: "Calcolare il resto, scarto nel punteggio, differenza di temperatura.", q: "A sinistra c'è 7, a destra 4. Qual è la differenza?", s: ["3", "4", "11"] },
      { b: "Prima prepararsi", m: "Un peso gigante ribalta una bilancia vuota. Se prima appesantisci l'altro piatto, il carico gigante raddrizza la bilancia. Questo è pianificare.", h: "Preparare una mossa a scacchi, dividere una borsa pesante sulle due spalle.", q: "Limite 6, carico gigante 8. Quanto deve pesare almeno l'altro piatto?", s: ["0", "1", "2"] },
      { b: "Numeri negativi", m: "Un palloncino è il contrario di un carico: toglie dal piatto a cui è legato. Aggiungere meno 3 è come togliere 3.", h: "Temperature sotto zero, debiti, piani interrati.", q: "La differenza è 4 a sinistra. Al piatto sinistro si lega un palloncino −3. Quanto vale ora?", s: ["7", "1", "3"] },
      { b: "Guardare avanti", m: "Vedere cosa arriva aiuta a decidere. Se vedi poco, tenere la bilancia al centro è la scelta più sicura.", h: "Guardare il semaforo più avanti, le previsioni del tempo.", q: "Se non vedi il prossimo carico, qual è la scelta più sicura?", s: ["Tenere piccola la differenza", "Aumentare la differenza", "Non toccare mai"] },
      { b: "Tenere a mente", m: "Se il numero non si vede, aggiorna tu la differenza a ogni carico: aggiungi o togli e ricorda il risultato.", h: "Tenere a mente il totale della spesa, contare il punteggio di un gioco.", q: "La differenza era 2 e sul lato pesante ne sono arrivati altri 3. Quanto vale ora?", s: ["1", "3", "5"] },
      { b: "Differenza tra due numeri", m: "Con i pesi gemelli entrambi i piatti ricevono un carico insieme. Conta solo la loro differenza: 9 e 6 valgono come un 3 da solo.", h: "Differenza reti tra due squadre, entrate e uscite.", q: "Gemelli 8 e 5. Se il più grande va a sinistra, di quanto cresce la differenza a sinistra?", s: ["13", "3", "5"] }
    ]
  }
};
