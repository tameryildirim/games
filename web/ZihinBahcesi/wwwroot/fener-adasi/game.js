"use strict";
// Fener Adası — aynaları çevir, fenerin ışığını gemilere ulaştır; kurtardığın gemiler adana hediye bırakır.

// ---------- Yardımcılar ----------
const $ = id => document.getElementById(id);
function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const sec = (l, r) => l[(r() * l.length) | 0];
const bitSay = v => { v = v - ((v >>> 1) & 0x55555555); v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0xF0F0F0F) * 0x1010101) >>> 24; };
// titreşim: yalnız kullanıcı sayfaya bir kez dokunduktan sonra (tarayıcı aksi hâlde uyarı basar)
const titre = d => { try { if (typeof krAy !== "undefined" && !krAy.titre) return; const ua = navigator.userActivation; if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate(d); } catch (e) {} };

// ---------- Kayıt ----------
const KAYIT = "fener-adasi-v1";
const MEKTUP_BOLUM = [2, 5, 9, 13, 17, 21, 25, 30];   // bu bölümlerde şişede mektup gelir
const varsayilanKayit = () => ({ seviye: 1, yildiz: {}, ada: [], mektup: [], yag: YAG_BASLANGIC, seri: 0, ses: true, ipucu: {}, adaAd: "", gemi: 0 });
let kayit = varsayilanKayit();
try { const k = JSON.parse(localStorage.getItem(KAYIT)); if (k && typeof k === "object" && !Array.isArray(k)) kayit = Object.assign(kayit, k); } catch (e) {}
// eksik ya da bozuk alanlara varsayılan değer (eski / elle değiştirilmiş kayıtlar oyunu bozmasın)
(function kayitDuzelt() {
  const v = varsayilanKayit(), obje = x => x && typeof x === "object" && !Array.isArray(x);
  if (!Number.isFinite(kayit.seviye) || kayit.seviye < 1) kayit.seviye = 1;
  kayit.seviye = Math.floor(kayit.seviye);
  ["yildiz", "ipucu"].forEach(a => { if (!obje(kayit[a])) kayit[a] = {}; });
  if (!Array.isArray(kayit.ada)) kayit.ada = [];
  kayit.ada = kayit.ada.filter(o => o && typeof o.t === "string" && HEDIYE[o.t] && o.t !== "mektup").map(o => ({ t: o.t, no: Number.isFinite(o.no) ? o.no : 0, ...(o.oz ? { oz: 1 } : {}) }));
  if (!Array.isArray(kayit.mektup)) kayit.mektup = [];
  kayit.mektup = [...new Set(kayit.mektup.filter(n => Number.isInteger(n) && n >= 1 && n <= 8))].sort((a, b) => a - b);
  if (!Number.isFinite(kayit.yag)) kayit.yag = v.yag;
  kayit.yag = Math.max(0, Math.min(YAG_UST, Math.floor(kayit.yag)));
  if (!Number.isFinite(kayit.seri)) kayit.seri = 0;
  if (typeof kayit.ses !== "boolean") kayit.ses = true;
  kayit.adaAd = typeof kayit.adaAd === "string" ? kayit.adaAd.slice(0, 24) : "";
  if (!Number.isFinite(kayit.gemi) || kayit.gemi < 0) kayit.gemi = 0;
})();
const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} };

// ---------- Ses (Web Audio, dosya yok) ----------
let ses = null, anaSes = null, dalga = null;
function sesBaslat() {
  if (ses) { if (ses.state === "suspended") ses.resume().catch(() => {}); return; }
  try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ses = null; return; }
  anaSes = ses.createGain(); anaSes.gain.value = kayit.ses ? 1 : 0; anaSes.connect(ses.destination);
  dalgaBaslat();
}
function ton(f, sure = .2, tur = "sine", h = .08, gec = 0) {
  if (!ses || !kayit.ses) return; const t0 = ses.currentTime + gec;
  const o = ses.createOscillator(), g = ses.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(h, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + sure);
  o.connect(g).connect(anaSes); o.start(t0); o.stop(t0 + sure + .05);
}
// dalga ambiyansı: süzülmüş gürültü, yavaşça kabarıp çekilir
function dalgaBaslat() {
  if (!ses || dalga) return;
  const b = ses.createBuffer(1, ses.sampleRate * 3, ses.sampleRate), d = b.getChannelData(0);
  let son = 0; for (let i = 0; i < d.length; i++) { son = son * .97 + (Math.random() * 2 - 1) * .03; d[i] = son * 3; }
  const k = ses.createBufferSource(); k.buffer = b; k.loop = true;
  const f = ses.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 520;
  const g = ses.createGain(); g.gain.value = .05;
  const dalgaCik = ses.createGain(); dalgaCik.gain.value = typeof krAy !== "undefined" && !krAy.ortam ? 0 : 1; dalgaCik.connect(anaSes); window.dalgaCik = dalgaCik;   // ortam sesi ayrı anahtar (karakter.js)
  const lfo = ses.createOscillator(), lg = ses.createGain(); lfo.frequency.value = .11; lg.gain.value = .035;
  lfo.connect(lg).connect(g.gain);
  k.connect(f).connect(g).connect(dalgaCik); k.start(); lfo.start();
  // kış (gunluk.js mevsimi): dalganın üstüne hafif rüzgâr (ikinci süzgeçli gürültü, düşük düzey, yavaş kabarır)
  if (typeof gorunumMevsim === "function" && gorunumMevsim().ad === "kis") {
    const f2 = ses.createBiquadFilter(); f2.type = "bandpass"; f2.frequency.value = 900; f2.Q.value = .6;
    const g2 = ses.createGain(); g2.gain.value = .02;
    const lfo2 = ses.createOscillator(), lg2 = ses.createGain(); lfo2.frequency.value = .05; lg2.gain.value = .014;
    lfo2.connect(lg2).connect(g2.gain); k.connect(f2).connect(g2).connect(dalgaCik); lfo2.start();
  }
  dalga = { k, g };
}
const PENTA = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568];
const sesCevir = () => { ton(600 + Math.random() * 80, .07, "triangle", .05); ton(1250, .05, "sine", .018, .025); };
const sesGemi = k => { ton(PENTA[(k - 1) % 9], .55, "sine", .07); ton(PENTA[(k + 1) % 9], .5, "sine", .035, .07); };
function sesDuduk() { [0, .6].forEach(g => { ton(196, .5, "sawtooth", .03, g); ton(246.9, .5, "sawtooth", .025, g); }); [0, 2, 4, 5].forEach((p, i) => ton(PENTA[p], .7, "sine", .05, 1.3 + i * .12)); }
// yılbaşı (gunluk.js mevsimi): hediye sesi yerine yumuşak çan tınısı
const sesHediye = k => {
  if (typeof gorunumMevsim === "function" && gorunumMevsim().yilbasi) { const f = PENTA[(k + 3) % 9]; ton(f, .9, "sine", .04); ton(f * 2.76, .45, "sine", .008); ton(f * 1.5, .7, "sine", .012, .02); return; }
  ton(PENTA[(k + 3) % 9], .25, "triangle", .05); ton(PENTA[(k + 5) % 9], .35, "sine", .03, .06);
};
const sesIpucu = () => [0, 1, 2, 3].forEach(i => ton(880 + i * 175, .32, "sine", .035, i * .06));
const sesGeri = () => ton(330, .1, "triangle", .045);
const sesYak = () => { ton(2300, .04, "square", .015); ton(392, .4, "sine", .05, .05); ton(587, .55, "sine", .04, .14); ton(784, .6, "sine", .025, .24); };
document.addEventListener("visibilitychange", () => { if (!ses) return; if (document.hidden) ses.suspend().catch(() => {}); else if (kayit.ses) ses.resume().catch(() => {}); });

// ---------- Harita modeli ----------
// hücre: { t: "bos" | "kaya" | "sis" | "ayna" | "prizma" | "cam" | "gemi" | "fener", ... }
//   ayna/prizma: d = 0 "/" · 1 "\" ; p = dönebilen parça sırası (sabit aynada -1)
//   cam: r = renk (1 sarı, 2 kırmızı, 3 yeşil) · gemi: r = istediği renk (-1 her ışık) · fener: yon
// yönler: 0 kuzey, 1 doğu, 2 güney, 3 batı · ışık renkleri: 0 beyaz, 1 sarı, 2 kırmızı, 3 yeşil
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const AYNA = [[1, 0, 3, 2], [3, 2, 1, 0]];          // AYNA[d][gelen yön] → giden yön
const ISIN_RENK = [[255, 246, 214], [255, 190, 64], [255, 96, 84], [96, 236, 128]];
const RENK_AD = ["", "r.s", "r.k", "r.y"];
// zincir grupları: pirinç, mor, deniz yeşili (2. grup kırmızıdan mora çekildi: kırmızı ışıkla karışmasın, TASARIM § 3.D.1)
const ZINCIR_RENK = [[232, 172, 66], [167, 123, 219], [84, 196, 182]];
// erişilebilirlik (çekirdeğin ayarları <html> sınıfları; her karede okunur): az = azaltılmış hareket (ayar ya da
// prefers-reduced-motion), kars = yüksek karşıtlık, rk = renk körü dostu, yazi = tuval yazı çarpanı (büyük yazı ×1,2)
const ER = { az: false, azAyar: false, kars: false, rk: false, yazi: 1 };
// renk körü dostunda ışın renkleri Okabe–Ito'ya yaklaşır (sarı · cıva kırmızısı · mavimsi yeşil); biçim işaretleri her zaman çizilir
const ISIN_RENK_N = ISIN_RENK.map(r => r.slice()), ISIN_RENK_RK = [[255, 246, 214], [245, 228, 66], [232, 112, 30], [30, 196, 156]];
let erisimYazi = 1;   // büyük yazı açılıp kapanınca üst/alt çubuk boyu değişir: tuval yeniden ölçülür
function erisimOku() {
  const h = document.documentElement.classList, C = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  try { ER.az = C ? C.azHareket() : !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { ER.az = false; }
  ER.azAyar = h.contains("ck-az-hareket");   // yalnız oyun içi "az hareket" ayarı kutlamayı (gemiler adaya gider, hediye bırakır) kapatır; sistemin animasyon tercihi kapatmaz
  ER.kars = h.contains("ck-yuksek-karsitlik"); ER.rk = h.contains("ck-renk-koru"); ER.yazi = h.contains("ck-buyuk-yazi") ? 1.2 : 1;
  if (ER.yazi !== erisimYazi) { erisimYazi = ER.yazi; [60, 400].forEach(ms => setTimeout(() => { try { boyutla(); } catch (e) {} }, ms)); }
  const k = ER.rk ? ISIN_RENK_RK : ISIN_RENK_N;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ISIN_RENK[i][j] = k[i][j];
}

// Işığı fenerden izler. dz: parça yönleri. cizim → çizim parçaları ve hücre başına varış mesafeleri.
let gorTampon = new Uint32Array(0), gorDamga = 0;
function izle(b, dz, cizim) {
  const W = b.w, H = b.h, N = W * H, hc = b.hucre;
  if (gorTampon.length < N * 16) { gorTampon = new Uint32Array(N * 16); gorDamga = 0; }
  if (++gorDamga > 4e9) { gorTampon.fill(0); gorDamga = 1; }
  const isik = new Uint8Array(N);
  const parcalar = cizim ? [] : null, varis = cizim ? new Float32Array(N * 4).fill(Infinity) : null;
  const yigin = [b.fener.x, b.fener.y, b.fener.yon, 0, 0];
  let adim = 0;
  const ekle = (x1, y1, x2, y2, m1, m2, rn, son) => { if (cizim && m2 > m1) parcalar.push({ x1, y1, x2, y2, m1, m2, rn, son }); };
  while (yigin.length) {
    let m = yigin.pop(), rn = yigin.pop(), yon = yigin.pop(), y = yigin.pop(), x = yigin.pop();
    let sx = x, sy = y, sm = m;
    for (;;) {
      if (++adim > 5000) break;
      const nx = x + DX[yon], ny = y + DY[yon];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) { ekle(sx, sy, x + DX[yon] * .5, y + DY[yon] * .5, sm, m + .5, rn, "cik"); break; }
      x = nx; y = ny; m++;
      const i = y * W + x, c = hc[i], k = (i * 4 + yon) * 4 + rn;
      if (gorTampon[k] === gorDamga) { ekle(sx, sy, x, y, sm, m, rn, null); break; }
      gorTampon[k] = gorDamga;
      const tur = c.t;
      if (tur === "kaya" || tur === "fener") { ekle(sx, sy, x - DX[yon] * .5, y - DY[yon] * .5, sm, m - .5, rn, "kaya"); break; }
      if (tur === "sis" && rn !== 1) { ekle(sx, sy, x, y, sm, m, rn, "sis"); break; }
      isik[i] |= 1 << rn;
      if (cizim && m < varis[i * 4 + rn]) varis[i * 4 + rn] = m;
      if (tur === "ayna" || tur === "prizma" || (tur === "cam" && c.r !== rn)) {
        ekle(sx, sy, x, y, sm, m, rn, null); sx = x; sy = y; sm = m;
        if (tur === "cam") { rn = c.r; continue; }
        const yeni = AYNA[c.p >= 0 ? dz[c.p] : c.d][yon];
        if (tur === "prizma") yigin.push(x, y, yeni, rn, m); else yon = yeni;
      }
    }
  }
  return { isik, parcalar, varis };
}
function gemiYandi(b, isik, i) { const r = b.hucre[i].r; return r < 0 ? isik[i] !== 0 : (isik[i] & (1 << r)) !== 0; }
// çözüm: bütün gemiler kendi ışığını almış, hiçbir korsan gemisine ışık değmemiş olmalı
function cozulduMu(b, isik) {
  for (const i of b.gemiler) if (!gemiYandi(b, isik, i)) return false;
  if (b.korsanlar) for (const i of b.korsanlar) if (isik[i]) return false;
  return true;
}
// Bütün parça yönü bileşimlerini dener; çözen maskeler listesi (en çok 2^14)
function cozumleriBul(b) {
  const n = b.parca.length, dz = new Uint8Array(n), l = [];
  for (let m = 0; m < (1 << n); m++) {
    for (let j = 0; j < n; j++) dz[j] = (m >> j) & 1;
    if (cozulduMu(b, izle(b, dz, false).isik)) l.push(m);
  }
  return Int32Array.from(l);
}
function enYakin(coz, m) { let en = 99, em = -1; for (let k = 0; k < coz.length; k++) { const d = bitSay(coz[k] ^ m); if (d < en) { en = d; em = coz[k]; if (!d) break; } } return [en, em]; }
// Hamleler: bir dokunuşun çevirdiği parçaların maskesi. Zincirli aynalar tek hamlede birlikte döner; zincirsiz her parça kendi hamlesidir.
// gruplar: [[p, p, …], …] (zincir grupları, en az iki parça). Gruplar hamle listesinin başında durur (b.hamleler[g], g < b.gruplar.length).
function hamleleriKur(b, gruplar) {
  const n = b.parca.length, pg = new Int8Array(n).fill(-1), hm = [];
  gruplar.forEach(g => { let m = 0; g.forEach(p => { m |= 1 << p; pg[p] = hm.length; }); hm.push(m); });
  for (let p = 0; p < n; p++) if (pg[p] < 0) { pg[p] = hm.length; hm.push(1 << p); }
  b.gruplar = gruplar; b.hamleler = hm; b.parcaGrup = pg;
}
// Her yön bileşiminin en yakın çözüme kaç dokunuş uzak olduğu (çözümlerden geriye BFS). 255 = hiç ulaşılamaz.
// Zincirsiz bölümde bu, en yakın çözüme olan farklı parça sayısıdır (eski hesapla aynı).
function uzaklikHesapla(b) {
  const N = 1 << b.parca.length, u = new Uint8Array(N).fill(255), kuyruk = new Int32Array(N);
  let bas = 0, son = 0;
  for (const m of b.cozumler) if (u[m] === 255) { u[m] = 0; kuyruk[son++] = m; }
  while (bas < son) {
    const m = kuyruk[bas++], d = u[m] + 1;
    for (const g of b.hamleler) { const k = m ^ g; if (u[k] === 255) { u[k] = d; kuyruk[son++] = k; } }
  }
  return u;
}

// ---------- Elle çizilmiş bölümler ve harita okuyucu ----------
// . deniz  # kaya  ~ sis  S gemi  X korsan  / \ dönen ayna  a b sabit ayna (/ \)  p q prizma  > < ^ v fener  Y K G renkli cam
function haritaOku(satirlar, no) {
  const h = satirlar.length, w = satirlar[0].length, hucre = [], parca = [], gemiler = [], korsanlar = [];
  let fener = null, bas = 0;
  satirlar.forEach((s, y) => [...s].forEach((ch, x) => {
    const i = y * w + x;
    let c = { t: "bos" };
    if (ch === "#") c = { t: "kaya" };
    else if (ch === "~") c = { t: "sis" };
    else if (ch === "S") { c = { t: "gemi", r: -1 }; gemiler.push(i); }
    else if (ch === "X") { c = { t: "korsan" }; korsanlar.push(i); }
    else if (ch === "/" || ch === "\\" || ch === "p" || ch === "q") {
      const d = ch === "/" || ch === "p" ? 0 : 1;
      c = { t: ch === "p" || ch === "q" ? "prizma" : "ayna", d, p: parca.length };
      if (d) bas |= 1 << parca.length;
      parca.push(i);
    }
    else if (ch === "a" || ch === "b") c = { t: "ayna", d: ch === "a" ? 0 : 1, p: -1, sabit: true };
    else if ("^>v<".includes(ch)) { c = { t: "fener", yon: "^>v<".indexOf(ch) }; fener = { x, y, yon: c.yon }; }
    else if ("YKG".includes(ch)) c = { t: "cam", r: "YKG".indexOf(ch) + 1 };
    hucre.push(c);
  }));
  const b = { no, w, h, hucre, fener, parca, gemiler, korsanlar, bas, karanlik: false };
  b.cozumler = cozumleriBul(b);
  hamleleriKur(b, []);
  b.uzak = uzaklikHesapla(b);
  b.par = Math.max(1, b.uzak[bas] === 255 ? 1 : b.uzak[bas]);
  return b;
}
const EL_BOLUM = {
  1: ["..S..", ".....", ".....", ">.\\..", ".....", "....."],
  2: ["...S.", ".....", ".....", ".\\.\\.", ".....", ".^..."],
};

// ---------- Zorluk eğrisi (ortak motor: zorluk.js, 1–1000 bölüm testere dişi) ----------
// Mekanikler tanıtım sırasıyla: 11 karanlık · 21 prizma · 41 zincir · 61 korsan · 81 sis (sarı cam) · 111 renk · 141 uzun zincir.
// İlk 10 bölüm temel oyun: ayna, gemi, kaya (4+), yem (3+), sabit ayna (6+) — sayıları z ile yavaş artar.
// Karanlık açıldıktan sonra kalıcıdır (mantık katmanının çekirdeği); ötekiler ZORLUK.sec ile bölümden bölüme karışır.
// Tanıtım bölümü (tur "yeni") yalnız yeni mekaniği taşır ve dişin en kolayıdır.
// Ayar: bugünkü (eski eğri) 20. bölümün hissi ≈ z .30 (~95. bölüm), eski tavan (45. bölüm) ≈ z .55 (~250. bölüm);
// z .55–1 eski tavanın ötesi: daha uzun ışık yolu, daha çok gemi ve korsan, daha uzun zincir, daha yüksek hedef hamle.
// Tavan: 7×9 ızgara (375 px'te okunur) ve en çok 14 dönen parça (çözücü 2^14 bileşimi dener, üretim süresi).
const MEKANIK = ["karanlik", "prizma", "zincir", "korsan", "sis", "renk", "zincir3"];
// parçalı doğrusal eğri: egri(z, [[z0, d0], [z1, d1], …]) → z'ye göre ara değer (uçlarda sabit)
function egri(z, nk) {
  if (z <= nk[0][0]) return nk[0][1];
  for (let k = 1; k < nk.length; k++) if (z <= nk[k][0]) { const [a, da] = nk[k - 1], [b, db] = nk[k]; return da + (db - da) * (z - a) / (b - a); }
  return nk[nk.length - 1][1];
}
function parametre(no) {
  const b = ZORLUK.bilgi(no, MEKANIK), z = b.z, sayi = nk => Math.round(egri(z, nk));
  // ızgara dişsiz tabana bağlı: bölümden bölüme zıplamasın, yavaş büyüsün
  const zt = .05 + .85 * Math.min(b.taban, 1);
  // seçmeli mekanikler: karanlık kalıcı olduğu için seçime girmez; tanıtım bölümünde yalnız yeni mekanik
  let secim = ZORLUK.sec(Object.assign({}, b, { acik: b.acik.filter(m => m !== "karanlik"), odak: b.odak === "karanlik" ? null : b.odak }), z < .5 ? 2 : 3);
  if (b.tur === "yeni") secim = b.yeni === "karanlik" ? [] : [b.yeni];
  const var_ = m => secim.includes(m), zincir3 = var_("zincir3"), zincir = zincir3 || var_("zincir");
  return {
    no, z, tur: b.tur, mekanik: secim,
    w: ZORLUK.basamak(zt, [[0, 5], [.058, 6], [.12, 7]]),
    h: ZORLUK.basamak(zt, [[0, 6], [.058, 7], [.079, 8], [.2, 9]]),
    // çözüm ışığındaki ayna/prizma sayısı (yol uzar → hedef hamle büyür)
    ayna: sayi([[0, 3], [.1, 5], [.17, 6], [.3, 8], [.42, 10], [.55, 12], [.75, 13], [1, 14]]),
    gemi: sayi([[0, 1], [.05, 2], [.13, 3], [.25, 4], [.6, 5], [.9, 6]]),
    kaya: no >= 4 ? sayi([[0, 1], [.06, 2], [.15, 4], [.3, 7], [.42, 9], [.7, 9], [1, 8]]) : 0,
    yem: no >= 3 ? sayi([[0, 1], [.1, 2], [.2, 3], [.3, 4], [.42, 3], [.55, 2]]) : 0,
    sabit: no >= 6 ? ZORLUK.basamak(z, [[0, 1], [.25, 2], [.4, 3]]) : 0,
    prizma: var_("prizma") ? ZORLUK.basamak(z, [[0, 1], [.45, 2]]) : 0,
    sis: var_("sis"), renk: var_("renk"),
    minPar: sayi([[0, 2], [.1, 3], [.17, 4], [.3, 5], [.4, 6], [.48, 7], [.55, 8], [.75, 9], [.92, 10]]),
    enFazla: 14,
    // mantık katmanı: karanlıkta kur sonra yak (kalıcı), zincirli aynalar, korsan gemisi
    karanlik: b.acik.includes("karanlik"),
    zincir: zincir ? ZORLUK.basamak(z, [[0, 1], [.4, 2], [.85, 3]]) : 0,
    zincirBoy: zincir3 ? (z >= .9 ? 4 : 3) : 2,
    korsan: var_("korsan") ? sayi([[0, 1], [.3, 1], [.45, 2], [.6, 3], [.8, 4], [1, 5]]) : 0,
  };
}

// ---------- Bölüm üretici (tohumlu, çözülebilirliği garanti) ----------
// 1) Fenerden çıkan çözüm ışınını rastgele yürüt; döndüğü yere doğru yönde ayna (bazen prizma, renkli cam) koy.
// 2) Gemileri ışının sonraki kollarına koy; kaya, sis ve yem aynaları ışığın geçmediği hücrelere.
// 3) Dönebilen bütün parçaların 2^n bileşimini çözücüyle dene → çözüm kümesi. 4) Karıştır; hedef hamle (par) =
//    karışık hâlden en yakın çözüme olan en az dokunuş. İstenen zorluğa ulaşılana dek yeni tohum dene.
// Zincir grupları: ilk üye çoğunlukla çözüm yolundaki bir ayna, eşi yakınlardaki bir başka dönen parça
function zincirSec(b, P, r) {
  const n = b.parca.length; if (n < 3) return [];
  const serbest = [...Array(n).keys()], gruplar = [];
  const konum = p => [b.parca[p] % b.w, (b.parca[p] / b.w) | 0];
  // zincir çizgisi başka bir parçanın (ayna, prizma, fener, gemi…) üstünden geçmesin: hangi aynaların bağlı olduğu karışmasın
  const yolTemiz = (p, q) => {
    const [x0, y0] = konum(p), [x1, y1] = konum(q);
    for (let s = 1; s < 40; s++) {
      const u = s / 40, cx = Math.floor(x0 + .5 + (x1 - x0) * u), cy = Math.floor(y0 + .5 + (y1 - y0) * u);
      if ((cx === x0 && cy === y0) || (cx === x1 && cy === y1)) continue;
      const tur = b.hucre[cy * b.w + cx].t;
      if (tur !== "bos" && tur !== "sis") return false;
    }
    return true;
  };
  for (let k = 0; k < P.zincir && serbest.length >= 2; k++) {
    // ilk grup uzun zincir olabilir (3, en yüksek zorlukta 4); en az bir parça zincirsiz kalsın
    const boy = k === 0 && P.zincirBoy > 2 ? Math.max(2, Math.min(P.zincirBoy, serbest.length - 1)) : 2;
    const cozumlu = serbest.filter(p => b.hucre[b.parca[p]].cozum);
    const ilk = cozumlu.length && r() < .85 ? sec(cozumlu, r) : sec(serbest, r);
    const g = [ilk]; serbest.splice(serbest.indexOf(ilk), 1);
    while (g.length < boy && serbest.length) {
      const son = g[g.length - 1], [x0, y0] = konum(son);
      let ag = serbest.filter(p => yolTemiz(son, p)).map(p => { const [x, y] = konum(p), d = Math.abs(x - x0) + Math.abs(y - y0); return [p, d <= 4 ? 4 / d : .15]; });
      if (!ag.length) break;   // temiz yol yoksa zincir kısa kalır
      let v = r() * ag.reduce((a, x) => a + x[1], 0), sec2 = ag[ag.length - 1][0];
      for (const [p, w] of ag) { if ((v -= w) <= 0) { sec2 = p; break; } }
      g.push(sec2); serbest.splice(serbest.indexOf(sec2), 1);
    }
    if (g.length >= 2) gruplar.push(g);   // eşsiz kalan ayna zincirsiz kalır
  }
  return gruplar;
}
function bolumUret(no) {
  const b = bolumOlustur(no);
  b.tur = ZORLUK.bilgi(no, MEKANIK).tur;   // "zor" / "cokZor" → bölüm başında rozet
  return b;
}
// Günün bulmacası (gunluk.js) aynı üreticiyi kendi parametresi (Pd) ve tarih tohumuyla (tohum) kullanır; numaralı bölümde ikisi de yok.
// Süre sınırı YOK (TASARIM § 0.2): yalnız deneme sayısı (160); yavaş tablet ile hızlı bilgisayar aynı bölümü üretir.
function bolumOlustur(no, Pd, tohum) {
  if (!Pd && EL_BOLUM[no]) return haritaOku(EL_BOLUM[no], no);
  const P = Pd || parametre(no), kok = tohum != null ? tohum : no;
  let enIyi = null, cozulen = 0;   // cozulen: çözücüye giren yerleşim sayısı
  for (let deneme = 0; deneme < 160; deneme++) {
    const r = rastgele(kok * 7919 + deneme * 104729 + 13);
    const b = yerlesimUret(P, r, no);
    if (!b) continue;
    // seçilen mekanik bu yerleşimde çıkmadıysa (ör. korsana tuzak hücre yok) başka yerleşim dene
    if (deneme < 100 && mekanikEksik(b, P)) continue;
    const coz = cozumleriBul(b); cozulen++;
    if (!coz.length) continue;
    b.cozumler = coz;
    const zincir = P.zincir ? zincirSec(b, P, r) : [];
    if (P.zincir && !zincir.length && deneme < 120) continue;   // zincir bölümünde temiz bir zincir kurulamadıysa başka yerleşim dene
    hamleleriKur(b, zincir);
    const uz = uzaklikHesapla(b), N = 1 << b.parca.length;
    // karışık başlangıç: çözüme en az hedef kadar uzak bileşimlerden tohumlu biri (zincirde yalnız çözüme ulaşılabilenler).
    // Zincir hamle sayısını azaltır (birlikte dönen k ayna tek dokunuş): kabul eşiği önce zincirdeki fazla aynaların yarısı,
    // 8 çözülen yerleşimden sonra tamamı kadar düşer (deneme sayısına bağlı, cihaz hızından bağımsız; üretim kısa kalır).
    let enUzak = 0;
    for (let m = 0; m < N; m++) if (uz[m] !== 255 && uz[m] > enUzak) enUzak = uz[m];
    const fazla = zincir.reduce((a, g) => a + g.length - 1, 0);
    const esik = Math.min(P.minPar, enUzak), kabul = Math.max(2, P.minPar - (cozulen <= 8 ? Math.ceil(fazla / 2) : fazla));
    let adet = 0;
    for (let m = 0; m < N; m++) if (uz[m] !== 255 && uz[m] >= esik) adet++;
    let secM = -1, k = (r() * adet) | 0;
    for (let m = 0; m < N; m++) if (uz[m] !== 255 && uz[m] >= esik && k-- === 0) { secM = m; break; }
    const secD = secM >= 0 ? uz[secM] : 0;
    if (secD <= 0) continue;
    b.uzak = uz; b.bas = secM; b.par = secD; b.karanlik = P.karanlik;
    if (secD >= kabul) return b;
    if (!enIyi || secD > enIyi.par) enIyi = b;
  }
  return enIyi || haritaOku(EL_BOLUM[2], no);
}
// seçmeli mekanik yerleşimde gerçekten var mı (yoksa bölüm o mekaniği tanıtmış/kullanmış olmaz)
function mekanikEksik(b, P) {
  const var_ = f => b.hucre.some(f);
  return (P.prizma > 0 && !var_(c => c.t === "prizma")) || (P.korsan > 0 && !b.korsanlar.length)
    || (P.sis && !var_(c => c.t === "sis")) || (P.renk && !var_(c => c.t === "gemi" && c.r >= 0));
}
function yerlesimUret(P, r, no) {
  const W = P.w, H = P.h, N = W * H;
  const hc = Array.from({ length: N }, () => ({ t: "bos" }));
  const eksen = new Uint8Array(N), renkler = new Uint8Array(N);
  const idx = (x, y) => y * W + x, icinde = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const kenar = (r() * 4) | 0;
  let fx, fy, fyon;
  if (kenar === 0) { fx = 1 + ((r() * (W - 2)) | 0); fy = 0; fyon = 2; }
  else if (kenar === 2) { fx = 1 + ((r() * (W - 2)) | 0); fy = H - 1; fyon = 0; }
  else if (kenar === 1) { fx = W - 1; fy = 1 + ((r() * (H - 2)) | 0); fyon = 3; }
  else { fx = 0; fy = 1 + ((r() * (H - 2)) | 0); fyon = 1; }
  hc[idx(fx, fy)] = { t: "fener", yon: fyon }; eksen[idx(fx, fy)] = 3;
  const cozumAyna = [], segHucre = [], dalSon = [];
  let segSay = 0, prizmaKalan = P.prizma, camKalan = P.sis || P.renk ? 1 + (P.renk && r() < .5 ? 1 : 0) : 0;
  const camRenk = () => P.renk ? 1 + ((r() * 3) | 0) : 1;
  const bosMu = (x, y, ek) => icinde(x, y) && hc[idx(x, y)].t === "bos" && !(eksen[idx(x, y)] & ek);
  const oda = (x, y, yd) => { let n = 0; const ek = (yd & 1) ? 2 : 1; while (bosMu(x + DX[yd] * (n + 1), y + DY[yd] * (n + 1), ek) && n < 9) n++; return n; };
  const yigin = [{ x: fx, y: fy, yon: fyon, rn: 0, ayna: P.ayna }];
  while (yigin.length) {
    const d = yigin.pop();
    let { x, y, yon, rn, ayna } = d, s = segSay++, uz = 0;
    segHucre[s] = [];
    for (let guv = 0; guv < 90; guv++) {
      const nx = x + DX[yon], ny = y + DY[yon];
      if (!icinde(nx, ny)) { dalSon.push(s); break; }
      const ni = idx(nx, ny), nc = hc[ni], ek = (yon & 1) ? 2 : 1;
      if (nc.t === "kaya") { dalSon.push(s); break; }
      if (nc.t !== "bos" || (eksen[ni] & ek)) return null;
      x = nx; y = ny; uz++;
      eksen[ni] |= ek; renkler[ni] |= 1 << rn;
      const serbest = eksen[ni] !== 3;
      if (serbest) segHucre[s].push(ni);
      if (!serbest) continue;
      // dön (ayna / prizma)
      if (ayna > 0) {
        const kapali = !bosMu(x + DX[yon], y + DY[yon], ek);
        const olas = kapali ? 1 : uz === 1 ? .28 : uz === 2 ? .5 : .78;
        if (r() < olas) {
          const sec2 = [(yon + 1) & 3, (yon + 3) & 3].map(yd => [yd, oda(x, y, yd)]).filter(a => a[1] > 0);
          if (sec2.length) {
            let top = sec2.reduce((a, b) => a + b[1] + .6, 0), v = r() * top, yd = sec2[0][0];
            for (const [dd, o] of sec2) { if ((v -= o + .6) <= 0) { yd = dd; break; } }
            const prizma = prizmaKalan > 0 && ayna >= 2 && r() < .5;
            hc[ni] = { t: prizma ? "prizma" : "ayna", d: AYNA[0][yon] === yd ? 0 : 1, cozum: true };
            eksen[ni] = 3; segHucre[s].pop(); cozumAyna.push(ni); ayna--;
            if (prizma) {
              prizmaKalan--;
              const yans = Math.floor(ayna / 2);
              yigin.push({ x, y, yon: yd, rn, ayna: yans });
              ayna -= yans;
            } else yon = yd;
            s = segSay++; segHucre[s] = []; uz = 0;
            continue;
          }
        }
      }
      // renkli cam (düz giderken)
      if (camKalan > 0 && s > 0 && uz >= 1 && r() < .3) {
        const cr = camRenk();
        if (cr !== rn) { hc[ni] = { t: "cam", r: cr }; eksen[ni] = 3; segHucre[s].pop(); camKalan--; rn = cr; continue; }
      }
      // kolun sonu: ayna kalmadıysa bazen kayayla bitir
      if (ayna === 0 && uz >= 2 && r() < .3) {
        const kx = x + DX[yon], ky = y + DY[yon];
        if (icinde(kx, ky) && hc[idx(kx, ky)].t === "bos" && eksen[idx(kx, ky)] === 0) { hc[idx(kx, ky)] = { t: "kaya" }; eksen[idx(kx, ky)] = 3; dalSon.push(s); break; }
      }
    }
  }
  if (cozumAyna.length < Math.max(2, P.ayna - 2)) return null;
  // gemiler: önce her kolun son parçasına, sonra öbür parçalara (fenerin ilk düz ışını hariç)
  const gemiYer = [], kullanilan = new Set();
  const segAday = s => (segHucre[s] || []).filter(i => hc[i].t === "bos" && eksen[i] !== 3 && !gemiYer.some(g => Math.abs(g % W - i % W) + Math.abs(((g / W) | 0) - ((i / W) | 0)) < 2));
  const koy = s => { const l = segAday(s); if (!l.length) return false; const i = r() < .6 ? l[l.length - 1 - ((r() * Math.min(2, l.length)) | 0)] : sec(l, r); gemiYer.push(i); kullanilan.add(s); return true; };
  [...new Set(dalSon)].filter(s => s > 0).sort((a, b) => b - a).forEach(s => { if (gemiYer.length < P.gemi) koy(s); });
  const kalanSeg = []; for (let s = 1; s < segSay; s++) if (!kullanilan.has(s)) kalanSeg.push(s);
  while (gemiYer.length < P.gemi && kalanSeg.length) {
    const top = kalanSeg.reduce((a, s) => a + s + 1, 0); let v = r() * top, j = 0;
    for (; j < kalanSeg.length - 1; j++) { if ((v -= kalanSeg[j] + 1) <= 0) break; }
    koy(kalanSeg.splice(j, 1)[0]);
  }
  if (!gemiYer.length) return null;
  gemiYer.forEach(i => {
    const rk = renkler[i]; let gr = -1;
    if (P.renk && bitSay(rk) === 1 && rk !== 1 && r() < .8) gr = Math.log2(rk) | 0;
    hc[i] = { t: "gemi", r: gr };
  });
  // sis: sarı ışığın geçtiği yollara ve ışıksız hücrelere
  if (P.sis) {
    const sariYol = []; for (let i = 0; i < N; i++) if (hc[i].t === "bos" && renkler[i] === 2 && eksen[i] !== 3) sariYol.push(i);
    sariYol.forEach(i => { if (r() < .55) hc[i] = { t: "sis" }; });
    let n = 2 + ((r() * 3) | 0);
    for (let k = 0; k < 40 && n > 0; k++) { const i = (r() * N) | 0; if (hc[i].t === "bos" && eksen[i] === 0) { hc[i] = { t: "sis" }; n--; } }
  }
  // kaya ve yem aynaları: ışığın geçmediği hücrelere, ışık yoluna yakın olanlar öncelikli
  const komsuIsikli = i => { const x = i % W, y = (i / W) | 0; return [0, 1, 2, 3].some(d => icinde(x + DX[d], y + DY[d]) && eksen[idx(x + DX[d], y + DY[d])]); };
  const ayniHat = i => { const x = i % W, y = (i / W) | 0; return cozumAyna.some(j => j % W === x || ((j / W) | 0) === y); };
  function bosSec(agirlik) {
    const l = []; let top = 0;
    for (let i = 0; i < N; i++) if (hc[i].t === "bos" && eksen[i] === 0) { const w = agirlik(i); l.push([i, w]); top += w; }
    if (!l.length) return -1;
    let v = r() * top; for (const [i, w] of l) if ((v -= w) <= 0) return i;
    return l[l.length - 1][0];
  }
  for (let k = 0; k < P.kaya; k++) { const i = bosSec(i => komsuIsikli(i) ? 3 : 1); if (i >= 0) { hc[i] = { t: "kaya" }; eksen[i] = 4; } }
  for (let k = 0; k < P.yem; k++) { const i = bosSec(i => (ayniHat(i) ? 3 : 1) + (komsuIsikli(i) ? 1 : 0)); if (i >= 0) { hc[i] = { t: "ayna", d: (r() * 2) | 0, yem: true }; eksen[i] = 4; } }
  // sabit aynalar: çözüm aynalarından bazıları (cıvatalı, dönmez), bir de sabit yem
  const aynalar = cozumAyna.filter(i => hc[i].t === "ayna");
  for (let k = 0; k < P.sabit && aynalar.length > 1; k++) { const i = aynalar.splice((r() * aynalar.length) | 0, 1)[0]; hc[i].sabit = true; }
  if (P.sabit >= 2) { const i = bosSec(i => ayniHat(i) ? 2 : 1); if (i >= 0) { hc[i] = { t: "ayna", d: (r() * 2) | 0, sabit: true }; eksen[i] = 4; } }
  // parça listesi; çok fazlaysa yemleri azalt
  let parca = [];
  const listele = () => { parca = []; hc.forEach((c, i) => { if ((c.t === "ayna" && !c.sabit) || c.t === "prizma") { c.p = parca.length; parca.push(i); } else if (c.t === "ayna") c.p = -1; }); };
  listele();
  while (parca.length > P.enFazla) { const yem = parca.find(i => hc[i].yem); if (yem == null) return null; hc[yem] = { t: "bos" }; listele(); }
  const gemiler = []; hc.forEach((c, i) => { if (c.t === "gemi") gemiler.push(i); });
  const b = { no, w: W, h: H, hucre: hc, fener: { x: fx, y: fy, yon: fyon }, parca, gemiler, korsanlar: [], bas: 0 };
  const dz = Uint8Array.from(parca, i => hc[i].d);
  const ana = izle(b, dz, false).isik;
  if (!cozulduMu(b, ana)) return null;
  // korsan gemileri: çözüm ışığının değmediği, ama tek bir parça yanlış dönünce ışığın gideceği yerlere (tuzak).
  // Korsan ışığı kesmez; yalnız ona ışık değerse bölüm çözülmüş sayılmaz.
  if (P.korsan) {
    const tuzak = new Uint8Array(N);
    for (let j = 0; j < parca.length; j++) {
      dz[j] ^= 1; const is = izle(b, dz, false).isik; dz[j] ^= 1;
      for (let i = 0; i < N; i++) if (is[i] && !ana[i]) tuzak[i] = 1;
    }
    for (let k = 0; k < P.korsan; k++) {
      const l = []; let top = 0;
      for (let i = 0; i < N; i++) {
        if (hc[i].t !== "bos" || eksen[i] !== 0 || ana[i]) continue;
        if (b.korsanlar.some(j => Math.abs(j % W - i % W) + Math.abs(((j / W) | 0) - ((i / W) | 0)) < 2)) continue;
        if (!tuzak[i]) continue;   // süs korsan olmasın: yalnız yanlış bir dönüşte ışığın gideceği yerler
        const w = 1; l.push([i, w]); top += w;
      }
      if (!l.length) break;
      let v = r() * top, sec2 = l[l.length - 1][0];
      for (const [i, w] of l) { if ((v -= w) <= 0) { sec2 = i; break; } }
      hc[sec2] = { t: "korsan" }; eksen[sec2] = 4; b.korsanlar.push(sec2);
    }
  }
  return b;
}

// ---------- Oyun durumu ----------
let bolum = null, dz = null, aci = null, aciHedef = null, iz = null, isinBoy = 0, enUzun = 0;
let hamle = 0, gecmis = [], ipucuAlindi = false, geriAlindi = false, bastanAlindi = false;
let bitti = false, kutlama = null, sonuc = null, vurgu = null, ogretVurgu = -1;
let yanikGemi = new Set(), parcaciklar = [];
// karanlık bölüm: fener yalnız "Yak" ile yanar; bir parça dönünce söner ve son ışığın soluk izi kalır
let karanlik = false, lamba = true, yakma = 0, golge = null, yakmaBildirildi = false, korsanYanik = new Set(), zincirVurgu = null;
const korsanUyanZ = new Map();   // korsan i hangi zamanda uyandı (başı sepetten çıkar)
let korsanUyandi = false;              // bölümde bir korsan hiç uyandı mı (beceri puanı "korsan hiç uyanmadan", bilgi.js)
let demo = null, demoEk = [];          // örnek oynanış: egitim/ornek-oynanis.js nesnesi; ada hediyeleri geçici listeye
let tekrarMod = false;                 // haritadan açılan bitmiş bölüm: hediye, mektup, yağ, gemi artışı yok (TASARIM § 1.A.7)
// özel oynanış (gunluk.js): { tur: "gunluk", anahtar } günün bulmacası · { tur: "baglanti", no, misafir } ?bolum= bağlantısı.
// İkisinde de ana kayda ilerleme yazılmaz (seviye, hediye, mektup, gemi); misafir = henüz varılmamış bölüm.
let ozelMod = null, yakisSatir = [];   // yakisSatir: her yakışta { a: ışık alan gemi, k: korsan uyandı mı } (paylaşım satırları)
let zaman = 0;
const adaListe = () => demo ? kayit.ada.concat(demoEk) : kayit.ada;
let adaGorunen = kayit.ada.length;

function bolumBaslat(no, hazir, mod) {
  bolum = hazir || bolumUret(no);
  ozelMod = !demo && mod ? mod : null; yakisSatir = [];
  tekrarMod = !demo && !(ozelMod && ozelMod.tur === "gunluk") && no < kayit.seviye;
  dz = new Uint8Array(bolum.parca.length);
  for (let j = 0; j < dz.length; j++) dz[j] = (bolum.bas >> j) & 1;
  aci = Float32Array.from(dz, d => d ? Math.PI / 4 : -Math.PI / 4); aciHedef = Float32Array.from(aci);
  hamle = 0; gecmis = []; ipucuAlindi = geriAlindi = bastanAlindi = false;
  bitti = false; kutlama = null; sonuc = null; vurgu = null; ogretVurgu = -1;
  isinBoy = 0; yanikGemi = new Set(); parcaciklar = [];
  karanlik = !demo && !!bolum.karanlik; lamba = !karanlik; yakma = 0; golge = null; yakmaBildirildi = false;
  korsanYanik = new Set(); zincirVurgu = null; korsanUyandi = false;
  korsanUyanZ.clear();
  adaGorunen = adaListe().length;
  yenidenIzle(); ustGuncelle(); yagGoster(); olcekle();
  $("yag").classList.toggle("gizli", !!demo);
  $("b-yak").classList.toggle("gizli", !karanlik);
  $("alt").classList.toggle("karanlik", karanlik);   // karanlıkta Geri al ve Baştan yalnız simge: dört düğme tek satıra sığar
  $("kazandi").classList.add("gizli");
  if (typeof fitilOlay === "function") fitilOlay("bolum");
  $("ipucu-balon").classList.add("gizli");   // önceki bölümün balonu (ör. zor rozeti) yeni bölümde kalmasın
  if (demo || !$("giris").classList.contains("gizli")) return;
  ogreticiZamanla();
}
// çekirdeğin kutlama / sandık penceresi açıkken öğretici balon beklesin (pencerenin arkasında görünmeden kaybolmasın)
function ogreticiZamanla() {
  const b = bolum;
  const dene = () => {
    if (bolum !== b || bitti || demo || !$("giris").classList.contains("gizli")) return;
    if (document.querySelector(".ck-perde")) { setTimeout(dene, 300); return; }
    ogretici();
  };
  dene();
}
// bölüm başında bir kez gösterilen öğretici balonlar (her bölümde en fazla biri)
function ogretici() {
  const ip = kayit.ipucu, h = bolum.hucre, var_ = f => h.some(f);
  // zor bölüm rozeti (zorluk.js tur "zor" / "cokZor"): kısa balon; aynı bölümde öğretici çıkarsa onun başına eklenir
  const rozet = bolum.tur === "zor" || bolum.tur === "cokZor" ? bolum.tur : "";
  // günün bulmacası / bağlantı (ozelMod): balon görünür ama ana kayda işlenmez; hikâyedeki tanıtım balonu yerinde kalır
  const goster = (anahtar, metin, sure = 4.5) => {
    if (!ozelMod) { ip[anahtar] = true; kaydet(); }
    // bilgi kartı (bilgi.js): mekaniğin ilk karşılaşmasında Fitil'in kartı balonun YERİNE açılır; kart kapanınca balon kısa süre görünür
    const b0 = bolum;
    if (typeof bilgiKartAc === "function" && bilgiKartAc(anahtar, () => { if (bolum === b0 && !bitti) balon(rozet ? t("zr." + rozet) + "  ·  " + metin : metin, Math.min(sure, 5), rozet); })) return;
    balon(rozet ? t("zr." + rozet) + "  ·  " + metin : metin, sure + (rozet ? 1 : 0), rozet);
  };
  if (bolum.no === 1 && !ip.dokun) { balon(t("b.dokun"), 5); ogretVurgu = bolum.parca[0]; return; }
  if (bolum.no === 2 && !ip.hedef) return goster("hedef", t("b.hedef"), 5);
  if (bolum.karanlik && !ip.karanlik) return goster("karanlik", t("b.karanlik"), 9);
  if (bolum.gruplar && bolum.gruplar.length && !ip.zincir) return goster("zincir", t("b.zincir"), 6);
  if (bolum.korsanlar && bolum.korsanlar.length && !ip.korsan) return goster("korsan", t("b.korsan"), 7);
  if (var_(c => c.t === "sis") && !ip.sis) return goster("sis", t("b.sis"), 6);
  if (var_(c => c.t === "gemi" && c.r >= 0) && !ip.renk) return goster("renk", t("b.renk"), 6);
  if (var_(c => c.t === "prizma") && !ip.prizma) return goster("prizma", t("b.prizma"), 5);
  if (var_(c => c.t === "ayna" && c.sabit) && !ip.sabit) return goster("sabit", t("b.sabit"), 5);
  if (var_(c => c.t === "kaya") && !ip.kaya) return goster("kaya", t("b.kaya"), 4);
  if (bolum.no >= 3 && !ip.yag) return goster("yag", t("yag.tanit", { n: kayit.yag }), 6);
  // bilgi kartı K13 (16. bölüm) / K14 (31. bölüm): mekaniğe bağlı olmayan kavramlar (bilgi.js)
  const b0 = bolum;
  if (typeof bilgiKartAc === "function" && bilgiKartAc("bolum", () => { if (rozet && bolum === b0 && !bitti) balon(t("zr." + rozet), 2.6, rozet); })) return;
  if (rozet) balon(t("zr." + rozet), 2.6, rozet);
}
const maske = () => { let m = 0; for (let j = 0; j < dz.length; j++) if (dz[j]) m |= 1 << j; return m; };
function yenidenIzle() {
  iz = izle(bolum, dz, true);
  enUzun = 0; iz.parcalar.forEach(s => enUzun = Math.max(enUzun, s.m2));
  iz.cozuldu = cozulduMu(bolum, iz.isik);
}
function ilkVaris(i) { let v = Infinity; for (let k = 0; k < 4; k++) v = Math.min(v, iz.varis[i * 4 + k]); return v; }
function gemiVaris(i) { const r = bolum.hucre[i].r; return r < 0 ? ilkVaris(i) : iz.varis[i * 4 + r]; }

// ---------- Hamleler ----------
function dokun(i) {
  if (!bolum || bitti) return;
  const c = bolum.hucre[i];
  if (typeof krHalka === "function") { const m = hucreMerkez(i); krHalka(m.x, m.y); }   // dokunma halka dalgası
  if ((c.t === "ayna" && c.p >= 0) || c.t === "prizma") { hamleYap(bolum.parcaGrup[c.p], "hamle"); return; }
  if (demo) return;
  if (c.t === "fener" && karanlik) { yak(); return; }
  if (c.t === "ayna") { balon(t("b.sabitDokun"), 1.6); salla(i); }
  else if (c.t === "gemi") balon(lamba && gemiYandi(bolum, iz.isik, i) ? t("b.gemiTamam") : c.r >= 0 ? t("b.gemiRenk", { renk: t(RENK_AD[c.r]) }) : t("b.gemiBekle"), 1.8);
  else if (c.t === "korsan") { balon(korsanYanik.has(i) ? t("b.korsanGordu") : t("b.korsanDokun"), 1.8); salla(i); }
  else if (c.t === "kaya") { balon(t("b.kayaDokun"), 1.4); salla(i); }
  else if (c.t === "sis") balon(t("b.sisDokun"), 1.8);
  else if (c.t === "cam") balon(t("b.camDokun", { renk: t(RENK_AD[c.r]) }), 1.8);
  else if (c.t === "fener") balon(t("b.fenerDokun"), 1.6);
}
let sallanan = { i: -1, t: 0 };
function salla(i) { sallanan = { i, t: .35 }; titre(15); ton(140, .08, "square", .02); }
// g. hamle: maskesindeki bütün parçalar (zincirliyse hepsi birden) çeyrek tur döner
function parcalariCevir(m, yon) {
  for (let p = 0; p < dz.length; p++) if ((m >> p) & 1) {
    const v = ilkVaris(bolum.parca[p]); if (v < isinBoy) isinBoy = v;
    dz[p] ^= 1; aciHedef[p] += yon * Math.PI / 2;
  }
}
function hamleYap(g, tur) {
  const m = bolum.hamleler[g];
  if (karanlik && lamba) sondur();
  parcalariCevir(m, 1);
  if (tur === "hamle") hamle++;
  gecmis.push({ g, h: tur === "hamle" });
  if (g < bolum.gruplar.length) zincirVurgu = { g, t: .6 };
  yenidenIzle(); ustGuncelle(); sesCevir(); titre(8);
  if (ogretVurgu >= 0 && bolum.parca.some((pi, p) => pi === ogretVurgu && ((m >> p) & 1))) {
    ogretVurgu = -1; if (!demo && !kayit.ipucu.dokun) { kayit.ipucu.dokun = true; kaydet(); balon(t("b.gemi"), 4); }
  }
}
function geriAl() {
  if (!bolum || bitti) return;
  if (!gecmis.length) { balon(t("b.geriYok"), 1.4); return; }
  const g = gecmis.pop();
  if (karanlik && lamba) sondur();
  parcalariCevir(bolum.hamleler[g.g], -1);
  if (g.h) hamle--;
  geriAlindi = true;
  yenidenIzle(); ustGuncelle(); sesGeri();
}
function bastan() {
  if (!bolum || bitti) return;
  if (karanlik && lamba) sondur();
  let degisti = false;
  for (let j = 0; j < dz.length; j++) { const d = (bolum.bas >> j) & 1; if (dz[j] !== d) { dz[j] = d; aciHedef[j] -= Math.PI / 2; degisti = true; } }
  if (degisti || hamle) bastanAlindi = true;
  hamle = 0; gecmis = []; isinBoy = 0;
  yenidenIzle(); ustGuncelle(); ton(262, .15, "triangle", .05);
}
// İpucu: çözüme bir adım yaklaştıran hamlelerden, ışığın ilk vardığı parçayı içereni yapar (karanlıkta fener yanmaz)
function ipucu() {
  if (!bolum || bitti) return;
  const m = maske(), d = bolum.uzak[m];
  if (d === 0) {
    // karanlıkta "zaten doğru" demek bedava bilgi olur: bu da yağ yakan bir ipucudur
    if (!karanlik || lamba) { balon(t("b.ipucuYok"), 1.6); return; }
    if (!demo && !yagHarca()) { balon(t("yag.yok"), 2.8); return; }
    ipucuAlindi = true; sesIpucu();
    const y = $("b-yak"); y.classList.remove("vurgu"); void y.offsetWidth; y.classList.add("vurgu"); setTimeout(() => y.classList.remove("vurgu"), 2400);
    balon(t("b.ipucuYak") + "  ·  " + t("yag.harca", { n: kayit.yag }), 2.8);
    return;
  }
  let secG = -1, enV = Infinity;
  bolum.hamleler.forEach((hm, g) => {
    if (bolum.uzak[m ^ hm] !== d - 1) return;
    let v = Infinity; for (let p = 0; p < dz.length; p++) if ((hm >> p) & 1) v = Math.min(v, ilkVaris(bolum.parca[p]));
    if (secG < 0 || v < enV) { enV = v; secG = g; }
  });
  if (secG < 0) return;
  if (!demo && !yagHarca()) { balon(t("yag.yok"), 2.8); return; }
  ipucuAlindi = true;
  hamleYap(secG, "ipucu");
  const hm = bolum.hamleler[secG], l = [];
  for (let p = 0; p < dz.length; p++) if ((hm >> p) & 1) l.push(bolum.parca[p]);
  vurgu = { l, t: 2.4 };
  sesIpucu();
  if (!demo) balon(t("b.ipucu") + "  ·  " + t("yag.harca", { n: kayit.yag }), 2.6);
}
// ---------- Karanlıkta kur, sonra yak ----------
function yak() {
  if (!bolum || bitti || !karanlik) return;
  if (lamba) { balon(t("b.yaniyor"), 1.6); return; }
  lamba = true; yakma++; isinBoy = 0; golge = null; yakmaBildirildi = false;
  if (typeof fitilOlay === "function") fitilOlay("yak");
  ustGuncelle(); sesYak(); titre(12);
}
// fener söner; son ışığın görünen kısmı soluk iz olarak kalır (oyuncu ne olduğunu hatırlasın)
function sondur() {
  if (!lamba) return;
  lamba = false;
  golge = iz ? iz.parcalar.filter(s => isinBoy > s.m1).map(s => {
    const u = Math.min(1, (isinBoy - s.m1) / (s.m2 - s.m1));
    return { x1: s.x1, y1: s.y1, x2: s.x1 + (s.x2 - s.x1) * u, y2: s.y1 + (s.y2 - s.y1) * u, rn: s.rn };
  }) : null;
  isinBoy = 0; yanikGemi.clear(); korsanYanik.clear();
  ton(220, .12, "triangle", .03);
  ustGuncelle();
}
// ---------- Işık ilerlemesi ve kazanma ----------
function isinIlerle(dt) {
  if (!bolum || !iz) return;
  if (!lamba) { isinBoy = 0; if (yanikGemi.size) yanikGemi.clear(); if (korsanYanik.size) korsanYanik.clear(); return; }
  if (isinBoy < enUzun) isinBoy = Math.min(enUzun, isinBoy + dt * 26);
  for (const i of bolum.korsanlar || []) {
    const gordu = ilkVaris(i) <= isinBoy;
    if (gordu && !korsanYanik.has(i)) { korsanYanik.add(i); korsanUyanZ.set(i, zaman); if (!bitti) { korsanUyandi = true; salla(i); if (typeof fitilOlay === "function") fitilOlay("korsan"); else { ton(98, .35, "sawtooth", .035); ton(92, .4, "sawtooth", .03, .12); } } }
    else if (!gordu && korsanYanik.has(i)) korsanYanik.delete(i);
  }
  // karanlıkta yakış bitti ama çözülmedi: kaç gemiye ışık gittiğini söyle (fener yanık kalır, oyuncu inceler)
  if (karanlik && !bitti && !yakmaBildirildi && isinBoy >= enUzun - .01) {
    yakmaBildirildi = true;
    const a = bolum.gemiler.filter(i => gemiYandi(bolum, iz.isik, i)).length;
    yakisSatir.push({ a, k: korsanYanik.size > 0 });
    if (!iz.cozuldu) {
      balon((korsanYanik.size ? t("b.korsanGordu") + "  ·  " : "") + t("b.yakSonuc", { a, b: bolum.gemiler.length }), 3.4);
      if (typeof fitilOlay === "function") fitilOlay("yakBasarisiz"); else { ton(233, .3, "triangle", .04); ton(196, .45, "triangle", .035, .16); }
    }
  }
  for (const i of bolum.gemiler) {
    const yanik = gemiVaris(i) <= isinBoy;
    if (yanik && !yanikGemi.has(i)) {
      yanikGemi.add(i); if (typeof fitilOlay === "function") fitilOlay("gemi", i); if (!kutlama) sesGemi(yanikGemi.size);
      const m = hucreMerkez(i); for (let k = 0; k < 14; k++) parcacikEkle(m.x, m.y, [255, 230, 150]);
    } else if (!yanik && yanikGemi.has(i)) yanikGemi.delete(i);
  }
  if (!bitti && iz.cozuldu && isinBoy >= enUzun - .01 && yanikGemi.size === bolum.gemiler.length) kazandi();
}
function kazandi() {
  bitti = true; ogretVurgu = -1;
  const no = bolum.no, par = bolum.par, ekPay = Math.max(2, Math.ceil(par / 2));
  // karanlıkta yıldız yakış sayısına bağlı: ilk yakışta (ipucusuz) ★★★, ikinci yakışta ★★
  const yildiz = karanlik ? (!ipucuAlindi && yakma <= 1 ? 3 : yakma <= 2 ? 2 : 1)
    : !ipucuAlindi && hamle <= par ? 3 : hamle <= par + ekPay ? 2 : 1;
  // tekrar oynama (haritadan bitmiş bölüm): hediye, mektup, yağ ve gemi artışı yok; yalnız yıldız en iyisine çıkar
  const tekrar = !demo && tekrarMod, eskiYildiz = Number(kayit.yildiz[no]) || 0;
  // günün bulmacası ve misafir bölüm (bağlantı): ana kayda ilerleme yazılmaz; yıldız, kabuk ve sonuç gunluk.js'te
  const gunluk = !demo && !!ozelMod && ozelMod.tur === "gunluk", misafir = !demo && !!ozelMod && ozelMod.tur === "baglanti" && !!ozelMod.misafir;
  const baglanti = !demo && !!ozelMod && ozelMod.tur === "baglanti";
  const odul = [];
  if (!tekrar && !gunluk && !misafir) for (let k = 0; k < Math.min(bolum.gemiler.length, 2); k++) odul.push({ t: hediyeSec(Math.max(1, no), k), no });
  let mektupNo = 0;
  const mi = MEKTUP_BOLUM.indexOf(no);
  if (!demo && !tekrar && !gunluk && !misafir && mi >= 0 && !kayit.mektup.includes(mi + 1)) mektupNo = mi + 1;
  if (mektupNo === 8) odul.push({ t: "ev", no, oz: 1 });   // Meltem ile Yusuf'un kulübesi
  const temiz = !geriAlindi && !bastanAlindi;
  sonuc = { yildiz, hamle, par, odul, mektupNo, yag: [], yagMiktar: 0, no, karanlik, yakma, tekrar, eskiYildiz, bolgeSonu: !demo && !tekrar && !gunluk && !misafir && no % 20 === 0,
    gunluk, misafir, baglanti, satir: yakisSatir.slice(), ipucu: ipucuAlindi };
  const onceki = adaListe().length;
  if (demo) demoEk.push(...odul);
  else if (gunluk || misafir) { /* ana kayda yazılmaz: sonuç ve ödül aşağıda gunluk.js'te */ }
  else if (tekrar) { if (yildiz > eskiYildiz) { kayit.yildiz[no] = yildiz; kaydet(); } }
  else {
    kayit.ada.push(...odul);
    if (mektupNo) kayit.mektup.push(mektupNo);
    kayit.gemi += bolum.gemiler.length;
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kayit.seviye = Math.max(kayit.seviye, no + 1);
    // karanlıkta "hedef" ilk yakıştır; kusursuz = ilk yakış + ipucusuz + hedef hamlede
    const yo = karanlik ? yagOdulHesapla({ hamle: yakma, par: 1, ipucu: ipucuAlindi, temiz: hamle <= par })
      : yagOdulHesapla({ hamle, par, ipucu: ipucuAlindi, temiz });
    if (karanlik) yo.anahtarlar = yo.anahtarlar.map(a => a === "yag.hedef" ? "yag.ilk" : a === "yag.seri" ? "yag.seriK" : a);
    kaydet();
    const eklenen = yo.miktar ? yagEkle(yo.miktar) : 0;
    sonuc.yag = yo.anahtarlar.slice(); sonuc.yagMiktar = eklenen;
    if (yo.miktar && eklenen < yo.miktar) sonuc.yag.push("yag.dolu");
  }
  // çekicilik çekirdeği (cekim.js): rozet sayaçları, albüm, sandık, bölge sonu ödülü — örnek oynanışta hiç çağrılmaz
  const bilgiOnce = !demo && typeof bilgiBolumOnce === "function" ? bilgiBolumOnce() : null;   // misafir bölüm daha önce sayıldı mı
  if (gunluk) { if (typeof gunlukBitti === "function") sonuc.gun = gunlukBitti(ozelMod, sonuc); }
  else if (misafir) { if (typeof misafirBitti === "function") misafirBitti(sonuc); }
  else if (!demo && typeof cekimBolumBitti === "function") cekimBolumBitti({ no, yildiz, tekrar, ipucu: ipucuAlindi, karanlik, yakma, hamle });
  if (!demo && typeof bilgiBolumBitti === "function") bilgiBolumBitti(sonuc, bilgiOnce);   // beceri puanları (bilgi.js)
  adaGorunen = onceki;
  const T_UCUS = 2.4, T_KART = T_UCUS + odul.length * .5 + .9;
  kutlama = { t: 0, onceki, T_UCUS, T_KART, inen: 0, kart: false };
  sesDuduk(); titre([30, 60, 30]);
  if (typeof fitilOlay === "function") fitilOlay("kazandi", yildiz);
}
function kutlamaIlerle(dt) {
  const k = kutlama; if (!k) return;
  k.t += dt;
  const ucanBitti = Math.max(0, Math.min(sonuc.odul.length, Math.floor((k.t - k.T_UCUS - .7) / .5) + 1));
  while (k.inen < ucanBitti) {
    k.inen++; adaGorunen = k.onceki + k.inen; sesHediye(k.inen); titre(10);
    const geo = adaGeo(0, 0, cw, adaH, adaGorunen), y = adaYuvasi(geo, (adaGorunen - 1) % ADA_GORUNUR);
    for (let j = 0; j < 16; j++) parcacikEkle(y.x, y.y - y.s * .5, [255, 236, 160]);
  }
  if (!k.kart && k.t >= k.T_KART) { k.kart = true; kartGoster(); }
}
function kutlamaAtla() {
  const k = kutlama; if (!k || k.kart) return;
  k.t = k.T_KART; k.inen = sonuc.odul.length; adaGorunen = k.onceki + k.inen;
  k.kart = true; kartGoster();
}

// ---------- Kazanma kartı ----------
function kartGoster() {
  if (demo) { demo.varis(); return; }
  kartCiz();
  $("kazandi").classList.remove("gizli");
  if (typeof bilgiKazanmaKarti === "function") bilgiKazanmaKarti(sonuc);   // 1. bölümde K1 kartı · "Fitil'in sorusu" çipi (bilgi.js)
  if (sonuc.mektupNo) setTimeout(() => { if (!$("kazandi").classList.contains("gizli") && sonuc && sonuc.mektupNo) mektupAc(sonuc.mektupNo); }, 900);
}
function kartCiz() {
  if (!sonuc) return;
  const yz = $("yildizlar"); yz.innerHTML = "";
  (sonuc.karanlik ? ["ui.yildiz1", "ui.yildizK2", "ui.yildizK3"] : ["ui.yildiz1", "ui.yildiz2", "ui.yildiz3"]).forEach((a, i) => {
    const s = document.createElement("span"); s.className = "yildiz" + (i < sonuc.yildiz ? " dolu" : ""); s.style.animationDelay = (.1 + i * .22) + "s";
    s.innerHTML = `★<small></small>`; s.lastChild.textContent = t(a); yz.appendChild(s);
  });
  $("kazandi-baslik").textContent = t("ui.sonuc" + sonuc.yildiz);
  if (sonuc.tekrar) {   // tekrar oynama: "Yıldızın arttı! ★★☆ → ★★★" ya da "En iyi sonucun ★★★"
    const yy = n => "★".repeat(n) + "☆".repeat(3 - n), b = $("kazandi-baslik"), artti = sonuc.yildiz > sonuc.eskiYildiz;
    b.textContent = t(artti ? "ck.yildizArtti" : "ck.enIyi") + " ";
    const e = document.createElement("bdi"); e.dir = "ltr"; e.className = "yildiz-metin";
    e.textContent = artti ? yy(sonuc.eskiYildiz) + " → " + yy(sonuc.yildiz) : yy(Math.max(sonuc.yildiz, sonuc.eskiYildiz));
    b.appendChild(e);
  }
  $("kazandi-hamle").textContent = sonuc.karanlik ? t("ui.sonucYak", { k: sonuc.yakma, n: sonuc.hamle }) : t("ui.sonucHamle", { n: sonuc.hamle, p: sonuc.par });
  const y = $("kazandi-yag"); const bs = $("kazandi-baslik").textContent.trim();   // başlık sonucu söyler; yağ etiketi aynı sözü yinelemez ("Kusursuz!" iki kez yazmaz)
  const sade = a => { let s = t(a); if (bs && s.startsWith(bs)) s = s.slice(bs.length).replace(/^[\s·:,–-]+/, ""); else if (bs && s.endsWith(bs)) s = s.slice(0, -bs.length).replace(/[\s·:,–-]+$/, ""); return s; };
  y.textContent = sonuc.yag.map(sade).join("  ·  "); y.classList.toggle("gizli", !sonuc.yag.length);
  const h = $("kazandi-hediye"); h.innerHTML = "";
  const baslik = document.createElement("div"); baslik.className = "hediye-baslik"; baslik.textContent = t("ui.hediyeler"); h.appendChild(baslik);
  const liste = document.createElement("div"); liste.className = "hediye-liste";
  sonuc.odul.concat(sonuc.mektupNo ? [{ t: "mektup" }] : []).forEach(o => {
    const d = document.createElement("span"); d.className = "hediye"; d.appendChild(hediyeIkon(o.t, 30));
    const a = document.createElement("span"); a.textContent = t("o." + o.t); d.appendChild(a); liste.appendChild(d);
  });
  h.appendChild(liste);
  h.classList.toggle("gizli", !sonuc.odul.length && !sonuc.mektupNo);
  $("b-mektup").classList.toggle("gizli", !sonuc.mektupNo);
  $("b-kart-paylas").classList.remove("gizli");
  $("b-sonraki").textContent = t(sonuc.tekrar ? "ck.haritaDon" : sonuc.bolgeSonu ? "ck.bolgeOdul" : "ui.sonraki");
  if (typeof kartOzel === "function") kartOzel(sonuc);   // günlük / bağlantı kartı (gunluk.js): kabuk, sonuç notu, birincil düğme
}
$("b-sonraki").onclick = () => {
  if (demo) { window.ornekOynanisKapat(true); return; }
  if (sonuc && (sonuc.gunluk || sonuc.baglanti) && typeof ozelKartKapat === "function") { ozelKartKapat(sonuc); return; }
  const tekrar = sonuc && sonuc.tekrar;
  $("kazandi").classList.add("gizli");
  if (tekrar) anaEkranaDon(true);                                     // Haritaya dön (pencereler haritanın ÜSTÜNDE açılsın diye önce)
  if (typeof cekimKartKapandi === "function") cekimKartKapandi();   // bölge sonu kutlaması + bekleyen rozet / set / sandık
  if (!tekrar) bolumBaslat(kayit.seviye);
};
// Ana ekrana dön (oyun üst çubuğundaki ◀): o anki bölüm kaldığı yerde bekler; kazanma kartı açıksa ödülleri kaybolmaz
function anaEkranaDon(harita) {
  ["kazandi", "album", "mektup", "dil-liste"].forEach(k => $(k).classList.add("gizli"));
  $("giris").classList.remove("gizli");
  if (!(bolum && bolum.no === kayit.seviye && !bitti && !tekrarMod)) { bolum = bolumUret(kayit.seviye); bolumBaslat(kayit.seviye, bolum); }
  girisGuncelle();
  if (harita && typeof Cekicilik !== "undefined") Cekicilik.ac("harita");
}
$("b-ana").onclick = () => {
  sesBaslat(); if (demo) return;
  ton(520, .07, "triangle", .045);
  if (kutlama && !kutlama.kart) kutlamaAtla();
  if (!$("kazandi").classList.contains("gizli")) { $("kazandi").classList.add("gizli"); if (typeof cekimKartKapandi === "function") cekimKartKapandi(); }
  anaEkranaDon(false);
};
$("b-mektup").onclick = () => { if (sonuc && sonuc.mektupNo) mektupAc(sonuc.mektupNo); };
$("b-kart-paylas").onclick = () => { if (typeof paylasSayfasi === "function") paylasSayfasi(sonuc); else adaPaylas(); };   // 📤: resim · bölüm bağlantısı · günlük sonuç

// ---------- Mektuplar ----------
let acikMektup = 0;
function mektupAc(n) { acikMektup = n; mektupCiz(); $("mektup").classList.remove("gizli"); ton(523, .4, "sine", .04); ton(784, .5, "sine", .03, .15); }
function mektupCiz() {
  if (!acikMektup) return;
  $("mektup-no").textContent = t("ui.mektupNo", { n: acikMektup, t: MEKTUP_BOLUM.length });
  $("mektup-baslik").textContent = t(`m.${acikMektup}.baslik`);
  $("mektup-metin").textContent = t(`m.${acikMektup}`);
  $("mektup-son").textContent = acikMektup === 8 ? t("ui.son") : "";
  $("mektup-son").classList.toggle("gizli", acikMektup !== 8);
}
$("b-mektup-kapat").onclick = () => { $("mektup").classList.add("gizli"); acikMektup = 0; if (!$("album").classList.contains("gizli")) albumCiz(); };

// ---------- Albüm: ada, hediyeler, mektuplar ----------
const toplamYildiz = () => Object.values(kayit.yildiz).reduce((a, b) => a + (Number(b) || 0), 0);
function albumAc() { albumCiz(); $("album").classList.remove("gizli"); }
function albumCiz() {
  adaBaslikYaz();
  $("album-ozet").textContent = t("ek.istatistik", { b: Math.max(0, kayit.seviye - 1), g: kayit.gemi, y: toplamYildiz() });
  $("album-h-baslik").textContent = t("ek.hediyeler");
  $("album-m-baslik").textContent = t("ek.mektuplar");
  const bos = $("album-bos"); bos.textContent = t("ek.bos"); bos.classList.toggle("gizli", kayit.ada.length > 0);
  const hg = $("album-hediye"); hg.innerHTML = "";
  HEDIYE_SIRA.forEach(tur => {
    const n = kayit.ada.filter(o => o.t === tur).length;
    const d = document.createElement("div"); d.className = "a-hediye" + (n ? "" : " bilinmez");
    if (n) { d.appendChild(hediyeIkon(tur, 34)); const a = document.createElement("b"); a.textContent = t("o." + tur); d.appendChild(a); const s = document.createElement("small"); s.textContent = "×" + n; d.appendChild(s); }
    else d.innerHTML = '<span class="soru">?</span><b>???</b>';
    hg.appendChild(d);
  });
  const ml = $("album-mektup"); ml.innerHTML = "";
  MEKTUP_BOLUM.forEach((no, i) => {
    const n = i + 1, var_ = kayit.mektup.includes(n);
    const b = document.createElement("button"); b.type = "button"; b.className = "a-mektup" + (var_ ? "" : " kilitli");
    b.textContent = var_ ? `✉️ ${n}. ${t(`m.${n}.baslik`)}` : `🔒 ${n}. ··· ${t("ek.mektupKilit", { n: no })}`;
    if (var_) b.onclick = () => mektupAc(n); else b.disabled = true;
    ml.appendChild(b);
  });
}
function albumTuvalCiz() {
  const k = $("album-tuval"); if (!k || $("album").classList.contains("gizli")) return;
  const w = k.clientWidth, h = k.clientHeight; if (!w || !h) return;
  const d = Math.min(devicePixelRatio || 1, 2.5);
  if (k.width !== Math.round(w * d)) { k.width = Math.round(w * d); k.height = Math.round(h * d); }
  const c = k.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
  adaCiz(c, 0, 0, w, h, { liste: kayit.ada, n: kayit.ada.length, zaman, ek: typeof cekimAdaEk === "function" ? cekimAdaEk() : null });
}
// Ada adı: başlığa dokun → yaz → Enter / dışarı dokun (en çok 24 harf)
function adaBaslikYaz() {
  const b = $("album-baslik"); if (b.querySelector("input")) return;
  b.textContent = t("ek.adaBaslik", { ad: kayit.adaAd || t("ek.adsiz"), n: kayit.ada.length }) + " ✏️";
  b.title = t("ek.adYer");
}
$("album-baslik").onclick = () => {
  const b = $("album-baslik"); if (b.querySelector("input")) return;
  const g = document.createElement("input");
  g.type = "text"; g.maxLength = 24; g.value = kayit.adaAd || ""; g.placeholder = t("ek.adYer"); g.className = "ad-kutu"; g.autocomplete = "off";
  b.textContent = ""; b.appendChild(g); g.focus();
  let bitti2 = false;
  const bitir = () => { if (bitti2) return; bitti2 = true; kayit.adaAd = g.value.trim().slice(0, 24); kaydet(); g.remove(); adaBaslikYaz(); girisGuncelle(); if (typeof cekimYenile === "function") cekimYenile(); };
  g.onblur = bitir;
  g.onkeydown = e => { if (e.key === "Enter") g.blur(); if (e.key === "Escape") { g.value = kayit.adaAd || ""; g.blur(); } };
};
$("b-album-kapat").onclick = () => $("album").classList.add("gizli");
$("b-album-paylas").onclick = () => adaPaylas();

// ---------- Adanı paylaş: 1080×1350 resim kartı ----------
async function adaPaylas() {
  const sonNo = Math.max(1, kayit.seviye - 1);
  const kart = paylasimKarti({ liste: kayit.ada, ad: kayit.adaAd, no: sonNo, yildiz: toplamYildiz(), son: kayit.yildiz[sonNo] || 0 });
  const metin = t("ek.paylasMetin", { n: sonNo, y: toplamYildiz() });
  const blob = await new Promise(r => kart.toBlob(r, "image/png"));
  if (!blob) return;
  const dosya = new File([blob], "fener-adasi-" + sonNo + ".png", { type: "image/png" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: metin }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  // paylaşma menüsü yoksa: resmi indir + bildirim (dış bağlantı açılmaz; TASARIM § 2.C)
  const u = URL.createObjectURL(blob);
  const l = document.createElement("a"); l.href = u; l.download = dosya.name; document.body.appendChild(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  if (typeof Cekicilik !== "undefined" && DILLER.tr["pay.indirildi"]) Cekicilik.bildir({ simge: "📥", baslik: t("pay.indirildi") }); else balon(t("ek.indirildi"), 3);
}

// ---------- Arayüz ----------
function ustGuncelle() {
  if (!bolum) return;
  const bn = $("bolum-no"), tur = demo ? "" : bolum.tur;
  bn.textContent = demo ? "▶" : bolum.gunluk ? "📅" : bolum.no;
  // zor bölüm boyunca numara rozet renginde kalır (başlangıç balonu kısa sürer)
  bn.classList.toggle("zor", tur === "zor"); bn.classList.toggle("cokZor", tur === "cokZor");
  bn.title = tur === "zor" || tur === "cokZor" ? t("zr." + tur) : "";
  $("bolum-ad").textContent = demo ? t("ui.ornekBolum") : bolum.gunluk && typeof gunlukBaslik === "function" ? gunlukBaslik(bolum)
    : (ozelMod && ozelMod.tur === "baglanti" ? "🔗 " : "") + t("ui.bolum", { n: bolum.no });
  const h = $("hamle"); h.textContent = t("ui.hamle", { n: hamle, p: bolum.par }) + (karanlik ? "  ·  🔥" + yakma : ""); h.classList.toggle("asti", hamle > bolum.par);
  $("b-yak").classList.toggle("yanik", lamba);
}
function girisGuncelle() {
  $("b-basla").textContent = kayit.seviye > 1 ? t("ui.devam", { n: kayit.seviye }) : t("ui.basla");
  if (typeof cekimGirisGuncelle === "function") cekimGirisGuncelle();   // ada adı, bölge satırı, sandık şeridi
  if (typeof gunlukKartGuncelle === "function") gunlukKartGuncelle();   // günün bulmacası kartı (gunluk.js)
}
let balonZaman = null;
function balon(m, sure = 2, rozet = "") {
  const e = $("ipucu-balon"); e.textContent = m; e.classList.remove("gizli");
  if (typeof krBalonYer === "function") krBalonYer(e);
  e.classList.toggle("zor", rozet === "zor"); e.classList.toggle("cokZor", rozet === "cokZor");
  e.classList.remove("yeni"); void e.offsetWidth; e.classList.add("yeni");
  clearTimeout(balonZaman); balonZaman = setTimeout(() => e.classList.add("gizli"), sure * 1000);
}
function dilYenile() {
  ustGuncelle(); yagGoster(); girisGuncelle();
  if (!$("kazandi").classList.contains("gizli")) kartCiz();
  if (!$("mektup").classList.contains("gizli")) mektupCiz();
  if (!$("album").classList.contains("gizli")) albumCiz();
  if (demo && demo.dilYenile) demo.dilYenile();
  if (typeof cekimDilYenile === "function") cekimDilYenile();
  if (typeof gunlukDilYenile === "function") gunlukDilYenile();   // günlük, süsler, paylaş, bağlantı katmanları
  if (typeof bilgiDilYenile === "function") bilgiDilYenile();     // ⚙️ etiketi, soru çipi (bilgi.js)
  $("ipucu-balon").classList.add("gizli");
}
$("b-basla").onclick = () => {
  sesBaslat(); if (typeof cekimIlk === "function") cekimIlk();
  $("giris").classList.add("gizli");
  // ◀ ile çıkılan bölüm kaldığı yerden sürer; girişin arkasında üretilmiş bölüm hazırsa yeniden üretme
  if (bolum && bolum.no === kayit.seviye && !bitti && !tekrarMod && hamle > 0) return;
  bolumBaslat(kayit.seviye, bolum && bolum.no === kayit.seviye && !bitti ? bolum : null);
};
$("b-geri").onclick = geriAl;
$("b-bastan").onclick = bastan;
$("b-ipucu").onclick = ipucu;
$("b-yak").onclick = () => { sesBaslat(); yak(); };
$("b-ada-ad").onclick = () => { sesBaslat(); ton(660, .07, "triangle", .045); albumAc(); };
$("b-dil-ana").onclick = () => { sesBaslat(); ton(660, .07, "triangle", .045); dilListeAc(); };
$("b-dil-oyun").onclick = dilListeAc;
function sesDugme() { $("b-ses").textContent = kayit.ses ? "🔊" : "🔈"; }
$("b-ses").onclick = () => { kayit.ses = !kayit.ses; kaydet(); sesDugme(); sesBaslat(); if (anaSes) anaSes.gain.value = kayit.ses ? 1 : 0; };
sesDugme();
document.addEventListener("keydown", e => {
  if (e.target && e.target.tagName === "INPUT") return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (!demo) geriAl(); }
  if ((e.key === "Enter" || e.key === " ") && e.target.tagName !== "BUTTON" && karanlik && !demo && $("giris").classList.contains("gizli") && $("kazandi").classList.contains("gizli") && !document.querySelector(".katman.ozel:not(.gizli)")) { e.preventDefault(); yak(); }
});

// ---------- Tuval ----------
const tuval = $("harita"), ctx = tuval.getContext("2d");
let dpr = 1, cw = 0, ch = 0, adaH = 0, hs = 40, gx = 0, gy = 0;
function boyutla() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const r = tuval.getBoundingClientRect(); cw = r.width; ch = r.height;
  tuval.width = Math.max(1, Math.round(cw * dpr)); tuval.height = Math.max(1, Math.round(ch * dpr));
  olcekle();
}
function olcekle() {
  if (!bolum || !cw) return;
  const adaMin = sinirla(ch * .2, 84, 170);
  hs = Math.floor(Math.min((cw - 20) / bolum.w, (ch - adaMin - 18) / bolum.h, 78));
  adaH = Math.round(sinirla(ch - 18 - hs * bolum.h, adaMin, ch * .42));
  gx = Math.round((cw - hs * bolum.w) / 2);
  gy = Math.round(adaH + 8 + (ch - adaH - 18 - hs * bolum.h) / 2);
}
addEventListener("resize", boyutla);
function hucreMerkez(i) { return { x: gx + (i % bolum.w + .5) * hs, y: gy + (((i / bolum.w) | 0) + .5) * hs }; }
// örnek oynanış için: hücre merkezinin ekran (client) koordinatı
function hucreEkran(i) { const r = tuval.getBoundingClientRect(), m = hucreMerkez(i); return { x: r.left + m.x, y: r.top + m.y }; }
tuval.addEventListener("pointerdown", e => {
  sesBaslat();
  if (demo || !bolum) return;
  if (kutlama && !kutlama.kart) { kutlamaAtla(); return; }
  if (!$("giris").classList.contains("gizli")) return;
  const r = tuval.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (y < adaH) { if (!bitti) albumAc(); return; }
  const hx = Math.floor((x - gx) / hs), hy = Math.floor((y - gy) / hs);
  if (hx >= 0 && hy >= 0 && hx < bolum.w && hy < bolum.h) dokun(hy * bolum.w + hx);
});

function parcacikEkle(x, y, renk) {
  if (ER.az) return;   // azaltılmış hareket: kıvılcım saçılmaz
  const a = Math.random() * 6.283, h = 30 + Math.random() * 90;
  parcaciklar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 30, t: 0, omur: .6 + Math.random() * .5, renk });
}

// ---------- Çizim ----------
function cizim() {
  const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const p = palet();
  c.fillStyle = rgb(p.su2); c.fillRect(0, 0, cw, ch);
  if (!bolum) return;
  // ada şeridi (üstte, yan görünüş) — kutlamada limana gelen gemiler ve uçan hediyeler
  const o = { liste: adaListe(), n: adaGorunen, zaman, palet: p, ek: typeof cekimAdaEk === "function" ? cekimAdaEk() : null };
  if (kutlama && sonuc && !ER.azAyar) {   // oyun içi az hareket ayarında gemiler limana süzülmez, hediyeler uçmaz (doğrudan adada belirir)
    const k = kutlama, g0 = adaGeo(0, 0, cw, adaH, adaGorunen), isk = adaIskele(g0), ng = Math.min(3, bolum.gemiler.length);
    o.gelen = [];
    for (let j = 0; j < ng; j++) {
      const u = yumusak(sinirla((k.t - 1.0 - j * .25) / 1.3, 0, 1));
      if (u <= 0) continue;
      o.gelen.push({ x: cw + 40 + (isk.x + 14 + j * adaH * .16 - cw - 40) * u, y: g0.y0 + 3 + j * 2, a: 1 });
    }
    o.ucan = [];
    sonuc.odul.forEach((h, j) => {
      const pp = (k.t - k.T_UCUS - j * .5) / .7;
      if (pp > 0 && j >= k.inen) o.ucan.push({ tur: h.t, k: k.onceki + j, p: pp, v: cesit(h.no, k.onceki + j), oz: h.oz });
    });
  }
  adaCiz(c, 0, 0, cw, adaH, o);
  c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, adaH, cw, 2);
  haritaCiz(c, p);
  if (typeof krHalkaCiz === "function") krHalkaCiz(c);
  // parçacıklar
  c.globalCompositeOperation = "lighter";
  parcaciklar.forEach(q => { const a = 1 - q.t / q.omur; daire(c, q.x, q.y, 2.2, rgb(q.renk, a)); });
  c.globalCompositeOperation = "source-over";
  // kutlama sürerken: "geçmek için dokun"
  if (kutlama && !kutlama.kart && !demo && kutlama.t > 1.2) {
    c.font = `700 ${Math.round(13 * ER.yazi)}px system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "bottom";   // büyük yazı ×1,2
    c.fillStyle = `rgba(255,244,222,${(.45 + Math.sin(zaman * 3) * .2).toFixed(2)})`;
    c.fillText(t("ui.dokunGec"), cw / 2, ch - 6);
  }
  if (demo && demo.ciz) demo.ciz(c);
}

function haritaCiz(c, p) {
  const W = bolum.w, H = bolum.h, gw = W * hs, gh = H * hs, gece = p.g.gece;
  // su
  c.save();
  c.beginPath(); c.roundRect ? c.roundRect(gx - 6, gy - 6, gw + 12, gh + 12, 14) : c.rect(gx - 6, gy - 6, gw + 12, gh + 12);
  const su = c.createLinearGradient(0, gy, 0, gy + gh); su.addColorStop(0, rgb(p.su1)); su.addColorStop(1, rgb(p.su2));
  c.fillStyle = su; c.fill();
  c.clip();
  // dalgacıklar
  c.strokeStyle = `rgba(255,255,255,${.1 - gece * .04})`; c.lineWidth = 1.2;
  for (let y = 0; y < H; y++) for (let k = 0; k < 2; k++) {
    const yy = gy + (y + .3 + k * .45) * hs, xx = gx + ((((y * 37 + k * 53) % 100) / 100 + zaman * .03 * (k ? 1 : -1)) % 1 + 1) % 1 * gw;
    c.beginPath(); c.moveTo(xx - hs * .25, yy); c.quadraticCurveTo(xx, yy - hs * .07, xx + hs * .25, yy); c.stroke();
  }
  // harita çizgileri
  // yüksek karşıtlık: 2 px belirgin ızgara (hücreler seçilsin)
  c.strokeStyle = ER.kars ? "rgba(255,255,255,.3)" : `rgba(255,255,255,${.07 + gece * .02})`; c.lineWidth = ER.kars ? 2 : 1;
  c.beginPath();
  for (let x = 1; x < W; x++) { c.moveTo(gx + x * hs + .5, gy); c.lineTo(gx + x * hs + .5, gy + gh); }
  for (let y = 1; y < H; y++) { c.moveTo(gx, gy + y * hs + .5); c.lineTo(gx + gw, gy + y * hs + .5); }
  c.stroke();
  // kış: suya çok hafif buz mavisi (ışın karşıtlığı korunur)
  const mv = typeof gorunumMevsim === "function" ? gorunumMevsim() : null;
  if (mv && mv.ad === "kis") { c.fillStyle = "rgba(205,232,255,.06)"; c.fillRect(gx - 6, gy - 6, gw + 12, gh + 12); }
  c.restore();
  // ahşap çerçeve (süs: halat çerçeve)
  if (susAcikMi("cerceveHalat")) halatCerceve(c, gx - 7, gy - 7, gw + 14, gh + 14, 15);
  else {
    c.strokeStyle = "#7a5230"; c.lineWidth = 5;
    c.beginPath(); c.roundRect ? c.roundRect(gx - 7, gy - 7, gw + 14, gh + 14, 15) : c.rect(gx - 7, gy - 7, gw + 14, gh + 14); c.stroke();
  }
  c.strokeStyle = "rgba(255,226,170,.35)"; c.lineWidth = 1.2;
  c.beginPath(); c.roundRect ? c.roundRect(gx - 4, gy - 4, gw + 8, gh + 8, 12) : c.rect(gx - 4, gy - 4, gw + 8, gh + 8); c.stroke();
  if (mv && mv.ad === "kis") kiragiCiz(c, gx - 7, gy - 7, gw + 14, gh + 14);

  const hc = bolum.hucre;
  // dokunulamayan parça sallanır; azaltılmış harekette sallanmak yerine kenarı kısa süre parlar
  const salla2 = i => !ER.az && sallanan.i === i && sallanan.t > 0 ? Math.sin(sallanan.t * 60) * hs * .05 : 0;
  zincirCiz(c);
  // zemindeki parçalar
  for (let i = 0; i < hc.length; i++) {
    const cc = hc[i], m = hucreMerkez(i), x = m.x + salla2(i), y = m.y;
    if (cc.t === "kaya") kayaCiz(c, x, y, i);
    else if (cc.t === "ayna") aynaCiz(c, x, y, cc, i);
    else if (cc.t === "prizma") prizmaCiz(c, x, y, cc);
    else if (cc.t === "cam") camCiz(c, x, y, cc);
    else if (cc.t === "fener") fenerCiz(c, x, y, cc, gece);
  }
  golgeCiz(c);
  if (lamba) { c.save(); if (typeof krIsinAlfa === "function") c.globalAlpha = krIsinAlfa(); isinCiz(c, gece); c.restore(); }
  for (const i of bolum.gemiler) { const m = hucreMerkez(i); gemiUstCiz(c, m.x, m.y, hc[i], i); }
  for (const i of bolum.korsanlar || []) { const m = hucreMerkez(i); korsanCiz(c, m.x + salla2(i), m.y, i); }
  for (let i = 0; i < hc.length; i++) if (hc[i].t === "sis") { const m = hucreMerkez(i); sisCiz(c, m.x, m.y, i, gece); }
  // ipucu ve öğretici vurgusu
  const halka = (i, renk, guc) => {
    const m = hucreMerkez(i), r = hs * (.5 + Math.sin(zaman * 6) * .05);
    c.strokeStyle = rgb(renk, guc); c.lineWidth = 3; c.beginPath(); c.arc(m.x, m.y, r, 0, 6.283); c.stroke();
  };
  if (vurgu && vurgu.t > 0) vurgu.l.forEach(i => halka(i, [255, 214, 94], Math.min(1, vurgu.t)));
  if (ogretVurgu >= 0) halka(ogretVurgu, [255, 255, 255], .6 + Math.sin(zaman * 5) * .3);
  if (ER.az && sallanan.i >= 0 && sallanan.t > 0) {   // sallanma yerine kenar parlaması
    const m = hucreMerkez(sallanan.i), a = Math.min(1, sallanan.t / .2);
    c.save(); c.strokeStyle = `rgba(255,214,110,${(.95 * a).toFixed(2)})`; c.lineWidth = Math.max(3, hs * .08);
    c.beginPath(); c.roundRect ? c.roundRect(m.x - hs * .47, m.y - hs * .47, hs * .94, hs * .94, hs * .16) : c.rect(m.x - hs * .47, m.y - hs * .47, hs * .94, hs * .94); c.stroke(); c.restore();
  }
}

function kayaCiz(c, x, y, i) {
  const s = hs, r = rastgele(i * 31 + 7);
  c.strokeStyle = `rgba(255,255,255,${.35 + Math.sin(zaman * 2 + i) * .15})`; c.lineWidth = 1.5;
  c.beginPath(); c.ellipse(x, y + s * .05, s * .42, s * .36, 0, 0, 6.283); c.stroke();
  for (let k = 0; k < 3; k++) {
    const ox = (r() - .5) * s * .3, oy = (r() - .5) * s * .24, rr = s * (.17 + r() * .1);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x + ox + 2, y + oy + 3, rr, rr * .85, 0, 0, 6.283); c.fill();
    const g = c.createRadialGradient(x + ox - rr * .3, y + oy - rr * .4, rr * .1, x + ox, y + oy, rr);
    g.addColorStop(0, "#b3aca2"); g.addColorStop(1, "#5e5851");
    c.fillStyle = g; c.beginPath();
    for (let j = 0; j < 7; j++) { const a = j / 7 * 6.283, q = rr * (.85 + r() * .25); j ? c.lineTo(x + ox + Math.cos(a) * q, y + oy + Math.sin(a) * q * .85) : c.moveTo(x + ox + Math.cos(a) * q, y + oy + Math.sin(a) * q * .85); }
    c.closePath(); c.fill();
  }
}
// zincirli aynaların altındaki zincir: aynı renkteki aynalar birlikte döner
function zincirCiz(c) {
  (bolum.gruplar || []).forEach((g, k) => {
    const rk = ZINCIR_RENK[k % ZINCIR_RENK.length], parla = zincirVurgu && zincirVurgu.g === k ? zincirVurgu.t / .6 : 0;
    c.save(); c.lineCap = "round";
    for (let j = 1; j < g.length; j++) {
      const a = hucreMerkez(bolum.parca[g[j - 1]]), b = hucreMerkez(bolum.parca[g[j]]);
      c.setLineDash([]); c.strokeStyle = "rgba(10,16,28,.45)"; c.lineWidth = Math.max(5, hs * .14);
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      // renk tek başına bilgi taşımasın: her zincirin deseni de farklı (1. halka, 2. uzun çizgi, 3. nokta dizisi)
      c.setLineDash([[hs * .14, hs * .08], [hs * .24, hs * .1], [hs * .02, hs * .12]][k % 3]); c.lineDashOffset = -zaman * hs * .1;
      c.strokeStyle = rgb(rk.map(v => Math.min(255, v + parla * 60)), .9); c.lineWidth = Math.max(3, hs * (.08 + parla * .04) * (k % 3 === 2 ? 1.5 : 1));
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    c.restore();
  });
}
// zincir halkası: aynanın tabanında grubun renginde halka
function zincirHalka(c, x, y, p) {
  if (!bolum.gruplar || p < 0) return;
  const g = bolum.parcaGrup[p]; if (g >= bolum.gruplar.length) return;
  const parla = zincirVurgu && zincirVurgu.g === g ? zincirVurgu.t / .6 : 0;
  c.strokeStyle = rgb(ZINCIR_RENK[g % ZINCIR_RENK.length], .95); c.lineWidth = Math.max(2.5, hs * (.07 + parla * .04));
  c.beginPath(); c.arc(x, y, hs * .41, 0, 6.283); c.stroke();
  // halkanın altında 1 / 2 / 3 beyaz nokta: hangi zincir olduğu renge bakmadan da okunur
  const n = g % 3 + 1, r = Math.max(1.6, hs * (ER.rk ? .05 : .038));
  for (let j = 0; j < n; j++) {
    const a = Math.PI / 2 + (j - (n - 1) / 2) * .42, px = x + Math.cos(a) * hs * .41, py = y + Math.sin(a) * hs * .41;
    daire(c, px, py, r + 1.2, "rgba(10,16,28,.85)"); daire(c, px, py, r, "#ffffff");
  }
}
// biçim işareti (renk körü dostu): 1 ● · 2 ▲ (yön a'ya döner) · 3 ■; ince koyu kontur ile her zeminde seçilir
function bicimCiz(c, x, y, r, n, renk, a) {
  c.save(); c.translate(x, y); c.rotate(n === 2 ? (a || 0) : 0); c.beginPath();
  if (n === 1) c.arc(0, 0, r, 0, 6.283);
  else if (n === 2) { c.moveTo(r * 1.25, 0); c.lineTo(-r * .8, -r * 1.05); c.lineTo(-r * .8, r * 1.05); c.closePath(); }
  else { const k = r * .86; c.rect(-k, -k, k * 2, k * 2); }
  c.fillStyle = renk; c.fill();
  c.lineJoin = "round"; c.strokeStyle = "rgba(10,16,28,.8)"; c.lineWidth = Math.max(1, r * (ER.rk ? .4 : .3)); c.stroke();
  c.restore();
}
function tikCiz(c, x, y, r, renk) {
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = renk || "#ffffff"; c.lineWidth = Math.max(1.6, r * .34);
  c.beginPath(); c.moveTo(x - r * .55, y + r * .02); c.lineTo(x - r * .15, y + r * .42); c.lineTo(x + r * .6, y - r * .45); c.stroke(); c.restore();
}
// son yakışın soluk izi (fener sönükken)
function golgeCiz(c) {
  if (!golge || lamba) return;
  const px = v => gx + (v + .5) * hs, py = v => gy + (v + .5) * hs;
  c.save(); c.lineCap = "round"; c.setLineDash([hs * .1, hs * .16]); c.lineWidth = Math.max(1.5, hs * .045);
  golge.forEach(s => { c.strokeStyle = rgb(ISIN_RENK[s.rn], .3); c.beginPath(); c.moveTo(px(s.x1), py(s.y1)); c.lineTo(px(s.x2), py(s.y2)); c.stroke(); });
  c.restore();
}
// korsan gemisi (üstten, TASARIM § 4.A.4): kare kıç ve kıç kalesi, yamalı kara yelken, gözcü sepeti, kara bayrakta beyaz balık
// kılçığı; uyurken "z z" yükselir, ışık değince kırmızı ▲ içinde "!" ve kırmızı parıltı. Silüeti gemiden ayrı (renge bakmadan seçilir).
function korsanCiz(c, x, y, i) {
  const s = hs, gordu = korsanYanik.has(i);
  const oy = Math.sin(zaman * 1.8 + i) * s * .03;
  c.save();
  if (gordu) {
    c.globalCompositeOperation = "lighter";
    const g = c.createRadialGradient(x, y + oy, 0, x, y + oy, s * .66), a = ER.az ? .42 : .38 + Math.sin(zaman * 6) * .1;
    g.addColorStop(0, `rgba(255,70,60,${a.toFixed(2)})`); g.addColorStop(1, "rgba(255,70,60,0)");
    c.fillStyle = g; c.fillRect(x - s * .66, y + oy - s * .66, s * 1.32, s * 1.32);
    c.globalCompositeOperation = "source-over";
  } else {
    c.strokeStyle = `rgba(255,120,110,${.28 + Math.sin(zaman * 3 + i) * .1})`; c.lineWidth = 1.5; c.setLineDash([2, 5]);
    c.beginPath(); c.arc(x, y + oy, s * .42, 0, 6.283); c.stroke(); c.setLineDash([]);
  }
  c.translate(x, y + oy);
  c.lineJoin = "round"; c.lineCap = "round";
  // gövde: sivri pruva, KARE kıç (gemilerin kıçı daralır; korsanınki geniş ve köşeli)
  const govde = (k) => { c.beginPath(); c.moveTo(0, -s * .4 * k); c.quadraticCurveTo(s * .22 * k, -s * .14 * k, s * .19 * k, s * .34 * k); c.lineTo(-s * .19 * k, s * .34 * k); c.quadraticCurveTo(-s * .22 * k, -s * .14 * k, 0, -s * .4 * k); c.closePath(); };
  c.fillStyle = "rgba(0,0,0,.3)"; c.save(); c.translate(2, 4); govde(1); c.fill(); c.restore();
  c.fillStyle = "#26222b"; govde(1); c.fill();
  if (ER.kars) { c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.stroke(); }
  c.fillStyle = "#4a3f4f"; govde(.8); c.fill();
  // kıç kalesi
  c.fillStyle = "#1a171f"; c.fillRect(-s * .17, s * .17, s * .34, s * .16);
  c.strokeStyle = "#6b5f70"; c.lineWidth = Math.max(1, s * .02); c.strokeRect(-s * .17, s * .17, s * .34, s * .16);
  daire(c, -s * .08, s * .25, s * .025, "#ffcf6e"); daire(c, s * .08, s * .25, s * .025, "#ffcf6e");
  // yamalı kara yelken
  const sal = Math.sin(zaman * 1.5 + i) * s * .03;
  c.fillStyle = "#121116";
  c.beginPath(); c.moveTo(-s * .02, -s * .24); c.quadraticCurveTo(s * .27 + sal, -s * .04, -s * .02, s * .15); c.closePath(); c.fill();
  c.fillStyle = "#5a4f5f"; c.fillRect(s * .03, -s * .1, s * .08, s * .07);
  c.strokeStyle = "#8d8292"; c.lineWidth = Math.max(.8, s * .012); c.setLineDash([s * .015, s * .015]); c.strokeRect(s * .03, -s * .1, s * .08, s * .07); c.setLineDash([]);
  // direk ve gözcü sepeti
  daire(c, -s * .02, -s * .05, s * .06, "#2f2a20");
  c.strokeStyle = "#8a6a3c"; c.lineWidth = Math.max(1.2, s * .025); c.beginPath(); c.arc(-s * .02, -s * .05, s * .06, 0, 6.283); c.stroke();
  // kara bayrak + beyaz balık kılçığı
  const dal = ER.az ? 0 : Math.sin(zaman * 6 + i) * s * .015;
  c.fillStyle = "#121116"; c.beginPath(); c.moveTo(0, -s * .33); c.lineTo(-s * .24, -s * .34 + dal); c.lineTo(-s * .24, -s * .5 + dal); c.lineTo(0, -s * .49); c.closePath(); c.fill();
  c.strokeStyle = "#f4f1ea"; c.lineWidth = Math.max(1, s * .018);
  const by = -s * .415 + dal / 2;
  c.beginPath(); c.moveTo(-s * .045, by); c.lineTo(-s * .2, by);
  for (let k = 0; k < 3; k++) { const bx = -s * (.08 + k * .04); c.moveTo(bx, by - s * .035); c.lineTo(bx, by + s * .035); }
  c.moveTo(-s * .2, by); c.lineTo(-s * .225, by - s * .03); c.moveTo(-s * .2, by); c.lineTo(-s * .225, by + s * .03); c.stroke();
  daire(c, -s * .04, by, s * .022, "#f4f1ea");
  if (gordu) {
    // uyandı: gözcü sepetinden korsanın başı çıkar (yuvarlak baş, kırmızı bandana, dürbün)
    { const u = ER.az ? 1 : Math.min(1, (zaman - (korsanUyanZ.get(i) || 0)) / .25), hx = -s * .02, hy = -s * .05, hr = s * .052 * (.6 + .4 * u);
      c.strokeStyle = "#2a2a30"; c.lineWidth = Math.max(1, s * .018);
      c.beginPath(); c.moveTo(hx + hr * .5, hy - hr * .6); c.lineTo(hx + s * .1 * u, hy - s * .12 * u); c.stroke();   // dürbün
      daire(c, hx, hy, hr, "#f1c9a0");
      c.fillStyle = "#d9473f"; c.beginPath(); c.arc(hx, hy, hr, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill();   // bandana
      daire(c, hx - hr * .35, hy + hr * .15, hr * .13, "#2a2a30"); daire(c, hx + hr * .35, hy + hr * .15, hr * .13, "#2a2a30"); }
    // uyandı: kırmızı üçgen içinde "!" (renk + biçim + işaret)
    const ux = s * .3, uy = -s * .3, r = s * .17;
    c.beginPath(); c.moveTo(ux, uy - r); c.lineTo(ux + r * 1.05, uy + r * .75); c.lineTo(ux - r * 1.05, uy + r * .75); c.closePath();
    c.fillStyle = "#e5322b"; c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = Math.max(1.5, s * .03); c.stroke();
    c.font = `900 ${Math.round(s * .2)}px system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "#ffffff"; c.fillText("!", ux, uy + r * .18);
  } else {
    // uyuyor: "z z" yükselir (azaltılmış harekette sabit)
    c.font = `800 ${Math.round(s * .17)}px system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    for (let k = 0; k < 2; k++) {
      const p = ER.az ? .35 + k * .3 : ((zaman * .45 + k * .5 + i * .17) % 1);
      c.globalAlpha = ER.az ? .9 : Math.min(1, (1 - p) * 1.6);
      c.fillStyle = "#e9f1ff"; c.strokeStyle = "rgba(10,16,28,.7)"; c.lineWidth = 2.5;
      const zx = s * (.24 + p * .12), zy = -s * (.2 + p * .26);
      c.strokeText("z", zx, zy); c.fillText("z", zx, zy);
    }
    c.globalAlpha = 1;
  }
  c.restore();
}
// takılı süs mü (gunluk.js; süsler yalnız ÇİZİMİ değiştirir, oyun bilgisi taşıyan renklere dokunmaz)
const susAcikMi = id => typeof susVar === "function" && susVar(id);
function aynaCiz(c, x, y, cc, i) {
  const s = hs, sabit = cc.p < 0;
  c.fillStyle = "rgba(0,0,0,.25)"; daire(c, x + 2, y + 3, s * .37, "rgba(0,0,0,.25)");
  daire(c, x, y, s * .37, sabit ? "#4b4f5c" : "#7b5434");
  daire(c, x, y, s * .3, sabit ? "#666b7a" : "#9a6b42");
  if (ER.kars) { c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, s * .37, 0, 6.283); c.stroke(); }   // yüksek karşıtlık: beyaz kenar
  if (!sabit && susAcikMi("aynaOyma")) aynaOymaCiz(c, x, y, s);   // süs: 8 oyma çentiği + iç halkada ip deseni (renk kahverengi kalır)
  if (!sabit) zincirHalka(c, x, y, cc.p);
  if (sabit) for (let k = 0; k < 4; k++) { const a = k * 1.5708 + .785; daire(c, x + Math.cos(a) * s * .33, y + Math.sin(a) * s * .33, s * .035, "#c9ccd6"); }
  else {
    c.strokeStyle = "rgba(255,236,200,.35)"; c.lineWidth = Math.max(1.2, s * .025);
    for (const a0 of [-.45, 2.69]) { c.beginPath(); c.arc(x, y, s * .43, a0, a0 + .9); c.stroke(); }
  }
  const a = sabit ? (cc.d ? Math.PI / 4 : -Math.PI / 4) : aci[cc.p];
  c.save(); c.translate(x, y); c.rotate(a);
  const L = s * .4, T = Math.max(3, s * .1);
  const g = c.createLinearGradient(0, -T, 0, T); g.addColorStop(0, "#f4fbff"); g.addColorStop(.5, "#a8c3d8"); g.addColorStop(1, "#5e7488");
  c.fillStyle = "#2b3440"; c.fillRect(-L - 1.5, -T / 2 - 1.5, L * 2 + 3, T + 3);
  c.fillStyle = g; c.fillRect(-L, -T / 2, L * 2, T);
  c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(-L * .8, -T / 2 + 1, L * .6, Math.max(1, T * .22));
  c.restore();
}
function aynaOymaCiz(c, x, y, s) {
  for (let k = 0; k < 8; k++) { const a = k * .7854 + .3927; daire(c, x + Math.cos(a) * s * .335, y + Math.sin(a) * s * .335, s * .03, "#5a3920"); }
  c.save(); c.lineWidth = Math.max(1.2, s * .035); c.setLineDash([s * .05, s * .04]);
  c.strokeStyle = "#d2a565"; c.beginPath(); c.arc(x, y, s * .285, 0, 6.283); c.stroke();
  c.lineDashOffset = s * .045; c.strokeStyle = "#6a4324"; c.stroke();
  c.restore();
}
// süs: burgulu halat harita çerçevesi (iki tonlu kesik çizgi, köşelerde düğüm)
function halatCerceve(c, x, y, w, h, r) {
  c.save();
  const yol = () => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  c.lineWidth = 6; c.strokeStyle = "#c9a066"; yol(); c.stroke();
  c.setLineDash([5, 4]); c.strokeStyle = "#86602f"; c.lineDashOffset = 0; yol(); c.stroke();
  c.setLineDash([]);
  [[x + r * .3, y + r * .3], [x + w - r * .3, y + r * .3], [x + r * .3, y + h - r * .3], [x + w - r * .3, y + h - r * .3]].forEach(([kx, ky]) => {
    daire(c, kx, ky, 6, "#a87c42"); c.strokeStyle = "#6a4a22"; c.lineWidth = 1.5; c.beginPath(); c.arc(kx, ky, 4, .4, 4.6); c.stroke();
  });
  c.restore();
}
// kış: ızgara çerçevesinin köşelerinde kırağı (ince beyaz kristal çizgiler; ızgaranın içine taşmaz)
function kiragiCiz(c, x, y, w, h) {
  c.save(); c.strokeStyle = "rgba(240,250,255,.8)"; c.lineWidth = 1.1; c.lineCap = "round";
  const kristal = (kx, ky, R, d) => {
    for (let k = 0; k < 6; k++) {
      const a = d + k * 1.0472, ex = kx + Math.cos(a) * R, ey = ky + Math.sin(a) * R;
      c.beginPath(); c.moveTo(kx, ky); c.lineTo(ex, ey); c.stroke();
      const bx = kx + Math.cos(a) * R * .55, by = ky + Math.sin(a) * R * .55;
      c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + .7) * R * .3, by + Math.sin(a + .7) * R * .3);
      c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - .7) * R * .3, by + Math.sin(a - .7) * R * .3); c.stroke();
    }
  };
  [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([kx, ky], i) => { kristal(kx, ky, 9, i * .4); kristal(kx + (i % 2 ? -13 : 13), ky + (i < 2 ? 4 : -4), 5, i); });
  c.restore();
}
function prizmaCiz(c, x, y, cc) {
  const s = hs, a = aci[cc.p];
  daire(c, x + 2, y + 3, s * .36, "rgba(0,0,0,.22)");
  zincirHalka(c, x, y, cc.p);
  c.save(); c.translate(x, y);
  c.beginPath(); for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283 + Math.PI / 6; k ? c.lineTo(Math.cos(b) * s * .38, Math.sin(b) * s * .38) : c.moveTo(Math.cos(b) * s * .38, Math.sin(b) * s * .38); } c.closePath();
  const g = c.createLinearGradient(-s * .4, -s * .4, s * .4, s * .4);
  const k0 = (zaman * .15) % 1;
  g.addColorStop(0, "rgba(170,230,255,.85)"); g.addColorStop(sinirla(k0, .05, .95), "rgba(255,200,240,.85)"); g.addColorStop(1, "rgba(200,255,220,.85)");
  c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 1.6; c.stroke();
  c.rotate(a);
  c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = Math.max(2, s * .06);
  c.beginPath(); c.moveTo(-s * .3, 0); c.lineTo(s * .3, 0); c.stroke();
  c.strokeStyle = "rgba(90,120,170,.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(-s * .3, 2); c.lineTo(s * .3, 2); c.stroke();
  c.restore();
}
function camCiz(c, x, y, cc) {
  const s = hs, rk = ISIN_RENK[cc.r];
  daire(c, x + 2, y + 3, s * .3, "rgba(0,0,0,.25)");
  daire(c, x, y, s * .31, "#c9a35a");
  daire(c, x, y, s * .25, rgb(rk, .85));
  daire(c, x - s * .15, y - s * .13, s * .045, "rgba(255,255,255,.7)");
  c.strokeStyle = ER.kars ? "#ffffff" : "rgba(90,60,20,.6)"; c.lineWidth = ER.kars ? 2 : 1; c.beginPath(); c.arc(x, y, s * .31, 0, 6.283); c.stroke();
  bicimCiz(c, x, y, s * (ER.rk ? .12 : .1), cc.r, "#ffffff", -Math.PI / 2);   // camın rengi biçimle de okunur (● ▲ ■)
}
function fenerCiz(c, x, y, cc, gece) {
  const s = hs;
  // yön huzmesi (sönükken yalnız yönü gösteren ince ok)
  const a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][cc.yon];
  c.save(); c.translate(x, y); c.rotate(a);
  if (lamba) {
    c.globalCompositeOperation = "lighter";
    const g = c.createLinearGradient(0, 0, s * .9, 0); g.addColorStop(0, `rgba(255,240,180,${.35 + gece * .3})`); g.addColorStop(1, "rgba(255,240,180,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -s * .1); c.lineTo(s * .9, -s * .32); c.lineTo(s * .9, s * .32); c.lineTo(0, s * .1); c.fill();
  } else {
    c.fillStyle = "rgba(255,240,200,.35)"; c.beginPath(); c.moveTo(s * .52, -s * .1); c.lineTo(s * .72, 0); c.lineTo(s * .52, s * .1); c.fill();
  }
  c.restore();
  if (!lamba) {   // sönük fener: taş taban, koyu lamba, "bana dokun" halkası
    daire(c, x + 2, y + 3, s * .44, "rgba(0,0,0,.25)");
    daire(c, x, y, s * .44, "#6d665e"); daire(c, x - s * .06, y - s * .06, s * .36, "#837a70");
    daire(c, x, y, s * .3, "#cfc9bd");
    c.strokeStyle = "#9c3a35"; c.lineWidth = s * .07; c.beginPath(); c.arc(x, y, s * .25, 0, 6.283); c.stroke();
    daire(c, x, y, s * .17, "#262a35"); daire(c, x, y, s * .08, "#4b4f5c");
    c.strokeStyle = `rgba(255,214,110,${.35 + Math.sin(zaman * 3.2) * .25})`; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, s * (.48 + Math.sin(zaman * 3.2) * .03), 0, 6.283); c.stroke();
    return;
  }
  // kaya tabanı
  daire(c, x + 2, y + 3, s * .44, "rgba(0,0,0,.25)");
  daire(c, x, y, s * .44, "#7d756b"); daire(c, x - s * .06, y - s * .06, s * .36, "#958c80");
  // kule (üstten): beyaz gövde, kırmızı halka, galeri, lamba
  daire(c, x, y, s * .3, "#f4efe4");
  c.strokeStyle = "#d1403a"; c.lineWidth = s * .07; c.beginPath(); c.arc(x, y, s * .25, 0, 6.283); c.stroke();
  daire(c, x, y, s * .17, "#2f3340");
  // ışıkla konuşan fener (§ 4.A.2): nefes alan parıltı (±%12), "Yak"ta 1,4 kat büyüyüp oturur, kazanınca Mors V (üç kısa, bir uzun)
  const fn = typeof krFenerNefes === "function" ? krFenerNefes() : 1, fo = typeof krFenerOlcek === "function" ? krFenerOlcek() : 1, fm = typeof krFenerParlak === "function" ? krFenerParlak() : 1, R = s * .5 * fo;
  const lg = c.createRadialGradient(x, y, 0, x, y, R);
  lg.addColorStop(0, `rgba(255,236,170,${Math.min(1, .9 * fm)})`); lg.addColorStop(.3, `rgba(255,220,120,${Math.min(1, (.35 + gece * .3) * fn * fm).toFixed(3)})`); lg.addColorStop(1, "rgba(255,220,120,0)");
  c.globalCompositeOperation = "lighter"; c.fillStyle = lg; c.fillRect(x - R, y - R, R * 2, R * 2); c.globalCompositeOperation = "source-over";
  daire(c, x, y, s * .1 * fo, fm < 1 ? "#8c8466" : "#fff4c4");
}
function gemiUstCiz(c, x, y, cc, i) {
  const s = hs, yanik = yanikGemi.has(i);
  let oy = Math.sin(zaman * 2.2 + i) * s * .03, al = 1;
  if (kutlama) { const u = sinirla((kutlama.t - .5) / 1.1, 0, 1); if (!ER.azAyar) oy -= yumusak(u) * s * 2.2; al = 1 - u; if (al <= 0) return; }   // azaltılmış hareket: uçmaz, yerinde solar
  c.save(); c.globalAlpha = al;
  if (yanik) {
    c.globalCompositeOperation = "lighter";
    const rk = ISIN_RENK[cc.r < 0 ? 0 : cc.r], g = c.createRadialGradient(x, y + oy, 0, x, y + oy, s * .62);
    g.addColorStop(0, rgb(rk, .55)); g.addColorStop(1, rgb(rk, 0));
    c.fillStyle = g; c.fillRect(x - s * .62, y + oy - s * .62, s * 1.24, s * 1.24);
    c.globalCompositeOperation = "source-over";
  } else {
    c.strokeStyle = `rgba(255,255,255,${.25 + Math.sin(zaman * 4 + i) * .15})`; c.lineWidth = 1.5; c.setLineDash([4, 4]);
    c.beginPath(); c.arc(x, y + oy, s * .42, 0, 6.283); c.stroke(); c.setLineDash([]);
  }
  c.translate(x, y + oy);
  // gövde (üstten, burnu kuzeye)
  c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(2, 4, s * .17, s * .36, 0, 0, 6.283); c.fill();
  c.fillStyle = yanik ? "#9a5236" : "#5e4436";
  c.beginPath(); c.moveTo(0, -s * .38); c.quadraticCurveTo(s * .2, -s * .1, s * .15, s * .32); c.lineTo(-s * .15, s * .32); c.quadraticCurveTo(-s * .2, -s * .1, 0, -s * .38); c.fill();
  c.strokeStyle = ER.kars ? "#ffffff" : "rgba(233,220,198,.72)"; c.lineWidth = ER.kars ? 2 : 1.5; c.stroke();   // krem kontur: lacivert suda seçilir (yüksek karşıtlıkta beyaz)
  c.fillStyle = yanik ? "#d9a46a" : "#8a7562";
  c.beginPath(); c.moveTo(0, -s * .3); c.quadraticCurveTo(s * .14, -s * .08, s * .1, s * .26); c.lineTo(-s * .1, s * .26); c.quadraticCurveTo(-s * .14, -s * .08, 0, -s * .3); c.fill();
  // tür yalnız süstür (renk, rozet, ışık bilgisi her türde aynı): 0 yelkenli · 1 balıkçı (kabin, ağ) · 2 vapur (baca, duman)
  const gt = typeof krGemiT === "function" ? krGemiT(i) : -1, tur = (((bolum && bolum.no) | 0) * 3 + i) % 3;
  const sw = yanik && !ER.az && gt >= 0 ? (gt < .2 ? 1 + .2 * gt / .2 : 1.2 - .1 * Math.min(1, (gt - .2) / .4)) : 1;   // ışık alınca yelken 200 ms'de %20 şişer
  const sal = Math.sin(zaman * 1.5 + i) * s * .03;
  if (tur === 0) {
    c.fillStyle = yanik ? "#fffaf0" : "#b8b6b0";
    c.beginPath(); c.moveTo(-s * .02, -s * .2); c.quadraticCurveTo(s * .22 * sw + sal, -s * .02, -s * .02, s * .16); c.closePath(); c.fill();
    daire(c, -s * .02, -s * .02, s * .035, "#4a3424");
  } else if (tur === 1) {
    c.fillStyle = yanik ? "#f3e2bd" : "#a89c86"; c.fillRect(-s * .08, -s * .14, s * .16, s * .15);
    c.fillStyle = yanik ? "#fffaf0" : "#b8b6b0"; c.fillRect(-s * .1, -s * .16, s * .2, s * .04);
    c.fillStyle = yanik ? "#ffe9a0" : "#40506a"; c.fillRect(-s * .045, -s * .1, s * .09, s * .05);
    c.strokeStyle = yanik ? "rgba(255,250,240,.9)" : "rgba(210,205,195,.8)"; c.lineWidth = Math.max(1, s * .015);
    for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-s * .1, s * (.06 + k * .03)); c.lineTo(s * .1, s * (.06 + k * .03)); c.stroke(); }   // kıçta ağ
  } else {
    c.fillStyle = yanik ? "#f3e2bd" : "#a89c86"; c.fillRect(-s * .09, -s * .13, s * .18, s * .22);
    daire(c, 0, -s * .02, s * .055 * sw, yanik ? "#d9473f" : "#7d4a47"); daire(c, 0, -s * .02, s * .03, "#1b2436");
    if (!ER.az) { const p = (zaman * .5 + i * .3) % 1; c.globalAlpha *= .55 * (1 - p); daire(c, s * .06 + p * s * .08, -s * .02 - p * s * .1, s * (.03 + p * .03), "#e9eef7"); c.globalAlpha = al; }
  }
  // bayrak: renk istiyorsa o renkte
  const br = cc.r >= 0 ? rgb(ISIN_RENK[cc.r]) : (yanik ? "#ffffff" : "#cfcac0");
  c.fillStyle = br; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(-s * .16, -s * .38 + Math.sin(zaman * 5 + i) * s * .02); c.lineTo(0, -s * .44); c.fill();
  if (cc.r >= 0) { c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 1; c.stroke(); }
  // pruva feneri: bekleyen gemide küçük sönük, ışık alınca parlak
  { const pf = yanik ? 1 : .5 + Math.sin(zaman * 2 + i) * .15; daire(c, s * .035, -s * .33, s * .03, yanik ? "#fff2a8" : `rgba(255,205,120,${pf.toFixed(2)})`); }
  // tayfa (baş + omuz): bekleyince sağa sola bakar, ışık alınca el sallar
  { const bx = -s * .09, by = s * .23, bak = ER.az ? 0 : Math.sin(zaman * .9 + i * 2) * s * .012, el = yanik && !ER.az ? Math.sin(zaman * 9 + i) * .5 : 0;
    c.fillStyle = "#2f6fb8"; c.beginPath(); c.ellipse(bx, by + s * .02, s * .06, s * .03, 0, 0, 6.283); c.fill();
    if (yanik) { c.strokeStyle = "#f1c9a0"; c.lineWidth = Math.max(1.2, s * .022); c.beginPath(); c.moveTo(bx - s * .05, by + s * .02); c.lineTo(bx - s * .05 - Math.cos(el) * s * .05, by + s * .02 - Math.sin(el + .9) * s * .07); c.stroke(); }
    daire(c, bx + bak, by - s * .005, s * .035, "#f1c9a0"); daire(c, bx + bak, by - s * .012, s * .035, "#3a2a20"); daire(c, bx + bak, by - s * .004, s * .03, "#f1c9a0"); }
  // fener lambası
  if (yanik) daire(c, 0, s * .2, s * .05, "#fff2a8");
  // kıçta rozet: renk isteyen gemide istediği rengin biçimi (● ▲ ■), ışığa kavuşunca ✓ (renk tek başına bilgi taşımaz)
  if (cc.r >= 0 || yanik) {
    const rx = s * .2, ry = s * .29, rr = s * (ER.rk ? .16 : .13);
    daire(c, rx, ry, rr + 1.5, "rgba(255,255,255,.85)"); daire(c, rx, ry, rr, "#1b2436");
    if (yanik) tikCiz(c, rx, ry, rr * .95, "#7dffa0");
    else bicimCiz(c, rx, ry, rr * .58, cc.r, rgb(ISIN_RENK[cc.r]), -Math.PI / 2);
  }
  c.restore();
}
function sisCiz(c, x, y, i, gece) {
  const s = hs;
  for (let k = 0; k < 4; k++) {
    const a = zaman * .4 + i * 1.3 + k * 1.57, ox = Math.cos(a) * s * .14, oy = Math.sin(a * 1.3) * s * .1;
    const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s * .48);
    const ton2 = gece > .5 ? "190,200,225" : "240,244,248";
    g.addColorStop(0, `rgba(${ton2},.62)`); g.addColorStop(1, `rgba(${ton2},0)`);
    c.fillStyle = g; c.fillRect(x + ox - s * .48, y + oy - s * .48, s * .96, s * .96);
  }
}
function isinCiz(c, gece) {
  if (!iz) return;
  c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  const px = v => gx + (v + .5) * hs, py = v => gy + (v + .5) * hs;
  const gorunen = [];
  iz.parcalar.forEach(s => {
    if (isinBoy <= s.m1) return;
    const u = Math.min(1, (isinBoy - s.m1) / (s.m2 - s.m1));
    const x1 = px(s.x1), y1 = py(s.y1), x2 = x1 + (px(s.x2) - x1) * u, y2 = y1 + (py(s.y2) - y1) * u;
    gorunen.push([x1, y1, x2, y2, s, u]);
  });
  const katlar = [[hs * .5, .07 + gece * .06], [hs * .26, .16 + gece * .08], [hs * .11, .5], [Math.max(2, hs * .045), .95]];
  if (ER.kars) {   // yüksek karşıtlık: ışının altına koyu kontur, geniş soluk hâle yok (ışın keskin çizgi olarak seçilir)
    c.globalCompositeOperation = "source-over"; c.strokeStyle = "rgba(6,10,20,.85)"; c.lineWidth = Math.max(2, hs * .045) + 5;
    gorunen.forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); });
    c.globalCompositeOperation = "lighter";
  }
  katlar.forEach(([w, a], kat) => {
    if (ER.kars && kat === 0) return;
    gorunen.forEach(([x1, y1, x2, y2, s]) => {
      // renkli ışığın özü beyaza doymasın: renk belli olsun
      const renkli = s.rn > 0;
      const rk = kat === 3 && !renkli ? ISIN_RENK[s.rn].map(v => Math.min(255, v + 60)) : ISIN_RENK[s.rn];
      c.strokeStyle = rgb(rk, renkli ? (kat >= 2 ? a * .62 : a * 1.5) : a); c.lineWidth = w;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    });
  });
  // akan ışık zerreleri ve uç parıltıları (süs "zerreYildiz": yalnız BEYAZ ışında 4 köşeli küçük yıldız; renkli ışınlar değişmez)
  const yildizZerre = susAcikMi("zerreYildiz"), zerreDon = yildizZerre && !(typeof Cekicilik !== "undefined" && Cekicilik.azHareket());
  const bicimler = [];
  gorunen.forEach(([x1, y1, x2, y2, s, u]) => {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return;
    const rk = ISIN_RENK[s.rn], yz = yildizZerre && s.rn === 0, r0 = Math.max(1.2, hs * .035);
    for (let d = ((zaman * hs * 3 + s.m1 * hs) % (hs * .9)); d < L; d += hs * .9) {
      const k = d / L, zx = x1 + (x2 - x1) * k, zy = y1 + (y2 - y1) * k;
      if (s.rn > 0) bicimler.push([zx, zy, s.rn, Math.atan2(y2 - y1, x2 - x1)]);   // renkli ışının zerresi biçimli (aşağıda)
      else if (yz) zerreYildizCiz(c, zx, zy, r0 * 2.6, zerreDon ? d * .05 + zaman * 2 : 0, rgb(rk, .9));
      else daire(c, zx, zy, r0, rgb(rk, .75));
    }
    if (u < 1) daire(c, x2, y2, hs * .16, rgb(rk, .5));
    else if (s.son === "kaya") { daire(c, x2, y2, hs * (.14 + Math.sin(zaman * 12) * .03), rgb(rk, .45)); }
    else if (s.son === "cik") { daire(c, x2, y2, hs * .12, rgb(rk, .3)); }
  });
  // renk körü dostu: renkli ışının zerreleri ● (sarı) ▲ (kırmızı, gidiş yönüne bakar) ■ (yeşil); ayarla birlikte büyür
  c.globalCompositeOperation = "source-over";
  const br = Math.max(2.2, hs * (ER.rk ? .11 : .085));
  bicimler.forEach(([zx, zy, n, a]) => bicimCiz(c, zx, zy, br, n, rgb(ISIN_RENK[n]), a));
  c.restore();
}

function zerreYildizCiz(c, x, y, R, don, renk) {
  const a0 = don, r = R * .32;
  c.fillStyle = renk; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, rr = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}

// ---------- Döngü ----------
let onceki = performance.now();
function dongu(simdi) {
  const dt = Math.min(.05, (simdi - onceki) / 1000); onceki = simdi;
  erisimOku(); if (!ER.az) zaman += dt;   // azaltılmış hareket: dalga, sallanma, zerre akışı, gradyan kayması durur (oyun akışı dt ile sürer)
  if (aci) for (let j = 0; j < aci.length; j++) aci[j] += (aciHedef[j] - aci[j]) * Math.min(1, dt * 16);
  if (vurgu) { vurgu.t -= dt; if (vurgu.t <= 0) vurgu = null; }
  if (zincirVurgu) { zincirVurgu.t -= dt; if (zincirVurgu.t <= 0) zincirVurgu = null; }
  if (sallanan.t > 0) sallanan.t -= dt;
  parcaciklar.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 80 * dt; q.vx *= .96; });
  parcaciklar = parcaciklar.filter(q => q.t < q.omur);
  isinIlerle(dt);
  kutlamaIlerle(dt);
  if (demo) demo.guncelle(dt);
  cizim();
  albumTuvalCiz();
  if (typeof cekimGirisCiz === "function") cekimGirisCiz();   // ana ekranın canlı ada sahnesi
  requestAnimationFrame(dongu);
}

// Giriş ekranının arkasında oynanacak bölüm görünsün
bolum = bolumUret(kayit.seviye);
bolumBaslat(kayit.seviye, bolum);
boyutla();
girisGuncelle();
requestAnimationFrame(dongu);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
