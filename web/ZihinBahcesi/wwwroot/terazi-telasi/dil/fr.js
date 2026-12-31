"use strict";
// Terazi Telaşı · Français
DILLER.fr = {
  ad: "Balance en folie", baslik: "BALANCE EN FOLIE", ana: "Accueil", dur: "Pause", kapat: "Fermer", tamam: "D'accord",
  hud: { puan: "SCORE", yuk: "CHARGE", tam: "PARFAIT", carpan: "SÉRIE", sinir: "LIMITE {n}", siradaki: "À VENIR", fark: "ÉCART", gozAt: "Coup d'œil" },
  yan: { sol: "gauche", sag: "droite", solB: "GAUCHE", sagB: "DROITE", hizli: "Chute rapide" },
  bolumAd: "Niveau {n}", yukNo: "{a}/{b}",
  menu: {
    oyna: "Jouer", devam: "Niveau {n}", gunluk: "Énigme du jour", gunlukAlt: "Les mêmes charges pour tous aujourd'hui", gunlukBitti: "Résolue aujourd'hui ✓ · {a}/{b}", gunlukBittiKisa: "Résolue aujourd'hui ✓",
    sonsuz: "Balance sans fin", sonsuzAlt: "Continue jusqu'à la chute", nasil: "Comment jouer ?", demo: "Regarder une partie d'exemple", ayarlar: "Réglages",
    rekor: "Record : {n}", damgalar: "⭐ {a} · 🏁 {b} · 👑 {k}", ilerleme: "{a}/{b} niv."
  },
  oyun: {
    hazir: "Prêt !", basla: "C'est parti !", hedef: "Objectif : {n} équilibres parfaits", tam: "Équilibre parfait !", tamX: "Équilibre parfait ×{n}", kilPayi: "De justesse !", donus: "Grand retour !", gec: "Trop tard",
    tehlike: "Attention ! Tu es à la limite", zincirBitti: "Série rompue", dalga: "Vague {n}", sonBolge: "Plus que {n} charges !", sonYuk: "Dernière charge !", gunEtiket: "Énigme du jour", sonsuzEtiket: "Balance sans fin",
    onKarar: "Charge suivante : {yan}", gizliFark: "Écart caché", daraldi: "Limite réduite : {n}", genisledi: "Limite élargie : {n}", cevir: "Tiens ton téléphone à la verticale"
  },
  kurgu: { ayni: "Manche rythmée : toujours le même nombre", merdiven: "Escalier : 1 + 2 = 3", yagmur: "Pluie de ballons" },
  gorev: { baslik: "Mission", hizli5: "Fais au moins 5 chutes rapides", zincir3: "Monte une série ×3", sinirsiz: "Termine sans jamais toucher la limite", sonTam: "Termine en équilibre parfait", tamam: "Mission réussie ! +1 ⭐", olmadi: "Mission manquée cette fois" },
  ipucu: { iri: "D'abord, un plateau doit peser au moins {k} de plus", tekerlek: "→ {n}" },
  ar: {
    sahne: "Balance", durumSol: "Écart {n}, la gauche est plus lourde", durumSag: "Écart {n}, la droite est plus lourde", durumDenge: "En équilibre", dusen: "Charge en chute : {deger}, vers le plateau de {yan}",
    agirlik: "poids {n}", iri: "poids géant {n}", balon: "ballon moins {n}", ikiz: "jumeaux {a} et {b}", solTus: "Envoyer sur le plateau gauche", sagTus: "Envoyer sur le plateau droit", fitil: "Temps de série"
  },
  sonuc: {
    bolumTamam: "Niveau terminé !", devrildi: "La balance a basculé !", birFark: "Basculée d'un seul point !", sonKalan: "Il ne restait que {n} charges !", hedefKaldi: "Il manquait {n} pour l'objectif !", gunTamam: "Énigme du jour résolue !",
    sonsuzBitti: "La balance a basculé", mukemmel: "Fin parfaite !", kusursuz: "Sans faute ! Tu as atteint le meilleur score possible", puan: "Score", tam: "Équilibres parfaits", tamEniyi: "{a} / maximum {b}",
    eniyiNot: "Meilleur : ce qui est possible en connaissant toute la suite.", zincirEn: "Plus longue série", kilPayi: "De justesse", yuk: "Charges posées", dalga: "Vague", yildiz: "Étoiles", yeniRekor: "Nouveau record !", bolumRekor: "Nouveau record du niveau !",
    yildizaKalan: "Encore {k} équilibres parfaits pour {n} étoiles", otopsiDiger: "Si {deger} était allé sur le plateau de {yan}, l'écart serait de {n}", otopsiAsil: "La vraie erreur était la charge {k} : {deger} devait aller sur le plateau de {yan}",
    otopsiGec: "Trop tard : {deger} avait déjà franchi la ligne.", otopsiKacan: "À la charge {k}, envoyer {deger} sur le plateau de {yan} donnait un équilibre parfait de plus", farkIzi: "Trace de l'écart : {iz}", enIyi: "Meilleur : {a} (−{b})", enIyiDalga: "Meilleure vague : {n}", oncekiEn: "Record précédent : {n}",
    ilkYildiz: "Les étoiles montrent à quel point tu t'es approché du meilleur résultat possible.", ilkGunluk: "Chaque jour, une énigme du jour propose les mêmes charges à tout le monde.",
    tekrar: "Réessayer", ucIcin: "Rejouer pour 3 étoiles", sonraki: "Niveau suivant", yenidenOyna: "Rejouer", menu: "Menu", harita: "Carte", paylas: "Partager", gonder: "Envoyer à un ami",
    gunZaten: "Ton premier essai est enregistré ; ton meilleur aussi", gunDeneme: "Essais : {n}"
  },
  paylas: { ilk: "Premier essai {a}/{b}", eniyi: "meilleur {a}/{b}" },
  yeni: {
    iri: "Nouveau : poids géant ! Impossible de le poser sur une balance vide. Alourdis d'abord l'autre plateau, puis envoie le géant du côté léger.",
    balon: "Nouveau : ballon ! Il allège le plateau auquel il est attaché. Un ballon −3 retire 3 à ce plateau.",
    tek: "Nouveau : brouillard ! Désormais tu ne vois que la prochaine charge.",
    gizli: "Nouveau : le nombre de l'écart est caché ! Garde l'écart en tête ; l'inclinaison du fléau t'aide. Avec 👁 tu peux jeter un coup d'œil une fois par manche.",
    ikiz: "Nouveau : poids jumeaux ! Le plus grand va du côté touché, le plus petit de l'autre. Leur effet est la différence des deux.",
    anladim: "Compris"
  },
  ogr: {
    baslik: "Comment jouer ?", adim: "Étape {a}/{b}", ileri: "Suivant", geri: "Retour", bitir: "Commencer", atla: "Passer", izle: "Voir un exemple",
    s: [
      { b: "Garde la balance en équilibre", m: "Des charges numérotées tombent d'en haut. Envoie chacune sur le plateau gauche ou droit pour que la balance ne bascule pas." },
      { b: "Touche pour choisir le côté", m: "Touche la moitié gauche de l'écran et la charge part à gauche ; la moitié droite, et elle part à droite. Sans toucher, elle tombe du côté où elle est apparue." },
      { b: "La ligne de verrouillage", m: "Quand la charge franchit la ligne fine, son côté est verrouillé. Décide avant la ligne. Touche encore le même côté et la charge descend aussitôt." },
      { b: "Écart, limite et objectif", m: "Le nombre au centre est l'écart entre les deux plateaux. S'il dépasse la limite, la balance bascule. Pour réussir la manche, atteins l'objectif d'équilibres parfaits." },
      { b: "Équilibre parfait", m: "Quand l'écart tombe à zéro, les plateaux se vident et les points pleuvent. Le but n'est pas seulement de tenir, mais de revenir souvent à zéro." },
      { b: "Série et étoiles", m: "Enchaîne les équilibres parfaits pour faire grimper le multiplicateur ; les chutes rapides n'usent pas la série. Plus tu approches du meilleur possible, plus tu gagnes d'étoiles." },
      { b: "Regarde plus loin", m: "Les charges à venir s'affichent en haut. Prévois à l'avance. Chaque jour, une énigme identique pour tous t'attend." }
    ]
  },
  demo: {
    baslik: "Partie d'exemple", atla: "Passer", tekrar: "Revoir", oyna: "À toi de jouer",
    d1: "Un 3 tombe. Envoyons-le à gauche : écart 3, la gauche est plus lourde.", d2: "Ensuite vient un 2. À droite : l'écart descend à 1.", d3: "Le 1 va à droite : écart zéro. Équilibre parfait ! Les plateaux sont vides.",
    d4: "4 à gauche, puis 4 à droite : encore un équilibre parfait. Multiplicateur ×2 !", d5: "5 à gauche, et le 1 aussi : écart 6. Nous sommes à la limite, la balance grince !",
    d6: "Ensuite vient un 6. Envoyé à droite, il annule l'écart : grand retour !", d7: "Un deuxième toucher du même côté fait descendre la charge aussitôt.", d8: "La dernière charge ramène l'écart à zéro : fin parfaite. À ton tour maintenant !"
  },
  balon: {
    b1: "Touche à gauche ou à droite : la charge va sur ce plateau.", b5: "Envoie le même nombre sur l'autre plateau.", b2: "Écart zéro ! Les plateaux sont vides, les points sont à toi.",
    b3: "Tu approches de la limite. Envoie la prochaine charge sur le plateau le plus léger.", b4: "Une charge passée sous la ligne ne change plus de côté. Touche plus tôt.",
    b6: "Des équilibres parfaits à la suite : le multiplicateur grimpe !", b7: "Les charges à venir sont en haut. Prévois à l'avance.", hz: "Ton choix est fait ? Lâche vite avec ▼ pour des points bonus.", ok: "Pendant qu'une charge tombe, tu peux déjà choisir le côté de la suivante."
  },
  ay: {
    baslik: "Réglages", ses: "Son", tit: "Vibration", hiz: "Vitesse de chute", hizTam: "Normale", hiz75: "Lente", hiz60: "Très lente", hizNot: "À vitesse lente, les étoiles restent les mêmes.",
    tus: "Boutons à l'écran", dil: "Langue", erisim: "Accessibilité", acik: "Activé", kapali: "Désactivé", tuslar: "Clavier : ← → côté, ↓ ou Espace chute rapide, G coup d'œil, P pause, R recommencer"
  },
  duraklat: { baslik: "En pause", devam: "Reprendre", yeniden: "Recommencer", menu: "Retour au menu", sayim: "{n}" },
  rozetAd: { tam50: "Équilibriste", tam500: "Maître de l'équilibre", zincir3: "Série de trois", zincir5: "Série de cinq", kilpayi: "De justesse", sontam: "Fin nette", kusursuz: "Sans faute", iri: "Porteur de rochers", balon: "Chasseur de ballons", gizli: "Bonne mémoire", sonsuz: "Balance sans fin", usta: "Maître de la balance" },
  rozetAlt: {
    tam50: "Réalise 50 équilibres parfaits.", tam500: "Réalise 500 équilibres parfaits.", zincir3: "Monte une série de 3.", zincir5: "Monte une série de 5.", kilpayi: "Tiens 10 fois à la limite.", sontam: "Termine 10 manches en équilibre parfait.",
    kusursuz: "Atteins le meilleur possible dans 5 manches.", iri: "Termine 10 manches avec des poids géants.", balon: "Termine 10 manches avec des ballons.", gizli: "Termine 10 manches avec l'écart caché.", sonsuz: "Atteins la vague 8 sur la balance sans fin.", usta: "Termine les 100 niveaux."
  },
  cek: {
    maskot: "Plateau", yildiz: "Étoile", hesap: "Calcul mental", hafiza: "Mémorisation", hiz: "Vitesse",
    bolge: ["Étal du marché", "Foire aux ballons", "Quai brumeux", "Atelier du joaillier", "Tour des Jumeaux"],
    set: { yuk: "Charges", olcu: "Instruments de mesure" },
    oge: { y0: "Pomme", y1: "Brique", y2: "Rocher", y3: "Boulon", y4: "Sac à dos", y5: "Haltère", o0: "Balance", o1: "Règle", o2: "Chronomètre", o3: "Thermomètre", o4: "Boussole", o5: "Cuillère doseuse" },
    yuva: { sapka: "Chapeau", gozluk: "Lunettes", fular: "Foulard" },
    sus: { sapka1: "Haut-de-forme", sapka2: "Couronne", gozluk1: "Lunettes noires", gozluk2: "Lunettes de savant", fular1: "Écharpe", fular2: "Médaille" },
    kart: [
      { b: "Qu'est-ce que l'équilibre ?", m: "Une balance est en équilibre quand les deux plateaux portent le même total. Une équation fonctionne pareil : les deux côtés du signe égal ont la même valeur.", h: "Balançoire à bascule, balance de cuisine, équations.", q: "Il y a 5 à gauche et 2 à droite. Combien ajouter à droite pour équilibrer ?", s: ["2", "3", "5"] },
      { b: "Calculer l'écart", m: "L'écart, c'est ce qui reste quand on retire le plus petit nombre du plus grand. Si tu connais l'écart, tu sais quelle charge rétablit l'équilibre.", h: "Rendre la monnaie, écart de score, différence de température.", q: "Il y a 7 à gauche et 4 à droite. Quel est l'écart ?", s: ["3", "4", "11"] },
      { b: "Préparer d'abord", m: "Un poids géant fait basculer une balance vide. Alourdis d'abord l'autre plateau et la charge géante redresse la balance. C'est cela, planifier.", h: "Préparer un coup aux échecs, répartir un sac lourd sur les deux épaules.", q: "Limite 6, charge géante 8. Combien doit peser l'autre plateau au minimum ?", s: ["0", "1", "2"] },
      { b: "Nombres négatifs", m: "Un ballon est le contraire d'une charge : il retire du plateau où il est attaché. Ajouter moins 3 revient à enlever 3.", h: "Températures sous zéro, dettes, étages en sous-sol.", q: "L'écart est de 4 à gauche. On attache un ballon −3 au plateau gauche. Quel est l'écart ?", s: ["7", "1", "3"] },
      { b: "Regarder plus loin", m: "Voir ce qui arrive aide à décider. Si tu vois peu de choses, garder la balance au milieu est le plus sûr.", h: "Anticiper le feu rouge plus loin sur la route, la météo.", q: "Si tu ne vois pas la prochaine charge, quelle est la façon la plus sûre de jouer ?", s: ["Garder un petit écart", "Agrandir l'écart", "Ne jamais toucher"] },
      { b: "Garder en tête", m: "Si le nombre est caché, mets l'écart à jour toi-même à chaque charge : ajoute ou retire, et retiens le résultat.", h: "Retenir le total pendant les courses, compter le score d'un jeu.", q: "L'écart était de 2 et 3 de plus sont posés du côté lourd. Quel est le nouvel écart ?", s: ["1", "3", "5"] },
      { b: "Différence de deux nombres", m: "Avec des poids jumeaux, les deux plateaux reçoivent une charge en même temps. Seule leur différence compte : 9 et 6 valent un 3 tout seul.", h: "Différence de buts entre deux équipes, recettes et dépenses.", q: "Jumeaux 8 et 5. Si le plus grand va à gauche, de combien l'écart augmente-t-il à gauche ?", s: ["13", "3", "5"] }
    ]
  }
};
