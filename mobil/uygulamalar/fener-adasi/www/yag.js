"use strict";
// Fener Adası · 🕯️ fener yağı: oyun boyu kalıcı şans kaynağı (kayit.yag, en çok 9).
// Harcama: 💡 İpucu 1 yağ yakar. Kazanç: hedef hamlede (par) bitir → +1; ilk denemede, geri almadan,
// baştan almadan ve ipucusuz hedefte bitir (kusursuz) → +2; 3 bölüm üst üste hedefte → +1 seri ödülü.
// [gösterge etiketi, tanıtım, harcandı, bitti, hedefte, kusursuz, seri, dolu]
const YAG_METIN = {
  tr: ["Fener yağı", "🕯️ Fener yağın: {n} · 💡 İpucu 1 yağ yakar · hedefte bitirdikçe dolar", "🕯️ 1 yağ yandı · kalan {n}", "🕯️ Yağ bitti · bölümleri hedefte bitirerek kazan", "Hedefte bitirdin! +1 🕯️", "Kusursuz! +2 🕯️", "3 bölüm üst üste hedefte! +1 🕯️", "Kandil dolu · en çok 9 🕯️"],
  en: ["Lamp oil", "🕯️ Lamp oil: {n} · 💡 a hint burns 1 · finish on par to refill", "🕯️ 1 oil burned · {n} left", "🕯️ Out of oil · finish levels on par to earn more", "On par! +1 🕯️", "Flawless! +2 🕯️", "3 levels in a row on par! +1 🕯️", "The lamp is full · 9 🕯️ max"],
  de: ["Lampenöl", "🕯️ Dein Lampenöl: {n} · 💡 ein Tipp verbraucht 1 · füllt sich, wenn du das Ziel erreichst", "🕯️ 1 Öl verbraucht · noch {n}", "🕯️ Kein Öl mehr · erreiche in den Levels das Ziel, dann gibt's neues", "Ziel erreicht! +1 🕯️", "Perfekt! +2 🕯️", "3 Level in Folge das Ziel erreicht! +1 🕯️", "Die Lampe ist voll · höchstens 9 🕯️"],
  fr: ["Huile du phare", "🕯️ Ton huile : {n} · 💡 un indice en brûle 1 · atteins l'objectif pour en regagner", "🕯️ Tu en as brûlé 1 · il en reste {n}", "🕯️ Plus d'huile · atteins l'objectif des niveaux pour en gagner", "Objectif atteint ! +1 🕯️", "Parfait ! +2 🕯️", "Objectif atteint 3 niveaux de suite ! +1 🕯️", "La lampe est pleine · 9 🕯️ maximum"],
  it: ["Olio del faro", "🕯️ Il tuo olio: {n} · 💡 un indizio ne brucia 1 · raggiungi l'obiettivo per ricaricarlo", "🕯️ Ne hai bruciato 1 · ne restano {n}", "🕯️ Olio finito · raggiungi l'obiettivo nei livelli per guadagnarne", "Obiettivo raggiunto! +1 🕯️", "Perfetto! +2 🕯️", "Obiettivo raggiunto in 3 livelli di fila! +1 🕯️", "La lampada è piena · massimo 9 🕯️"],
  es: ["Aceite del faro", "🕯️ Tu aceite: {n} · 💡 cada pista quema 1 · cumple la meta para rellenarlo", "🕯️ Has gastado 1 · te quedan {n}", "🕯️ Sin aceite · cumple la meta en los niveles para ganar más", "¡Meta cumplida! +1 🕯️", "¡Perfecto! +2 🕯️", "¡Meta cumplida en 3 niveles seguidos! +1 🕯️", "La lámpara está llena · máximo 9 🕯️"],
  pt: ["Óleo do farol", "🕯️ O teu óleo: {n} · 💡 cada dica gasta 1 · cumpre a meta para reabastecer", "🕯️ Ardeu 1 de óleo · ainda tens {n}", "🕯️ Acabou o óleo · cumpre a meta nos níveis para ganhar mais", "Meta cumprida! +1 🕯️", "Perfeito! +2 🕯️", "Meta cumprida em 3 níveis seguidos! +1 🕯️", "A candeia está cheia · máximo 9 🕯️"],
  nl: ["Lampolie", "🕯️ Lampolie: {n} · 💡 een hint kost 1 · haal het doel om bij te vullen", "🕯️ 1 olie opgebrand · nog {n} over", "🕯️ Olie op · haal het doel in levels om meer te verdienen", "Doel gehaald! +1 🕯️", "Perfect! +2 🕯️", "3 levels op rij het doel gehaald! +1 🕯️", "De lamp is vol · max. 9 🕯️"],
  pl: ["Olej do latarni", "🕯️ Olej: {n} · 💡 podpowiedź zużywa 1 · osiągaj cel, by go uzupełnić", "🕯️ Zużyto 1 porcję oleju · zostało: {n}", "🕯️ Brak oleju · osiągaj cel na poziomach, by zdobyć więcej", "Cel osiągnięty! +1 🕯️", "Bezbłędnie! +2 🕯️", "Cel osiągnięty 3 razy z rzędu! +1 🕯️", "Lampka pełna · maksymalnie 9 🕯️"],
  ru: ["Масло для маяка", "🕯️ Масло: {n} · 💡 подсказка сжигает 1 · достигай цели, чтобы пополнить", "🕯️ Сгорела 1 порция масла · осталось: {n}", "🕯️ Масло кончилось · достигай цели на уровнях, чтобы получить ещё", "Цель достигнута! +1 🕯️", "Безупречно! +2 🕯️", "Цель достигнута 3 раза подряд! +1 🕯️", "Лампа полна · максимум 9 🕯️"],
  zh: ["灯油", "🕯️ 灯油：{n} · 💡 提示烧掉 1 份 · 达成目标就能补充", "🕯️ 烧掉 1 份灯油 · 还剩 {n}", "🕯️ 灯油用完了 · 过关时达成目标就能获得", "达成目标！+1 🕯️", "完美！+2 🕯️", "连续 3 关达成目标！+1 🕯️", "油灯满了 · 最多 9 🕯️"],
  ja: ["灯台のオイル", "🕯️ オイル：{n} · 💡 ヒント1回でオイル1つ · 目標どおりにクリアでたまる", "🕯️ オイルを1つ使ったよ · のこり {n}", "🕯️ オイルがなくなった · 目標どおりにクリアしてためよう", "目標どおりにクリア！+1 🕯️", "パーフェクト！+2 🕯️", "3ステージれんぞくで目標どおり！+1 🕯️", "ランプはいっぱい · 9 🕯️ まで"],
  ko: ["등대 기름", "🕯️ 등대 기름: {n} · 💡 힌트 1번에 기름 1개 · 목표를 달성하면 채워져요", "🕯️ 기름 1개를 썼어요 · 남은 기름 {n}", "🕯️ 기름이 떨어졌어요 · 목표를 달성해서 모아 보세요", "목표 달성! +1 🕯️", "완벽해요! +2 🕯️", "3단계 연속 목표 달성! +1 🕯️", "등잔이 가득 찼어요 · 최대 9 🕯️"],
  ar: ["زيت المنارة", "🕯️ زيت المنارة: {n} · 💡 التلميح يستهلك 1 · أنهِ ضمن الهدف ليمتلئ من جديد", "🕯️ احترق 1 · بقي {n}", "🕯️ نفد الزيت · أنهِ المراحل ضمن الهدف لتكسب المزيد", "أنهيتَ ضمن الهدف! +1 🕯️", "مثالي! +2 🕯️", "3 مراحل متتالية ضمن الهدف! +1 🕯️", "القنديل ممتلئ · 9 🕯️ كحد أقصى"],
  hi: ["बत्ती का तेल", "🕯️ बत्ती का तेल: {n} · 💡 हर संकेत 1 तेल जलाता है · लक्ष्य में पूरा करो तो फिर भरता है", "🕯️ 1 तेल जला · {n} बचा", "🕯️ तेल ख़त्म · लेवल लक्ष्य में पूरे करो और तेल कमाओ", "लक्ष्य में पूरा किया! +1 🕯️", "एकदम परफ़ेक्ट! +2 🕯️", "लगातार 3 लेवल लक्ष्य में! +1 🕯️", "दीया भरा है · ज़्यादा से ज़्यादा 9 🕯️"],
  id: ["Minyak lampu", "🕯️ Minyak lampu: {n} · 💡 tiap petunjuk membakar 1 · selesai sesuai target untuk isi ulang", "🕯️ 1 minyak terbakar · sisa {n}", "🕯️ Minyak habis · selesaikan level sesuai target untuk dapat lagi", "Sesuai target! +1 🕯️", "Sempurna! +2 🕯️", "3 level berturut-turut sesuai target! +1 🕯️", "Lampu sudah penuh · maks. 9 🕯️"],
};
const YAG_ANAHTAR = ["yag.ad", "yag.tanit", "yag.harca", "yag.yok", "yag.hedef", "yag.kusursuz", "yag.seri", "yag.dolu"];
Object.entries(YAG_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; YAG_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });

// ---- mantık (kayit, kaydet, balon game.js'te tanımlı; çağrıldıkları anda hazırdırlar) ----
const YAG_BASLANGIC = 3, YAG_UST = 9;
function yagGoster(anim) {
  const e = document.getElementById("yag"); if (!e) return;
  e.textContent = "🕯️ " + kayit.yag; e.title = t("yag.ad");
  e.setAttribute("aria-label", t("yag.ad") + ": " + kayit.yag);
  e.classList.toggle("az", kayit.yag === 0);
  if (anim) { e.classList.remove("artti", "azaldi"); void e.offsetWidth; e.classList.add(anim); }
  const ip = document.getElementById("ipucu-yag"); if (ip) ip.textContent = "🕯️1";
}
// n yağ ekle (üst sınır 9). Gerçekte eklenen miktarı döndürür.
function yagEkle(n) {
  const once = kayit.yag;
  kayit.yag = Math.min(YAG_UST, kayit.yag + n); kaydet();
  const eklenen = kayit.yag - once;
  if (eklenen > 0) yagGoster("artti");
  return eklenen;
}
// 1 yağ yak; yağ yoksa false
function yagHarca() {
  if (kayit.yag <= 0) { yagGoster("azaldi"); return false; }
  kayit.yag--; kaydet(); yagGoster("azaldi");
  return true;
}
// Bölüm sonu ödülü. d = { hamle, par, ipucu, temiz } → { miktar, anahtarlar[] } (metinler dil değişince yeniden çevrilsin diye anahtar)
function yagOdulHesapla(d) {
  const sonuc = { miktar: 0, anahtarlar: [] };
  const hedefte = !d.ipucu && d.hamle <= d.par;
  if (!hedefte) { kayit.seri = 0; return sonuc; }
  if (d.temiz) { sonuc.miktar += 2; sonuc.anahtarlar.push("yag.kusursuz"); }
  else { sonuc.miktar += 1; sonuc.anahtarlar.push("yag.hedef"); }
  kayit.seri = (kayit.seri || 0) + 1;
  if (kayit.seri >= 3) { kayit.seri = 0; sonuc.miktar += 1; sonuc.anahtarlar.push("yag.seri"); }
  return sonuc;
}
