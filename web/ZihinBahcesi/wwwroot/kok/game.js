"use strict";
// Kök — tek parmakla kök çiz, suya ulaş, ağacın büyüsün.

// ---------- Sabitler ----------
const W = 400, H = 720;          // mantıksal dünya
const YUZEY = 170;               // toprak yüzeyi
const TOHUM = { x: W / 2, y: YUZEY + 6 };
const ADIM = 5;                  // kök nokta aralığı
const YAKALAMA = 26;             // köke dokunma yarıçapı
const KAYIT = "kok-kayit-v1";

// ---------- Tuval ----------
const tuval = document.getElementById("tuval");
const ctx = tuval.getContext("2d");
let olcek = 1, dpr = 1, ofsX = 0, ofsY = 0;

function boyutla() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const vw = window.innerWidth, vh = window.innerHeight;
  // § 4.8.2: alt çubuk (Geri al · Baştan · İpucu) oyun alanının altını örtmesin. Ekran yüksekliği dar gelirse dünya alt çubuğun
  // payı kadar küçülür ve yukarı yaslanır; uzun ekranda (telefon dikey) eskisi gibi ortalanır.
  const ALT_PAY = 70;
  olcek = Math.min(vw / W, (vh - ALT_PAY) / H);
  // dikeyde ekranı doldur: dünyayı yatay ortala, gökyüzü ve toprağı uzat
  tuval.style.width = vw + "px";
  tuval.style.height = vh + "px";
  tuval.width = Math.round(vw * dpr);
  tuval.height = Math.round(vh * dpr);
  ofsX = (vw - W * olcek) / 2;
  ofsY = Math.min((vh - H * olcek) / 2, vh - ALT_PAY - H * olcek);
}
window.addEventListener("resize", boyutla);
boyutla();

// ---------- Yardımcılar ----------
function rastgele(tohum) {
  let a = tohum >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
const yumusak = t => t * t * (3 - 2 * t);
function kesisir(p1, p2, p3, p4) {
  const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
  const v = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
  return u > 0 && u < 1 && v > 0 && v < 1;
}
function noktaDogruUzak(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  let t = l ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / l : 0;
  t = sinirla(t, 0, 1);
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// ---------- Ses ----------
let ses = null;
function sesBaslat() {
  if (ses) return;
  try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ses = null; }
}
function ton(frek, sure = 0.25, tur = "sine", hacim = 0.12, gecikme = 0) {
  if (!ses) return;
  try { if (typeof Cekicilik !== "undefined" && Cekicilik.anahtar() && !Cekicilik.ayar("ses")) return; } catch (e) {}   // çekirdeğin ses ayarı kapalıysa oyun sesleri de susar
  const t0 = ses.currentTime + gecikme;
  const o = ses.createOscillator(), g = ses.createGain();
  o.type = tur; o.frequency.setValueAtTime(frek, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(hacim, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  o.connect(g).connect(ses.destination);
  o.start(t0); o.stop(t0 + sure + 0.05);
}
const PENTA = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0, 880.0];
let tikSayac = 0;
function sesTik() { tikSayac++; if (tikSayac % 6 === 0) ton(PENTA[(tikSayac / 6) % 5 | 0] * 2, 0.06, "triangle", 0.025); }
function sesSu() { [0, 2, 4].forEach((i, k) => ton(PENTA[i + 3], 0.6, "sine", 0.1, k * 0.07)); titre(18); }
function sesMineral() { ton(1318, 0.3, "triangle", 0.06); ton(1760, 0.4, "sine", 0.05, 0.06); titre(8); }
function sesTas() { ton(110, 0.18, "square", 0.05); titre([30, 40, 30]); }
function sesKazan() { [0, 2, 4, 5, 7, 9].forEach((i, k) => ton(PENTA[i], 0.9, "sine", 0.08, k * 0.12)); }
function titre(d) { try { navigator.vibrate && navigator.vibrate(d); } catch (e) {} }

// ---------- Kayıt ----------
let kayit = { seviye: 1, orman: [], yagmur: 2 };
try { const k = JSON.parse(localStorage.getItem(KAYIT)); if (k && k.seviye) kayit = k; } catch (e) {}
let kayitSurum = 0;   // çekirdeğin toplam yıldız hesabı (cekim.js) kayıt değişince yeniden yapılsın diye
function kaydet() { kayitSurum++; try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} }
// Çekicilik (cekim.js): oyun kipi normal | tekrar | misafir (örnek oynanış: demo), takılı tohum rengi ve Kâşif şapkası
let oyunKipi = "normal", tohumTonu = null, kasifTakili = false;
// Yağmur hakkı: oyun boyu kalıcı. Süre biterken bölümde bir kez +8 sn verir.
const YAGMUR_UST = 9;
if (typeof kayit.yagmur !== "number") kayit.yagmur = 2;
// Yeni bölüm türlerinin öğretici balonu bir kez gösterilir: { sirali, dal, gizli } (eski kayıtta yoksa boş başlar)
if (!kayit.ogretici || typeof kayit.ogretici !== "object") kayit.ogretici = {};
let yagmurKullanildi = false, yagmurDamla = 0;
// misafir ve günlük kipte yağmur hakkı kullanılmaz: bu kipler ana kayda (kok-kayit-v1) hiç dokunmaz
const yagmurKipte = () => oyunKipi !== "misafir" && oyunKipi !== "gunluk";
function yagmurGoster(anim) {
  const e = document.getElementById("yagmur"); if (!e) return;
  e.textContent = "🌧️ " + kayit.yagmur;
  e.title = t("yagmurAd"); e.setAttribute("aria-label", t("yagmurAd") + ": " + kayit.yagmur);
  e.classList.toggle("bos", kayit.yagmur === 0 || yagmurKullanildi);
  e.classList.toggle("gizli", !yagmurKipte());
  if (anim) { e.classList.remove("oynat"); void e.offsetWidth; e.classList.add("oynat"); }
}

// ---------- Bölüm üretimi ----------
// Her bölüm bir çözüm rotasıyla gelir (bolum.cozum); rota oyunun kurallarıyla oynatılıp bütçeye ve dal hakkına sığdığı
// doğrulanmadan bölüm verilmez (bulmaca.js). Tek çizgi / iki dal bölümlerinde önce yol kurulur, sular yolun üstüne konur.
// tohum (isteğe bağlı, günün bulmacası): kalıp (zorluk ve mekanikler) numaradan, yerleşim tohumdan gelir.
// Tohum verilmezse bugünkü bölümler bayt bayt aynı kalır: (no * 7919 + 17) + deneme * 104729.
function bolumUret(no, tohum) {
  const tur = bolumTuru(no);
  // tanıtım bölümü (yeni mekanik) dişinin en kolayı olsun: geçerli ilk beş yerleşimden çözümü en kısa olan seçilir
  const aday = tur.zorluk === "yeni" ? 5 : 1;
  let en = null;
  for (let deneme = 0, bulunan = 0; deneme < 60 && bulunan < aday; deneme++) {
    const r = rastgele((tohum != null ? tohum : no * 7919 + 17) + deneme * 104729);
    const b = tur.dalHakki ? cizgiBolumuUret(no, tur, r) : serbestBolumUret(no, tur, r);
    if (b) { b.deneme = deneme; bulunan++; if (!en || b.cozumMaliyet < en.cozumMaliyet) en = b; }
  }
  return en || yedekBolum(no, tur);
}

// Klasik yerleşim (sıralı ve saklı su bölümleri de bunu kullanır). Sayılar ve paylar bölümün zorluğundan gelir (bulmaca.js bolumAyar).
function serbestBolumUret(no, tur, r) {
  const a = tur.ayar;
  const suSayi = a.su;
  const tasSayi = a.tas;
  const sular = [], taslar = [], mineraller = [];
  let tamam = true;

  for (let i = 0; i < suSayi && tamam; i++) {
    let ok = false;
    for (let k = 0; k < 80; k++) {
      const s = { x: 45 + r() * (W - 90), y: YUZEY + 150 + r() * (H - YUZEY - 210), r: 20 + r() * 8, dolu: 0, ulasildi: false, faz: r() * 6 };
      if (sular.every(o => uzak(o, s) > 110) && uzak(s, TOHUM) > 140) { sular.push(s); ok = true; break; }
    }
    tamam = ok;
  }
  if (!tamam) return null;

  for (let i = 0; i < tasSayi; i++) {
    for (let k = 0; k < 60; k++) {
      const t = { x: 20 + r() * (W - 40), y: YUZEY + 50 + r() * (H - YUZEY - 70), r: 16 + r() * 26, ac: r() * 6, sekil: [] };
      for (let j = 0; j < 9; j++) t.sekil.push(0.82 + r() * 0.3);
      if (uzak(t, TOHUM) < t.r + 55) continue;
      if (sular.some(s => uzak(s, t) < s.r + t.r + 16)) continue;
      if (taslar.some(o => uzak(o, t) < (o.r + t.r) * 0.75)) continue;
      taslar.push(t); break;
    }
  }

  const mSayi = 3;
  for (let i = 0; i < mSayi; i++) {
    for (let k = 0; k < 60; k++) {
      const m = { x: 30 + r() * (W - 60), y: YUZEY + 70 + r() * (H - YUZEY - 110), alindi: false, faz: r() * 6 };
      if (taslar.some(t => uzak(t, m) < t.r + 14)) continue;
      if (sular.some(s => uzak(s, m) < s.r + 24)) continue;
      if (mineraller.some(o => uzak(o, m) < 60)) continue;
      mineraller.push(m); break;
    }
  }

  // 🌱 gübre (zorlukla girer): süreye +4 sn
  const gubreler = [];
  const gSayi = a.gubre;
  for (let i = 0; i < gSayi; i++) {
    for (let k = 0; k < 60; k++) {
      const g = { x: 40 + r() * (W - 80), y: YUZEY + 90 + r() * (H - YUZEY - 160), alindi: false, faz: r() * 6 };
      if (taslar.some(t => uzak(t, g) < t.r + 16) || sular.some(s => uzak(s, g) < s.r + 26) ||
          mineraller.some(m => uzak(m, g) < 40) || gubreler.some(o => uzak(o, g) < 80)) continue;
      gubreler.push(g); break;
    }
  }
  // 🪱 solucan (zorlukla girer): bütçeye ek kök
  const solucanlar = [];
  const sSayi = a.solucan;
  for (let i = 0; i < sSayi; i++) {
    for (let k = 0; k < 60; k++) {
      const g = { x: 40 + r() * (W - 80), y: YUZEY + 70 + r() * (H - YUZEY - 150), alindi: false, faz: r() * 6 };
      if (taslar.some(t => uzak(t, g) < t.r + 16) || sular.some(s => uzak(s, g) < s.r + 26) ||
          mineraller.some(m => uzak(m, g) < 40) || gubreler.some(o => uzak(o, g) < 60) || solucanlar.some(o => uzak(o, g) < 80)) continue;
      solucanlar.push(g); break;
    }
  }
  // kil (zorlukla girer): içinden geçen kök bütçeyi üç kat harcar
  const killer = [];
  const kSayi = a.kil;
  for (let i = 0; i < kSayi; i++) {
    for (let k = 0; k < 60; k++) {
      const c = { x: 40 + r() * (W - 80), y: YUZEY + 80 + r() * (H - YUZEY - 140), rx: 38 + r() * 40, ry: 22 + r() * 18, ac: (r() - .5) * .8, faz: r() * 100 };
      if (uzak(c, TOHUM) < c.rx + 40 || sular.some(s => uzak(s, c) < s.r + c.rx * .8)) continue;
      killer.push(c); break;
    }
  }

  if (!cozulebilir(sular, taslar)) return null;   // hızlı ön eleme; asıl doğrulama bulmacaTamamla'daki çözüm rotası

  // bütçe: açgözlü bağlantı ağacı uzunluğu * katsayı
  const bagli = [TOHUM]; const kalan = sular.slice(); let toplam = 0;
  while (kalan.length) {
    let en = Infinity, ei = 0;
    kalan.forEach((s, i) => bagli.forEach(b => { const d = uzak(s, b); if (d < en) { en = d; ei = i; } }));
    toplam += en; bagli.push(kalan.splice(ei, 1)[0]);
  }
  // süre: gereken kök uzunluğuna göre; zorluk arttıkça pay azalır
  const sure = Math.round(sinirla(6 + toplam / 40 * a.surePay, 10, 55));
  const butce = Math.round(toplam * a.katsayi + 90 + kSayi * 70);
  solucanlar.forEach(g => g.deger = Math.round(butce * 0.22 / 5) * 5);
  return bulmacaTamamla({ no, tur, dalHakki: 0, sular, taslar, mineraller, gubreler, solucanlar, killer, butce, sure }, r);
}
// son çare: taşsız tek cepli bölüm (çözümü düz bir çizgi)
function yedekBolum(no, tur) {
  const dh = tur.dalHakki ? 1 : 0;
  return { no, tur: { sirali: false, dalHakki: dh, gizli: 0 }, dalHakki: dh, yedek: true,
    sular: [{ x: W / 2 + 60, y: H - 140, r: 26, dolu: 0, ulasildi: false, faz: 0 }], taslar: [], mineraller: [], gubreler: [], solucanlar: [], killer: [],
    butce: 800, sure: 30, cozum: [[{ x: TOHUM.x, y: TOHUM.y }, { x: W / 2 + 60, y: H - 140 }]] };
}

function kildeMi(p, b = bolum) {
  return (b.killer || []).some(c => {
    const dx = p.x - c.x, dy = p.y - c.y, ca = Math.cos(-c.ac), sa = Math.sin(-c.ac);
    const x = dx * ca - dy * sa, y = dx * sa + dy * ca;
    return (x * x) / (c.rx * c.rx) + (y * y) / (c.ry * c.ry) < 1;
  });
}

function cozulebilir(sular, taslar) {
  const H2 = 10, gw = Math.ceil(W / H2), gh = Math.ceil(H / H2);
  const engel = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const p = { x: x * H2 + 5, y: y * H2 + 5 };
    if (p.y < YUZEY) engel[y * gw + x] = 1;
    else if (taslar.some(t => uzak(t, p) < t.r + 7)) engel[y * gw + x] = 1;
  }
  const bas = Math.floor(TOHUM.x / H2) + Math.floor((TOHUM.y + 4) / H2) * gw;
  engel[bas] = 0;
  const gor = new Uint8Array(gw * gh); const kuyruk = [bas]; gor[bas] = 1;
  while (kuyruk.length) {
    const c = kuyruk.pop(), cx = c % gw, cy = (c / gw) | 0;
    [[1, 0], [-1, 0], [0, 1]].forEach(([dx, dy]) => {   // yukarı yok: kök yalnızca aşağı ve yana büyür
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) return;
      const n = ny * gw + nx;
      if (!gor[n] && !engel[n]) { gor[n] = 1; kuyruk.push(n); }
    });
  }
  return sular.every(s => gor[Math.floor(s.x / H2) + Math.floor(s.y / H2) * gw]);
}

// ---------- Oyun durumu ----------
let durum = "giris";     // giris | oyun | buyume | orman
let bolum = null;
let dallar = [];         // her dal: { noktalar: [nokta...] }  noktalar[0] ebeveyndeki nokta (paylaşılan nesne)
let kullanilan = 0;
let aktifDal = null, engellendi = false, parmak = null;
let parcaciklar = [], dalgalar = [], titresim = 0;
let zaman = 0;
// Erişilebilirlik (TASARIM-CEKICILIK § 3.5): çekirdeğin ayar sınıfları (<html> ck-*) + işletim sistemi tercihleri → canvas bayrakları.
// hareketZaman süs hareketlerinin saatidir: azaltılmış harekette durur (bulut, çim, nabız, nefes alan su …).
const ER = { az: false, azAyar: false, kontrast: false, renk: false, buyuk: false };
let hareketZaman = 0, erZaman = -1;
function erisimOku() {
  const h = document.documentElement.classList;
  let az = h.contains("ck-az-hareket"), ko = h.contains("ck-yuksek-karsitlik");
  try { az = az || matchMedia("(prefers-reduced-motion: reduce)").matches; ko = ko || matchMedia("(prefers-contrast: more)").matches || matchMedia("(forced-colors: active)").matches; } catch (e) {}
  ER.azAyar = h.contains("ck-az-hareket");   // yalnız oyun içi ayar: ağaç büyüme sahnesini kısaltır (sistem tercihi kısaltmaz)
  ER.az = az; ER.kontrast = ko; ER.renk = h.contains("ck-renk-koru"); ER.buyuk = h.contains("ck-buyuk-yazi");
  if (h.contains("kok-az") !== az) h.toggle("kok-az", az);
  if (h.contains("kok-kontrast") !== ko) h.toggle("kok-kontrast", ko);
}
const bilgiOlc = ad => { if (!demo && window.KokBilgi) KokBilgi.olc(ad); };   // bilgi kartı tetikleri ve "önce düşün" (bilgi.js; yalnız bellek)
let buyume = { t: 0, kamera: 0, agac: null };
let ipucuZaman = 0;
let demo = null;         // örnek oynanış çalışırken egitim/ornek-oynanis.js nesnesi
let kalanSure = 0, sureBasladi = false, sonSaniye = -1;   // ilk dokunuşta başlayan su sayacı

const kok0 = { x: TOHUM.x, y: TOHUM.y, d: 0 };   // kök başlangıç noktası

function bolumBaslat(no, hazir) {
  if (window.KokKarakter) { KokKarakter.kapat(); if (durum !== "oyun") KokKarakter.gecis("oyun"); }   // § 4.5: oyuna giriş 1,04 → 1
  bolum = hazir || bolumUret(no);
  dallar = []; kullanilan = 0; aktifDal = null; parcaciklar = []; dalgalar = [];
  buyume = { t: 0, kamera: 0, agac: null };
  kalanSure = bolum.sure || 0; sureBasladi = false; sonSaniye = -1;
  yagmurKullanildi = false; yagmurDamla = 0; kamSurukle = null; $("kazandi").classList.remove("kok-bak");
  $("seviye").classList.toggle("gunluk", !!bolum.gunluk);
  sureGoster(); yagmurGoster();
  durum = "oyun";
  arayuzGuncelle();
  goster("ust", true); goster("alt", true); goster("kazandi", false);
  ogreticiKapat(); goster("ipucu", false); ipucuZaman = 0;
  if (window.kokCekim) kokCekim.bolumBasladi(no);
  seritGuncelle();
  if (!$("zor-cip").classList.contains("gizli")) cipOynat("zor-cip");
  const yeniTur = demo ? [] : ogreticiSec();   // ilk kez görülen bölüm türü: bir kez öğretici balon
  if (yeniTur.length) ogreticiGoster(yeniTur);
  else if (!demo && (bolum.solucanlar || []).length && ilkKez(no, "solucan")) ipucuGoster(t("ipSolucan"), 4);
  else if (!demo && (bolum.gubreler || []).length && ilkKez(no, "gubre")) ipucuGoster(t("ipGubre"), 4);
  else if (!demo && (bolum.killer || []).length && ilkKez(no, "kil")) ipucuGoster(t("ipKil"), 4.5);
  else if (no === 1 && !kayit.ipucuGoruldu) { if (!(window.KokKarakter && KokKarakter.tanis())) ipucuGoster(t("ipBasla"), 4); }   // ilk açılış: Kıvrım tanışır (⏳ çipi süreyi zaten söylüyor, § 4.8.5)
  else if (!demo && bolum.dalHakki) ipucuGoster(t("dalHakkiVar", { n: bolum.dalHakki }), 3.5);
  else if (!demo && bolum.sure && !kayit.yagmurTanit && yagmurKipte()) { ipucuGoster(t("yagmurTanit", { n: kayit.yagmur }), 4.5); kayit.yagmurTanit = true; kaydet(); }
  else if (no === 2 && kayit.orman.length <= 1) ipucuGoster(t("ipDal"), 4);
}

// Solucan, gübre ve kil zorlukla (parametreyle) girer: ipucu, ilk göründükleri bölüm numarasında çıkar (numaradan hesaplanır)
function ilkKez(no, ad) {
  if (!(no >= 1 && no <= 120) || !(bolumTuru(no).ayar[ad] > 0)) return false;
  for (let n = 1; n < no; n++) if (bolumTuru(n).ayar[ad] > 0) return false;
  return true;
}

function tumNoktalar() {
  const l = [kok0];
  dallar.forEach(d => { for (let i = 1; i < d.noktalar.length; i++) l.push(d.noktalar[i]); });
  return l;
}
function tumParcalar() {
  const l = [];
  dallar.forEach(d => { for (let i = 1; i < d.noktalar.length; i++) l.push([d.noktalar[i - 1], d.noktalar[i]]); });
  return l;
}

// ---------- Girdi ----------
function dunyaKoord(e) {
  const r = tuval.getBoundingClientRect();
  return { x: (e.clientX - r.left - ofsX) / olcek, y: (e.clientY - r.top - ofsY) / olcek + buyume.kamera };
}

tuval.addEventListener("pointerdown", e => {
  sesBaslat();
  if (demo) return;
  const p = dunyaKoord(e);
  if (durum === "orman") { ormanSurukle = { x: e.clientX, k: ormanKaydir, hiz: 0 }; return; }
  // ağaç büyüdükten sonra: parmakla yukarı/aşağı kaydır, kökü gör
  if (durum === "buyume" && buyume.bitti) { kamSurukle = { y: e.clientY, k: buyume.kamera }; buyume.elle = true; try { tuval.setPointerCapture(e.pointerId); } catch (x) {} return; }
  // öğretici balon açıkken ilk dokunuş yalnız balonu kapatır: süre başlamaz, oyuncu haritayı incelemeyi sürdürür
  if (ogreticiAcik) { ogreticiKapat(); return; }
  if (kokBasla(p)) { try { tuval.setPointerCapture(e.pointerId); } catch (x) {} }
});

// En yakın kök noktası (son dalın ucuna öncelik) — oyun ve doğrulayıcı (bulmaca.js) aynı kuralı kullanır
function enYakinKok(noktalar, son, p) {
  if (son && uzak(son, p) < YAKALAMA * 1.3) return son;
  let en = null, ed = YAKALAMA;
  for (const n of noktalar) { const d = uzak(n, p); if (d < ed) { ed = d; en = n; } }
  return en;
}

// kök çizimine başla; başarılıysa true (örnek oynanış da bunu kullanır)
function kokBasla(p) {
  if (durum !== "oyun") return false;
  if (kullanilan >= bolum.butce - 1) { ipucuGoster(t("butceBitti"), 2.5); sesTas(); bilgiOlc("butce"); if (window.KokKarakter) KokKarakter.filizOlay("hata"); return false; }
  // kalem kaldırmadan çiz: her yeni sürükleme bir dal harcar
  if (bolum.dalHakki && dallar.length >= bolum.dalHakki) { ipucuGoster(t("dalBitti"), 2.5); sesTas(); cipOynat("dal-cip"); if (window.KokKarakter) KokKarakter.filizOlay("hata"); return false; }
  const son = dallar.length ? dallar[dallar.length - 1].noktalar.at(-1) : null;
  const en = enYakinKok(tumNoktalar(), son, p);
  if (!en) { ipucuGoster(t("noktadanBasla"), 1.6); if (window.KokKarakter) KokKarakter.yonGoster(p); return false; }   // § 4.7: boşa dokununca en yakın köke ok
  if (window.KokKarakter) KokKarakter.dokun(en);   // § 4.7: 18 birimlik halka + 8 ms titreşim
  aktifDal = { noktalar: [en] };
  dallar.push(aktifDal);
  if (!sureBasladi && bolum.sure) sureBasladi = true;
  engellendi = false; parmak = p; bilgiOlc("dokun");
  if (!demo && !kayit.ipucuGoruldu) { kayit.ipucuGoruldu = true; kaydet(); }
  arayuzGuncelle();
  return true;
}

tuval.addEventListener("pointermove", e => {
  if (demo) return;
  if (durum === "orman" && ormanSurukle) {
    const yeni = ormanSurukle.k - (e.clientX - ormanSurukle.x) / olcek;
    ormanSurukle.hiz = yeni - ormanKaydir; ormanKaydir = yeni; return;
  }
  if (kamSurukle) { buyume.kamera = sinirla(kamSurukle.k - (e.clientY - kamSurukle.y) / olcek, KAMERA_AGAC, 0); kokBakGuncelle(); return; }
  kokSurukle(dunyaKoord(e));
});

function kokSurukle(p) {
  if (durum !== "oyun" || !aktifDal) return;
  parmak = p;
  if (engellendi) return;
  uzat(parmak);
}

function birakOlay() { if (!demo) birak(); }
let kamSurukle = null;
const KAMERA_AGAC = -(H - YUZEY) * 0.46;   // kazanma alt sayfası ekranın altını kapladığı için ağaç biraz daha yukarıda durur
// kök görünürken kazanma paneli silikleşir, ağaca dönünce geri gelir
function kokBakGuncelle() { $("kazandi").classList.toggle("kok-bak", buyume.kamera > KAMERA_AGAC * 0.45); }
function birak() {
  if (kamSurukle) { kamSurukle = null; return; }
  if (durum === "orman") { if (ormanSurukle) ormanHiz = ormanSurukle.hiz; ormanSurukle = null; return; }
  if (!aktifDal) return;
  if (aktifDal.noktalar.length < 2) dallar.pop();   // dokunup kaldırmak dal harcamaz
  aktifDal = null; parmak = null;
  arayuzGuncelle();
  kazandiMi();
}
// Ormanım: ağaca dokunmak (sürüklemeden) → Kök büyüteci (set B ödülü)
function ormanDokunDenetle(e) {
  if (durum !== "orman" || !ormanSurukle || !e || Math.abs(e.clientX - ormanSurukle.x) > 8) return;
  const vw = tuval.width / dpr, vh = tuval.height / dpr, L = ormanYerlesim(vw, vh);
  const i = Math.round((e.clientX / L.o + ormanKaydir - L.bas) / L.adim);
  if (i < 0 || i >= ormanYapilar.length) return;
  const zy = ormanAgacY(L, i), boy = (ormanYapilar[i].boy || 230) + 12;
  if (Math.abs(ormanAgacX(L, i) - e.clientX) > L.adim * 0.5 * L.o || e.clientY < zy - boy * L.o || e.clientY > zy + 50 * L.o) return;
  // § 4.1.5: dokunulan ağaç hışırdar, sallanır, üstünde adı / numarası çıkar; set B tamamsa kök büyüteci de açılır
  ormanBalon = { i, an: zaman };
  if (window.KokKarakter) KokKarakter.hisirti();
  if (window.kokCekim) kokCekim.agacaDokun(i);
}
tuval.addEventListener("pointerup", e => { if (!demo) ormanDokunDenetle(e); birakOlay(); });
tuval.addEventListener("pointercancel", birakOlay);

// Bir kök adımı kurallara uyuyor mu? Oyun (uzat) ve doğrulayıcı (bulmaca.js rotaOyna) aynı kuralı kullanır.
// kilitliMi: sıralı bölümde sırası gelmemiş cebi söyleyen işlev (yoksa null)
function adimEngeli(b, uc, yeni, parcalar, dalBas, harcanan, kilitliMi) {
  const maliyet = kildeMi(yeni, b) ? ADIM * 3 : ADIM;
  if (harcanan + maliyet > b.butce) return { engel: "butce", maliyet };
  if (yeni.y < YUZEY + 2 || yeni.x < 4 || yeni.x > W - 4 || yeni.y > H - 4) return { engel: "sinir", maliyet };
  const tas = b.taslar.find(t => uzak(t, yeni) < t.r * 0.95);
  if (tas) return { engel: "tas", tas, maliyet };
  // sırası gelmemiş su cebi taş gibi kapalıdır: kök içine giremez, sırası gelince açılır
  const su = kilitliMi ? b.sular.find(s => kilitliMi(s) && uzak(s, yeni) < s.r + 2) : null;
  if (su) return { engel: "kilit", su, maliyet };
  // kendini kesme kontrolü (uca bağlı parçalar hariç)
  for (const [a, c] of parcalar) {
    if (a === uc || c === uc) continue;
    if (kesisir(uc, yeni, a, c)) return { engel: "kes", maliyet };
  }
  // ebeveyn noktadan çok sıkı geri dönmeyi de engelle: yeni nokta kendi kökünün çok yakınına girmesin
  if (uzak(yeni, dalBas) > 16) {
    for (const [a, c] of parcalar) {
      if (a === uc || c === uc) continue;
      if (noktaDogruUzak(yeni, a, c) < 2.5) return { engel: "kes", maliyet };
    }
  }
  return { engel: null, maliyet };
}

let yukariUyarildi = false;
function uzat(hedef) {
  let uc = aktifDal.noktalar.at(-1);
  // kök yukarı büyüyemez: parmak yukarı kaçarsa yalnızca yatay ilerle (uc.y hiç azalmadığı için bir kez kırpmak yeter)
  if (hedef.y < uc.y) {
    if (hedef.y < uc.y - 30) { bilgiOlc("yukari"); if (!yukariUyarildi) { yukariUyarildi = true; ipucuGoster(t("yukariYok"), 2); } }
    hedef = { x: hedef.x, y: uc.y };
  }
  let mesafe = uzak(uc, hedef);
  const parcalar = tumParcalar();
  const kilit = bolum.tur && bolum.tur.sirali ? kilitliMi : null;
  while (mesafe >= ADIM) {
    const yon = { x: (hedef.x - uc.x) / mesafe, y: (hedef.y - uc.y) / mesafe };
    const yeni = { x: uc.x + yon.x * ADIM, y: uc.y + yon.y * ADIM, d: uc.d + ADIM };

    const e = adimEngeli(bolum, uc, yeni, parcalar, aktifDal.noktalar[0], kullanilan, kilit);
    if (e.engel === "butce") { engelle(t("butceBittiKisa")); bilgiOlc("butce"); return; }
    if (e.engel === "sinir") { engelle(null); return; }
    if (e.engel === "tas") { engelle(t("tas"), e.tas); bilgiOlc("tas"); return; }
    if (e.engel === "kilit") { engelle(t("sirayla", { n: siradakiSira() })); ipucuZaman = 2.2; e.su.uyari = 0.9; return; }
    if (e.engel === "kes") { engelle(t("kendiniKesemez")); return; }
    const maliyet = e.maliyet;

    aktifDal.noktalar.push(yeni);
    parcalar.push([uc, yeni]);
    kullanilan += maliyet;
    uc = yeni;
    mesafe = uzak(uc, hedef);
    if (maliyet > ADIM) { if (Math.random() < .5) parcacikEkle(yeni.x, yeni.y, "kil"); } else sesTik();
    // gübre
    (bolum.gubreler || []).forEach(g => {
      if (!g.alindi && uzak(g, yeni) < 15) {
        g.alindi = true; kalanSure += 4; sonSaniye = -1; sureGoster();
        if (window.kokCekim) kokCekim.dostBuldu("mantar");   // albüm: ilk gübre → Mantar
        if (!(window.KokKarakter && KokKarakter.uc(t("gubreSn"), g.x, g.y, "sure", "yesil"))) ipucuGoster(t("gubreSn"), 1.2);   // § 4.1.4: "+4 sn" süre çipine uçar
        ton(523, .2, "sine", .07); ton(784, .3, "sine", .06, .08); titre(12);
        for (let i = 0; i < 14; i++) parcacikEkle(g.x, g.y, "gubre");
      }
    });
    // solucan
    (bolum.solucanlar || []).forEach(g => {
      if (!g.alindi && uzak(g, yeni) < 16) {
        g.alindi = true; g.dalT = zaman; bolum.butce += g.deger; arayuzGuncelle();   // dalT: kalp + 500 ms toprağa dalış (solucanCiz)
        if (window.kokCekim) kokCekim.dostBuldu("solucan");   // albüm: ilk solucan → Solucan
        if (window.KokKarakter) KokKarakter.uc(t("c4_kokArti", { n: g.deger }), g.x, g.y - 6, "butce", "kok");   // § 4.1.3: "+n kök" bütçe çubuğuna uçar
        ipucuGoster(t("solucanKok", { n: g.deger }), 1.4); ton(440, .2, "triangle", .07); ton(660, .3, "sine", .06, .08); titre(12);
        for (let i = 0; i < 14; i++) parcacikEkle(g.x, g.y, "solucan");
      }
    });
    if (Math.random() < 0.25) parcacikEkle(yeni.x, yeni.y, "toprak");
    if (bolum.nem) nemAc(yeni);   // saklı su: kök geçtiği bölgeyi açar

    // su (sıralı bölümde yalnız sıradaki cep dolar)
    bolum.sular.forEach(s => {
      if (!s.ulasildi && !(kilit && kilit(s)) && uzak(s, yeni) < s.r + 2) {
        s.ulasildi = true; s.goruldu = true; sesSu();
        if (window.KokKarakter) KokKarakter.filizOlay("su");   // Filiz: ^^ + iki kalp; cep: ^^ + bir sıçrama (karakter.js)
        if (s.gizli && bolum.nem) { const h = nemHucre(bolum.nem, s); if (h >= 0) bolum.nem.acik[h] = 1; }
        if (!ER.az) for (let i = 0; i < 3; i++) dalgalar.push({ x: s.x, y: s.y, r: s.r, t: -i * 0.15 });   // azaltılmış harekette büyüyen halkalar yok (dolu su halkası kalır)
        for (let i = 0; i < 24; i++) parcacikEkle(s.x, s.y, "su");
        if (kilit && siradakiSira() < Infinity) { ton(988, .18, "triangle", .05, .25); cipOynat("sira-cip"); }   // sıradaki cebin kilidi açıldı
      }
    });
    // mineral
    bolum.mineraller.forEach(m => {
      if (!m.alindi && uzak(m, yeni) < 14) {
        m.alindi = true; sesMineral();
        for (let i = 0; i < 16; i++) parcacikEkle(m.x, m.y, "mineral");
        if (window.KokKarakter) KokKarakter.uc("◆", m.x, m.y, "mineral", "mineral");   // § 4.1.4: ◆ sayaca kavisle uçar, sayaç büyüyüp döner
      }
    });
  }
  arayuzGuncelle();
}

function engelle(mesaj, tas) {
  engellendi = true;
  if (mesaj) { ipucuGoster(mesaj, 1.2); sesTas(); titresim = 0.25; }
  if (tas) for (let i = 0; i < 8; i++) parcacikEkle(aktifDal.noktalar.at(-1).x, aktifDal.noktalar.at(-1).y, "kivilcim");
  if (window.KokKarakter && mesaj) KokKarakter.filizOlay(tas ? "tas" : "hata");   // Filiz: taşta >< gözler + 250 ms sarsıntı; kesişme, kilitli cep, bütçe: "eyvah" yüzü
}

function geriAl() {
  if (durum !== "oyun" || !dallar.length) return;
  const d = dallar.pop();
  // bu dala bağlı alt dalları da kaldır
  const silinen = new Set(d.noktalar.slice(1));
  let degisti = true;
  while (degisti) {
    degisti = false;
    for (let i = dallar.length - 1; i >= 0; i--) {
      if (silinen.has(dallar[i].noktalar[0])) { dallar[i].noktalar.slice(1).forEach(n => silinen.add(n)); dallar.splice(i, 1); degisti = true; }
    }
  }
  yenidenHesapla();
  ton(330, 0.12, "triangle", 0.05);
}
function yenidenHesapla() {
  kullanilan = 0;
  const pts = tumParcalar();
  pts.forEach(([a, b]) => kullanilan += uzak(a, b) * (kildeMi(b) ? 3 : 1));
  // sular: kalan dallar çizildikleri sırayla yeniden oynatılır (sıralı bölümde kilitler de doğru geri gelir)
  const kilit = bolum.tur && bolum.tur.sirali ? kilitliMi : null;
  bolum.sular.forEach(s => s.ulasildi = false);
  dallar.forEach(d => { for (let i = 1; i < d.noktalar.length; i++) {
    const n = d.noktalar[i];
    bolum.sular.forEach(s => { if (!s.ulasildi && !(kilit && kilit(s)) && uzak(n, s) < s.r + 2) s.ulasildi = true; });
  } });
  bolum.mineraller.forEach(m => m.alindi = tumNoktalar().some(n => uzak(n, m) < 14));
  arayuzGuncelle();
}

// ---------- Sıralı sular, dal hakkı, saklı su ----------
function siradakiSira() { let m = Infinity; for (const s of bolum.sular) if (s.sira && !s.ulasildi && s.sira < m) m = s.sira; return m; }
function kilitliMi(s) { return !!(bolum.tur && bolum.tur.sirali && s.sira && !s.ulasildi && s.sira !== siradakiSira()); }

// Saklı su: kökün girdiği bölge açılır; içindeki saklı cep görünür olur (açılan yer Geri al ile kapanmaz, görülen görülmüştür)
function nemAc(p) {
  const g = bolum.nem, h = nemHucre(g, p);
  if (h < 0 || g.acik[h]) return;
  g.acik[h] = 1;
  bolum.sular.forEach(s => {
    if (s.gizli && !s.goruldu && nemHucre(g, s) === h) {
      s.goruldu = true; ipucuGoster(t("gizliBuldun"), 2); ton(784, .3, "sine", .06); ton(1175, .4, "sine", .05, .1); titre(15);
      if (window.KokKarakter) KokKarakter.filizOlay("sakli");   // Filiz: kocaman gözler, "o" ağız, 1 → 1,12 → 1
      for (let i = 0; i < 18; i++) parcacikEkle(s.x, s.y, "su");
    }
  });
  seritGuncelle();
}

// Üst çubuğun altındaki şerit: düşünme süresi, dal hakkı, sıradaki su, saklı su
let seritDegisti = true;
function cipYaz(id, gorunur, metin, bos) {
  const e = $(id);
  if (e.classList.contains("gizli") === gorunur) seritDegisti = true;
  e.classList.toggle("gizli", !gorunur);
  if (!gorunur) return false;
  if (e.textContent !== metin) { e.textContent = metin; seritDegisti = true; }
  e.classList.toggle("bos", !!bos);
  return true;
}
function seritGuncelle() {
  const oyunda = !!bolum && durum === "oyun" && !$("ust").classList.contains("gizli");
  const tur = (bolum && bolum.tur) || {};
  let acik = false;
  // ⚡ zor / ⚡⚡ çok zor rozeti: bölümün başında, ilk dokunuşa (süre başlayana) kadar
  const kipYazi = oyunda && !demo && oyunKipi !== "normal" && oyunKipi !== "gunluk" ? t(oyunKipi === "tekrar" ? "ck_kipTekrar" : "ck_kipMisafir") : "";
  acik = cipYaz("kip-cip", !!kipYazi, kipYazi) || acik;
  const zr = oyunda && !demo && !sureBasladi && (tur.zorluk === "zor" || tur.zorluk === "cokZor") ? tur.zorluk : null;
  if (cipYaz("zor-cip", !!zr, zr ? t("zr." + zr) : "")) { acik = true; $("zor-cip").classList.toggle("cok", zr === "cokZor"); }
  $("serit").classList.toggle("zorlu", !!zr);   // rozet başa, uzun "⏳" çipi sona: dar ekranda şerit iki satırda kalır
  acik = cipYaz("dusun", oyunda && !demo && !!bolum.sure && !sureBasladi, t("dusunSure")) || acik;
  const sira = oyunda && tur.sirali ? siradakiSira() : Infinity;
  acik = cipYaz("sira-cip", sira < Infinity, t("siradaki", { n: sira })) || acik;
  const dh = oyunda ? bolum.dalHakki || 0 : 0, kalan = Math.max(0, dh - dallar.length);
  if (cipYaz("dal-cip", dh > 0, "🌱×" + kalan, kalan === 0)) { acik = true; $("dal-cip").title = t("dalHakAd") + ": " + kalan; $("dal-cip").setAttribute("aria-label", t("dalHakAd") + ": " + kalan); }
  const sakli = oyunda && bolum.nem ? bolum.sular.filter(s => s.gizli && !s.goruldu).length : 0;
  acik = cipYaz("gizli-cip", sakli > 0, t("gizliSay", { n: sakli })) || acik;
  goster("serit", acik);
  $("sahne").classList.toggle("serit-acik", acik);
  // Dar ekranda şerit iki satıra sarılabilir: balonlar şeridin gerçek alt kenarının altına insin
  if (seritDegisti) {
    seritDegisti = false;
    if (acik) $("sahne").style.setProperty("--serit-alt", Math.ceil($("serit").getBoundingClientRect().bottom) + 8 + "px");
    else $("sahne").style.removeProperty("--serit-alt");
  }
}
window.addEventListener("resize", () => { seritDegisti = true; if (bolum) seritGuncelle(); });
function cipOynat(id) { const e = $(id); if (!e) return; e.classList.remove("oynat"); void e.offsetWidth; e.classList.add("oynat"); }

// Öğretici balon: yeni bir bölüm türü ilk kez görüldüğünde bir kez çıkar; ilk dokunuşla kapanır (süre başlamaz)
let ogreticiAcik = null;
function ogreticiSec() {
  const tur = bolum.tur || {}, gor = kayit.ogretici || {}, l = [];
  if (tur.sirali && !gor.sirali) l.push("sirali");
  if (tur.dalHakki && !gor.dal) l.push("dal");
  if (tur.gizli && !gor.gizli) l.push("gizli");
  return l;
}
function ogreticiGoster(l) {
  ogreticiAcik = l;
  kayit.ogretici = kayit.ogretici || {};
  l.forEach(k => kayit.ogretici[k] = true); kaydet();
  ogreticiYaz(); goster("ogretici", true);
  ton(660, .2, "sine", .05); ton(880, .25, "sine", .04, .1);
  if (window.KokKarakter) KokKarakter.ogreticiAcildi();   // Kıvrım konuşur (§ 4.2 an 2)
}
function ogreticiYaz() {
  const e = $("ogretici");
  if (!ogreticiAcik) return;
  e.textContent = "";
  ogreticiAcik.forEach(k => {
    const b = document.createElement("b"); b.textContent = t("ogr_" + k + "Baslik");
    const s = document.createElement("span"); s.textContent = t("ogr_" + k, { n: bolum.dalHakki || 1 });
    e.append(b, s);
  });
  const k = document.createElement("small"); k.textContent = t("ogrTamam"); e.append(k);
  if (window.KokKarakter) KokKarakter.ogreticiSus(e);   // § 4.8.7: balon altta, köşesinde Kıvrım: "Önce düşün, sonra çiz!"
}
function ogreticiKapat() { if (!ogreticiAcik && $("ogretici").classList.contains("gizli")) return; ogreticiAcik = null; goster("ogretici", false); }

// ---------- Su sayacı ----------
function sureGoster() {
  const e = $("sure");
  if (!bolum || !bolum.sure) { e.classList.add("gizli"); return; }
  e.classList.remove("gizli");
  const s = Math.max(0, Math.ceil(kalanSure));
  e.textContent = t("sure", { n: s });
  e.classList.toggle("az", s <= 5 && sureBasladi);
  e.classList.toggle("bekliyor", !sureBasladi);
  seritGuncelle();   // ⏳ "ilk dokunuşta başlar" göstergesi süre başlayınca kalkar
}
function sureIlerle(dt) {
  if (durum !== "oyun" || !sureBasladi || !bolum.sure) return;
  if (!$("dil-liste").classList.contains("gizli")) return;   // dil seçilirken süre durur
  if (window.kokCekim && (kokCekim.menuAcikMi() || kokCekim.cekirdekKatmaniAcik())) return;   // ☰ menü ya da çekirdek sayfası açıkken süre durur
  kalanSure -= dt;
  const s = Math.ceil(kalanSure);
  if (s !== sonSaniye) {
    sonSaniye = s; sureGoster();
    if (s <= 5 && s > 0) { ton(s <= 2 ? 990 : 740, 0.08, "square", 0.03); titre(10); }
  }
  if (kalanSure <= 0) kurut();
}
// Süre doldu: kök susuz kaldı, ağaç kurur
function kurut() {
  // yağmur hakkı: bölümde bir kez, süre biterken +8 sn
  if (!demo && yagmurKipte() && !yagmurKullanildi && kayit.yagmur > 0) {
    yagmurKullanildi = true; kayit.yagmur--; kaydet();
    kalanSure = 8; sonSaniye = -1; sureGoster(); yagmurGoster(true);
    ipucuGoster(t("yagmurYagdi", { n: kayit.yagmur }), 2.5);
    yagmurDamla = 1.6; ton(660, .25, "sine", .06); ton(880, .35, "sine", .05, .12); titre([20, 30, 20]);
    if (window.KokKarakter) KokKarakter.filizOlay("yagmur");   // Filiz: yukarı bakar, yapraklarını açar
    return;
  }
  if (aktifDal) { if (aktifDal.noktalar.length < 2) dallar.pop(); aktifDal = null; }
  durum = "buyume";
  buyume = { t: 0, kamera: 0, agac: agacUret(true) };
  goster("alt", false);
  ogreticiKapat(); seritGuncelle();
  [392, 330, 262, 196].forEach((f, i) => ton(f, 0.5, "triangle", 0.06, i * 0.18));
  titre([60, 40, 120]);
  ipucuGoster(t("sureDoldu"), 2.5);
}

function kazandiMi() {
  if (durum !== "oyun") return;
  if (bolum.sular.every(s => s.ulasildi)) {
    durum = "buyume";
    buyume = { t: 0, kamera: 0, agac: agacUret(false) };
    goster("alt", false);
    ogreticiKapat(); seritGuncelle();
    sesKazan(); titre([20, 60, 20]);
  } else if (kullanilan >= bolum.butce - 1) {
    ipucuGoster(t("kokBitti"), 2.5);
  } else if (bolum.dalHakki && dallar.length >= bolum.dalHakki) {
    ipucuGoster(t("dalBitti"), 2.5);
  }
}

// ---------- Ağaç üretimi ----------
function kokOzellikleri() {
  const n = tumNoktalar();
  let minX = W, maxX = 0, maxY = 0, kivrim = 0, kivSay = 0;
  n.forEach(p => { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
  dallar.forEach(d => {
    for (let i = 2; i < d.noktalar.length; i++) {
      const a = d.noktalar[i - 2], b = d.noktalar[i - 1], c = d.noktalar[i];
      const a1 = Math.atan2(b.y - a.y, b.x - a.x), a2 = Math.atan2(c.y - b.y, c.x - b.x);
      let fark = Math.abs(a2 - a1); if (fark > Math.PI) fark = 2 * Math.PI - fark;
      kivrim += fark; kivSay++;
    }
  });
  let tohum = 0; n.forEach(p => tohum = (tohum * 31 + Math.round(p.x * 7 + p.y * 13)) >>> 0);
  return {
    derinlik: sinirla((maxY - YUZEY) / (H - YUZEY), 0, 1),
    yayilim: sinirla((maxX - minX) / W, 0, 1),
    dalSayi: dallar.length,
    kivrim: kivSay ? sinirla(kivrim / kivSay * 4, 0, 1) : 0,
    mineral: bolum.mineraller.filter(m => m.alindi).length,
    mineralTum: bolum.mineraller.length,
    tasarruf: sinirla(1 - kullanilan / bolum.butce, 0, 1),
    mevsim: bolum.mevsim != null ? bolum.mevsim : (((bolum.no - 1) % 4) + 4) % 4,   // günlük bulmacada takvim mevsimi (cekim.js)
    tohum: tohum ^ (bolum.no * 2654435761),
    no: bolum.no,
  };
}

const MEVSIM = [
  { get ad() { return t("mevsim0"); }, yaprak: [[110, 55, 52], [125, 50, 45], [95, 60, 58]], cicek: [340, 80, 82] },
  { get ad() { return t("mevsim1"); }, yaprak: [[118, 48, 36], [135, 45, 30], [100, 50, 40]], cicek: [48, 95, 62] },
  { get ad() { return t("mevsim2"); }, yaprak: [[28, 85, 52], [12, 75, 48], [42, 90, 55]], cicek: [8, 80, 45] },
  { get ad() { return t("mevsim3"); }, yaprak: [[160, 25, 70], [190, 30, 80], [140, 20, 62]], cicek: [200, 80, 90] },
];

// Kökün kaydı: her dal için seyreltilmiş noktalar [dx, dy, d] (tohuma göre konum, tohumdan yol uzunluğu)
function kokKaydi() {
  return dallar.map(d => {
    const l = [];
    d.noktalar.forEach((p, i) => { if (i === 0 || i === d.noktalar.length - 1 || i % 3 === 0) l.push([Math.round(p.x - TOHUM.x), Math.round(p.y - YUZEY), Math.round(p.d)]); });
    return l;
  }).filter(l => l.length > 1);
}

function agacYapisi(oz) {
  return oz.kok && oz.kok.length ? agacAyna(oz) : agacYapisiEski(oz);
}

// Ağaç = kökün yüzeye göre aynası. Gövde ve dallar çizdiğin kökün ta kendisi; uçlarına sürgün, yaprak ve çiçek eklenir.
function agacAyna(oz) {
  const r = rastgele(oz.tohum);
  const ms = MEVSIM[oz.mevsim];
  const nadir = !oz.kuru && oz.mineral >= oz.mineralTum && oz.mineralTum > 0;
  const dallarA = [], yapraklar = [], cicekler = [], dusen = [];
  let maxD = 1; oz.kok.forEach(s => s.forEach(p => maxD = Math.max(maxD, p[2])));
  const SX = 1.05, SY = 0.9, BUYUME = 2.6;          // yatayda biraz aç, dikeyde biraz bas; toplam büyüme ~2,6 sn
  const zaman = d => d / maxD * BUYUME;
  const kalin = d => 1.8 + 13 * Math.pow(1 - d / maxD, 1.35) * sinirla(maxD / 320, .6, 1.25);
  const yer = p => ({ x: p[0] * SX, y: -p[1] * SY });

  function yaprakKumesi(x, y, bas, buyukluk = 1) {
    if (oz.kuru) { if (r() < .5) dusen.push({ x, y, faz: r() * 6, h: 25 + r() * 15 }); return; }
    const renk = ms.yaprak[(r() * ms.yaprak.length) | 0], n = 3 + ((r() * 4) | 0);
    for (let i = 0; i < n; i++) yapraklar.push({ x: x + (r() - .5) * 20 * buyukluk, y: y + (r() - .5) * 16 * buyukluk, r: (6 + r() * 8) * buyukluk,
      h: renk[0] + (r() - .5) * 12, s: renk[1], l: renk[2] + (r() - .5) * 10, bas: bas + r() * .25 });
    if ((oz.mineral > 0 && r() < .16 * oz.mineral) || (nadir && r() < .45))
      cicekler.push({ x: x + (r() - .5) * 14, y: y + (r() - .5) * 12, r: 3 + r() * 2.5, h: nadir ? 285 + r() * 30 : ms.cicek[0], s: ms.cicek[1], l: ms.cicek[2], bas: bas + .3 + r() * .3 });
  }
  // küçük sürgün: iki kola ayrılan kısa dal parçaları
  function surgun(x, y, aci, boy, w, derin, bas) {
    const x2 = x + Math.cos(aci) * boy, y2 = y + Math.sin(aci) * boy, sure = .12 + boy / 600;
    dallarA.push({ x, y, kx: (x + x2) / 2, ky: (y + y2) / 2, x2, y2, w, bas, sure });
    if (derin <= 0 || boy < 8) { yaprakKumesi(x2, y2, bas + sure, .9 + boy / 60); return; }
    const ac = .45 + r() * .35;
    surgun(x2, y2, aci - ac, boy * (.65 + r() * .15), w * .65, derin - 1, bas + sure);
    surgun(x2, y2, aci + ac, boy * (.65 + r() * .15), w * .65, derin - 1, bas + sure);
  }

  oz.kok.forEach(s => {
    for (let i = 1; i < s.length; i++) {
      const a = yer(s[i - 1]), b = yer(s[i]);
      dallarA.push({ x: a.x, y: a.y, kx: (a.x + b.x) / 2, ky: (a.y + b.y) / 2, x2: b.x, y2: b.y, w: kalin(s[i - 1][2]), bas: zaman(s[i - 1][2]), sure: Math.max(.01, zaman(s[i][2]) - zaman(s[i - 1][2])) });
      // gövdeden biraz uzakta, aralıklarla yana sürgün
      if (s[i][2] > maxD * .28 && i % 3 === 0 && r() < .7) {
        const yon = Math.atan2(b.y - a.y, b.x - a.x) + (r() < .5 ? -1 : 1) * (.7 + r() * .5);
        surgun(b.x, b.y, yon, 14 + r() * 14, Math.max(1.2, kalin(s[i][2]) * .5), oz.kuru ? 0 : 1, zaman(s[i][2]));
      }
    }
    // dal ucunda taç: kök ucunun yönünde dallanan sürgünler
    const u = s.length - 1, a = yer(s[Math.max(0, u - 2)]), b = yer(s[u]);
    const yon = Math.atan2(b.y - a.y, b.x - a.x);
    const derin = oz.kuru ? 1 : 2 + (r() < .4 ? 1 : 0);
    [-.5, .5].forEach(sap => surgun(b.x, b.y, yon + sap + (r() - .5) * .3, 22 + r() * 14, Math.max(1.4, kalin(s[u][2])), derin, zaman(s[u][2])));
  });

  let bitis = 0, minX = 0, maxX = 0, minY = 0;
  [...dallarA, ...yapraklar, ...cicekler].forEach(o => bitis = Math.max(bitis, o.bas + (o.sure || .3)));
  dallarA.forEach(d => { minX = Math.min(minX, d.x2); maxX = Math.max(maxX, d.x2); minY = Math.min(minY, d.y2); });
  yapraklar.forEach(l => { minX = Math.min(minX, l.x - l.r); maxX = Math.max(maxX, l.x + l.r); minY = Math.min(minY, l.y - l.r); });
  const genislik = 2 * Math.max(-minX, maxX, 40), yukseklik = Math.max(-minY, 40);
  return { dallar: dallarA, yapraklar, cicekler, dusen, bitis, nadir, kuru: !!oz.kuru, mevsim: ms.ad, genislik, yukseklik };
}

// Eski kayıtlar (kök şekli saklanmamış ağaçlar) için önceki üretici
function agacYapisiEski(oz) {
  const r = rastgele(oz.tohum);
  const dallarA = [], yapraklar = [], cicekler = [];
  const gövde = 70 + oz.derinlik * 75;
  const aci = 0.32 + oz.yayilim * 0.55;
  const seviye = sinirla(3 + Math.min(oz.dalSayi, 4) + (oz.derinlik > 0.6 ? 1 : 0), 4, 7);
  const kivrim = 0.05 + oz.kivrim * 0.35;
  const nadir = oz.mineral >= oz.mineralTum && oz.mineralTum > 0;
  const ms = MEVSIM[oz.mevsim];

  function dal(x, y, yon, uzunluk, kalinlik, sev, bas) {
    const bukul = (r() - 0.5) * kivrim * 2;
    const x2 = x + Math.cos(yon) * uzunluk, y2 = y + Math.sin(yon) * uzunluk;
    const kx = (x + x2) / 2 + Math.cos(yon + Math.PI / 2) * uzunluk * bukul;
    const ky = (y + y2) / 2 + Math.sin(yon + Math.PI / 2) * uzunluk * bukul;
    const sure = 0.10 + uzunluk / 900;
    dallarA.push({ x, y, kx, ky, x2, y2, w: kalinlik, bas, sure });
    const son = bas + sure;
    if (sev >= seviye || uzunluk < 9) {
      const renk = ms.yaprak[(r() * ms.yaprak.length) | 0];
      const kume = 3 + ((r() * 4) | 0);
      for (let i = 0; i < kume; i++) yapraklar.push({ x: x2 + (r() - 0.5) * 22, y: y2 + (r() - 0.5) * 18, r: 7 + r() * 9, h: renk[0] + (r() - 0.5) * 12, s: renk[1], l: renk[2] + (r() - 0.5) * 10, bas: son + r() * 0.25 });
      if ((oz.mineral > 0 && r() < 0.18 * oz.mineral) || nadir && r() < 0.5) {
        cicekler.push({ x: x2 + (r() - 0.5) * 16, y: y2 + (r() - 0.5) * 14, r: 3 + r() * 2.5, h: nadir ? 285 + r() * 30 : ms.cicek[0], s: ms.cicek[1], l: ms.cicek[2], bas: son + 0.3 + r() * 0.3 });
      }
      return;
    }
    const cocuk = r() < 0.25 + oz.yayilim * 0.4 ? 3 : 2;
    for (let i = 0; i < cocuk; i++) {
      const sapma = cocuk === 2 ? (i === 0 ? -aci : aci) : (i - 1) * aci * 1.1;
      dal(x2, y2, yon + sapma + (r() - 0.5) * 0.3, uzunluk * (0.68 + r() * 0.14), kalinlik * 0.68, sev + 1, son - 0.02);
    }
  }
  dal(0, 0, -Math.PI / 2 + (r() - 0.5) * 0.1, gövde, 10 + oz.derinlik * 6, 1, 0);
  let bitis = 0, minX = 0, maxX = 0, minY = 0;
  [...dallarA, ...yapraklar, ...cicekler].forEach(o => bitis = Math.max(bitis, o.bas + (o.sure || 0.3)));
  dallarA.forEach(d => { minX = Math.min(minX, d.x2); maxX = Math.max(maxX, d.x2); minY = Math.min(minY, d.y2); });
  yapraklar.forEach(l => { minX = Math.min(minX, l.x - l.r); maxX = Math.max(maxX, l.x + l.r); minY = Math.min(minY, l.y - l.r); });
  const genislik = 2 * Math.max(-minX, maxX), yukseklik = -minY;
  return { dallar: dallarA, yapraklar, cicekler, bitis, nadir, mevsim: ms.ad, genislik, yukseklik };
}

function agacUret(kuru) {
  const oz = kokOzellikleri();
  oz.kok = kokKaydi();
  oz.kuru = !!kuru;
  return { oz, yapi: agacYapisi(oz) };
}

// faz: Ormanım'da her ağaç kendi evresinde salınır (§ 4.1.5); genlik: dokunulan ağaç bir an daha çok sallanır
function agacCiz(c, x, y, yapi, t, olc = 1, faz = 0, genlik = 1.2) {
  c.save(); c.translate(x, y); c.scale(olc, olc);
  c.lineCap = "round";
  for (const d of yapi.dallar) {
    const p = sinirla((t - d.bas) / d.sure, 0, 1); if (p <= 0) continue;
    const e = yumusak(p);
    // kuadratik eğrinin p'ye kadar olan parçası (de Casteljau)
    const ax = d.x + (d.kx - d.x) * e, ay = d.y + (d.ky - d.y) * e;
    const bx = d.kx + (d.x2 - d.kx) * e, by = d.ky + (d.y2 - d.ky) * e;
    const ex = ax + (bx - ax) * e, ey = ay + (by - ay) * e;
    c.strokeStyle = yapi.kuru ? "#6e6256" : "#4a3220"; c.lineWidth = d.w;
    c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo(ax, ay, ex, ey); c.stroke();
    if (d.w > 3) { c.strokeStyle = "rgba(255,230,190,.12)"; c.lineWidth = d.w * 0.35; c.beginPath(); c.moveTo(d.x - d.w * .2, d.y); c.quadraticCurveTo(ax - d.w * .2, ay, ex - d.w * .2, ey); c.stroke(); }
  }
  const ton_ = !yapi.kuru && tohumTonu ? tohumTonu : null, yTon = ton_ && ton_.y ? ton_.y() : null;
  for (const l of yapi.yapraklar) {
    const p = sinirla((t - l.bas) / 0.35, 0, 1); if (p <= 0) continue;
    const sal = Math.sin(hareketZaman * 1.6 + l.x * 0.05 + faz) * genlik;
    c.fillStyle = yTon ? `hsla(${yTon[0] + (l.h % 12) - 6},${yTon[1]}%,${yTon[2] + (l.l - 45) * 0.4}%,.92)` : `hsla(${l.h},${l.s}%,${l.l}%,.92)`;
    c.beginPath(); c.arc(l.x + sal, l.y, l.r * yumusak(p), 0, Math.PI * 2); c.fill();
  }
  let fi = 0;
  for (const f of yapi.cicekler) {
    const p = sinirla((t - f.bas) / 0.3, 0, 1); fi++; if (p <= 0) continue;
    const rr = f.r * yumusak(p), cTon = ton_ && !yapi.nadir ? ton_.c(f, fi) : null;
    c.fillStyle = cTon ? `hsl(${cTon[0]},${cTon[1]}%,${cTon[2]}%)` : `hsl(${f.h},${f.s}%,${f.l}%)`;
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + hareketZaman * 0.2; c.beginPath(); c.arc(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr, rr * 0.8, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#fff2b0"; c.beginPath(); c.arc(f.x, f.y, rr * 0.6, 0, Math.PI * 2); c.fill();
    if (p < 1 && !ER.az && window.KokCizim) KokCizim.piril(c, f.x + rr * 1.3, f.y - rr * 1.3, f.r * 0.9 * Math.sin(p * Math.PI), 0.95);   // çiçek açarken küçük parıltı
  }
  // kuru ağaç: sararmış yapraklar sallanarak düşer
  if (yapi.kuru && yapi.dusen && t > yapi.bitis * .6) {
    for (const l of yapi.dusen) {
      const p = ((hareketZaman * .35 + l.faz) % 3) / 3;
      const x = l.x + Math.sin(hareketZaman * 2 + l.faz) * 10, y = l.y + p * (-l.y + 4);
      c.fillStyle = `hsla(${l.h},60%,40%,${1 - p})`;
      c.beginPath(); c.ellipse(x, y, 5, 3, Math.sin(hareketZaman * 3 + l.faz), 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
}

// ---------- Parçacıklar ----------
function parcacikEkle(x, y, tur) {
  if (ER.az && Math.random() > 0.3) return;   // azaltılmış hareket: parçacıklar ×0,3
  const a = Math.random() * Math.PI * 2, h = tur === "toprak" ? 20 : 40 + Math.random() * 80;
  parcaciklar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - (tur === "toprak" ? 10 : 30), t: 0, omur: tur === "toprak" ? 0.6 : 0.9, tur });
}

// ---------- Arayüz ----------
const $ = id => document.getElementById(id);
function goster(id, v) { $(id).classList.toggle("gizli", !v); }
function arayuzGuncelle() {
  if (!bolum) return;
  $("seviye").textContent = bolum.no === 0 ? t("ornek") : bolum.gunluk && window.kokCekim ? kokCekim.gunlukEtiket() : t("bolum", { n: bolum.no });
  if (bolum.gunluk) $("seviye").dataset.kisa = "📅";   // günün bulmacası: dar ekranda yalnız takvim simgesi
  else if (bolum.no > 0) $("seviye").dataset.kisa = bolum.no; else delete $("seviye").dataset.kisa;   // dar ekranda yalnız numara (erişilebilir ad tam kalır)
  const oran = sinirla(1 - kullanilan / bolum.butce, 0, 1);
  $("butce-dolu").style.width = (oran * 100) + "%";
  $("butce-dolu").classList.toggle("az", oran < 0.2);
  $("ust").classList.toggle("butce-az", oran < 0.2);   // renk körü / yüksek karşıtlık: ⚠ simgesi (style.css)
  const m = bolum.mineraller.filter(x => x.alindi).length;
  $("mineral").textContent = `◆ ${m}/${bolum.mineraller.length}`;
  seritGuncelle();
}
function ipucuGoster(metin, sure) { $("ipucu").textContent = metin; goster("ipucu", true); ipucuZaman = sure; }

$("b-basla").onclick = () => { sesBaslat(); goster("giris", false); bolumBaslat(kayit.seviye); };
$("b-geri").onclick = geriAl;
// yeniden denemede bölüm yeniden kurulur; günün bulmacası aynı günlük tohumla kurulur (cekim.js)
function bolumYeniden() { return window.kokCekim && bolum && bolum.gunluk ? kokCekim.gunlukYeniden() : null; }
$("b-bas").onclick = () => { if (durum === "oyun") { if (window.kokCekim) kokCekim.tekrarDeneme(); bolumBaslat(bolum.no, bolumYeniden()); ton(260, 0.15, "triangle", 0.05); if (window.KokKarakter) KokKarakter.bastan(bolum.no); } };   // 2× Baştan → Kıvrım ipucu önerir
$("ogretici").onclick = () => ogreticiKapat();
$("b-orman-kapat").onclick = () => {
  goster("orman-arayuz", false);
  if (ormanDonus === "giris") { if (window.kokCekim) { kokCekim.oyna(); return; } durum = "giris"; goster("giris", true); }   // Ana'dan gelindiyse birincil düğme oyunu sürdürür
  else { durum = "oyun"; $("sahne").classList.remove("sekmeli"); goster("ust", true); goster("alt", true); seritGuncelle(); }
};
let kuruduMu = false;
$("b-sonraki").onclick = () => {
  if (kuruduMu) { kuruduMu = false; if (window.kokCekim) kokCekim.tekrarDeneme(); bolumBaslat(bolum.no, bolumYeniden()); return; }   // aynı bölümü tekrar dene
  if (window.kokCekim && kokCekim.sonrakiTik()) return;   // bölge sonu sahnesi · tekrar → harita · misafir → Ana
  kayit.seviye = Math.max(kayit.seviye, bolum.no + 1); kaydet();   // § 0.2: ilerleme hiç geri gitmez
  bolumBaslat(kayit.seviye);
};

function buyumeBitti() {
  const a = buyume.agac;
  if (demo) { demo.agacBitti(); return; }   // örnek oynanış ormana ve ilerlemeye yazmaz
  if (a.oz.kuru) {
    kuruduMu = true;
    $("yildizlar").innerHTML = "";
    $("kazandi-baslik").textContent = t("kuruduBaslik");
    $("kazandi-alt").textContent = t("kuruduAlt", { n: bolum.sure });
    $("b-sonraki").textContent = t("tekrarDene"); goster("b-paylas", false); goster("agac-ad", false); goster("b-ad", false);
    $("kazandi-cipler").textContent = "";
    goster("kazandi", true); goster("ust", false);
    if (window.kokCekim) kokCekim.kurudu();
    if (window.KokKarakter) KokKarakter.kurudu();   // Kıvrım teselli eder: "Olsun, tekrar deneyelim!"
    kokBakIpucu();
    return;
  }
  $("b-sonraki").textContent = t("btnSonraki");
  // 3 yıldız: ★ su · ★ bütün mineraller · ★ sürenin en az %35'i artarak
  const tumMineral = a.oz.mineralTum > 0 && a.oz.mineral >= a.oz.mineralTum;
  const hizli = bolum.sure && kalanSure / bolum.sure >= 0.35;
  const yildiz = 1 + (tumMineral ? 1 : 0) + (hizli ? 1 : 0);
  // kip (cekim.js): normal → bugünkü gibi; tekrar → yalnız yıldız iyileşir (orman, seviye, yağmur değişmez); misafir → kayda hiç yazılmaz
  const kip = window.kokCekim ? oyunKipi : "normal";
  kayit.yildiz = kayit.yildiz || {};
  const onceki = kayit.yildiz[bolum.no] || 0;
  a.oz.yildiz = yildiz;
  let odul = 0;
  if (kip === "normal") {
    kayit.yildiz[bolum.no] = Math.max(onceki, yildiz);
    kayit.orman.push({ oz: a.oz, no: bolum.no });
    kayit.seviye = Math.max(kayit.seviye, bolum.no + 1);
    // yağmur hakkı ödülü: 2 yıldız +1, 3 yıldız +2 (oyun boyu kalıcı)
    odul = yildiz === 3 ? 2 : yildiz === 2 ? 1 : 0;
    if (odul) kayit.yagmur = Math.min(YAGMUR_UST, kayit.yagmur + odul);
    kaydet();
  } else if (kip === "tekrar" && yildiz > onceki) { kayit.yildiz[bolum.no] = yildiz; kaydet(); }
  const yz = $("yildizlar"); yz.innerHTML = "";
  [["su", true], ["◆", tumMineral], ["⏱", hizli]].forEach(([ad, ok], i) => {
    const s = document.createElement("span"); s.className = "yildiz" + (ok ? " dolu" : ""); s.style.animationDelay = (.15 + i * .25) + "s";
    s.innerHTML = `${ok ? "★" : "☆"}<small>${ad === "su" ? t("yildizSu") : ad === "◆" ? t("yildizMineral") : t("yildizHiz")}</small>`; yz.appendChild(s);
    if (ok) ton(PENTA[4 + i * 2], .4, "sine", .06, .15 + i * .25);
  });
  $("kazandi-baslik").textContent = a.yapi.nadir ? t("nadir") : yildiz === 3 ? t("kusursuz") : t("kazandiBaslik");
  const m = a.oz.mineral, mt = a.oz.mineralTum;
  $("kazandi-alt").textContent = t("kazandiAlt", { mevsim: a.yapi.mevsim, dal: dallar.length, m, mt, y: Math.round(a.oz.tasarruf * 100) });
  sonAgac = { agac: a, no: bolum.no }; goster("b-paylas", true);
  // ağaca ad (yalnız ormana giren ağaç): ✏️ ile açılır, yazdıkça ormandaki kayda işlenir
  const ag = $("agac-ad"); ag.value = ""; ag.placeholder = t("agacAdYer"); goster("agac-ad", false);
  const kayitAgac = kip === "normal" ? kayit.orman[kayit.orman.length - 1] : null;
  goster("b-ad", !!kayitAgac); $("b-ad").setAttribute("aria-label", t("agacAdYer")); $("b-ad").title = t("agacAdYer");
  $("b-ad").onclick = () => { if (window.kokCekim) kokCekim.sesCal("dokun"); goster("agac-ad", true); goster("b-ad", false); ag.focus(); };
  ag.oninput = () => { if (!kayitAgac) return; const v = ag.value.trim().slice(0, 20); if (v) kayitAgac.ad = v; else delete kayitAgac.ad; kaydet(); if (window.kokCekim) kokCekim.isimDenetle(); };
  const sonuc = window.kokCekim ? kokCekim.kazandi(a, yildiz, onceki) : null;
  // çipler: kazanılan yağmur · hazır sandık · tekrar oynamada iyileşen yıldız (metne eklenmez, ayrı rozet olarak)
  const cp = $("kazandi-cipler"); cp.textContent = "";
  const cip = (yazi, sinif) => { const e = document.createElement("span"); e.className = "kz-cip" + (sinif ? " " + sinif : ""); e.textContent = yazi; cp.appendChild(e); };
  if (odul) cip(t("yagmurKazan", { n: odul }), "yagmur");
  if (sonuc && sonuc.yildizArti > 0 && sonuc.kip === "tekrar") cip("⭐ +" + sonuc.yildizArti, "yildiz");
  if (sonuc && sonuc.sandik) cip("🎁 " + Cekicilik.metin("sandikHazir"), "sandik");
  if (sonuc && sonuc.cipler) sonuc.cipler.forEach(([yazi, sinif]) => cip(yazi, sinif));   // günlük: seri alevi
  if (window.kokCekim) $("b-sonraki").textContent = kokCekim.birincilEtiket();
  goster("kazandi", true); goster("ust", false);
  kokBakIpucu();
}
function kokBakIpucu() { setTimeout(() => { if (durum === "buyume" && buyume.bitti && !buyume.elle) ipucuGoster(t("kaydir"), 3); }, 900); }

// ---------- Ağacını paylaş ----------
// Kart yazı tipi: CJK, Arapça ve Devanagari için yedekli
const KART_FONT = "'Segoe UI', system-ui, 'Noto Sans', 'Noto Sans CJK SC', 'Microsoft YaHei', 'Yu Gothic', 'Malgun Gothic', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif";
// Uzun çeviri satırlarını genişliğe sığana dek küçülterek yazar
function sigdirYaz(c, metin, x, y, agirlik, boy, maxW) {
  let b = boy;
  do { c.font = agirlik + " " + b + "px " + KART_FONT; } while (c.measureText(metin).width > maxW && --b > 14);
  c.fillText(metin, x, y);
}
// Ağacı ve onu doğuran kökü tek bir resim kartına çizer (1080×1350, WhatsApp/Instagram dikey oranı).
function paylasimKarti(a, no) {
  const KW = 1080, KH = 1350, ZY = 820;
  const k = document.createElement("canvas"); k.width = KW; k.height = KH;
  const c = k.getContext("2d");
  const gok = c.createLinearGradient(0, 0, 0, ZY);
  gok.addColorStop(0, "#8fc8ec"); gok.addColorStop(1, "#e4f2f6");
  c.fillStyle = gok; c.fillRect(0, 0, KW, ZY);
  const top = c.createLinearGradient(0, ZY, 0, KH);
  top.addColorStop(0, "#6b4a2f"); top.addColorStop(1, "#2a1a10");
  c.fillStyle = top; c.fillRect(0, ZY, KW, KH - ZY);
  c.fillStyle = "#6fae4a"; c.fillRect(0, ZY - 10, KW, 22);
  // kök
  const kok = a.oz.kok || [];
  let maxDy = 1, maxDx = 1;
  kok.forEach(l => l.forEach(([dx, dy]) => { maxDy = Math.max(maxDy, dy); maxDx = Math.max(maxDx, Math.abs(dx)); }));
  const kolc = Math.min(1.25, (KH - ZY - 150) / maxDy, (KW / 2 - 60) / maxDx);
  c.lineCap = "round"; c.lineJoin = "round";
  const ks = window.kokCekim ? kokCekim.kokSus() : null, kd = ks && ks.renk ? kokDolgu(c, ks, ZY, KH) : "#f0d9a8";   // süs: altın / gökkuşağı kök kartta da görünür
  kok.forEach(l => {
    const nokta = ([dx, dy]) => [KW / 2 + dx * kolc, ZY + 6 + dy * kolc];
    if (ks && ks.renk) { c.strokeStyle = "rgba(52,30,12,.85)"; c.lineWidth = 10; c.beginPath(); l.forEach((p, i) => { const [x, y] = nokta(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    if (ks && ks.renk === "gokkusagi") { c.lineWidth = 7; for (let i = 1; i < l.length; i++) { const [x0, y0] = nokta(l[i - 1]), [x1, y1] = nokta(l[i]); c.strokeStyle = kokTon(l[i][2] || 0); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } return; }
    c.strokeStyle = kd; c.lineWidth = 7; c.beginPath();
    l.forEach((p, i) => { const [x, y] = nokta(p); i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.stroke();
  });
  if (window.kokCekim) kokCekim.kartSusle(c, KW, KH, ZY);   // mevsim: kışın kartın köşesinde kar tanesi
  // ağaç (tam büyümüş hâli)
  const y = a.yapi;
  const olc = Math.min(2.6, (ZY - 320) / Math.max(1, y.yukseklik), (KW - 120) / Math.max(1, y.genislik));
  agacCiz(c, KW / 2, ZY, y, 99, olc);
  // yazılar
  c.textAlign = "center"; c.fillStyle = "#24170d";
  c.font = "800 92px " + KART_FONT; c.fillText("Kök", KW / 2, 118);
  const agacAdi = (kayit.orman.find(o => o.oz === a.oz) || {}).ad;
  sigdirYaz(c, (agacAdi ? "“" + agacAdi + "” · " : "") + (y.nadir ? t("kartNadir") + " · " : "") + t("bolum", { n: no }) + " · " + y.mevsim, KW / 2, 176, "600", 40, KW - 80);
  const yz = a.oz.yildiz || 1;
  c.font = "64px " + KART_FONT;
  for (let i = 0; i < 3; i++) { c.fillStyle = i < yz ? "#f2b81e" : "rgba(0,0,0,.18)"; c.fillText("★", KW / 2 + (i - 1) * 74, 250); }
  c.fillStyle = "#f6ead8";
  sigdirYaz(c, t("kartAlt"), KW / 2, KH - 60, "600", 38, KW - 80);
  if (window.kokCekim && kokCekim.setTamam("G")) {   // albüm ödülü: Manzaralar seti → altın çerçeve ve "Kadim Orman" unvanı
    c.strokeStyle = "#e9c25a"; c.lineWidth = 22; c.strokeRect(11, 11, KW - 22, KH - 22);
    c.strokeStyle = "#fff1b8"; c.lineWidth = 4; c.strokeRect(30, 30, KW - 60, KH - 60);
    c.fillStyle = "#8a5a10"; sigdirYaz(c, "🏞️ " + t("ck_r_kadimOrman"), KW / 2, 310, "800", 40, KW - 120);
  }
  return k;
}

async function agaciPaylas() {
  const a = sonAgac; if (!a) return;
  const kart = paylasimKarti(a.agac, a.no);
  const metin = t("paylasMetin", { n: a.no, yildiz: "★".repeat(a.agac.oz.yildiz || 1) });
  const blob = await new Promise(r => kart.toBlob(r, "image/png"));
  const dosya = new File([blob], "kok-agacim-" + a.no + ".png", { type: "image/png" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: metin }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  // paylaşma menüsü yoksa: resmi indir (dış bağlantı açılmaz)
  const u = URL.createObjectURL(blob);
  const l = document.createElement("a"); l.href = u; l.download = dosya.name; document.body.appendChild(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  if (window.kokCekim) kokCekim.resimIndi(metin); else ipucuGoster(t("indirildi"), 3);   // § 2.3: metin panoya, bildirim "Resim indirildi · metin kopyalandı"
}
let sonAgac = null;
$("b-paylas").onclick = () => { agaciPaylas(); };

// ---------- Orman ----------
let ormanKaydir = 0, ormanSurukle = null, ormanHiz = 0, ormanDonus = "oyun", ormanYapilar = [], ormanBalon = null;
// Ormanım yerleşimi (§ 4.1.5, § 4.8.8): ağaç aralığı max(110, ekran genişliği / 6) birim; az ağaçta grup ortalanır, yoksa ilk ağaç
// kenardan 70 birim içeride; tek sıradaki ağaçlar arkada (%85, biraz soluk). En sona kaydırınca soldaki ağaç tam görünür (adıma oturur).
function ormanYerlesim(vw, vh) {
  const o = Math.min(vw / W, vh / H), gW = vw / o, n = ormanYapilar.length, adim = Math.max(110, gW / 6), genis = Math.max(0, n - 1) * adim;
  const bas = genis + 140 <= gW ? (gW - genis) / 2 : 70, ham = Math.max(0, bas + genis + 70 - gW);
  return { o, gW, adim, bas, zemin: vh * 0.72, maks: ham > 0 ? Math.ceil(ham / adim - 0.001) * adim : 0 };
}
function ormanAgacX(L, i) { return (L.bas + i * L.adim - ormanKaydir) * L.o; }
function ormanAgacY(L, i) { return L.zemin + (i % 2 ? -18 : 4) * L.o; }
function ormanAc(donus) {
  ormanDonus = donus; durum = "orman"; goster("ipucu", false); ipucuZaman = 0;
  ormanYapilar = kayit.orman.map(o => ({ yapi: agacYapisi(o.oz), oz: o.oz, no: o.no, yildiz: o.oz.yildiz, ad: o.ad }));
  ormanBaslikYaz(); ormanBalon = null;
  ormanKaydir = ormanYerlesim(tuval.width / dpr, tuval.height / dpr).maks;
  goster("ust", false); goster("alt", false); goster("orman-arayuz", true);
  ogreticiKapat(); goster("serit", false); $("sahne").classList.remove("serit-acik");
  if (window.kokCekim) kokCekim.ormanArayuz();
}

// ---------- Çizim ----------
function gokCiz(c, ust, alt, gece, tema = -1, yan = 0) {   // yan: geniş ekranda bulutlar bütün göğe yayılır
  const g = c.createLinearGradient(0, ust, 0, alt);
  let gk = tema >= 0 ? KokCizim.TEMA[tema].gok : ["#7fc4e8", "#d9eef5"];
  // süs (gün batımı) ve mevsim (kış: soluk mavi-gri) gök renklerini, bulut rengini ve hızını değiştirir (cekim.js)
  const gs = window.kokCekim ? kokCekim.gokSus(gk) : null;
  if (gs) gk = gs.gok;
  g.addColorStop(0, gece ? "#1d2a4a" : gk[0]);
  g.addColorStop(1, gece ? "#4d5f86" : gk[1]);
  c.fillStyle = g; c.fillRect(-1000, ust, W + 2000, alt - ust);
  if (gs && gs.once) gs.once(c, ust, alt);   // güneş halesi / gün batımı güneşi
  // bulutlar
  c.fillStyle = gs ? gs.bulut : "rgba(255,255,255,.75)";
  const bh = gs ? gs.hiz : 1;
  const bulutN = 5 + Math.ceil(yan / 90), bulutAlan = W + 200 + 2 * yan;
  for (let i = 0; i < bulutN; i++) {
    const x = ((i * 137 + hareketZaman * (6 + (i % 5) * 2) * bh) % bulutAlan) - 100 - yan;
    const y = ust + 40 + ((i * 53) % Math.max(60, (alt - ust) - 90));
    c.beginPath(); c.ellipse(x, y, 34, 12, 0, 0, Math.PI * 2); c.ellipse(x + 22, y - 6, 22, 12, 0, 0, Math.PI * 2); c.ellipse(x - 20, y - 3, 18, 9, 0, 0, Math.PI * 2); c.fill();
  }
}

// Bölge teması (album.js, TASARIM-CEKICILIK § 1.2.2): her 20 bölümde toprak, gök ve çim değişir; oyun nesnelerinin renkleri aynı kalır
const topDokular = {};
function temaSec() { return window.KokCizim ? KokCizim.temaNo(bolum && bolum.no > 0 ? bolum.no : kayit.seviye) : -1; }
function toprakDokusuAl(tema) { const a = tema + (ER.kontrast ? "k" : ""); return topDokular[a] || (topDokular[a] = toprakDokusu(tema, ER.kontrast)); }
// kontrast: yüksek karşıtlıkta çakıl benekleri %30'a iner (rastgele sıra aynı kalır)
function toprakDokusu(tema = -1, kontrast = false) {
  const oc = document.createElement("canvas"); oc.width = W; oc.height = H - YUZEY + 400;
  const c = oc.getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, oc.height);
  const T = tema >= 0 ? KokCizim.TEMA[tema] : null;
  g.addColorStop(0, T ? T.ust : "#6b4a2e"); g.addColorStop(0.35, T ? KokCizim.karistir(T.ust, T.alt, 0.45) : "#4e3420"); g.addColorStop(1, T ? T.alt : "#24170e");
  c.fillStyle = g; c.fillRect(0, 0, oc.width, oc.height);
  const r = rastgele(42);
  // katman çizgileri
  for (let i = 0; i < 9; i++) {
    const y = 40 + i * 70 + r() * 30;
    c.strokeStyle = `rgba(0,0,0,${0.06 + r() * 0.06})`; c.lineWidth = 6 + r() * 10;
    c.beginPath(); c.moveTo(0, y);
    for (let x = 0; x <= W; x += 40) c.lineTo(x, y + Math.sin(x * 0.02 + i) * 8);
    c.stroke();
  }
  // çakıllar
  const ka = kontrast ? 0.3 : 1;
  for (let i = 0; i < 900; i++) {
    c.fillStyle = r() < 0.5 ? `rgba(255,220,170,${(0.04 + r() * 0.08) * ka})` : `rgba(0,0,0,${(0.08 + r() * 0.1) * ka})`;
    c.beginPath(); c.arc(r() * W, r() * oc.height, 0.6 + r() * 2.2, 0, Math.PI * 2); c.fill();
  }
  return oc;
}

function tasCiz(c, t) {
  c.save(); c.translate(t.x, t.y); c.rotate(t.ac);
  const yol = () => { c.beginPath(); t.sekil.forEach((k, i) => { const a = i / t.sekil.length * Math.PI * 2; const px = Math.cos(a) * t.r * k, py = Math.sin(a) * t.r * k * 0.85; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); };
  c.fillStyle = "rgba(0,0,0,.35)"; c.save(); c.translate(3, 5); yol(); c.fill(); c.restore();
  const g = c.createRadialGradient(-t.r * 0.3, -t.r * 0.4, t.r * 0.1, 0, 0, t.r * 1.1);
  g.addColorStop(0, "#a49a8e"); g.addColorStop(1, "#5b544d");
  c.fillStyle = g; yol(); c.fill();
  if (ER.kontrast) { c.strokeStyle = "#ece6dc"; c.lineWidth = 2.2; } else { c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1.5; }   // yüksek karşıtlık: açık dış çizgi
  c.stroke();
  c.restore();
}

function suCiz(c, s) {
  if (s.gizli && !s.goruldu && !s.ulasildi) return;   // saklı su: kök bölgesini açana kadar görünmez
  const zp = s._zip && !ER.az && zaman - s._zip < 0.5 ? -Math.sin((zaman - s._zip) / 0.5 * Math.PI) * 4 : 0;   // ulaşınca bir sıçrama (karakter.js)
  if (zp) { c.save(); c.translate(0, zp); }
  suCizTemel(c, s);
  if (s.sira) siraRozetiCiz(c, s);
  if (zp) c.restore();
}

// Sıralı bölüm: cebin üstünde numara; sıradaki cep nabız gibi atar, sırası gelmeyen cep kilitli ve soluk
function siraRozetiCiz(c, s) {
  const kilit = kilitliMi(s), sirada = !s.ulasildi && !kilit;
  c.save();
  if (kilit) { c.fillStyle = "rgba(38,26,16,.5)"; c.beginPath(); c.arc(s.x, s.y, s.r + 2, 0, Math.PI * 2); c.fill(); }
  if (sirada && durum === "oyun") {
    const n = ER.az ? 0.3 : (zaman * 1.3) % 1;   // azaltılmış harekette sabit halka
    c.strokeStyle = `rgba(255,236,160,${0.9 - n * 0.8})`; c.lineWidth = 2.5;
    c.beginPath(); c.arc(s.x, s.y, s.r + 5 + n * 12, 0, Math.PI * 2); c.stroke();
  }
  c.font = `800 ${Math.round(s.r * 1.05)}px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = "rgba(10,35,60,.75)"; c.strokeText(String(s.sira), s.x, s.y + 1);
  c.fillStyle = kilit ? "rgba(255,255,255,.7)" : "#ffffff"; c.fillText(String(s.sira), s.x, s.y + 1);
  if (kilit) kilitCiz(c, s.x + s.r * 0.78, s.y + s.r * 0.6, s.uyari > 0);
  c.restore();
}
function kilitCiz(c, x, y, uyari) {
  c.save(); c.translate(x + (uyari && !ER.az ? Math.sin(zaman * 70) * 2 : 0), y);
  c.strokeStyle = uyari ? "#ffb09a" : "#f3dca2"; c.lineWidth = 2.4; c.lineCap = "round";
  c.beginPath(); c.arc(0, -3, 4, Math.PI, 0); c.lineTo(4, 0); c.moveTo(-4, 0); c.lineTo(-4, -3); c.stroke();   // halka
  c.fillStyle = uyari ? "#ff7a5c" : "#e9b84e"; c.strokeStyle = "rgba(40,24,10,.85)"; c.lineWidth = 1.2;
  c.beginPath(); c.rect(-6, -1, 12, 9); c.fill(); c.stroke();                                                   // gövde
  c.fillStyle = "rgba(40,24,10,.85)"; c.beginPath(); c.arc(0, 3, 1.6, 0, Math.PI * 2); c.fill();               // anahtar deliği
  c.restore();
}

// Saklı su bölgeleri: açılmamış bölgeler koyu toprak, ince kesik ızgara çizgileri
function nemCiz(c) {
  const g = bolum.nem, kw = W / g.kolon, sh = (g.alt - g.ust) / g.satir;
  c.save();
  for (let s = 0; s < g.satir; s++) for (let k = 0; k < g.kolon; k++) {
    if (g.acik[s * g.kolon + k]) continue;
    c.fillStyle = ER.kontrast ? "rgba(6,3,1,.8)" : "rgba(16,9,4,.55)"; c.fillRect(k * kw, g.ust + s * sh, kw, sh);   // yüksek karşıtlık: kapalı bölge daha koyu
    c.fillStyle = "rgba(0,0,0,.18)";
    for (let i = 0; i < 5; i++) { const px = k * kw + ((i * 37 + s * 13 + k * 29) % 70) + 5, py = g.ust + s * sh + ((i * 53 + k * 17) % 80) + 6; c.beginPath(); c.arc(px, py, 2 + (i % 3), 0, Math.PI * 2); c.fill(); }
  }
  if (ER.kontrast) { c.strokeStyle = "rgba(255,240,214,.75)"; c.lineWidth = 1.8; }   // düz ve belirgin ızgara
  else { c.setLineDash([5, 7]); c.strokeStyle = "rgba(255,232,190,.22)"; c.lineWidth = 1.2; }
  c.beginPath();
  for (let k = 0; k <= g.kolon; k++) { c.moveTo(k * kw, g.ust); c.lineTo(k * kw, g.alt); }
  for (let s = 0; s <= g.satir; s++) { c.moveTo(0, g.ust + s * sh); c.lineTo(W, g.ust + s * sh); }
  c.stroke(); c.restore();
}
// Nem ipuçları: sütunların üstünde ve satırların solunda, o bölgedeki saklı su sayısı (zor bölümlerde bazıları "?")
function nemIpucuCiz(c) {
  const g = bolum.nem, kw = W / g.kolon, sh = (g.alt - g.ust) / g.satir, b = ER.buyuk;   // büyük yazı: damla 11 → 14, rakam 13 → 17 px
  // § 4.8.6: her damlanın arkasında koyu taban (r 14): altındaki taş/su/mineral %50 silikleşir, rakam her zaman okunur
  const taban = (x, y) => { c.fillStyle = "rgba(24,14,7,.55)"; c.beginPath(); c.arc(x, y, b ? 18 : 14, 0, Math.PI * 2); c.fill(); };
  for (let k = 0; k < g.kolon; k++) taban((k + .5) * kw, g.ust - (b ? 16 : 13));
  for (let s = 0; s < g.satir; s++) taban(b ? 16 : 13, g.ust + (s + .5) * sh);
  for (let k = 0; k < g.kolon; k++) damlaRozet(c, (k + .5) * kw, g.ust - (b ? 16 : 13), g.sutunSay[k]);
  for (let s = 0; s < g.satir; s++) damlaRozet(c, b ? 16 : 13, g.ust + (s + .5) * sh, g.satirSay[s]);
}
// Renk körü dostu / yüksek karşıtlık (§ 3.5): renk tek başına bilgi taşımaz → 0 içi boş damla, >0 dolu damla + rakam, "?" noktalı kenarlı damla + "?"
function damlaRozet(c, x, y, n) {
  const bilinmez = n == null;   // gizlenmiş sayı: oyuncu kalan sayılardan eleyerek bulur
  const sekil = ER.renk || ER.kontrast, o = ER.buyuk ? 14 / 11 : 1;
  c.save(); c.translate(x, y); c.scale(o, o);
  c.globalAlpha = n || bilinmez || sekil ? 1 : 0.6;
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(1, 2, 11, 0, Math.PI * 2); c.fill();
  const damla = () => { c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(4, -9, 9.5, -4); c.arc(0, 1, 11, -0.42, Math.PI + 0.42); c.quadraticCurveTo(-4, -9, 0, -15); };
  if (!sekil) {
    c.fillStyle = bilinmez ? "#a07ad0" : n ? "#3aa6e0" : "#7d8b94";
    damla(); c.fill();
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.2; c.stroke();
  } else if (bilinmez) {   // Okabe–Ito pembe-mor + noktalı beyaz kenar
    c.fillStyle = "#cc79a7"; damla(); c.fill();
    c.setLineDash([1.6, 2.6]); c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = 2.2; c.stroke(); c.setLineDash([]);
  } else if (n) {          // Okabe–Ito koyu mavi, düz beyaz kenar
    c.fillStyle = "#0072b2"; damla(); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
  } else {                 // içi boş damla
    c.fillStyle = "rgba(20,12,6,.55)"; damla(); c.fill();
    c.strokeStyle = "#f2ece4"; c.lineWidth = 2.2; c.stroke();
  }
  c.fillStyle = "#fff"; c.font = `800 13px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
  if (sekil && !bilinmez && !n) { c.fillStyle = "#f2ece4"; c.font = `800 12px ${KART_FONT}`; }
  c.fillText(bilinmez ? "?" : String(n), 0, 2);
  c.restore();
}

function suCizTemel(c, s) {
  const dolum = s.ulasildi ? 1 : 0;
  s.dolu += (dolum - s.dolu) * 0.08;
  if (window.kokCekim && kokCekim.suSus(c, s)) { if (ER.kontrast) suKontrast(c, s); if (window.KokKarakter) KokKarakter.suYuz(c, s); return; }   // süs: kristal su cepleri
  const nef = Math.sin(hareketZaman * 2 + s.faz) * 1.5;
  const g = c.createRadialGradient(s.x - s.r * 0.3, s.y - s.r * 0.3, 2, s.x, s.y, s.r + 4);
  g.addColorStop(0, `hsl(195, 90%, ${70 + s.dolu * 10}%)`); g.addColorStop(1, `hsl(205, 75%, ${38 + s.dolu * 8}%)`);
  c.fillStyle = "rgba(60,150,200,.18)"; c.beginPath(); c.arc(s.x, s.y, s.r + 10 + nef * 2, 0, Math.PI * 2); c.fill();
  c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r + nef, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(s.x - s.r * 0.35, s.y - s.r * 0.4, s.r * 0.28, s.r * 0.14, -0.6, 0, Math.PI * 2); c.fill();
  if (s.ulasildi) { c.strokeStyle = `rgba(200,240,255,${0.5 + Math.sin(hareketZaman * 4) * 0.2})`; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, s.r + 5, 0, Math.PI * 2); c.stroke(); }
  if (ER.kontrast) suKontrast(c, s);
  if (window.KokKarakter) KokKarakter.suYuz(c, s);   // § 4.1.2: cebin yüzü (yalnız süs; numara ve kilit simgesi aynı kalır)
}
// yüksek karşıtlık: beyaz halka + koyu dış çizgi; numarasız cepte ortada damla simgesi
function suKontrast(c, s) {
  c.save();
  c.strokeStyle = "rgba(8,26,44,.95)"; c.lineWidth = 4.5; c.beginPath(); c.arc(s.x, s.y, s.r + 2, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = "#ffffff"; c.lineWidth = 2.4; c.beginPath(); c.arc(s.x, s.y, s.r + 2, 0, Math.PI * 2); c.stroke();
  if (!s.sira) {
    const k = Math.min(1, s.r / 14);
    c.translate(s.x, s.y + 1); c.scale(k, k);
    c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(6, -1, 5, 3); c.arc(0, 3, 5, 0, Math.PI); c.quadraticCurveTo(-6, -1, 0, -8);
    c.fillStyle = "#ffffff"; c.fill(); c.strokeStyle = "rgba(8,26,44,.9)"; c.lineWidth = 1.4; c.stroke();
  }
  c.restore();
}

function kilCiz(c, k) {
  c.save(); c.translate(k.x, k.y); c.rotate(k.ac);
  const g = c.createRadialGradient(0, 0, 4, 0, 0, k.rx);
  g.addColorStop(0, "rgba(168,78,46,.75)"); g.addColorStop(.8, "rgba(140,62,38,.55)"); g.addColorStop(1, "rgba(140,62,38,0)");
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, k.rx, k.ry, 0, 0, Math.PI * 2); c.fill();
  const r = rastgele(k.faz * 1000 | 0);
  c.fillStyle = "rgba(230,150,110,.25)";
  for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .8; c.beginPath(); c.ellipse(Math.cos(a) * k.rx * d, Math.sin(a) * k.ry * d, 3 + r() * 4, 1.5, r() * 3, 0, 6.28); c.fill(); }
  if (ER.renk || ER.kontrast) {   // renk tek başına bilgi taşımaz: kil = çapraz tarama (45°, 6 birim) + kesikli kenar
    c.save(); c.beginPath(); c.ellipse(0, 0, k.rx * 0.86, k.ry * 0.86, 0, 0, Math.PI * 2); c.clip();
    c.rotate(-k.ac);   // tarama ekrana göre 45° kalsın
    const m = Math.max(k.rx, k.ry) + 8;
    c.strokeStyle = ER.kontrast ? "rgba(255,226,200,.75)" : "rgba(255,214,180,.55)"; c.lineWidth = ER.kontrast ? 1.6 : 1.3; c.beginPath();
    for (let d = -2 * m; d <= 2 * m; d += 6) { c.moveTo(d - m, -m); c.lineTo(d + m, m); c.moveTo(d + m, -m); c.lineTo(d - m, m); }
    c.stroke(); c.restore();
    c.setLineDash([6, 5]); c.strokeStyle = ER.kontrast ? "#ffe2c8" : "rgba(255,214,180,.8)"; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(0, 0, k.rx * 0.86, k.ry * 0.86, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  }
  c.restore();
}
// Solucan (§ 4.1.3): iki göz, gülümseme, 4–6 sn'de bir göz kırpar; alınınca kalp + 500 ms toprağa dalar (azaltılmış harekette yalnız kalp)
function solucanCiz(c, g) {
  let dal = 0;
  if (g.alindi) { if (!g.dalT || zaman - g.dalT > 0.5 || zaman < g.dalT) return; dal = (zaman - g.dalT) / 0.5; }
  const t = hareketZaman * 3 + g.faz;
  c.save();
  if (dal) {
    if (window.KokKarakter) KokKarakter.kalp(c, g.x, g.y - 14 - (ER.az ? 0 : dal * 14), 5, 1 - dal * 0.7);
    if (ER.az) { c.restore(); return; }
    c.globalAlpha = 1 - dal; c.translate(g.x, g.y + dal * 9); c.scale(1 - dal * 0.45, 1 - dal * 0.6); c.translate(-g.x, -g.y);
  } else { c.fillStyle = "rgba(240,150,170,.18)"; c.beginPath(); c.arc(g.x, g.y, 16 + Math.sin(t) * 2, 0, 6.28); c.fill(); }
  c.strokeStyle = "#e48a9c"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath();
  for (let i = 0; i <= 10; i++) { const x = g.x - 12 + i * 2.2, y = g.y + Math.sin(t + i * .7) * 3; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.2; c.stroke();
  const hx = g.x + 11, hy = g.y + Math.sin(t + 7) * 3 - 0.5;
  c.fillStyle = "#ef9aac"; c.beginPath(); c.arc(hx, hy, 4.2, 0, 6.28); c.fill();
  if (ER.kontrast) { c.strokeStyle = "#3a1018"; c.lineWidth = 1.2; c.stroke(); }
  const kirp = !ER.az && ((hareketZaman + g.faz * 3.1) % (4 + (g.faz % 2))) < 0.13;
  c.fillStyle = c.strokeStyle = "#3a2216"; c.lineWidth = 0.9;
  [[-1.4, -1.1], [1.6, -1.3]].forEach(([dx, dy]) => { if (kirp) { c.beginPath(); c.moveTo(hx + dx - 0.9, hy + dy); c.lineTo(hx + dx + 0.9, hy + dy); c.stroke(); } else { c.beginPath(); c.arc(hx + dx, hy + dy, 0.95, 0, 6.28); c.fill(); } });
  c.beginPath(); c.arc(hx + 0.2, hy + 0.6, 1.5, 0.25, Math.PI - 0.25); c.stroke();
  c.fillStyle = "rgba(255,120,140,.5)"; c.beginPath(); c.arc(hx + 3, hy + 1, 0.9, 0, 6.28); c.fill();
  c.restore();
}
// Gübre (§ 4.1.4): yaprakları hafifçe sallanır
function gubreCiz(c, g) {
  if (g.alindi) return;
  const y = g.y + Math.sin(hareketZaman * 2.2 + g.faz) * 2, sal = Math.sin(hareketZaman * 2.6 + g.faz) * 0.28;
  c.fillStyle = "rgba(140,220,100,.22)"; c.beginPath(); c.arc(g.x, y, 14 + Math.sin(hareketZaman * 3 + g.faz) * 2, 0, 6.28); c.fill();
  c.fillStyle = "#6b4a2b"; c.beginPath(); c.ellipse(g.x, y + 5, 7, 4, 0, 0, 6.28); c.fill();
  c.strokeStyle = "#6fc04a"; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath(); c.moveTo(g.x, y + 3); c.lineTo(g.x, y - 6); c.stroke();
  c.fillStyle = "#8fdc5e";
  c.save(); c.translate(g.x, y - 5); c.rotate(sal); c.beginPath(); c.ellipse(-4, -1, 4.5, 2.2, .5, 0, 6.28); c.fill(); c.restore();
  c.save(); c.translate(g.x, y - 6); c.rotate(-sal); c.beginPath(); c.ellipse(4, -2, 4.5, 2.2, -.5, 0, 6.28); c.fill(); c.restore();
}

// Mineral (§ 4.1.4): 2–4 sn'de bir yıldız parıltısı
function mineralCiz(c, m) {
  if (m.alindi) return;
  const y = m.y + Math.sin(hareketZaman * 2.5 + m.faz) * 2, p = 7;
  c.save(); c.translate(m.x, y); c.rotate(Math.sin(hareketZaman + m.faz) * 0.2);
  c.fillStyle = "rgba(140,220,255,.25)"; c.beginPath(); c.arc(0, 0, 13 + Math.sin(hareketZaman * 3 + m.faz) * 2, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#8fe0ff"; c.beginPath(); c.moveTo(0, -p * 1.3); c.lineTo(p, 0); c.lineTo(0, p * 1.3); c.lineTo(-p, 0); c.closePath(); c.fill();
  if (ER.kontrast) { c.strokeStyle = "#08202c"; c.lineWidth = 2; c.lineJoin = "round"; c.stroke(); }   // yüksek karşıtlık: koyu dış çizgi
  c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.moveTo(0, -p * 1.3); c.lineTo(p * 0.4, -p * 0.2); c.lineTo(0, 0); c.closePath(); c.fill();
  if (!ER.az && window.KokCizim) { const P = 2 + ((m.faz * 1.37) % 2), q = ((hareketZaman + m.faz * 2.3) % P) / 0.45; if (q < 1) KokCizim.piril(c, 5, -8, 4.5 * Math.sin(q * Math.PI), 1); }
  c.restore();
}

// Süslü kök (cekim.js kokSus): altin → altın degrade, gokkusagi → tohumdan uzaklığa (p.d) göre ton; ikisinde ve yüksek
// karşıtlıkta koyu dış çizgi. Kök ucu süsü (ateş böceği) cekim.js'te çizilir.
function kokDolgu(c, ks, y0, y1) {
  if (!ks || ks.renk !== "altin") return ks && ks.kontrast ? "#fff1c9" : "#ead2a2";   // yüksek karşıtlık: krem dolgu (dış çizgi kokCiz'de)
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#ffe08a"); g.addColorStop(0.45, "#ffd76a"); g.addColorStop(1, "#c99a2e"); return g;
}
const kokTon = d => `hsl(${Math.round(d * 0.9) % 360},80%,66%)`;
function kokCiz(c) {
  c.lineCap = "round"; c.lineJoin = "round";
  const ks = window.kokCekim ? kokCekim.kokSus() : null, gk = !!ks && ks.renk === "gokkusagi", dolgu = kokDolgu(c, ks, YUZEY, H), dis = !!ks && (ks.kontrast || !!ks.renk);
  // gölge
  for (const kat of [0, 1]) {
    for (const d of dallar) {
      for (let i = 1; i < d.noktalar.length; i++) {
        const a = d.noktalar[i - 1], b = d.noktalar[i];
        const w = Math.max(2.2, 10 - b.d / 55);
        if (kat === 0) {
          c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = w + 3; c.beginPath(); c.moveTo(a.x + 1.5, a.y + 2.5); c.lineTo(b.x + 1.5, b.y + 2.5); c.stroke();
          if (dis) { c.strokeStyle = ks.kontrast ? "rgba(16,8,3,.95)" : "rgba(52,30,12,.8)"; c.lineWidth = w + (ks.kontrast ? 4 : 2.6); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        }
        else {
          c.strokeStyle = gk ? kokTon(b.d) : dolgu; c.lineWidth = w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
          c.strokeStyle = "rgba(255,250,230,.45)"; c.lineWidth = w * 0.3; c.beginPath(); c.moveTo(a.x - w * .18, a.y - w * .1); c.lineTo(b.x - w * .18, b.y - w * .1); c.stroke();
        }
      }
    }
  }
  // kök tüyleri: uçta parıltı
  if (aktifDal && aktifDal.noktalar.length > 1) {
    const u = aktifDal.noktalar.at(-1);
    c.fillStyle = engellendi ? "rgba(255,120,90,.5)" : `rgba(255,245,200,${ER.az ? 0.5 : 0.4 + Math.sin(zaman * 10) * 0.2})`;
    c.beginPath(); c.arc(u.x, u.y, 7, 0, Math.PI * 2); c.fill();
    if (engellendi && (ER.renk || ER.kontrast)) {   // engellenen uç: kırmızıya ek ✕ işareti
      c.save(); c.translate(u.x, u.y - 15); c.lineCap = "round";
      c.strokeStyle = "rgba(20,8,2,.95)"; c.lineWidth = 5.5; c.beginPath(); c.moveTo(-5, -5); c.lineTo(5, 5); c.moveTo(5, -5); c.lineTo(-5, 5); c.stroke();
      c.strokeStyle = "#ffffff"; c.lineWidth = 2.6; c.stroke(); c.restore();
    }
  }
  if (ks && ks.uc && dallar.length) kokCekim.ucCiz(c, dallar.map(d => d.noktalar.at(-1)), aktifDal && aktifDal.noktalar.length > 1 ? aktifDal.noktalar.at(-1) : null, engellendi);   // süs: ateş böceği ucu
}

// yan: dünyanın iki yanındaki boşluk (geniş ekranda çim bütün genişliği kaplar, § 4.8.9)
function cimCiz(c, tema = -1, yan = 0) {
  const cm = tema >= 0 ? KokCizim.TEMA[tema].cim : ["#5f9a43", "#77b552", "#6aa84f"];
  if (tema >= 0) {   // yüzey süsleri (tohumun çevresi boş kalır)
    c.save(); c.beginPath(); c.rect(-1000, YUZEY - 80, 1000 + TOHUM.x - 34, 84); c.rect(TOHUM.x + 34, YUZEY - 80, 2000, 84); c.clip();
    KokCizim.yuzeySus(c, tema, W, YUZEY - 9, 1); c.restore();
  }
  c.fillStyle = cm[0]; c.fillRect(-1000, YUZEY - 8, W + 2000, 12);
  c.fillStyle = cm[1]; c.fillRect(-1000, YUZEY - 10, W + 2000, 4);
  c.strokeStyle = cm[2]; c.lineWidth = 2; c.lineCap = "round";
  const boy = window.kokCekim ? kokCekim.cimBoyu() : 1;   // mevsim: kışın kısa, yazın uzun çim
  const bas = -40 - Math.ceil(yan / 7) * 7, son = W + 40 + yan;
  c.beginPath();
  for (let x = bas; x < son; x += 7) {
    const h = (6 + Math.abs((x * 37) % 7)) * boy, s = Math.sin(hareketZaman * 1.5 + x * 0.1) * 2;
    c.moveTo(x, YUZEY - 8); c.lineTo(x + s, YUZEY - 8 - h);
  }
  c.stroke();
  if (window.kokCekim) kokCekim.yuzeyMevsim(c, W, YUZEY);   // mevsim: kar örtüsü, papatya, dökülmüş yaprak
}

function tohumCiz(c) {
  c.save(); c.translate(TOHUM.x, TOHUM.y);
  let govde = "#8a5a2b";
  if (tohumTonu && tohumTonu.tur && window.KokCizim) {   // süs: takılı tohum rengi
    const rk = KokCizim.TOHUM_RENK[tohumTonu.tur] || ["#ff5a5a", "#ffb03a", "#ffe04a", "#6fd36b", "#4fa3ff", "#9a6bff"], g = c.createLinearGradient(-6, -10, 6, 10);
    rk.forEach((k, i) => g.addColorStop(i / (rk.length - 1), k)); govde = g;
  }
  const sus = () => {
    if (kasifTakili && window.KokCizim) { c.save(); c.translate(-1, -9); c.rotate(-0.18); c.scale(9, 9); c.lineJoin = "round"; KokCizim.kasifSapka(c); c.restore(); }   // süs: Kâşif şapkası
    if (window.kokCekim) kokCekim.tohumSus(c);   // süs ve mevsim: yaprak şapka, çiçek tacı, kış atkısı, yılbaşı feneri (cekim.js → mevsim.js)
  };
  if (window.KokKarakter) KokKarakter.filiz(c, govde, sus);   // § 4.1.1: Filiz'in yüzü ve on hâli (karakter.js)
  else {
    c.fillStyle = govde; c.beginPath(); c.ellipse(0, 0, 9, 12, 0.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,230,180,.4)"; c.beginPath(); c.ellipse(-3, -4, 3, 5, 0.2, 0, Math.PI * 2); c.fill();
    if (durum !== "buyume") { c.strokeStyle = "#7fbf5a"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(-4, -20, 2, -26); c.stroke(); c.fillStyle = "#8fd06a"; c.beginPath(); c.ellipse(7, -27, 7, 3.5, -0.4, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(-4, -24, 6, 3, 0.5, 0, Math.PI * 2); c.fill(); }
    sus();
  }
  c.restore();
  // başlangıç ipucu halkası
  if (durum === "oyun" && dallar.length === 0) {
    const f = ER.az ? 6 : (zaman * 20) % 18, r = 17 + f;   // azaltılmış harekette sabit halka
    c.strokeStyle = `rgba(255,240,200,${1 - f / 18})`; c.lineWidth = 2;
    c.beginPath(); c.arc(TOHUM.x, TOHUM.y, r, 0, Math.PI * 2); c.stroke();
  }
}

function sahneCiz() {
  const vw = tuval.width / dpr, vh = tuval.height / dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#1b130d"; ctx.fillRect(0, 0, vw, vh);

  if (durum === "orman") { ormanCiz(vw, vh); return; }

  let sx = 0, sy = 0;
  if (titresim > 0 && !ER.az) { sx = (Math.random() - 0.5) * titresim * 14; sy = (Math.random() - 0.5) * titresim * 14; }   // azaltılmış harekette sarsıntı yok
  // Ana ekranında logo Filiz'e binecekse dünya yalnız orada biraz aşağı kayar (karakter.js anaPay; oyunda 0)
  const oy = ofsY + (window.KokKarakter ? KokKarakter.anaPay() : 0);
  ctx.translate(ofsX + sx * olcek, oy + sy * olcek);
  ctx.scale(olcek, olcek);
  ctx.translate(0, -buyume.kamera);

  // ekranı yukarı-aşağı tamamen kapla
  const ustY = -oy / olcek + buyume.kamera, altY = (vh - oy) / olcek + buyume.kamera;
  const yatayUzat = ofsX / olcek;
  const tema = temaSec();
  gokCiz(ctx, Math.min(ustY, YUZEY - 600), YUZEY, false, tema, yatayUzat);
  const topDoku = toprakDokusuAl(tema);
  ctx.drawImage(topDoku, 0, YUZEY, W, topDoku.height);
  // geniş ekranda doku iki yana ekranın kenarına kadar döşenir (aşama 4: 1280'de kenarlarda koyu şerit kalmasın, § 4.8.9)
  for (let k = 1; yatayUzat > 0 && (k - 1) * W < yatayUzat + 2; k++) { ctx.drawImage(topDoku, -k * W, YUZEY, W, topDoku.height); ctx.drawImage(topDoku, (k) * W, YUZEY, W, topDoku.height); }
  if (altY > YUZEY + topDoku.height) { ctx.fillStyle = tema >= 0 ? KokCizim.TEMA[tema].alt : "#24170e"; ctx.fillRect(-W - yatayUzat, YUZEY + topDoku.height, W * 3 + yatayUzat * 2, altY - YUZEY - topDoku.height); }
  // oyun alanı sınırını belli et: yanlara doğru yumuşak gölge (sert kenar yok, § 4.8.9)
  if (yatayUzat > 0) {
    // degrade yalnız 48 birimlik geçiş şeridinde; ötesi aynı tonda düz dolgu (görünüm aynı, yazılım çizimde geniş degrade pahalı)
    const gb = Math.min(48, yatayUzat + 2), boy = altY - YUZEY;
    [[W, W + 48], [0, -48]].forEach(([a, b]) => {
      const g = ctx.createLinearGradient(a, 0, b, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.3)");
      ctx.fillStyle = g; ctx.fillRect(a < b ? a : -gb, YUZEY, gb, boy);
    });
    if (yatayUzat + 2 > gb) { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(-yatayUzat - 2, YUZEY, yatayUzat + 2 - gb, boy); ctx.fillRect(W + gb, YUZEY, yatayUzat + 2 - gb, boy); }
  }

  if (window.kokCekim) kokCekim.toprakMevsim(ctx, W, YUZEY, yatayUzat);   // mevsim: kışın üst toprakta don bandı (yalnız görünüm)
  if (window.kokCekim) kokCekim.canliToprak(ctx, W, H);   // albüm ödülü: Canlı toprak
  if (bolum && durum !== "giris") {   // Ana ekranında arkada sakin bir toprak kesiti (bölüm nesneleri yok)
    if (bolum.nem) nemCiz(ctx);
    (bolum.killer || []).forEach(k => kilCiz(ctx, k));
    (bolum.gubreler || []).forEach(g => gubreCiz(ctx, g));
    (bolum.solucanlar || []).forEach(g => solucanCiz(ctx, g));
    bolum.sular.forEach(s => suCiz(ctx, s));
    bolum.taslar.forEach(t => tasCiz(ctx, t));
    bolum.mineraller.forEach(m => mineralCiz(ctx, m));
    // dalgalar
    dalgalar.forEach(d => { if (d.t < 0) return; ctx.strokeStyle = `rgba(170,230,255,${1 - d.t})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(d.x, d.y, d.r + d.t * 40, 0, Math.PI * 2); ctx.stroke(); });
    kokCiz(ctx);
    if (window.KokKarakter) KokKarakter.efektCiz(ctx);   // § 4.7: dokunma halkası, köke yön oku
    if (window.KokBilgi) KokBilgi.ipucuCiz(ctx);   // 💡 ipucu: 3 sn parlak kesikli kök izi (bilgi.js)
    if (bolum.nem) nemIpucuCiz(ctx);
  }
  cimCiz(ctx, tema, yatayUzat);
  tohumCiz(ctx);
  if (durum === "giris" && window.KokKarakter) KokKarakter.anaKivrim(ctx);   // Ana: Kıvrım Filiz'in yanında bekler (§ 4.2)

  if (durum === "buyume" && buyume.agac) {
    const y = buyume.agac.yapi;
    const alan = (YUZEY - 8) - (ustY + 70);  // üst bilgi için pay bırak
    const olc = Math.min(1, alan / y.yukseklik, (W - 16) / y.genislik);
    agacCiz(ctx, TOHUM.x, YUZEY - 8, y, buyume.t, olc);
    // nadir ağaç: büyüme bitince 1 sn ışıltı (§ 4.1.5)
    const nt = buyume.t - y.bitis;
    if (y.nadir && nt > 0 && nt < 1.2 && window.KokCizim) {
      const ust = YUZEY - 8 - y.yukseklik * olc;
      for (let i = 0; i < 9; i++) {
        const k = ER.az ? 0.5 : sinirla(nt * 1.6 - i * 0.07, 0, 1), px = TOHUM.x + Math.cos(i * 2.4) * y.genislik * 0.36 * olc, py = ust + (0.15 + 0.6 * ((i * 0.37) % 1)) * y.yukseklik * olc;
        KokCizim.piril(ctx, px, py, (5 + (i % 3) * 2) * Math.sin(k * Math.PI), 0.95 * (nt > 1 ? (1.2 - nt) / 0.2 : 1));
      }
    }
  }

  // parçacıklar
  parcaciklar.forEach(p => {
    const a = 1 - p.t / p.omur;
    ctx.fillStyle = p.tur === "su" ? `rgba(150,220,255,${a})` : p.tur === "mineral" ? `rgba(180,240,255,${a})` : p.tur === "kivilcim" ? `rgba(255,200,140,${a})`
      : p.tur === "gubre" ? `rgba(150,230,110,${a})` : p.tur === "solucan" ? `rgba(240,150,170,${a})` : p.tur === "kil" ? `rgba(190,90,55,${a})` : `rgba(120,85,55,${a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.tur === "toprak" ? 1.6 : 2.4, 0, Math.PI * 2); ctx.fill();
  });

  // engellenmiş parmakla uç arasındaki gerilme çizgisi
  if (aktifDal && engellendi && parmak) {
    const u = aktifDal.noktalar.at(-1);
    ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(255,140,110,.6)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(parmak.x, parmak.y); ctx.stroke(); ctx.setLineDash([]);
  }
  if (demo) demo.ciz(ctx);   // dünya koordinatlarında el imleci
}

function ormanCiz(vw, vh) {
  // ormanın kendi kamerası: ekrana göre ölçek
  const o = Math.min(vw / W, vh / H);
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, "#f2b47a"); g.addColorStop(0.55, "#f6d9a8"); g.addColorStop(0.56, "#7aa95a"); g.addColorStop(1, "#3e6b34");
  ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  // güneş ve tepeler
  ctx.fillStyle = "rgba(255,240,200,.85)"; ctx.beginPath(); ctx.arc(vw * 0.75, vh * 0.3, 40 * o, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(95,140,80,.5)";
  ctx.beginPath(); ctx.moveTo(0, vh * 0.56);
  for (let x = 0; x <= vw; x += 20) ctx.lineTo(x, vh * 0.56 - 30 * o - Math.sin((x / o + ormanKaydir * 0.3) * 0.012) * 25 * o);
  ctx.lineTo(vw, vh * 0.56); ctx.fill();
  const zemin = vh * 0.72;
  if (window.kokCekim) kokCekim.ormanArka(ctx, vw, vh, o, zemin);

  if (!ormanSurukle) { ormanKaydir += ormanHiz; ormanHiz *= 0.92; }
  const L = ormanYerlesim(vw, vh);
  ormanKaydir = sinirla(ormanKaydir, 0, L.maks);

  if (!ormanYapilar.length) {
    ctx.fillStyle = "#2a1c10"; ctx.textAlign = "center";
    const bos = t("ormanBos"); let fb = ER.buyuk ? Math.max(18, 20 * o) : 18 * o;   // büyük yazı: en az 18 px (sığmazsa en az 14 px)
    do { ctx.font = `600 ${fb}px ${KART_FONT}`; } while (ctx.measureText(bos).width > vw - 24 && (fb -= 1) > (ER.buyuk ? 14 : 9));
    ctx.fillText(bos, vw / 2, zemin);
  }
  const ms = window.kokCekim ? kokCekim.ormanMevsimi() : null;   // albüm ödülü: mevsim düğmesi (yalnız görünüm; kayıt değişmez)
  // etiketler (§ 4.8.8): en az 14 px (büyük yazıda 16), açık hap zeminde koyu yazı; ad kendi hapında, sığmazsa kısalır
  const eb = ER.buyuk ? Math.max(16, 14 * o) : Math.max(14, 12 * o), ab = ER.buyuk ? Math.max(17, 15 * o) : Math.max(15, 13 * o);
  const hap = (yazi, x, y, boy, agirlik) => {
    ctx.save(); ctx.font = `${agirlik} ${boy}px ${KART_FONT}`;
    const w = ctx.measureText(yazi).width + boy * 1.1, h = boy * 1.55;
    ctx.fillStyle = ER.kontrast ? "#fffaf0" : "rgba(255,250,240,.82)"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    if (ER.kontrast) { ctx.strokeStyle = "#1a0f07"; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.fillStyle = ER.kontrast ? "#000" : "#2a1c10"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(yazi, x, y + boy * 0.05);
    ctx.restore(); return h;
  };
  const sira = [];   // önce arka sıra (tek), sonra ön sıra (çift)
  ormanYapilar.forEach((a, i) => { if (i % 2) sira.push(i); }); ormanYapilar.forEach((a, i) => { if (!(i % 2)) sira.push(i); });
  sira.forEach(i => {
    const a = ormanYapilar[i], x = ormanAgacX(L, i);
    if (x < -L.adim * o || x > vw + L.adim * o) return;
    const zy = ormanAgacY(L, i), arka = i % 2 === 1;
    const yp = ms == null || !a.oz ? a.yapi : ((a.ms = a.ms || {})[ms] || (a.ms[ms] = agacYapisi(Object.assign({}, a.oz, { mevsim: ms }))));
    const ao = Math.min(0.62, (zy / o - 80) / a.yapi.yukseklik, L.adim * 1.05 / a.yapi.genislik) * (arka ? 0.85 : 1);
    a.boy = a.yapi.yukseklik * ao;   // dokunma alanı (ormanDokunDenetle)
    ctx.save(); if (arka) ctx.globalAlpha = 0.88;
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(x, zy, 30 * o * (arka ? 0.85 : 1), 6 * o, 0, 0, Math.PI * 2); ctx.fill();
    const bk = ormanBalon && ormanBalon.i === i ? (zaman - ormanBalon.an) / 0.6 : 1;
    agacCiz(ctx, x, zy, yp, 99, ao * o, i * 1.3, bk < 1 && !ER.az ? 1.2 + 4 * (1 - bk) : 1.2);
    if (window.kokCekim) kokCekim.agacSusle(ctx, x, zy, a, ao * o);
    ctx.restore();
    const h = hap((a.yapi.nadir ? "✨ " : "") + a.no + (a.yildiz ? " " + "★".repeat(a.yildiz) : ""), x, zy + 12 * o + eb * 0.8, eb, 700);
    if (a.ad) {   // oyuncunun verdiği ad: yıldızların altında, sığmazsa kısalır
      ctx.font = `700 ${ab}px ${KART_FONT}`;
      let ad = a.ad; while (ad.length > 3 && ctx.measureText(ad).width > L.adim * 0.9 * o) ad = ad.slice(0, -2) + "…";
      hap(ad, x, zy + 12 * o + eb * 0.8 + h / 2 + ab * 0.95, ab, 700);
    }
  });
  // dokunulan ağacın balonu: adı ya da bölüm numarası + yıldızlar, 1,8 sn
  if (ormanBalon && ormanYapilar[ormanBalon.i]) {
    const k = (zaman - ormanBalon.an) / 1.8, a = ormanYapilar[ormanBalon.i];
    if (k >= 1) ormanBalon = null;
    else {
      const x = sinirla(ormanAgacX(L, ormanBalon.i), 90, vw - 90), y = Math.max(70, ormanAgacY(L, ormanBalon.i) - (a.boy || 200) * o - 22 - (ER.az ? 0 : Math.min(1, k * 5) * 6));
      ctx.save(); ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : Math.min(1, k * 6);
      const yazi = (a.ad ? "“" + a.ad + "” · " : "") + t("bolum", { n: a.no }) + (a.yildiz ? " " + "★".repeat(a.yildiz) : ""), boy = Math.max(15, 13 * o);
      ctx.font = `800 ${boy}px ${KART_FONT}`;
      const w = Math.min(vw - 24, ctx.measureText(yazi).width + 28), hh = boy * 2;
      ctx.fillStyle = "rgba(34,23,13,.94)"; ctx.strokeStyle = "rgba(247,227,181,.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - hh / 2, w, hh, 12); ctx.moveTo(x - 7, y + hh / 2 - 0.5); ctx.lineTo(x, y + hh / 2 + 8); ctx.lineTo(x + 7, y + hh / 2 - 0.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f7e3b5"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(yazi, x, y + 1, w - 16);
      ctx.restore();
    }
  }
  if (window.kokCekim) kokCekim.ormanOn(ctx, vw, vh, o, zemin);
  ctx.restore();
}

// ---------- Döngü ----------
let onceki = performance.now();
function dongu(simdi) {
  const dt = Math.min(0.05, (simdi - onceki) / 1000); onceki = simdi; zaman += dt;
  if (zaman - erZaman >= 0.5 || erZaman < 0) { erZaman = zaman; erisimOku(); }   // erişilebilirlik ayarları yarım saniyede bir (ayar değişince bilgi.js hemen okur)
  if (!ER.az) hareketZaman += dt;
  if (titresim > 0) titresim = Math.max(0, titresim - dt);
  if (ipucuZaman > 0) { ipucuZaman -= dt; if (ipucuZaman <= 0) goster("ipucu", false); }
  if (bolum) bolum.sular.forEach(s => { if (s.uyari > 0) s.uyari -= dt; });   // kilitli cep uyarısı
  parcaciklar.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.vx *= 0.96; });
  parcaciklar = parcaciklar.filter(p => p.t < p.omur);
  dalgalar.forEach(d => d.t += dt * 0.9); dalgalar = dalgalar.filter(d => d.t < 1);
  if (demo) demo.guncelle(dt);
  sureIlerle(dt);
  if (window.KokBilgi) KokBilgi.guncelle(dt);   // 💡 ipucu izi ve düğme durumu

  if (durum === "buyume" && buyume.agac) {
    const hedefKamera = KAMERA_AGAC;
    // azaltılmış hareket: kamera hızlı geçer, ağaç 2,6 sn yerine ~0,8 sn'de büyür
    if (!buyume.elle) buyume.kamera += (hedefKamera - buyume.kamera) * Math.min(1, dt * (ER.azAyar ? 12 : 2.2));
    if (Math.abs(buyume.kamera - hedefKamera) < 60) {
      const onceT = buyume.t;
      buyume.t += dt * 0.9 * (ER.azAyar ? 3.25 : 1);
      // dal büyürken hafif notalar
      const d = buyume.agac.yapi.dallar;
      d.forEach((b, i) => { if (onceT < b.bas && buyume.t >= b.bas && i % 3 === 0) ton(PENTA[(i / 3) % PENTA.length | 0], 0.4, "sine", 0.03); });
      if (buyume.t > buyume.agac.yapi.bitis + 0.2 && !buyume.bitti) { buyume.bitti = true; buyumeBitti(); }
    }
  }
  sahneCiz();
  if (window.KokKarakter) KokKarakter.guncelle();   // Kıvrım balonu: bekleyen konuşma, kendi tuvali
  if (yagmurDamla > 0) { yagmurDamla -= dt; yagmurCiz(); }
  requestAnimationFrame(dongu);
}
requestAnimationFrame(dongu);

// Dil değişince ekrandaki dinamik metinleri yenile (dil/dil.js çağırır)
function metinleriYenile() {
  if (bolum && durum === "oyun") { arayuzGuncelle(); sureGoster(); ogreticiYaz(); }
  if (durum === "orman") ormanBaslikYaz();
  yagmurGoster();
  if (window.kokCekim) kokCekim.dilDegisti();
}

// Giriş ekranının arkasında örnek bir sahne olsun
bolum = bolumUret(kayit.seviye); durum = "giris";

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

// Yağmur hakkı kullanılınca ekrana kısa bir yağmur
function yagmurCiz() {
  const w = tuval.width, h = tuval.height, a = Math.min(1, yagmurDamla / 0.5);
  if (ER.az) {   // azaltılmış hareket: yağmur çizgileri yerine kısa bir mavi ton
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(120,180,240,${0.22 * Math.min(1, yagmurDamla / 0.6)})`; ctx.fillRect(0, 0, w, h); ctx.restore();
    if (yagmurDamla > 1) yagmurDamla = Math.min(yagmurDamla, 1);
    return;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.strokeStyle = `rgba(170,215,255,${0.55 * a})`; ctx.lineWidth = Math.max(1.5, w / 260); ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = ((i * 53) % 100) / 100 * w;
    const y = (((i * 37) % 100) / 100 * h + zaman * h * 1.4) % h;
    ctx.moveTo(x, y); ctx.lineTo(x - w * 0.01, y + h * 0.035);
  }
  ctx.stroke(); ctx.restore();
}

// Orman adı: başlığa dokun → yaz → Enter / dışarı dokun
function ormanBaslikYaz() {
  const b = $("orman-baslik"), n = ormanYapilar.length;
  b.textContent = kayit.ormanAd ? `${kayit.ormanAd} · ${n} 🌳 ✏️` : t("ormanBaslik", { n }) + " ✏️";
  b.title = t("ormanAdYer");
}
$("orman-baslik").onclick = () => {
  const b = $("orman-baslik");
  if (b.querySelector("input")) return;
  const g = document.createElement("input");
  g.type = "text"; g.maxLength = 24; g.value = kayit.ormanAd || ""; g.placeholder = t("ormanAdYer"); g.className = "ad-kutu";
  b.textContent = ""; b.appendChild(g); g.focus();
  let bitti = false;
  const bitir = () => { if (bitti) return; bitti = true; const v = g.value.trim(); if (v) kayit.ormanAd = v; else delete kayit.ormanAd; kaydet(); ormanBaslikYaz(); if (window.kokCekim) kokCekim.isimDenetle(); };
  g.onblur = bitir;
  g.onkeydown = e => { if (e.key === "Enter") bitir(); if (e.key === "Escape") { g.value = kayit.ormanAd || ""; bitir(); } };
};
