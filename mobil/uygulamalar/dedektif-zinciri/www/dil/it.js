"use strict";
// Dedektif Zinciri · Italiano (alle UI- und Fall-Schablonen-Texte)
DIL.it = {
  ad: "Catena del Detective", baslik: "CATENA DEL DETECTIVE", altyazi: "Un caso al giorno. Non spezzare la catena.", ana: "Home", dur: "Pausa", kapat: "Chiudi", geri: "Indietro", devam: "Riprendi", menu: "Menu",
  gunVaka: "Caso del giorno", yanDosya: "Fascicolo extra", arsiv: "Archivio", golge: "Fascicolo Confidente", rozetler: "Distintivi", nasil: "Come si gioca", ayarlar: "Impostazioni",
  seri: "Serie di {n} giorni", seriYok: "Nessuna serie", enUzun: "Record: {n}", rutbe: "Grado", xp: "{n} pt",
  vakaNo: "Caso {n}", yanNo: "Fascicolo extra {n}", kurban: "Vittima", dosyayiAc: "Apri il fascicolo", basla: "Inizia l'indagine",
  bugunBitti: "Hai risolto il caso di oggi.", yarin: "Un nuovo caso si apre domani. Intanto continua con i fascicoli extra o con l'archivio.", kilitYok: "Il caso di oggi è pronto.",
  sezonBasla: "Nuova stagione", sezonBitti: "Stagione completata", zincirBitti: "La catena è completa!",
  sekmeIfade: "Dichiarazioni", sekmeDelil: "Prove", sekmeDefter: "Note", ifadeler: "Sospettati", delil: "Prove", defter: "Taccuino",
  kural: "Regola", suclaBtn: "ACCUSA", ipucuBtn: "Indizio", ipucuHak: "{n} gratis", ipucuUcret: "−1 ★", elenmis: "Scagionato", yalanci: "Bugiardo?", durust: "Sincero?", isaretYok: "—",
  onay: "Arrestare {ad}?", evet: "Sì, arresta", vazgec: "Annulla", suclu: "Colpevole", yanlis: "{ad} era innocente!", yanlisAlt: "Accusa sbagliata. Scagionato: {ad}.",
  dogru: "Caso chiuso!", tutuklandi: "In arresto: {ad}", itiraf: "Confessione", yildiz: "Stelle", sure: "Tempo", ipucuSay: "Indizi", yanlisSay: "Errori",
  yeniBelge: "Nuovo documento", mozaikParca: "Si è aperto un nuovo pezzo del mosaico del Confidente.", xpKazandi: "+{n} pt", rozetKazandi: "Nuovo distintivo", seriArtti: "Serie: {n} giorni",
  sonraki: "Caso successivo", yeniden: "Ricomincia", tekrar: "Gioca ancora", arsivBos: "Ancora nessun caso risolto.", bonusAcik: "Nuovo fascicolo extra",
  ayarSes: "Suoni", ayarMuzik: "Musica e pioggia", ayarAz: "Meno movimento", ayarDil: "Lingua", ayarSinirsiz: "Rimuovi il limite giornaliero", ayarSinirsizAlt: "Gioca la storia al tuo ritmo; la serie conta comunque un giorno alla volta.",
  acik: "Sì", kapali: "No", otomatik: "Auto", duraklatildi: "In pausa", sayfa: "Pagina {a}/{b}",
  mozaik: "Mosaico del Confidente", mozaikAlt: "{n}/60 pezzi aperti", belgeler: "Documenti", bilgiler: "Cosa sappiamo", belgeYok: "Ancora nessun documento.",
  suresiz: "Nessun timer. Prenditi tutto il tempo.",
  ipucuIfade: "Questa dichiarazione sembra importante: {ad}", ipucuDelil: "Questa prova sembra importante: carta {no}", ipucuMasum: "{ad} è innocente.", ipucuYok: "Non ci sono altri indizi da dare.",
  rutbeler: ["Apprendista", "Tirocinante", "Detective", "Detective capo", "Ispettore", "Ispettore capo", "Leggenda"],
  rutbeAcik: ["Scrivania da apprendista", "Lampada da tavolo", "Pianta", "Bacheca dei casi", "Gatto", "Grammofono", "Trofeo e medaglia"],
  rozet: {
    ilk: ["Primo fascicolo", "Risolvi il tuo primo caso."], seri3: ["Tre giorni", "Risolvi casi per 3 giorni di fila."], seri7: ["Una settimana", "Raggiungi una serie di 7 giorni."], seri14: ["Due settimane", "Raggiungi una serie di 14 giorni."], seri30: ["Un mese", "Raggiungi una serie di 30 giorni."],
    temiz: ["Impeccabile", "Risolvi un caso senza accuse sbagliate e senza indizi."], ipucusuz5: ["Da solo", "Risolvi 5 casi in totale senza indizi."], hizli: ["Occhio acuto", "Risolvi un caso in meno di 90 secondi."],
    s1: ["Porto di Nebbia", "Completa la stagione 1."], s2: ["Sigillo Blu", "Completa la stagione 2."], s3: ["Confidente", "Completa la stagione 3."],
    yan10: ["Collezionista di extra", "Risolvi 10 fascicoli extra."], arsiv5: ["Archivista", "Rigioca 5 casi dall'archivio."], yarim: ["A metà strada", "Apri 30 pezzi del mosaico."], uc: ["Tre tipi", "Risolvi almeno un caso di Bugiardo, Alibi e Cronologia."]
  },
  tur: { A: "Bugiardo", B: "Alibi", C: "Cronologia" },
  turAlt: { A: "Chi mente?", B: "Chi, in quale stanza?", C: "Chi, prima di chi?" },
  A: {
    kural: {
      R1: "Il colpevole mente; gli innocenti dicono sempre la verità.",
      R2: "Esattamente {k} persone mentono e il colpevole è uno dei bugiardi.",
      R3: "Esattamente {k} persone mentono. Il colpevole non è un bugiardo: un abile truffatore dice la verità.",
      R4: "Il colpevole mente. Anche qualche innocente può mentire, ma almeno una persona dice la verità."
    },
    st: {
      N0: ["Quella notte non c'ero. Non sono io il colpevole.", "Mi giudicate male. Non sono stato io.", "Lo giuro, non c'entro niente."],
      A: ["Ho visto {a} sul luogo del delitto.", "Secondo me l'ha fatto {a}.", "Se i miei occhi non mi ingannano, il colpevole è {a}."],
      N: ["{a} non è il colpevole, lo so.", "{a} non può aver fatto questo.", "Cercate la persona sbagliata: {a} non è il colpevole."],
      L: ["{a} mente. Si vede dagli occhi.", "{a} non dice la verità, di sicuro.", "{a} si sta inventando tutto."],
      H: ["{a} dice la verità. Potete fidarvi di ogni parola.", "{a} parla con sincerità, fidatevi.", "{a} non mente mai."],
      E: ["È stato {a} oppure {b}. Non c'è una terza possibilità.", "L'ha fatto {a} oppure {b}.", "Non cercate oltre {a} e {b}."],
      S: ["{a} e {b} stanno dalla stessa parte: dicono entrambi la verità o mentono entrambi.", "{a} e {b}: o dicono la verità tutti e due o mentono tutti e due.", "{a} e {b} hanno la stessa storia: o entrambi sinceri o entrambi bugiardi."],
      D: ["Tra {a} e {b} c'è esattamente un bugiardo.", "{a} e {b} sono opposti: uno dice la verità, l'altro mente.", "{a} e {b} non possono mentire entrambi né dire entrambi la verità."]
    },
    ob: {
      T: ["Un mozzicone fresco sul pavimento: il colpevole fuma.", "Frammenti di lenti: il colpevole porta gli occhiali.", "Un filo di cappello sulla tenda: il colpevole porta il cappello.", "Un filo di sciarpa sulla finestra: il colpevole aveva una sciarpa."],
      F: ["Nessun odore di fumo nella stanza: il colpevole non fuma.", "Un testimone ha visto bene il volto del colpevole: niente occhiali.", "Testimone: il colpevole non aveva niente in testa, niente cappello.", "Testimone: il colpevole non aveva nulla al collo, niente sciarpa."]
    }
  },
  B: {
    kural: "In ogni fascia oraria ogni stanza ospitava una sola persona e nessuno è entrato due volte nella stessa stanza. La morte è avvenuta verso le {t} {r}: il colpevole è chi si trovava lì in quel momento. Tutti tranne il colpevole dicono la verità; il colpevole mente.",
    koridor: "Ordine del corridoio", zaman: "Fasce orarie",
    claim: ["Verso le {t} ero {r}.", "Intorno alle {t} mi trovavo {r}.", "Ho dei testimoni: alle {t} ero {r}."],
    claimD: ["Verso le {t} ero {r}.", "Intorno alle {t} mi trovavo {r}.", "Verso le {t} stavo {r}."],
    P: ["{t} · Telecamere: {a} compare {r}.", "{t} · Registro della porta: {a} risulta {r}.", "{t} · Testimone: {a} era {r}."],
    X: ["{t} · Portiere: {a} non era {r}.", "{t} · Telecamera: {a} non compare {r}.", "{t} · Testimone: {a} non era {r}."],
    J: ["{t} · Rumori dal muro: {a} e {b} erano in stanze vicine.", "{t} · Inserviente: {a} e {b} erano in stanze adiacenti.", "{t} · Registro: {a} e {b} erano in stanze una accanto all'altra."],
    tabloIpucu: "Tocca una cella per scegliere la stanza. Il colpevole è chi era nella stanza del delitto al momento della morte."
  },
  C: {
    kural: "La vittima è morta quando l'orologio si è fermato; prima era stata sentita viva al telefono per l'ultima volta. L'UNICA persona che ha fatto visita tra la telefonata e il momento della morte è il colpevole. Le visite non si sono mai sovrapposte. Tutti tranne il colpevole dicono la verità; il colpevole mente.",
    etkP: "telefonata", etkD: "momento della morte", etkSira: "Cronologia", cizelgeBos: "Tocca gli eventi per metterli in ordine.", cizelgeTemizle: "Svuota", erken: "presto", gec: "tardi",
    B: ["Prima ha fatto visita {a}, poi {b}.", "Prima {a}, poi {b} ha bussato alla porta.", "{a} era già sul posto prima della visita di {b}."],
    Bp: ["{a} ha fatto visita prima della telefonata.", "Prima che squillasse il telefono, {a} aveva già fatto visita.", "La visita di {a} è avvenuta prima della telefonata."],
    pB: ["{a} ha fatto visita dopo la telefonata.", "Dopo lo squillo del telefono, {a} ha varcato la soglia.", "La visita di {a} è avvenuta dopo la telefonata."],
    Bd: ["{a} ha fatto visita prima della morte.", "Prima che l'orologio si fermasse, {a} aveva già fatto visita.", "La visita di {a} è avvenuta prima del momento della morte."],
    dB: ["{a} ha fatto visita dopo la morte.", "Dopo che l'orologio si è fermato, ha fatto visita {a}: ha trovato il corpo.", "La visita di {a} è avvenuta dopo il momento della morte."],
    Z: ["{a} ha fatto visita e subito dopo {b}: nessuno in mezzo.", "Uno dopo l'altro: prima {a}, poi {b}.", "Subito dopo {a}, {b} ha varcato la soglia."],
    Zp: ["{a} ha fatto visita e subito dopo ha squillato il telefono.", "Appena {a} ha fatto visita, c'è stata la telefonata.", "Dopo {a}, senza nessuno in mezzo, ha squillato il telefono."],
    pZ: ["Subito dopo la telefonata ha fatto visita {a}.", "Appena la telefonata è finita, {a} ha varcato la soglia.", "Dopo la telefonata, la prima visita è stata quella di {a}."],
    Zd: ["{a} ha fatto visita e subito dopo l'orologio si è fermato.", "Appena {a} ha fatto visita, è avvenuta la morte.", "Dopo {a}, senza nessuno in mezzo, è avvenuta la morte."],
    dZ: ["Appena l'orologio si è fermato, ha fatto visita {a}.", "Subito dopo la morte, {a} ha varcato la soglia.", "Dopo la morte, la prima visita è stata quella di {a}."],
    me: {
      B_a: ["Prima ho fatto visita io, poi {b}.", "Ho varcato la soglia io; {b} ha fatto visita più tardi.", "Io ero già lì prima della visita di {b}."],
      B_b: ["Prima ha fatto visita {a}, poi io.", "Prima {a}, poi ho varcato la soglia io.", "{a} era già lì; io ho fatto visita dopo."],
      Z_a: ["Ho fatto visita io e subito dopo {b}: nessuno in mezzo.", "Quando ho lasciato la stanza, {b} ha varcato subito la soglia.", "Uno dopo l'altro: prima io, poi {b}."],
      Z_b: ["{a} ha fatto visita e subito dopo io: nessuno in mezzo.", "{a} ha lasciato la stanza e io ho varcato subito la soglia.", "Uno dopo l'altro: prima {a}, poi io."],
      Bp: ["Ho fatto visita prima della telefonata.", "Ero già lì prima che squillasse il telefono.", "La mia visita è avvenuta prima della telefonata."],
      pB: ["Ho fatto visita dopo la telefonata.", "Dopo lo squillo del telefono ho varcato la soglia.", "La mia visita è avvenuta dopo la telefonata."],
      Bd: ["Ho fatto visita prima della morte.", "Ero già lì prima che l'orologio si fermasse.", "La mia visita è avvenuta prima del momento della morte."],
      dB: ["Ho fatto visita dopo la morte.", "Ho fatto visita dopo che l'orologio si è fermato.", "La mia visita è avvenuta dopo il momento della morte."],
      Zp: ["Ho fatto visita e subito dopo ha squillato il telefono.", "Appena ho fatto visita, c'è stata la telefonata.", "Dopo di me, senza nessuno in mezzo, ha squillato il telefono."],
      pZ: ["Subito dopo la telefonata ho fatto visita io.", "Appena la telefonata è finita, ho varcato la soglia.", "Dopo la telefonata, la prima visita è stata la mia."],
      Zd: ["Ho fatto visita e subito dopo l'orologio si è fermato.", "Appena ho fatto visita, è avvenuta la morte.", "Dopo di me, senza nessuno in mezzo, è avvenuta la morte."],
      dZ: ["Appena l'orologio si è fermato, ho fatto visita io.", "Subito dopo la morte ho varcato la soglia.", "Dopo la morte, la prima visita è stata la mia."]
    },
    kaynak: ["Registro della porta", "Libro del custode", "Testimone"]
  },
  rozetBilgi: "Distintivi: {a}/{b}",
  hedefGoster: "Chi è stato?",
  ogretA: "Suggerimento: tocca un sospettato e leggi la dichiarazione. Ricorda la regola: chi mente, chi dice la verità?",
  ogretB: "Suggerimento: segna le stanze nella tabella della scheda Note. Chi era nella stanza del delitto al momento della morte è colpevole.",
  ogretC: "Suggerimento: metti gli eventi in ordine nella scheda Note. L'unico visitatore tra la telefonata e la morte è colpevole.",
  ipucuAcik: "Il tuo indizio gratuito di oggi è pronto.", ipucuUcretliNot: "L'indizio gratuito di oggi è stato usato. Ogni nuovo indizio costa 1 stella.",
  dilAd: "Italiano", delilTek: "Prova", cizelge: "Ordine", odaHarf: "Stanza", hucre: "Cella", kapaliBelge: "???", nehir: "Chi è?", zamanSn: "{n} s", ayarTamam: "Le impostazioni vengono salvate.",
  kilitliVaka: "Il caso di oggi è risolto", arsivNot: "Rigiocare dall'archivio non influisce sulla serie.", sezonDevam: "La storia continua…", hikayeBitti: "Hai risolto tutti i casi della catena.", ilkAcilis: "Benvenuto, detective.",
  yerIn: "in «{r}»", dilSec: "Lingua", demoBtn: "▶ Guarda la demo", nasilBtn: "❓ Come si gioca", hikayeNot: "Le storie dei casi non sono ancora tradotte in questa lingua; vengono mostrate in inglese.",
  harita: "Mappa", sandik: "Scrigno", album: "Album", susler: "Accessori", bilgi: "Schede info", ogretmen: "Insegnante / genitore", koleksiyon: "Collezione",
  yer: {
    liman: ["Molo", "Magazzino Doganale", "Capanno dei Pescatori", "Faro", "Ufficio del Porto"], otel: ["Hall", "Giardino d'Inverno", "Cucina", "Soffitta", "Cantina"],
    tiyatro: ["Palcoscenico", "Retroscena", "Palco", "Sala Costumi", "Seminterrato"], muze: ["Sala delle Statue", "Archivio", "Giardino", "Laboratorio di Restauro", "Caveau"],
    tren: ["Vagone Ristorante", "Vagone Letto", "Locomotiva", "Vagone Bagagli", "Vagone Postale"], konak: ["Biblioteca", "Salotto", "Serra", "Cantina dei Vini", "Studio"],
    hastane: ["Reparto", "Laboratorio", "Giardino", "Farmacia", "Ufficio del Direttore"], kabare: ["Bar", "Palcoscenico", "Camerino", "Terrazza", "Sala Cassa"],
    rasat: ["Cupola", "Biblioteca", "Laboratorio", "Giardino", "Cantina"], gemi: ["Ponte", "Cabina", "Sala Macchine", "Plancia", "Stiva"],
    carsi: ["Cortile", "Sala da Tè", "Antiquario", "Tetto", "Cantina"], gazete: ["Redazione", "Tipografia", "Archivio", "Tetto", "Ufficio del Direttore"]
  },
  nh: {
    baslik: "Come si gioca", onceki: "Indietro", sonraki: "Avanti", tamam: "Capito", izle: "▶ Guarda la demo", sayfa: "{a} / {b}",
    s: [
      { b: "L'obiettivo", m: "Ogni giorno si apre un caso. Qualcuno è morto e <b>un solo</b> sospettato è colpevole. Leggi cosa dicono i sospettati, esamina le prove e indica il colpevole.<br>I casi formano una <b>catena</b>: risolvere il caso di oggi fa proseguire la storia domani e allunga la tua serie. Se salti un giorno la serie si spezza, ma i casi risolti restano risolti." },
      { b: "Tre schede", m: "<b>Dichiarazioni</b> — tocca un sospettato per leggere cosa dice. Con il pulsante segno marcalo come <b>Bugiardo?</b>, <b>Sincero?</b> o <b>Scagionato</b>.<br><b>Prove</b> — oggetti e registri sempre veri.<br><b>Note</b> — il tuo spazio di lavoro: un elenco, una tabella delle stanze o una cronologia. Nulla viene controllato finché non accusi qualcuno." },
      { b: "Casi del bugiardo", m: "Ogni caso mostra in alto una <b>regola</b>, per esempio «Il colpevole mente; gli innocenti dicono sempre la verità.» Le parole di un bugiardo sono false, quelle di una persona sincera sono vere.<br><b>Esempio.</b> Ayla: «Berk mente.» · Berk: «Non sono io.» · Cem: «Deniz dice la verità.» · Deniz: «È Ayla oppure Cem.»<br><b>1.</b> Una sola persona mente: il colpevole.<br><b>2.</b> Se Berk mentisse, sarebbe lui il colpevole, e allora Deniz direbbe la verità. Ma Deniz dice «Ayla oppure Cem»: una contraddizione! Quindi Berk dice la verità.<br><b>3.</b> Se Berk dice la verità, «Berk mente» detto da Ayla è falso: Ayla è la bugiarda, quindi è lei la colpevole. Anche la frase di Deniz torna. Caso risolto." },
      { b: "Casi con alibi", m: "Nei casi con <b>alibi</b> ogni sospettato dice dove si trovava in tre momenti. Tutti tranne il colpevole dicono la verità; il colpevole mente sul momento chiave. Ogni stanza ospitava una sola persona in ogni fascia oraria e nessuno è entrato due volte nella stessa stanza.<br><b>Esempio.</b> Stanze: A Salone, B Studio, C Giardino. La morte è avvenuta alle 21:30 in B. Prove: «21:00 · Ayla era nel Salone», «21:30 · Berk era nel Salone», «21:30 · Ayla era nel Giardino».<br><b>1.</b> Alle 21:30 Berk è nel Salone e Ayla nel Giardino: l'unica persona che può essere in B è Cem.<br><b>2.</b> Cem dice «Alle 21:30 ero nel Giardino», ma lì c'era Ayla (una persona per stanza): Cem mente. Il colpevole è Cem." },
      { b: "Casi con cronologia", m: "Nei casi con <b>cronologia</b> si sente la vittima viva al telefono e poi muore. L'UNICA persona che ha fatto visita <b>tra la telefonata e la morte</b> è il colpevole. Le visite non si sovrappongono mai.<br><b>Esempio.</b> Prove: «Berk è venuto prima della telefonata», «Subito dopo la telefonata è venuto Cem», «Ayla è venuta dopo la morte».<br><b>1.</b> Ordine: Berk · ☎ telefonata · Cem · ☠ morte · Ayla.<br><b>2.</b> Solo Cem sta tra la telefonata e la morte: il colpevole è Cem. Nella scheda Note puoi mettere gli eventi in quest'ordine." },
      { b: "Indizi, stelle, premi", m: "Ogni caso dà fino a <b>3 stelle</b>; ogni accusa sbagliata e ogni indizio a pagamento costa 1 stella (ne resta sempre almeno 1). Hai un indizio gratuito al giorno: indica una dichiarazione o una prova importante, oppure scagiona un innocente.<br>Ogni caso della storia risolto apre un nuovo pezzo del <b>mosaico del Confidente</b>. Anche punti, gradi, distintivi, mappa, scrigno delle stelle, album e accessori arrivano da lì." },
      { b: "Errori comuni", m: "• Credere a una dichiarazione senza leggere la regola.<br>• Dimenticare che con certe regole il colpevole può dire la verità («abile truffatore»).<br>• Accusare prima di aver provato ogni dichiarazione.<br>• Nei casi con alibi: dimenticare che una stanza ospita una persona alla volta.<br>• Nei casi con cronologia: dimenticare che telefonata e morte sono eventi da mettere in ordine.<br>Un'accusa sbagliata non chiude il caso: il sospettato viene scagionato e tu prosegui; costa solo una stella." }
    ]
  },
  demo: {
    oner: { b: "Vuoi una breve demo?", m: "Il detective risolve un caso da solo e spiega il motivo di ogni passaggio. Dura circa un minuto.", izle: "▶ Guarda la demo", atla: "Non ora" },
    baslik: "Caso dimostrativo: il piccolo molo", atla: "Salta ▶▶", tekrar: "↻ Rivedi", bitir: "Inizia a giocare", izliyor: "Demo in corso — non devi toccare nulla",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Pescatore", "Guardiano del faro", "Mozzo", "Facchino"], kurban: "Capitano Rey|responsabile del molo", itiraf: "Ayla ha scoperto che il capitano aveva notato il suo carico di contrabbando e lo ha spinto giù dal molo.", kanca: "Caso dimostrativo: nulla viene scritto nei tuoi progressi reali.",
    d: [
      "Ciao! Risolviamo insieme un piccolo caso. Il detective toccherà da solo; tu guarda e impara.",
      "Prima la regola: il colpevole mente e tutti gli altri dicono la verità. Quindi esattamente una persona mente.",
      "Ayla dice: «Berk mente.» Teniamolo a mente.",
      "Berk dice: «Non sono io.»",
      "Deniz dice: «È Ayla oppure Cem.»",
      "Proviamo un'idea: supponiamo che Berk sia il bugiardo. Allora Berk è il colpevole e Deniz dice la verità. Ma Deniz dice che il colpevole è Ayla oppure Cem, non Berk. Contraddizione!",
      "Quindi Berk non è il bugiardo. Lo segniamo come «Sincero».",
      "Se Berk dice la verità, «Berk mente» detto da Ayla è falso. Chi dice il falso è un bugiardo, e il bugiardo è il colpevole.",
      "Segniamo Ayla come «Bugiardo».",
      "Ricontrolliamo con Deniz: «Ayla oppure Cem» è vero, perché è Ayla. Tutto torna.",
      "Tutto torna, quindi accusiamo Ayla. Accusa solo quando sei sicuro: un'accusa sbagliata costa una stella.",
      "Sì, arresta!",
      "Caso chiuso! Ecco come funzionano i casi del bugiardo. I casi con alibi e cronologia sono spiegati in «Come si gioca»."
    ]
  },
  bal: {
    kural: "Ecco la regola del caso. Tutto dipende da lei.", sup: "Tocca un sospettato per sentire la sua dichiarazione.", sek: "Cambia scheda per vedere le prove e le tue note.",
    isaret: "Segna cosa pensi: Bugiardo?, Sincero? o Scagionato.", sucla: "Sicuro? Tocca ACCUSA. Un'accusa sbagliata costa una stella.", ip: "Bloccato? Un indizio al giorno è gratis.", tamam: "Capito", sonraki: "Avanti"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Porto di Nebbia", tema1: "Il Sigillo Blu", tema2: "Il Confidente",
    setA: "Mosaico del Confidente", setB: "Scene", setC: "Borsa delle prove",
    mozParca: "Pezzo di mosaico {n}",
    mek: { liman: "Porto", otel: "Hotel", tiyatro: "Teatro", muze: "Museo", tren: "Treno notturno", konak: "Villa", hastane: "Ospedale", kabare: "Cabaret", rasat: "Osservatorio", gemi: "Nave", carsi: "Bazar", gazete: "Giornale" },
    kan: { sigara: "Mozzicone", gozluk: "Vetro di lente rotto", sapka: "Filo di cappello", atki: "Filo di sciarpa", telefon: "Telefono che squilla", saat: "Orologio fermo", anahtar: "Vecchia chiave", defter: "Registro sigillato" },
    yuvaSapka: "Cappello", yuvaGozluk: "Occhiali", yuvaAtki: "Sciarpa", yuvaEl: "Mano",
    sus: { fotr: "Fedora", kasket: "Coppola", gozluk: "Occhiali tondi", atki: "Sciarpa rossa", buyutec: "Lente d'ingrandimento", defter: "Taccuino" },
    rozetBilgi: "Ottieni questi distintivi risolvendo i casi.",
    kart: {
      A: { b: "Logica del bugiardo", m: "Se una regola dice «esattamente una persona mente», prova ogni dichiarazione con «e se fosse vera?». Se porta a una contraddizione, la dichiarazione è una bugia.", q: "Per la regola mente solo il colpevole. Qualcuno dice «sono io», ma la frase contraddice le altre dichiarazioni vere. Cosa ne segue?", o: ["La frase è vera", "La frase è una bugia; il bugiardo è il colpevole", "La regola è sbagliata"] },
      B: { b: "Tabella degli alibi", m: "Ogni stanza ospita una sola persona in ogni fascia oraria. Quando una cella è nota, le altre opzioni della sua riga e colonna sono escluse.", q: "Alle 21:30 Berk è nel Salone e Ayla nel Giardino. Chi può essere nello Studio?", o: ["Berk", "Ayla", "La persona rimasta"] },
      C: { b: "Cronologia", m: "Quando metti gli eventi in ordine, «subito dopo» significa che nessuno è arrivato nel mezzo.", q: "Il telefono ha squillato, subito dopo è venuto Cem, poi è avvenuta la morte. Chi sta tra la telefonata e la morte?", o: ["Cem", "Chi è venuto prima di Cem", "Chi è venuto dopo la morte"] },
      celiski: { b: "Contraddizione", m: "Se due dichiarazioni non possono essere vere insieme, almeno una è una bugia. Scovare una contraddizione è la via più breve verso un bugiardo.", q: "«Berk dice la verità» e «Berk mente» possono essere vere insieme?", o: ["Sì", "No", "A volte"] },
      eleme: { b: "Eliminazione", m: "Escludi chi è sicuramente innocente; man mano che le opzioni diminuiscono, la risposta diventa chiara.", q: "Hai scagionato con certezza tre dei quattro sospettati. Cosa fai?", o: ["Rimescolo tutti di nuovo", "Accuso quello rimasto", "Lascio il caso"] },
      defter: { b: "Prendere appunti", m: "Scrivere ciò che sai libera la mente. I casi difficili sono solo la somma di piccole note.", q: "A cosa serve la scheda Note?", o: ["A organizzare i miei appunti", "A trovare il risultato automaticamente", "A guadagnare punti"] },
      delil: { b: "Prove e dichiarazioni", m: "Le prove sono sempre vere; le dichiarazioni dipendono dalla regola. Parti dalle prove, poi passa alle dichiarazioni.", q: "Quale è sempre vera?", o: ["Ogni dichiarazione", "Le prove", "Le parole del colpevole"] },
      kontrol: { b: "Doppio controllo", m: "Quando arrivi a una conclusione, rileggi ogni dichiarazione alla luce di essa. Se anche una sola non torna, ripensaci.", q: "Cosa devi fare dopo aver trovato il colpevole?", o: ["Accuso subito", "Controllo che ogni dichiarazione torni", "Prendo un altro indizio"] },
      sabir: { b: "Pazienza", m: "Un'accusa sbagliata non finisce il gioco ma costa una stella. Invece di avere fretta, controlla ancora una volta.", q: "Cosa succede dopo un'accusa sbagliata?", o: ["Il caso finisce", "Il sospettato viene scagionato e si perde 1 stella", "Niente"] }
    }
  }
};
