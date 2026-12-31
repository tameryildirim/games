"use strict";
// Dedektif Zinciri · Français (alle UI- und Fall-Schablonen-Texte)
DIL.fr = {
  ad: "Chaîne du détective", baslik: "CHAÎNE DU DÉTECTIVE", altyazi: "Une affaire par jour. Ne brise pas la chaîne.", ana: "Accueil", dur: "Pause", kapat: "Fermer", geri: "Retour", devam: "Reprendre", menu: "Menu",
  gunVaka: "Affaire du jour", yanDosya: "Dossier annexe", arsiv: "Archives", golge: "Dossier du Confident", rozetler: "Badges", nasil: "Comment jouer", ayarlar: "Réglages",
  seri: "Série de {n} jours", seriYok: "Pas encore de série", enUzun: "Record : {n}", rutbe: "Grade", xp: "{n} pts",
  vakaNo: "Affaire {n}", yanNo: "Dossier annexe {n}", kurban: "Victime", dosyayiAc: "Ouvrir le dossier", basla: "Commencer l'enquête",
  bugunBitti: "Tu as résolu l'affaire du jour.", yarin: "Une nouvelle affaire s'ouvre demain. En attendant, continue avec les dossiers annexes ou les archives.", kilitYok: "L'affaire du jour est prête.",
  sezonBasla: "Nouvelle saison", sezonBitti: "Saison terminée", zincirBitti: "La chaîne est complète !",
  sekmeIfade: "Dépositions", sekmeDelil: "Preuves", sekmeDefter: "Carnet", ifadeler: "Suspects", delil: "Preuves", defter: "Carnet de notes",
  kural: "Règle", suclaBtn: "ACCUSER", ipucuBtn: "Indice", ipucuHak: "{n} gratuit(s)", ipucuUcret: "−1 ★", elenmis: "Innocenté", yalanci: "Menteur ?", durust: "Honnête ?", isaretYok: "—",
  onay: "Arrêter {ad} ?", evet: "Oui, arrêter", vazgec: "Annuler", suclu: "Coupable", yanlis: "{ad} était innocent(e) !", yanlisAlt: "Fausse accusation. {ad} est hors de cause.",
  dogru: "Affaire classée !", tutuklandi: "Arrestation : {ad}", itiraf: "Aveu", yildiz: "Étoiles", sure: "Temps", ipucuSay: "Indices", yanlisSay: "Erreurs",
  yeniBelge: "Nouveau document", mozaikParca: "Une nouvelle pièce de la mosaïque du Confident s'est ouverte.", xpKazandi: "+{n} pts", rozetKazandi: "Nouveau badge", seriArtti: "Série : {n} jours",
  sonraki: "Affaire suivante", yeniden: "Recommencer", tekrar: "Rejouer", arsivBos: "Aucune affaire résolue pour l'instant.", bonusAcik: "Nouveau dossier annexe",
  ayarSes: "Son", ayarMuzik: "Musique et pluie", ayarAz: "Moins d'animations", ayarDil: "Langue", ayarSinirsiz: "Supprimer la limite quotidienne", ayarSinirsizAlt: "Joue l'histoire à ton rythme ; la série compte quand même par jour.",
  acik: "Activé", kapali: "Désactivé", otomatik: "Auto", duraklatildi: "En pause", sayfa: "Page {a}/{b}",
  mozaik: "Mosaïque du Confident", mozaikAlt: "{n}/60 pièces ouvertes", belgeler: "Documents", bilgiler: "Ce que l'on sait", belgeYok: "Aucun document pour l'instant.",
  suresiz: "Pas de chrono. Prends ton temps.",
  ipucuIfade: "Cette déposition semble importante : {ad}", ipucuDelil: "Cette preuve semble importante : carte {no}", ipucuMasum: "{ad} est innocent(e).", ipucuYok: "Plus aucun indice à donner.",
  rutbeler: ["Apprenti", "Stagiaire", "Détective", "Détective principal", "Inspecteur", "Inspecteur en chef", "Légende"],
  rutbeAcik: ["Bureau d'apprenti", "Lampe de bureau", "Plante", "Tableau d'enquête", "Chat", "Gramophone", "Trophée et médaille"],
  rozet: {
    ilk: ["Premier dossier", "Résous ta première affaire."], seri3: ["Trois jours", "Résous des affaires 3 jours de suite."], seri7: ["Une semaine", "Atteins une série de 7 jours."], seri14: ["Deux semaines", "Atteins une série de 14 jours."], seri30: ["Un mois", "Atteins une série de 30 jours."],
    temiz: ["Sans faute", "Résous une affaire sans fausse accusation ni indice."], ipucusuz5: ["Sans aide", "Résous 5 affaires au total sans indice."], hizli: ["Œil de lynx", "Résous une affaire en moins de 90 secondes."],
    s1: ["Port de brume", "Termine la saison 1."], s2: ["Sceau bleu", "Termine la saison 2."], s3: ["Le Confident", "Termine la saison 3."],
    yan10: ["Chasseur de dossiers", "Résous 10 dossiers annexes."], arsiv5: ["Archiviste", "Rejoue 5 affaires des archives."], yarim: ["À mi-chemin", "Ouvre 30 pièces de la mosaïque."], uc: ["Trois genres", "Résous au moins une affaire de Menteur, d'Alibi et de Chronologie."]
  },
  tur: { A: "Menteur", B: "Alibi", C: "Chronologie" },
  turAlt: { A: "Qui ment ?", B: "Qui, dans quelle pièce ?", C: "Qui, avant qui ?" },
  A: {
    kural: {
      R1: "Le coupable ment ; les innocents disent toujours la vérité.",
      R2: "Exactement {k} personnes mentent, et le coupable est l'un des menteurs.",
      R3: "Exactement {k} personnes mentent. Le coupable n'est pas un menteur : un habile fraudeur dit la vérité.",
      R4: "Le coupable ment. Certains innocents peuvent mentir aussi, mais au moins une personne dit la vérité."
    },
    st: {
      N0: ["Je n'étais pas là cette nuit-là. Je ne suis pas le coupable.", "Vous vous trompez sur moi. Ce n'est pas moi.", "Je le jure, je n'y suis pour rien."],
      A: ["C'est {a}. J'ai vu {a} sur les lieux.", "Je pense que {a} l'a fait.", "Si mes yeux ne me trompent pas, c'est {a}."],
      N: ["{a} n'est pas le coupable, je le sais.", "{a} ne peut pas avoir fait ça.", "Vous cherchez la mauvaise personne : {a} n'est pas le coupable."],
      L: ["{a} ment. Ça se voit dans le regard.", "{a} ne dit absolument pas la vérité.", "{a} invente tout."],
      H: ["{a} est honnête. Vous pouvez croire chacun de ses mots.", "{a} dit la vérité, faites-lui confiance.", "{a} ne ment jamais."],
      E: ["C'est soit {a}, soit {b}. Il n'y a pas de troisième possibilité.", "Soit {a}, soit {b} l'a fait.", "Cherchez uniquement parmi {a} et {b}."],
      S: ["{a} et {b} sont du même côté : tous deux honnêtes ou tous deux menteurs.", "{a} et {b} disent soit tous deux la vérité, soit tous deux des mensonges.", "{a} et {b} partagent la même histoire : tous deux sincères ou tous deux menteurs."],
      D: ["Entre {a} et {b}, exactement un ment.", "{a} et {b} sont opposés : l'un dit la vérité, l'autre ment.", "{a} et {b} ne peuvent pas mentir tous les deux ni être honnêtes tous les deux."]
    },
    ob: {
      T: ["Un mégot frais sur le sol : le coupable fume.", "Des éclats de verre de lunettes : le coupable porte des lunettes.", "Une fibre de chapeau sur le rideau : le coupable porte un chapeau.", "Un fil d'écharpe à la fenêtre : le coupable portait une écharpe."],
      F: ["Aucune odeur de fumée dans la pièce : le coupable ne fume pas.", "Un témoin a vu clairement le visage du coupable : pas de lunettes.", "Témoin : le coupable était tête nue, sans chapeau.", "Témoin : rien autour du cou du coupable, pas d'écharpe."]
    }
  },
  B: {
    kural: "À chaque créneau horaire, chaque pièce abritait exactement une personne, et personne n'est entré deux fois dans la même pièce. La mort a eu lieu vers {t} {r} : le coupable est celui qui s'y trouvait à ce moment-là. Tous sauf le coupable disent la vérité ; le coupable ment.",
    koridor: "Ordre du couloir", zaman: "Créneaux horaires",
    claim: ["Vers {t}, j'étais {r}.", "Autour de {t}, j'étais {r}.", "J'ai des témoins : vers {t}, j'étais {r}."],
    claimD: ["Vers {t}, j'étais {r}.", "Autour de {t}, j'étais {r}.", "Vers {t}, je me trouvais {r}."],
    P: ["{t} · Enregistrement vidéo : on voit {a} {r}.", "{t} · Registre de la porte : {a} était {r}.", "{t} · Témoin : {a} était {r}."],
    X: ["{t} · Concierge : {a} n'était pas {r}.", "{t} · Caméra : on ne voit pas {a} {r}.", "{t} · Témoin : {a} n'était pas {r}."],
    J: ["{t} · Bruits à travers le mur : {a} et {b} étaient dans des pièces voisines.", "{t} · Domestique : {a} et {b} étaient dans des pièces contiguës.", "{t} · Registre : {a} et {b} étaient dans des pièces côte à côte."],
    tabloIpucu: "Touche une case pour choisir une pièce. Le coupable est celui qui se trouvait dans la pièce du crime au moment de la mort."
  },
  C: {
    kural: "La victime est morte quand l'horloge s'est arrêtée ; juste avant, on l'avait entendue vivante au téléphone pour la dernière fois. La SEULE personne venue en visite entre l'appel et la mort est le coupable. Les visites ne se chevauchent jamais. Tous sauf le coupable disent la vérité ; le coupable ment.",
    etkP: "appel téléphonique", etkD: "moment de la mort", etkSira: "Chronologie", cizelgeBos: "Touche les événements pour les mettre dans l'ordre.", cizelgeTemizle: "Effacer", erken: "tôt", gec: "tard",
    B: ["{a} arrive en premier, {b} ensuite.", "D'abord {a} entre, puis {b}.", "{a} est déjà là avant {b}."],
    Bp: ["{a} arrive avant l'appel téléphonique.", "{a} est déjà là avant la sonnerie du téléphone.", "{a} : visite avant l'appel téléphonique."],
    pB: ["{a} arrive après l'appel téléphonique.", "Une fois le téléphone raccroché, {a} entre.", "{a} : visite après l'appel téléphonique."],
    Bd: ["{a} arrive avant la mort.", "{a} est déjà là avant l'arrêt de l'horloge.", "{a} : visite avant le moment de la mort."],
    dB: ["{a} arrive après la mort.", "Après l'arrêt de l'horloge, {a} arrive : c'est {a} qui trouve le corps.", "{a} : visite après le moment de la mort."],
    Z: ["{a} arrive, et juste après {b} : personne entre les deux.", "{a} et {b} arrivent l'un après l'autre : {a} d'abord.", "Juste après {a}, {b} entre."],
    Zp: ["{a} arrive, et juste après le téléphone sonne.", "Dès que {a} arrive, l'appel téléphonique a lieu.", "Après {a}, sans personne entre les deux, le téléphone sonne."],
    pZ: ["Juste après l'appel téléphonique, {a} arrive.", "Dès que l'appel se termine, {a} entre.", "Après l'appel téléphonique, {a} est la première personne à arriver."],
    Zd: ["{a} arrive, et juste après l'horloge s'arrête.", "Dès que {a} arrive, la mort survient.", "Après {a}, sans personne entre les deux, la mort survient."],
    dZ: ["Dès que l'horloge s'arrête, {a} arrive.", "Juste après la mort, {a} entre.", "Après la mort, {a} est la première personne à arriver."],
    me: {
      B_a: ["J'arrive en premier, {b} ensuite.", "J'entre ; {b} arrive plus tard.", "J'étais déjà là avant {b}."],
      B_b: ["{a} arrive en premier, moi ensuite.", "D'abord {a} entre, puis moi.", "{a} était là ; j'arrive après."],
      Z_a: ["J'arrive, et juste après {b} : personne entre les deux.", "Je sors, {b} entre aussitôt.", "{b} et moi arrivons l'un après l'autre : moi d'abord."],
      Z_b: ["{a} arrive, et juste après moi : personne entre les deux.", "{a} sort, j'entre aussitôt.", "{a} et moi arrivons l'un après l'autre : {a} d'abord."],
      Bp: ["J'arrive avant l'appel téléphonique.", "J'étais déjà là avant la sonnerie du téléphone.", "Ma visite a lieu avant l'appel téléphonique."],
      pB: ["J'arrive après l'appel téléphonique.", "Une fois le téléphone raccroché, j'entre.", "Ma visite a lieu après l'appel téléphonique."],
      Bd: ["J'arrive avant la mort.", "J'étais déjà là avant l'arrêt de l'horloge.", "Ma visite a lieu avant le moment de la mort."],
      dB: ["J'arrive après la mort.", "J'arrive après l'arrêt de l'horloge.", "Ma visite a lieu après le moment de la mort."],
      Zp: ["J'arrive, et juste après le téléphone sonne.", "Dès que j'arrive, l'appel téléphonique a lieu.", "Après moi, sans personne entre les deux, le téléphone sonne."],
      pZ: ["Juste après l'appel téléphonique, j'arrive.", "Dès que l'appel se termine, j'entre.", "Après l'appel téléphonique, le premier à arriver, c'est moi."],
      Zd: ["J'arrive, et juste après l'horloge s'arrête.", "Dès que j'arrive, la mort survient.", "Après moi, sans personne entre les deux, la mort survient."],
      dZ: ["Dès que l'horloge s'arrête, j'arrive.", "Juste après la mort, j'entre.", "Après la mort, le premier à arriver, c'est moi."]
    },
    kaynak: ["Registre de la porte", "Carnet du veilleur", "Témoin"]
  },
  rozetBilgi: "Badges : {a}/{b}",
  hedefGoster: "Qui est coupable ?",
  ogretA: "Astuce : touche un suspect et lis sa déposition. N'oublie pas la règle : qui ment, qui dit la vérité ?",
  ogretB: "Astuce : remplis le tableau des pièces dans l'onglet Carnet. Celui qui se trouvait dans la pièce du crime à la mort est coupable.",
  ogretC: "Astuce : mets les événements dans l'ordre dans l'onglet Carnet. Le seul visiteur entre l'appel et la mort est coupable.",
  ipucuAcik: "Ton indice gratuit du jour est prêt.", ipucuUcretliNot: "L'indice gratuit du jour est utilisé. Chaque nouvel indice coûte 1 étoile.",
  dilAd: "Français", delilTek: "Preuve", cizelge: "Ordre", odaHarf: "Pièce", hucre: "Case", kapaliBelge: "???", nehir: "Qui est-ce ?", zamanSn: "{n} s", ayarTamam: "Les réglages sont enregistrés.",
  kilitliVaka: "Affaire du jour résolue", arsivNot: "Rejouer les archives n'affecte pas ta série.", sezonDevam: "L'histoire continue…", hikayeBitti: "Tu as résolu toutes les affaires de la chaîne.", ilkAcilis: "Bienvenue, détective.",
  yerIn: "dans « {r} »", dilSec: "Langue", demoBtn: "▶ Voir la démo", nasilBtn: "❓ Comment jouer", hikayeNot: "Les histoires des affaires ne sont pas encore traduites dans cette langue ; elles s'affichent en anglais.",
  harita: "Carte", sandik: "Coffre", album: "Album", susler: "Accessoires", bilgi: "Fiches savoir", ogretmen: "Enseignant / parent", koleksiyon: "Collection",
  yer: {
    liman: ["Jetée", "Hangar de douane", "Cabane de pêcheur", "Phare", "Bureau du port"], otel: ["Hall", "Jardin d'hiver", "Cuisine", "Grenier", "Cave"],
    tiyatro: ["Scène", "Coulisses", "Loge de balcon", "Salle des costumes", "Sous-sol"], muze: ["Salle des sculptures", "Archives", "Jardin", "Atelier de restauration", "Chambre forte"],
    tren: ["Wagon-restaurant", "Wagon-lit", "Locomotive", "Fourgon à bagages", "Wagon postal"], konak: ["Bibliothèque", "Salon", "Serre", "Cave à vin", "Bureau"],
    hastane: ["Salle commune", "Laboratoire", "Jardin", "Pharmacie", "Bureau du directeur"], kabare: ["Bar", "Scène", "Loge", "Terrasse", "Salle des caisses"],
    rasat: ["Coupole", "Bibliothèque", "Laboratoire", "Jardin", "Cave"], gemi: ["Pont", "Cabine", "Salle des machines", "Passerelle", "Cale"],
    carsi: ["Cour", "Salon de thé", "Magasin d'antiquités", "Toit", "Cave"], gazete: ["Salle de rédaction", "Imprimerie", "Archives", "Toit", "Bureau du rédacteur en chef"]
  },
  nh: {
    baslik: "Comment jouer", onceki: "Retour", sonraki: "Suivant", tamam: "Compris", izle: "▶ Voir la démo", sayfa: "{a} / {b}",
    s: [
      { b: "Le but", m: "Chaque jour apporte une affaire. Quelqu'un est mort et <b>un seul</b> suspect est coupable. Lis ce que disent les suspects, étudie les preuves et désigne le coupable.<br>Les affaires forment une <b>chaîne</b> : résoudre l'affaire du jour fait avancer l'histoire demain et allonge ta série. Si tu rates un jour, la série se brise, mais les affaires résolues restent résolues." },
      { b: "Trois onglets", m: "<b>Dépositions</b> — touche un suspect pour lire ce que dit la personne. Avec le bouton de marquage, indique <b>Menteur ?</b>, <b>Honnête ?</b> ou <b>Innocenté</b>.<br><b>Preuves</b> — objets et relevés toujours vrais.<br><b>Carnet</b> — ta zone de travail : une liste, un tableau des pièces ou une chronologie. Rien n'est vérifié tant que tu n'accuses personne." },
      { b: "Affaires de menteurs", m: "Chaque affaire affiche une <b>règle</b> en haut, par exemple « Le coupable ment ; les innocents disent toujours la vérité. » Les paroles d'un menteur sont fausses, celles d'une personne honnête sont vraies.<br><b>Exemple.</b> Ayla : « Berk ment. » · Berk : « Ce n'est pas moi. » · Cem : « Deniz est honnête. » · Deniz : « C'est Ayla ou Cem. »<br><b>1.</b> Une seule personne ment : le coupable.<br><b>2.</b> Si Berk mentait, il serait le coupable, et Deniz serait honnête. Mais Deniz dit « Ayla ou Cem » : contradiction ! Donc Berk est honnête.<br><b>3.</b> Si Berk est honnête, le « Berk ment » d'Ayla est faux : Ayla est la menteuse, donc la coupable. La déclaration de Deniz colle aussi. Affaire résolue." },
      { b: "Affaires d'alibi", m: "Dans les affaires d'<b>alibi</b>, chaque suspect dit où il se trouvait à trois moments. Tous sauf le coupable disent la vérité ; le coupable ment sur le moment clé. À chaque créneau, chaque pièce abritait exactement une personne et personne n'est entré deux fois dans la même pièce.<br><b>Exemple.</b> Pièces : A Salon, B Bureau, C Jardin. La mort a eu lieu à 21:30 en B. Preuves : « 21:00 · Ayla était au Salon », « 21:30 · Berk était au Salon », « 21:30 · Ayla était au Jardin ».<br><b>1.</b> À 21:30, Berk est au Salon et Ayla au Jardin : la seule personne possible en B est Cem.<br><b>2.</b> Cem dit « À 21:30 j'étais au Jardin », mais Ayla y était (une personne par pièce) : Cem ment. Le coupable est Cem." },
      { b: "Affaires de chronologie", m: "Dans les affaires de <b>chronologie</b>, la victime est entendue vivante au téléphone, puis meurt. La SEULE personne venue <b>entre l'appel et la mort</b> est le coupable. Les visites ne se chevauchent jamais.<br><b>Exemple.</b> Preuves : « Berk est venu avant l'appel », « Juste après l'appel, Cem est venu », « Ayla est venue après la mort ».<br><b>1.</b> Ordre : Berk · ☎ appel · Cem · ☠ mort · Ayla.<br><b>2.</b> Seul Cem se trouve entre l'appel et la mort : le coupable est Cem. Dans l'onglet Carnet, tu peux ranger les événements dans cet ordre." },
      { b: "Indices, étoiles, récompenses", m: "Chaque affaire rapporte jusqu'à <b>3 étoiles</b> ; chaque fausse accusation et chaque indice payant coûte 1 étoile (il en reste toujours au moins 1). Tu as un indice gratuit par jour : il désigne une déposition ou une preuve importante, ou innocente quelqu'un.<br>Chaque affaire de l'histoire résolue ouvre une nouvelle pièce de la <b>mosaïque du Confident</b>. Points, grades, badges, carte, coffre d'étoiles, album et accessoires viennent aussi de là." },
      { b: "Erreurs fréquentes", m: "• Croire une déposition sans lire la règle.<br>• Oublier que, selon certaines règles, le coupable peut dire la vérité (« habile fraudeur »).<br>• Accuser avant d'avoir testé toutes les dépositions.<br>• En alibi : oublier qu'une pièce ne contient qu'une personne à la fois.<br>• En chronologie : oublier que l'appel et la mort sont des événements à placer dans l'ordre.<br>Une fausse accusation ne termine pas l'affaire : la personne est innocentée et tu continues ; cela coûte seulement une étoile." }
    ]
  },
  demo: {
    oner: { b: "Envie d'une courte démo ?", m: "Le détective résout une affaire tout seul et explique chaque étape. Cela dure environ une minute.", izle: "▶ Voir la démo", atla: "Pas maintenant" },
    baslik: "Affaire de démo : La petite jetée", atla: "Passer ▶▶", tekrar: "↻ Revoir", bitir: "Commencer à jouer", izliyor: "Démo en cours — tu n'as rien à toucher",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Pêcheur", "Gardien de phare", "Matelot", "Porteur"], kurban: "Capitaine Rey|chef de jetée", itiraf: "Ayla a appris que le capitaine avait remarqué sa cargaison de contrebande, et l'a poussé de la jetée.", kanca: "Affaire de démo : rien n'est écrit dans ta vraie progression.",
    d: [
      "Bienvenue ! Résolvons ensemble une petite affaire. Le détective touchera tout seul ; toi, tu regardes et tu apprends.",
      "D'abord la règle : le coupable ment, tous les autres disent la vérité. Donc exactement une personne ment.",
      "Ayla dit : « Berk ment. » Gardons cela en tête.",
      "Berk dit : « Ce n'est pas moi. »",
      "Deniz dit : « C'est Ayla ou Cem. »",
      "Testons une idée : supposons que Berk soit le menteur. Alors Berk est le coupable et Deniz est honnête. Mais Deniz dit que le coupable est Ayla ou Cem, pas Berk. Contradiction !",
      "Donc Berk n'est pas le menteur. On le marque « Honnête ».",
      "Si Berk est honnête, le « Berk ment » d'Ayla est faux. Celui qui dit une chose fausse est un menteur, et le menteur est le coupable.",
      "On marque Ayla « Menteur ».",
      "Vérifions avec Deniz : « Ayla ou Cem » est vrai, puisque c'est Ayla. Tout concorde.",
      "Tout concorde, alors on accuse Ayla. N'accuse que si tu es sûr : une fausse accusation coûte une étoile.",
      "Oui, arrêter !",
      "Affaire classée ! Voilà comment fonctionnent les affaires de menteurs. Les affaires d'alibi et de chronologie sont expliquées dans « Comment jouer »."
    ]
  },
  bal: {
    kural: "Voici la règle de l'affaire. Tout en dépend.", sup: "Touche un suspect pour entendre sa déposition.", sek: "Change d'onglet pour voir les preuves et ton carnet.",
    isaret: "Marque ce que tu penses : Menteur ?, Honnête ? ou Innocenté.", sucla: "Sûr ? Touche ACCUSER. Une fausse accusation coûte une étoile.", ip: "Bloqué ? Un indice par jour est gratuit.", tamam: "Compris", sonraki: "Suivant"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Port de brume", tema1: "Le Sceau bleu", tema2: "Le Confident",
    setA: "Mosaïque du Confident", setB: "Lieux", setC: "Sac de preuves",
    mozParca: "Pièce de mosaïque {n}",
    mek: { liman: "Port", otel: "Hôtel", tiyatro: "Théâtre", muze: "Musée", tren: "Train de nuit", konak: "Manoir", hastane: "Hôpital", kabare: "Cabaret", rasat: "Observatoire", gemi: "Navire", carsi: "Bazar", gazete: "Journal" },
    kan: { sigara: "Mégot", gozluk: "Verre de lunettes brisé", sapka: "Fibre de chapeau", atki: "Fil d'écharpe", telefon: "Téléphone qui sonne", saat: "Horloge arrêtée", anahtar: "Vieille clé", defter: "Registre scellé" },
    yuvaSapka: "Chapeau", yuvaGozluk: "Lunettes", yuvaAtki: "Écharpe", yuvaEl: "Main",
    sus: { fotr: "Feutre", kasket: "Casquette", gozluk: "Lunettes rondes", atki: "Écharpe rouge", buyutec: "Loupe", defter: "Carnet" },
    rozetBilgi: "Tu gagnes ces badges en résolvant des affaires.",
    kart: {
      A: { b: "Logique du menteur", m: "Si une règle dit « exactement une personne ment », teste chaque déposition avec « et si elle était vraie ? ». Si cela mène à une contradiction, la déposition est un mensonge.", q: "D'après la règle, seul le coupable ment. Quelqu'un dit « c'est moi », mais cette affirmation contredit les autres dépositions vraies. Que conclure ?", o: ["L'affirmation est vraie", "L'affirmation est un mensonge ; le menteur est le coupable", "La règle est fausse"] },
      B: { b: "Tableau d'alibi", m: "Chaque pièce contient exactement une personne à chaque créneau. Dès qu'une case est connue, les autres possibilités de sa ligne et de sa colonne sont éliminées.", q: "À 21:30, Berk est au Salon et Ayla au Jardin. Qui peut être au Bureau ?", o: ["Berk", "Ayla", "La personne restante"] },
      C: { b: "Chronologie", m: "En ordonnant les événements, « juste après » signifie que personne n'est venu entre les deux.", q: "Le téléphone a sonné, juste après Cem est venu, puis la mort est survenue. Qui se trouve entre l'appel et la mort ?", o: ["Cem", "La personne venue avant Cem", "La personne venue après la mort"] },
      celiski: { b: "Contradiction", m: "Si deux déclarations ne peuvent pas être vraies en même temps, au moins l'une est un mensonge. Repérer une contradiction est le chemin le plus court vers le menteur.", q: "« Berk est honnête » et « Berk ment » peuvent-ils être vrais en même temps ?", o: ["Oui", "Non", "Parfois"] },
      eleme: { b: "Élimination", m: "Écarte ceux qui sont sûrement innocents ; plus les options diminuent, plus la réponse devient claire.", q: "Tu as innocenté avec certitude trois des quatre suspects. Que fais-tu ?", o: ["Je remélange tout le monde", "J'accuse la personne restante", "J'abandonne l'affaire"] },
      defter: { b: "Prendre des notes", m: "Écrire ce que tu sais libère l'esprit. Les affaires difficiles ne sont que la somme de petites notes.", q: "À quoi sert l'onglet Carnet ?", o: ["À organiser mes propres notes", "À trouver le résultat automatiquement", "À gagner des points"] },
      delil: { b: "Preuve et déposition", m: "Les preuves sont toujours vraies ; les dépositions dépendent de la règle. Commence par les preuves, puis passe aux dépositions.", q: "Qu'est-ce qui est toujours vrai ?", o: ["Toute déposition", "Les preuves", "Les paroles du coupable"] },
      kontrol: { b: "Double vérification", m: "Quand tu arrives à une conclusion, relis toutes les dépositions à la lumière de celle-ci. Si une seule ne colle pas, repense tout.", q: "Que dois-tu faire après avoir trouvé ton coupable ?", o: ["J'accuse tout de suite", "Je vérifie que toutes les dépositions concordent", "Je prends encore un indice"] },
      sabir: { b: "Patience", m: "Une fausse accusation ne termine pas la partie mais coûte une étoile. Au lieu de te précipiter, vérifie encore une fois.", q: "Que se passe-t-il après une fausse accusation ?", o: ["L'affaire se termine", "La personne est innocentée et 1 étoile est perdue", "Rien"] }
    }
  }
};
