"use strict";
// Fener Adası · çekicilik aşama 2 (TASARIM-CEKICILIK.md § 2): günün bulmacası, fener nöbeti, paylaşım,
// arkadaşa bölüm bağlantısı (?bolum=N), süs ve mevsim yardımcıları. cekim.js'ten sonra yüklenir.
//
// KAYIT: günlük sonuçları, nöbet ve günlük yıldızları YALNIZ çekirdek anahtarındaki (fener-adasi-cekim-v1) sayaçlarda
// tutulur (Cekicilik.olay(ad, { miktar }) — sayaçlar yalnız artar). fener-adasi-v1'e günlük/misafir ilerlemesi yazılmaz
// (yalnız +1 yağ, mevcut yagEkle ile). Çekirdeğin kendi günlük kaydı (olay "bolumBitti" + gunluk) KULLANILMAZ: o kayıt
// her günlük çözüşte albümden RASTGELE öğe verir (mektup, fener kartı, final seti) ve oyunun belirlenimci albümünü bozar.
//
// Sayaçlar (fg = Fener günlük): gün numarası D = 2026-11-30'dan (Pzt, 0) gün farkı; #N = D (2026-12-01 = #1); hafta = D / 7
//   fgHafta  = hafta·128 + bu hafta oynanan (ödülü alınmış) günlerin maskesi (bit 0 Pzt … 6 Paz)
//   fgHaftaN = hafta·128 + bu hafta O GÜN çözülen günlerin maskesi (nöbet için)
//   fgSon · fgBas · fgSay · fgTaban · fgEnUzun : son nöbet günü · nöbetin başladığı gün · o gün çözülen toplam · nöbet başındaki toplam · en uzun nöbet
//   fgYildiz : günlükten kazanılan toplam yıldız (toplam ve harcanabilir yıldıza eklenir)
//   fgTamHafta : 7 günü de çözülen hafta sayısı (inci) · fgCmtIlk : ilk yakışta çözülen Cumartesi
//   fgRGun · fgRA · fgRB · fgR1–4 : bugünün İLK sonucu (paylaşım satırları); kodlu sayaçta değer = (sayaç mod K)

const GSAF = Cekicilik.saf;
const HAFTA_BAS = "2026-11-30";   // Pazartesi: gün numarası 0 (#1 = 2026-12-01)
const GUN_ACILIS = 12;            // kayit.seviye ≥ 12: 11. bölüm (ilk karanlık bölüm) bitince açılır
const GUN_MUM = [1, 2, 3, 3, 4, 5, 3];   // zorluk mumları (Pzt … Paz)
const NOBET_TASI = [3, 7, 14, 30, 50, 100];

// ---------- saat (test: ?tarih=2026-12-31T23:00 ya da gunlukSaat(() => new Date(…))) ----------
const TARIH_ZORLA = (() => {
  const m = /[?&]tarih=(\d{4})-(\d{2})-(\d{2})(?:T(\d{1,2})(?::(\d{2}))?)?/.exec(location.search);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], m[4] != null ? +m[4] : 12, m[5] != null ? +m[5] : 0) : null;
})();
let saatKaynak = () => (TARIH_ZORLA ? new Date(TARIH_ZORLA.getTime()) : new Date());
const simdi = () => { const d = saatKaynak(); return d instanceof Date && !isNaN(d) ? d : new Date(); };
const bugunA = () => GSAF.tarihAnahtar(simdi());
function gunlukSaat(f) {   // test kancası: tarihi ver (çekirdeğin mevsim sınıfları da aynı saate uyar)
  saatKaynak = typeof f === "function" ? f : () => new Date();
  mevsimOnbellek = null;
  try { Cekicilik._test.saatAyarla(simdi); } catch (e) {}
}
if (TARIH_ZORLA) { try { Cekicilik._test.saatAyarla(simdi); } catch (e) {} }

const gunNo = k => GSAF.gunFarki(HAFTA_BAS, k);   // 0 = 2026-11-30 Pzt
const gunAnahtar = D => GSAF.gunEkle(HAFTA_BAS, D);
const pzt = k => (GSAF.haftaGunu(k) + 6) % 7;    // 0 Pzt … 6 Paz
function gunAdi(k, bicim) {
  try { const [y, a, g] = k.split("-").map(Number); return new Intl.DateTimeFormat(DIL, { weekday: bicim || "long" }).format(new Date(y, a - 1, g, 12)); } catch (e) { return k; }
}
function tarihKisa(k) {
  try { const [y, a, g] = k.split("-").map(Number); return new Intl.DateTimeFormat(DIL, { dateStyle: "short" }).format(new Date(y, a - 1, g, 12)); } catch (e) { return k; }
}

// ---------- mevsim (çekirdek tarihten; test: ?mevsim=kis|ilkbahar|yaz|sonbahar|yilbasi|fisek) ----------
const MEVSIM_ZORLA = (() => { const m = /[?&]mevsim=(kis|ilkbahar|yaz|sonbahar|yilbasi|fisek)\b/.exec(location.search); return m ? m[1] : null; })();
let mevsimOnbellek = null, mevsimZaman = 0;
function gorunumMevsim() {
  const an = performance.now();
  if (mevsimOnbellek && an - mevsimZaman < 1000) return mevsimOnbellek;
  const d = simdi(), m = GSAF.mevsim(d), ay = d.getMonth() + 1, gn = d.getDate(), sa = d.getHours();
  // yılbaşı süsleri Aralık'ın başından 7 Ocak'a dek (çekirdeğin aralığı 15 Ara–7 Oca; TASARIM § 2.F.2 süsleri Aralık başında etkin sayar)
  // havai fişek: 31 Aralık 18:00 – 1 Ocak 01:00 (gece gökyüzünde)
  let o = { ad: m.ad, yilbasi: !!m.yilbasi || ay === 12, fisek: (ay === 12 && gn === 31 && sa >= 18) || (ay === 1 && gn === 1 && sa < 1) };
  if (MEVSIM_ZORLA) o = MEVSIM_ZORLA === "yilbasi" || MEVSIM_ZORLA === "fisek" ? { ad: "kis", yilbasi: true, fisek: MEVSIM_ZORLA === "fisek" } : { ad: MEVSIM_ZORLA, yilbasi: false, fisek: false };
  mevsimOnbellek = o; mevsimZaman = an;
  return o;
}

// ---------- süsler: takılı mı (çizim her karede sorar; önbellekli, susDegisti'de silinir) ----------
let susOnbellek = null;
function susOnbellekSil() { susOnbellek = null; if (typeof adaEkOnbellek !== "undefined") adaEkOnbellek = null; }
function susVar(id) {
  if (!susOnbellek) { susOnbellek = new Set(); try { Object.values(Cekicilik.susTakililar()).forEach(s => susOnbellek.add(s.id)); } catch (e) {} }
  return susOnbellek.has(id);
}

// ---------- sayaç yardımcıları (çekirdek anahtarı; yalnız artar, olay başına en çok 1e6) ----------
const SY = () => { try { return Cekicilik.durum().sayac || {}; } catch (e) { return {}; } };
function sayacArtir(ad, n, kaz) {
  n = Math.floor(n);
  while (n > 0) { const m = Math.min(n, 1e6), k = Cekicilik.olay(ad, { miktar: m }); if (kaz && k && k.length) kaz.push(...k); n -= m; }
}
function sayacKur(ad, deger, kaz) { const v = SY()[ad] || 0; if (deger > v) sayacArtir(ad, deger - v, kaz); }
function kodYaz(ad, yuk, K, kaz) { const v = SY()[ad] || 0; sayacArtir(ad, (Math.floor(v / K) + 1) * K + yuk - v, kaz); }
function maskeYaz(ad, D, kaz) {   // haftalık maske sayacına bit ekler; eski hafta (saat geri alındı) yazılmaz
  const v = SY()[ad] || 0, W = Math.floor(D / 7), vW = Math.floor(v / 128), m = vW === W ? v % 128 : 0;
  if (vW > W) return -1;
  const yeni = W * 128 + (m | (1 << (D % 7)));
  if (yeni > v) sayacArtir(ad, yeni - v, kaz);
  return m | (1 << (D % 7));
}
function haftaMaske(s, ad, W) { const v = s[ad] || 0, vW = Math.floor(v / 128); return vW === W ? v % 128 : vW > W ? -1 : 0; }

// günlük yıldızları (ilerleme() → toplamYildiz; çekirdek sık sorar, önbellekli)
let gunYildizSay = null;
function gunlukYildiz() { if (gunYildizSay == null) gunYildizSay = SY().fgYildiz || 0; return gunYildizSay; }

// ---------- fener nöbeti (haftada bir kaçırılan gün bozmaz, ikincisi sıfırlar) ----------
// L: son o-gün çözülen gün; S: nöbetin başladığı gün. L'den sonra son'a kadar (dahil) haftalara göre en çok kaçırılan gün sayısı.
// L'nin haftasında L'den önceki günler maskeden okunur; nöbet başından önceki günler sayılmaz. L'den önceki haftalar
// sonraki çözüşte zaten denetlenmiştir.
function kacanEnCok(s, son) {
  const L = s.fgSon || 0, S = s.fgBas || 0, wL = Math.floor(L / 7), wS = Math.floor(son / 7);
  if (son <= L) return 0;
  if (wS - wL >= 2) return 7;   // arada tümüyle kaçırılmış bir hafta
  const maske = haftaMaske(s, "fgHaftaN", wL);
  let en = 0;
  for (let w = wL; w <= wS; w++) {
    let n = 0;
    for (let d = Math.max(w * 7, S); d <= Math.min(w * 7 + 6, son); d++) {
      if (d === L) continue;
      if (d < L && (maske < 0 || ((maske >> (d % 7)) & 1))) continue;
      n++;
    }
    en = Math.max(en, n);
  }
  return en;
}
function nobetHesapla(s, k) {   // k gününe göre: { n: sürüyorsa gün sayısı, en, sondu }
  const D = gunNo(k), L = s.fgSon || 0, en = s.fgEnUzun || 0, n = (s.fgSay || 0) - (s.fgTaban || 0);
  if (!L) return { n: 0, en, sondu: false };
  if (D <= L) return { n, en, sondu: false };   // bugün çözüldü (saat geri alındıysa da bozulmaz)
  return kacanEnCok(s, D - 1) >= 2 ? { n: 0, en, sondu: true } : { n, en, sondu: false };
}
function nobetIsle(D, kaz) {   // o gün çözülen günün bulmacası: nöbeti uzatır (aynı gün / geri alınmış saat sayılmaz)
  const s = SY(), L = s.fgSon || 0, say = s.fgSay || 0;
  if (L && D <= L) return null;
  const yeni = !L || kacanEnCok(s, D - 1) >= 2;
  if (yeni) { sayacKur("fgBas", D, kaz); sayacKur("fgTaban", say, kaz); }
  sayacKur("fgSon", D, kaz);
  maskeYaz("fgHaftaN", D, kaz);
  sayacArtir("fgSay", 1, kaz);
  const n = say + 1 - (yeni ? say : (s.fgTaban || 0));
  if (n > (s.fgEnUzun || 0)) sayacKur("fgEnUzun", n, kaz);
  if (NOBET_TASI.includes(n)) kaz.push({ tur: "nobet", simge: "🕯️", baslik: t("gun.kutla", { n }) });
  return n;
}

// ---------- günün sonucu (yalnız bugünün ilk çözüşü; paylaşım satırları) ----------
function sonucYaz(D, s, kaz) {
  const sy = SY(); if ((sy.fgRGun || 0) >= D) return;
  const G = Math.min(7, bolum && bolum.gemiler ? bolum.gemiler.length : 1), korsanli = !!(bolum && bolum.korsanlar && bolum.korsanlar.length);
  const satir = (s.satir && s.satir.length ? s.satir : [{ a: G, k: false }]).map(r => ({ a: Math.min(7, r.a | 0), k: !!r.k }));
  const yak = Math.min(4095, Math.max(1, s.yakma | 0)), slot = yak <= 7 ? satir.slice(0, 7) : satir.slice(0, 5).concat([satir[satir.length - 1]]);
  sayacKur("fgRGun", D, kaz);
  kodYaz("fgRA", (s.yildiz & 3) | (Math.min(7, gunIpucu) << 2) | (G << 5) | ((korsanli ? 1 : 0) << 8), 1024, kaz);
  kodYaz("fgRB", yak, 4096, kaz);
  for (let j = 0; j < 4; j++) {
    const kod = i => (slot[i] ? (slot[i].a | (slot[i].k ? 8 : 0)) : 0);
    kodYaz("fgR" + (j + 1), kod(j * 2) | (kod(j * 2 + 1) << 4), 256, kaz);
  }
}
function sonucOku(s, D) {
  if ((s.fgRGun || 0) !== D) return null;
  const A = (s.fgRA || 0) % 1024, yak = (s.fgRB || 0) % 4096, slot = [];
  for (let j = 0; j < 4; j++) { const v = (s["fgR" + (j + 1)] || 0) % 256; slot.push(v & 15, v >> 4); }
  const satir = slot.map(v => ({ a: v & 7, k: !!(v & 8) }));
  return { yildiz: A & 3, ipucu: (A >> 2) & 7, gemi: (A >> 5) & 7, korsanli: !!((A >> 8) & 1), yakma: yak, satir: yak <= 7 ? satir.slice(0, yak) : satir.slice(0, 6) };
}
// paylaşım satırları: ışık alan gemiler önce (hangisi olduğu söylenmez); korsan uyandıysa 👀; son satır ✅ (korsanlı ve hiç uyanmadıysa 😴)
function sonucSatirlari(r) {
  const satir = (x, i, son) => "🔥" + i + " " + "⛵".repeat(x.a) + "🌑".repeat(Math.max(0, r.gemi - x.a)) + (x.k ? " 👀" : "") + (son ? " ✅" + (r.korsanli && !r.satir.some(y => y.k) ? " 😴" : "") : "");
  if (r.yakma <= 7) return r.satir.map((x, i) => satir(x, i + 1, i === r.satir.length - 1));
  return r.satir.slice(0, 5).map((x, i) => satir(x, i + 1, false)).concat(["…", satir(r.satir[5], r.yakma, true)]);
}
const yildizMetni = y => "⭐".repeat(y) + "☆".repeat(3 - y);
function gunPaylasimMetni(k, r, nobet) {
  const hg = pzt(k), lrm = DIL === "ar" ? "\u200E" : "";
  const l = ["🏝️ " + t("ui.baslik") + " · " + Cekicilik.metin("gunun") + " #" + gunNo(k),
    "📅 " + tarihKisa(k) + " · " + gunAdi(k) + " (" + t("gun.z" + hg) + ")",
    ...sonucSatirlari(r),
    yildizMetni(r.yildiz) + " · 💡" + r.ipucu + (nobet > 0 ? " · 🕯️ " + t("gun.nobet", { n: nobet }) : "")];
  return l.map((x, i) => (i >= 2 ? lrm : "") + x).join("\n");   // Arapçada emoji satırları soldan sağa (LRM); bağlantı ve ad yok
}

// ---------- günün bulmacası: hafta günü tablosu (§ 2.A.2) + günlük tohum; bolumOlustur(0, P, tohum) ----------
// kaya / yem / sabit aynı z ile parametre() eğrilerinden (game.js ile aynı tablolar)
const GUN_TABLO = [
  { z: .22, w: 6, h: 7, gemi: 2, ayna: 5, minPar: 3 },                                         // Pzt kolay
  { z: .30, w: 6, h: 8, gemi: 3, ayna: 6, minPar: 4, sy: 1 },                                   // Sal kolay+ (sabit, yem)
  { z: .38, w: 7, h: 8, gemi: 3, ayna: 8, minPar: 5, sy: 1, prizma: 1 },                        // Çar orta (+ prizma)
  { z: .45, w: 7, h: 8, gemi: 4, ayna: 9, minPar: 6, sy: 1, prizma: 1, zincir: 1 },             // Per orta+ (+ zincir 1 grup)
  { z: .52, w: 7, h: 9, gemi: 4, ayna: 10, minPar: 7, sy: 1, prizma: 1, korsan: 2 },            // Cum zor (+ korsan 2)
  { z: .62, w: 7, h: 9, gemi: 5, ayna: 12, minPar: 8, sy: 1, korsan: 3, zincir: 2, sisRenk: 1 }, // Cmt en zor (korsan + zincir + sis ya da renk)
  { z: .42, w: 7, h: 9, gemi: 5, ayna: 9, minPar: 5, sy: 1, prizma: 1, renk: 1 },               // Paz aile (prizma + renk)
];
function gunlukParam(k) {
  const hg = pzt(k), T = GUN_TABLO[hg], z = T.z, sayi = nk => Math.round(egri(z, nk));
  const tohum = GSAF.tohum("fener-adasi|gunluk|" + k);   // çekirdeğin günlük tohumu (cihaz yerel tarihi)
  const sis = !!T.sisRenk && (tohum & 1) === 0, renk = !!T.renk || (!!T.sisRenk && !sis);
  return { hg, tohum, P: {
    no: 0, z, tur: "gunluk", w: T.w, h: T.h, ayna: T.ayna, gemi: T.gemi, minPar: T.minPar, enFazla: 14,
    kaya: sayi([[0, 1], [.06, 2], [.15, 4], [.3, 7], [.42, 9], [.7, 9], [1, 8]]),
    yem: T.sy ? sayi([[0, 1], [.1, 2], [.2, 3], [.3, 4], [.42, 3], [.55, 2]]) : 0,
    sabit: T.sy ? ZORLUK.basamak(z, [[0, 1], [.25, 2], [.4, 3]]) : 0,
    prizma: T.prizma || 0, sis, renk, karanlik: true, zincir: T.zincir || 0, zincirBoy: 2, korsan: T.korsan || 0,
    mekanik: [T.prizma && "prizma", T.zincir && "zincir", T.korsan && "korsan", sis && "sis", renk && "renk"].filter(Boolean) } };
}
const gunOnbellek = {};
function gunlukBolum(k) {
  if (gunOnbellek[k]) return gunOnbellek[k];
  const { P, hg, tohum } = gunlukParam(k);
  const b = bolumOlustur(0, P, tohum);   // süre sınırı yok: her cihazda aynı bulmaca
  Object.assign(b, { gunluk: true, no: 0, karanlik: true, tarih: k, numara: gunNo(k), hg, tur: "" });
  gunOnbellek[k] = b;
  return b;
}
const gunAcik = () => kayit.seviye >= GUN_ACILIS && gunNo(bugunA()) >= 1;
function gunOdullendi(s, k) { const D = gunNo(k), m = haftaMaske(s, "fgHafta", Math.floor(D / 7)); return m < 0 || !!((m >> (D % 7)) & 1); }
function gunlukBaslik(b) { return gunAdi(b.tarih, "short") + " #" + b.numara; }   // oyun üst çubuğu dar: 📅 rozetinin yanında kısa gün adı + numara

// ipucu sayısı (paylaşımda 💡n): günlükte İpucu düğmesi yağ harcadıysa
let gunIpucu = 0, ipYag = 0;
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#b-ipucu")) ipYag = kayit.yag; }, true);
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#b-ipucu") && ozelMod && ozelMod.tur === "gunluk" && kayit.yag < ipYag) gunIpucu++; });

function gunlukBaslat(k) {
  if (!gunAcik()) return;
  const b = gunlukBolum(k);
  gunIpucu = 0;
  ["gunluk", "giris", "kazandi", "album", "mektup", "dil-liste"].forEach(id => $(id).classList.add("gizli"));
  sesBaslat(); if (typeof cekimIlk === "function") cekimIlk();
  bolumBaslat(0, b, { tur: "gunluk", k });
}

// game.js kazandi(): günün bulmacası çözüldü. Ödül yalnız o günün İLK çözüşünde; sonuç kilitlenir.
function gunlukBitti(mod, s) {
  const k = mod.k, D = gunNo(k), bugunMu = k === bugunA(), sy = SY(), hg = pzt(k), kaz = [];
  const r = { k, bugun: bugunMu, hg, ilk: !gunOdullendi(sy, k), yag: 0, kabuk: false, nobet: null };
  if (!r.ilk) { r.eski = sonucOku(sy, D); return r; }
  try {
    if (maskeYaz("fgHafta", D, kaz) === 127) sayacArtir("fgTamHafta", 1, kaz);   // haftanın 7 günü: inci
    if (s.yildiz > 0) { gunYildizSay = gunlukYildiz() + s.yildiz; sayacArtir("fgYildiz", s.yildiz, kaz); }
    if (bugunMu) { r.nobet = nobetIsle(D, kaz); sonucYaz(D, s, kaz); }   // geçmiş gün nöbeti uzatmaz
    if (hg === 5 && s.yakma === 1) sayacArtir("fgCmtIlk", 1, kaz);
    const kb = Cekicilik.albumVer("e" + (hg + 1));
    if (kb && kb.length) { r.kabuk = true; kaz.push(...kb); }
    r.yag = yagEkle(1);
  } catch (e) {}
  gunYildizSay = null;
  if (typeof bekleyen !== "undefined") bekleyen.push(...kaz);   // kazanma kartı kapanınca (cekimKartKapandi) gösterilir
  return r;
}
// ?bolum= ile henüz varılmamış bölüm: yıldız çekirdek anahtarında (misafir), ana kayda yazılmaz
function misafirBitti(s) {
  try {
    const kaz = Cekicilik.olay("bolumBitti", { no: s.no, yildiz: s.yildiz, ipucu: s.ipucu ? 1 : 0, hamle: s.hamle, misafir: true });
    if (kaz && kaz.length && typeof bekleyen !== "undefined") bekleyen.push(...kaz);
  } catch (e) {}
}

// ---------- kazanma kartı (game.js kartCiz sonunda) ----------
function kartOzel(s) {
  const pb = $("b-kart-paylas"), sn = $("b-sonraki");
  pb.innerHTML = ""; pb.append("📤 ", Object.assign(document.createElement("span"), { textContent: Cekicilik.metin("paylas") }));
  if (gorunumMevsim().yilbasi) {   // yılbaşı: yıldızların yanında kar tanesi pırıltısı
    const yz = $("yildizlar");
    [0, 1].forEach(i => { const e = document.createElement("span"); e.className = "kar-pirilti k" + i; e.setAttribute("aria-hidden", "true"); e.textContent = "❄"; i ? yz.append(e) : yz.prepend(e); });
  }
  if (s.gunluk) {
    const g = s.gun || {}, h = $("kazandi-hediye");
    h.innerHTML = ""; h.classList.remove("gizli");
    const bas = document.createElement("div"); bas.className = "hediye-baslik"; h.append(bas);
    const liste = document.createElement("div"); liste.className = "hediye-liste"; h.append(liste);
    const oge = (dugum, metin) => { const d = document.createElement("span"); d.className = "hediye"; d.append(dugum, Object.assign(document.createElement("span"), { textContent: metin })); liste.append(d); };
    if (g.ilk) {
      bas.textContent = t("gun.odul");
      const kt = document.createElement("canvas"), dpr2 = Math.min(devicePixelRatio || 1, 2.5);
      kt.width = kt.height = Math.round(30 * dpr2); kt.style.width = kt.style.height = "30px"; kt.className = "hediye-ikon";
      const cx = kt.getContext("2d"); cx.scale(dpr2, dpr2); kabukCiz(cx, g.hg, 15, 16, 24);
      oge(kt, t("kb." + (g.hg + 1)));
      oge(document.createTextNode("⭐"), "+" + s.yildiz);
      oge(document.createTextNode("🕯️"), g.yag > 0 ? "+" + g.yag + " " + t("yag.ad") : t("yag.dolu"));
      if (g.nobet > 0) oge(document.createTextNode("🕯️"), t("gun.nobet", { n: g.nobet }));
    } else {
      bas.textContent = t("gun.kilitliSonuc");
      if (g.eski) oge(document.createTextNode("🔥"), String(g.eski.yakma) + "  " + yildizMetni(g.eski.yildiz));
      else h.classList.add("gizli");
    }
    sn.textContent = t("gun.sonucuGor");
    pb.classList.toggle("gizli", !(g.bugun && sonucOku(SY(), gunNo(g.k))));   // geçmiş günün sonucu paylaşılmaz
  } else if (s.baglanti && (s.misafir || s.tekrar)) {
    sn.textContent = t("bag.don", { n: kayit.seviye }).replace(/ ([·•|\-–—]) (\S+)$/, "\u00A0$1\u00A0$2");   // sayı ve ayraç etiketin sonunda yalnız kalmaz
  }
}
// kazanma kartının birincil düğmesi (günlük / bağlantı): game.js b-sonraki
function ozelKartKapat(s) {
  $("kazandi").classList.add("gizli");
  if (s.gunluk) {
    anaEkranaDon(false);
    if (typeof cekimKartKapandi === "function") cekimKartKapandi();   // rozet, set, sandık, nöbet kutlaması
    gunlukAc(s.gun && s.gun.k);
    return;
  }
  if (typeof cekimKartKapandi === "function") cekimKartKapandi();
  bolumBaslat(kayit.seviye);   // kendi bölümüne dön (misafir / tekrar) ya da sıradaki bölüm
}

// ---------- günlük ekranı (§ 2.A.4) ----------
let gunSecili = null;
function gunlukAc(k) {
  if (!gunAcik()) { Cekicilik.bildir({ simge: "🔒", baslik: t("gun.kilit", { n: GUN_ACILIS - 1 }) }); return; }
  const bg = bugunA();
  gunSecili = k && gunNo(k) <= gunNo(bg) && Math.floor(gunNo(k) / 7) === Math.floor(gunNo(bg) / 7) && gunNo(k) >= 1 ? k : bg;
  gunlukCiz();
  $("gunluk").classList.remove("gizli");
  const g = $("b-gun-geri"); if (g) g.focus({ preventScroll: true });
  // bulmaca henüz üretilmediyse boşta üret (düğmeye basınca beklenmesin)
  setTimeout(() => { try { gunlukBolum(gunSecili); } catch (e) {} }, 60);
}
function gunlukKapat() { $("gunluk").classList.add("gizli"); girisGuncelle(); }
function gunlukCiz() {
  const bg = bugunA(), Db = gunNo(bg), W = Math.floor(Db / 7), s = SY(), sec = gunSecili || bg, Ds = gunNo(sec), hg = pzt(sec);
  const oynanan = haftaMaske(s, "fgHafta", W), nb = nobetHesapla(s, bg);
  $("gun-baslik-ad").textContent = Cekicilik.metin("gunun");
  $("gun-baslik-no").textContent = "#" + Ds;
  // haftalık şerit: 🐚✓ çözüldü · ● bugün · 💤 kaçırdığın gün (oynanabilir) · · henüz gelmedi
  const serit = $("gun-serit"); serit.innerHTML = ""; serit.setAttribute("aria-label", Cekicilik.metin("buHafta"));
  for (let i = 0; i < 7; i++) {
    const D = W * 7 + i, k = gunAnahtar(D), cozuldu = oynanan > 0 && !!((oynanan >> i) & 1);
    const durum = D > Db || D < 1 ? "gelecek" : cozuldu ? "cozuldu" : D === Db ? "bugun" : oynanan < 0 ? "gelecek" : "kacan";
    const b = document.createElement("button"); b.type = "button"; b.className = "gun-hucre " + durum + (k === sec ? " secili" : "") + (D === Db ? " bu-gun" : "");
    b.disabled = durum === "gelecek" || (durum === "cozuldu" && D !== Db);
    const ad = document.createElement("span"); ad.className = "gun-ad"; ad.textContent = gunAdi(k, "short");
    const si = document.createElement("span"); si.className = "gun-simge"; si.setAttribute("aria-hidden", "true");
    si.textContent = { cozuldu: "🐚", bugun: "●", kacan: "💤", gelecek: "·" }[durum];
    b.append(ad, si);
    if (durum === "cozuldu") { const ok = document.createElement("span"); ok.className = "gun-tik"; ok.setAttribute("aria-hidden", "true"); ok.textContent = "✓"; b.append(ok); }
    b.setAttribute("aria-label", gunAdi(k) + ": " + (durum === "cozuldu" ? Cekicilik.metin("cozulduKisa") : durum === "bugun" ? Cekicilik.metin("bugun") : durum === "kacan" ? t("gun.dKacan") : t("gun.dGelecek")));
    if (k === sec) b.setAttribute("aria-current", "date");
    b.onclick = () => { cekimSes("dokun"); gunSecili = k; gunlukCiz(); };
    serit.append(b);
  }
  // seçili gün: ad, zorluk mumları
  $("gun-gunad").textContent = gunAdi(sec) + " · " + t("gun.z" + hg);
  const mum = $("gun-mum"); mum.textContent = "🕯️".repeat(GUN_MUM[hg]) + "○".repeat(5 - GUN_MUM[hg]);
  mum.setAttribute("aria-label", Cekicilik.metin("zorluk") + " " + GUN_MUM[hg] + "/5");
  // nöbet
  $("gun-nobet").textContent = nb.sondu && nb.en > 0 ? "🕯️ " + t("gun.yeniNobet", { m: nb.en }) : "🕯️ " + t("gun.nobetSatir", { n: nb.n, m: Math.max(nb.en, nb.n) });
  // sonuç (bugün çözüldüyse) ve düğmeler
  const r = Ds === Db ? sonucOku(s, Db) : null, cozuldu = oynanan > 0 && !!((oynanan >> (Ds % 7)) & 1);
  const kutu = $("gun-sonuc");
  kutu.classList.toggle("gizli", !r);
  if (r) { kutu.textContent = ""; sonucSatirlari(r).concat([yildizMetni(r.yildiz) + " · 💡" + r.ipucu]).forEach(x => { const d = document.createElement("div"); d.textContent = x; d.dir = "ltr"; kutu.append(d); }); }
  const not = $("gun-not"), oyna = $("b-gun-oyna"), tekrar = $("b-gun-tekrar");
  if (Ds === Db && (r || cozuldu)) {
    not.textContent = "✓ " + Cekicilik.metin("cozuldu") + " " + Cekicilik.metin("yarin") + ".";
    oyna.textContent = "📤 " + t("gun.sonucPaylas"); oyna.dataset.is = r ? "paylas" : "tekrar";
    if (!r) oyna.textContent = t("gun.tekrar");
    tekrar.classList.toggle("gizli", !r); tekrar.textContent = t("gun.tekrar");
  } else if (Ds === Db) {
    not.textContent = t("gun.not");
    oyna.textContent = t("gun.oyna"); oyna.dataset.is = "oyna"; tekrar.classList.add("gizli");
  } else {
    not.textContent = "💤 " + t("gun.kacanNot");
    oyna.textContent = t("gun.kacanOyna", { gun: gunAdi(sec) }); oyna.dataset.is = "oyna"; tekrar.classList.add("gizli");
  }
  fitilKucuk($("gun-fitil"));
}
function fitilKucuk(k) {   // günlük ekranında Fitil (takılı fular / şapka ile)
  if (!k) return;
  const boy = 52, d = Math.min(devicePixelRatio || 1, 2.5);
  k.width = k.height = Math.round(boy * d); k.style.width = k.style.height = boy + "px";
  const c = k.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, boy, boy);
  fitilCiz(c, boy * .5, boy * .96, boy * .8, 0, { fular: susVar("fular"), sapka: susVar("kaptanSapka") });
}
function gunlukPaylas() {
  const bg = bugunA(), s = SY(), r = sonucOku(s, gunNo(bg));
  if (!r) return;
  metinPaylas(gunPaylasimMetni(bg, r, nobetHesapla(s, bg).n));
}

// ---------- ana ekrandaki günün bulmacası kartı ----------
function gunlukKartGuncelle() {
  const e = $("b-gunluk"); if (!e) return;
  const bg = bugunA(), acik = gunAcik(), s = acik ? SY() : {}, D = gunNo(bg);
  e.classList.toggle("kilitli", !acik);
  e.querySelector(".serit-baslik").textContent = Cekicilik.metin("gunun");
  let alt = "", sag = "";
  if (!acik) alt = "🔒 " + t("gun.kilit", { n: GUN_ACILIS - 1 });
  else {
    const r = sonucOku(s, D), nb = nobetHesapla(s, bg), cozuldu = gunOdullendi(s, bg) && haftaMaske(s, "fgHafta", Math.floor(D / 7)) >= 0;
    alt = gunAdi(bg) + " · " + t("gun.z" + pzt(bg));
    if (r || cozuldu) { sag = "✓ " + (r ? yildizMetni(r.yildiz) : Cekicilik.metin("cozulduKisa")); }
    if (nb.n > 0) alt += " · 🕯️ " + t("gun.nobet", { n: nb.n });
  }
  e.querySelector(".gun-alt").textContent = alt;
  const sy = e.querySelector(".serit-sayi"); sy.textContent = sag; sy.classList.toggle("gizli", !sag);
  e.classList.toggle("cozuldu", !!sag);
  e.setAttribute("aria-label", Cekicilik.metin("gunun") + ". " + alt + (sag ? ". " + sag : ""));
}

// ---------- paylaşım (§ 2.C): navigator.share → pano + bildirim → seçilebilir metin kutusu ----------
async function metinPaylas(metin) {
  let r = "basarisiz";
  try { r = await Cekicilik.paylas(metin); } catch (e) {}
  if (r === "basarisiz") elleGoster(metin);
  return r;
}
function elleGoster(metin) {
  paylasKatman(null);
  $("pay-secenekler").classList.add("gizli");
  const k = $("pay-elle"); k.classList.remove("gizli");
  const ta = $("pay-metin"); ta.value = metin; ta.rows = 3;
  ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 4, Math.round(innerHeight * .45)) + "px";   // kaydırmadan tamamı görünsün
  setTimeout(() => { try { ta.focus(); ta.select(); } catch (e) {} }, 50);
}
let paySonuc = null;
function paylasSayfasi(s) {   // kazanma kartındaki 📤
  if (s && s.gunluk) { gunlukPaylas(); return; }
  paylasKatman(s);
}
function paylasKatman(s) {
  paySonuc = s;
  $("pay-baslik").textContent = "📤 " + Cekicilik.metin("paylas");
  $("b-pay-resim").lastChild.textContent = t("pay.resim");
  $("b-pay-bag").lastChild.textContent = Cekicilik.metin("arkadasaGonder");
  $("b-pay-bag").classList.toggle("gizli", !(s && s.no > 0));
  $("pay-secenekler").classList.remove("gizli"); $("pay-elle").classList.add("gizli");
  $("pay-elle-not").textContent = t("pay.elle"); $("b-pay-kopyala").textContent = t("pay.kopyala"); $("b-pay-kapat").textContent = t("ui.kapat");
  $("paylas").classList.remove("gizli");
}
function baglantiMetni(s) {
  const y = "⭐".repeat(s.yildiz), n = s.no, http = /^https?:$/.test(location.protocol);
  const l = ["🏝️ " + t("ui.baslik") + " · " + t("ui.bolum", { n }),
    s.karanlik ? t("bag.metinK", { k: s.yakma, y }) : t("bag.metinH", { n: s.hamle, p: s.par, y }),
    http ? location.origin + location.pathname + "?bolum=" + n : t("bag.dosya", { n })];
  return l.join("\n");
}

// ---------- arkadaş bağlantısı (§ 2.D): ?bolum=N · ?gun=YYYY-AA-GG ----------
let bagNo = 0;
function baglantiBak() {
  let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  const varB = q.has("bolum"), varG = q.has("gun");
  if (!varB && !varG) return;
  const ayr = GSAF.baglantiAyristir(location.search, bugunA());
  q.delete("bolum"); q.delete("gun");   // yenilemede tekrar açılmasın
  try { history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q.toString() : "") + location.hash); } catch (e) {}
  if (varB) {
    const n = ayr.bolum;
    if (!n) { setTimeout(() => Cekicilik.bildir({ simge: "🔗", baslik: t("bag.gecersiz") }), 400); return; }
    bagNo = n; baglantiKartCiz(); $("baglanti").classList.remove("gizli");
    setTimeout(() => { try { bolumUret(n); } catch (e) {} }, 0);
    return;
  }
  if (ayr.gun && gunAcik()) gunlukAc(ayr.gun);
}
function baglantiKartCiz() {
  if (!bagNo) return;
  $("bag-no").textContent = t("ui.bolum", { n: bagNo });
  $("bag-baslik").textContent = t("bag.baslik");
  $("bag-not").textContent = bagNo === kayit.seviye ? t("bag.senin") : t("bag.not");
  $("b-bag-oyna").textContent = Cekicilik.metin("oyna");
  $("b-bag-kapat").textContent = t("ui.kapat");
}
function baglantiOyna() {
  const n = bagNo; if (!n) return;
  bagNo = 0;
  ["baglanti", "giris", "gunluk", "kazandi", "album", "mektup", "dil-liste"].forEach(id => $(id).classList.add("gizli"));
  sesBaslat(); if (typeof cekimIlk === "function") cekimIlk();
  bolumBaslat(n, null, { tur: "baglanti", no: n, misafir: n > kayit.seviye });   // misafir: kayit.seviye, hediye, yağ, mektup değişmez
}

// ---------- dil değişince ----------
function gunlukDilYenile() {
  try {
    gunlukKartGuncelle();
    if (!$("gunluk").classList.contains("gizli")) gunlukCiz();
    if (!$("baglanti").classList.contains("gizli")) baglantiKartCiz();
    if (!$("paylas").classList.contains("gizli")) { const elle = !$("pay-elle").classList.contains("gizli"), m = $("pay-metin").value; paylasKatman(paySonuc); if (elle) elleGoster(m); }
  } catch (e) {}
}

// ---------- kurulum ----------
(function gunlukKur() {
  $("b-gunluk").onclick = () => { cekimSes("dokun"); if (typeof cekimIlk === "function") cekimIlk(1); gunlukAc(); };
  $("b-gun-geri").onclick = () => { cekimSes("tik"); gunlukKapat(); };
  $("b-gun-oyna").onclick = () => {
    const is = $("b-gun-oyna").dataset.is;
    if (is === "paylas") { cekimSes("dokun"); gunlukPaylas(); return; }
    gunlukBaslat(gunSecili || bugunA());
  };
  $("b-gun-tekrar").onclick = () => gunlukBaslat(bugunA());
  $("b-bag-oyna").onclick = baglantiOyna;
  $("b-bag-kapat").onclick = () => { cekimSes("tik"); bagNo = 0; $("baglanti").classList.add("gizli"); };
  $("b-pay-resim").onclick = () => { cekimSes("dokun"); $("paylas").classList.add("gizli"); adaPaylas(); };
  $("b-pay-bag").onclick = () => { cekimSes("dokun"); const s = paySonuc; $("paylas").classList.add("gizli"); if (s) metinPaylas(baglantiMetni(s)); };
  $("b-pay-kopyala").onclick = async () => {
    const ta = $("pay-metin"); ta.focus(); ta.select();
    let ok = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(ta.value); ok = true; } } catch (e) {}
    if (!ok) { try { ok = document.execCommand("copy"); } catch (e) {} }
    if (ok) { cekimSes("ac"); Cekicilik.bildir({ simge: "📋", baslik: Cekicilik.metin("kopyalandi") }); $("paylas").classList.add("gizli"); }
    else cekimSes("hata");
  };
  $("b-pay-kapat").onclick = () => { cekimSes("tik"); $("paylas").classList.add("gizli"); };
  $("paylas").addEventListener("click", e => { if (e.target === $("paylas")) $("paylas").classList.add("gizli"); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!$("paylas").classList.contains("gizli")) $("paylas").classList.add("gizli");
    else if (!$("baglanti").classList.contains("gizli")) { bagNo = 0; $("baglanti").classList.add("gizli"); }
    else if (!$("gunluk").classList.contains("gizli")) gunlukKapat();
  });
  gunlukKartGuncelle();
  setInterval(() => { if (!$("giris").classList.contains("gizli")) gunlukKartGuncelle(); }, 30000);   // gece yarısı yeni gün
  baglantiBak();
  // bugünün bulmacası boşta önceden üretilir (Günlük'e girince bekleme olmasın)
  const bosta = window.requestIdleCallback || (f => setTimeout(f, 400));
  bosta(() => { try { if (gunAcik()) gunlukBolum(bugunA()); } catch (e) {} });
  // mevsim selamı, yılda bir kez (TASARIM § 2.F): 1 Ocak "Mutlu yıllar, fenerci!" · 21–27 Mart "Bahar geldi!" · Eylül'ün ilk haftası "Okula hoş geldin!"
  try {
    const d = simdi(), ay = d.getMonth() + 1, gn = d.getDate(), yil = d.getFullYear();
    [[1, 1, 1, "fgYeniYil", "mv.yeniYil", "🎆"], [3, 21, 27, "fgBahar", "mv.bahar", "🌸"], [9, 1, 7, "fgOkul", "mv.okul", "🎒"]].forEach(([a, g1, g2, sayac, anahtar, simge]) => {
      if (ay !== a || gn < g1 || gn > g2 || (SY()[sayac] || 0) >= yil) return;
      sayacKur(sayac, yil);
      setTimeout(() => Cekicilik.bildir({ simge, baslik: t(anahtar) }), 1200);
    });
  } catch (e) {}
})();
