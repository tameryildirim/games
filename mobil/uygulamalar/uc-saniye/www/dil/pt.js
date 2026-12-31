"use strict";
DILLER.pt = {
  ad: "Três Segundos", baslik: "TRÊS SEGUNDOS", ana: "Início", dur: "Pausar",
  puan: "PONTOS", tur: "RODADA", seri: "SEQUÊNCIA", can: "VIDAS", sure: "Tempo",
  oyna: "Jogar", gunluk: "Jogo do dia", gunlukAlt: "Hoje, as mesmas regras para todos", serbest: "Jogo livre",
  nasil: "Como jogar", rozetler: "Medalhas", ayarlar: "Configurações", menu: "Menu", kapat: "Fechar", devam: "Continuar", yeniden: "Recomeçar", bitir: "Encerrar o jogo",
  rekor: "Recorde", gunSeri: "{n} dias seguidos", gunSeriYok: "Sequência: jogue o jogo do dia", hafta: "Esta semana (neste aparelho)", haftaBos: "Ainda não há jogos. Sua primeira pontuação aparecerá aqui.",
  altyazi: "Você tem três segundos por rodada. As regras se acumulam: não esqueça as antigas!",
  klavye: "Teclado: 1–6 casas · Espaço: PULAR · P: pausar",
  yeniKural: "NOVA REGRA", anladim: "Entendi", hazir: "Toque quando estiver pronto. O tempo ainda não corre.",
  atla: "PULAR", duraklatildi: "Pausado",
  bitti: "Fim de jogo", skor: "Pontos", yeniRekor: "Novo recorde!", rekoraKaldi: "Faltam {n} pontos para o recorde", turSayisi: "Rodadas", isabet: "Acertos", enSeri: "Maior sequência",
  gunRekor: "Melhor de hoje: {n}", yarin: "O jogo do dia muda todo dia. Sequência: {n} dias.", tekrar: "De novo", yeniRozet: "Nova medalha", haftaSira: "Você é o {n}º desta semana",
  nedenYanlis: "Errado", nedenSure: "Tempo esgotado", dogruSuydu: "Esta era a certa",
  ses: "Som", muzik: "Música", dil: "Idioma", acik: "Ligado", kapali: "Desligado", otomatik: "Auto", az: "Menos movimento", azAlt: "Desativa tremores e flashes.", desen: "Padrões de cor", desenAlt: "Adiciona padrões às cores para daltonismo.", tema: "Tema", kilitli: "Desbloqueia com {n} pontos",
  temalar: { gece: "Noite", neon: "Neon", gunbatimi: "Pôr do sol" },
  renkler: ["Vermelho", "Azul", "Verde", "Amarelo", "Roxo"], renkYe: ["o vermelho", "o azul", "o verde", "o amarelo", "o roxo"],
  sekiller: ["Círculo", "Quadrado", "Triângulo", "Losango"], sekilYe: ["os círculos", "os quadrados", "os triângulos", "os losangos"],
  kisa: { banRenk: "Sem {a}", banSekil: "Sem {a}", cift: "Só pares", tek: "Só ímpares", enBuyuk: "O maior", enKucuk: "O menor", ayna: "Espelho", atla: "Senão PULAR" },
  uzun: {
    banRenk: "Não toque em {a}!", banSekil: "Não toque em {a}!", cift: "Toque só nos números PARES.", tek: "Toque só nos números ÍMPARES.",
    enBuyuk: "Entre as que sobraram, escolha o MAIOR número.", enKucuk: "Entre as que sobraram, escolha o MENOR número.",
    ayna: "ESPELHO! Seus toques são invertidos na horizontal: toque na casa do lado oposto ao alvo.", atla: "Se nenhuma casa servir, aperte PULAR."
  },
  rozetAd: { ilk: "Primeiro passo", p100: "Centena", p500: "Quinhentos", p1000: "Milhar", p2500: "Mestre", kombo10: "Sequência 10", kombo25: "Sequência 25", tur10: "Dez rodadas", tur25: "Vinte e cinco rodadas", tur40: "Quarenta rodadas", kural8: "Senhor das regras", gunluk1: "Jogador do dia", seri3: "3 dias seguidos", seri7: "7 dias seguidos", ayna: "Mestre do espelho", atla: "Pulo certeiro", kusursuz: "Impecável" },
  rozetAlt: { ilk: "Termine seu primeiro jogo.", p100: "Faça 100 pontos em um jogo.", p500: "Faça 500 pontos em um jogo.", p1000: "Faça 1000 pontos em um jogo.", p2500: "Faça 2500 pontos em um jogo.", kombo10: "10 acertos seguidos.", kombo25: "25 acertos seguidos.", tur10: "Aguente 10 rodadas.", tur25: "Aguente 25 rodadas.", tur40: "Aguente 40 rodadas.", kural8: "Jogue com as oito regras ativas (rodada 36).", gunluk1: "Termine o jogo do dia uma vez.", seri3: "Jogue o jogo do dia 3 dias seguidos.", seri7: "Jogue o jogo do dia 7 dias seguidos.", ayna: "10 acertos com o Espelho ativo.", atla: "5 acertos usando PULAR.", kusursuz: "Jogue ao menos 15 rodadas sem errar e termine o jogo." },
  izle: "Ver um jogo de exemplo", tekrarIzle: "Ver de novo", demoAtla: "Pular", ileri: "Avançar", onceki: "Voltar", adim: "{a}/{b}", basla: "Começar a jogar",
  ilkOneri: "Primeira vez? Veja um jogo de exemplo em 30 segundos.", simdiDegil: "Agora não", demoEtiket: "JOGO DE EXEMPLO", digerAyar: "Mais configurações", izliyorsun: "Jogo de exemplo: nada é salvo.",
  adimB: ["Objetivo", "Três segundos", "Uma só casa certa", "As regras se acumulam", "Oito regras", "Multiplicador", "Vidas", "PULAR e ESPELHO", "Dicas e erros comuns"],
  adimM: [
    "Seu objetivo: aguentar o máximo de rodadas e fazer a maior pontuação.",
    "Você tem três segundos por rodada. A barra de cima diminui; toque antes que acabe.",
    "Em cada rodada, só UMA casa está certa. Leia as regras, encontre-a e toque.",
    "A cada 5 rodadas chega uma regra nova. As antigas continuam valendo: pense em todas juntas!",
    "Abaixo está cada uma das oito regras. A moldura verde é a casa certa, o X é a errada.",
    "A cada 5 acertos seguidos, seu multiplicador aumenta (até ×5). Um erro o zera.",
    "Você tem 3 vidas. Uma casa errada ou o tempo esgotado tira uma. Com zero, o jogo acaba.",
    "PULAR: aperte quando nenhuma casa obedecer às regras. ESPELHO: seus toques são invertidos na horizontal.",
    "Dica: elimine primeiro as casas proibidas, depois escolha a maior/menor. Erros comuns: esquecer uma regra antiga, esquecer o Espelho, tocar com pressa."
  ],
  ornek: { banRenk: "Vermelho proibido: toque na azul.", banSekil: "Círculo proibido: toque no quadrado.", cift: "Só pares: toque no 4.", tek: "Só ímpares: toque no 5.", enBuyuk: "O maior dos restantes: 9.", enKucuk: "O menor dos restantes: 3.", ayna: "A casa certa está à esquerda; toque na da direita.", atla: "Nenhuma serve: PULAR!" },
  dm: [
    "Este é um jogo de exemplo. Só assista: nada é salvo.",
    "Você tem 3 segundos por rodada. A barra de cima está diminuindo.",
    "Leia a regra: «{k}»",
    "Só uma casa obedece à regra. Vamos tocar nela!",
    "Certo! Quanto mais tempo sobra, mais pontos.",
    "Chegou uma regra nova: «{k}» As antigas continuam valendo!",
    "Acertos seguidos aumentam o multiplicador.",
    "Nenhuma casa serve. Nesse caso, aperta-se PULAR!",
    "Você está pronto! Agora é a sua vez."
  ],
  bal: ["Leia a regra e toque na única casa que serve. Antes que a barra acabe!", "Um toque errado tira uma vida. Sem pressa, leia a regra de novo.", "Os acertos seguidos estão aumentando o multiplicador!", "Chegou uma regra nova: não esqueça as antigas!"],
  cek: {
    parilti: "Brilho", refleks: "Reflexo", maskot: "Pixi",
    bolge: ["Rua da Largada", "Praça das Cores", "Oficina das Formas", "Salão dos Espelhos", "Túnel da Velocidade", "Torre dos Três Segundos"],
    set: { renk: "Gemas coloridas", sekil: "Coleção de formas" },
    oge: { r0: "Gema vermelha", r1: "Gema azul", r2: "Gema verde", r3: "Gema amarela", r4: "Gema roxa", s0: "Círculo", s1: "Quadrado", s2: "Triângulo", s3: "Losango", s4: "Relógio" },
    yuva: { sapka: "Chapéu", gozluk: "Óculos", fular: "Cachecol" },
    sus: { sapka1: "Chapéu vermelho", sapka2: "Chapéu de coroa", gozluk1: "Óculos de sol", gozluk2: "Óculos de estrela", fular1: "Cachecol azul", fular2: "Cachecol dourado" },
    kart: [
      { b: "Tempo de reação", m: "Seu olho vê algo, seu cérebro decide e seu dedo se move. Esse caminho leva cerca de um quarto de segundo.", h: "Frear ao dirigir depende disso.", q: "O que o tempo de reação mostra?", s: ["Quão rápido você responde ao que vê", "O quanto você é forte", "O quanto você é alto"] },
      { b: "Memória de curto prazo", m: "Seu cérebro consegue manter algumas coisas na mente ao mesmo tempo. A maioria das pessoas guarda de 4 a 7 coisas por vez.", h: "Você lembra um número de telefone até anotá-lo.", q: "Para que serve a memória de curto prazo?", s: ["Para manter algo na mente por pouco tempo", "Para sonhar enquanto dorme", "Para comer"] },
      { b: "Números pares e ímpares", m: "Números divisíveis por 2 são pares: 2, 4, 6, 8. Os outros são ímpares: 1, 3, 5, 7, 9.", h: "Em uma rua, os números das casas são pares de um lado e ímpares do outro.", q: "Qual é um número par?", s: ["7", "8", "9"] },
      { b: "Espelhos e esquerda-direita", m: "No espelho, sua mão direita aparece à esquerda. O cérebro fica um pouco mais lento ao inverter o que já conhece.", h: "Ao pentear o cabelo no espelho, você presta atenção na mão.", q: "Na imagem do espelho, em que lado aparece sua mão direita?", s: ["À esquerda", "À direita", "Em nenhum lado"] },
      { b: "Errar", m: "Errar faz parte de aprender. Respirar e olhar com calma gera mais acertos do que ter pressa.", h: "Ao aprender a andar de bicicleta, você cai e tenta de novo.", q: "O que ajuda depois de um erro?", s: ["Desistir logo", "Tentar de novo", "Sair do jogo"] },
      { b: "Descanse os olhos", m: "Olhar muito tempo para uma tela cansa os olhos. Olhar para longe de vez em quando os descansa.", h: "Olhar as árvores pela janela faz bem.", q: "O que fazer quando os olhos estão cansados?", s: ["Olhar a tela mais de perto", "Olhar para longe por um tempo", "Deixar a tela bem clara"] }
    ]
  }
};
