"use strict";
DILLER.fr = {
  ad: "Trois Secondes", baslik: "TROIS SECONDES", ana: "Accueil", dur: "Pause",
  puan: "SCORE", tur: "TOUR", seri: "SÉRIE", can: "VIES", sure: "Temps",
  oyna: "Jouer", gunluk: "Partie du jour", gunlukAlt: "Aujourd'hui, mêmes règles pour tous", serbest: "Partie libre",
  nasil: "Comment jouer ?", rozetler: "Badges", ayarlar: "Réglages", menu: "Menu", kapat: "Fermer", devam: "Reprendre", yeniden: "Recommencer", bitir: "Terminer la partie",
  rekor: "Record", gunSeri: "{n} jours d'affilée", gunSeriYok: "Série : joue la partie du jour", hafta: "Cette semaine (sur cet appareil)", haftaBos: "Aucune partie pour l'instant. Ton premier score apparaîtra ici.",
  altyazi: "Tu as trois secondes par tour. Les règles s'accumulent : n'oublie pas les anciennes !",
  klavye: "Clavier : 1–6 cases · Espace : PASSER · P : pause",
  yeniKural: "NOUVELLE RÈGLE", anladim: "Compris", hazir: "Touche quand tu es prêt. Le temps ne court pas encore.",
  atla: "PASSER", duraklatildi: "En pause",
  bitti: "Partie terminée", skor: "Score", yeniRekor: "Nouveau record !", rekoraKaldi: "Encore {n} points pour le record", turSayisi: "Tours", isabet: "Précision", enSeri: "Plus longue série",
  gunRekor: "Meilleur score du jour : {n}", yarin: "La partie du jour change chaque jour. Série : {n} jours.", tekrar: "Rejouer", yeniRozet: "Nouveau badge", haftaSira: "Tu es {n}ᵉ cette semaine",
  nedenYanlis: "Faux", nedenSure: "Temps écoulé", dogruSuydu: "Voilà la bonne réponse",
  ses: "Son", muzik: "Musique", dil: "Langue", acik: "Activé", kapali: "Désactivé", otomatik: "Auto", az: "Moins d'animations", azAlt: "Supprime les secousses et les flashs.", desen: "Motifs de couleur", desenAlt: "Ajoute des motifs aux couleurs pour le daltonisme.", tema: "Thème", kilitli: "Se débloque à {n} points",
  temalar: { gece: "Nuit", neon: "Néon", gunbatimi: "Coucher de soleil" },
  renkler: ["Rouge", "Bleu", "Vert", "Jaune", "Violet"], renkYe: ["le rouge", "le bleu", "le vert", "le jaune", "le violet"],
  sekiller: ["Cercle", "Carré", "Triangle", "Losange"], sekilYe: ["les cercles", "les carrés", "les triangles", "les losanges"],
  kisa: { banRenk: "Pas de {a}", banSekil: "Pas de {a}", cift: "Pairs seulement", tek: "Impairs seulement", enBuyuk: "Le plus grand", enKucuk: "Le plus petit", ayna: "Miroir", atla: "Sinon PASSER" },
  uzun: {
    banRenk: "Ne touche pas {a} !", banSekil: "Ne touche pas {a} !", cift: "Touche seulement les nombres PAIRS.", tek: "Touche seulement les nombres IMPAIRS.",
    enBuyuk: "Parmi les cases restantes, choisis le PLUS GRAND nombre.", enKucuk: "Parmi les cases restantes, choisis le PLUS PETIT nombre.",
    ayna: "MIROIR ! Tes touches sont inversées à l'horizontale : touche la case du côté opposé à la cible.", atla: "Si aucune case ne convient, appuie sur PASSER."
  },
  rozetAd: { ilk: "Premier pas", p100: "Centaine", p500: "Cinq cents", p1000: "Millier", p2500: "Maître", kombo10: "Série 10", kombo25: "Série 25", tur10: "Dix tours", tur25: "Vingt-cinq tours", tur40: "Quarante tours", kural8: "Seigneur des règles", gunluk1: "Joueur du jour", seri3: "3 jours d'affilée", seri7: "7 jours d'affilée", ayna: "Maître du miroir", atla: "Bon passage", kusursuz: "Sans faute" },
  rozetAlt: { ilk: "Termine ta première partie.", p100: "Fais 100 points en une partie.", p500: "Fais 500 points en une partie.", p1000: "Fais 1000 points en une partie.", p2500: "Fais 2500 points en une partie.", kombo10: "10 bonnes réponses d'affilée.", kombo25: "25 bonnes réponses d'affilée.", tur10: "Tiens 10 tours.", tur25: "Tiens 25 tours.", tur40: "Tiens 40 tours.", kural8: "Joue avec les huit règles actives (tour 36).", gunluk1: "Termine une fois la partie du jour.", seri3: "Joue la partie du jour 3 jours d'affilée.", seri7: "Joue la partie du jour 7 jours d'affilée.", ayna: "10 bonnes réponses avec le Miroir actif.", atla: "5 bonnes réponses avec PASSER.", kusursuz: "Joue au moins 15 tours sans erreur, puis termine la partie." },
  izle: "Voir une partie exemple", tekrarIzle: "Revoir", demoAtla: "Passer", ileri: "Suivant", onceki: "Retour", adim: "{a}/{b}", basla: "Commencer à jouer",
  ilkOneri: "Première fois ? Regarde une partie exemple en 30 secondes.", simdiDegil: "Pas maintenant", demoEtiket: "PARTIE EXEMPLE", digerAyar: "Autres réglages", izliyorsun: "Partie exemple : rien n'est enregistré.",
  adimB: ["Objectif", "Trois secondes", "Une seule bonne case", "Les règles s'accumulent", "Huit règles", "Multiplicateur", "Vies", "PASSER et MIROIR", "Conseils et erreurs fréquentes"],
  adimM: [
    "Ton objectif : tenir le plus de tours possible et atteindre le meilleur score.",
    "Tu as trois secondes par tour. La barre du haut diminue ; touche avant qu'elle soit vide.",
    "À chaque tour, une SEULE case est la bonne. Lis les règles, trouve-la et touche-la.",
    "Tous les 5 tours, une nouvelle règle arrive. Les anciennes restent valables : pense à toutes ensemble !",
    "Les huit règles sont montrées ci-dessous. Le cadre vert est la bonne case, la croix est fausse.",
    "Chaque série de 5 bonnes réponses augmente ton multiplicateur (jusqu'à ×5). Une erreur le remet à zéro.",
    "Tu as 3 vies. Une mauvaise case ou un temps écoulé en enlève une. À zéro, la partie est finie.",
    "PASSER : appuie dessus si aucune case ne respecte les règles. MIROIR : tes touches sont inversées à l'horizontale.",
    "Conseil : élimine d'abord les cases interdites, puis choisis la plus grande/petite. Erreurs fréquentes : oublier une ancienne règle, oublier le Miroir, toucher dans la précipitation."
  ],
  ornek: { banRenk: "Rouge interdit : touche la bleue.", banSekil: "Cercle interdit : touche le carré.", cift: "Pairs seulement : touche le 4.", tek: "Impairs seulement : touche le 5.", enBuyuk: "Le plus grand des restants : 9.", enKucuk: "Le plus petit des restants : 3.", ayna: "La bonne case est à gauche ; touche celle de droite.", atla: "Aucune ne convient : PASSER !" },
  dm: [
    "Ceci est une partie exemple. Regarde simplement : rien n'est enregistré.",
    "Tu as 3 secondes par tour. La barre du haut diminue.",
    "Lis la règle : « {k} »",
    "Une seule case respecte la règle. On la touche !",
    "Juste ! Plus il reste de temps, plus il y a de points.",
    "Une nouvelle règle est arrivée : « {k} » Les anciennes restent valables !",
    "Les bonnes réponses d'affilée augmentent le multiplicateur.",
    "Aucune case ne convient. Dans ce cas, on appuie sur PASSER !",
    "Tu es prêt ! À toi de jouer."
  ],
  bal: ["Lis la règle et touche l'unique case qui convient. Avant la fin de la barre !", "Une mauvaise touche coûte une vie. Pas de précipitation, relis la règle.", "Les bonnes réponses d'affilée augmentent le multiplicateur !", "Une nouvelle règle est arrivée : n'oublie pas les anciennes !"],
  cek: {
    parilti: "Étincelle", refleks: "Réflexe", maskot: "Pixie",
    bolge: ["Rue du Départ", "Place des Couleurs", "Atelier des Formes", "Salle des Miroirs", "Tunnel de Vitesse", "Tour des Trois Secondes"],
    set: { renk: "Pierres de couleur", sekil: "Collection de formes" },
    oge: { r0: "Pierre rouge", r1: "Pierre bleue", r2: "Pierre verte", r3: "Pierre jaune", r4: "Pierre violette", s0: "Cercle", s1: "Carré", s2: "Triangle", s3: "Losange", s4: "Horloge" },
    yuva: { sapka: "Chapeau", gozluk: "Lunettes", fular: "Écharpe" },
    sus: { sapka1: "Chapeau rouge", sapka2: "Chapeau couronne", gozluk1: "Lunettes de soleil", gozluk2: "Lunettes étoilées", fular1: "Écharpe bleue", fular2: "Écharpe dorée" },
    kart: [
      { b: "Temps de réaction", m: "Ton œil voit quelque chose, ton cerveau décide, ton doigt bouge. Ce trajet dure environ un quart de seconde.", h: "Freiner en voiture en dépend.", q: "Que montre le temps de réaction ?", s: ["La rapidité avec laquelle tu réagis à ce que tu vois", "Ta force", "Ta taille"] },
      { b: "Mémoire à court terme", m: "Ton cerveau peut garder quelques choses en tête en même temps. La plupart des gens en retiennent environ 4 à 7 à la fois.", h: "Tu retiens un numéro de téléphone jusqu'à ce que tu l'aies noté.", q: "À quoi sert la mémoire à court terme ?", s: ["À garder quelque chose en tête un court instant", "À rêver pendant le sommeil", "À manger"] },
      { b: "Nombres pairs et impairs", m: "Les nombres divisibles par 2 sont pairs : 2, 4, 6, 8. Les autres sont impairs : 1, 3, 5, 7, 9.", h: "Dans une rue, les numéros des maisons sont pairs d'un côté et impairs de l'autre.", q: "Lequel est un nombre pair ?", s: ["7", "8", "9"] },
      { b: "Miroir et gauche-droite", m: "Dans un miroir, ta main droite apparaît à gauche. Le cerveau ralentit un peu quand il doit inverser ce qu'il connaît.", h: "En te coiffant devant un miroir, tu fais attention à ta main.", q: "Dans le reflet, de quel côté apparaît ta main droite ?", s: ["À gauche", "À droite", "D'aucun côté"] },
      { b: "Se tromper", m: "Se tromper fait partie de l'apprentissage. Respirer et bien regarder donne plus de bonnes réponses que se précipiter.", h: "En apprenant le vélo, tu tombes et tu réessaies.", q: "Qu'est-ce qui aide après une erreur ?", s: ["Abandonner tout de suite", "Réessayer", "Quitter le jeu"] },
      { b: "Repose tes yeux", m: "Regarder longtemps un écran fatigue les yeux. Regarder au loin de temps en temps les repose.", h: "Regarder les arbres par la fenêtre fait du bien.", q: "Que faire quand les yeux sont fatigués ?", s: ["Regarder l'écran de plus près", "Regarder au loin un moment", "Mettre l'écran très lumineux"] }
    ]
  }
};
