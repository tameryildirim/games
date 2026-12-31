"use strict";
// Simit Sarayı · ☕ çay molası hakkı metinleri (16 dil). Mantık game.js'te (cay* işlevleri).
// Hak oyun boyu kalıcıdır (kayit.cay, en çok 9). Mesai süresi biterken bir hak kendiliğinden harcanır: +10 sn (mesaide bir kez).
// Kazanma: arka arkaya 5 müşteriye yanlışsız/gecikmesiz servis → +1 (mesaide bir kez) · kusursuz mesai → +2.
// [gösterge etiketi, mola harcandı, seri ödülü, kusursuz mesai, tanıtım, özet satırı]
const CAY_METIN = {
  tr: ["Çay molası hakkı", "☕ Çay molası! +10 sn · kalan {n}", "Harika seri! +1 çay molası ☕", "Kusursuz mesai! +2 çay molası ☕", "☕ Süre biterse bir çay molası +10 sn kazandırır · {n} molan var", "+{n} çay molası ☕"],
  en: ["Tea breaks", "☕ Tea break! +10 s · {n} left", "Great streak! +1 tea break ☕", "Perfect shift! +2 tea breaks ☕", "☕ When time runs out, a tea break gives you +10 s · you have {n}", "+{n} tea break ☕"],
  de: ["Teepausen", "☕ Teepause! +10 s · noch {n}", "Tolle Serie! +1 Teepause ☕", "Perfekte Schicht! +2 Teepausen ☕", "☕ Läuft die Zeit ab, bringt eine Teepause +10 s · du hast {n}", "+{n} Teepause ☕"],
  fr: ["Pauses thé", "☕ Pause thé ! +10 s · reste {n}", "Belle série ! +1 pause thé ☕", "Service parfait ! +2 pauses thé ☕", "☕ Quand le temps s'écoule, une pause thé donne +10 s · tu en as {n}", "+{n} pause thé ☕"],
  it: ["Pause tè", "☕ Pausa tè! +10 s · restano {n}", "Gran serie! +1 pausa tè ☕", "Turno perfetto! +2 pause tè ☕", "☕ Se il tempo finisce, una pausa tè ti dà +10 s · ne hai {n}", "+{n} pausa tè ☕"],
  es: ["Pausas para el té", "☕ ¡Pausa para el té! +10 s · quedan {n}", "¡Gran racha! +1 pausa para el té ☕", "¡Turno perfecto! +2 pausas para el té ☕", "☕ Si se acaba el tiempo, una pausa para el té te da +10 s · tienes {n}", "+{n} pausa para el té ☕"],
  pt: ["Pausas para o chá", "☕ Pausa para o chá! +10 s · restam {n}", "Ótima série! +1 pausa para o chá ☕", "Turno perfeito! +2 pausas para o chá ☕", "☕ Se o tempo acabar, uma pausa para o chá dá +10 s · tens {n}", "+{n} pausa para o chá ☕"],
  nl: ["Theepauzes", "☕ Theepauze! +10 s · nog {n}", "Mooie reeks! +1 theepauze ☕", "Perfecte dienst! +2 theepauzes ☕", "☕ Is de tijd op, dan geeft een theepauze +10 s · je hebt er {n}", "+{n} theepauze ☕"],
  pl: ["Przerwy na herbatę", "☕ Przerwa na herbatę! +10 s · zostało {n}", "Świetna seria! +1 przerwa na herbatę ☕", "Idealna zmiana! +2 przerwy na herbatę ☕", "☕ Gdy czas się skończy, przerwa na herbatę daje +10 s · masz {n}", "+{n} przerwa na herbatę ☕"],
  ru: ["Чайные перерывы", "☕ Чайный перерыв! +10 с · осталось {n}", "Отличная серия! +1 чайный перерыв ☕", "Идеальная смена! +2 чайных перерыва ☕", "☕ Если время выйдет, чайный перерыв даст +10 с · у тебя {n}", "+{n} чайный перерыв ☕"],
  zh: ["喝茶休息次数", "☕ 喝茶休息！+10 秒 · 剩余 {n}", "连续好评！+1 次喝茶休息 ☕", "完美的一天！+2 次喝茶休息 ☕", "☕ 时间用完时，喝茶休息能多给 10 秒 · 你有 {n} 次", "+{n} 次喝茶休息 ☕"],
  ja: ["お茶休憩", "☕ お茶休憩！+10秒 · 残り{n}", "連続成功！お茶休憩 +1 ☕", "パーフェクト！お茶休憩 +2 ☕", "☕ 時間切れのとき、お茶休憩で +10秒 · 残り{n}回", "お茶休憩 +{n} ☕"],
  ko: ["차 한잔 휴식", "☕ 차 한잔 휴식! +10초 · 남은 {n}", "연속 성공! 휴식 +1 ☕", "완벽한 장사! 휴식 +2 ☕", "☕ 시간이 다 되면 차 한잔 휴식이 +10초를 줘요 · {n}회 남음", "휴식 +{n} ☕"],
  ar: ["استراحات الشاي", "☕ استراحة شاي! +10 ث · المتبقي {n}", "سلسلة رائعة! +1 استراحة شاي ☕", "وردية مثالية! +2 استراحة شاي ☕", "☕ إذا انتهى الوقت تمنحك استراحة الشاي +10 ث · لديك {n}", "+{n} استراحة شاي ☕"],
  hi: ["चाय ब्रेक", "☕ चाय ब्रेक! +10 से · बचे {n}", "बढ़िया सिलसिला! +1 चाय ब्रेक ☕", "बेदाग शिफ़्ट! +2 चाय ब्रेक ☕", "☕ समय खत्म होने पर चाय ब्रेक +10 से देता है · तुम्हारे पास {n}", "+{n} चाय ब्रेक ☕"],
  id: ["Rehat minum teh", "☕ Rehat minum teh! +10 dtk · sisa {n}", "Beruntun! +1 rehat teh ☕", "Jualan sempurna! +2 rehat teh ☕", "☕ Jika waktu habis, rehat teh memberi +10 dtk · kamu punya {n}", "+{n} rehat teh ☕"],
};
const CAY_ANAHTAR = ["cay.ad", "b.cayMolasi", "b.caySeri", "b.cayKusursuz", "b.cayTanit", "ui.cayKazan"];
Object.entries(CAY_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; CAY_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });
