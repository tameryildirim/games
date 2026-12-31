"use strict";
// Dedektif Zinciri · Español (alle UI- und Fall-Schablonen-Texte)
DIL.es = {
  ad: "Cadena de Detectives", baslik: "CADENA DE DETECTIVES", altyazi: "Un caso al día. Mantén la cadena.", ana: "Inicio", dur: "Pausa", kapat: "Cerrar", geri: "Atrás", devam: "Seguir", menu: "Menú",
  gunVaka: "Caso del día", yanDosya: "Expediente extra", arsiv: "Archivo", golge: "Expediente del Confidente", rozetler: "Insignias", nasil: "Cómo se juega", ayarlar: "Ajustes",
  seri: "Racha de {n} días", seriYok: "Aún sin racha", enUzun: "Mejor: {n}", rutbe: "Rango", xp: "{n} pts",
  vakaNo: "Caso {n}", yanNo: "Expediente extra {n}", kurban: "Víctima", dosyayiAc: "Abrir el expediente", basla: "Empezar la investigación",
  bugunBitti: "Resolviste el caso de hoy.", yarin: "Mañana se abre un caso nuevo. Mientras tanto, sigue con los expedientes extra o con el archivo.", kilitYok: "El caso de hoy está listo.",
  sezonBasla: "Nueva temporada", sezonBitti: "Temporada completa", zincirBitti: "¡La cadena está completa!",
  sekmeIfade: "Declaraciones", sekmeDelil: "Pruebas", sekmeDefter: "Notas", ifadeler: "Sospechosos", delil: "Pruebas", defter: "Cuaderno",
  kural: "Regla", suclaBtn: "ACUSAR", ipucuBtn: "Pista", ipucuHak: "{n} gratis", ipucuUcret: "−1 ★", elenmis: "Descartado", yalanci: "¿Miente?", durust: "¿Sincero?", isaretYok: "—",
  onay: "¿Arrestar a {ad}?", evet: "Sí, arrestar", vazgec: "Cancelar", suclu: "Culpable", yanlis: "¡{ad} era inocente!", yanlisAlt: "Acusación errónea. Descartado: {ad}.",
  dogru: "¡Caso cerrado!", tutuklandi: "Bajo arresto: {ad}", itiraf: "Confesión", yildiz: "Estrellas", sure: "Tiempo", ipucuSay: "Pistas", yanlisSay: "Errores",
  yeniBelge: "Documento nuevo", mozaikParca: "Se abrió una pieza nueva del mosaico del Confidente.", xpKazandi: "+{n} pts", rozetKazandi: "Insignia nueva", seriArtti: "Racha: {n} días",
  sonraki: "Siguiente caso", yeniden: "Reiniciar", tekrar: "Jugar otra vez", arsivBos: "Aún no hay casos resueltos.", bonusAcik: "Expediente extra nuevo",
  ayarSes: "Sonido", ayarMuzik: "Música y lluvia", ayarAz: "Menos movimiento", ayarDil: "Idioma", ayarSinirsiz: "Quitar el límite diario", ayarSinirsizAlt: "Juega la historia a tu ritmo; la racha sigue contando por día.",
  acik: "Sí", kapali: "No", otomatik: "Auto", duraklatildi: "En pausa", sayfa: "Página {a}/{b}",
  mozaik: "Mosaico del Confidente", mozaikAlt: "{n}/60 piezas abiertas", belgeler: "Documentos", bilgiler: "Lo que sabemos", belgeYok: "Aún no hay documentos.",
  suresiz: "No hay cronómetro. Tómate tu tiempo.",
  ipucuIfade: "Esta declaración parece importante: {ad}", ipucuDelil: "Esta prueba parece importante: tarjeta {no}", ipucuMasum: "{ad} es inocente.", ipucuYok: "No quedan más pistas que dar.",
  rutbeler: ["Aprendiz", "Becario", "Detective", "Detective jefe", "Inspector", "Inspector jefe", "Leyenda"],
  rutbeAcik: ["Escritorio de aprendiz", "Lámpara de mesa", "Planta", "Tablón de casos", "Gato", "Gramófono", "Trofeo y medalla"],
  rozet: {
    ilk: ["Primer expediente", "Resuelve tu primer caso."], seri3: ["Tres días", "Resuelve casos 3 días seguidos."], seri7: ["Una semana", "Alcanza una racha de 7 días."], seri14: ["Dos semanas", "Alcanza una racha de 14 días."], seri30: ["Un mes", "Alcanza una racha de 30 días."],
    temiz: ["Impecable", "Resuelve un caso sin acusaciones erróneas y sin pistas."], ipucusuz5: ["Por tu cuenta", "Resuelve 5 casos en total sin pistas."], hizli: ["Ojo agudo", "Resuelve un caso en menos de 90 segundos."],
    s1: ["Puerto de Niebla", "Termina la temporada 1."], s2: ["Sello Azul", "Termina la temporada 2."], s3: ["Confidente", "Termina la temporada 3."],
    yan10: ["Coleccionista de extras", "Resuelve 10 expedientes extra."], arsiv5: ["Archivista", "Vuelve a jugar 5 casos del archivo."], yarim: ["A medio camino", "Abre 30 piezas del mosaico."], uc: ["Tres tipos", "Resuelve al menos un caso de Mentiroso, Coartada y Cronología."]
  },
  tur: { A: "Mentiroso", B: "Coartada", C: "Cronología" },
  turAlt: { A: "¿Quién miente?", B: "¿Quién, en qué sala?", C: "¿Quién, antes de quién?" },
  A: {
    kural: {
      R1: "El culpable miente; los inocentes siempre dicen la verdad.",
      R2: "Exactamente {k} personas mienten, y el culpable es uno de los mentirosos.",
      R3: "Exactamente {k} personas mienten. El culpable no es un mentiroso: un estafador hábil dice la verdad.",
      R4: "El culpable miente. Algunos inocentes también pueden mentir, pero al menos una persona dice la verdad."
    },
    st: {
      N0: ["Esa noche no estaba allí. No soy el culpable.", "Me juzgan mal. Yo no lo hice.", "Lo juro, no tuve nada que ver."],
      A: ["Vi a {a} en la escena del crimen.", "Creo que lo hizo {a}.", "Si no me engañan los ojos, el culpable es {a}."],
      N: ["{a} no es el culpable, lo sé.", "{a} no pudo hacer esto.", "Buscan a la persona equivocada: {a} no es el culpable."],
      L: ["{a} miente. Se le nota en los ojos.", "{a} no dice la verdad, seguro.", "{a} se lo está inventando todo."],
      H: ["{a} dice la verdad. Pueden fiarse de cada palabra.", "{a} habla con sinceridad, créanlo.", "{a} nunca miente."],
      E: ["Fue {a} o fue {b}. No hay tercera opción.", "Lo hizo {a} o lo hizo {b}.", "No busquen fuera de este par: {a}, {b}."],
      S: ["{a} con {b} van en el mismo bando: los dos dicen la verdad o los dos mienten.", "{a} con {b}: o ambos dicen la verdad o ambos mienten.", "{a} con {b} comparten la misma historia: o los dos son sinceros o los dos son mentirosos."],
      D: ["Del par {a} / {b}, exactamente uno miente.", "{a} con {b} son opuestos: uno dice la verdad y el otro miente.", "{a} con {b} no pueden mentir a la vez ni decir la verdad a la vez."]
    },
    ob: {
      T: ["Una colilla reciente en el suelo: el culpable fuma.", "Trozos de cristal de lentes: el culpable lleva gafas.", "Una fibra de sombrero en la cortina: el culpable lleva sombrero.", "Un hilo de bufanda en la ventana: el culpable llevaba bufanda."],
      F: ["No hay olor a humo en la sala: el culpable no fuma.", "Un testigo vio con claridad la cara del culpable: sin gafas.", "Testigo: el culpable iba con la cabeza descubierta, sin sombrero.", "Testigo: el culpable no llevaba nada al cuello, ni bufanda."]
    }
  },
  B: {
    kural: "En cada franja horaria cada sala tenía exactamente a una persona y nadie entró dos veces en la misma sala. La muerte ocurrió hacia las {t} {r}: el culpable es quien estaba allí en ese momento. Todos menos el culpable dicen la verdad; el culpable miente.",
    koridor: "Orden del pasillo", zaman: "Franjas horarias",
    claim: ["Hacia las {t} yo estaba {r}.", "Cerca de las {t} me encontraba {r}.", "Tengo testigos: a las {t} estaba {r}."],
    claimD: ["Hacia las {t} yo estaba {r}.", "Cerca de las {t} me encontraba {r}.", "Hacia las {t} me hallaba {r}."],
    P: ["{t} · Cámaras: se ve a {a} {r}.", "{t} · Registro de la puerta: {a} estaba {r}.", "{t} · Testigo: {a} estaba {r}."],
    X: ["{t} · Portero: {a} no estaba {r}.", "{t} · Cámara: no se ve a {a} {r}.", "{t} · Testigo: {a} no estaba {r}."],
    J: ["{t} · Ruidos tras la pared: {a} estaba en la sala contigua a la de {b}.", "{t} · Ordenanza: {a} estaba en una sala adyacente a la de {b}.", "{t} · Registro: {a} estaba en una sala al lado de la de {b}."],
    tabloIpucu: "Toca una celda para elegir la sala. El culpable es quien estaba en la sala del crimen en el momento de la muerte."
  },
  C: {
    kural: "La víctima murió cuando el reloj se detuvo; antes, se la oyó con vida por teléfono por última vez. La ÚNICA persona que visitó entre la llamada y el momento de la muerte es el culpable. Las visitas nunca se solaparon. Todos menos el culpable dicen la verdad; el culpable miente.",
    etkP: "llamada", etkD: "momento de la muerte", etkSira: "Cronología", cizelgeBos: "Toca los eventos para ordenarlos.", cizelgeTemizle: "Borrar", erken: "pronto", gec: "tarde",
    B: ["Primero vino {a}; después, {b}.", "Primero entró {a}, luego entró {b}.", "{a} ya estaba allí antes de que viniera {b}."],
    Bp: ["{a} vino antes de la llamada.", "{a} ya había llegado antes de que sonara el teléfono.", "La visita de {a} fue antes de la llamada."],
    pB: ["{a} vino después de la llamada.", "Después de que sonó el teléfono, entró {a}.", "La visita de {a} fue después de la llamada."],
    Bd: ["{a} vino antes de la muerte.", "{a} ya había llegado antes de que el reloj se detuviera.", "La visita de {a} fue antes del momento de la muerte."],
    dB: ["{a} vino después de la muerte.", "Tras detenerse el reloj, vino {a}, quien encontró el cuerpo.", "La visita de {a} fue después del momento de la muerte."],
    Z: ["Vino {a} y, justo después, {b}: nadie en medio.", "Llegaron seguidos: primero {a}, luego {b}.", "Justo después de {a}, entró {b}."],
    Zp: ["Vino {a} y, justo después, sonó el teléfono.", "En cuanto vino {a}, ocurrió la llamada.", "Tras {a}, sin nadie en medio, sonó el teléfono."],
    pZ: ["Justo después de la llamada, vino {a}.", "En cuanto terminó la llamada, entró {a}.", "Después de la llamada, el primero en venir fue {a}."],
    Zd: ["Vino {a} y, justo después, el reloj se detuvo.", "En cuanto vino {a}, ocurrió la muerte.", "Tras {a}, sin nadie en medio, ocurrió la muerte."],
    dZ: ["En cuanto el reloj se detuvo, vino {a}.", "Justo después de la muerte, entró {a}.", "Después de la muerte, el primero en venir fue {a}."],
    me: {
      B_a: ["Yo vine primero; {b}, después.", "Entré yo; {b} vino más tarde.", "Yo ya estaba allí antes de que viniera {b}."],
      B_b: ["{a} vino primero; yo, después.", "Primero {a}, luego entré yo.", "{a} estaba allí; yo vine después."],
      Z_a: ["Vine yo y, justo después, {b}: nadie en medio.", "Salí yo; {b} entró enseguida.", "Llegamos seguidos: primero yo, luego {b}."],
      Z_b: ["Vino {a} y, justo después, vine yo: nadie en medio.", "{a} salió; yo entré enseguida.", "Llegamos seguidos: primero {a}, luego yo."],
      Bp: ["Vine antes de la llamada.", "Ya estaba allí antes de que sonara el teléfono.", "Mi visita fue antes de la llamada."],
      pB: ["Vine después de la llamada.", "Después de que sonó el teléfono, entré yo.", "Mi visita fue después de la llamada."],
      Bd: ["Vine antes de la muerte.", "Ya estaba allí antes de que el reloj se detuviera.", "Mi visita fue antes del momento de la muerte."],
      dB: ["Vine después de la muerte.", "Vine después de que el reloj se detuviera.", "Mi visita fue después del momento de la muerte."],
      Zp: ["Vine yo y, justo después, sonó el teléfono.", "En cuanto vine yo, ocurrió la llamada.", "Tras mí, sin nadie en medio, sonó el teléfono."],
      pZ: ["Justo después de la llamada, vine yo.", "En cuanto terminó la llamada, entré yo.", "Después de la llamada, el primero en venir fui yo."],
      Zd: ["Vine yo y, justo después, el reloj se detuvo.", "En cuanto vine yo, ocurrió la muerte.", "Tras mí, sin nadie en medio, ocurrió la muerte."],
      dZ: ["En cuanto el reloj se detuvo, vine yo.", "Justo después de la muerte, entré yo.", "Después de la muerte, el primero en venir fui yo."]
    },
    kaynak: ["Registro de la puerta", "Libro del vigilante", "Testigo"]
  },
  rozetBilgi: "Insignias: {a}/{b}",
  hedefGoster: "¿Quién fue?",
  ogretA: "Consejo: toca a un sospechoso y lee su declaración. Recuerda la regla: ¿quién miente y quién dice la verdad?",
  ogretB: "Consejo: marca las salas en la tabla de la pestaña Notas. Quien estaba en la sala del crimen en el momento de la muerte es culpable.",
  ogretC: "Consejo: ordena los eventos en la pestaña Notas. El único visitante entre la llamada y la muerte es culpable.",
  ipucuAcik: "Tu pista gratis de hoy está lista.", ipucuUcretliNot: "La pista gratis de hoy ya se usó. Cada pista nueva cuesta 1 estrella.",
  dilAd: "Español", delilTek: "Prueba", cizelge: "Orden", odaHarf: "Sala", hucre: "Celda", kapaliBelge: "???", nehir: "¿Quién es?", zamanSn: "{n} s", ayarTamam: "Los ajustes se guardan.",
  kilitliVaka: "El caso de hoy está resuelto", arsivNot: "Rejugar desde el archivo no afecta a tu racha.", sezonDevam: "La historia continúa…", hikayeBitti: "Resolviste todos los casos de la cadena.", ilkAcilis: "Bienvenido, detective.",
  yerIn: "en «{r}»", dilSec: "Idioma", demoBtn: "▶ Ver demo", nasilBtn: "❓ Cómo se juega", hikayeNot: "Las historias de los casos aún no están traducidas a este idioma; se muestran en inglés.",
  harita: "Mapa", sandik: "Cofre", album: "Álbum", susler: "Accesorios", bilgi: "Fichas informativas", ogretmen: "Docente / familia", koleksiyon: "Colección",
  yer: {
    liman: ["Muelle", "Almacén de Aduanas", "Cabaña de Pescadores", "Faro", "Oficina del Puerto"], otel: ["Vestíbulo", "Jardín de Invierno", "Cocina", "Ático", "Sótano"],
    tiyatro: ["Escenario", "Bastidores", "Palco", "Sala de Vestuario", "Sótano"], muze: ["Sala de Esculturas", "Archivo", "Jardín", "Taller de Restauración", "Cámara Acorazada"],
    tren: ["Vagón Restaurante", "Vagón Cama", "Locomotora", "Vagón de Equipajes", "Vagón Postal"], konak: ["Biblioteca", "Salón", "Invernadero", "Bodega", "Despacho"],
    hastane: ["Sala", "Laboratorio", "Jardín", "Farmacia", "Despacho del Director"], kabare: ["Barra", "Escenario", "Camerino", "Terraza", "Sala de Caja"],
    rasat: ["Cúpula", "Biblioteca", "Laboratorio", "Jardín", "Sótano"], gemi: ["Cubierta", "Camarote", "Sala de Máquinas", "Puente de Mando", "Bodega"],
    carsi: ["Patio", "Casa de Té", "Anticuario", "Azotea", "Sótano"], gazete: ["Redacción", "Imprenta", "Archivo", "Azotea", "Despacho del Director"]
  },
  nh: {
    baslik: "Cómo se juega", onceki: "Atrás", sonraki: "Siguiente", tamam: "Entendido", izle: "▶ Ver la demo", sayfa: "{a} / {b}",
    s: [
      { b: "El objetivo", m: "Cada día se abre un caso. Alguien ha muerto y <b>solo un</b> sospechoso es culpable. Lee lo que dicen los sospechosos, estudia las pruebas y señala al culpable.<br>Los casos forman una <b>cadena</b>: resolver el caso de hoy hace que la historia continúe mañana y alarga tu racha. Si faltas un día, la racha se rompe, pero los casos resueltos siguen resueltos." },
      { b: "Tres pestañas", m: "<b>Declaraciones</b> — toca a un sospechoso para leer lo que dice. Con el botón de marca etiquétalo como <b>¿Miente?</b>, <b>¿Sincero?</b> o <b>Descartado</b>.<br><b>Pruebas</b> — objetos y registros que siempre son verdad.<br><b>Notas</b> — tu zona de trabajo: una lista, una tabla de salas o una cronología. No se comprueba nada hasta que acuses a alguien." },
      { b: "Casos de mentirosos", m: "Cada caso muestra arriba una <b>regla</b>, por ejemplo «El culpable miente; los inocentes siempre dicen la verdad.» Las palabras de un mentiroso son falsas; las de una persona sincera son verdaderas.<br><b>Ejemplo.</b> Ayla: «Berk miente.» · Berk: «No soy yo.» · Cem: «Deniz dice la verdad.» · Deniz: «Es Ayla o Cem.»<br><b>1.</b> Solo una persona miente: el culpable.<br><b>2.</b> Si Berk mintiera, sería el culpable, y entonces Deniz diría la verdad. Pero Deniz dice «Ayla o Cem»: ¡una contradicción! Así que Berk dice la verdad.<br><b>3.</b> Si Berk dice la verdad, el «Berk miente» de Ayla es falso: Ayla es la mentirosa, así que Ayla es la culpable. La frase de Deniz también encaja. Caso resuelto." },
      { b: "Casos de coartada", m: "En los casos de <b>coartada</b> cada sospechoso dice dónde estaba en tres momentos. Todos menos el culpable dicen la verdad; el culpable miente sobre el momento clave. Cada sala tenía exactamente a una persona en cada franja horaria y nadie entró dos veces en la misma sala.<br><b>Ejemplo.</b> Salas: A Salón, B Estudio, C Jardín. La muerte ocurrió a las 21:30 en B. Pruebas: «21:00 · Ayla estaba en el Salón», «21:30 · Berk estaba en el Salón», «21:30 · Ayla estaba en el Jardín».<br><b>1.</b> A las 21:30 Berk está en el Salón y Ayla en el Jardín: la única persona que puede estar en B es Cem.<br><b>2.</b> Cem dice «A las 21:30 estaba en el Jardín», pero allí estaba Ayla (una persona por sala): Cem miente. El culpable es Cem." },
      { b: "Casos de cronología", m: "En los casos de <b>cronología</b> se oye a la víctima con vida por teléfono y luego muere. La ÚNICA persona que visitó <b>entre la llamada y la muerte</b> es el culpable. Las visitas nunca se solapan.<br><b>Ejemplo.</b> Pruebas: «Berk vino antes de la llamada», «Justo después de la llamada vino Cem», «Ayla vino después de la muerte».<br><b>1.</b> Orden: Berk · ☎ llamada · Cem · ☠ muerte · Ayla.<br><b>2.</b> Solo Cem está entre la llamada y la muerte: el culpable es Cem. En la pestaña Notas puedes colocar los eventos en este orden." },
      { b: "Pistas, estrellas, premios", m: "Cada caso da hasta <b>3 estrellas</b>; cada acusación errónea y cada pista de pago cuesta 1 estrella (siempre queda al menos 1). Tienes una pista gratis al día: señala una declaración o una prueba importante, o descarta a un inocente.<br>Cada caso de la historia que resuelves abre una pieza nueva del <b>mosaico del Confidente</b>. Los puntos, los rangos, las insignias, el mapa, el cofre de estrellas, el álbum y los accesorios también vienen de ahí." },
      { b: "Errores comunes", m: "• Creer una declaración sin leer la regla.<br>• Olvidar que con algunas reglas el culpable puede decir la verdad («estafador hábil»).<br>• Acusar antes de probar todas las declaraciones.<br>• En coartadas: olvidar que una sala tiene una persona a la vez.<br>• En cronologías: olvidar que la llamada y la muerte son eventos que hay que colocar en el orden.<br>Una acusación errónea no termina el caso: el sospechoso queda descartado y sigues; solo cuesta una estrella." }
    ]
  },
  demo: {
    oner: { b: "¿Quieres una demo rápida?", m: "El detective resuelve un caso por sí solo y explica el motivo de cada paso. Dura cerca de un minuto.", izle: "▶ Ver la demo", atla: "Ahora no" },
    baslik: "Caso de demostración: el muelle pequeño", atla: "Saltar ▶▶", tekrar: "↻ Ver otra vez", bitir: "Empezar a jugar", izliyor: "Demo en marcha — no hace falta tocar nada",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Pescador", "Farero", "Marinero", "Estibador"], kurban: "Capitán Rey|jefe del muelle", itiraf: "Ayla descubrió que el capitán había notado su cargamento de contrabando y lo empujó desde el muelle.", kanca: "Caso de demostración: no se escribe nada en tu progreso real.",
    d: [
      "¡Hola! Resolvamos juntos un caso pequeño. El detective tocará por sí solo; tú solo mira y aprende.",
      "Primero, la regla: el culpable miente y todos los demás dicen la verdad. Así que exactamente una persona miente.",
      "Ayla dice: «Berk miente.» Tengámoslo en cuenta.",
      "Berk dice: «No soy yo.»",
      "Deniz dice: «Es Ayla o Cem.»",
      "Probemos una idea: supongamos que Berk es el mentiroso. Entonces Berk es el culpable y Deniz dice la verdad. Pero Deniz dice que el culpable es Ayla o Cem, no Berk. ¡Contradicción!",
      "Así que Berk no es el mentiroso. Lo marcamos como «Sincero».",
      "Si Berk dice la verdad, el «Berk miente» de Ayla es falso. Quien dice algo falso es un mentiroso, y el mentiroso es el culpable.",
      "Marcamos a Ayla como «Miente».",
      "Comprobemos con Deniz: «Ayla o Cem» es verdad, porque es Ayla. Todo encaja.",
      "Todo encaja, así que acusamos a Ayla. Acusa solo cuando estés seguro: una acusación errónea cuesta una estrella.",
      "¡Sí, arrestar!",
      "¡Caso cerrado! Así funcionan los casos de mentirosos. Los casos de coartada y de cronología se explican en «Cómo se juega»."
    ]
  },
  bal: {
    kural: "Esta es la regla del caso. Todo depende de ella.", sup: "Toca a un sospechoso para oír su declaración.", sek: "Cambia de pestaña para ver las pruebas y tus notas.",
    isaret: "Marca lo que piensas: ¿Miente?, ¿Sincero? o Descartado.", sucla: "¿Seguro? Toca ACUSAR. Una acusación errónea cuesta una estrella.", ip: "¿Atascado? Una pista al día es gratis.", tamam: "Entendido", sonraki: "Siguiente"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Puerto de Niebla", tema1: "El Sello Azul", tema2: "El Confidente",
    setA: "Mosaico del Confidente", setB: "Escenarios", setC: "Bolsa de pruebas",
    mozParca: "Pieza de mosaico {n}",
    mek: { liman: "Puerto", otel: "Hotel", tiyatro: "Teatro", muze: "Museo", tren: "Tren nocturno", konak: "Mansión", hastane: "Hospital", kabare: "Cabaret", rasat: "Observatorio", gemi: "Barco", carsi: "Bazar", gazete: "Periódico" },
    kan: { sigara: "Colilla", gozluk: "Cristal de lente roto", sapka: "Fibra de sombrero", atki: "Hilo de bufanda", telefon: "Teléfono que suena", saat: "Reloj detenido", anahtar: "Llave vieja", defter: "Libro sellado" },
    yuvaSapka: "Sombrero", yuvaGozluk: "Gafas", yuvaAtki: "Bufanda", yuvaEl: "Mano",
    sus: { fotr: "Fedora", kasket: "Gorra plana", gozluk: "Gafas redondas", atki: "Bufanda roja", buyutec: "Lupa", defter: "Cuaderno" },
    rozetBilgi: "Ganas estas insignias resolviendo casos.",
    kart: {
      A: { b: "Lógica del mentiroso", m: "Si una regla dice «exactamente una persona miente», prueba cada declaración con «¿y si fuera verdad?». Si lleva a una contradicción, la declaración es mentira.", q: "Según la regla, solo el culpable miente. Alguien dice «soy yo», pero la frase contradice las demás declaraciones verdaderas. ¿Qué se concluye?", o: ["La frase es verdad", "La frase es mentira; el mentiroso es el culpable", "La regla está mal"] },
      B: { b: "Tabla de coartadas", m: "Cada sala tiene exactamente a una persona en cada franja horaria. Cuando se conoce una celda, se descartan las otras opciones de su fila y su columna.", q: "A las 21:30 Berk está en el Salón y Ayla en el Jardín. ¿Quién puede estar en el Estudio?", o: ["Berk", "Ayla", "La persona que queda"] },
      C: { b: "Cronología", m: "Cuando ordenas los eventos, «justo después» significa que nadie llegó en medio.", q: "Sonó el teléfono, justo después vino Cem y luego ocurrió la muerte. ¿Quién está entre la llamada y la muerte?", o: ["Cem", "Quien vino antes de Cem", "Quien vino después de la muerte"] },
      celiski: { b: "Contradicción", m: "Si dos declaraciones no pueden ser verdad a la vez, al menos una es mentira. Detectar una contradicción es el camino más corto hacia un mentiroso.", q: "¿Pueden ser verdad a la vez «Berk dice la verdad» y «Berk miente»?", o: ["Sí", "No", "A veces"] },
      eleme: { b: "Eliminación", m: "Descarta a quienes sin duda son inocentes; cuantas menos opciones queden, más clara será la respuesta.", q: "Has descartado con certeza a tres de los cuatro sospechosos. ¿Qué haces?", o: ["Mezclo a todos otra vez", "Acuso al que queda", "Dejo el caso"] },
      defter: { b: "Tomar notas", m: "Anotar lo que sabes libera la mente. Los casos difíciles son solo la suma de pequeñas notas.", q: "¿Para qué sirve la pestaña Notas?", o: ["Para organizar mis apuntes", "Para encontrar el resultado automáticamente", "Para ganar puntos"] },
      delil: { b: "Pruebas y declaraciones", m: "Las pruebas siempre son verdad; las declaraciones dependen de la regla. Empieza por las pruebas y luego pasa a las declaraciones.", q: "¿Cuál es siempre verdad?", o: ["Toda declaración", "Las pruebas", "Las palabras del culpable"] },
      kontrol: { b: "Doble comprobación", m: "Cuando llegues a una conclusión, relee todas las declaraciones a partir de ella. Si una sola no encaja, piénsalo de nuevo.", q: "¿Qué debes hacer después de encontrar al culpable?", o: ["Acuso enseguida", "Compruebo que todas las declaraciones encajan", "Pido otra pista"] },
      sabir: { b: "Paciencia", m: "Una acusación errónea no termina el juego, pero cuesta una estrella. En vez de apresurarte, comprueba una vez más.", q: "¿Qué pasa después de una acusación errónea?", o: ["El caso termina", "El sospechoso queda descartado y se pierde 1 estrella", "Nada"] }
    }
  }
};
