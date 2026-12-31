"use strict";
// Uykucu — uyuyan bir kedinin rüyalarında gez.
// Çekirdek: kayıt, günlük döngü (yerel tarihten tohum), oda ↔ rüya akışı, süre, can, yıldız, ses, titreşim, arayüz.

const $ = id => document.getElementById(id);
const goster = (id, v) => { const e = $(id); if (e) e.classList.toggle("gizli", !v); };
const KAYIT = "uykucu-v1";
let demo = null;       // örnek oynanış çalışırken egitim/ornek-oynanis.js nesnesi (kayda hiçbir şey yazılmaz)
// Çekicilik bağlantısı (cekim.js): bölge haritası, yıldız sandığı, albüm, rozetler. Örnek oynanışta hiç çağrılmaz;
// bir hata oyunu durdurmasın diye her çağrı korunur.
function cekim(ad, ...a) {
  if (typeof uykucuCekim === "undefined" || demo) return undefined;
  if (ad !== "kur" && ad !== "kayitDegisti" && !uykucuCekim.hazir()) return undefined;
  try { return uykucuCekim[ad](...a); } catch (e) { console.error(e); return undefined; }
}

// ---------- Tuval ----------
const tuval = $("tuval"), ctx = tuval.getContext("2d");
// Büyük yazı (erişilebilirlik): bütün tuval yazısı ×1.2 — bağlamın font ayarlayıcısı sarılır (ERISIM.buyuk, ruya/arac.js)
(() => {
  const fd = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font");
  if (!fd || !fd.set) return;
  Object.defineProperty(ctx, "font", { configurable: true, get() { return fd.get.call(this); },
    set(v) { if (ERISIM.buyuk && typeof v === "string") v = v.replace(/(\d+(?:\.\d+)?)px/, (m, n) => (Math.round(parseFloat(n) * YAZ_OLCEK * 10) / 10) + "px"); fd.set.call(this, v); } });
})();
let olcek = 1, dpr = 1, ofsX = 0, ofsY = 0;
function boyutla() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const vw = window.innerWidth, vh = window.innerHeight;
  olcek = Math.min(vw / W, vh / H);
  tuval.style.width = vw + "px"; tuval.style.height = vh + "px";
  tuval.width = Math.round(vw * dpr); tuval.height = Math.round(vh * dpr);
  ofsX = (vw - W * olcek) / 2; ofsY = (vh - H * olcek) / 2;
  GORUNUR.x0 = -ofsX / olcek; GORUNUR.y0 = -ofsY / olcek; GORUNUR.x1 = (vw - ofsX) / olcek; GORUNUR.y1 = (vh - ofsY) / olcek;
}
window.addEventListener("resize", boyutla);
boyutla();

// ---------- Kayıt ----------
function bosKayit() { return { ad: "", can: CAN_BASLANGIC, seri: 0, ses: true, titresim: true, renk: 0, ipucu: {}, gunler: {} }; }
function gunDogrula(g) {
  if (!g || typeof g !== "object" || !Array.isArray(g.t) || g.t.length !== 5 || !g.t.every(x => RUYALAR[x])) return null;
  const z = Array.isArray(g.z) && g.z.length === 5 ? g.z.map(x => Number.isFinite(x) ? sinirla(x, 0, 1) : .4) : [.3, .35, .4, .45, .5];
  const r = [0, 1, 2, 3, 4].map(i => { const x = (Array.isArray(g.r) && g.r[i]) || {}; return { y: Number.isFinite(x.y) ? sinirla(Math.round(x.y), 0, 3) : 0, h: x.h === true }; });
  const d = { t: g.t.slice(), z, r, b: r.every(x => x.y > 0), o: g.o === true };
  // zorluk motoruyla kurulan planlar bölüm numarasını (n) ve bölüm türünü (k: rozet) da saklar; eski planlarda yoktur
  if (Array.isArray(g.n) && g.n.length === 5 && g.n.every(x => Number.isInteger(x) && x > 0)) d.n = g.n.slice();
  if (Array.isArray(g.k) && g.k.length === 5 && g.k.every(x => BOLUM_TURLERI.includes(x))) d.k = g.k.slice();
  return d;
}
const BOLUM_TURLERI = ["yeni", "nefes", "normal", "zor", "cokZor"];
function kayitOku() {
  const v = bosKayit();
  let k = null;
  try { k = JSON.parse(localStorage.getItem(KAYIT)); } catch (e) {}
  if (!k || typeof k !== "object") return v;
  if (typeof k.ad === "string") v.ad = k.ad.slice(0, 24);
  if (Number.isFinite(k.can)) v.can = sinirla(Math.round(k.can), 0, CAN_UST);
  if (Number.isFinite(k.seri)) v.seri = Math.max(0, Math.round(k.seri));
  if (typeof k.ses === "boolean") v.ses = k.ses;
  if (typeof k.titresim === "boolean") v.titresim = k.titresim;
  if (Number.isFinite(k.renk)) v.renk = sinirla(Math.round(k.renk), 0, KEDI_RENKLER.length - 1);
  if (k.ipucu && typeof k.ipucu === "object") Object.keys(k.ipucu).forEach(a => { if (k.ipucu[a] === true) v.ipucu[a] = true; });
  if (k.gunler && typeof k.gunler === "object") Object.keys(k.gunler).forEach(a => { const d = gunDogrula(k.gunler[a]); if (d && /^\d{4}-\d{2}-\d{2}(\.\d{2})?$/.test(a)) v.gunler[a] = d; });
  return v;
}
let kayit = kayitOku();
function kaydet() { if (demo) return; try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} cekim("kayitDegisti"); }
const kediAdi = () => kayit.ad || t("ui.varsayilanAd");

// ---------- Tarih ve günlük döngü ----------
function tarihAnahtar(d = new Date()) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function anahtarTarih(a) { const [y, m, d] = String(a).split(".")[0].split("-").map(Number); return new Date(y, m - 1, d); }
function tarihYaz(a, yil) {
  try { return anahtarTarih(a).toLocaleDateString(DIL_YEREL[DIL] || DIL, yil ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" }); }
  catch (e) { return a; }
}
// "Çarşamba, 9 Aralık" — dilin kendi biçiminde gün adıyla (Ay Rüyası kartı)
function tarihHaftaGunlu(a) {
  try { return anahtarTarih(a).toLocaleDateString(DIL_YEREL[DIL] || DIL, { weekday: "long", day: "numeric", month: "long" }); }
  catch (e) { return tarihYaz(a); }
}
// Her takvim günü: o günün tarihinden tohumlanan 5 rüya (mekanik havuzundan 5'i, karışık sıra, gün gün değişen ayarlar).
// Her gün en az 2 mantık rüyası bulunur. Plan kayda yazıldığı için bugünün planı (oynanmış ya da açılmış) hiç değişmez;
// bu seçim kuralı yalnız henüz planı olmayan günlere uygulanır.
// Zorluk: ortak motor (zorluk.js). Biten her gün 5 bölüm ilerletir: bugünün rüyaları n = biten gün × 5 + 1 … + 5.
// z, n'den ruyaZorlugu() ile türer (ruya/arac.js: gün içi ısınma, hafta sonu eki, küçük oynama); n ve bölüm türü
// (rozet için) planla birlikte saklanır. Eski kuralla kurulmuş planlar (n/k alanı yok) olduğu gibi kalır.
// Geçiş gününden (TOHUM_GECIS, ruya/arac.js) sonra plan bölüm numarasından türer: blokPlani(oynanan) — mekanik seçimi aynı
// algoritma, tohum "uykucu:blok:d", hafta sonu eki yok; rüya yerleşimi "uykucu:bolum:n". Böylece ?bolum=N her cihazda aynı
// rüyayı açar (tasarım § 2.4, K-3). Planda yeni alan yok; hangi kuralın geçerli olduğu günün tarihinden anlaşılır.
function gunPlani(a) {
  const oynanan = Object.keys(kayit.gunler).filter(k => k !== a && kayit.gunler[k].r.some(x => x.y > 0)).length;
  if (a >= TOHUM_GECIS) return blokPlani(oynanan);
  return planUret(rastgele(metinTohum("uykucu:" + a)), oynanan, [0, 6].includes(anahtarTarih(a).getDay()));
}
// a gününün i. rüyasının yerleşim tohumu: geçişten sonra bölüm numarasından, önce tarihten (eski günler aynı kalır)
function ruyaTohumu(a, i, g) { return a >= TOHUM_GECIS && g && g.n ? bolumTohumu(g.n[i]) : metinTohum(a + ":" + i); }
let gunAnahtar = "", gun = null;
// Seri: bir günün 5 rüyası bir seridir. Seri bitince bir sonrakisi hemen başlar (toplam 100 seri); aynı günün 2. seri ve sonrası
// "YYYY-AA-GG.NN" anahtarıyla saklanır (NN = serinin gündeki sırası, 02…). Günün ilk serisi eskisi gibi "YYYY-AA-GG".
const SERI_UST = 100;
const gunTarih = a => String(a).split(".")[0];
const gunSerisi = a => (String(a).split(".")[1] ? +String(a).split(".")[1] : 1);
const seriNo = g => (g && g.n ? Math.floor((g.n[0] - 1) / 5) + 1 : 0);
const bitenSeriSay = () => Object.keys(kayit.gunler).filter(a => kayit.gunler[a].b).length;
const yeniSeriVar = () => !!gun && gun.b && bitenSeriSay() < SERI_UST && tarihAnahtar() === gunTarih(gunAnahtar);
function yeniSeri() {   // biten serinin ardından hemen bir sonraki (yeni zorluklarla; mekanikler karışık, plan bölüm numarasından)
  if (demo || !yeniSeriVar()) return;
  const a = gunTarih(gunAnahtar) + "." + String(gunSerisi(gunAnahtar) + 1).padStart(2, "0");
  gunAnahtar = a; gun = gunPlani(a); kayit.gunler[a] = gun; uyanis = 0; yeniUyanis = false; kaydet();
  odayaGit(); setTimeout(() => ipucuGoster(t("ui.yeniSeri", { n: seriNo(gun) }), 3.5), 500);
}
function gunHazirla() {
  const bugun = tarihAnahtar();
  gunAnahtar = bugun;   // bugünün en son serisi (bitmemiş seri varsa o; yoksa günün ilki)
  Object.keys(kayit.gunler).forEach(a => { if (gunTarih(a) === bugun && gunSerisi(a) > gunSerisi(gunAnahtar)) gunAnahtar = a; });
  // kaçırılan günün rüyaları geri gelmez: bitmemiş geçmiş günler silinir (albüm yalnız biten günleri saklar)
  Object.keys(kayit.gunler).forEach(a => { if (a !== gunAnahtar && !kayit.gunler[a].b) delete kayit.gunler[a]; });
  gun = kayit.gunler[gunAnahtar];
  if (!gun) { gun = gunPlani(gunAnahtar); kayit.gunler[gunAnahtar] = gun; }
  uyanis = gun.b ? 1 : 0;
  kaydet();
}

// ---------- Ses ----------
let ses = null, anaSes = null, miriltiSes = null, padSes = null;
function sesBaslat() {
  if (ses) { if (ses.state === "suspended") ses.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try { ses = new AC(); } catch (e) { ses = null; return; }
  anaSes = ses.createGain(); anaSes.gain.value = kayit.ses ? 1 : 0; anaSes.connect(ses.destination);
  try { ambiyansKur(); } catch (e) {}
  sesDurum();
}
// Mırıltı: kahverengi gürültü → alçak geçiren süzgeç → ~23 Hz kıpırtı (mırlama) → yavaş nefes. Üstünde yumuşak bir akor.
function ambiyansKur() {
  const n = ses.sampleRate * 2, buf = ses.createBuffer(1, n, ses.sampleRate), d = buf.getChannelData(0);
  let s = 0; for (let i = 0; i < n; i++) { s = (s + .025 * (Math.random() * 2 - 1)) / 1.025; d[i] = s * 3.2; }
  const kay = ses.createBufferSource(); kay.buffer = buf; kay.loop = true;
  const suz = ses.createBiquadFilter(); suz.type = "lowpass"; suz.frequency.value = 240; suz.Q.value = .7;
  const kipir = ses.createGain(); kipir.gain.value = .55;
  const lfo = ses.createOscillator(); lfo.frequency.value = 23; const lg = ses.createGain(); lg.gain.value = .45; lfo.connect(lg).connect(kipir.gain);
  const nefes = ses.createGain(); nefes.gain.value = .55;
  const lfo2 = ses.createOscillator(); lfo2.frequency.value = .24; const lg2 = ses.createGain(); lg2.gain.value = .45; lfo2.connect(lg2).connect(nefes.gain);
  miriltiSes = ses.createGain(); miriltiSes.gain.value = 0;
  kay.connect(suz).connect(kipir).connect(nefes).connect(miriltiSes).connect(anaSes);
  padSes = ses.createGain(); padSes.gain.value = 0;
  const padSuz = ses.createBiquadFilter(); padSuz.type = "lowpass"; padSuz.frequency.value = 900;
  [196, 293.7, 392, 493.9].forEach((f, i) => {
    const o = ses.createOscillator(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = (i - 1.5) * 4;
    const g = ses.createGain(); g.gain.value = .22;
    const l = ses.createOscillator(); l.frequency.value = .07 + i * .03; const lgg = ses.createGain(); lgg.gain.value = .14; l.connect(lgg).connect(g.gain); l.start();
    o.connect(g).connect(padSuz); o.start();
  });
  padSuz.connect(padSes).connect(anaSes);
  kay.start(); lfo.start(); lfo2.start();
}
function sesDurum() {
  if (!ses || !miriltiSes) return;
  const tm = ses.currentTime, odada = durum !== "ruya";
  miriltiSes.gain.setTargetAtTime(odada ? (gun && gun.b ? .035 : .09) : .03, tm, .6);
  padSes.gain.setTargetAtTime(odada ? .012 : .022, tm, .8);
}
function sesAyarla(acik) {
  kayit.ses = acik; kaydet();
  if (anaSes) anaSes.gain.setTargetAtTime(acik ? 1 : 0, ses.currentTime, .05);
  sesDugme();
}
function sesDugme() { const b = $("b-ses"); if (b) b.textContent = kayit.ses ? "🔊" : "🔈"; }
function ton(f, sure = .2, tur = "sine", h = .06, gec = 0) {
  if (!ses || !anaSes) return;
  const t0 = ses.currentTime + gec, o = ses.createOscillator(), g = ses.createGain();
  o.type = tur; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(h, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + sure);
  o.connect(g).connect(anaSes); o.start(t0); o.stop(t0 + sure + .05);
}
const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5];
function sesKazan() { [0, 2, 4, 5, 7].forEach((i, k) => ton(PENTA[i + 2], .7, "sine", .06, k * .11)); }
function sesDagildi() { [392, 330, 262].forEach((f, i) => ton(f, .45, "triangle", .05, i * .16)); }
function sesMirr() {
  if (!miriltiSes) return;
  const tm = ses.currentTime; miriltiSes.gain.cancelScheduledValues(tm);
  miriltiSes.gain.setTargetAtTime(.22, tm, .15); miriltiSes.gain.setTargetAtTime(gun && gun.b ? .035 : .09, tm + 1.2, .5);
}
function titre(d) { if (!kayit.titresim) return; try { navigator.vibrate && navigator.vibrate(d); } catch (e) {} }

// ---------- Durum ----------
let durum = "giris";     // giris | oda | ruya | album
let ruya = null;         // { i, tur, tohum, z, modul, sure, kalan, faz, ipucu, hata, tekrar, gun }
let zaman = 0, uyanis = 0, gecis = 0, ipucuZaman = 0, ogretici = null, yeniUyanis = false;
let parcaciklar = [];
let kartTur = null, kartVeri = {};
let hosgeldinGosterildi = false;
let sonDagilan = { k: "", n: 0 };   // aynı rüya arka arkaya kaç kez dağıldı (2. dağılmada maskot nefes aldırır)

// ---------- Arayüz yardımcıları ----------
function ipucuGoster(metin, sure = 2.2, maskot = null) {
  const e = $("ipucu"); e.classList.toggle("maskotlu", !!maskot);
  e.classList.toggle("alta", !!(ruya && ruya.tur === "sifre" && durum === "ruya"));   // ÅŸifre: Ã¼stteki gizli kod kutusunu Ã¶rtmesin, Dene dÃ¼ÄŸmesinin altÄ±na
  if (maskot) { e.textContent = ""; const sp = document.createElement("span"); sp.textContent = metin; e.append(kediPortre(44, () => maskot), sp); }   // maskot konuşuyor: kedinin portresi + tek cümle
  else e.textContent = metin;
  goster("ipucu", true); e.classList.remove("yeni"); void e.offsetWidth; e.classList.add("yeni"); ipucuZaman = sure;
}

// ---------- Kedi portreleri, maskot konuşması, dokunma halkaları (çekicilik Aşama 4) ----------
// Küçük canlı kedi tuvalleri (sonuç/dağıldı kartı, konuşma balonu, giriş logosu): tek döngüde çizilir, görünmeyen ya da
// DOM'dan çıkan tuval atlanır ve silinir (bellek sızıntısı yok). Azaltılmış harekette zaman 0: durağan kare.
function maskotSoyle(metin, sure = 4, ifade = "mutlu") { ipucuGoster(metin, sure, ifade); }
const portreler = new Set();
function kediPortre(boy, ifadeFn, sinif) {
  const d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement("canvas");
  cv.width = cv.height = Math.round(boy * d); cv.style.width = cv.style.height = boy + "px"; cv.className = "portre" + (sinif ? " " + sinif : "");
  cv.setAttribute("aria-hidden", "true");
  portreler.add({ cv, c: cv.getContext("2d"), boy, d, t0: zaman, ifadeFn });
  return cv;
}
function portrelerCiz() {
  if (!portreler.size) return;
  portreler.forEach(p => {
    if (!p.cv.isConnected) { portreler.delete(p); return; }
    if (!p.cv.offsetParent) return;   // gizli (kart kapalı): çizme
    const c = p.c, b = p.boy, g = zaman - p.t0, zm = ERISIM.az ? 0 : zaman;
    c.setTransform(p.d, 0, 0, p.d, 0, 0); c.clearRect(0, 0, b, b);
    yumusakDaire(c, b / 2, b * .55, b * .5, "214,196,255", .55);
    const ifade = p.ifadeFn(ERISIM.az ? 9 : g, zm);
    const s = b / 100;
    kediCiz(c, b * .5, b * .94, s * .92, "otur", { t: zm, goz: true, ifade, ifadeGecen: ERISIM.az ? 0 : g, yanak: true });
  });
}
// Maskot konuşması: oyuncunun kedisi küçük portre olarak ipucu balonunda tek cümle söyler.
// Dokunma halkası: parmağın altında yumuşak beyaz halka (%35, 250 ms, 8 → 22 birim); azaltılmış harekette yok.
// Kedisiz rüyada (yün yumağı) kazanınca ekranın altından kedi başı uzanır, ^ ^ yapar ve iner (≈ 1,2 sn).
function kediKonuk(c) {
  const r = ruya; if (!r || r.tur !== "yun" || r.faz !== "bitis" || demo) return;
  const k = r.kutlama, yuk = ERISIM.az ? 1 : Math.min(1, k / .45) * Math.min(1, Math.max(0, (1.25 - k) / .3));
  if (yuk <= 0) return;
  kediCiz(c, 200, GORUNUR.y1 + 90 - 70 * yuk, 1.1, "otur", { t: ERISIM.az ? 0 : zaman, goz: true, ifade: "kutla" });
}
// Giriş ekranının logosu: emoji yerine çizilmiş "ay üstünde uyuyan kedi" (platforma göre değişmez, 16 dilde aynı).
let logoCv = null;
function logoCiz() {
  if (durum !== "giris") return;
  if (!logoCv) {
    const el = document.querySelector(".logo"); if (!el) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    logoCv = document.createElement("canvas"); logoCv.width = Math.round(120 * d); logoCv.height = Math.round(84 * d);
    logoCv.style.cssText = "width:120px;height:84px;display:block;margin:0 auto"; logoCv.setAttribute("role", "img"); logoCv.setAttribute("aria-label", t("ui.baslik"));
    el.textContent = ""; el.appendChild(logoCv); logoCv._d = d;
  }
  if (!logoCv.isConnected || !logoCv.offsetParent) return;
  const c = logoCv.getContext("2d"), d = logoCv._d, zm = ERISIM.az ? 0 : zaman;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, 120, 84);
  // hilal: büyük daireden küçük daire çıkarılır
  c.save(); c.beginPath(); c.arc(60, 44, 38, 0, 6.2832); c.arc(82, 34, 32, 0, 6.2832, true); c.restore();
  c.save(); c.beginPath(); c.arc(60, 44, 38, 0, 6.2832); c.clip();
  c.fillStyle = "#ffd978"; c.fillRect(0, 0, 120, 84);
  c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(86, 34, 32, 0, 6.2832); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = "destination-over"; c.fillStyle = "rgba(255,217,120,0)"; c.restore();
  c.strokeStyle = "#c58a1e"; c.lineWidth = 2; c.beginPath(); c.arc(60, 44, 38, .66 * Math.PI, 1.4 * Math.PI, false); c.stroke();
  c.fillStyle = "rgba(197,138,30,.35)"; [[34, 60, 3.2], [44, 72, 2.2], [27, 44, 2.4]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); });
  kediCiz(c, 52, 70, .62, "uyku", { t: zm, goz: false, yanak: true, kulakSeg: 0 });
  for (let i = 0; i < 3; i++) {
    const u = (zm * .35 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${ERISIM.az ? .8 : Math.sin(u * Math.PI) * .9})`;
    c.font = `800 ${8 + u * 6}px sans-serif`; c.textAlign = "center"; c.fillText("z", 84 + u * 14, 34 - u * 22);
  }
}
// Balona dalış geçişi (tasarım § 4.4): odadan rüyaya geçerken odanın son karesi, dokunulan balonun yerinden açılan daireyle
// 450 ms'de açılır ve rüyayı gösterir. Azaltılmış harekette yok (150 ms solma kalır).
let dalis = null, dalisKopya = null;
function dalisBaslat(p) {
  if (ERISIM.az || demo || !p || !tuval.width) return;
  try {
    if (!dalisKopya) dalisKopya = document.createElement("canvas");
    dalisKopya.width = tuval.width; dalisKopya.height = tuval.height;
    dalisKopya.getContext("2d").drawImage(tuval, 0, 0);
    dalis = { x: p.x, y: p.y, t: 0 };
  } catch (e) { dalis = null; }
}
function dalisCiz(c, dt) {
  if (!dalis) return;
  dalis.t += dt; const u = dalis.t / .45;
  if (u >= 1) { dalis = null; if (dalisKopya) { dalisKopya.width = dalisKopya.height = 1; } return; }
  const e = 1 - Math.pow(1 - u, 3), k = dpr * olcek, R = (36 + 1100 * e) * k;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.beginPath(); c.rect(0, 0, tuval.width, tuval.height); c.arc(dpr * ofsX + dalis.x * k, dpr * ofsY + dalis.y * k, R, 0, 6.2832); c.clip("evenodd");
  c.globalAlpha = 1 - e * .3; c.drawImage(dalisKopya, 0, 0); c.restore();
}
let sonDt = 0.016;
let halkalar = [];
function halkaEkle(p) { if (ERISIM.az || halkalar.length > 6) return; halkalar.push({ x: p.x, y: p.y, t: 0 }); }
function halkalarCiz(c, dt) {
  for (let i = halkalar.length - 1; i >= 0; i--) {
    const h = halkalar[i]; h.t += dt; const u = h.t / .25;
    if (u >= 1) { halkalar.splice(i, 1); continue; }
    c.strokeStyle = `rgba(255,255,255,${.35 * (1 - u)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(h.x, h.y, 8 + 14 * u, 0, 6.2832); c.stroke();
  }
}
// Yeni sesler (WebAudio, tepe kazancı ≤ .06; 🔊 kapalıysa çalmaz: ton() kayit.ses'e bakar)
function sesAlbumParca() { ton(1046.5, .35, "sine", .045, .06); ton(2093, .08, "sine", .015); }
function sesRozet() { ton(784, .5, "sine", .05); ton(1175, .6, "sine", .045, .16); titre([10, 40, 10]); }
function sesSeri() { ton(520, .22, "triangle", .03); ton(780, .2, "triangle", .03, .08); ton(1319, .5, "sine", .04, .16); }
function sesSusTak() { ton(440, .06, "sine", .05); ton(880, .1, "sine", .045, .05); }
function sesAyCinla() { ton(2093, 1.1, "sine", .03); }
function ustYaz() {
  const b = $("baslik"), a = $("alt-baslik");
  if (durum === "ruya" && ruya) {
    goster("alt-baslik", true); goster("sure-cubuk", true); goster("b-geri", true);   // önce görünür olsun: rozet genişliği ölçülür
    b.textContent = RUYALAR[ruya.tur].ikon + " " + t("r." + ruya.tur + ".ad");
    altBaslikRozet(a, demo ? t("ui.ornekRuya") : ruya.gunluk ? "🌙 " + t("cek.ayRuyasi") : ruya.misafir ? "🤝 " + Cekicilik.metin("bolum", { n: ruya.misafir })
      : ruya.ani ? t("cek.ani") : t("ui.ruyaNo", { n: ruya.i + 1 }), demo ? null : ruya.rozet);
    b.classList.remove("duzenle");
  } else if (gun) {
    if (!b.querySelector("input")) {
      b.textContent = (gun.b && uyanis > .5 ? t("ui.uyandi", { ad: kediAdi() }) : t("ui.uyuyor", { ad: kediAdi() })) + "\u00a0✏️";
      b.classList.add("duzenle"); b.title = t("ui.adDuzenle");
    }
    a.style.fontSize = "";
    a.textContent = saatIkonu(saatKesri()) + " " + (seriNo(gun) ? t("ui.seriNo", { n: seriNo(gun) }) : tarihYaz(gunAnahtar)) + " · ★ " + gun.r.reduce((s, x) => s + x.y, 0) + "/15";
    goster("alt-baslik", true); goster("sure-cubuk", false); goster("b-geri", false);
  }
  baslikSigdir(); requestAnimationFrame(baslikSigdir); setTimeout(baslikSigdir, 400);   // çubuk bu karede yeni görünür olduysa ya da emoji yazı tipi geç gelirse ölçü sonra doğrulanır
}
// Üst başlık (rüya adı / kedinin adı + ✏️) tek satırda kalır: sığmazsa yazı küçülür (en az 12 px, büyük yazıda 14 px), yine sığmazsa … ile kısalır.
function baslikSigdir() {
  const b = $("baslik"); if (!b || b.querySelector("input")) return;
  b.style.fontSize = ""; b.style.whiteSpace = "";
  if (!b.clientWidth) return;
  const kucuk = document.documentElement.classList.contains("ck-buyuk-yazi") ? 14 : 12;
  const bas = parseFloat(getComputedStyle(b).fontSize) || 16;
  for (let px = bas; b.scrollWidth > b.clientWidth + .5 && px > kucuk; px -= .5) b.style.fontSize = Math.max(kucuk, px - .5) + "px";
  // Odada (altında süre çubuğu yok) hâlâ sığmıyorsa başlık ikinci satıra iner; rüyada … ile kısalır
  if (durum === "oda" && b.scrollWidth > b.clientWidth + .5) { b.style.whiteSpace = "normal"; b.style.fontSize = ""; if (b.scrollHeight > 2.6 * (parseFloat(getComputedStyle(b).fontSize) || 16)) b.style.fontSize = kucuk + 1 + "px"; }
}
window.addEventListener("resize", baslikSigdir);
// Pati rozeti ve düğmeler sonradan belirince başlığın payı değişir: genişlik değişince yeniden sığdırılır
if (typeof ResizeObserver !== "undefined" && $("baslik")) { let sonGen = 0; new ResizeObserver(() => { const g = $("baslik").clientWidth; if (g !== sonGen) { sonGen = g; baslikSigdir(); } }).observe($("baslik")); }
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", baslikSigdir);
// Rüya alt başlığı: "Rüya 5/5 · ⚡ Zor bölüm". Sığmazsa önce yazı küçülür (en az 10 px); yine sığmazsa rüya numarası
// bırakılır, yalnız rozet kalır (numara giriş kartında ve odada zaten görünür); rozet tek başına da sığmazsa (dar ekran,
// uzun dil) numara + yalnız şimşek kalır. Yazı tipi geç yüklenir ya da ekran döner diye yeniden sığdırılır (aşağıda).
function altBaslikRozet(a, metin, rozet) {
  a.style.fontSize = "";
  if (!rozet) { a.textContent = metin; return; }
  const yaz = (on, yazi) => {
    a.textContent = on ? on + " · " : "";
    const s = document.createElement("span"); s.className = "rozet" + (rozet === "zr.cokZor" ? " cok" : ""); s.textContent = yazi;
    a.appendChild(s);
  };
  const tasiyor = () => a.scrollWidth > a.clientWidth + .5;
  const sigdir = () => { for (let px = 12; tasiyor() && px > 10; px -= .5) a.style.fontSize = (px - .5) + "px"; return !tasiyor(); };
  yaz(metin, t(rozet));
  if (!a.clientWidth || sigdir()) return;
  a.style.fontSize = ""; yaz("", t(rozet));
  if (sigdir()) return;
  a.style.fontSize = ""; yaz(metin, rozet === "zr.cokZor" ? "⚡⚡" : "⚡"); sigdir();
}
const altBaslikYenile = () => { if (durum === "ruya" && ruya && ruya.rozet && !demo) ustYaz(); };
window.addEventListener("resize", altBaslikYenile);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", altBaslikYenile);
function odaArayuz() {
  if (!gun) return;
  ustYaz(); canGoster(); sesDugme();
  const n = gun.r.filter(x => x.y > 0).length;
  // birincil düğme (her zaman tek, tasarım § 1.1.3): gün bitmedi → 💭 Sıradaki rüya · gün bitti, Ay Rüyası çözülmedi → 🌙 Ay Rüyası
  // → ikisi de bitti → 📤 Sayfayı paylaş
  // seri bitince (Ay Rüyası çözüldüyse ya da yoksa) → 🌠 Sonraki seri (100'e dek); 100 seri bitince 📤 Sayfayı paylaş
  const ayBekliyor = gun.b && !!cekim("ayBekliyor"), seriBekliyor = gun.b && !ayBekliyor && yeniSeriVar();
  $("b-sonraki").firstChild.nodeValue = ayBekliyor ? "🌙 " : seriBekliyor ? "🌠 " : "💭 ";
  $("b-sonraki-yazi").textContent = ayBekliyor ? t("cek.ayRuyasi") : seriBekliyor ? t("ui.sonrakiSeri", { n: seriNo(gun) + 1 }) : t("ui.sonrakiRuya") + " · " + Math.min(n + 1, 5) + "/5";
  goster("b-sonraki", !gun.b || ayBekliyor || seriBekliyor); goster("b-paylas", gun.b && !ayBekliyor && !seriBekliyor);
  // uzun dillerde (de, ru, id…) yazı "…" ile kesilmesin: önce biraz küçülür (15 px'e dek), yine sığmazsa "· n/5" bırakılır
  // (ilerleme üst çubukta ve baloncuklarda zaten görünür); son çare 13,5 px
  const bs = $("b-sonraki"), by = $("b-sonraki-yazi"), bp = $("b-paylas"); bs.style.fontSize = ""; bp.style.fontSize = "";
  requestAnimationFrame(() => {
    const tas = (e = bs) => e.clientWidth && e.scrollWidth > e.clientWidth + .5;
    const kucult = (alt, e = bs) => { for (let px = 16.5; tas(e) && px >= alt; px -= .5) e.style.fontSize = px + "px"; };
    kucult(15);
    if (tas()) { by.textContent = ayBekliyor ? t("cek.ayRuyasi") : seriBekliyor ? t("ui.sonrakiSeriKisa") : t("ui.sonrakiRuya"); bs.style.fontSize = ""; kucult(13.5); }
    kucult(13.5, bp);   // "📤 Sayfayı paylaş" da uzun dillerde (ru…) "…" ile kesilmesin
  });
}
function sureGoster() {
  if (!ruya) return;
  const o = sinirla(ruya.kalan / ruya.sure, 0, 1), e = $("sure-dolu");
  e.style.width = (o * 100) + "%";
  $("sure-cubuk").classList.toggle("az", o < .2 && !demo);
  const sn = $("sure-sn"), g = ERISIM.kor && ruya.kalan > 0 && ruya.kalan <= 5 && !demo;   // renk körü: son 5 sn rakamla (renge bağlı olmayan işaret)
  sn.classList.toggle("var", g); sn.textContent = g ? String(Math.ceil(ruya.kalan)) : "";
}
let sonBilgi = "";
function bilgiYaz(zorla) {
  const m = ruya && ruya.modul.bilgi ? ruya.modul.bilgi() : "";
  if (m === sonBilgi && !zorla) return;
  sonBilgi = m; $("bilgi").textContent = m; goster("bilgi", !!m && durum === "ruya");
}

// ---------- Oda ----------
function odayaGit() {
  if (demo) return;
  if (tarihAnahtar() !== gunTarih(gunAnahtar)) { gunHazirla(); setTimeout(() => ipucuGoster(t("ui.yeniGun"), 3), 400); }
  durum = "oda"; ruya = null; ogretici = null; kartTur = null; kediTepki(null);
  ["giris", "alt", "kart", "bilgi", "album"].forEach(id => goster(id, false));
  goster("ust", true); goster("oda-alt", true);
  if (yeniUyanis) { yeniUyanis = false; uyanis = .001; setTimeout(() => { ipucuGoster(bitenSeriSay() >= SERI_UST ? t("ui.seriTamam") : t("ui.gunBitti"), 3.5); ton(523, .5, "sine", .05); ton(784, .6, "sine", .05, .2); }, 900); }
  else if (!gun.b && !kayit.ipucu.oda) { kayit.ipucu.oda = true; kaydet(); setTimeout(() => ipucuGoster(t("ui.balonDokun"), 3.5), 500); }
  else if (!hosgeldinGosterildi && kayit.ad && kayit.ipucu.oda) { hosgeldinGosterildi = true; setTimeout(() => { if (durum === "oda") maskotSoyle(t("cek.hosgeldin", { ad: kediAdi() }), 3.5); }, 700); }   // dönen oyuncuyu maskot karşılar
  odaArayuz(); sesDurum();
  cekim("odaya");
}
function odaTikla(p) {
  kediBakAyarla(p); halkaEkle(p);   // kedinin gözleri dokunulan noktaya bakar; parmağın altında halka
  const s = cekim("odaDokun", p);   // oyuncak sandık, duvardaki çerçeve (Rüya Defteri), asılı kâğıt ay (Ay Rüyası)
  if (s) { if (s.tur === "sandik") cekim("sandikDokun"); else if (s.tur === "ay") cekim("ayDokun"); else { sesBaslat(); albumAc("oda"); } return; }
  const d = odaDokun(p); if (!d) return;
  if (d.tur === "kedi") { kediSev(); cekim("sev"); sesMirr(); titre(6); ton(PENTA[(Math.random() * 5) | 0] * 2, .15, "sine", .03); return; }
  const i = d.i, sira = siradakiRuya();
  if (gun.r[i].y > 0 || i === sira) ruyaAc(i);
  else { ipucuGoster(t("ui.sirayla"), 2); ton(300, .1, "triangle", .03); }
}

// ---------- Rüya akışı ----------
// ozel: kayda yazmayan rüyalar — { kart: true } anı rüyası (harita/defter), { gunluk: "YYYY-AA-GG" } Ay Rüyası (günün
// bulmacası), { misafir: N } arkadaştan gelen bölüm; kartsız ozel yalnız örnek oynanış içindir.
function ruyaAc(i, ozel) {
  if (!ozel && tarihAnahtar() !== gunTarih(gunAnahtar)) { odayaGit(); return; }   // gece yarısı geçtiyse önce yeni güne dön
  const tur = ozel ? ozel.tur : gun.t[i];
  const tohum = ozel ? ozel.tohum : ruyaTohumu(gunAnahtar, i, gun);
  const z = ozel ? ozel.z : gun.z[i];
  const modul = RUYALAR[tur].yeni(tohum, z);
  // ⚡ zor / ⚡⚡ çok zor bölüm (yalnız motorla kurulan planlarda; misafir bölümde kanonik planın türü)
  const rozet = !ozel ? (gun.k ? zorRozeti(gun.k[i]) : null) : ozel.misafir && ozel.k ? zorRozeti(ozel.k) : null;
  ruya = { i, tur, tohum, z, modul, rozet, sure: modul.sure, kalan: modul.sure, faz: "kart", ipucu: false, hata: false, tekrar: !ozel && gun.r[i].y > 0, gun: ozel ? null : gun, kutlama: 0 };
  const kartli = ozel && (ozel.kart || ozel.gunluk || ozel.misafir);
  if (kartli) ruya.ozel = ozel;
  if (ozel && ozel.kart) ruya.ani = ozel;   // haritadan açılan eski bölüm: anı rüyası (kayda yazmaz)
  if (ozel && ozel.gunluk) ruya.gunluk = ozel.gunluk;   // Ay Rüyası: sonuç yalnız çekirdeğe (uykucu-cekim-v1)
  if (ozel && ozel.misafir) ruya.misafir = ozel.misafir;   // arkadaştan gelen bölüm: ilerlemeyi değiştirmez
  if (durum === "oda") dalisBaslat(BALON_YER[i] || { x: 200, y: 400 });   // balona dalış
  durum = "ruya"; ogretici = null; parcaciklar = []; gecis = 1;
  if (dalis) gecis = 0; kediTepki(null);
  goster("oda-alt", false); goster("ust", true); goster("alt", true); goster("album", false); goster("giris", false);
  ustYaz(); sureGoster(); bilgiYaz(true); canGoster(); sesDurum();
  ton(PENTA[5], .5, "sine", .04); ton(PENTA[7], .6, "sine", .035, .12); ton(PENTA[9], .7, "sine", .03, .24);
  if (ozel && !kartli) { ruya.faz = "oyun"; return; }
  cekim("ruyaAcildi", ruya);
  kartGoster("giris");
}
function ruyaBaslat() {
  if (!ruya) return;
  ruya.faz = "oyun"; goster("kart", false);
  cekim("ruyaBasladi");
  const yeniMekanik = !kayit.ipucu[ruya.tur] && ruya.modul.ogretici;
  const ogreticiYazi = yeniMekanik && ruya.modul.ogreticiMetin;
  if (yeniMekanik) {
    // kayda yazmayan rüyalarda (Ay Rüyası, arkadaş bölümü, anı) öğretici gösterilir ama işaretlenmez: uykucu-v1'e dokunulmaz
    if (ruya.gun) { kayit.ipucu[ruya.tur] = true; kaydet(); }
    ogretici = { h: ruya.modul.ogretici(), t: 0 };
    if (ogreticiYazi) {   // mantık rüyaları: el işaretinin yanında bir kez kısa öğretici yazı
      const r = ruya;
      setTimeout(() => { if (ruya === r && r.faz === "oyun") ipucuGoster("👆 " + r.modul.ogreticiMetin(), 5.5); }, 350);
    }
  }
  if (!kayit.ipucu.can && ruya.gun) {   // 🐾 canların tek seferlik tanıtımı (önce el işareti görünsün)
    kayit.ipucu.can = true; kaydet();
    const r = ruya;
    setTimeout(() => { if (ruya === r && r.faz === "oyun") ipucuGoster(t("can.tanit", { n: kayit.can }), 5); }, ogreticiYazi ? 6200 : yeniMekanik ? 2600 : 300);
  }
}
function ruyaYenile() {   // baştan (aynı rüya, aynı düzen); can harcamaz
  const r = ruya; if (!r) return;
  r.modul = RUYALAR[r.tur].yeni(r.tohum, r.z); r.sure = r.modul.sure; r.kalan = r.sure;
  r.ipucu = false; r.hata = false; r.faz = "oyun"; r.kutlama = 0; kediTepki(null);
  goster("kart", false); kartTur = null; gecis = .6; bilgiYaz(true); sureGoster();
  ton(260, .15, "triangle", .04);
  cekim("olay", "tekrar");
}
function kaldiginYerden() {
  const r = ruya; if (!r || !r.gun || kayit.can <= 0) return;   // can yalnız bugünün rüyalarında (kayda yazmayan kiplerde yok)
  kayit.can--; kaydet(); canGoster("azaldi"); cekim("olay", "canKullan");
  r.modul.devam(); r.kalan = Math.max(r.kalan, r.sure * .6); r.faz = "oyun"; kediTepki(null);
  goster("kart", false); kartTur = null;
  ipucuGoster(t("can.harca", { n: kayit.can }), 2.2);
  ton(660, .2, "sine", .05); ton(880, .3, "sine", .04, .1); titre([15, 25, 15]);
}
function kazandi() {
  ruya.faz = "bitis"; ruya.kutlama = 0; ogretici = null; sonDagilan = { k: "", n: 0 };
  kediTepki([["kutla", null]]);   // kedi sevinir: ^ ^ gözler, sıçrama, yıldızlar (odaya dönene ya da yenileyene dek)
  sesKazan(); titre([20, 50, 20]);
  if (document.documentElement.classList.contains("ck-az-hareket")) parcacikEkle(parcaciklar, 200, 360, "255,214,110", 6, 0, 1.3, "yildiz");   // azaltılmış hareket: 6 durağan yıldız
  else parcacikEkle(parcaciklar, 200, 360, "255,214,110", 26, 160, 1.3, "yildiz");
}
function sonucGoster() {
  const r = ruya;
  // üçüncü yıldız: mantık rüyalarında hamle/deneme hedefi (önce düşün), ötekilerde çabukluk
  const ucuncu = !r.ipucu && (typeof r.modul.hamleYildizi === "function" ? r.modul.hamleYildizi() : r.kalan / r.sure >= .35);
  const y = 1 + (r.hata ? 0 : 1) + (ucuncu ? 1 : 0);
  r.faz = "sonuc"; r.yildiz = y;
  if (demo) { demo.ruyaBitti(y); return; }
  // kayda (uykucu-v1) yazmayan kipler: sonuç yalnız çekirdeğe gider (uykucu-cekim-v1)
  if (r.gunluk) { const ck = cekim("gunlukBitti", r, y) || {}; kartGoster("sonuc", { y, gunluk: true, seriYeni: !!ck.seriYeni }); return; }   // Ay Rüyası
  if (r.misafir) { cekim("misafirBitti", r, y); kartGoster("sonuc", { y, misafir: true }); return; }   // arkadaştan gelen bölüm
  if (!r.gun) { cekim("aniBitti"); kartGoster("sonuc", { y, ani: true }); return; }   // anı rüyası: kayda yazılmaz
  const g = r.gun, sk = g.r[r.i], ilk = sk.y === 0, onceY = sk.y, mesaj = [];
  sk.y = Math.max(sk.y, y);
  if (ilk) {
    if (!r.hata) { kayit.seri++; if (kayit.seri % 3 === 0) mesaj.push(canEkle(1) ? t("can.seri") : t("can.dolu")); }
    if (g.r.every(x => x.y > 0)) {
      g.b = true; yeniUyanis = true;
      if (!g.o && g.r.every(x => !x.h)) { g.o = true; mesaj.push(canEkle(2) ? t("can.kusursuz") : t("can.dolu")); }
    }
  }
  kaydet();
  const ck = cekim("bitti", r, y, onceY, ilk) || {};   // albüm, rozet, sandık sayaçları (uykucu-cekim-v1)
  kartGoster("sonuc", { y, mesaj, ilk, bolgeSonu: ck.bolge != null ? ck.bolge : null });
}
function dagildi(sebep) {
  const r = ruya; r.faz = "dagildi"; r.hata = true; ogretici = null;
  sesDagildi(); titre([40, 40, 80]);
  kediTepki([["uzgun", .8], ["mutlu", 1.8]]);   // önce üzgün, sonra cesaret veren gülümseme
  const dk = r.tur + ":" + (r.gunluk || r.misafir || r.i);
  if (!demo) sonDagilan = sonDagilan.k === dk ? { k: dk, n: sonDagilan.n + 1 } : { k: dk, n: 1 };
  if (demo) { demo.dagildi(sebep); return; }
  if (!r.tekrar && r.gun) { if (r.gun.r[r.i].y === 0) r.gun.r[r.i].h = true; kayit.seri = 0; kaydet(); }
  kartGoster("dagildi", { sebep });
  if (sonDagilan.n >= 2) setTimeout(() => { if (ruya === r && r.faz === "dagildi") maskotSoyle(t("cek.nefes"), 5.5); }, 1300);   // aynı rüya arka arkaya 2 kez dağıldı: maskot cesaret verir
}

// ---------- Kart (rüya girişi / sonuç / dağıldı) ----------
function kartPortre(ifadeFn) {
  const ik = $("kart-ikon"); ik.textContent = ""; ik.classList.add("portre-kutu");
  ik.appendChild(kediPortre(88, ifadeFn));
}
function kartGoster(tur, v) { kartTur = tur; kartVeri = v || {}; kartYaz(); goster("kart", true); }
// Sonuç kartının altındaki ince şerit: "🗺️ Yün Ormanı 12/20 · 🎁 4 ⭐ kaldı". Tek satıra sığmazsa sandık kısmı bırakılır.
function kartSerit(s) {
  const e = $("kart-serit"); if (!e) return;
  e.textContent = s ? s.join(" · ") : ""; goster("kart-serit", !!s); e.classList.remove("sar");
  if (s) requestAnimationFrame(() => {
    if (e.scrollWidth > e.clientWidth + .5) e.textContent = s[0];
    if (e.scrollWidth > e.clientWidth + .5) e.classList.add("sar");
  });
}
function dugme(metin, sinif, f) { const b = document.createElement("button"); b.type = "button"; b.className = sinif; b.textContent = metin; b.onclick = () => { sesBaslat(); f(); }; return b; }
function kartYaz() {
  const r = ruya; if (!r || !kartTur) return;
  const dk = $("kart-dugmeler"), yz = $("yildizlar"); dk.innerHTML = ""; yz.innerHTML = "";
  const ay = DIL === "ar" ? "، " : " · ";   // ar: "·" Arapça rakamın yanında sıfıra (٠) benzer
  // kışın giriş kartının üst satırında ❄️ (tasarım § 2.6.1); kendi simgesi olan Ay Rüyası (🌙) ve arkadaş bölümünde (🤝) iki simge yan yana gelmesin
  const kar = kartTur === "giris" && !r.gunluk && !r.misafir && typeof mevsimDurumu === "function" && mevsimDurumu().ad === "kis" ? "❄️ " : "";
  $("kart-ust").textContent = kar + (r.gunluk ? (r.gunluk.slice(5) === "01-01" ? t("cek.yilbasi") : "🌙 " + t("cek.ayRuyasi") + ay + tarihHaftaGunlu(r.gunluk))
    : r.misafir ? t("cek.misafirUst", { n: r.misafir })
    : r.ani ? (r.ani.ani ? t("cek.aniUst", { tarih: tarihYaz(r.ani.ani) }) : t("cek.ani")) : t("ui.ruyaNo", { n: r.i + 1 }) + ay + tarihYaz(gunAnahtar));
  kartSerit(kartTur === "sonuc" && kartVeri.bolgeSonu == null ? cekim("serit", r) : null);
  $("kart-ikon").textContent = RUYALAR[r.tur].ikon;
  $("kart-ikon").classList.remove("portre-kutu");
  const kr = $("kart-rozet"), rozetVar = kartTur === "giris" && !!r.rozet;   // rozet giriş kartında: başlamadan önce görülsün
  kr.textContent = rozetVar ? t(r.rozet) : ""; kr.classList.toggle("cok", r.rozet === "zr.cokZor"); goster("kart-rozet", rozetVar);
  if (kartTur === "giris") {
    $("kart-baslik").textContent = t("r." + r.tur + ".ad");
    $("kart-metin").textContent = r.modul.nasil() + (r.ani ? "\n" + t("cek.aniNot") : r.misafir ? "\n" + t("cek.misafirNot") : "");
    if (r.tekrar) yildizlarYaz(r.gun.r[r.i].y, false);
    else if (r.gunluk) { const s = cekim("gunlukSonuc", r.gunluk); if (s) yildizlarYaz(s.yildiz, false); }   // bugünün en iyisi
    dk.appendChild(dugme(t("ui.baslaDugme"), "birincil", ruyaBaslat));
  } else if (kartTur === "sonuc") {
    const y = kartVeri.y;
    $("kart-baslik").textContent = y === 3 ? t("ui.kusursuz") : t("ui.ruyaTamam");
    yildizlarYaz(y, !kartVeri.animYok);
    kartPortre(g => g < 2.6 ? "kutla" : "mutlu");   // kazanma: kedi kutlar, sonra gülümser (tasarım § 1.1.5)
    const sira2 = () => { const a = document.createElement("div"); a.className = "kart-sira"; dk.appendChild(a); return a; };
    if (r.gunluk) {   // Ay Rüyası sonucu (tasarım § 2.1.3): hamle (en az) · ipucu · süre, seri; birincil paylaş
      $("kart-baslik").textContent = t("cek.ayTamam");
      const m = r.modul, sn = Math.max(0, Math.round(m.sure - r.kalan)), l = [];
      if (m.hamle > 0) l.push(r.tur === "sifre" ? "🔍 " + t("cek.deneme", { n: m.hamle }) : "👣 " + (Number.isFinite(m.enAz) && m.enAz > 0 ? t("cek.hamleEnAz", { n: m.hamle, m: m.enAz }) : m.hamle));
      l.push("💡 " + (r.ipucu ? 1 : 0), "⏱ " + Math.floor(sn / 60) + ":" + String(sn % 60).padStart(2, "0"));
      const sr = cekim("seri"), satir = [l.join(" · ")];
      if (sr) satir.push("🔥 " + Cekicilik.metin("seri") + ": " + sr.uzunluk);
      if (kartVeri.seriYeni) satir.push(t("cek.seriYeni"));
      $("kart-metin").textContent = satir.join("\n");
      dk.appendChild(dugme(t("cek.sonucPaylas"), "birincil", () => cekim("gunlukPaylas", r.gunluk)));
      const alt = sira2();
      alt.appendChild(dugme("⟲ " + t("ui.tekrar"), "ikincil", () => ruyaAc(-1, r.ozel)));
      alt.appendChild(dugme(t("ui.odaya"), "ikincil", odayaGit));
      return;
    }
    if (r.misafir) {   // arkadaştan gelen bölüm: kayda yazılmadı
      $("kart-metin").textContent = t("cek.misafirNot");
      dk.appendChild(dugme(t("ui.odaya"), "birincil", odayaGit));
      sira2().appendChild(dugme("⟲ " + t("ui.tekrar"), "ikincil", () => ruyaAc(-1, r.ozel)));
      return;
    }
    if (!r.gun) {   // anı rüyası sonucu
      $("kart-metin").textContent = t("cek.aniNot");
      dk.appendChild(dugme(t("ui.odaya"), "birincil", odayaGit));
      const alt = document.createElement("div"); alt.className = "kart-sira";
      alt.appendChild(dugme("⟲ " + t("ui.tekrar"), "ikincil", () => ruyaAc(r.i, r.ozel)));
      dk.appendChild(alt);
      return;
    }
    if (kartVeri.bolgeSonu != null) {   // bölgenin son rüyası: önce bölge sonu sahnesi
      $("kart-metin").textContent = (kartVeri.mesaj || []).join("\n");
      dk.appendChild(dugme(t("cek.bolgeTamamla"), "birincil", () => cekim("bolgeSahnesi", kartVeri.bolgeSonu)));
      return;
    }
    const m = (kartVeri.mesaj || []).slice();
    if (r.gun.b && kartVeri.ilk && yeniUyanis) m.unshift(t("ui.gunBitti"));
    $("kart-metin").textContent = m.join("\n");
    const sira = siradakiRuya(), gunDegisti = tarihAnahtar() !== gunTarih(gunAnahtar);
    if (!gunDegisti && r.gun.b && yeniUyanis) dk.appendChild(dugme("☀️ " + t("ui.uyandir"), "birincil", odayaGit));
    else if (!gunDegisti && sira >= 0) dk.appendChild(dugme(t("ui.sonrakiRuya") + " ▶", "birincil", () => ruyaAc(sira)));
    const alt = document.createElement("div"); alt.className = "kart-sira";
    if (!gunDegisti) alt.appendChild(dugme("⟲ " + t("ui.tekrar"), "ikincil", () => ruyaAc(r.i)));
    // 🤝 Arkadaşına gönder (44×44 simge düğme): bağlantı ?bolum=N, arkadaşta aynı rüyayı açar (tasarım § 2.4.4)
    const no = cekim("ruyaNo", r);
    if (no) {
      const ad = Cekicilik.metin("arkadasaGonder"), b = dugme("🤝", "ikincil simge", () => cekim("bolumGonder", no));
      b.setAttribute("aria-label", ad); b.title = ad; alt.appendChild(b);
    }
    alt.appendChild(dugme(t("ui.odaya"), "ikincil", odayaGit));
    dk.appendChild(alt);
  } else if (kartTur === "dagildi") {
    kartPortre(g => g < .8 ? "uzgun" : "mutlu");   // dağılma: önce üzgün, 0,8 sn sonra gülümseyen cesaret
    $("kart-baslik").textContent = t("ui.dagildi");
    const s = kartVeri.sebep, neden = s === "dustu" ? t("cek.dustu", { ad: kediAdi() }) : s === "kacti" ? t("ui.sebepKacti") : s === "deneme" ? t("ui.sebepDeneme") : t("ui.sebepSure", { ad: kediAdi() });
    const canSor = kayit.can > 0 && !!r.gun;   // anı rüyasında can harcanmaz: yalnız baştan
    $("kart-metin").textContent = neden + "\n" + t("cek.olsun", { ad: kediAdi() }) + (r.gun ? "\n" + (canSor ? t("can.soru", { n: kayit.can }) : t("can.yok")) : "");
    if (canSor) dk.appendChild(dugme(t("can.devam"), "birincil", kaldiginYerden));
    dk.appendChild(dugme("⟲ " + t("ui.bastanBasla"), canSor ? "ikincil" : "birincil", ruyaYenile));
  }
}
function yildizlarYaz(y, anim) {
  const yz = $("yildizlar"); yz.innerHTML = "";
  const ad = [t("ui.yildizBitti"), t("ui.yildizDusmeden"), t(ruya && ruya.modul.yildizEtiket ? ruya.modul.yildizEtiket : "ui.yildizCabuk")];
  for (let i = 0; i < 3; i++) {
    const s = document.createElement("span"); s.className = "yildiz" + (i < y ? " dolu" : "") + (anim ? " anim" : "");
    s.style.animationDelay = (.12 + i * .22) + "s";
    s.innerHTML = "★<small></small>"; s.querySelector("small").textContent = ad[i];
    yz.appendChild(s);
    if (anim && i < y) ton(PENTA[5 + i * 2], .4, "sine", .05, .12 + i * .22);
  }
}

// ---------- Döngü ----------
function ruyaIlerle(dt) {
  const r = ruya;
  if (r.faz === "oyun") {
    if (dilListeAcikMi() || (typeof ayarAcikMi === "function" && ayarAcikMi()) || document.querySelector('.ck-kok [aria-modal="true"]')) return;   // menü / çekirdek penceresi (mola, öğretmen ekranı...) açıkken rüya durur
    const once = r.kalan;
    if (!demo) r.kalan -= dt;
    r.modul.guncelle(dt);
    if (ogretici) { ogretici.t += dt; if (ogretici.t > 4.4) ogretici = null; }
    if (Math.ceil(once) !== Math.ceil(r.kalan) && r.kalan < 5.5 && r.kalan > 0) { ton(r.kalan < 2.5 ? 880 : 700, .06, "sine", .025); titre(6); }
    if (r.modul.bitti) kazandi();
    else if (r.modul.basarisiz) dagildi(r.modul.basarisiz);
    else if (r.kalan <= 0) { r.kalan = 0; r.modul.basarisiz = "sure"; dagildi("sure"); }
    sureGoster(); bilgiYaz();
  } else if (r.faz === "bitis") {
    r.modul.guncelle(dt); r.kutlama += dt; bilgiYaz();
    if (r.kutlama > 1.25) sonucGoster();
  } else if (r.faz === "sonuc" || r.faz === "dagildi") {
    r.modul.guncelle(dt * .25);   // arka planda yavaşça kıpırdasın
  }
}
let sonGunBak = 0;
function gunKontrol() {
  if (zaman - sonGunBak < 1) return;
  sonGunBak = zaman;
  if (!gun || demo) return;
  if (tarihAnahtar() !== gunTarih(gunAnahtar) && (durum === "oda" || durum === "giris" || durum === "album")) {
    gunHazirla(); odaArayuz();
    if (durum === "album") albumDoldur();
    if (durum === "oda") ipucuGoster(t("ui.yeniGun"), 3);
  } else if (durum === "oda") ustYaz();
}
function ogreticiCiz(c) {
  const h = ogretici.h, tt = ogretici.t, a = Math.min(1, tt * 3, (4.4 - tt) * 2);
  if (h.tur === "dokun") {
    const u = tt % 1.1, bas = u > .35 && u < .6;
    if (bas) { c.strokeStyle = `rgba(255,255,255,${.6 * a})`; c.lineWidth = 3; c.beginPath(); c.arc(h.p.x, h.p.y, 18 + (u - .35) * 60, 0, 6.28); c.stroke(); }
    elCiz(c, h.p.x, h.p.y + (bas ? 0 : -6), bas, a * .9);
  } else {
    const u = (tt % 1.9) / 1.9;
    const e = yumusak((u - .2) / .55), x = lerp(h.a.x, h.b.x, e), y = lerp(h.a.y, h.b.y, e);
    if (u > .18 && u < .8) { c.strokeStyle = `rgba(255,255,255,${.45 * a})`; c.lineWidth = 3; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(h.a.x, h.a.y); c.lineTo(x, y); c.stroke(); c.setLineDash([]); }
    elCiz(c, x, y, u > .15 && u < .8, a * .9 * (u < .9 ? 1 : (1 - u) * 10));
  }
}
function ciz() {
  const c = ctx;
  c.setTransform(dpr * olcek, 0, 0, dpr * olcek, dpr * ofsX, dpr * ofsY);
  c.fillStyle = "#1d1838"; c.fillRect(GORUNUR.x0 - 2, GORUNUR.y0 - 2, GORUNUR.x1 - GORUNUR.x0 + 4, GORUNUR.y1 - GORUNUR.y0 + 4);
  c.textAlign = "center"; c.direction = "ltr";
  if (durum === "ruya" && ruya) {
    ruya.modul.ciz(c, ERISIM.az ? 0 : zaman);
    ruyaHaresi(c, "255,244,252", .32);
    if (ogretici) ogreticiCiz(c);
    kediKonuk(c);   // kedisiz rüyada (yün) kazanınca alttan küçük bir kedi başı uzanır
    parcacikCiz(c, parcaciklar);
  } else odaCiz(c, ERISIM.az ? 0 : zaman);
  cekim("ciz", c);   // bölge sonu sahnesi (tam ekran)
  halkalarCiz(c, sonDt);
  dalisCiz(c, sonDt);
  if (demo) demo.ciz(c);
  if (gecis > 0) { c.fillStyle = `rgba(255,248,255,${gecis})`; c.fillRect(GORUNUR.x0, GORUNUR.y0, GORUNUR.x1 - GORUNUR.x0, GORUNUR.y1 - GORUNUR.y0); }
}
let onceki = performance.now();
function dongu(simdi) {
  const dt = Math.min(.05, Math.max(0, (simdi - onceki) / 1000)); onceki = simdi; zaman += dt;
  if (ipucuZaman > 0) { ipucuZaman -= dt; if (ipucuZaman <= 0) goster("ipucu", false); }
  parcacikIlerle(parcaciklar, dt, ERISIM.az ? 0 : 50);
  if (gecis > 0) gecis = Math.max(0, gecis - dt * (ERISIM.az ? 6.7 : 1.5));   // azaltılmış hareket: parlama ~150 ms
  if (uyanis > 0 && uyanis < 1) { const once = uyanis; uyanis = Math.min(1, uyanis + dt / 2.6); if (once <= .5 && uyanis > .5) ustYaz(); }
  gunKontrol();
  if (demo) demo.guncelle(dt);
  if (durum === "ruya" && ruya) ruyaIlerle(dt);
  cekim("ilerle", dt);
  sonDt = dt;
  if (durum !== "ruya" && kediTepkiDurum && kediTepkiDurum.adimlar[kediTepkiDurum.adimlar.length - 1][1] == null) kediTepki(null);   // süresiz sevinç yalnız rüyada kalır (örnek oynanıştan sonra odada kalmasın)
  try { ciz(); } catch (e) { console.error(e); }
  try { portrelerCiz(); logoCiz(); } catch (e) { console.error(e); }
  requestAnimationFrame(dongu);
}

// ---------- Girdi ----------
let isaretci = null;
function dunyaKoord(e) { const r = tuval.getBoundingClientRect(); return { x: (e.clientX - r.left - ofsX) / olcek, y: (e.clientY - r.top - ofsY) / olcek }; }
tuval.addEventListener("pointerdown", e => {
  sesBaslat();
  if (demo || isaretci !== null) return;
  if (durum === "ruya" && ruya && ruya.faz === "oyun") halkaEkle(dunyaKoord(e));   // dokunma halkası (odada odaTikla ekler)
  if (cekim("dokun")) return;   // bölge sonu sahnesine dokunmak onu atlar
  const p = dunyaKoord(e);
  if (durum === "oda") { odaTikla(p); return; }
  if (durum === "ruya" && ruya && ruya.faz === "oyun") {
    isaretci = e.pointerId; ogretici = null;
    try { tuval.setPointerCapture(e.pointerId); } catch (x) {}
    ruya.modul.bas(p);
  }
});
tuval.addEventListener("pointermove", e => { if (demo || e.pointerId !== isaretci) return; if (durum === "ruya" && ruya && ruya.faz === "oyun") ruya.modul.surukle(dunyaKoord(e)); });
function birakOlay(e) {
  if (e.pointerId !== isaretci) return;
  isaretci = null;
  if (!demo && durum === "ruya" && ruya) ruya.modul.birak(dunyaKoord(e));
}
tuval.addEventListener("pointerup", birakOlay);
tuval.addEventListener("pointercancel", birakOlay);

// ---------- Düğmeler ----------
$("b-basla").onclick = () => { sesBaslat(); adGirisKaydet(); odayaGit(); };
$("b-sonraki").onclick = () => { if (gun && gun.b) { sesBaslat(); if (cekim("ayBekliyor")) cekim("ayAc"); else yeniSeri(); return; } const s = siradakiRuya(); if (s >= 0) ruyaAc(s); };
$("b-paylas").onclick = () => sayfaPaylas(gunAnahtar);
$("b-album").onclick = () => albumAc("oda");
$("b-giris-album").onclick = () => { sesBaslat(); adGirisKaydet(); albumAc("giris"); };
$("b-album-kapat").onclick = albumKapat;
$("b-album-cek").onclick = () => { sesBaslat(); if (typeof Cekicilik !== "undefined") Cekicilik.ac("album"); };
$("b-geri").onclick = () => { if (demo) { window.ornekOynanisKapat(); return; } if (durum === "ruya") odayaGit(); };
$("b-ipucu").onclick = () => {
  const r = ruya; if (!r || r.faz !== "oyun" || demo) return;
  if (r.modul.ipucu()) {
    r.ipucu = true; ogretici = null; ton(988, .12, "sine", .04); ton(1318, .16, "sine", .03, .07);
    const m = r.modul.ipucuMetni ? r.modul.ipucuMetni() : t("r." + r.tur + ".ipucu");
    if (m && m !== "r." + r.tur + ".ipucu") ipucuGoster("💡 " + m, 2.6);
    cekim("olay", "ipucu");
  } else ton(300, .08, "triangle", .03);
};
$("b-bastan").onclick = () => { if (ruya && !demo && (ruya.faz === "oyun" || ruya.faz === "dagildi")) ruyaYenile(); };
$("b-ses").onclick = () => { sesBaslat(); sesAyarla(!kayit.ses); };
$("b-dil").onclick = dilListeAc;
// oyuncak sandık ve duvardaki çerçeve: tuvalin üstündeki görünmez düğmeler (klavye ve ekran okuyucu için de)
$("b-sandik-oda").onclick = () => cekim("sandikDokun");
$("b-cerceve").onclick = () => { sesBaslat(); albumAc("oda"); };
$("b-ay").onclick = () => cekim("ayDokun");
document.addEventListener("keydown", e => {   // Esc: Rüya Defteri kapanır (üstte çekirdek penceresi yoksa)
  if (e.key === "Escape" && !e.defaultPrevented && durum === "album" && !document.querySelector(".ck-kok .ck-pencere, .ck-kok .ck-sayfa")) albumKapat();
});
// klavye ile oynama (erişilebilirlik): yastıkta 1–3, şifrede 1–6 / Backspace / Enter (modülün tus(k) işlevi)
document.addEventListener("keydown", e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || demo || durum !== "ruya" || !ruya || ruya.faz !== "oyun" || typeof ruya.modul.tus !== "function") return;
  const h = e.target && e.target.tagName;
  if (h === "INPUT" || h === "TEXTAREA" || h === "SELECT" || h === "BUTTON" && (e.key === "Enter" || e.key === " ")) return;
  if (document.querySelector('.ck-kok [aria-modal="true"]') || (typeof ayarAcikMi === "function" && ayarAcikMi()) || dilListeAcikMi()) return;
  if (ruya.modul.tus(e.key)) { e.preventDefault(); sesBaslat(); }
});
$("b-ayar").onclick = () => ayarlarAc();
$("b-ayarlar").onclick = () => { adGirisKaydet(); ayarlarAc(); };
// giriş ekranındaki ad kutusu (ilk açılışta kediye ad verilir; sonra da değiştirilebilir)
const adGiris = $("ad-giris");
function adGirisKaydet() { const v = adGiris.value.trim().slice(0, 24); if (v !== kayit.ad) { kayit.ad = v; kaydet(); } }
adGiris.addEventListener("input", adGirisKaydet);
adGiris.addEventListener("keydown", e => { if (e.key === "Enter") adGiris.blur(); });
// odada başlığa dokun → kedinin adını değiştir
$("baslik").onclick = () => {
  if (durum !== "oda") return;
  const b = $("baslik"); if (b.querySelector("input")) return;
  const g = document.createElement("input");
  g.type = "text"; g.maxLength = 24; g.value = kayit.ad; g.placeholder = t("ui.adYer"); g.className = "ad-kutu";
  b.textContent = ""; b.appendChild(g); g.focus();
  let bitti = false;
  const bitir = () => { if (bitti) return; bitti = true; kayit.ad = g.value.trim().slice(0, 24); kaydet(); adGiris.value = kayit.ad; b.textContent = ""; ustYaz(); };
  g.onblur = bitir;
  g.onkeydown = e => { if (e.key === "Enter") bitir(); if (e.key === "Escape") { g.value = kayit.ad; bitir(); } };
};
document.addEventListener("visibilitychange", () => {
  if (!ses) return;
  if (document.hidden) ses.suspend().catch(() => {}); else ses.resume().catch(() => {});
});

// Dil değişince ekrandaki dinamik metinleri yerinde yenile (dil/dil.js çağırır; sayfa yenilenmez)
function metinleriYenile() {
  canGoster(); sesDugme();
  if (gun) odaArayuz();
  if (ruya && durum === "ruya") { ustYaz(); bilgiYaz(true); }
  if (kartTur) kartYaz();
  if (durum === "album") albumDoldur();
  if (typeof ayarlarYenile === "function") ayarlarYenile();
  if (demo && demo.dilDegisti) demo.dilDegisti();
  cekim("dilDegisti");
}

// ---------- Başlangıç ----------
gunHazirla();
cekim("kur");   // çekicilik: harita, sandık, albüm, rozetler (yalnız uykucu-cekim-v1'e yazar)
adGiris.value = kayit.ad;
canGoster(); sesDugme();
requestAnimationFrame(dongu);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
