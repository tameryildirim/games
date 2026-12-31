"use strict";
// Dedektif Zinciri · Português (alle UI- und Fall-Schablonen-Texte)
DIL.pt = {
  ad: "Corrente de Detetive", baslik: "CORRENTE DE DETETIVE", altyazi: "Um caso por dia. Mantenha a corrente.", ana: "Início", dur: "Pausar", kapat: "Fechar", geri: "Voltar", devam: "Continuar", menu: "Menu",
  gunVaka: "Caso do dia", yanDosya: "Caso extra", arsiv: "Arquivo", golge: "Arquivo do Confidente", rozetler: "Emblemas", nasil: "Como jogar", ayarlar: "Ajustes",
  seri: "Sequência de {n} dias", seriYok: "Sem sequência ainda", enUzun: "Melhor: {n}", rutbe: "Patente", xp: "{n} pts",
  vakaNo: "Caso {n}", yanNo: "Caso extra {n}", kurban: "Vítima", dosyayiAc: "Abrir o arquivo", basla: "Iniciar a investigação",
  bugunBitti: "Você resolveu o caso de hoje.", yarin: "Um novo caso abre amanhã. Por enquanto, continue com casos extras ou o arquivo.", kilitYok: "O caso de hoje está pronto.",
  sezonBasla: "Nova temporada", sezonBitti: "Temporada completa", zincirBitti: "A corrente está completa!",
  sekmeIfade: "Depoimentos", sekmeDelil: "Provas", sekmeDefter: "Notas", ifadeler: "Suspeitos", delil: "Provas", defter: "Caderno",
  kural: "Regra", suclaBtn: "ACUSAR", ipucuBtn: "Dica", ipucuHak: "{n} grátis", ipucuUcret: "−1 ★", elenmis: "Descartado", yalanci: "Mentiroso?", durust: "Honesto?", isaretYok: "—",
  onay: "Prender {ad}?", evet: "Sim, prender", vazgec: "Cancelar", suclu: "Culpado", yanlis: "{ad} era inocente!", yanlisAlt: "Acusação errada. {ad} agora está livre de suspeitas.",
  dogru: "Caso encerrado!", tutuklandi: "Preso: {ad}", itiraf: "Confissão", yildiz: "Estrelas", sure: "Tempo", ipucuSay: "Dicas", yanlisSay: "Erros",
  yeniBelge: "Novo documento", mozaikParca: "Uma nova peça do mosaico do Confidente foi aberta.", xpKazandi: "+{n} pts", rozetKazandi: "Novo emblema", seriArtti: "Sequência: {n} dias",
  sonraki: "Próximo caso", yeniden: "Recomeçar", tekrar: "Jogar de novo", arsivBos: "Nenhum caso resolvido ainda.", bonusAcik: "Novo caso extra",
  ayarSes: "Som", ayarMuzik: "Música e chuva", ayarAz: "Menos movimento", ayarDil: "Idioma", ayarSinirsiz: "Remover o limite diário", ayarSinirsizAlt: "Jogue a história no seu ritmo; a sequência continua contando por dia.",
  acik: "Ligado", kapali: "Desligado", otomatik: "Auto", duraklatildi: "Pausado", sayfa: "Página {a}/{b}",
  mozaik: "Mosaico do Confidente", mozaikAlt: "{n}/60 peças abertas", belgeler: "Documentos", bilgiler: "O que sabemos", belgeYok: "Nenhum documento ainda.",
  suresiz: "Não há cronômetro. Pense com calma.",
  ipucuIfade: "Este depoimento parece importante: {ad}", ipucuDelil: "Esta prova parece importante: nº {no}", ipucuMasum: "{ad} é inocente.", ipucuYok: "Não há mais dicas para dar.",
  rutbeler: ["Aprendiz", "Estagiário", "Detetive", "Detetive sênior", "Inspetor", "Inspetor-chefe", "Lenda"],
  rutbeAcik: ["Mesa de aprendiz", "Abajur", "Planta", "Quadro de casos", "Gato", "Gramofone", "Troféu e medalha"],
  rozet: {
    ilk: ["Primeiro arquivo", "Resolva seu primeiro caso."], seri3: ["Três dias", "Resolva casos por 3 dias seguidos."], seri7: ["Uma semana", "Alcance uma sequência de 7 dias."], seri14: ["Duas semanas", "Alcance uma sequência de 14 dias."], seri30: ["Um mês", "Alcance uma sequência de 30 dias."],
    temiz: ["Impecável", "Resolva um caso sem acusação errada e sem dicas."], ipucusuz5: ["Por conta própria", "Resolva 5 casos no total sem dicas."], hizli: ["Olho afiado", "Resolva um caso em menos de 90 segundos."],
    s1: ["Porto da Névoa", "Termine a Temporada 1."], s2: ["Selo Azul", "Termine a Temporada 2."], s3: ["Confidente", "Termine a Temporada 3."],
    yan10: ["Caçador de extras", "Resolva 10 casos extras."], arsiv5: ["Arquivista", "Rejogue 5 casos do arquivo."], yarim: ["A meio caminho", "Abra 30 peças do mosaico."], uc: ["Três tipos", "Resolva ao menos um caso de Mentiroso, Álibi e Linha do tempo."]
  },
  tur: { A: "Mentiroso", B: "Álibi", C: "Linha do tempo" },
  turAlt: { A: "Quem está mentindo?", B: "Quem, em qual sala?", C: "Quem, antes de quem?" },
  A: {
    kural: {
      R1: "O culpado mente; os inocentes sempre dizem a verdade.",
      R2: "Exatamente {k} pessoas estão mentindo, e o culpado é um dos mentirosos.",
      R3: "Exatamente {k} pessoas estão mentindo. O culpado não é mentiroso: um vigarista habilidoso diz a verdade.",
      R4: "O culpado mente. Alguns inocentes também podem mentir, mas pelo menos uma pessoa diz a verdade."
    },
    st: {
      N0: ["Eu não estava lá naquela noite. Não sou o culpado.", "Vocês me entenderam mal. Eu não fiz isso.", "Juro que não tive nada a ver com isso."],
      A: ["Foi {a}. Vi essa pessoa na cena.", "Acho que {a} fez isso.", "Se meus olhos não me enganam, foi {a}."],
      N: ["{a} não é o culpado, eu sei disso.", "{a} não poderia ter feito isso.", "Vocês estão olhando para a pessoa errada: {a} não é o culpado."],
      L: ["{a} está mentindo. Dá para ver nos olhos.", "{a} não está dizendo a verdade, com certeza.", "{a} está inventando tudo."],
      H: ["{a} é honesto. Pode confiar em cada palavra.", "{a} está dizendo a verdade, acredite.", "{a} não mente."],
      E: ["Foi {a} ou {b}. Não existe uma terceira opção.", "Ou {a} ou {b} fez isso.", "Não procurem além de {a} e {b}."],
      S: ["{a} e {b} estão do mesmo lado: os dois honestos ou os dois mentindo.", "{a} e {b} ou dizem os dois a verdade ou mentem os dois.", "{a} e {b} contam a mesma história: os dois sinceros ou os dois mentirosos."],
      D: ["Exatamente um entre {a} e {b} é mentiroso.", "{a} e {b} são opostos: um diz a verdade, o outro mente.", "{a} e {b} não podem mentir os dois nem ser honestos os dois."]
    },
    ob: {
      T: ["Uma bituca de cigarro fresca no chão: o culpado fuma.", "Cacos de lente de óculos: o culpado usa óculos.", "Uma fibra de chapéu na cortina: o culpado usa chapéu.", "Um fio de cachecol na janela: o culpado usava cachecol."],
      F: ["Nenhum cheiro de fumaça na sala: o culpado não fuma.", "Uma testemunha viu o rosto do culpado com clareza: sem óculos.", "Testemunha: o culpado estava sem chapéu.", "Testemunha: nada no pescoço do culpado, sem cachecol."]
    }
  },
  B: {
    kural: "Em cada faixa de horário, cada sala tinha exatamente uma pessoa e ninguém entrou na mesma sala duas vezes. A morte ocorreu por volta de {t}, {r}: o culpado é quem estava lá naquele momento. Todos, menos o culpado, dizem a verdade; o culpado mente.",
    koridor: "Ordem do corredor", zaman: "Faixas de horário",
    claim: ["Por volta de {t}, eu estava {r}.", "Perto de {t}, eu estava {r}.", "Há testemunhas de que eu estava {r} às {t}."],
    claimD: ["Por volta de {t}, eu estava {r}.", "Perto de {t}, eu estava {r}.", "Por volta de {t}, eu passei um tempo {r}."],
    P: ["{t} · Registro da câmera: {a} aparece {r}.", "{t} · Livro da porta: {a} estava {r}.", "{t} · Testemunha: {a} estava {r}."],
    X: ["{t} · Porteiro: {a} não estava {r}.", "{t} · Câmera: {a} não apareceu {r}.", "{t} · Testemunha: {a} não estava {r}."],
    J: ["{t} · Sons pela parede: {a} e {b} estavam em salas vizinhas.", "{t} · Atendente: {a} e {b} estavam em salas contíguas.", "{t} · Registro: {a} e {b} estavam em salas lado a lado."],
    tabloIpucu: "Toque numa célula para escolher a sala. O culpado é quem estava na sala do crime no momento da morte."
  },
  C: {
    kural: "A vítima morreu quando o relógio parou; antes disso, foi ouvida viva pela última vez ao telefone. A ÚNICA pessoa que visitou entre a ligação e o momento da morte é o culpado. As visitas nunca se sobrepuseram. Todos, menos o culpado, dizem a verdade; o culpado mente.",
    etkP: "ligação", etkD: "momento da morte", etkSira: "Linha do tempo", cizelgeBos: "Toque nos eventos para ordená-los.", cizelgeTemizle: "Limpar", erken: "cedo", gec: "tarde",
    B: ["{a} chegou primeiro, {b} depois.", "Primeiro {a}, depois {b} entrou.", "{a} já estava lá antes de {b} chegar."],
    Bp: ["{a} chegou antes da ligação.", "{a} já tinha chegado antes de o telefone tocar.", "A visita de {a} foi antes da ligação."],
    pB: ["{a} chegou depois da ligação.", "Depois que o telefone tocou, {a} entrou.", "A visita de {a} foi depois da ligação."],
    Bd: ["{a} chegou antes da morte.", "{a} já tinha chegado antes de o relógio parar.", "A visita de {a} foi antes do momento da morte."],
    dB: ["{a} chegou depois da morte.", "Depois que o relógio parou, {a} chegou: foi quem encontrou o corpo.", "A visita de {a} foi depois do momento da morte."],
    Z: ["{a} chegou e, logo em seguida, {b}: ninguém no meio.", "{a} e {b} chegaram em sequência: {a} primeiro.", "Logo depois de {a}, {b} entrou."],
    Zp: ["{a} chegou e, logo em seguida, o telefone tocou.", "Assim que {a} chegou, aconteceu a ligação.", "Depois de {a}, sem ninguém no meio, o telefone tocou."],
    pZ: ["Logo depois da ligação, {a} chegou.", "Assim que a ligação acabou, {a} entrou.", "Depois da ligação, o primeiro a chegar foi {a}."],
    Zd: ["{a} chegou e, logo em seguida, o relógio parou.", "Assim que {a} chegou, a morte aconteceu.", "Depois de {a}, sem ninguém no meio, a morte ocorreu."],
    dZ: ["Assim que o relógio parou, {a} chegou.", "Logo depois da morte, {a} entrou.", "Depois da morte, o primeiro a chegar foi {a}."],
    me: {
      B_a: ["Eu cheguei primeiro, {b} depois.", "Eu entrei; {b} chegou mais tarde.", "Eu já estava lá antes de {b} chegar."],
      B_b: ["{a} chegou primeiro, eu depois.", "Primeiro {a}, depois eu entrei.", "{a} estava lá; eu cheguei depois."],
      Z_a: ["Eu cheguei e, logo em seguida, {b}: ninguém no meio.", "Eu saí, {b} entrou logo.", "{b} e eu chegamos em sequência: eu primeiro."],
      Z_b: ["{a} chegou e, logo em seguida, eu: ninguém no meio.", "{a} saiu, eu entrei logo.", "{a} e eu chegamos em sequência: {a} primeiro."],
      Bp: ["Eu cheguei antes da ligação.", "Eu já estava lá antes de o telefone tocar.", "Minha visita foi antes da ligação."],
      pB: ["Eu cheguei depois da ligação.", "Depois que o telefone tocou, eu entrei.", "Minha visita foi depois da ligação."],
      Bd: ["Eu cheguei antes da morte.", "Eu já estava lá antes de o relógio parar.", "Minha visita foi antes do momento da morte."],
      dB: ["Eu cheguei depois da morte.", "Eu cheguei depois que o relógio parou.", "Minha visita foi depois do momento da morte."],
      Zp: ["Eu cheguei e, logo em seguida, o telefone tocou.", "Assim que cheguei, aconteceu a ligação.", "Depois de mim, sem ninguém no meio, o telefone tocou."],
      pZ: ["Logo depois da ligação, eu cheguei.", "Assim que a ligação acabou, eu entrei.", "Depois da ligação, o primeiro a chegar fui eu."],
      Zd: ["Eu cheguei e, logo em seguida, o relógio parou.", "Assim que cheguei, a morte aconteceu.", "Depois de mim, sem ninguém no meio, a morte ocorreu."],
      dZ: ["Assim que o relógio parou, eu cheguei.", "Logo depois da morte, eu entrei.", "Depois da morte, o primeiro a chegar fui eu."]
    },
    kaynak: ["Registro da porta", "Caderno do vigia", "Testemunha"]
  },
  rozetBilgi: "Emblemas: {a}/{b}",
  hedefGoster: "Quem foi?",
  ogretA: "Dica: toque num suspeito e leia o depoimento. Lembre a regra: quem mente, quem diz a verdade?",
  ogretB: "Dica: marque as salas na tabela da aba Notas. Quem estava na sala do crime no momento da morte é o culpado.",
  ogretC: "Dica: coloque os eventos em ordem na aba Notas. O único visitante entre a ligação e a morte é o culpado.",
  ipucuAcik: "Sua dica grátis de hoje está pronta.", ipucuUcretliNot: "A dica grátis de hoje já foi usada. Cada nova dica custa 1 estrela.",
  dilAd: "Português", delilTek: "Prova", cizelge: "Ordem", odaHarf: "Sala", hucre: "Célula", kapaliBelge: "???", nehir: "Quem é?", zamanSn: "{n} s", ayarTamam: "Os ajustes são salvos.",
  kilitliVaka: "O caso de hoje está resolvido", arsivNot: "Rejogar o arquivo não afeta sua sequência.", sezonDevam: "A história continua…", hikayeBitti: "Você resolveu todos os casos da corrente.", ilkAcilis: "Bem-vindo, detetive.",
  yerIn: "em «{r}»", dilSec: "Idioma", demoBtn: "▶ Ver demo", nasilBtn: "❓ Como jogar", hikayeNot: "As histórias dos casos ainda não estão traduzidas para este idioma; elas aparecem em inglês.",
  harita: "Mapa", sandik: "Baú", album: "Álbum", susler: "Acessórios", bilgi: "Cartões de dicas", ogretmen: "Professor / responsável", koleksiyon: "Coleção",
  yer: {
    liman: ["Cais", "Armazém da Alfândega", "Barraca de Pesca", "Farol", "Escritório do Porto"], otel: ["Saguão", "Jardim de Inverno", "Cozinha", "Sótão", "Porão"],
    tiyatro: ["Palco", "Bastidores", "Camarote", "Sala de Figurinos", "Porão"], muze: ["Salão das Esculturas", "Arquivo", "Jardim", "Ateliê de Restauro", "Cofre"],
    tren: ["Vagão-Restaurante", "Vagão-Dormitório", "Locomotiva", "Vagão de Bagagem", "Vagão Postal"], konak: ["Biblioteca", "Sala de Estar", "Estufa", "Adega", "Escritório"],
    hastane: ["Enfermaria", "Laboratório", "Jardim", "Farmácia", "Sala do Diretor"], kabare: ["Bar", "Palco", "Camarim", "Terraço", "Sala do Caixa"],
    rasat: ["Cúpula", "Biblioteca", "Laboratório", "Jardim", "Porão"], gemi: ["Convés", "Cabine", "Casa de Máquinas", "Ponte de Comando", "Porão de Carga"],
    carsi: ["Pátio", "Casa de Chá", "Antiquário", "Telhado", "Adega"], gazete: ["Redação", "Gráfica", "Arquivo", "Telhado", "Sala do Editor"]
  },
  nh: {
    baslik: "Como jogar", onceki: "Voltar", sonraki: "Avançar", tamam: "Entendi", izle: "▶ Ver a demo", sayfa: "{a} / {b}",
    s: [
      { b: "O objetivo", m: "Todo dia surge um caso. Alguém morreu e <b>só um</b> suspeito é culpado. Leia o que os suspeitos dizem, estude as provas e aponte o culpado.<br>Os casos formam uma <b>corrente</b>: resolver o caso de hoje deixa a história continuar amanhã e aumenta sua sequência. Se perder um dia, a sequência quebra, mas os casos resolvidos continuam resolvidos." },
      { b: "Três abas", m: "<b>Depoimentos</b> — toque num suspeito para ler o que ele diz. Use o botão de marca para marcá-lo como <b>Mentiroso?</b>, <b>Honesto?</b> ou <b>Descartado</b>.<br><b>Provas</b> — objetos e registros que são sempre verdadeiros.<br><b>Notas</b> — sua área de trabalho: uma lista, uma tabela de salas ou uma linha do tempo. Nada é conferido até você acusar alguém." },
      { b: "Casos de mentiroso", m: "Todo caso mostra uma <b>regra</b> no topo, por exemplo “O culpado mente; os inocentes sempre dizem a verdade.” A fala de um mentiroso é falsa, a de um honesto é verdadeira.<br><b>Exemplo.</b> Ayla: “Berk está mentindo.” · Berk: “Não fui eu.” · Cem: “Deniz é honesto.” · Deniz: “Foi Ayla ou Cem.”<br><b>1.</b> Só uma pessoa mente: o culpado.<br><b>2.</b> Se Berk mentisse, ele seria o culpado, e então Deniz seria honesto. Mas Deniz diz “Ayla ou Cem”: contradição! Logo Berk é honesto.<br><b>3.</b> Se Berk é honesto, o “Berk está mentindo” de Ayla é falso: Ayla é a mentirosa, ou seja, a culpada. A fala de Deniz também se encaixa. Caso resolvido." },
      { b: "Casos de álibi", m: "Nos casos de <b>álibi</b>, cada suspeito diz onde estava em três horários. Todos, menos o culpado, dizem a verdade; o culpado mente sobre o momento-chave. Cada sala tinha exatamente uma pessoa em cada faixa de horário e ninguém entrou na mesma sala duas vezes.<br><b>Exemplo.</b> Salas: A Salão, B Escritório, C Jardim. A morte foi às 21:30 em B. Provas: “21:00 · Ayla estava no Salão”, “21:30 · Berk estava no Salão”, “21:30 · Ayla estava no Jardim”.<br><b>1.</b> Às 21:30 Berk está no Salão e Ayla no Jardim: a única pessoa que pode estar em B é Cem.<br><b>2.</b> Cem diz “Às 21:30 eu estava no Jardim”, mas Ayla estava lá (uma pessoa por sala): Cem mente. O culpado é Cem." },
      { b: "Casos de linha do tempo", m: "Nos casos de <b>linha do tempo</b>, a vítima é ouvida viva ao telefone e depois morre. A ÚNICA pessoa que visitou <b>entre a ligação e a morte</b> é o culpado. As visitas nunca se sobrepõem.<br><b>Exemplo.</b> Provas: “Berk chegou antes da ligação”, “Logo depois da ligação, Cem chegou”, “Ayla chegou depois da morte”.<br><b>1.</b> Ordem: Berk · ☎ ligação · Cem · ☠ morte · Ayla.<br><b>2.</b> Só Cem está entre a ligação e a morte: o culpado é Cem. Na aba Notas você pode organizar os eventos nessa ordem." },
      { b: "Dicas, estrelas, prêmios", m: "Cada caso dá até <b>3 estrelas</b>; cada acusação errada e cada dica paga custa 1 estrela (sempre sobra pelo menos 1). Você tem uma dica grátis por dia: ela aponta um depoimento ou uma prova importante, ou descarta um inocente.<br>Cada caso de história resolvido abre uma nova peça do <b>mosaico do Confidente</b>. Pontos, patentes, emblemas, o mapa, o baú de estrelas, o álbum e os acessórios vêm de lá também." },
      { b: "Erros comuns", m: "• Acreditar num depoimento sem ler a regra.<br>• Esquecer que, em algumas regras, o culpado pode dizer a verdade (“vigarista habilidoso”).<br>• Acusar antes de testar todos os depoimentos.<br>• Nos casos de álibi: esquecer que uma sala tem uma pessoa por vez.<br>• Nos casos de linha do tempo: esquecer que a ligação e a morte são eventos a colocar na ordem.<br>Uma acusação errada não encerra o caso: o suspeito é descartado e você continua; só custa uma estrela." }
    ]
  },
  demo: {
    oner: { b: "Quer uma demo rápida?", m: "O detetive resolve um caso sozinho e explica o motivo de cada passo. Leva cerca de um minuto.", izle: "▶ Ver a demo", atla: "Agora não" },
    baslik: "Caso demo: O pequeno cais", atla: "Pular ▶▶", tekrar: "↻ Ver de novo", bitir: "Começar a jogar", izliyor: "Demo em andamento — não precisa tocar em nada",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Pescador", "Faroleiro", "Marujo", "Carregador"], kurban: "Capitão Rey|chefe do cais", itiraf: "Ayla soube que o capitão tinha notado sua carga contrabandeada e o empurrou do cais.", kanca: "Caso demo: nada é gravado no seu progresso real.",
    d: [
      "Bem-vindo! Vamos resolver um caso pequeno juntos. O detetive vai tocar sozinho; você só observa e aprende.",
      "Primeiro, a regra: o culpado mente e todos os outros dizem a verdade. Ou seja, exatamente uma pessoa está mentindo.",
      "Ayla diz: “Berk está mentindo.” Vamos guardar isso.",
      "Berk diz: “Não fui eu.”",
      "Deniz diz: “Foi Ayla ou Cem.”",
      "Vamos testar uma ideia: suponha que Berk seja o mentiroso. Então Berk é o culpado e Deniz é honesto. Mas Deniz diz que o culpado é Ayla ou Cem, não Berk. Contradição!",
      "Então Berk não é o mentiroso. Marcamos Berk como “Honesto”.",
      "Se Berk é honesto, o “Berk está mentindo” de Ayla é falso. Quem diz algo falso é mentiroso, e o mentiroso é o culpado.",
      "Marcamos Ayla como “Mentiroso”.",
      "Vamos conferir com Deniz: “Ayla ou Cem” é verdade, porque é Ayla. Tudo se encaixa.",
      "Tudo se encaixa, então acusamos Ayla. Só acuse quando tiver certeza: uma acusação errada custa uma estrela.",
      "Sim, prender!",
      "Caso encerrado! É assim que funcionam os casos de mentiroso. Os casos de álibi e de linha do tempo são explicados em “Como jogar”."
    ]
  },
  bal: {
    kural: "Esta é a regra do caso. Tudo depende dela.", sup: "Toque num suspeito para ouvir o depoimento.", sek: "Troque de aba para ver as provas e suas notas.",
    isaret: "Marque o que você pensa: Mentiroso?, Honesto? ou Descartado.", sucla: "Tem certeza? Toque em ACUSAR. Uma acusação errada custa uma estrela.", ip: "Travou? Uma dica por dia é grátis.", tamam: "Entendi", sonraki: "Próximo"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Porto da Névoa", tema1: "O Selo Azul", tema2: "O Confidente",
    setA: "Mosaico do Confidente", setB: "Cenários", setC: "Saco de provas",
    mozParca: "Peça do mosaico {n}",
    mek: { liman: "Porto", otel: "Hotel", tiyatro: "Teatro", muze: "Museu", tren: "Trem noturno", konak: "Mansão", hastane: "Hospital", kabare: "Cabaré", rasat: "Observatório", gemi: "Navio", carsi: "Bazar", gazete: "Jornal" },
    kan: { sigara: "Bituca de cigarro", gozluk: "Lente de óculos quebrada", sapka: "Fibra de chapéu", atki: "Fio de cachecol", telefon: "Telefone tocando", saat: "Relógio parado", anahtar: "Chave antiga", defter: "Livro-caixa lacrado" },
    yuvaSapka: "Chapéu", yuvaGozluk: "Óculos", yuvaAtki: "Cachecol", yuvaEl: "Mão",
    sus: { fotr: "Chapéu fedora", kasket: "Boné de aba curta", gozluk: "Óculos redondos", atki: "Cachecol vermelho", buyutec: "Lupa", defter: "Caderno" },
    rozetBilgi: "Você ganha esses emblemas resolvendo casos.",
    kart: {
      A: { b: "Lógica do mentiroso", m: "Se uma regra diz “exatamente uma pessoa mente”, teste cada depoimento com “e se fosse verdade?”. Se isso levar a uma contradição, o depoimento é mentira.", q: "Pela regra, só o culpado mente. Alguém diz “fui eu”, mas a fala contradiz os outros depoimentos verdadeiros. O que se conclui?", o: ["A fala é verdadeira", "A fala é mentira; o mentiroso é o culpado", "A regra está errada"] },
      B: { b: "Tabela de álibi", m: "Cada sala tem exatamente uma pessoa em cada faixa de horário. Quando uma célula é conhecida, as outras opções da sua linha e coluna são eliminadas.", q: "Às 21:30 Berk está no Salão e Ayla no Jardim. Quem pode estar no Escritório?", o: ["Berk", "Ayla", "A pessoa que sobra"] },
      C: { b: "Linha do tempo", m: "Ao colocar eventos em ordem, “logo depois” significa que ninguém entrou no meio.", q: "O telefone tocou, logo depois Cem chegou, e então aconteceu a morte. Quem está entre a ligação e a morte?", o: ["Cem", "Quem chegou antes de Cem", "Quem chegou depois da morte"] },
      celiski: { b: "Contradição", m: "Se duas falas não podem ser verdadeiras ao mesmo tempo, pelo menos uma é mentira. Achar uma contradição é o caminho mais curto até o mentiroso.", q: "“Berk é honesto” e “Berk está mentindo” podem ser verdadeiras ao mesmo tempo?", o: ["Sim", "Não", "Às vezes"] },
      eleme: { b: "Eliminação", m: "Descarte quem com certeza é inocente; conforme as opções diminuem, a resposta fica clara.", q: "Você descartou com certeza três dos quatro suspeitos. O que faz?", o: ["Misturo todos de novo", "Acuso quem sobrou", "Desisto do caso"] },
      defter: { b: "Tomar notas", m: "Anotar o que você sabe libera a mente. Casos difíceis são só a soma de pequenas notas.", q: "Para que serve a aba Notas?", o: ["Organizar minhas próprias notas", "Achar o resultado automaticamente", "Ganhar pontos"] },
      delil: { b: "Provas e depoimentos", m: "Provas são sempre verdadeiras; depoimentos dependem da regra. Comece pelas provas, depois passe aos depoimentos.", q: "Qual é sempre verdadeiro?", o: ["Todo depoimento", "As provas", "A fala do culpado"] },
      kontrol: { b: "Conferir duas vezes", m: "Ao chegar a uma conclusão, releia todos os depoimentos com base nela. Se mesmo um não se encaixar, pense de novo.", q: "O que fazer depois de achar o culpado?", o: ["Acusar na hora", "Conferir se todos os depoimentos se encaixam", "Pegar mais uma dica"] },
      sabir: { b: "Paciência", m: "Uma acusação errada não encerra o jogo, mas custa uma estrela. Em vez de correr, confira mais uma vez.", q: "O que acontece depois de uma acusação errada?", o: ["O caso termina", "O suspeito é descartado e 1 estrela se perde", "Nada"] }
    }
  }
};
