"use strict";
// Uykucu · rüya araç seti
// Bütün rüya modüllerinin üstüne kurulduğu ortak parçalar: sabitler, tohumlu rastgele, geometri,
// sürükle / dokun / döndür yardımcıları, suluboya çizim parçaları, kedi / balık / fare çizimi, parçacıklar.
//
// Ortak rüya arayüzü — ruyaKaydet(tur, { ikon, kucuk(c,x,y,r), yeni(tohum, zorluk) }) ; yeni() şu nesneyi döndürür:
//   sure            : saniye (süre biterse rüya dağılır)
//   nasil()         : tek satır nasıl oynanır metni
//   bilgi()         : üst çubuktaki küçük durum metni ("" olabilir)
//   guncelle(dt)    : oyun içi ilerleme
//   ciz(c, zaman)   : 400×720 dünya koordinatlarında çizim (GORUNUR tamamı boyanır)
//   bas(p) / surukle(p) / birak(p) : işaretçi olayları (dünya koordinatı)
//   ipucu()         : bir ipucu uygular (true = işe yaradı)
//   devam()         : can harcanınca kaldığı yerden sürdür (ilerleme korunur)
//   bitti / basarisiz : bitti = true → kazandı; basarisiz = "sure" | "dustu" | "kacti" → rüya dağıldı
//   ogretici()      : ilk kez oynayana gösterilecek hayalet el hareketi {tur:"surukle",a,b} | {tur:"dokun",p}
//   otoHamle()      : (isteğe bağlı) örnek oynanış için sıradaki hamle
// "Önce düşün, sonra dene" — mantık rüyalarının isteğe bağlı alanları:
//   ogreticiMetin() : ilk açılışta el işaretiyle birlikte bir kez gösterilecek kısa öğretici yazı
//   hamleYildizi()  : true → üçüncü yıldız (yoksa üçüncü yıldız "çabuk"tur: sürenin %35'i kalmışsa)
//   yildizEtiket    : üçüncü yıldızın etiket anahtarı ("ui.yildizHamle" | "ui.yildizDeneme")
//   ipucuMetni()    : ipucundan sonra gösterilecek özel yazı (yoksa "r.<tur>.ipucu")
//   enAz / hamle    : çözücünün bulduğu en az hamle ve oyuncunun hamle sayısı (testler ve bilgi çubuğu)

const W = 400, H = 720;
const YAZI = "'Segoe UI', system-ui, -apple-system, 'Noto Sans', 'Noto Sans CJK SC', 'Microsoft YaHei', 'Yu Gothic', 'Malgun Gothic', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif";
const ALAN = { x0: 16, y0: 96, x1: 384, y1: 628 };    // oynanan bölge (üst ve alt çubukların arası)
const GORUNUR = { x0: 0, y0: 0, x1: W, y1: H };        // ekranda görünen dünya dikdörtgeni (game.js günceller)
const RUYALAR = {};
// ---------- Erişilebilirlik (Aşama 3): çekirdek <html>'e ck-buyuk-yazi / ck-yuksek-karsitlik / ck-renk-koru / ck-az-hareket koyar.
// ERISIM bu sınıfların tuval tarafındaki aynasıdır; erisimYenile() ayar değişince (cekim.js ayarDegisti) ve açılışta çağrılır.
// Büyük yazı: game.js tuval bağlamının font ayarlayıcısını sarar (bütün tuval yazısı ×1.2). Azaltılmış hareket: game.js tuvale
// donmuş zaman verir, süs parçacıkları ve geçiş parlaması azalır. Renk körü: Okabe–Ito paleti + şekil/simge ek göstergeleri.
const ERISIM = { buyuk: false, yuksek: false, kor: false, az: false };
const YAZ_OLCEK = 1.2;
const OKABE = ["#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#D55E00", "#CC79A7"];
function erisimYenile() {
  if (typeof document === "undefined" || !document.documentElement) return;
  const s = document.documentElement.classList;
  ERISIM.buyuk = s.contains("ck-buyuk-yazi"); ERISIM.yuksek = s.contains("ck-yuksek-karsitlik"); ERISIM.kor = s.contains("ck-renk-koru");
  ERISIM.az = s.contains("ck-az-hareket");
  try { if (typeof Cekicilik !== "undefined" && Cekicilik.azHareket()) ERISIM.az = true; } catch (e) {}
  susAzAn = -1e9;   // kedi çiziminin önbelleği hemen yenilensin
}
const RUYA_SIRA = ["yun", "yercekimi", "golge", "kutular", "kanepe", "balik", "yastik", "tektas", "mobilya", "sifre"];
// Mantık rüyaları: el çabukluğu yerine çıkarım isteyenler. Günlük seçimde her gün en az ikisi bulunur.
const MANTIK_RUYALAR = ["yun", "yastik", "tektas", "mobilya", "sifre"];
function ruyaKaydet(tur, tanim) { RUYALAR[tur] = tanim; }
// Zorluk üst bandı: eski günlük plan en çok z = .88 verebiliyordu (.44 temel + 4 × .07 + .08 hafta sonu + .08 oynama).
// Modüller z ≤ .88'de eskisiyle bire bir aynı bulmacayı üretir (kayıtlı planlar ve örnek oynanış değişmez);
// .88 < z ≤ 1 yeni üst banttır ve z = 1 eskiden üretilebilen en zordan biraz daha zordur. ustBant: 0 (z ≤ .88) … 1 (z = 1)
const Z_ESKI_UST = .88;
const ustBant = z => sinirla((z - Z_ESKI_UST) / (1 - Z_ESKI_UST), 0, 1);

// ---------- Uzun soluklu zorluk eğrisi (ortak motor zorluk.js → ZORLUK) ----------
// Oynanan her günün 5 rüyası art arda 5 bölümdür: n = biten gün × 5 + i + 1 → 1000 bölüm ≈ 200 oyun günü.
// Rüyanın z'si motorun dişli z'sinden doğrusal türer (taban + eğim × motor z), üstüne:
//   · gün içi ısınma: her rüya bir öncekinden +.065 (günün ilk rüyası en kolay, beşincisi en zor; eski +.07'nin yerinde).
//     Motorun 10 bölümlük dişi iki güne denk gelir (gün 1'den sayılınca): tek günün (1., 3., …) 1. rüyası "nefes",
//     çift günün 5. rüyası "zor", her 10. günün 5. rüyası "çok zor". Isınma dişle aynı yönde akar, dişi bozmaz.
//   · hafta sonu: +.05 (eski +.08 küçüldü; uzun eğriyle üst üste binip sıçrama yapmasın). Nefes bölümüne eklenmez.
//   · tohumlu küçük oynama ±.025 (eski ±.08): aynı bölüm her gün aynı ayara düşmesin, dişin sırası bozulmasın.
// Kalibrasyon (test/testler.js § 4): 1. gün hafta içi .08–.37 (eski .08–.36) · ≈ 53. gün = eski "7. gün sonrası"
// (.44 temel, gün ortalaması .58) · z = 1 ilk kez 150. gün (çok zor), zor bölümde 174. gün · bölüm 1000 = 200. gün.
const ZORLUK_PLAN = { taban: .08, egim: .70, gunIci: .065, haftaSonu: .05, oynama: .025 };
const ruyaBolumNo = (oynanan, i) => oynanan * 5 + i + 1;
// n: bölüm numarası, i: günün kaçıncı rüyası (0–4), haftaSonu: bool, r: tohumlu rastgele (yoksa oynama yok)
function ruyaZorlugu(n, i, haftaSonu, r) {
  const b = ZORLUK.bilgi(n, []), P = ZORLUK_PLAN;
  const z = P.taban + P.egim * b.z + i * P.gunIci + (haftaSonu && b.tur !== "nefes" ? P.haftaSonu : 0) + (r ? (r() - .5) * 2 * P.oynama : 0);
  return { n: b.n, z: +sinirla(z, 0, 1).toFixed(2), tur: b.tur };
}
// Kart ve üst çubuktaki rozet: "zor" / "cokZor" bölümler (dil anahtarları zr.zor / zr.cokZor)
const zorRozeti = tur => tur === "zor" ? "zr.zor" : tur === "cokZor" ? "zr.cokZor" : null;
// Üçüncü yıldız için en az hamlenin üstüne tanınan küçük hoşgörü (7 → 0, 15 → 1, 31 → 3)
const hamlePayi = h => Math.floor(h / 10);

// ---------- Planlar: gün planı, bölümün kanonik rüyası, Ay Rüyası (çekicilik Aşama 2) ----------
// Gün planı algoritması (game.js gunPlani buradan çağırır): havuzdan 5 mekanik, en az 2 mantık rüyası, karışık sıra,
// zorluk ruyaZorlugu ile. r tohumlu üreteçtir; çağrı sırası eski gunPlani ile birebir aynıdır (eski planlar değişmez).
function planUret(r, oynanan, haftaSonu) {
  const havuz = karistir(RUYA_SIRA.filter(k => RUYALAR[k]), r);
  let tl = havuz.slice(0, 5);
  const mantikMi = k => MANTIK_RUYALAR.includes(k);
  for (const k of havuz.slice(5)) {
    if (tl.filter(mantikMi).length >= 2) break;
    if (mantikMi(k)) tl[tl.map(mantikMi).lastIndexOf(false)] = k;
  }
  tl = karistir(tl, r);
  const b = tl.map((_, i) => ruyaZorlugu(ruyaBolumNo(oynanan, i), i, haftaSonu, r));
  return { t: tl, z: b.map(x => x.z), n: b.map(x => x.n), k: b.map(x => x.tur), r: tl.map(() => ({ y: 0, h: false })), b: false, o: false };
}
// Geçiş günü (K-3): bu günden (dahil) sonra gün planı ve rüya yerleşimi tarihten değil BÖLÜM NUMARASINDAN türer; böylece
// ?bolum=N her cihazda aynı rüyayı açar. Önceki günler eski kuralla kalır; kayda yazılmış planlar hiç değişmez.
// Aşama 2'nin yayın gününün ertesi: o gün açılmış (kayda yazılmış) bugünkü planların yerleşimi gün ortasında değişmesin.
const TOHUM_GECIS = "2026-12-11";
// d. rüya günü (bölüm d×5+1 … d×5+5): tohum "uykucu:blok:d", hafta sonu eki yok. Önbellekli; her çağrı yeni dizi döndürür.
const blokOnbellek = new Map();
function blokPlani(d) {
  let p = blokOnbellek.get(d);
  if (!p) {
    p = planUret(rastgele(metinTohum("uykucu:blok:" + d)), d, false);
    // 1. seri: 5. rüya hep "Yumak şifresi", 1. seride ikili şifre (z .4 → 2 yumak; sonraki serilerde üçlü, dörtlü)
    if (d === 0) { const ti = p.t.indexOf("sifre"); if (ti >= 0 && ti !== 4) [p.t[ti], p.t[4]] = [p.t[4], p.t[ti]]; else if (ti < 0) p.t[4] = "sifre"; p.z[4] = .4; }
    blokOnbellek.set(d, p);
    if (blokOnbellek.size > 500) blokOnbellek.delete(blokOnbellek.keys().next().value);
  }
  return { t: p.t.slice(), z: p.z.slice(), n: p.n.slice(), k: p.k.slice(), r: p.t.map(() => ({ y: 0, h: false })), b: false, o: false };
}
const bolumTohumu = n => metinTohum("uykucu:bolum:" + n);
// N. bölümün her cihazda aynı rüyası: mekanik ve zorluk blok planından, yerleşim bölüm tohumundan
function kanonik(N) {
  const n = Math.max(1, Math.floor(N) || 1), d = Math.floor((n - 1) / 5), i = (n - 1) % 5, p = blokPlani(d);
  return { tur: p.t[i], tohum: bolumTohumu(n), z: p.z[i], k: p.k[i], n };
}
// Ay Rüyası (günün bulmacası, K-1): mekanik tarihten (6 ile 7 aralarında asal → her hafta günü zamanla her mekaniği görür),
// zorluk haftanın gününden (gazete kuralı: Pazartesi kolay … Cumartesi en zor). Tohum çekirdekten gelir (b.tohum).
const AY_SIRA = ["yastik", "yun", "kutular", "tektas", "mobilya", "sifre"];
const AY_Z = [.40, .15, .25, .35, .45, .55, .70];   // Paz, Pzt … Cmt (çekirdeğin haftaGunu sırası)
function ayRuyasi(anahtar) {
  const [y, a, g] = String(anahtar).split("-").map(Number), ms = Date.UTC(y, a - 1, g), no = Math.floor(ms / 86400000), hg = new Date(ms).getUTCDay();
  return { tur: AY_SIRA[((no % 6) + 6) % 6], z: AY_Z[hg], haftaGunu: hg, gunNo: no };
}
// Tuvale sığdırarak yaz: yazı maxW'ye sığana dek küçülür
function metinSigdir(c, metin, x, y, agirlik, boy, maxW) {
  let b = boy;
  do { c.font = agirlik + " " + b + "px " + YAZI; } while (c.measureText(metin).width > maxW && --b > 9);
  c.fillText(metin, x, y);
}
// Hamle sayacı: aynı parçanın art arda hareketleri tek hamle sayılır (en az hamle çözücüleri de böyle sayar);
// parça o hamlenin başındaki yerine dönerse hamle geri alınmış olur.
function hamleSayaci() {
  let son = null, basYer = null;
  return {
    n: 0,
    kaydet(parca, once, sonra) {
      if (once === sonra) return;
      if (son === parca) { if (sonra === basYer) { this.n--; son = null; } return; }
      son = parca; basYer = once; this.n++;
    },
    sifirla() { this.n = 0; son = null; basYer = null; },
  };
}

// ---------- Sayı ve geometri ----------
function rastgele(tohum) {
  let a = tohum >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function metinTohum(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const karistir = (l, r) => { for (let i = l.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const sec = (l, r) => l[(r() * l.length) | 0];
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const yumusak = t => { t = sinirla(t, 0, 1); return t * t * (3 - 2 * t); };
const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// iki doğru parçası gerçekten kesişiyor mu (uç noktaları paylaşanlar sayılmaz)
function kesisir(p1, p2, p3, p4) {
  const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
  const v = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
  return u > 0.001 && u < 0.999 && v > 0.001 && v < 0.999;
}
function noktaDogruUzak(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  const t = l ? sinirla(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
const aci = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
function aciFarki(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }

// ---------- Ortak dokunma araçları ----------
// Sürükleme: tutulan nesne parmakla birlikte, tutuş noktasındaki kayma korunarak taşınır.
function surukleBasla(nesne, p) { return { nesne, kx: nesne.x - p.x, ky: nesne.y - p.y, p0: { x: p.x, y: p.y }, yol: 0 }; }
function surukleIlerle(s, p, sinir) {
  s.yol = Math.max(s.yol, Math.hypot(p.x - s.p0.x, p.y - s.p0.y));
  let x = p.x + s.kx, y = p.y + s.ky;
  if (sinir) { x = sinirla(x, sinir.x0, sinir.x1); y = sinirla(y, sinir.y0, sinir.y1); }
  s.nesne.x = x; s.nesne.y = y;
}
// En yakın nesne (yarıçap içinde)
function enYakin(liste, p, yaricap, filtre) {
  let en = null, ed = yaricap;
  liste.forEach((o, i) => { if (filtre && !filtre(o, i)) return; const d = uzak(o, p); if (d < ed) { ed = d; en = o; } });
  return en;
}
// Döndürme: merkez etrafında parmağın açısı → toplam dönüş (atlamasız)
function dondurBasla(merkez, p, deger) { return { merkez, a0: aci(merkez, p), d0: deger }; }
function dondurIlerle(d, p) { return d.d0 + aciFarki(d.a0, aci(d.merkez, p)); }

// ---------- Suluboya ----------
const kagitOnbellek = new WeakMap();
let kagitTuval = null;
function kagitDeseni(c) {
  if (!kagitTuval) {
    kagitTuval = document.createElement("canvas"); kagitTuval.width = kagitTuval.height = 160;
    const k = kagitTuval.getContext("2d"), r = rastgele(99);
    for (let i = 0; i < 1400; i++) {
      k.fillStyle = r() < .5 ? `rgba(255,255,255,${.05 + r() * .12})` : `rgba(60,40,70,${.03 + r() * .07})`;
      k.fillRect(r() * 160, r() * 160, 1 + r() * 1.5, 1 + r() * 1.5);
    }
    k.lineWidth = .6;
    for (let i = 0; i < 40; i++) {
      k.strokeStyle = `rgba(90,70,100,${.03 + r() * .05})`;
      const x = r() * 160, y = r() * 160, a = r() * 6.28, l = 6 + r() * 14;
      k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + Math.cos(a + 1) * l * .5, y + Math.sin(a + 1) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); k.stroke();
    }
  }
  let d = kagitOnbellek.get(c);
  if (!d) { d = c.createPattern(kagitTuval, "repeat"); kagitOnbellek.set(c, d); }
  return d;
}
// Rastgele suluboya lekeleri: [{x,y,r,renk:"r,g,b",a,hx,hy,f}]
function lekeUret(r, renkler, n, alan = { x0: -60, y0: 0, x1: W + 60, y1: H }) {
  const l = [];
  for (let i = 0; i < n; i++) l.push({ x: lerp(alan.x0, alan.x1, r()), y: lerp(alan.y0, alan.y1, r()), r: 90 + r() * 170,
    renk: renkler[i % renkler.length], a: .18 + r() * .22, hx: 6 + r() * 16, hy: 4 + r() * 12, f: r() * 6.28, h: .15 + r() * .25 });
  return l;
}
// Rüya arka planı: görünen alanın tamamını yumuşak bir geçiş + kayan lekeler + kâğıt dokusuyla boyar
// Suluboya arka plan her karede bÃ¼yÃ¼k yarÄ±Ã§aplÄ± gradyanlarla Ã§iziliyordu (yazÄ±lÄ±m Ã§iziminde kare baÅŸÄ±na ~13 ms). Lekeler Ã§ok yavaÅŸ
// kÄ±pÄ±rdadÄ±ÄŸÄ± iÃ§in dÃ¼ÅŸÃ¼k Ã§Ã¶zÃ¼nÃ¼rlÃ¼klÃ¼ (1/3) bir ara tuvale en Ã§ok 10 kez/sn Ã§izilir, her karede yalnÄ±z o ara tuval yayÄ±lÄ±r.
let sbTuval = null, sbLekeler = null, sbAnahtar = "", sbZaman = -9;
function suluboyaArka(c, ust, alt, lekeler, t) {
  const g = GORUNUR, w = g.x1 - g.x0 + 4, h = g.y1 - g.y0 + 4, cw = Math.max(8, Math.round(w / 3)), ch = Math.max(8, Math.round(h / 3));
  const anahtar = ust + "|" + alt + "|" + cw + "x" + ch + "|" + g.x0 + "," + g.y0;
  if (!sbTuval) sbTuval = document.createElement("canvas");
  if (anahtar !== sbAnahtar || lekeler !== sbLekeler || t < sbZaman || t - sbZaman >= .1) {
    if (sbTuval.width !== cw) sbTuval.width = cw;
    if (sbTuval.height !== ch) sbTuval.height = ch;
    const o = sbTuval.getContext("2d");
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, cw, ch);
    o.setTransform(cw / w, 0, 0, ch / h, -(g.x0 - 2) * cw / w, -(g.y0 - 2) * ch / h);
    suluboyaArkaCiz(o, ust, alt, lekeler, t);
    sbAnahtar = anahtar; sbLekeler = lekeler; sbZaman = t;
  }
  c.drawImage(sbTuval, g.x0 - 2, g.y0 - 2, w, h);
}
function suluboyaArkaCiz(c, ust, alt, lekeler, t) {
  const g = GORUNUR;
  const gr = c.createLinearGradient(0, g.y0, 0, g.y1);
  gr.addColorStop(0, ust); gr.addColorStop(1, alt);
  c.fillStyle = gr; c.fillRect(g.x0 - 2, g.y0 - 2, g.x1 - g.x0 + 4, g.y1 - g.y0 + 4);
  (lekeler || []).forEach(l => {
    const x = l.x + Math.sin(t * l.h + l.f) * l.hx, y = l.y + Math.cos(t * l.h * .8 + l.f) * l.hy;
    const rg = c.createRadialGradient(x, y, 0, x, y, l.r);
    rg.addColorStop(0, `rgba(${l.renk},${l.a})`); rg.addColorStop(.6, `rgba(${l.renk},${l.a * .45})`); rg.addColorStop(1, `rgba(${l.renk},0)`);
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, l.r, 0, 6.2832); c.fill();
  });
}
function kagitUstu(c, alfa = 1) {
  const g = GORUNUR;
  c.save(); c.globalAlpha = alfa; c.fillStyle = kagitDeseni(c); c.fillRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0); c.restore();
}
// Rüyanın kenarlarında hafif, puslu bir hare
function ruyaHaresi(c, renk = "255,240,250", guc = .5) {
  if (ERISIM.yuksek) guc = Math.min(guc, .12);   // yüksek karşıtlık: kenar sisi azalır
  const g = GORUNUR, cx = (g.x0 + g.x1) / 2, cy = (g.y0 + g.y1) / 2, r = Math.hypot(g.x1 - g.x0, g.y1 - g.y0) / 2;
  const rg = c.createRadialGradient(cx, cy, r * .55, cx, cy, r);
  rg.addColorStop(0, `rgba(${renk},0)`); rg.addColorStop(1, `rgba(${renk},${guc})`);
  c.fillStyle = rg; c.fillRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0);
}
function yumusakDaire(c, x, y, r, renk, a) {
  const rg = c.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, `rgba(${renk},${a})`); rg.addColorStop(1, `rgba(${renk},0)`);
  c.fillStyle = rg; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
}
function yuvarlakYol(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// Kabarık bulut gövdesi (x..x+w), üst kenarı tepecikli; ters = alt kenarı tepecikli
function bulutYol(c, x, y, w, h, ters, tohum = 1) {
  const r = rastgele(tohum), n = Math.max(2, Math.round(w / 34));
  c.beginPath();
  if (!ters) {
    c.moveTo(x, y + h);
    for (let i = 0; i <= n; i++) { const px = x + w * i / n, py = y + 8 + r() * 8; if (i === 0) c.lineTo(px, py); else c.quadraticCurveTo(px - w / n / 2, py - 14 - r() * 8, px, py); }
    c.lineTo(x + w, y + h);
  } else {
    c.moveTo(x, y);
    for (let i = 0; i <= n; i++) { const px = x + w * i / n, py = y + h - 8 - r() * 8; if (i === 0) c.lineTo(px, py); else c.quadraticCurveTo(px - w / n / 2, py + 14 + r() * 8, px, py); }
    c.lineTo(x + w, y);
  }
  c.closePath();
}
function yildizYol(c, x, y, r1, r2, n = 5, don = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = don + i * Math.PI / n; i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.closePath();
}
// Küçük resim çerçevesi: daire içine kırpar, arka planı boyar, çizimi yapar (balon, albüm, paylaşım kartı)
function kucukCerceve(c, x, y, r, ust, alt, ciz) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.clip();
  const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, ust); g.addColorStop(1, alt);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.translate(x, y); c.scale(r / 50, r / 50);
  ciz(c);
  c.restore();
}

// ---------- Kedi ----------
// Kürk renkleri: g gövde, k koyu (çizgi/kontur), a açık (vurgu), b göğüs, i kulak içi
const KEDI_RENKLER = [
  { g: "#f0a35e", k: "#c97a3a", a: "#ffd2a0", b: "#fff0dc", i: "#f6b3b0", cizgili: true },   // tarçın
  { g: "#a9abbd", k: "#7d8099", a: "#d6d8e4", b: "#f2f2f7", i: "#efb6c0", cizgili: true },   // duman
  { g: "#3d3849", k: "#221f2a", a: "#5d5769", b: "#6e6780", i: "#c98f9c", cizgili: false },  // gece
  { g: "#f7f0e6", k: "#cdbfac", a: "#ffffff", b: "#fffaf3", i: "#f5b8bf", cizgili: false },  // pamuk
  { g: "#b98b63", k: "#8a6243", a: "#e2c29f", b: "#f5e7d6", i: "#eeb0a8", cizgili: true },   // fındık
];
function kediRenk() { return KEDI_RENKLER[(typeof kayit !== "undefined" && kayit && KEDI_RENKLER[kayit.renk]) ? kayit.renk : 0]; }

// (x,y) = kedinin bastığı yer; s = ölçek (1 ≈ 60 birim boy); poz: otur | uyku | yuru | zipla | ger
// o: { renk, yon(1 sağ/-1 sol), ters (tavanda), goz (true açık), t (zaman), siluet (tek renk), golge }
// ---------- Süsler (çekicilik Aşama 2): baş, yüz, boyun ----------
// Süsler kedinin kendi koordinat sisteminde çizilir (ölçek, yon ve ters kendiliğinden doğru olur).
// kediCiz(…, o): o.susler = { yuva: süs ya da id } verilirse onlar; verilmezse canlı çizimlerde (o.t verilmiş: oda, rüyalar,
// paylaşım kartı, bölge sahnesi) oyuncunun takılı süsleri (KEDI_SUSLER; cekim.js susDegisti ile doldurur).
// o.susler === false ya da o.renk (başka bir kedi: Bulut, renk seçici) → süs yok. Albüm pozları ve küçük resimler o.t vermez → süssüz.
let KEDI_SUSLER = null;
// poz → baş [x, y, r, eğim] · yüz [x, y, r] (yuz() çağrılarıyla aynı) · boyun açısı (baştan gövdeye doğru)
const SUS_NOKTA = {
  uyku: { bas: [25, -19, 13.5, .14], yuz: [26, -20, 13], boyun: .62 },
  otur: { bas: [4, -46, 15, -.04], yuz: [4, -46, 15], boyun: 0 },
  yuru: { bas: [24, -33, 12, -.02], yuz: [25, -34, 12], boyun: .5 },
};
SUS_NOKTA.ger = SUS_NOKTA.otur; SUS_NOKTA.zipla = SUS_NOKTA.yuru;
let susAzAn = -1e9, susAzD = false;
function susAz() {   // azaltılmış hareket (çekirdek ayarı ya da sistem): saniyede bir okunur
  const n = Date.now();
  if (n - susAzAn > 1000) { susAzAn = n; try { susAzD = typeof Cekicilik !== "undefined" && !!Cekicilik.azHareket(); } catch (e) { susAzD = false; } }
  return susAzD;
}
const susId = v => (typeof v === "string" ? v : v && v.id) || null;
function kediSusleri(o) {
  if (o.susler === false || o.renk) return null;
  const l = o.susler || ("t" in o ? KEDI_SUSLER : null);
  return l && typeof l === "object" ? l : null;
}
function susCiz(c, poz, su, o, tm, goz) {
  const bas = susId(su.bas), yz = susId(su.yuz), boy = susId(su.boyun);
  if (!bas && !yz && !boy) return;
  const N = SUS_NOKTA[poz] || SUS_NOKTA.otur, sil = o.siluet || null, az = susAz(), t = az ? 0 : tm, renk = x => sil || x;
  let [hx, hy, hr, eg] = N.bas;
  if (poz === "ger") hy = -46 - (o.ger == null ? 1 : o.ger) * 7;
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  if (boy) { c.save(); c.translate(hx, hy); c.rotate(N.boyun); c.translate(0, hr * .95); c.scale(hr / 15, hr / 15); boyunSusu(c, boy, t, renk, sil); c.restore(); }
  if (yz) { const [fx, fy0, fr] = N.yuz, fy = poz === "ger" ? hy : fy0; c.save(); c.translate(fx, fy); c.scale(fr / 15, fr / 15); yuzSusu(c, yz, renk, sil, !goz && poz === "uyku"); c.restore(); }
  if (bas) { c.save(); c.translate(hx, hy); c.rotate(eg); c.scale(hr / 15, hr / 15); basSusu(c, bas, t, renk, sil, az); c.restore(); }
  c.restore();
}
// Aşağıdaki üç çizim r = 15'lik baş ölçeğindedir (gözler ≈ (−4,8, −0,75) ve (5,7, −0,75); kulak uçları ≈ y −24)
function basSusu(c, id, t, renk, sil, az) {
  const kontur = (w, k) => { if (sil) return; c.lineWidth = w; c.strokeStyle = k; c.stroke(); };
  if (id === "kurdele") {   // sol kulak dibinde pembe fiyonk
    c.save(); c.translate(-9.5, -11.5); c.rotate(-.35);
    [-1, 1].forEach(d => {
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * 4, -5.5, d * 7.5, -4); c.quadraticCurveTo(d * 8.6, 0, d * 7.5, 4); c.quadraticCurveTo(d * 4, 5.5, 0, 0); c.closePath();
      c.fillStyle = renk("#f48fb1"); c.fill(); kontur(1, "#c25b84");
    });
    c.beginPath(); c.arc(0, 0, 2.4, 0, 6.2832); c.fillStyle = renk("#f7a8c4"); c.fill(); kontur(1, "#c25b84");
    if (!sil) { c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = .9; c.beginPath(); c.moveTo(-5.6, -2); c.quadraticCurveTo(-3.6, -3.6, -2, -2.6); c.stroke(); }
    c.restore();
  } else if (id === "uyku-basligi") {   // yana sarkan çizgili külah, ucunda ponpon (kuyrukla aynı ritimde sallanır)
    const s = Math.sin(t * 2.2), ux = 19 + s * 1.6, uy = -14 + Math.abs(s) * .8;
    const yol = () => { c.beginPath(); c.moveTo(-14, -6.5); c.quadraticCurveTo(-13, -27, 3, -29); c.quadraticCurveTo(15 + s, -29, ux, uy); c.quadraticCurveTo(13, -20, 13, -7.5); c.quadraticCurveTo(0, -11.5, -14, -6.5); c.closePath(); };
    yol(); c.save(); c.clip();
    c.fillStyle = renk("#fff3dc"); c.fillRect(-16, -32, 42, 30);
    if (!sil) { c.fillStyle = "#b9a7e8"; for (let x = -28; x < 26; x += 6.5) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x + 3.2, -4); c.lineTo(x + 15.2, -32); c.lineTo(x + 12, -32); c.closePath(); c.fill(); } }
    c.restore();
    yol(); kontur(1, "rgba(110,90,150,.55)");
    c.beginPath(); c.moveTo(-14.6, -6.4); c.quadraticCurveTo(0, -12, 13.6, -7.4); c.strokeStyle = renk("#fffaf2"); c.lineWidth = 3.4; c.stroke();
    c.beginPath(); c.arc(ux, uy, 3.6, 0, 6.2832); c.fillStyle = renk("#ffffff"); c.fill(); kontur(.9, "rgba(150,130,190,.6)");
  } else if (id === "cicek-taci") {   // başın üstünde 5 küçük çiçek
    const yer = [[-12, -9], [-7, -14.5], [0, -16.5], [7, -14.5], [12, -9.5]], ren = ["#f7a8c4", "#fffaf2", "#c9b8f0", "#fffaf2", "#f7a8c4"];
    if (!sil) { c.strokeStyle = "#7fbf8a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-13, -7); c.quadraticCurveTo(0, -20, 13, -7.5); c.stroke(); }
    yer.forEach(([x, y], i) => {
      c.fillStyle = renk(ren[i]);
      for (let p = 0; p < 5; p++) { const a = p / 5 * 6.2832 + i; c.beginPath(); c.arc(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 1.75, 0, 6.2832); c.fill(); }
      if (!sil) { c.fillStyle = "#f2c94c"; c.beginPath(); c.arc(x, y, 1.15, 0, 6.2832); c.fill(); }
    });
  } else if (id === "yildiz-taci") {   // altın taç, üç ucu yıldız; 5 sn'de bir parıltı geçer (azaltılmış harekette durağan)
    c.beginPath(); c.moveTo(-9, -12.5); c.lineTo(-9, -16.5); c.lineTo(-6, -19); c.lineTo(-3.5, -16.5); c.lineTo(0, -21); c.lineTo(3.5, -16.5); c.lineTo(6, -19); c.lineTo(9, -16.5); c.lineTo(9, -12.5); c.quadraticCurveTo(0, -14.5, -9, -12.5); c.closePath();
    c.fillStyle = renk("#f2c94c"); c.fill(); kontur(.9, "#c99a2e");
    [[-6, -20.5, 2.6], [0, -23, 3.2], [6, -20.5, 2.6]].forEach(([x, y, r]) => { yildizYol(c, x, y, r, r * .45); c.fillStyle = renk("#ffd45e"); c.fill(); kontur(.7, "#c99a2e"); });
    if (!sil) {
      c.fillStyle = "#e88aa8"; c.beginPath(); c.arc(0, -14.6, 1.3, 0, 6.2832); c.fill();
      const p = az ? .75 : (t % 5) / .7;
      if (p < 1) { yildizYol(c, -8 + 16 * p, -16, 2.4, .7, 4, 0); c.fillStyle = "rgba(255,255,255,.95)"; c.fill(); }
    }
  }
}
function yuzSusu(c, id, renk, sil, uyuyor) {
  if (id === "uyku-maskesi") {   // uyurken gözlerin üstünde; uyanıkken (rüyada da) alnın üstüne itilmiş
    c.save(); c.translate(.5, uyuyor ? -1 : -11.5); if (!uyuyor) c.rotate(-.06);
    if (!sil) { c.strokeStyle = "#6b4f9a"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-15, .3); c.lineTo(-10, .3); c.moveTo(11, .3); c.lineTo(15.5, .3); c.stroke(); }
    yuvarlakYol(c, -11, -3.7, 22.5, 7.4, 3.6); c.fillStyle = renk("#6b4f9a"); c.fill();
    if (!sil) {
      c.strokeStyle = "#f3e3ff"; c.lineWidth = 1.1;
      [-5.3, 5.2].forEach(x => { c.beginPath(); c.arc(x, -.8, 2.6, .15 * Math.PI, .85 * Math.PI); c.stroke(); [-1.6, 0, 1.6].forEach(d => { c.beginPath(); c.moveTo(x + d, 1.4); c.lineTo(x + d * 1.35, 2.7); c.stroke(); }); });
    }
    c.restore();
  } else if (id === "gozluk") {   // ince altın yuvarlak gözlük, camda küçük parıltı
    const g = [[-4.8, -.75], [5.7, -.75]];
    if (!sil) { c.fillStyle = "rgba(220,240,255,.28)"; g.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.5, 0, 6.2832); c.fill(); }); }
    c.strokeStyle = renk("#d9a53a"); c.lineWidth = 1.1;
    g.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.5, 0, 6.2832); c.stroke(); });
    c.beginPath(); c.moveTo(-1.3, -1.2); c.quadraticCurveTo(.45, -2.6, 2.2, -1.2); c.moveTo(-8.3, -1.4); c.lineTo(-13, -3.2); c.moveTo(9.2, -1.4); c.lineTo(13.5, -3.2); c.stroke();
    if (!sil) { c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = .8; g.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 3.6, 4.4); c.stroke(); }); }
  }
}
function boyunSusu(c, id, t, renk, sil) {
  if (id === "tasma") {   // kırmızı bant, altın çan
    c.strokeStyle = renk("#d9534f"); c.lineWidth = 3.2; c.beginPath(); c.ellipse(0, -3.5, 9.5, 4, 0, .12 * Math.PI, .88 * Math.PI); c.stroke();
    c.fillStyle = renk("#f2c94c"); c.beginPath(); c.arc(0, 2.4, 2.8, 0, 6.2832); c.fill();
    if (!sil) {
      c.strokeStyle = "#a8761e"; c.lineWidth = .8; c.stroke(); c.beginPath(); c.moveTo(0, 2.8); c.lineTo(0, 5.1); c.stroke();
      c.fillStyle = "#a8761e"; c.beginPath(); c.arc(0, 2.6, .7, 0, 6.2832); c.fill();
      c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(-.9, 1.4, .7, 0, 6.2832); c.fill();
    }
  } else if (id === "atki") {   // krem-kırmızı çizgili atkı, yana sarkan püsküllü uç
    c.save(); c.translate(4.5, 1); c.rotate(.25 + Math.sin(t * 2) * .12);
    c.fillStyle = renk("#fff3dc"); c.fillRect(-2.6, 0, 5.2, 11);
    if (!sil) { c.fillStyle = "#e05a5a"; [2, 6].forEach(y => c.fillRect(-2.6, y, 5.2, 2)); c.strokeStyle = "#e05a5a"; c.lineWidth = .9; for (let x = -2; x <= 2.1; x += 1.3) { c.beginPath(); c.moveTo(x, 11); c.lineTo(x, 13.2); c.stroke(); } }
    c.restore();
    c.beginPath(); c.ellipse(0, -3.4, 10.5, 4.6, 0, .05 * Math.PI, .95 * Math.PI); c.lineWidth = 4.6; c.strokeStyle = renk("#fff3dc"); c.stroke();
    if (!sil) { c.save(); c.setLineDash([2.2, 2.6]); c.strokeStyle = "#e05a5a"; c.stroke(); c.restore(); }
  }
}

// ---------- Kedinin ifadeleri ve anlık tepkisi (çekicilik Aşama 4) ----------
// o.ifade: "mutlu" | "kutla" | "saskin" | "uzgun" | "uykulu" (yoksa bugünkü çizim) · o.kulak −1…1 · o.kulakSeg 0…1 (sağ kulak seğirmesi)
// o.esneme 0…1 · o.bak {x,y} (göz bebeği yönü) · o.yanak · o.ifadeGecen (sn; "!" kıvılcımı için; yoksa tepkinin yaşı)
// Canlı çizimlerde (o.t verilmiş, başka renk/siluet/süssüz değil) ifade verilmemişse oyunun anlık tepkisi uygulanır:
// kazanınca "kutla", dağılınca "uzgun" → "mutlu" (kediTepki). Albüm pozları ve başka kediler (Bulut) etkilenmez.
let kediTepkiDurum = null;
function kediTepki(adimlar) {   // [["uzgun", .8], ["mutlu", 1.6]] — sonu null süre = süresiz; kediTepki(null) siler
  kediTepkiDurum = adimlar && adimlar.length ? { t0: performance.now() / 1000, adimlar } : null;
}
function kediTepkiGecen() { return kediTepkiDurum ? performance.now() / 1000 - kediTepkiDurum.t0 : 99; }
function kediTepkiIfade() {
  const d = kediTepkiDurum; if (!d) return null;
  let g = performance.now() / 1000 - d.t0;
  for (const [i, sure] of d.adimlar) { if (sure == null || g < sure) return i; g -= sure; }
  kediTepkiDurum = null; return null;
}
function kediCiz(c, x, y, s, poz, o = {}) {
  const R = o.siluet ? { g: o.siluet, k: o.siluet, a: o.siluet, b: o.siluet, i: o.siluet } : (o.renk || kediRenk());
  const tm = o.t || 0, yon = o.yon || 1, goz = o.goz !== false;
  const canli = "t" in o && !o.renk && !o.siluet && o.susler !== false;
  const ifd = o.siluet ? null : (o.ifade !== undefined ? o.ifade : (canli ? kediTepkiIfade() : null));
  const az = susAz(), ifGecen = o.ifadeGecen != null ? o.ifadeGecen : kediTepkiGecen();
  if (ifd === "kutla" && poz !== "uyku" && !az) y -= Math.abs(Math.sin(tm * 5)) * 9 * s;   // sevinç sıçraması (azaltılmış harekette yok)
  const KUL = o.kulak != null ? o.kulak : ifd === "uzgun" ? -1 : ifd === "saskin" ? 1 : (ifd === "mutlu" || ifd === "kutla") ? .3 : 0;
  c.save(); c.translate(x, y); c.scale(s * yon, s * (o.ters ? -1 : 1));
  c.lineJoin = "round"; c.lineCap = "round";
  if (o.golge && !o.siluet) { c.fillStyle = "rgba(40,20,60,.18)"; c.beginPath(); c.ellipse(0, 1, poz === "uyku" ? 40 : 24, 5, 0, 0, 6.2832); c.fill(); }
  const dol = (renk, kontur = true) => { c.fillStyle = renk; c.fill(); if (kontur && !o.siluet) { c.strokeStyle = R.k; c.globalAlpha *= .55; c.lineWidth = 1.6; c.stroke(); c.globalAlpha /= .55; } };
  const kulak = (x1, y1, x2, y2, x3, y3) => {
    const bx = (x1 + x3) / 2, by = (y1 + y3) / 2, yan = x2 >= bx ? 1 : -1;   // yan: sağ kulak +1
    let ac = KUL < 0 ? -KUL * .5 * yan : 0; const bo = KUL > 0 ? 1 + KUL * .12 : 1;   // üzgün: yana yatık · şaşkın: dik ve biraz büyük
    if (yan > 0 && o.kulakSeg) ac += o.kulakSeg * .3;   // seğirme
    const don = ac !== 0 || bo !== 1;
    if (don) { c.save(); c.translate(bx, by); c.rotate(ac); c.scale(bo, bo); c.translate(-bx, -by); }
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); dol(R.g);
    if (!o.siluet) { c.beginPath(); c.moveTo(lerp(x1, x2, .3) + (x3 - x1) * .12, lerp(y1, y2, .3) + 1); c.lineTo(lerp(x1, x2, .8) + (x3 - x1) * .08, lerp(y1, y2, .8)); c.lineTo(lerp(x3, x2, .3), lerp(y3, y2, .3) + 1); c.closePath(); c.fillStyle = R.i; c.fill(); }
    if (don) c.restore();
  };
  const yuz = (hx, hy, hr, acik) => {
    if (o.siluet) return;
    c.strokeStyle = "#2b2236"; c.fillStyle = "#2b2236"; c.lineWidth = 1.6;
    const GZ = [[-.32, -.05], [.38, -.05]], es = o.esneme || 0, bk = o.bak || null;
    const bx = bk ? bk.x * hr * .07 : 0, by = bk ? bk.y * hr * .06 : 0;   // göz bebeği yönü
    const ifg = es > .15 ? "esne" : ifd;
    if (ifg === "mutlu" || ifg === "kutla") {   // ^ ^ gözler
      c.lineWidth = 1.9; GZ.forEach(([ex, ey]) => { c.beginPath(); c.arc(hx + ex * hr, hy + (ey + .12) * hr, hr * .15, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); });
    } else if (ifg === "saskin") {   // büyük yuvarlak gözler, iki parıltı
      GZ.forEach(([ex, ey]) => { c.beginPath(); c.ellipse(hx + ex * hr + bx, hy + ey * hr + by, hr * .18, hr * .24, 0, 0, 6.2832); c.fill(); });
      c.fillStyle = "rgba(255,255,255,.92)";
      GZ.forEach(([ex, ey]) => { c.beginPath(); c.arc(hx + (ex - .05) * hr + bx, hy + (ey - .1) * hr + by, hr * .07, 0, 6.2832); c.fill(); c.beginPath(); c.arc(hx + (ex + .06) * hr + bx, hy + (ey + .07) * hr + by, hr * .035, 0, 6.2832); c.fill(); });
    } else if (ifg === "uzgun" || ifg === "uykulu") {   // yarı kapalı gözler; üzgünde kaşlar içe doğru yukarıda
      GZ.forEach(([ex, ey], i) => {
        c.fillStyle = "#2b2236"; c.beginPath(); c.ellipse(hx + ex * hr + bx, hy + (ey + .06) * hr + by, hr * .12, hr * .15, 0, 0, Math.PI); c.fill();
        c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + (ex - .13) * hr, hy + (ey + .06) * hr); c.lineTo(hx + (ex + .13) * hr, hy + (ey + .06) * hr); c.stroke();
        if (ifg === "uzgun") { c.strokeStyle = R.k; c.globalAlpha *= .8; c.lineWidth = 1.3; c.beginPath(); const d = i === 0 ? 1 : -1; c.moveTo(hx + (ex - d * .15) * hr, hy + (ey - .2) * hr); c.lineTo(hx + (ex + d * .15) * hr, hy + (ey - .34) * hr); c.stroke(); c.globalAlpha /= .8; c.strokeStyle = "#2b2236"; }
      });
    } else if (ifg === "esne") {   // esnerken gözler sıkılır
      c.lineWidth = 1.7; GZ.forEach(([ex, ey]) => { c.beginPath(); c.moveTo(hx + (ex - .14) * hr, hy + (ey - .04) * hr); c.lineTo(hx + (ex + .02) * hr, hy + (ey + .06) * hr); c.lineTo(hx + (ex + .14) * hr, hy + (ey - .04) * hr); c.stroke(); });
    } else if (acik) {
      const kirp = Math.sin(tm * 1.3) > .985 || (o.kirp || 0) > 0 ? .15 : 1;   // ara sıra göz kırpar
      GZ.forEach(([ex, ey]) => { c.beginPath(); c.ellipse(hx + ex * hr + bx, hy + ey * hr + by, hr * .11, hr * .17 * kirp, 0, 0, 6.2832); c.fill(); });
      c.fillStyle = "rgba(255,255,255,.85)"; [[-.36, -.12], [.34, -.12]].forEach(([ex, ey]) => { c.beginPath(); c.arc(hx + ex * hr + bx * .6, hy + ey * hr + by * .6, hr * .045, 0, 6.2832); c.fill(); });
    } else {
      [[-.32, 0], [.38, 0]].forEach(([ex, ey]) => { c.beginPath(); c.arc(hx + ex * hr, hy + ey * hr - hr * .05, hr * .16, .15 * Math.PI, .85 * Math.PI); c.stroke(); });
    }
    c.fillStyle = "#e88a98"; c.beginPath(); c.moveTo(hx + hr * .02, hy + hr * .22); c.lineTo(hx + hr * .14, hy + hr * .22); c.lineTo(hx + hr * .08, hy + hr * .32); c.closePath(); c.fill();
    // yanaklar, ağız ve "!" kıvılcımı (ifadeye göre)
    const mx = hx + hr * .08, my = hy + hr * .34;
    if (o.yanak || ifg === "mutlu" || ifg === "kutla") { c.fillStyle = "rgba(255,130,160,.42)"; [-.58, .78].forEach(dx => { c.beginPath(); c.ellipse(hx + dx * hr, hy + hr * .26, hr * .17, hr * .11, 0, 0, 6.2832); c.fill(); }); }
    c.strokeStyle = "#2b2236"; c.fillStyle = "#2b2236"; c.lineWidth = 1.2;
    if (ifg === "mutlu") { [-1, 1].forEach(d => { c.beginPath(); c.arc(mx + d * hr * .08, my, hr * .08, .05 * Math.PI, .95 * Math.PI); c.stroke(); }); }
    else if (ifg === "kutla") { c.fillStyle = "#7a2e44"; c.beginPath(); c.ellipse(mx, my + hr * .1, hr * .13, hr * .13, 0, 0, Math.PI); c.fill(); c.fillStyle = "#f08aa0"; c.beginPath(); c.ellipse(mx, my + hr * .2, hr * .07, hr * .045, 0, 0, Math.PI); c.fill(); }
    else if (ifg === "esne") { c.fillStyle = "#7a2e44"; c.beginPath(); c.ellipse(mx, my + hr * .12, hr * .12, hr * (.04 + .17 * Math.min(1, es)), 0, 0, 6.2832); c.fill(); }
    else if (ifg === "saskin") { c.beginPath(); c.ellipse(mx, my + hr * .1, hr * .06, hr * .09, 0, 0, 6.2832); c.fill(); }
    else if (ifg === "uzgun") { c.beginPath(); c.arc(mx, my + hr * .2, hr * .1, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
    if (ifg === "saskin" && (ifGecen < .9 || az)) { c.save(); c.fillStyle = "#ff7a4d"; c.strokeStyle = "#fff6ea"; c.lineWidth = 1.6; c.font = `900 ${Math.round(hr * 1.1)}px sans-serif`; c.textAlign = "center"; c.textBaseline = "alphabetic"; const kz = az ? 0 : Math.sin(Math.min(1, ifGecen * 3) * Math.PI) * hr * .3; c.strokeText("!", hx + hr * .15, hy - hr * 1.5 - kz); c.fillText("!", hx + hr * .15, hy - hr * 1.5 - kz); c.restore(); }
    c.strokeStyle = "rgba(60,40,60,.35)"; c.lineWidth = .8;
    [[-1, .3, -.2], [-1, .42, .02], [1, .3, -.2], [1, .42, .02]].forEach(([d, yy, e]) => { c.beginPath(); c.moveTo(hx + hr * (.08 + d * .25), hy + hr * yy); c.lineTo(hx + hr * (.08 + d * 1.05), hy + hr * (yy + e)); c.stroke(); });
  };
  const cizgi = (l) => { if (!R.cizgili || o.siluet) return; c.strokeStyle = R.k; c.globalAlpha *= .45; c.lineWidth = 2.2; l.forEach(([a, b, d, e, f, g]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.stroke(); }); c.globalAlpha /= .45; };

  if (poz === "uyku") {
    const nf = 1 + Math.sin(tm * 1.7) * .045;
    // kuyruk önden dolanır
    c.strokeStyle = R.g; c.lineWidth = 9; c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-36, 4, -6, 2); c.quadraticCurveTo(18, 0, 30, -6); c.stroke();
    if (!o.siluet) { c.strokeStyle = R.k; c.globalAlpha = .35; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = 1; }
    c.beginPath(); c.ellipse(-2, -17 * nf, 34, 18 * nf, 0, 0, 6.2832); dol(R.g);
    if (!o.siluet) { c.fillStyle = R.a; c.globalAlpha = .45; c.beginPath(); c.ellipse(-8, -26 * nf, 20, 7, -.1, 0, 6.2832); c.fill(); c.globalAlpha = 1; }
    cizgi([[-20, -32, -18, -20, -22, -8], [-8, -34, -5, -22, -9, -9], [4, -34, 7, -24, 3, -12]]);
    kulak(17, -28, 20, -42, 27, -30); kulak(27, -30, 36, -39, 36, -24);
    c.beginPath(); c.arc(25, -19, 13.5, 0, 6.2832); dol(R.g);
    if (!o.siluet) { c.fillStyle = R.b; c.beginPath(); c.ellipse(29, -13, 7, 5, 0, 0, 6.2832); c.fill(); }
    c.beginPath(); c.ellipse(32, -4, 7, 4, 0, 0, 6.2832); dol(R.b);
    yuz(26, -20, 13, goz);
  } else if (poz === "otur" || poz === "ger") {
    const ger = poz === "ger" ? (o.ger == null ? 1 : o.ger) : 0;   // gerinme: gövde uzar, baş kalkar
    const sal = Math.sin(tm * 2.2) * 6;
    c.strokeStyle = R.g; c.lineWidth = 7.5; c.beginPath(); c.moveTo(-12, -6); c.quadraticCurveTo(-30, -4, -26 + sal * .3, -22 - ger * 6); c.quadraticCurveTo(-22 + sal * .5, -36, -30 + sal, -40); c.stroke();
    if (!o.siluet) { c.strokeStyle = R.k; c.globalAlpha = .35; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = 1; }
    c.save(); c.translate(0, 0); c.scale(1, 1 + ger * .12);
    c.beginPath(); c.moveTo(-16, -2); c.bezierCurveTo(-20, -24, -10, -38, 2, -38); c.bezierCurveTo(14, -38, 20, -22, 16, -2); c.closePath(); dol(R.g);
    if (!o.siluet) { c.fillStyle = R.b; c.beginPath(); c.ellipse(6, -20, 7, 12, .05, 0, 6.2832); c.fill(); }
    cizgi([[-14, -26, -8, -22, -12, -14], [-15, -16, -9, -12, -13, -5]]);
    c.restore();
    const hy = -46 - ger * 7;
    kulak(-7, hy - 9, -9, hy - 24, 2, hy - 13); kulak(7, hy - 13, 15, hy - 24, 16, hy - 6);
    c.beginPath(); c.arc(4, hy, 15, 0, 6.2832); dol(R.g);
    if (!o.siluet) { c.fillStyle = R.b; c.beginPath(); c.ellipse(7, hy + 7, 8, 5.5, 0, 0, 6.2832); c.fill(); }
    cizgi([[-2, hy - 13, 0, hy - 9, -1, hy - 6], [4, hy - 14, 5, hy - 10, 4, hy - 7]]);
    yuz(4, hy, 15, goz);
    c.beginPath(); c.ellipse(1, -1.5, 5.5, 3.6, 0, 0, 6.2832); dol(R.b); c.beginPath(); c.ellipse(11, -1.5, 5.5, 3.6, 0, 0, 6.2832); dol(R.b);
  } else {   // yuru | zipla
    const zip = poz === "zipla", yt = o.yurus != null ? o.yurus : tm, ad = yt * (o.adim || 11), yurur = !zip && yt > 0;
    // Yürüyüş (sevimli): 4 bacak çapraz adımlar (ön-sağ + arka-sol birlikte), ayak adımda yerden kalkar, minik pati tabanı;
    // gövde her adımda hafifçe zıplar, kuyruk keyifle sallanır. Uzak bacaklar (arkada) biraz soluk çizilir.
    const bob = yurur ? -Math.abs(Math.sin(ad)) * 2.2 : 0;
    const bacak = (bx, ph, on, uzak) => {
      let ux, uy;
      if (zip) { ux = bx + (on ? 10 : -10); uy = -6; }
      else { ux = bx + Math.sin(ad + ph) * (o.adim ? 12 : 9); uy = -1 - Math.max(0, Math.cos(ad + ph)) * (o.adim ? 8 : 6); }
      c.save(); if (uzak && !o.siluet) c.globalAlpha *= .62;
      c.strokeStyle = R.g; c.lineWidth = 6.4; c.beginPath(); c.moveTo(bx, -16 + bob); c.lineTo(ux, uy); c.stroke();
      if (!o.siluet) { c.fillStyle = R.b; c.beginPath(); c.ellipse(ux + 1, uy, 4, 3, 0, 0, 6.2832); c.fill(); c.fillStyle = "rgba(232,138,152,.85)"; c.beginPath(); c.arc(ux + 1.4, uy + .6, 1.3, 0, 6.2832); c.fill(); }
      c.restore();
    };
    bacak(-12, 0, false, true); bacak(13, Math.PI, true, true);
    const sal = yurur ? Math.sin(ad * .5) * 8 : Math.sin(tm * 4) * 5;
    c.save(); c.translate(0, bob);
    c.strokeStyle = R.g; c.lineWidth = 6.5; c.beginPath(); c.moveTo(-20, -22); c.quadraticCurveTo(-34, -26, -32 + sal * .3, -40); c.quadraticCurveTo(-30 + sal * .5, -50, -38 + sal, -52); c.stroke();
    if (!o.siluet) { c.strokeStyle = R.k; c.globalAlpha = .35; c.lineWidth = 1.2; c.stroke(); c.globalAlpha = 1; }
    c.beginPath(); c.ellipse(0, -22, 23, 12.5, zip ? -.12 : 0, 0, 6.2832); dol(R.g);
    if (!o.siluet) { c.fillStyle = R.b; c.globalAlpha = .9; c.beginPath(); c.ellipse(4, -15, 14, 5, 0, 0, 6.2832); c.fill(); c.globalAlpha = 1; }
    cizgi([[-12, -33, -9, -26, -12, -18], [-3, -34, 0, -27, -3, -19], [6, -34, 9, -27, 6, -20]]);
    c.restore();
    bacak(-6, Math.PI, false); bacak(19, 0, true);
    c.save(); c.translate(0, bob * .8);
    kulak(14, -40, 15, -54, 23, -43); kulak(25, -44, 32, -53, 34, -38);
    c.beginPath(); c.arc(24, -33, 12, 0, 6.2832); dol(R.g);
    if (!o.siluet) { c.fillStyle = R.b; c.beginPath(); c.ellipse(28, -27, 6.5, 4.5, 0, 0, 6.2832); c.fill(); }
    yuz(25, -34, 12, goz);
    c.restore();
  }
  const su = kediSusleri(o);   // çekicilik süsleri (Aşama 2)
  if (su) { try { susCiz(c, poz, su, o, tm, goz); } catch (e) {} }
  if (ifd === "kutla" && !o.siluet) {   // sevinç yıldızları: kedinin çevresinde 3 küçük yıldız (azaltılmış harekette durağan)
    const N = SUS_NOKTA[poz] || SUS_NOKTA.otur, hb = N.bas;
    for (let i = 0; i < 3; i++) {
      const a = (az ? 0 : tm * 2.4) + i * 2.094, rx = 30 + (i % 2) * 6, ry = 22;
      c.fillStyle = "rgba(255,212,94," + (az ? .95 : .6 + .4 * Math.sin(tm * 6 + i * 2)) + ")"; c.strokeStyle = "rgba(200,140,20,.7)"; c.lineWidth = .8;
      yildizYol(c, hb[0] + Math.cos(a) * rx, hb[1] - 8 + Math.sin(a) * ry * .8, 5, 2.2); c.fill(); c.stroke();
    }
  }
  c.restore();
}

// ---------- Balık, fare ----------
function balikCiz(c, x, y, s, yon, tm, renk = "#f39a4a", yuzgec = "#ffc27a", ifade = null) {
  c.save(); c.translate(x, y); c.scale(s * (yon < 0 ? -1 : 1), s);
  const kuyruk = Math.sin(tm * 10) * .35;
  c.fillStyle = yuzgec;
  c.save(); c.translate(-12, 0); c.rotate(kuyruk); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -10, -13, -9); c.quadraticCurveTo(-9, 0, -13, 9); c.quadraticCurveTo(-8, 10, 0, 0); c.fill(); c.restore();
  c.beginPath(); c.moveTo(-2, -7); c.quadraticCurveTo(2, -14, 7, -7); c.closePath(); c.fill();
  c.fillStyle = renk; c.beginPath(); c.ellipse(0, 0, 14, 8, 0, 0, 6.2832); c.fill();
  c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(2, -3, 8, 2.5, -.1, 0, 6.2832); c.fill();
  c.strokeStyle = "rgba(160,60,20,.35)"; c.lineWidth = 1; c.beginPath(); c.arc(4, 0, 6, -1.2, 1.2); c.stroke();
  const gb = ifade === "saskin" ? 1.35 : 1, kb = Math.sin(tm * 1.7 + 1) > .985;   // şaşkın: büyük göz · ara sıra göz kırpar
  if (ifade === "mutlu" || kb) { c.strokeStyle = "#2b2236"; c.lineWidth = 1.2; c.beginPath(); c.arc(8, -1.4, 2.2, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
  else { c.fillStyle = "#fff"; c.beginPath(); c.arc(8, -2, 2.6 * gb, 0, 6.2832); c.fill(); c.fillStyle = "#2b2236"; c.beginPath(); c.arc(8.6, -2, 1.4 * gb, 0, 6.2832); c.fill(); }
  if (ifade === "saskin") { c.fillStyle = "#2b2236"; c.beginPath(); c.ellipse(13.4, 1.4, 1.2, 1.7, 0, 0, 6.2832); c.fill(); }
  c.restore();
}
// Delikten bakan fare başı; kac: 0 tamamen dışarıda, 1 içeri kaçtı
function fareCiz(c, x, y, s, tm, kac = 0, don = 0, ifade = null) {
  if (kac >= 1) return;
  c.save(); c.translate(x, y); c.rotate(don); c.scale(s, s); c.translate(0, 6 - kac * 20); c.globalAlpha *= 1 - kac * .7;
  c.fillStyle = "#b9b2c4";
  c.beginPath(); c.arc(-8, -10, 7, 0, 6.2832); c.arc(8, -10, 7, 0, 6.2832); c.fill();
  c.fillStyle = "#f2b7c4"; c.beginPath(); c.arc(-8, -10, 4, 0, 6.2832); c.arc(8, -10, 4, 0, 6.2832); c.fill();
  c.fillStyle = "#c9c2d3"; c.beginPath(); c.ellipse(0, -2, 10, 9, 0, 0, 6.2832); c.fill();
  const kirp = Math.sin(tm * 2.1) > .97 ? .2 : 1;
  c.fillStyle = "#2b2236"; if (ifade === "saskin") { c.beginPath(); c.ellipse(-4, -3, 2.7, 3.5, 0, 0, 6.2832); c.ellipse(4, -3, 2.7, 3.5, 0, 0, 6.2832); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-4.8, -4.2, 1, 0, 6.2832); c.arc(3.2, -4.2, 1, 0, 6.2832); c.fill(); c.fillStyle = "#2b2236"; c.beginPath(); c.ellipse(0, 6.2, 1.3, 1.8, 0, 0, 6.2832); c.fill(); }
  else if (ifade === "mutlu") { c.strokeStyle = "#2b2236"; c.lineWidth = 1.2; [-4, 4].forEach(ex => { c.beginPath(); c.arc(ex, -2.2, 2, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }); }
  else { c.beginPath(); c.ellipse(-4, -3, 1.8, 2.4 * kirp, 0, 0, 6.2832); c.ellipse(4, -3, 1.8, 2.4 * kirp, 0, 0, 6.2832); c.fill(); }
  c.fillStyle = "#e98aa0"; c.beginPath(); c.arc(0, 3, 2, 0, 6.2832); c.fill();
  c.strokeStyle = "rgba(60,50,70,.4)"; c.lineWidth = .7;
  [[-1, 2], [-1, 4], [1, 2], [1, 4]].forEach(([d, yy]) => { c.beginPath(); c.moveTo(d * 2, yy); c.lineTo(d * 11, yy - 1 + (yy - 3)); c.stroke(); });
  c.restore();
}

// ---------- Parmak imleci (örnek oynanış ve ilk kez öğretici) ----------
function elCiz(c, x, y, bas, alfa = 1, olc = 1) {
  if (alfa <= 0) return;
  c.save(); c.globalAlpha = alfa;
  if (bas) { c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.arc(x, y, 16 * olc, 0, 6.2832); c.fill(); }
  c.translate(x, y); c.rotate(-0.35); c.scale((bas ? .9 : 1) * olc, (bas ? .9 : 1) * olc);
  const yol = (dx, dy) => {
    c.beginPath(); c.moveTo(-7 + dx, 4 + dy); c.quadraticCurveTo(-7 + dx, -2 + dy, dx, -2 + dy); c.quadraticCurveTo(7 + dx, -2 + dy, 7 + dx, 4 + dy);
    c.lineTo(7 + dx, 30 + dy); c.quadraticCurveTo(18 + dx, 30 + dy, 20 + dx, 40 + dy); c.lineTo(20 + dx, 62 + dy); c.lineTo(-14 + dx, 62 + dy);
    c.quadraticCurveTo(-18 + dx, 46 + dy, -7 + dx, 34 + dy); c.closePath();
  };
  c.fillStyle = "rgba(0,0,0,.25)"; yol(3, 4); c.fill();
  c.fillStyle = "#fbe3cf"; c.strokeStyle = "#7a5038"; c.lineWidth = 1.6; yol(0, 0); c.fill(); c.stroke();
  c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-1, 6, 3.5, 5, 0, 0, 6.2832); c.fill();
  c.restore();
}

// ---------- Parçacıklar ----------
function parcacikEkle(l, x, y, renk, n = 10, hiz = 90, omur = .9, tur = "daire") {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.2832, h = hiz * (.4 + Math.random() * .8);
    l.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - hiz * .3, t: 0, omur: omur * (.7 + Math.random() * .6), renk, r: 2 + Math.random() * 2.5, tur, don: Math.random() * 6 });
  }
}
function parcacikIlerle(l, dt, yercekimi = 80) {
  for (let i = l.length - 1; i >= 0; i--) {
    const p = l[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += yercekimi * dt; p.vx *= .97; p.don += dt * 3;
    if (p.t >= p.omur) l.splice(i, 1);
  }
}
function parcacikCiz(c, l) {
  l.forEach(p => {
    const a = 1 - p.t / p.omur; c.fillStyle = `rgba(${p.renk},${a})`;
    if (p.tur === "yildiz") { yildizYol(c, p.x, p.y, p.r * 1.8, p.r * .8, 5, p.don); c.fill(); }
    else { c.beginPath(); c.arc(p.x, p.y, p.r * (.5 + a * .5), 0, 6.2832); c.fill(); }
  });
}
