"use strict";
// Fener Adası · çekicilik aşama 4 metinleri (Fitil'in konuşmaları, ses ve rehber ayarları) — 16 dil.
// dil/bilgi.js'ten sonra, karakter.js'ten önce yüklenir. Tasarım: TASARIM-CEKICILIK.md § 4.B.
// [f.olsun, f.harika, f.takildi, ak.ortam, ak.titre, ak.fitil]
const KARAKTER_ANAHTAR = ["f.olsun", "f.harika", "f.takildi", "ak.ortam", "ak.titre", "ak.fitil"];
const KARAKTER_METIN = {
  tr: ["Olsun! Işık nereye gitti, bakalım.", "Harika plan!", "Işığın yolunu parmağınla izleyelim mi? Fenerden başla, her aynada dön.", "Dalga sesi", "Titreşim", "Fitil konuşsun"],
  en: ["That's okay! Let's see where the light went.", "Great plan!", "Shall we trace the light's path with a finger? Start at the lighthouse and turn at each mirror.", "Wave sounds", "Vibration", "Let Wick talk"],
  de: ["Macht nichts! Schauen wir, wohin das Licht gegangen ist.", "Toller Plan!", "Sollen wir den Weg des Lichts mit dem Finger verfolgen? Starte am Leuchtturm und biege an jedem Spiegel ab.", "Wellenrauschen", "Vibration", "Docht darf sprechen"],
  fr: ["Ce n'est pas grave ! Regardons où la lumière est allée.", "Super plan !", "Suivons le chemin de la lumière du doigt ? Pars du phare et tourne à chaque miroir.", "Bruit des vagues", "Vibration", "Mèche parle"],
  it: ["Non fa niente! Vediamo dove è andata la luce.", "Ottimo piano!", "Seguiamo il percorso della luce con il dito? Parti dal faro e gira a ogni specchio.", "Suono delle onde", "Vibrazione", "Stoppino parla"],
  es: ["¡No pasa nada! Veamos adónde fue la luz.", "¡Gran plan!", "¿Seguimos el camino de la luz con el dedo? Empieza en el faro y gira en cada espejo.", "Sonido de olas", "Vibración", "Que Mecha hable"],
  pt: ["Tudo bem! Vamos ver para onde a luz foi.", "Ótimo plano!", "Vamos seguir o caminho da luz com o dedo? Comece no farol e vire em cada espelho.", "Som das ondas", "Vibração", "Pavio fala"],
  nl: ["Geeft niets! Kijk waar het licht heen ging.", "Mooi plan!", "Zullen we het pad van het licht met je vinger volgen? Begin bij de vuurtoren en draai bij elke spiegel.", "Golfgeluid", "Trillen", "Lontje praat mee"],
  pl: ["Nic nie szkodzi! Zobaczmy, gdzie poszło światło.", "Świetny plan!", "Prześledźmy drogę światła palcem? Zacznij od latarni i skręcaj przy każdym lustrze.", "Dźwięk fal", "Wibracje", "Knotek mówi"],
  ru: ["Ничего! Посмотрим, куда ушёл свет.", "Отличный план!", "Проведём пальцем по пути света? Начни с маяка и поворачивай у каждого зеркала.", "Шум волн", "Вибрация", "Фитилёк говорит"],
  zh: ["没关系！看看光去哪儿了。", "好计划！", "我们用手指跟着光走一遍吧？从灯塔出发，每到一面镜子就拐弯。", "海浪声", "震动", "小灯芯说话"],
  ja: ["だいじょうぶ！光がどこへ行ったか見てみよう。", "すごい作戦！", "光の道すじを指でたどってみよう。灯台から始めて、鏡ごとに曲がるよ。", "波の音", "バイブレーション", "ともしびが話す"],
  ko: ["괜찮아! 빛이 어디로 갔는지 보자.", "멋진 계획이야!", "손가락으로 빛의 길을 따라가 볼까? 등대에서 시작해서 거울마다 꺾어 봐.", "파도 소리", "진동", "심지가 말하기"],
  ar: ["لا بأس! لنرَ أين ذهب الضوء.", "خطة رائعة!", "هل نتتبع طريق الضوء بإصبعك؟ ابدأ من المنارة وانعطف عند كل مرآة.", "صوت الأمواج", "الاهتزاز", "فتيل يتحدث"],
  hi: ["कोई बात नहीं! देखें रोशनी कहाँ गई।", "शानदार योजना!", "क्या हम उँगली से रोशनी का रास्ता देखें? प्रकाशस्तंभ से शुरू करो और हर शीशे पर मुड़ो।", "लहरों की आवाज़", "कंपन", "बाती बोले"],
  id: ["Tidak apa-apa! Mari lihat ke mana cahayanya pergi.", "Rencana hebat!", "Yuk ikuti jalur cahaya dengan jarimu? Mulai dari mercusuar dan belok di setiap cermin.", "Suara ombak", "Getar", "Sumbu bicara"],
};
Object.entries(KARAKTER_METIN).forEach(([kod, m]) => { const d = DILLER[kod] = DILLER[kod] || {}; KARAKTER_ANAHTAR.forEach((a, i) => d[a] = m[i]); });
