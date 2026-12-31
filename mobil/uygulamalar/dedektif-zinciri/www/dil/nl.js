"use strict";
// Dedektif Zinciri · Nederlands (alle UI- und Fall-Schablonen-Texte)
DIL.nl = {
  ad: "Detectiveketen", baslik: "DETECTIVEKETEN", altyazi: "Eén zaak per dag. Houd de keten in stand.", ana: "Start", dur: "Pauze", kapat: "Sluiten", geri: "Terug", devam: "Verder", menu: "Menu",
  gunVaka: "Zaak van de dag", yanDosya: "Bijzaak", arsiv: "Archief", golge: "Dossier Vertrouweling", rozetler: "Badges", nasil: "Hoe speel je?", ayarlar: "Instellingen",
  seri: "Reeks van {n} dagen", seriYok: "Nog geen reeks", enUzun: "Beste: {n}", rutbe: "Rang", xp: "{n} ptn",
  vakaNo: "Zaak {n}", yanNo: "Bijzaak {n}", kurban: "Slachtoffer", dosyayiAc: "Open het dossier", basla: "Start het onderzoek",
  bugunBitti: "Je hebt de zaak van vandaag opgelost.", yarin: "Morgen opent een nieuwe zaak. Ga voorlopig verder met bijzaken of het archief.", kilitYok: "De zaak van vandaag staat klaar.",
  sezonBasla: "Nieuw seizoen", sezonBitti: "Seizoen voltooid", zincirBitti: "De keten is compleet!",
  sekmeIfade: "Verklaringen", sekmeDelil: "Bewijs", sekmeDefter: "Notities", ifadeler: "Verdachten", delil: "Bewijs", defter: "Notitieboek",
  kural: "Regel", suclaBtn: "WIJS AAN", ipucuBtn: "Hint", ipucuHak: "{n} gratis", ipucuUcret: "−1 ★", elenmis: "Uitgesloten", yalanci: "Leugenaar?", durust: "Eerlijk?", isaretYok: "—",
  onay: "{ad} arresteren?", evet: "Ja, arresteer", vazgec: "Annuleren", suclu: "Schuldig", yanlis: "{ad} was onschuldig!", yanlisAlt: "Verkeerde beschuldiging. {ad} is nu vrijgesproken.",
  dogru: "Zaak gesloten!", tutuklandi: "Gearresteerd: {ad}", itiraf: "Bekentenis", yildiz: "Sterren", sure: "Tijd", ipucuSay: "Hints", yanlisSay: "Fout",
  yeniBelge: "Nieuw document", mozaikParca: "Er is een nieuw stukje van het Vertrouweling-mozaïek geopend.", xpKazandi: "+{n} ptn", rozetKazandi: "Nieuwe badge", seriArtti: "Reeks: {n} dagen",
  sonraki: "Volgende zaak", yeniden: "Opnieuw beginnen", tekrar: "Nog eens spelen", arsivBos: "Nog geen opgeloste zaken.", bonusAcik: "Nieuwe bijzaak",
  ayarSes: "Geluid", ayarMuzik: "Muziek & regen", ayarAz: "Minder beweging", ayarDil: "Taal", ayarSinirsiz: "Dagelijkse limiet opheffen", ayarSinirsizAlt: "Speel het verhaal in je eigen tempo; de reeks telt nog steeds per dag.",
  acik: "Aan", kapali: "Uit", otomatik: "Auto", duraklatildi: "Gepauzeerd", sayfa: "Pagina {a}/{b}",
  mozaik: "Vertrouweling-mozaïek", mozaikAlt: "{n}/60 stukjes open", belgeler: "Documenten", bilgiler: "Wat we weten", belgeYok: "Nog geen documenten.",
  suresiz: "Er is geen timer. Neem je tijd.",
  ipucuIfade: "Deze verklaring lijkt belangrijk: {ad}", ipucuDelil: "Dit bewijs lijkt belangrijk: nr. {no}", ipucuMasum: "{ad} is onschuldig.", ipucuYok: "Geen hints meer te geven.",
  rutbeler: ["Leerling", "Stagiair", "Detective", "Hoofddetective", "Inspecteur", "Hoofdinspecteur", "Legende"],
  rutbeAcik: ["Leerlingbureau", "Bureaulamp", "Plant", "Zaakbord", "Kat", "Grammofoon", "Trofee en medaille"],
  rozet: {
    ilk: ["Eerste dossier", "Los je eerste zaak op."], seri3: ["Drie dagen", "Los 3 dagen achter elkaar zaken op."], seri7: ["Eén week", "Haal een reeks van 7 dagen."], seri14: ["Twee weken", "Haal een reeks van 14 dagen."], seri30: ["Eén maand", "Haal een reeks van 30 dagen."],
    temiz: ["Foutloos", "Los een zaak op zonder verkeerde beschuldiging en zonder hints."], ipucusuz5: ["Op eigen kracht", "Los in totaal 5 zaken op zonder hints."], hizli: ["Scherp oog", "Los een zaak op in minder dan 90 seconden."],
    s1: ["Mistige Haven", "Voltooi seizoen 1."], s2: ["Blauw Zegel", "Voltooi seizoen 2."], s3: ["Vertrouweling", "Voltooi seizoen 3."],
    yan10: ["Bijzaakjager", "Los 10 bijzaken op."], arsiv5: ["Archivaris", "Speel 5 zaken uit het archief opnieuw."], yarim: ["Halverwege", "Open 30 stukjes van het mozaïek."], uc: ["Drie soorten", "Los minstens één Leugenaar-, Alibi- en Tijdlijnzaak op."]
  },
  tur: { A: "Leugenaar", B: "Alibi", C: "Tijdlijn" },
  turAlt: { A: "Wie liegt er?", B: "Wie, in welke kamer?", C: "Wie, vóór wie?" },
  A: {
    kural: {
      R1: "De dader liegt; de onschuldigen spreken altijd de waarheid.",
      R2: "Precies {k} mensen liegen, en de dader is een van de leugenaars.",
      R3: "Precies {k} mensen liegen. De dader is geen leugenaar: een bekwame oplichter spreekt de waarheid.",
      R4: "De dader liegt. Sommige onschuldigen kunnen ook liegen, maar minstens één persoon spreekt de waarheid."
    },
    st: {
      N0: ["Ik was daar die nacht niet. Ik ben de dader niet.", "Jullie hebben het mis met mij. Ik heb het niet gedaan.", "Ik zweer dat ik hier part noch deel aan heb."],
      A: ["Het is {a}. Ik zag die persoon op de plaats delict.", "Ik denk dat {a} het gedaan heeft.", "Als mijn ogen me niet bedriegen, is het {a}."],
      N: ["{a} is de dader niet, dat weet ik.", "{a} kan dit niet gedaan hebben.", "Jullie kijken naar de verkeerde: {a} is de dader niet."],
      L: ["{a} liegt. Je ziet het aan de ogen.", "{a} spreekt de waarheid niet, absoluut.", "{a} verzint alles."],
      H: ["{a} is eerlijk. Je kunt elk woord geloven.", "{a} spreekt de waarheid, geloof het maar.", "{a} liegt niet."],
      E: ["Het is {a} of {b}. Een derde mogelijkheid is er niet.", "Ofwel {a} ofwel {b} heeft het gedaan.", "Zoek niet verder dan {a} en {b}."],
      S: ["{a} en {b} staan aan dezelfde kant: allebei eerlijk of allebei leugenaar.", "{a} en {b} spreken allebei de waarheid of liegen allebei.", "{a} en {b} vertellen hetzelfde verhaal: allebei waarheidsgetrouw of allebei leugenaar."],
      D: ["Precies één van {a} en {b} is een leugenaar.", "{a} en {b} zijn elkaars tegenpool: de een spreekt de waarheid, de ander liegt.", "{a} en {b} kunnen niet allebei liegen of allebei eerlijk zijn."]
    },
    ob: {
      T: ["Een verse sigarettenpeuk op de vloer: de dader rookt.", "Scherven van een brilglas: de dader draagt een bril.", "Een hoedvezel aan het gordijn: de dader draagt een hoed.", "Een sjaaldraad aan het raam: de dader droeg een sjaal."],
      F: ["Geen rooklucht in de kamer: de dader rookt niet.", "Een getuige zag het gezicht van de dader goed: geen bril.", "Getuige: de dader had niets op het hoofd, geen hoed.", "Getuige: niets om de nek van de dader, geen sjaal."]
    }
  },
  B: {
    kural: "In elk tijdvak bevond zich in elke kamer precies één persoon en niemand ging twee keer dezelfde kamer in. De dood vond rond {t} plaats {r}: de dader is wie er op dat moment was. Iedereen behalve de dader spreekt de waarheid; de dader liegt.",
    koridor: "Volgorde van de gang", zaman: "Tijdvakken",
    claim: ["Rond {t} was ik {r}.", "Tegen {t} was ik {r}.", "Er zijn getuigen dat ik {r} was om {t}."],
    claimD: ["Rond {t} was ik {r}.", "Tegen {t} was ik {r}.", "Rond {t} zat ik {r}."],
    P: ["{t} · Cameralog: {a} gezien {r}.", "{t} · Deurregister: {a} was {r}.", "{t} · Getuige: {a} was {r}."],
    X: ["{t} · Portier: {a} was niet {r}.", "{t} · Camera: {a} niet gezien {r}.", "{t} · Getuige: {a} was niet {r}."],
    J: ["{t} · Geluiden door de muur: {a} en {b} zaten in kamers naast elkaar.", "{t} · Bediende: {a} en {b} zaten in aangrenzende kamers.", "{t} · Logboek: {a} en {b} zaten in naburige kamers."],
    tabloIpucu: "Tik op een cel om een kamer te kiezen. De dader is wie er op het moment van overlijden in de misdaadkamer was."
  },
  C: {
    kural: "Het slachtoffer stierf toen de klok stopte; daarvoor was het slachtoffer voor het laatst levend gehoord aan de telefoon. De ENIGE persoon die tussen het telefoongesprek en het moment van overlijden op bezoek kwam, is de dader. Bezoeken overlapten nooit. Iedereen behalve de dader spreekt de waarheid; de dader liegt.",
    etkP: "telefoongesprek", etkD: "moment van overlijden", etkSira: "Tijdlijn", cizelgeBos: "Tik op gebeurtenissen om ze op volgorde te zetten.", cizelgeTemizle: "Wissen", erken: "vroeg", gec: "laat",
    B: ["{a} kwam eerst, {b} later.", "Eerst {a}, daarna ging {b} naar binnen.", "{a} was er al voordat {b} kwam."],
    Bp: ["{a} kwam vóór het telefoongesprek.", "{a} was al gekomen voordat de telefoon ging.", "Het bezoek van {a} was vóór het telefoongesprek."],
    pB: ["{a} kwam na het telefoongesprek.", "Nadat de telefoon was gegaan, kwam {a} binnen.", "Het bezoek van {a} was na het telefoongesprek."],
    Bd: ["{a} kwam vóór het overlijden.", "{a} was al gekomen voordat de klok stopte.", "Het bezoek van {a} was vóór het moment van overlijden."],
    dB: ["{a} kwam na het overlijden.", "Nadat de klok stopte, kwam {a}: {a} vond het lichaam.", "Het bezoek van {a} was na het moment van overlijden."],
    Z: ["{a} kwam en meteen daarna {b}: niemand ertussen.", "{a} en {b} kwamen vlak na elkaar: eerst {a}.", "Direct na {a} ging {b} naar binnen."],
    Zp: ["{a} kwam en meteen daarna ging de telefoon.", "Zodra {a} kwam, volgde het telefoongesprek.", "Na {a}, zonder iemand ertussen, ging de telefoon."],
    pZ: ["Direct na het telefoongesprek kwam {a}.", "Zodra het gesprek eindigde, ging {a} naar binnen.", "Na het telefoongesprek was de eerste die kwam {a}."],
    Zd: ["{a} kwam en meteen daarna stopte de klok.", "Zodra {a} kwam, vond het overlijden plaats.", "Na {a}, zonder iemand ertussen, volgde het overlijden."],
    dZ: ["Zodra de klok stopte, kwam {a}.", "Direct na het overlijden ging {a} naar binnen.", "Na het overlijden was de eerste die kwam {a}."],
    me: {
      B_a: ["Ik kwam eerst, {b} later.", "Ik ging naar binnen; {b} kwam later.", "Ik was er al voordat {b} kwam."],
      B_b: ["{a} kwam eerst, ik later.", "Eerst {a}, daarna ging ik naar binnen.", "{a} was er; ik kwam erna."],
      Z_a: ["Ik kwam en meteen daarna {b}: niemand ertussen.", "Ik ging weg, {b} ging meteen naar binnen.", "{b} en ik kwamen vlak na elkaar: ik eerst."],
      Z_b: ["{a} kwam en meteen daarna ik: niemand ertussen.", "{a} ging weg, ik ging meteen naar binnen.", "{a} en ik kwamen vlak na elkaar: {a} eerst."],
      Bp: ["Ik kwam vóór het telefoongesprek.", "Ik was er al voordat de telefoon ging.", "Mijn bezoek was vóór het telefoongesprek."],
      pB: ["Ik kwam na het telefoongesprek.", "Nadat de telefoon was gegaan, ging ik naar binnen.", "Mijn bezoek was na het telefoongesprek."],
      Bd: ["Ik kwam vóór het overlijden.", "Ik was er al voordat de klok stopte.", "Mijn bezoek was vóór het moment van overlijden."],
      dB: ["Ik kwam na het overlijden.", "Ik kwam nadat de klok stopte.", "Mijn bezoek was na het moment van overlijden."],
      Zp: ["Ik kwam en meteen daarna ging de telefoon.", "Zodra ik kwam, volgde het telefoongesprek.", "Na mij, zonder iemand ertussen, ging de telefoon."],
      pZ: ["Direct na het telefoongesprek kwam ik.", "Zodra het gesprek eindigde, ging ik naar binnen.", "Na het telefoongesprek was de eerste die kwam ik."],
      Zd: ["Ik kwam en meteen daarna stopte de klok.", "Zodra ik kwam, vond het overlijden plaats.", "Na mij, zonder iemand ertussen, volgde het overlijden."],
      dZ: ["Zodra de klok stopte, kwam ik.", "Direct na het overlijden ging ik naar binnen.", "Na het overlijden was de eerste die kwam ik."]
    },
    kaynak: ["Deurlog", "Wachtboek", "Getuige"]
  },
  rozetBilgi: "Badges: {a}/{b}",
  hedefGoster: "Wie was het?",
  ogretA: "Tip: tik op een verdachte en lees de verklaring. Onthoud de regel: wie liegt, wie spreekt de waarheid?",
  ogretB: "Tip: markeer kamers in de tabel op het tabblad Notities. Wie op het moment van overlijden in de misdaadkamer was, is schuldig.",
  ogretC: "Tip: zet de gebeurtenissen op volgorde op het tabblad Notities. De enige bezoeker tussen het telefoongesprek en het overlijden is schuldig.",
  ipucuAcik: "Je gratis hint van vandaag staat klaar.", ipucuUcretliNot: "De gratis hint van vandaag is gebruikt. Elke nieuwe hint kost 1 ster.",
  dilAd: "Nederlands", delilTek: "Bewijs", cizelge: "Volgorde", odaHarf: "Kamer", hucre: "Cel", kapaliBelge: "???", nehir: "Wie is dit?", zamanSn: "{n} s", ayarTamam: "Instellingen worden opgeslagen.",
  kilitliVaka: "De zaak van vandaag is opgelost", arsivNot: "Herhalingen uit het archief tellen niet mee voor je reeks.", sezonDevam: "Het verhaal gaat door…", hikayeBitti: "Je hebt alle zaken in de keten opgelost.", ilkAcilis: "Welkom, detective.",
  yerIn: "in «{r}»", dilSec: "Taal", demoBtn: "▶ Demo bekijken", nasilBtn: "❓ Hoe speel je?", hikayeNot: "De zaakverhalen zijn nog niet in deze taal vertaald; ze worden in het Engels getoond.",
  harita: "Kaart", sandik: "Kist", album: "Album", susler: "Accessoires", bilgi: "Weetjeskaarten", ogretmen: "Leraar / ouder", koleksiyon: "Collectie",
  yer: {
    liman: ["Pier", "Douaneloods", "Vissershut", "Vuurtoren", "Havenkantoor"], otel: ["Lobby", "Wintertuin", "Keuken", "Zolder", "Kelder"],
    tiyatro: ["Podium", "Backstage", "Loge", "Kostuumkamer", "Kelder"], muze: ["Beeldenzaal", "Archief", "Tuin", "Restauratieatelier", "Kluis"],
    tren: ["Restauratiewagen", "Slaapwagen", "Locomotief", "Bagagewagen", "Postwagen"], konak: ["Bibliotheek", "Salon", "Kas", "Wijnkelder", "Studeerkamer"],
    hastane: ["Zaal", "Laboratorium", "Tuin", "Apotheek", "Directiekamer"], kabare: ["Bar", "Podium", "Kleedkamer", "Terras", "Kassa"],
    rasat: ["Koepel", "Bibliotheek", "Laboratorium", "Tuin", "Kelder"], gemi: ["Dek", "Hut", "Machinekamer", "Brug", "Ruim"],
    carsi: ["Binnenplaats", "Theehuis", "Antiekwinkel", "Dak", "Kelder"], gazete: ["Redactie", "Drukkerij", "Archief", "Dak", "Hoofdredactiekamer"]
  },
  nh: {
    baslik: "Hoe speel je?", onceki: "Terug", sonraki: "Volgende", tamam: "Begrepen", izle: "▶ Bekijk de demo", sayfa: "{a} / {b}",
    s: [
      { b: "Het doel", m: "Elke dag komt er één zaak. Iemand is dood en <b>slechts één</b> verdachte is schuldig. Lees wat de verdachten zeggen, bestudeer het bewijs en wijs de dader aan.<br>De zaken vormen een <b>keten</b>: als je de zaak van vandaag oplost, gaat het verhaal morgen verder en groeit je reeks. Mis je een dag, dan breekt de reeks, maar de zaken die je oploste blijven opgelost." },
      { b: "Drie tabbladen", m: "<b>Verklaringen</b> — tik op een verdachte om te lezen wat die zegt. Markeer met de markeerknop als <b>Leugenaar?</b>, <b>Eerlijk?</b> of <b>Uitgesloten</b>.<br><b>Bewijs</b> — voorwerpen en registraties die altijd waar zijn.<br><b>Notities</b> — je eigen werkruimte: een lijst, een kamertabel of een tijdlijn. Er wordt niets gecontroleerd tot je iemand beschuldigt." },
      { b: "Leugenaarzaken", m: "Elke zaak toont bovenaan een <b>regel</b>, bijvoorbeeld “De dader liegt; de onschuldigen spreken altijd de waarheid.” De woorden van een leugenaar zijn onwaar, die van een eerlijk persoon waar.<br><b>Voorbeeld.</b> Ayla: “Berk liegt.” · Berk: “Ik ben het niet.” · Cem: “Deniz is eerlijk.” · Deniz: “Het is Ayla of Cem.”<br><b>1.</b> Slechts één persoon liegt: de dader.<br><b>2.</b> Als Berk loog, was hij de dader en dan was Deniz eerlijk. Maar Deniz zegt “Ayla of Cem”: een tegenspraak! Dus Berk is eerlijk.<br><b>3.</b> Als Berk eerlijk is, is Ayla's “Berk liegt” onwaar: Ayla is de leugenaar, dus Ayla is de dader. Wat Deniz zegt, klopt ook. Zaak opgelost." },
      { b: "Alibizaken", m: "Bij <b>alibi</b>zaken zegt elke verdachte waar die op drie tijdstippen was. Iedereen behalve de dader spreekt de waarheid; de dader liegt over het sleutelmoment. In elke kamer zat in elk tijdvak precies één persoon en niemand ging twee keer dezelfde kamer in.<br><b>Voorbeeld.</b> Kamers: A Salon, B Studeerkamer, C Tuin. De dood vond om 21:30 plaats in B. Bewijs: “21:00 · Ayla was in de Salon”, “21:30 · Berk was in de Salon”, “21:30 · Ayla was in de Tuin”.<br><b>1.</b> Om 21:30 is Berk in de Salon en Ayla in de Tuin: de enige die in B kan zijn, is Cem.<br><b>2.</b> Cem zegt “Om 21:30 was ik in de Tuin”, maar Ayla was daar (één persoon per kamer): Cem liegt. De dader is Cem." },
      { b: "Tijdlijnzaken", m: "Bij <b>tijdlijn</b>zaken wordt het slachtoffer levend aan de telefoon gehoord en sterft daarna. De ENIGE persoon die <b>tussen het telefoongesprek en het overlijden</b> op bezoek kwam, is de dader. Bezoeken overlappen nooit.<br><b>Voorbeeld.</b> Bewijs: “Berk kwam vóór het telefoongesprek”, “Direct na het telefoongesprek kwam Cem”, “Ayla kwam na het overlijden”.<br><b>1.</b> Volgorde: Berk · ☎ telefoon · Cem · ☠ overlijden · Ayla.<br><b>2.</b> Alleen Cem zit tussen het telefoongesprek en het overlijden: de dader is Cem. Op het tabblad Notities kun je de gebeurtenissen in deze volgorde zetten." },
      { b: "Hints, sterren, beloningen", m: "Elke zaak geeft maximaal <b>3 sterren</b>; elke verkeerde beschuldiging en elke betaalde hint kost 1 ster (er blijft altijd minstens 1 over). Je krijgt één gratis hint per dag: die wijst een belangrijke verklaring of een bewijsstuk aan, of spreekt een onschuldige vrij.<br>Elke verhaalzaak die je oplost, opent een nieuw stukje van het <b>Vertrouweling-mozaïek</b>. Punten, rangen, badges, de kaart, de sterrenkist, het album en de accessoires komen daar ook vandaan." },
      { b: "Veelgemaakte fouten", m: "• Een verklaring geloven zonder de regel te lezen.<br>• Vergeten dat de dader bij sommige regels de waarheid kan spreken (“bekwame oplichter”).<br>• Beschuldigen voordat je elke verklaring hebt getest.<br>• Bij alibizaken: vergeten dat een kamer maar één persoon tegelijk bevat.<br>• Bij tijdlijnzaken: vergeten dat het telefoongesprek en het overlijden gebeurtenissen zijn die je op volgorde zet.<br>Een verkeerde beschuldiging beëindigt de zaak niet: de verdachte wordt vrijgesproken en je gaat door; het kost alleen een ster." }
    ]
  },
  demo: {
    oner: { b: "Zin in een korte demo?", m: "De detective lost zelf een zaak op en legt bij elke stap uit waarom. Het duurt ongeveer een minuut.", izle: "▶ Bekijk de demo", atla: "Nu niet" },
    baslik: "Demozaak: De kleine pier", atla: "Overslaan ▶▶", tekrar: "↻ Opnieuw kijken", bitir: "Begin met spelen", izliyor: "Demo speelt — je hoeft niets aan te raken",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Visser", "Vuurtorenwachter", "Dekknecht", "Sjouwer"], kurban: "Kapitein Rey|pierbeheerder", itiraf: "Ayla hoorde dat de kapitein haar gesmokkelde lading had opgemerkt en duwde hem van de pier.", kanca: "Demozaak: er wordt niets in je echte voortgang opgeslagen.",
    d: [
      "Welkom! Laten we samen een kleine zaak oplossen. De detective tikt zelf; jij kijkt alleen en leert.",
      "Eerst de regel: de dader liegt en alle anderen spreken de waarheid. Dus precies één persoon liegt.",
      "Ayla zegt: “Berk liegt.” Laten we dat onthouden.",
      "Berk zegt: “Ik ben het niet.”",
      "Deniz zegt: “Het is Ayla of Cem.”",
      "Laten we een idee testen: stel dat Berk de leugenaar is. Dan is Berk de dader en is Deniz eerlijk. Maar Deniz zegt dat de dader Ayla of Cem is, niet Berk. Tegenspraak!",
      "Dus Berk is niet de leugenaar. We markeren Berk als “Eerlijk”.",
      "Als Berk eerlijk is, is Ayla's “Berk liegt” onwaar. Wie iets onwaars zegt, is een leugenaar, en de leugenaar is de dader.",
      "We markeren Ayla als “Leugenaar”.",
      "Laten we controleren met Deniz: “Ayla of Cem” klopt, want het is Ayla. Alles past bij elkaar.",
      "Alles past, dus we wijzen Ayla aan. Doe dat alleen als je zeker bent: een verkeerde beschuldiging kost een ster.",
      "Ja, arresteer!",
      "Zaak gesloten! Zo werken leugenaarzaken. Alibi- en tijdlijnzaken worden uitgelegd bij “Hoe speel je?”."
    ]
  },
  bal: {
    kural: "Dit is de regel van de zaak. Alles hangt ervan af.", sup: "Tik op een verdachte om de verklaring te horen.", sek: "Wissel van tabblad voor het bewijs en je notities.",
    isaret: "Markeer wat je denkt: Leugenaar?, Eerlijk? of Uitgesloten.", sucla: "Zeker? Tik op WIJS AAN. Een verkeerde beschuldiging kost een ster.", ip: "Vast? Eén hint per dag is gratis.", tamam: "Begrepen", sonraki: "Volgende"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Mistige Haven", tema1: "Het Blauwe Zegel", tema2: "De Vertrouweling",
    setA: "Vertrouweling-mozaïek", setB: "Locaties", setC: "Bewijszak",
    mozParca: "Mozaïekstukje {n}",
    mek: { liman: "Haven", otel: "Hotel", tiyatro: "Theater", muze: "Museum", tren: "Nachttrein", konak: "Landhuis", hastane: "Ziekenhuis", kabare: "Cabaret", rasat: "Sterrenwacht", gemi: "Schip", carsi: "Bazaar", gazete: "Krant" },
    kan: { sigara: "Sigarettenpeuk", gozluk: "Gebroken brilglas", sapka: "Hoedvezel", atki: "Sjaaldraad", telefon: "Rinkelende telefoon", saat: "Stilstaande klok", anahtar: "Oude sleutel", defter: "Verzegeld grootboek" },
    yuvaSapka: "Hoed", yuvaGozluk: "Bril", yuvaAtki: "Sjaal", yuvaEl: "Hand",
    sus: { fotr: "Fedora", kasket: "Pet", gozluk: "Ronde bril", atki: "Rode sjaal", buyutec: "Vergrootglas", defter: "Notitieboek" },
    rozetBilgi: "Deze badges verdien je door zaken op te lossen.",
    kart: {
      A: { b: "Leugenaarslogica", m: "Als een regel zegt “precies één persoon liegt”, test dan elke verklaring met “wat als het waar was?”. Leidt dat tot een tegenspraak, dan is de verklaring een leugen.", q: "Volgens de regel liegt alleen de dader. Iemand zegt “ik ben het”, maar die bewering spreekt de andere ware verklaringen tegen. Wat volgt hieruit?", o: ["De bewering is waar", "De bewering is een leugen; de leugenaar is de dader", "De regel klopt niet"] },
      B: { b: "Alibitabel", m: "Elke kamer bevat in elk tijdvak precies één persoon. Zodra een cel bekend is, vallen de andere opties in die rij en kolom af.", q: "Om 21:30 is Berk in de Salon en Ayla in de Tuin. Wie kan in de Studeerkamer zijn?", o: ["Berk", "Ayla", "De overgebleven persoon"] },
      C: { b: "Tijdlijn", m: "Als je gebeurtenissen op volgorde zet, betekent “direct na” dat er niemand tussen kwam.", q: "De telefoon ging, direct daarna kwam Cem, toen volgde het overlijden. Wie zit tussen het telefoongesprek en het overlijden?", o: ["Cem", "Wie vóór Cem kwam", "Wie na het overlijden kwam"] },
      celiski: { b: "Tegenspraak", m: "Als twee verklaringen niet tegelijk waar kunnen zijn, is er minstens één een leugen. Een tegenspraak vinden is de kortste weg naar een leugenaar.", q: "Kunnen “Berk is eerlijk” en “Berk liegt” allebei tegelijk waar zijn?", o: ["Ja", "Nee", "Soms"] },
      eleme: { b: "Uitsluiten", m: "Sluit de mensen uit die zeker onschuldig zijn; naarmate de opties afnemen, wordt het antwoord duidelijk.", q: "Je hebt drie van de vier verdachten zeker uitgesloten. Wat doe je?", o: ["Ik schud iedereen opnieuw", "Ik beschuldig degene die overblijft", "Ik geef de zaak op"] },
      defter: { b: "Notities maken", m: "Opschrijven wat je weet maakt je hoofd leeg. Moeilijke zaken zijn gewoon de som van kleine notities.", q: "Waar dient het tabblad Notities voor?", o: ["Mijn eigen notities ordenen", "Automatisch het resultaat vinden", "Punten verdienen"] },
      delil: { b: "Bewijs en verklaringen", m: "Bewijs is altijd waar; verklaringen hangen af van de regel. Begin met het bewijs en ga dan verder met de verklaringen.", q: "Wat is altijd waar?", o: ["Elke verklaring", "Het bewijs", "De woorden van de dader"] },
      kontrol: { b: "Dubbel controleren", m: "Als je tot een conclusie komt, lees dan elke verklaring opnieuw met die conclusie. Past er zelfs maar één niet, denk dan opnieuw na.", q: "Wat moet je doen nadat je je dader hebt gevonden?", o: ["Meteen beschuldigen", "Controleren of elke verklaring klopt", "Nog een hint nemen"] },
      sabir: { b: "Geduld", m: "Een verkeerde beschuldiging beëindigt het spel niet, maar kost een ster. Haast je niet, controleer nog een keer.", q: "Wat gebeurt er na een verkeerde beschuldiging?", o: ["De zaak eindigt", "De verdachte wordt vrijgesproken en 1 ster gaat verloren", "Niets"] }
    }
  }
};
