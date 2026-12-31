"use strict";
// Terazi Telaşı · Español
DILLER.es = {
  ad: "Balanza Loca", baslik: "BALANZA LOCA", ana: "Inicio", dur: "Pausar", kapat: "Cerrar", tamam: "Vale",
  hud: { puan: "PUNTOS", yuk: "CARGA", tam: "PERFECTO", carpan: "RACHA", sinir: "LÍMITE {n}", siradaki: "PRÓXIMAS", fark: "DIFERENCIA", gozAt: "Echar un ojo" },
  yan: { sol: "izquierdo", sag: "derecho", solB: "IZQUIERDA", sagB: "DERECHA", hizli: "Caída rápida" },
  bolumAd: "Nivel {n}", yukNo: "{a}/{b}",
  menu: {
    oyna: "Jugar", devam: "Nivel {n}", gunluk: "Reto del día", gunlukAlt: "Hoy las mismas cargas para todos", gunlukBitti: "Resuelto hoy ✓ · {a}/{b}", gunlukBittiKisa: "Resuelto hoy ✓",
    sonsuz: "Balanza sin fin", sonsuzAlt: "Sigue hasta que vuelque", nasil: "¿Cómo se juega?", demo: "Ver una partida de ejemplo", ayarlar: "Ajustes",
    rekor: "Récord: {n}", damgalar: "⭐ {a} · 🏁 {b} · 👑 {k}", ilerleme: "{a}/{b} niv."
  },
  oyun: {
    hazir: "¡Listos!", basla: "¡Ya!", hedef: "Meta: {n} equilibrios perfectos", tam: "¡Equilibrio perfecto!", tamX: "Equilibrio perfecto ×{n}", kilPayi: "¡Por los pelos!", donus: "¡Gran remontada!", gec: "Demasiado tarde",
    tehlike: "¡Cuidado! Estás en el límite", zincirBitti: "Racha rota", dalga: "Oleada {n}", sonBolge: "¡Últimas {n} cargas!", sonYuk: "¡Última carga!", gunEtiket: "Reto del día", sonsuzEtiket: "Balanza sin fin",
    onKarar: "Siguiente carga: {yan}", gizliFark: "Diferencia oculta", daraldi: "Límite reducido: {n}", genisledi: "Límite ampliado: {n}", cevir: "Pon el teléfono en vertical"
  },
  kurgu: { ayni: "Ronda de ritmo: siempre el mismo número", merdiven: "Escalera: 1 + 2 = 3", yagmur: "Lluvia de globos" },
  gorev: { baslik: "Misión", hizli5: "Haz al menos 5 caídas rápidas", zincir3: "Consigue una racha ×3", sinirsiz: "Termina sin tocar nunca el límite", sonTam: "Termina en equilibrio perfecto", tamam: "¡Misión cumplida! +1 ⭐", olmadi: "Misión fallida esta vez" },
  ipucu: { iri: "Antes, un platillo debe pesar al menos {k} más", tekerlek: "→ {n}" },
  ar: {
    sahne: "Balanza", durumSol: "Diferencia {n}, pesa más la izquierda", durumSag: "Diferencia {n}, pesa más la derecha", durumDenge: "En equilibrio", dusen: "Carga cayendo: {deger}, va al platillo {yan}",
    agirlik: "pesa {n}", iri: "pesa gigante {n}", balon: "globo menos {n}", ikiz: "gemelas {a} y {b}", solTus: "Enviar al platillo izquierdo", sagTus: "Enviar al platillo derecho", fitil: "Tiempo de racha"
  },
  sonuc: {
    bolumTamam: "¡Nivel completado!", devrildi: "¡La balanza ha volcado!", birFark: "¡Volcó por solo 1 punto!", sonKalan: "¡Solo quedaban {n} cargas!", hedefKaldi: "¡Te faltaron {n} para la meta!", gunTamam: "¡Reto del día resuelto!",
    sonsuzBitti: "La balanza ha volcado", mukemmel: "¡Final perfecto!", kusursuz: "¡Impecable! Lograste lo mejor posible", puan: "Puntos", tam: "Equilibrios perfectos", tamEniyi: "{a} / mejor {b}",
    eniyiNot: "Mejor: lo que es posible conociendo toda la secuencia.", zincirEn: "Racha más larga", kilPayi: "Por los pelos", yuk: "Cargas colocadas", dalga: "Oleada", yildiz: "Estrellas", yeniRekor: "¡Nuevo récord!", bolumRekor: "¡Nuevo récord del nivel!",
    yildizaKalan: "Faltan {k} equilibrios perfectos para {n} estrellas", otopsiDiger: "Si {deger} hubiera ido al platillo {yan}, la diferencia sería {n}", otopsiAsil: "El verdadero error fue la carga {k}: {deger} debía ir al platillo {yan}",
    otopsiGec: "Demasiado tarde: {deger} ya había cruzado la línea.", otopsiKacan: "En la carga {k}, enviar {deger} al platillo {yan} daba un equilibrio perfecto más", farkIzi: "Rastro de la diferencia: {iz}", enIyi: "Mejor: {a} (−{b})", enIyiDalga: "Mejor oleada: {n}", oncekiEn: "Mejor anterior: {n}",
    ilkYildiz: "Las estrellas muestran cuánto te acercaste al mejor resultado posible.", ilkGunluk: "Cada día hay un reto con las mismas cargas para todos.",
    tekrar: "Reintentar", ucIcin: "Reintentar por 3 estrellas", sonraki: "Siguiente nivel", yenidenOyna: "Jugar otra vez", menu: "Menú", harita: "Mapa", paylas: "Compartir", gonder: "Enviar a un amigo",
    gunZaten: "Tu primer intento queda guardado; el mejor también", gunDeneme: "Intentos: {n}"
  },
  paylas: { ilk: "Primer intento {a}/{b}", eniyi: "mejor {a}/{b}" },
  yeni: {
    iri: "Nuevo: ¡pesa gigante! No cabe en una balanza vacía. Primero carga el otro platillo y luego envía la gigante al lado ligero.",
    balon: "Nuevo: ¡globo! Aligera el platillo al que se ata. Un globo −3 le quita 3 a ese platillo.",
    tek: "Nuevo: ¡niebla! Desde ahora solo ves la carga siguiente.",
    gizli: "Nuevo: ¡el número de la diferencia está oculto! Llévala en la cabeza; la inclinación del brazo te ayuda. Con 👁 puedes echar un ojo una vez por ronda.",
    ikiz: "Nuevo: ¡pesas gemelas! La grande va al lado que tocas y la pequeña al otro. Su efecto es la diferencia entre ambas.",
    anladim: "Entendido"
  },
  ogr: {
    baslik: "¿Cómo se juega?", adim: "Paso {a}/{b}", ileri: "Siguiente", geri: "Atrás", bitir: "Empezar", atla: "Saltar", izle: "Ver un ejemplo",
    s: [
      { b: "Mantén la balanza equilibrada", m: "Desde arriba caen cargas con números. Envía cada una al platillo izquierdo o al derecho y no dejes que la balanza vuelque." },
      { b: "Toca y elige el lado", m: "Si tocas la mitad izquierda de la pantalla la carga va a la izquierda; con la mitad derecha, a la derecha. Si no tocas, cae del lado en el que apareció." },
      { b: "La línea de bloqueo", m: "Cuando la carga cruza la línea fina, su lado queda bloqueado. Decide antes de la línea. Toca otra vez el mismo lado y la carga baja al instante." },
      { b: "Diferencia, límite y meta", m: "El número del centro es la diferencia entre los dos platillos. Si supera el límite, la balanza vuelca. Para pasar la ronda, alcanza la meta de equilibrios perfectos." },
      { b: "Equilibrio perfecto", m: "Cuando la diferencia llega a cero, los platillos se vacían y llueven puntos. No basta con aguantar: hay que volver a cero a menudo." },
      { b: "Racha y estrellas", m: "Encadena equilibrios perfectos y el multiplicador crece; las cargas soltadas rápido no gastan la racha. Cuanto más te acerques a lo mejor posible, más estrellas." },
      { b: "Mira hacia delante", m: "Las próximas cargas se ven arriba. Planifica con tiempo. Cada día te espera un reto igual para todos." }
    ]
  },
  demo: {
    baslik: "Partida de ejemplo", atla: "Saltar", tekrar: "Ver otra vez", oyna: "Ahora juega tú",
    d1: "Cae un 3. Lo enviamos a la izquierda: diferencia 3, pesa más la izquierda.", d2: "Después viene un 2. A la derecha: la diferencia baja a 1.", d3: "El 1 va a la derecha: diferencia cero. ¡Equilibrio perfecto! Los platillos quedan vacíos.",
    d4: "4 a la izquierda y luego 4 a la derecha: otro equilibrio perfecto. ¡Multiplicador ×2!", d5: "5 a la izquierda y el 1 también: diferencia 6. ¡Estamos en el límite y la balanza cruje!",
    d6: "Después viene un 6. Enviado a la derecha borra la diferencia: ¡gran remontada!", d7: "Un segundo toque en el mismo lado baja la carga al instante.", d8: "La última carga dejó la diferencia en cero: final perfecto. ¡Ahora te toca a ti!"
  },
  balon: {
    b1: "Toca a la izquierda o a la derecha: la carga va a ese platillo.", b5: "Envía el mismo número al otro platillo.", b2: "¡Diferencia cero! Los platillos se vacían y los puntos son tuyos.",
    b3: "Estás cerca del límite. Envía la siguiente carga al platillo más ligero.", b4: "Una carga que cruzó la línea ya no cambia de lado. Toca antes.",
    b6: "Equilibrios perfectos seguidos: ¡el multiplicador crece!", b7: "Las próximas cargas están arriba. Planifica con tiempo.", hz: "¿Ya decidiste? Suelta rápido con ▼ y gana puntos extra.", ok: "Mientras cae una carga, puedes elegir ya el lado de la siguiente."
  },
  ay: {
    baslik: "Ajustes", ses: "Sonido", tit: "Vibración", hiz: "Velocidad de caída", hizTam: "Normal", hiz75: "Lenta", hiz60: "Muy lenta", hizNot: "A velocidad lenta las estrellas no cambian.",
    tus: "Botones en pantalla", dil: "Idioma", erisim: "Accesibilidad", acik: "Activado", kapali: "Desactivado", tuslar: "Teclado: ← → lado, ↓ o Espacio caída rápida, G echar un ojo, P pausar, R reiniciar"
  },
  duraklat: { baslik: "En pausa", devam: "Continuar", yeniden: "Empezar de nuevo", menu: "Volver al menú", sayim: "{n}" },
  rozetAd: { tam50: "Equilibrista", tam500: "Maestro del equilibrio", zincir3: "Racha triple", zincir5: "Racha de cinco", kilpayi: "Por los pelos", sontam: "Final limpio", kusursuz: "Impecable", iri: "Portador de rocas", balon: "Cazador de globos", gizli: "Buena memoria", sonsuz: "Balanza sin fin", usta: "Maestro de la balanza" },
  rozetAlt: {
    tam50: "Logra 50 equilibrios perfectos.", tam500: "Logra 500 equilibrios perfectos.", zincir3: "Consigue una racha de 3.", zincir5: "Consigue una racha de 5.", kilpayi: "Aguanta en el límite 10 veces.", sontam: "Termina 10 rondas en equilibrio perfecto.",
    kusursuz: "Logra lo mejor posible en 5 rondas.", iri: "Termina 10 rondas con pesas gigantes.", balon: "Termina 10 rondas con globos.", gizli: "Termina 10 rondas con la diferencia oculta.", sonsuz: "Llega a la oleada 8 en la balanza sin fin.", usta: "Termina los 100 niveles."
  },
  cek: {
    maskot: "Platillo", yildiz: "Estrella", hesap: "Cálculo mental", hafiza: "Memoria", hiz: "Rapidez",
    bolge: ["Puesto del mercado", "Feria de globos", "Muelle con niebla", "Taller del joyero", "Torre de los Gemelos"],
    set: { yuk: "Cargas", olcu: "Instrumentos de medida" },
    oge: { y0: "Manzana", y1: "Ladrillo", y2: "Roca", y3: "Tornillo", y4: "Mochila", y5: "Mancuerna", o0: "Balanza", o1: "Regla", o2: "Cronómetro", o3: "Termómetro", o4: "Brújula", o5: "Cuchara medidora" },
    yuva: { sapka: "Sombrero", gozluk: "Gafas", fular: "Pañuelo" },
    sus: { sapka1: "Chistera", sapka2: "Corona", gozluk1: "Gafas oscuras", gozluk2: "Gafas de sabio", fular1: "Bufanda", fular2: "Medalla" },
    kart: [
      { b: "¿Qué es el equilibrio?", m: "Una balanza está equilibrada cuando los dos platillos llevan el mismo total. Una ecuación es igual: los dos lados del signo igual valen lo mismo.", h: "Balancín, báscula de cocina, ecuaciones.", q: "Hay 5 a la izquierda y 2 a la derecha. ¿Cuánto añades a la derecha para igualar?", s: ["2", "3", "5"] },
      { b: "Hallar la diferencia", m: "La diferencia es lo que queda al restar el número menor del mayor. Si la conoces, sabes qué carga devuelve el equilibrio.", h: "Calcular el cambio, ventaja en el marcador, diferencia de temperatura.", q: "Hay 7 a la izquierda y 4 a la derecha. ¿Cuál es la diferencia?", s: ["3", "4", "11"] },
      { b: "Primero prepárate", m: "Una pesa gigante vuelca una balanza vacía. Si antes cargas el otro platillo, la gigante endereza la balanza. Eso es planificar.", h: "Preparar una jugada de ajedrez, repartir una bolsa pesada entre los dos hombros.", q: "Límite 6, carga gigante 8. ¿Cuánto debe pesar como mínimo el otro platillo?", s: ["0", "1", "2"] },
      { b: "Números negativos", m: "Un globo es lo contrario de una carga: resta del platillo al que se ata. Sumar menos 3 es lo mismo que quitar 3.", h: "Temperaturas bajo cero, deudas, sótanos.", q: "La diferencia es 4 a la izquierda. Se ata un globo −3 al platillo izquierdo. ¿Cuál es la diferencia?", s: ["7", "1", "3"] },
      { b: "Mirar hacia delante", m: "Ver lo que viene facilita decidir. Si ves poco, lo más seguro es mantener la balanza en el centro.", h: "Mirar el semáforo de más adelante, el pronóstico del tiempo.", q: "Si no ves la siguiente carga, ¿qué es lo más seguro?", s: ["Mantener pequeña la diferencia", "Agrandar la diferencia", "No tocar nunca"] },
      { b: "Llevar la cuenta de memoria", m: "Si el número no se ve, actualiza tú la diferencia con cada carga: suma o resta y recuerda el resultado.", h: "Llevar la cuenta de la compra, contar el marcador de un juego.", q: "La diferencia era 2 y cayeron 3 más en el lado pesado. ¿Cuál es la nueva diferencia?", s: ["1", "3", "5"] },
      { b: "Diferencia de dos números", m: "Con las pesas gemelas los dos platillos reciben carga a la vez. Solo cambia su diferencia: 9 y 6 actúan como un 3 solo.", h: "Diferencia de goles entre dos equipos, ingresos y gastos.", q: "Gemelas 8 y 5. Si la grande va a la izquierda, ¿cuánto crece la diferencia hacia la izquierda?", s: ["13", "3", "5"] }
    ]
  }
};
