"use strict";
// Kök · kaydırma, adlandırma ve yağmur hakkı metinleri (16 dil). dil/<kod>.js'ten sonra yüklenir.
// [kaydir, ormanAdYer, agacAdYer, yagmurAd, yagmurYagdi, yagmurKazan, yagmurTanit]
const EK_METIN = {
  tr: ["↕ Kaydır · kökünü gör", "Ormanına bir isim ver", "Ağacına isim ver…", "Yağmur hakkı", "🌧️ Yağmur yağdı! +8 sn · kalan {n}", "+{n} yağmur hakkı 🌧️", "🌧️ Süre biterse yağmur bir kez yetişir · {n} hakkın var"],
  en: ["↕ Swipe · see your roots", "Name your forest", "Name your tree…", "Rain chances", "🌧️ Rain! +8 s · {n} left", "+{n} rain 🌧️", "🌧️ If time runs out, rain saves you once · you have {n}"],
  de: ["↕ Wischen · Wurzeln ansehen", "Gib deinem Wald einen Namen", "Gib deinem Baum einen Namen…", "Regen-Chancen", "🌧️ Regen! +8 s · noch {n}", "+{n} Regen 🌧️", "🌧️ Läuft die Zeit ab, rettet dich einmal Regen · du hast {n}"],
  fr: ["↕ Glisse · vois tes racines", "Nomme ta forêt", "Nomme ton arbre…", "Pluies", "🌧️ Pluie ! +8 s · reste {n}", "+{n} pluie 🌧️", "🌧️ Si le temps s'écoule, la pluie te sauve une fois · tu en as {n}"],
  it: ["↕ Scorri · guarda le radici", "Dai un nome al tuo bosco", "Dai un nome al tuo albero…", "Piogge", "🌧️ Pioggia! +8 s · restano {n}", "+{n} pioggia 🌧️", "🌧️ Se il tempo finisce, la pioggia ti salva una volta · ne hai {n}"],
  es: ["↕ Desliza · mira tus raíces", "Ponle nombre a tu bosque", "Ponle nombre a tu árbol…", "Lluvias", "🌧️ ¡Lluvia! +8 s · quedan {n}", "+{n} lluvia 🌧️", "🌧️ Si se acaba el tiempo, la lluvia te salva una vez · tienes {n}"],
  pt: ["↕ Desliza · vê as raízes", "Dá um nome à tua floresta", "Dá um nome à tua árvore…", "Chuvas", "🌧️ Chuva! +8 s · restam {n}", "+{n} chuva 🌧️", "🌧️ Se o tempo acabar, a chuva salva-te uma vez · tens {n}"],
  nl: ["↕ Veeg · bekijk je wortels", "Geef je bos een naam", "Geef je boom een naam…", "Regenkansen", "🌧️ Regen! +8 s · nog {n}", "+{n} regen 🌧️", "🌧️ Is de tijd op, dan redt regen je één keer · je hebt er {n}"],
  pl: ["↕ Przesuń · zobacz korzenie", "Nazwij swój las", "Nazwij swoje drzewo…", "Deszcze", "🌧️ Deszcz! +8 s · zostało {n}", "+{n} deszcz 🌧️", "🌧️ Gdy czas minie, deszcz uratuje cię raz · masz {n}"],
  ru: ["↕ Листай · смотри корни", "Назови свой лес", "Назови своё дерево…", "Дожди", "🌧️ Дождь! +8 с · осталось {n}", "+{n} дождь 🌧️", "🌧️ Если время выйдет, дождь спасёт один раз · у тебя {n}"],
  zh: ["↕ 滑动 · 查看树根", "给你的森林取个名字", "给你的树取个名字…", "降雨次数", "🌧️ 下雨了！+8 秒 · 剩余 {n}", "+{n} 次降雨 🌧️", "🌧️ 时间用完时，雨会救你一次 · 你有 {n} 次"],
  ja: ["↕ スワイプ · 根っこを見る", "森に名前をつけよう", "木に名前をつけよう…", "雨の回数", "🌧️ 雨がふった！+8秒 · 残り{n}", "+{n} 雨 🌧️", "🌧️ 時間切れのとき、雨が一度だけ助けてくれる · 残り{n}回"],
  ko: ["↕ 밀어서 · 뿌리 보기", "숲에 이름을 지어 주세요", "나무에 이름을 지어 주세요…", "비 찬스", "🌧️ 비가 와요! +8초 · 남은 {n}", "+{n} 비 🌧️", "🌧️ 시간이 다 되면 비가 한 번 살려 줘요 · {n}회 남음"],
  ar: ["↕ اسحب · شاهد الجذور", "سمِّ غابتك", "سمِّ شجرتك…", "فرص المطر", "🌧️ مطر! +8 ث · المتبقي {n}", "+{n} مطر 🌧️", "🌧️ إذا انتهى الوقت ينقذك المطر مرة · لديك {n}"],
  hi: ["↕ स्वाइप करें · जड़ें देखें", "अपने जंगल का नाम रखें", "अपने पेड़ का नाम रखें…", "बारिश के मौके", "🌧️ बारिश! +8 से · बचे {n}", "+{n} बारिश 🌧️", "🌧️ समय खत्म होने पर बारिश एक बार बचाएगी · आपके पास {n}"],
  id: ["↕ Geser · lihat akarmu", "Beri nama hutanmu", "Beri nama pohonmu…", "Kesempatan hujan", "🌧️ Hujan! +8 dtk · sisa {n}", "+{n} hujan 🌧️", "🌧️ Jika waktu habis, hujan menolong sekali · kamu punya {n}"],
};
const EK_ANAHTAR = ["kaydir", "ormanAdYer", "agacAdYer", "yagmurAd", "yagmurYagdi", "yagmurKazan", "yagmurTanit"];
Object.entries(EK_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; EK_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });
