"use strict";
DILLER.es = {
  ad: "Tres Segundos", baslik: "TRES SEGUNDOS", ana: "Inicio", dur: "Pausa",
  puan: "PUNTOS", tur: "RONDA", seri: "RACHA", can: "VIDAS", sure: "Tiempo",
  oyna: "Jugar", gunluk: "Partida del día", gunlukAlt: "Hoy las mismas reglas para todos", serbest: "Partida libre",
  nasil: "Cómo se juega", rozetler: "Insignias", ayarlar: "Ajustes", menu: "Menú", kapat: "Cerrar", devam: "Continuar", yeniden: "Reiniciar", bitir: "Terminar partida",
  rekor: "Récord", gunSeri: "{n} días seguidos", gunSeriYok: "Racha: juega la partida del día", hafta: "Esta semana (en este dispositivo)", haftaBos: "Aún no hay partidas. Tu primera puntuación aparecerá aquí.",
  altyazi: "Tienes tres segundos por ronda. Las reglas se acumulan: ¡no olvides las antiguas!",
  klavye: "Teclado: 1–6 casillas · Espacio: SALTAR · P: pausa",
  yeniKural: "NUEVA REGLA", anladim: "Entendido", hazir: "Toca cuando estés listo. El tiempo aún no corre.",
  atla: "SALTAR", duraklatildi: "En pausa",
  bitti: "Fin de la partida", skor: "Puntos", yeniRekor: "¡Nuevo récord!", rekoraKaldi: "Faltan {n} puntos para tu récord", turSayisi: "Rondas", isabet: "Aciertos", enSeri: "Mejor racha",
  gunRekor: "Mejor de hoy: {n}", yarin: "La partida del día cambia cada día. Racha: {n} días.", tekrar: "Otra vez", yeniRozet: "Nueva insignia", haftaSira: "Eres el n.º {n} esta semana",
  nedenYanlis: "Error", nedenSure: "Se acabó el tiempo", dogruSuydu: "Esta era la correcta",
  ses: "Sonido", muzik: "Música", dil: "Idioma", acik: "Sí", kapali: "No", otomatik: "Auto", az: "Menos movimiento", azAlt: "Quita sacudidas y destellos.", desen: "Patrones de color", desenAlt: "Añade patrones a los colores para el daltonismo.", tema: "Tema", kilitli: "Se desbloquea con {n} puntos",
  temalar: { gece: "Noche", neon: "Neón", gunbatimi: "Atardecer" },
  renkler: ["Rojo", "Azul", "Verde", "Amarillo", "Morado"], renkYe: ["el rojo", "el azul", "el verde", "el amarillo", "el morado"],
  sekiller: ["Círculo", "Cuadrado", "Triángulo", "Rombo"], sekilYe: ["los círculos", "los cuadrados", "los triángulos", "los rombos"],
  kisa: { banRenk: "Sin {a}", banSekil: "Sin {a}", cift: "Solo pares", tek: "Solo impares", enBuyuk: "El mayor", enKucuk: "El menor", ayna: "Espejo", atla: "Si no, SALTAR" },
  uzun: {
    banRenk: "¡No toques {a}!", banSekil: "¡No toques {a}!", cift: "Toca solo los números PARES.", tek: "Toca solo los números IMPARES.",
    enBuyuk: "Entre las que quedan, elige el número MAYOR.", enKucuk: "Entre las que quedan, elige el número MENOR.",
    ayna: "¡ESPEJO! Tus toques se invierten en horizontal: toca la casilla del lado opuesto al objetivo.", atla: "Si ninguna casilla sirve, pulsa SALTAR."
  },
  rozetAd: { ilk: "Primer paso", p100: "Centenar", p500: "Quinientos", p1000: "Millar", p2500: "Maestro", kombo10: "Racha 10", kombo25: "Racha 25", tur10: "Diez rondas", tur25: "Veinticinco rondas", tur40: "Cuarenta rondas", kural8: "Señor de las reglas", gunluk1: "Jugador del día", seri3: "3 días seguidos", seri7: "7 días seguidos", ayna: "Maestro del espejo", atla: "Salto acertado", kusursuz: "Impecable" },
  rozetAlt: { ilk: "Termina tu primera partida.", p100: "Consigue 100 puntos en una partida.", p500: "Consigue 500 puntos en una partida.", p1000: "Consigue 1000 puntos en una partida.", p2500: "Consigue 2500 puntos en una partida.", kombo10: "10 aciertos seguidos.", kombo25: "25 aciertos seguidos.", tur10: "Aguanta 10 rondas.", tur25: "Aguanta 25 rondas.", tur40: "Aguanta 40 rondas.", kural8: "Juega con las ocho reglas activas (ronda 36).", gunluk1: "Termina una vez la partida del día.", seri3: "Juega la partida del día 3 días seguidos.", seri7: "Juega la partida del día 7 días seguidos.", ayna: "10 aciertos con el Espejo activo.", atla: "5 aciertos con SALTAR.", kusursuz: "Juega al menos 15 rondas sin errores y termina la partida." },
  izle: "Ver una partida de ejemplo", tekrarIzle: "Ver otra vez", demoAtla: "Saltar", ileri: "Siguiente", onceki: "Atrás", adim: "{a}/{b}", basla: "Empezar a jugar",
  ilkOneri: "¿Primera vez? Mira una partida de ejemplo en 30 segundos.", simdiDegil: "Ahora no", demoEtiket: "PARTIDA DE EJEMPLO", digerAyar: "Más ajustes", izliyorsun: "Partida de ejemplo: no se guarda nada.",
  adimB: ["Objetivo", "Tres segundos", "Una sola casilla correcta", "Las reglas se acumulan", "Ocho reglas", "Multiplicador", "Vidas", "SALTAR y ESPEJO", "Consejos y errores comunes"],
  adimM: [
    "Tu objetivo: aguantar el mayor número de rondas y lograr la puntuación más alta.",
    "Tienes tres segundos por ronda. La barra superior se acorta; toca antes de que se acabe.",
    "En cada ronda solo UNA casilla es correcta. Lee las reglas, encuéntrala y tócala.",
    "Cada 5 rondas llega una regla nueva. Las antiguas siguen valiendo: ¡piensa en todas a la vez!",
    "Abajo ves cada una de las ocho reglas. El marco verde es la casilla correcta, la cruz es incorrecta.",
    "Cada 5 aciertos seguidos aumentan tu multiplicador (hasta ×5). Un error lo reinicia.",
    "Tienes 3 vidas. Una casilla equivocada o quedarte sin tiempo quita una. Con cero, termina la partida.",
    "SALTAR: púlsalo cuando ninguna casilla cumpla las reglas. ESPEJO: tus toques se invierten en horizontal.",
    "Consejo: descarta primero las casillas prohibidas y luego elige la mayor/menor. Errores comunes: olvidar una regla antigua, olvidar el Espejo, tocar con prisa."
  ],
  ornek: { banRenk: "Rojo prohibido: toca la azul.", banSekil: "Círculo prohibido: toca el cuadrado.", cift: "Solo pares: toca el 4.", tek: "Solo impares: toca el 5.", enBuyuk: "El mayor de los que quedan: 9.", enKucuk: "El menor de los que quedan: 3.", ayna: "La casilla correcta está a la izquierda; toca la de la derecha.", atla: "Ninguna sirve: ¡SALTAR!" },
  dm: [
    "Esta es una partida de ejemplo. Solo mira: no se guarda nada.",
    "Tienes 3 segundos por ronda. La barra superior se acorta.",
    "Lee la regla: «{k}»",
    "Solo una casilla cumple la regla. ¡La tocamos!",
    "¡Correcto! Cuanto más tiempo sobra, más puntos.",
    "Ha llegado una regla nueva: «{k}» ¡Las antiguas siguen valiendo!",
    "Los aciertos seguidos aumentan el multiplicador.",
    "Ninguna casilla sirve. ¡En ese caso se pulsa SALTAR!",
    "¡Estás listo! Ahora te toca a ti."
  ],
  bal: ["Lee la regla y toca la única casilla que sirve. ¡Antes de que acabe la barra!", "Un toque equivocado quita una vida. Sin prisa, relee la regla.", "¡Los aciertos seguidos están aumentando el multiplicador!", "Ha llegado una regla nueva: ¡no olvides las antiguas!"],
  cek: {
    parilti: "Destello", refleks: "Reflejos", maskot: "Pixi",
    bolge: ["Calle de Salida", "Plaza de los Colores", "Taller de Formas", "Sala de los Espejos", "Túnel de Velocidad", "Torre de los Tres Segundos"],
    set: { renk: "Gemas de colores", sekil: "Colección de formas" },
    oge: { r0: "Gema roja", r1: "Gema azul", r2: "Gema verde", r3: "Gema amarilla", r4: "Gema morada", s0: "Círculo", s1: "Cuadrado", s2: "Triángulo", s3: "Rombo", s4: "Reloj" },
    yuva: { sapka: "Sombrero", gozluk: "Gafas", fular: "Bufanda" },
    sus: { sapka1: "Sombrero rojo", sapka2: "Sombrero con corona", gozluk1: "Gafas de sol", gozluk2: "Gafas de estrella", fular1: "Bufanda azul", fular2: "Bufanda dorada" },
    kart: [
      { b: "Tiempo de reacción", m: "Tu ojo ve algo, tu cerebro decide y tu dedo se mueve. Este recorrido dura aproximadamente un cuarto de segundo.", h: "Frenar al conducir depende de ello.", q: "¿Qué muestra el tiempo de reacción?", s: ["Lo rápido que respondes a lo que ves", "Lo fuerte que eres", "Lo alto que eres"] },
      { b: "Memoria a corto plazo", m: "Tu cerebro puede mantener unas pocas cosas en mente a la vez. La mayoría de las personas retiene de 4 a 7 cosas a la vez.", h: "Recuerdas un número de teléfono hasta que lo anotas.", q: "¿Para qué sirve la memoria a corto plazo?", s: ["Para tener algo en mente un rato corto", "Para soñar mientras duermes", "Para comer"] },
      { b: "Números pares e impares", m: "Los números divisibles entre 2 son pares: 2, 4, 6, 8. Los demás son impares: 1, 3, 5, 7, 9.", h: "En una calle, los números de las casas son pares en un lado e impares en el otro.", q: "¿Cuál es un número par?", s: ["7", "8", "9"] },
      { b: "Espejos e izquierda-derecha", m: "En un espejo tu mano derecha aparece a la izquierda. El cerebro se ralentiza un poco al invertir lo que ya conoce.", h: "Al peinarte frente al espejo, prestas atención a tu mano.", q: "En la imagen del espejo, ¿en qué lado aparece tu mano derecha?", s: ["A la izquierda", "A la derecha", "En ningún lado"] },
      { b: "Equivocarse", m: "Equivocarse forma parte de aprender. Respirar y mirar con calma da más aciertos que ir con prisa.", h: "Al aprender a montar en bici, te caes y lo vuelves a intentar.", q: "¿Qué ayuda después de un error?", s: ["Rendirse enseguida", "Intentarlo otra vez", "Dejar el juego"] },
      { b: "Descansa la vista", m: "Mirar mucho rato una pantalla cansa los ojos. Mirar a lo lejos de vez en cuando los descansa.", h: "Mirar los árboles por la ventana sienta bien.", q: "¿Qué hacer cuando los ojos están cansados?", s: ["Mirar la pantalla más de cerca", "Mirar a lo lejos un rato", "Poner la pantalla muy brillante"] }
    ]
  }
};
