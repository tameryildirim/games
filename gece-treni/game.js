"use strict";
// Gece Treni — yolcuları isteklerine göre yerleştir, hikâyelerini ilerlet.

// ---------- Yardımcılar ----------
const $ = id => document.getElementById(id);
function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const karistir = (l, r) => { for (let i = l.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const sec = (l, r) => l[(r() * l.length) | 0];
const adi = id => t(`k.${id}.ad`);
const kisa = id => t(`k.${id}.kisa`);   // etiketler ve jetonlar için
const ozellik = id => t(`k.${id}.oz`);
const adV = id => { const ad = kisa(id); return { ad, adIn: ekIn(ad), adDen: ekDen(ad) }; };   // dil kalıpları için (tr: {adIn}, {adDen})
// Türkçe ek: "Rıza'nın", "Selim'in" gibi
function ekIn(ad) {
  const son = ad.replace(/[^a-zçğıöşüâ]/gi, "").slice(-1).toLowerCase();
  const sesli = "aeıioöuüâ"; const sonSesli = [...ad.toLowerCase()].reverse().find(h => sesli.includes(h)) || "e";
  const uyum = { a: "ı", ı: "ı", â: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }[sonSesli];
  return sesli.includes(son) ? `${ad}'n${uyum}n` : `${ad}'${uyum}n`;
}
function ekDen(ad) {
  const sesli = "aeıioöuüâ"; const sonSesli = [...ad.toLowerCase()].reverse().find(h => sesli.includes(h)) || "e";
  const ince = "eiöü".includes(sonSesli);
  const son = ad.slice(-1).toLowerCase(); const sert = "fstkçşhp".includes(son);
  return `${ad}'${sert ? "t" : "d"}${ince ? "en" : "an"}`;
}

// ---------- Kayıt ----------
const KAYIT = "gece-treni-v1";
let kayit = { seviye: 1, hikaye: {}, tanisilan: [], ses: true, ipucu: {} };
try { const k = JSON.parse(localStorage.getItem(KAYIT)); if (k && k.seviye) kayit = Object.assign(kayit, k); } catch (e) {}
const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (e) {} };
const kayitVardi = (() => { try { return localStorage.getItem(KAYIT) != null; } catch (e) { return false; } })();

// ---------- Ek kayıt (gece-treni-ek-v1) ----------
// Çekirdeğin (gece-treni-cekim-v1) tutmadığı oyuna özgü yeni veri: bölüm başına KAZANILAN yıldız ({ "5": 3 }, yalnız 1–3),
// Defter set ödülleri. Ana kayda (gece-treni-v1) hiçbir yeni alan eklenmez. Yüklerken YAZILMAZ; ilk anlamlı olayda yazılır.
// Bozuk veride çökmez: bozuk ham metin bir kez "gece-treni-ek-v1-bozuk" anahtarına saklanır. Bilinmeyen alanlar korunur.
const EK_ANAHTAR = "gece-treni-ek-v1";
let ekVeri = { v: 1, yildiz: {}, setOdul: [] }, ekBozuk = null;
function ekTemizle(o) {
  const e = { v: 1, yildiz: {}, setOdul: [] };
  Object.keys(o).forEach(k => { if (!["__proto__", "constructor", "prototype", "v", "yildiz", "setOdul"].includes(k)) e[k] = o[k]; });
  if (o.yildiz && typeof o.yildiz === "object") Object.keys(o.yildiz).forEach(k => {
    const n = Math.floor(Number(o.yildiz[k]));
    if (/^\d{1,7}$/.test(k) && +k >= 1 && n >= 1 && n <= 3) e.yildiz[k] = n;
  });
  if (Array.isArray(o.setOdul)) e.setOdul = [...new Set(o.setOdul.filter(x => typeof x === "string" && x.length < 40))];
  return e;
}
try {
  const ham = localStorage.getItem(EK_ANAHTAR);
  if (ham != null && ham !== "") {
    let o = null; try { o = JSON.parse(ham); } catch (e) {}
    if (o && typeof o === "object" && !Array.isArray(o)) ekVeri = ekTemizle(o); else ekBozuk = String(ham).slice(0, 200000);
  }
} catch (e) {}
function ekKaydet() {
  try {
    if (ekBozuk != null) { if (localStorage.getItem(EK_ANAHTAR + "-bozuk") == null) localStorage.setItem(EK_ANAHTAR + "-bozuk", ekBozuk); ekBozuk = null; }
    localStorage.setItem(EK_ANAHTAR, JSON.stringify(ekVeri));
  } catch (e) {}
}
// Kazanılan yıldız: ek kayıttaki değer; seviyeden küçük olup kaydı olmayan bölüm "geçmiş sefer: 1 ⭐" sayılır (kayda yazılmaz).
const yildizAl = no => ekVeri.yildiz[no] || (no < kayit.seviye ? 1 : 0);

// ---------- Ses ----------
let ses = null;
function sesBaslat() { if (ses) return; try { ses = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
function ton(f, sure = .2, tur = "sine", h = .08, gec = 0) {
  if (!ses || !kayit.ses) return; const t = ses.currentTime + gec;
  const o = ses.createOscillator(), g = ses.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(h, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
  o.connect(g).connect(ses.destination); o.start(t); o.stop(t + sure + .05);
}
function tak(gec = 0, h = .05) {   // ray sesi
  if (!ses || !kayit.ses) return; const t = ses.currentTime + gec;
  const n = ses.createBufferSource(), b = ses.createBuffer(1, ses.sampleRate * .06, ses.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
  const f = ses.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 520;
  const g = ses.createGain(); g.gain.value = h; n.buffer = b; n.connect(f).connect(g).connect(ses.destination); n.start(t);
}
// Aşama 4: pentatonik sesler (523 · 587 · 659 · 784 · 880 Hz), hepsi ≤ 0,06 düzeyinde. Az harekette tıkırtı ve parıltı susar, temel sesler kalır.
const PENTA = [523, 587, 659, 784, 880];
const sesAz = () => { try { return azHareketMi(); } catch (e) { return false; } };
const sesYerles = () => { tak(0, .07); ton(1200, .04, "triangle", .04); };   // bilet zımbası "çıt"
const sesMutlu = () => { const n = bolum ? Math.max(1, bolum.yolcular.filter(mutluMu).length) : 1; ton(PENTA[(n - 1) % 5] * (n > 5 ? 2 : 1), .22, "sine", .055); };   // mutlu yolcu sayısı kadar bir basamak: vagon dolarken ezgi kurulur
const sesHata = () => { ton(330, .12, "sine", .05); ton(262, .14, "sine", .05, .12); };   // yumuşak iki notalı "hı-hı"
function sesMirla() {   // Pamuk mırlaması: alçak geçişli gürültü, 300 ms, çok hafif
  if (!ses || !kayit.ses) return; const t = ses.currentTime;
  const n = ses.createBufferSource(), b = ses.createBuffer(1, ses.sampleRate * .32, ses.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i / ses.sampleRate * 2 * Math.PI * 22)) * Math.sin(Math.PI * i / d.length);
  const f = ses.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 180; const g = ses.createGain(); g.gain.value = .22; n.buffer = b; n.connect(f).connect(g).connect(ses.destination); n.start(t);
}
// Takılı süsler (yuva → süs kimliği): cekim.js çekirdeğin susDegisti geri çağrısıyla günceller; oyun görünümü buna bakar.
let takiliSus = {};
function sesDuduk() {
  [0, .35].forEach(g => { ton(587, .3, "sawtooth", .03, g); ton(740, .3, "sawtooth", .025, g); }); ton(880, .5, "sine", .05, .8);
  if (takiliSus.boyun === "duduk") { ton(1047, .45, "sine", .045, 1.25); ton(1319, .6, "sine", .035, 1.5); }   // 🎺 Altın düdük: üçüncü nota
  if (typeof gtMevsim === "function" && gtMevsim().yilbasi) [0, 1, 2].forEach(i => ton([1568, 1760, 2093][i], .14, "sine", .018, 1.9 + i * .11));   // yılbaşı çıngırağı
}
const titre = d => { try { navigator.vibrate && navigator.vibrate(d); } catch (e) {} };

// ---------- Vagon geometrisi ----------
// koltuk no = sira*4 + sutun. Sütun 0-1 sol, 2-3 sağ (arada koridor). Sıra çiftleri (0-1, 2-3) bir masada yüz yüze oturur.
const sira = s => s >> 2, sutun = s => s & 3, bolme = s => sira(s) >> 1, taraf = s => sutun(s) >> 1;
const cam = s => sutun(s) === 0 || sutun(s) === 3;
const yanYana = (a, b) => sira(a) === sira(b) && taraf(a) === taraf(b) && a !== b;
const karsi = (a, b) => sutun(a) === sutun(b) && bolme(a) === bolme(b) && sira(a) !== sira(b);
const ayniMasa = (a, b) => bolme(a) === bolme(b) && taraf(a) === taraf(b) && a !== b;
const capraz = (a, b) => ayniMasa(a, b) && sira(a) !== sira(b) && sutun(a) !== sutun(b);
const yanKoltuk = s => (sutun(s) === 0 ? s + 1 : sutun(s) === 1 ? s - 1 : sutun(s) === 2 ? s + 1 : s - 1);

// ---------- İstek tanımları ----------
// her istek: { tur, hedef? }  yer[] : yolcu -> koltuk.  hedefli: başka bir yolcuya göre tanımlı istek.
// kontrol işlevleri yalnız koltuk numaralarına bakar; çözücü (cozumSayHizli) tablolarını bunlardan türetir.
const ISTEK = {
  cam:     { ikon: "🪟", metin: () => t("i.cam"), kontrol: (y, i, yer) => cam(yer[y]) },
  koridor: { ikon: "🚶", metin: () => t("i.koridor"), kontrol: (y, i, yer) => !cam(yer[y]) },
  yalniz:  { ikon: "🤫", metin: () => t("i.yalniz"), kontrol: (y, i, yer, dolu) => !dolu.has(yanKoltuk(yer[y])) },
  onde:    { ikon: "🚪", metin: () => t("i.onde"), kontrol: (y, i, yer) => bolme(yer[y]) === 0 },
  arkada:  { ikon: "🌙", metin: () => t("i.arkada"), kontrol: (y, i, yer) => bolme(yer[y]) === 1 },
  yaninda: { ikon: "🤝", hedefli: true, metin: i => t("i.yaninda", adV(i.hedef)), kontrol: (y, i, yer) => yer[i.hedef] != null && yanYana(yer[y], yer[i.hedef]) },
  karsi:   { ikon: "👀", hedefli: true, metin: i => t("i.karsi", adV(i.hedef)), kontrol: (y, i, yer) => yer[i.hedef] != null && karsi(yer[y], yer[i.hedef]) },
  masa:    { ikon: "☕", hedefli: true, metin: i => t("i.masa", adV(i.hedef)), kontrol: (y, i, yer) => yer[i.hedef] != null && ayniMasa(yer[y], yer[i.hedef]) },
  sag:     { ikon: "➡️", metin: () => t("i.sag"), kontrol: (y, i, yer) => taraf(yer[y]) === 1 },
  sol:     { ikon: "⬅️", metin: () => t("i.sol"), kontrol: (y, i, yer) => taraf(yer[y]) === 0 },
  ileri:   { ikon: "🚄", metin: () => t("i.ileri"), kontrol: (y, i, yer) => sira(yer[y]) % 2 === 1 },
  geri:    { ikon: "🔙", metin: () => t("i.geri"), kontrol: (y, i, yer) => sira(yer[y]) % 2 === 0 },
  capraz:  { ikon: "↘️", hedefli: true, metin: i => t("i.capraz", adV(i.hedef)), kontrol: (y, i, yer) => yer[i.hedef] != null && capraz(yer[y], yer[i.hedef]) },
  ayniTaraf: { ikon: "↔️", hedefli: true, metin: i => t("i.ayniTaraf", adV(i.hedef)), kontrol: (y, i, yer) => yer[i.hedef] != null && taraf(yer[y]) === taraf(yer[i.hedef]) },
  uzak:    { ikon: "🙅", hedefli: true, metin: i => {
      const k = KARAKTERLER[i.hedef], v = adV(i.hedef);
      if (k.horlar) return t("i.uzakHorlar", v);
      if (k.bebek) return t("i.uzakBebek", v);
      if (i.hedef === "murat") return t("i.uzakTelefon", v);
      return t("i.uzak", v);
    }, kontrol: (y, i, yer) => yer[i.hedef] != null && !ayniMasa(yer[y], yer[i.hedef]) },
  // mantık tablosu tarzı yeni istekler (yalnız sessiz vagonlarda; metinler dil/mantik.js)
  koridorKarsi: { ikon: "👋", hedefli: true, metin: i => t("i.koridorKarsi", adV(i.hedef)),   // aynı sıra, arada koridor
    kontrol: (y, i, yer) => yer[i.hedef] != null && sira(yer[y]) === sira(yer[i.hedef]) && taraf(yer[y]) !== taraf(yer[i.hedef]) },
  onunde:    { ikon: "🔼", hedefli: true, metin: i => t("i.onunde", adV(i.hedef)),    // gidiş yönüne göre daha öndeki sıra
    kontrol: (y, i, yer) => yer[i.hedef] != null && sira(yer[y]) < sira(yer[i.hedef]) },
  arkasinda: { ikon: "🔽", hedefli: true, metin: i => t("i.arkasinda", adV(i.hedef)),
    kontrol: (y, i, yer) => yer[i.hedef] != null && sira(yer[y]) > sira(yer[i.hedef]) },
  yanindaDegil: { ikon: "✋", hedefli: true, metin: i => t("i.yanindaDegil", adV(i.hedef)),
    kontrol: (y, i, yer) => yer[i.hedef] != null && !yanYana(yer[y], yer[i.hedef]) },
  karsiDegil:   { ikon: "🙈", hedefli: true, metin: i => t("i.karsiDegil", adV(i.hedef)),
    kontrol: (y, i, yer) => yer[i.hedef] != null && !karsi(yer[y], yer[i.hedef]) },
};

// ---------- Zorluk eğrisi (ortak motor: zorluk.js → ZORLUK) ----------
// Bölüm no → ZORLUK.bilgi: z (0–1, testere dişi), tur (yeni/nefes/normal/zor/cokZor), açılmış mekanikler.
// Bütün parametreler z'den türer; aynı numara hep aynı bölümdür. Ayar: z .25 ≈ eski 10. bölüm, z .55 ≈ eski tavan (25. bölüm), z .55–1 onun ötesi.
// Mekanikler bu sırayla 11, 21, 41, 61, 81 ve 111. bölümde tanıtılır; ilk 10 bölüm temel oyun
// (cam/koridor, yanı boş, ön/arka masa, yanında, karşısında, aynı masa, uzak).
// Yön istekleri sessiz vagondan önce gelir: sağ/sol ve gidiş yönü olmadan vagon ayna simetriktir, tek çözüm kurulamaz.
const MEKANIK = ["sagSolIleriGeri", "sessiz", "caprazAyniTaraf", "koridorKarsi", "onundeArkasinda", "olumsuz"];
const TUR_MEKANIK = {
  sag: "sagSolIleriGeri", sol: "sagSolIleriGeri", ileri: "sagSolIleriGeri", geri: "sagSolIleriGeri",
  capraz: "caprazAyniTaraf", ayniTaraf: "caprazAyniTaraf", koridorKarsi: "koridorKarsi",
  onunde: "onundeArkasinda", arkasinda: "onundeArkasinda", yanindaDegil: "olumsuz", karsiDegil: "olumsuz",
};
const zorlukBilgi = no => ZORLUK.bilgi(no, MEKANIK);
const turAcik = (zb, tur) => !TUR_MEKANIK[tur] || zb.acik.includes(TUR_MEKANIK[tur]);
// yolcu sayısı: z 0 → 3, .25 → 7, .55 → 11, .7 ve üstü → 12 (bütün karakterler; vagon 16 koltuk)
function yolcuSayisi(z) {
  const T = [[0, 3], [.25, 7], [.55, 11], [.7, 12]];
  let v = T[T.length - 1][1];
  for (let i = 1; i < T.length; i++) if (z <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; v = Math.round(x + (y - x) * (z - a) / (b - a)); break; }
  return Math.min(v, Object.keys(KARAKTERLER).length);
}
// ipucu üslubu: 0 doğrudan ipuçları … 1 eski tavanın üslubu … 2 (z = 1) dolaylı ve olumsuz ipuçları ağır basar
const uslup = z => Math.max(0, Math.min(2, (z - .1) / .45));

// ---------- Bölüm üretimi ----------
// Sabit üretim (Aşama 2): bölüm yalnız numarasından (ya da günlükte çekirdeğin tohumundan) üretilir; oyuncunun kaydına HİÇ bakmaz.
// Böylece "342. bölüm" her cihazda ve her profilde aynı vagondur (?bolum= bağlantısı ve Günün Seferi bunun üstüne kurulur).
// Hikâye çifti de tohumdan seçilir; hikâye ilerlemesi yalnız varışta okunur (varisGoster).
// secim (isteğe bağlı): { tohum, zb } — günlük kip: tohum = bilgi.tohum, zb = zorlukBilgi(bilgi.no) ama tur "normal".
function bolumUret(no, secim) {
  secim = secim || {};
  const r = rastgele(secim.tohum != null ? secim.tohum : no * 9973 + 31);
  // zorluk eğrisi (zorluk.js): yolcu sayısı, ipucu üslubu ve açık istek türleri motorun z'sinden ve mekaniklerinden türer
  const zb = secim.zb || zorlukBilgi(no), sessiz = zb.acik.includes("sessiz");
  const n = yolcuSayisi(zb.z);
  // sessiz vagon hep 16 koltuk (ön/arka masa ve yön istekleri tek çözüm için gerekli); geri bildirimli vagon (1–20. bölüm, en çok 6 yolcu) 8 koltuk
  const siraSayi = !sessiz && n <= 6 ? 2 : 4;
  const koltukSayi = siraSayi * 4;

  // yolcular
  const hikaye = no >= 2 && (no % 2 === 0 || no > 8) ? sec(HIKAYELER, r) : null;
  const yolcular = [];
  if (hikaye) yolcular.push(hikaye.a, hikaye.b);
  const kalan = karistir(Object.keys(KARAKTERLER).filter(k => !yolcular.includes(k)), r);
  while (yolcular.length < n) yolcular.push(kalan.pop());
  karistir(yolcular, r);

  // çözüm yerleşimi. Tanıtım bölümünde yeni ilişki isteği (ör. koridorun karşısı) en az bir çiftte doğru olmalı: değilse yeniden karıştır.
  const yeniTurler = Object.keys(TUR_MEKANIK).filter(tur => TUR_MEKANIK[tur] === zb.yeni && ISTEK[tur].hedefli);
  const kalpCifti = (a, b) => !!hikaye && (a === hikaye.a ? b === hikaye.b : a === hikaye.b && b === hikaye.a);
  let yer = {}, dolu = null;
  for (let d = 0; d < 30; d++) {
    yer = {};
    const bos = karistir([...Array(koltukSayi).keys()], r);
    if (hikaye) {
      const s = sec([...Array(koltukSayi).keys()], r), k = yanKoltuk(s);
      yer[hikaye.a] = s; yer[hikaye.b] = k;
      bos.splice(bos.indexOf(s), 1); bos.splice(bos.indexOf(k), 1);
    }
    yolcular.forEach(y => { if (yer[y] == null) yer[y] = bos.pop(); });
    dolu = new Set(Object.values(yer));
    if (!yeniTurler.length || yolcular.some(y => yolcular.some(h => h !== y && !kalpCifti(y, h) &&
      yeniTurler.some(tur => ISTEK[tur].kontrol(y, { tur, hedef: h }, yer, dolu))))) break;
  }

  // "sessiz" mekaniği açıldıktan sonra (21. bölüm) hep sessiz vagon: tek çözümlü bulmaca (aşağıdaki öğretme yolu 1–20 için)
  if (sessiz) return sessizUret({ no, r, yolcular, koltukSayi, siraSayi, yer, dolu, hikaye, zb });

  // --- istek havuzu: çözümde doğru olan bütün olgular ---
  // üslup z: 0 (kolay) → 1 (uzman). Kolayda doğrudan ipuçları (cam, yanında), zorda dolaylı ipuçları (aynı masa, uzak, çapraz).
  const z = Math.min(1, uslup(zb.z));
  const acik = tur => turAcik(zb, tur);
  const odak = tur => zb.odak && TUR_MEKANIK[tur] === zb.odak ? 1.6 : 1;   // tanıtım dişinde yeni istekler öne çıkar
  const havuz = {};
  const ciftAnahtar = (a, b) => [a, b].sort().join("|");
  const hikayeCift = hikaye ? ciftAnahtar(hikaye.a, hikaye.b) : null;
  yolcular.forEach(y => {
    const s = yer[y], l = [];
    const konum = 1.2 - .75 * z, tam = 2.2 - 1.3 * z, dolayli = .7 + 1.5 * z;
    l.push({ tur: cam(s) ? "cam" : "koridor", w: konum });
    if (!dolu.has(yanKoltuk(s))) l.push({ tur: "yalniz", w: konum + .2 });
    if (siraSayi === 4) l.push({ tur: bolme(s) === 0 ? "onde" : "arkada", w: konum * .8 });
    if (acik("sag")) { l.push({ tur: taraf(s) ? "sag" : "sol", w: konum * .7 * odak("sag") }); l.push({ tur: sira(s) % 2 ? "ileri" : "geri", w: konum * .7 * odak("ileri") }); }
    yolcular.forEach(o => {
      if (o === y || ciftAnahtar(y, o) === hikayeCift) return;
      const t = yer[o], k = KARAKTERLER[o];
      if (yanYana(s, t)) l.push({ tur: "yaninda", hedef: o, w: tam });
      if (karsi(s, t)) l.push({ tur: "karsi", hedef: o, w: tam });
      if (acik("capraz") && capraz(s, t)) l.push({ tur: "capraz", hedef: o, w: dolayli * odak("capraz") });
      if (ayniMasa(s, t)) l.push({ tur: "masa", hedef: o, w: (yanYana(s, t) || karsi(s, t)) ? dolayli * .6 : dolayli });
      if (acik("ayniTaraf") && taraf(s) === taraf(t)) l.push({ tur: "ayniTaraf", hedef: o, w: dolayli * .6 * odak("ayniTaraf") });
      if (!ayniMasa(s, t)) l.push({ tur: "uzak", hedef: o, w: (k.horlar || k.bebek || o === "murat") ? 1 + .4 * z : dolayli * .4 });
    });
    havuz[y] = l;
  });

  const istekler = {}; yolcular.forEach(y => istekler[y] = []);
  const kullanilanCift = new Set();
  const uygunlar = y => havuz[y].filter(a => !(a.hedef && kullanilanCift.has(ciftAnahtar(y, a.hedef))) &&
    !istekler[y].some(o => o.tur === a.tur && o.hedef === a.hedef));
  function agirlikliSec(l) {
    const top = l.reduce((a, b) => a + b.w, 0); let x = r() * top, j = 0;
    while (j < l.length - 1 && x > l[j].w) { x -= l[j].w; j++; }
    return l[j];
  }
  function ekle(y, a) { istekler[y].push({ tur: a.tur, hedef: a.hedef }); if (a.hedef) kullanilanCift.add(ciftAnahtar(y, a.hedef)); }
  // herkese bir istek; tanıtım bölümünde yeni mekaniğin isteği en az bir kez görünsün (öğretici balon ilk karşılaşmada çıkar)
  let yeniGoruldu = !zb.yeni;
  yolcular.forEach(y => {
    const l = uygunlar(y); if (!l.length) return;
    const yl = yeniGoruldu ? [] : l.filter(a => TUR_MEKANIK[a.tur] === zb.yeni);
    if (yl.length) yeniGoruldu = true;
    ekle(y, agirlikliSec(yl.length ? yl : l));
  });

  // hedef: olası yerleşim sayısı bu sınıra inene kadar ipucu ekle.
  // Her adımda birkaç aday ipucu denenir, sayıyı en çok düşüren seçilir (açgözlü).
  // Eşikler eski bölüm eşiklerinin (3, 6, 10, 15, 22) z karşılığı.
  const hedef = zb.z < .07 ? Infinity : zb.z < .17 ? 40 : zb.z < .25 ? 12 : zb.z < .35 ? 6 : zb.z < .49 ? 3 : 1;
  const enFazla = zb.z < .17 ? 3 : 4;
  const geom = { yolcular, koltukSayi };
  // tavanı yüksek tut: adayların farkı ancak gerçek sayılar görünürse ölçülür
  let sayi = hedef === Infinity ? -1 : cozumSay(geom, istekler, Math.max(hedef + 1, 120));
  // Her turda: olası çözümlerden bir kısmını listele, bunların en çoğunu eleyen (ama asıl çözümde doğru olan) ipucunu ekle.
  let guvenlik = 0;
  while (sayi > hedef && guvenlik++ < 40) {
    const ornekler = [];
    sayi = cozumSay(geom, istekler, Math.max(hedef + 1, 80), ornekler);
    if (sayi <= hedef) break;
    let enIyi = null, enIyiPuan = 0;
    yolcular.forEach(y => {
      if (istekler[y].length >= enFazla) return;
      uygunlar(y).forEach(a => {
        let elenen = 0;
        for (const S of ornekler) if (!ISTEK[a.tur].kontrol(y, a, S, new Set(Object.values(S)))) elenen++;
        // zorluk ağırlığı stili belirler: kolayda doğrudan, zorda dolaylı ipuçları öne çıkar
        const puan = elenen * (0.5 + a.w) + r() * 0.3;
        if (elenen > 0 && puan > enIyiPuan) { enIyiPuan = puan; enIyi = [y, a]; }
      });
    });
    if (!enIyi) {   // örnekler bir şey söylemiyorsa rastgele bir ipucu ekle
      const k = yolcular.filter(y => istekler[y].length < enFazla && uygunlar(y).length);
      if (!k.length) break;
      const y = sec(k, r); enIyi = [y, agirlikliSec(uygunlar(y))];
    }
    ekle(...enIyi);
  }
  if (hedef !== Infinity) sayi = cozumSay(geom, istekler, hedef + 1);

  return { no, yolcular, koltukSayi, siraSayi, istekler, cozum: yer, hikaye, cozumSayisi: sayi, yon: acik("sag"), z: zb.z, zTur: zb.tur };
}

// Verilen isteklerle kaç farklı yerleşim mümkün? (sınır'a ulaşınca durur)
function cozumSay(b, istekler, sinir, topla) {
  const ys = b.yolcular.slice();
  const derece = {}; ys.forEach(y => derece[y] = istekler[y].length * 2);
  ys.forEach(y => istekler[y].forEach(i => { if (i.hedef) derece[i.hedef] += 2; }));
  // ilişki zinciri boyunca ilerle: önce en bağlı yolcu, sonra ona bağlananlar
  ys.sort((a, c) => derece[c] - derece[a]);
  const hedefleyen = {}; ys.forEach(y => hedefleyen[y] = []);
  ys.forEach(y => istekler[y].forEach(i => { if (i.hedef) hedefleyen[i.hedef].push([y, i]); }));
  const yalnizlar = new Set(ys.filter(y => istekler[y].some(i => i.tur === "yalniz")));
  const yerT = {}, kimde = {}, dolu = new Set();
  let say = 0, dugum = 0; const BUTCE = 8000;

  function uygun(y) {
    const s = yerT[y];
    for (const i of istekler[y]) {
      if (i.tur === "yalniz") { if (dolu.has(yanKoltuk(s))) return false; continue; }
      if (i.hedef && yerT[i.hedef] == null) continue;
      if (!ISTEK[i.tur].kontrol(y, i, yerT, dolu)) return false;
    }
    for (const [o, i] of hedefleyen[y]) if (yerT[o] != null && !ISTEK[i.tur].kontrol(o, i, yerT, dolu)) return false;
    const kom = kimde[yanKoltuk(s)];
    if (kom && yalnizlar.has(kom)) return false;
    return true;
  }
  // tekli istekler (cam, ön masa, sağ taraf…) koltuk seçeneklerini baştan daraltır
  const alan = {};
  ys.forEach(y => {
    alan[y] = [];
    for (let s = 0; s < b.koltukSayi; s++) {
      const t = { [y]: s };
      if (istekler[y].every(i => i.hedef || i.tur === "yalniz" || ISTEK[i.tur].kontrol(y, i, t, dolu))) alan[y].push(s);
    }
  });
  const yerlesmemis = new Set(ys);
  function secenekler(y) {
    const l = [];
    for (const s of alan[y]) {
      if (dolu.has(s)) continue;
      yerT[y] = s; kimde[s] = y; dolu.add(s);
      if (uygun(y)) l.push(s);
      dolu.delete(s); delete kimde[s]; delete yerT[y];
    }
    return l;
  }
  function ara() {
    if (!yerlesmemis.size) { say++; if (topla) topla.push(Object.assign({}, yerT)); return; }
    // en az seçeneği kalan yolcuyu seç (MRV)
    let enY = null, enL = null;
    for (const y of yerlesmemis) {
      const l = secenekler(y);
      if (!enL || l.length < enL.length) { enY = y; enL = l; if (!l.length) return; }
    }
    yerlesmemis.delete(enY);
    for (const s of enL) {
      if (++dugum > BUTCE) break;
      yerT[enY] = s; kimde[s] = enY; dolu.add(s);
      ara();
      dolu.delete(s); delete kimde[s]; delete yerT[enY];
      if (say >= sinir || dugum > BUTCE) break;
    }
    yerlesmemis.add(enY);
  }
  ara();
  return dugum > BUTCE ? sinir : say;
}

// ---------- Hızlı çözücü (sessiz vagonlar) ----------
// Koltuk kümeleri bit maskesi (16 koltuk ≤ 16 bit). Her yolcunun olası koltukları bir maskedir;
// biri oturunca ileri denetim (forward checking) öbürlerinin maskelerini daraltır. Telefonda bile milisaniyeler sürer.
const BIT_SAY = (() => { const b = new Uint8Array(1 << 16); for (let i = 1; i < b.length; i++) b[i] = b[i >> 1] + (i & 1); return b; })();
const TABLOLAR = {};
// ISTEK.kontrol işlevlerinden koltuk tabloları: tek[tur] = uygun koltuklar, cift[tur][s] = (istek sahibi s'deyse) hedefin uygun koltukları
function tablo(S) {
  if (TABLOLAR[S]) return TABLOLAR[S];
  const tek = {}, cift = {}, ters = {}, bos = new Set(), yan = new Int8Array(S);
  for (let s = 0; s < S; s++) yan[s] = yanKoltuk(s);
  Object.entries(ISTEK).forEach(([tur, d]) => {
    if (tur === "yalniz") return;   // boş koltuğa bağlı: çözücüde ayrıca ele alınır
    if (!d.hedefli) { let m = 0; for (let s = 0; s < S; s++) if (d.kontrol("a", { tur }, { a: s }, bos)) m |= 1 << s; tek[tur] = m; return; }
    const c = new Int32Array(S), tr = new Int32Array(S), i = { tur, hedef: "b" };
    for (let s = 0; s < S; s++) for (let u = 0; u < S; u++) if (s !== u && d.kontrol("a", i, { a: s, b: u }, bos)) { c[s] |= 1 << u; tr[u] |= 1 << s; }
    cift[tur] = c; ters[tur] = tr;
  });
  return (TABLOLAR[S] = { tek, cift, ters, yan });
}
// Kaç yerleşim mümkün? sinir'e ulaşınca durur. topla: bulunan çözümler bu diziye eklenir (Int8Array, b.yolcular sırasıyla koltuklar).
// r verilirse koltuklar karışık sırayla denenir (örnekler çeşitlensin). ekCift: [[a, b]] → a ile b yan yana olmalı (hikâye kalbi).
// Arama bütçesi aşılırsa sinir döner (yani "tek" asla yanlışlıkla söylenmez).
function cozumSayHizli(b, istekler, sinir, topla, r, ekCift) {
  const S = b.koltukSayi, T = tablo(S), ys = b.yolcular, n = ys.length, TAM = (1 << S) - 1;
  const no = {}; ys.forEach((y, p) => no[y] = p);
  const alan = new Int32Array((n + 1) * n), yal = new Uint8Array(n), bag = ys.map(() => []);
  ys.forEach((y, p) => {
    alan[p] = TAM;
    istekler[y].forEach(i => {
      if (i.tur === "yalniz") { yal[p] = 1; return; }
      if (!ISTEK[i.tur].hedefli) { alan[p] &= T.tek[i.tur]; return; }
      const q = no[i.hedef]; if (q == null) return;
      bag[p].push(q, T.cift[i.tur]); bag[q].push(p, T.ters[i.tur]);
    });
  });
  (ekCift || []).forEach(([a, c]) => { const p = no[a], q = no[c]; bag[p].push(q, T.cift.yaninda); bag[q].push(p, T.ters.yaninda); });
  const yerS = new Int8Array(n).fill(-1);
  let say = 0, dugum = 0, dolu = 0, yalDolu = 0;
  const BUTCE = 250000;
  function ara(d) {
    if (d === n) { say++; if (topla) topla.push(yerS.slice()); return; }
    const ofs = d * n, ofs2 = ofs + n;
    let p = -1, enAz = 99;   // en az seçeneği kalan yolcu (MRV)
    for (let q = 0; q < n; q++) if (yerS[q] < 0) { const c = BIT_SAY[alan[ofs + q]]; if (c < enAz) { enAz = c; p = q; if (!c) return; } }
    const koltuklar = []; for (let m = alan[ofs + p]; m; m &= m - 1) koltuklar.push(31 - Math.clz32(m & -m));
    if (r) karistir(koltuklar, r);
    for (const s of koltuklar) {
      if (++dugum > BUTCE) return;
      const sb = 1 << s, yb = 1 << T.yan[s];
      if ((yalDolu & yb) || (yal[p] && (dolu & yb))) continue;   // "yanı boş olsun" bozulur
      let tamam = true;
      for (let q = 0; q < n; q++) {
        if (yerS[q] >= 0 || q === p) continue;
        let a = alan[ofs + q] & ~sb;
        if (yal[p] || yal[q]) a &= ~yb;   // p'nin yanı boş kalmalı / q, dolu koltuğun yanına oturamaz
        alan[ofs2 + q] = a;
      }
      const bl = bag[p];
      for (let k = 0; k < bl.length; k += 2) { const q = bl[k]; if (yerS[q] < 0) alan[ofs2 + q] &= bl[k + 1][s]; }
      for (let q = 0; q < n; q++) if (yerS[q] < 0 && q !== p && !alan[ofs2 + q]) { tamam = false; break; }
      if (!tamam) continue;
      yerS[p] = s; dolu |= sb; if (yal[p]) yalDolu |= sb;
      ara(d + 1);
      yerS[p] = -1; dolu &= ~sb; yalDolu &= ~sb;
      if (say >= sinir || dugum > BUTCE) return;
    }
  }
  ara(0);
  cozumSayHizli.dugum = dugum;   // son aramanın düğüm sayısı: bulmacanın kaç adım çıkarım/deneme istediğinin ölçüsü (aday seçiminde)
  return dugum > BUTCE ? sinir : say;
}

// ---------- Sessiz vagon üretimi ("sessiz" mekaniği, 21. bölümden itibaren) ----------
// Sudoku ilkesi: istekler + hikâye çifti yan yana birlikte TEK bir yerleşime izin verir (cozumSayHizli ile kanıtlanır).
// İstekler tek başına birkaç çözüme izin verebilir: kalbi umursamayan oyuncu başka geçerli bir yerleşimle de kalkabilir.
// Zorluk (zorluk.js z'si): yolcu sayısı bolumUret'te; burada ipucu üslubu, fazlalık ayıklama ve aday seçimi.
function sessizUret({ no, r, yolcular, koltukSayi, siraSayi, yer, dolu, hikaye, zb }) {
  const u = uslup(zb.z), z = Math.min(u, 1), w = Math.max(0, u - 1);   // z: eski ölçek (0 → 1 = eski tavan), w: eski tavanın ötesi (0 → 1)
  const ciftAnahtar = (a, b) => [a, b].sort().join("|");
  const hikayeCift = hikaye ? ciftAnahtar(hikaye.a, hikaye.b) : null;
  const ekCift = hikaye ? [[hikaye.a, hikaye.b]] : null;
  // tür ağırlıkları: kolayda doğrudan ipuçları (konum, yanında), zorda dolaylı, göreli ve olumsuz ipuçları öne çıkar
  const W = {
    cam: 1.2 - .8 * z - .25 * w, koridor: 1.2 - .8 * z - .25 * w, yalniz: 1 - .5 * z - .3 * w, onde: 1 - .6 * z - .25 * w, arkada: 1 - .6 * z - .25 * w,
    sag: .8 - .4 * z - .25 * w, sol: .8 - .4 * z - .25 * w, ileri: .8 - .4 * z - .25 * w, geri: .8 - .4 * z - .25 * w,
    yaninda: 1.6 - .8 * z - .5 * w, karsi: 1.4 - .7 * z - .45 * w, masa: .6 + .6 * z + .3 * w, capraz: .6 + .8 * z + .3 * w, ayniTaraf: .4 + .6 * z + .3 * w, uzak: .4 + .6 * z + .6 * w,
    koridorKarsi: .8 + .6 * z + .2 * w, onunde: .5 + z + .4 * w, arkasinda: .5 + z + .4 * w, yanindaDegil: .3 + 1.1 * z + 1.2 * w, karsiDegil: .3 + 1.1 * z + 1.2 * w,
  };
  for (const tur in W) if (zb.odak && TUR_MEKANIK[tur] === zb.odak) W[tur] *= 1.5;   // tanıtım dişinde yeni istekler öne çıkar
  const acik = tur => turAcik(zb, tur);
  const T = tablo(koltukSayi), sira_ = {}; yolcular.forEach((y, p) => sira_[y] = p);
  // örnek yerleşim S (Int8Array, yolcu sırasıyla koltuklar) a olgusunu sağlıyor mu? Bit tablolarıyla, ISTEK.kontrol ile aynı sonuç.
  // (a.m: tekli istek maskesi, a.c: ilişki tablosu, a.yal: "yanı boş olsun")
  const tutar = (a, S, dolu) => a.yal ? !((dolu >> T.yan[S[a.p]]) & 1) : a.q < 0 ? (a.m >> S[a.p]) & 1 : (a.c[S[a.p]] >> S[a.q]) & 1;
  // --- istek havuzu: çözümde doğru olan bütün olgular. w: üslup ağırlığı, ws: ilk istek seçiminde pay ---
  const havuz = {};
  yolcular.forEach(y => {
    const s = yer[y], l = [], p = sira_[y];
    const tekli = tur => l.push({ tur, p, q: -1, m: T.tek[tur] | 0, yal: tur === "yalniz", w: W[tur], ws: W[tur] });
    tekli(cam(s) ? "cam" : "koridor");
    if (!dolu.has(yanKoltuk(s))) tekli("yalniz");
    tekli(bolme(s) === 0 ? "onde" : "arkada");
    if (acik("sag")) { tekli(taraf(s) ? "sag" : "sol"); tekli(sira(s) % 2 ? "ileri" : "geri"); }   // sessizden önce açılır (MEKANIK sırası)
    const iliski = {};
    yolcular.forEach(h => {
      if (h === y || ciftAnahtar(y, h) === hikayeCift) return;   // kalp çifti arasındaki ilişki yalnız isteğe bağlı kalptir
      for (const tur in ISTEK) if (ISTEK[tur].hedefli && acik(tur) && ISTEK[tur].kontrol(y, { tur, hedef: h }, yer, dolu)) (iliski[tur] = iliski[tur] || []).push(h);
    });
    for (const tur in iliski) iliski[tur].forEach(h => {
      let ws = W[tur] / iliski[tur].length;   // olumsuz olgular çok sayıda: türün payı hedefler arasında bölünür
      const k = KARAKTERLER[h];
      if (tur === "uzak" && (k.horlar || k.bebek || h === "murat")) ws = 1 + .4 * z;   // horlayan, bebek, telefon: hikâyeye uygun
      l.push({ tur, hedef: h, p, q: sira_[h], c: T.cift[tur], k: Math.min(p, sira_[h]) * 64 + Math.max(p, sira_[h]), w: W[tur], ws });
    });
    havuz[y] = l;
  });

  const geom = { yolcular, koltukSayi };
  const ENFAZLA = 4, DENEME = 8, KABUL = 8;   // yolcu başına istek (bilgi paneli 2 satıra sığsın); tek çözüme ulaşmak için deneme sayısı
  const agirlikliSec = l => { const top = l.reduce((a, b) => a + b.ws, 0); let x = r() * top, j = 0; while (j < l.length - 1 && x > l[j].ws) { x -= l[j].ws; j++; } return l[j]; };
  const ayni = (a, b) => a.tur === b.tur && a.hedef === b.hedef;
  const doluMaske = S => S.reduce((m, s) => m | (1 << s), 0);
  // istek sınıfı: 2 doğrudan (konum, yanında, karşısında), 1 dolaylı (aynı masa, çapraz, önünde…), 0 olumsuz (uzak, yanında/karşısında değil)
  const OLUMSUZ = ["uzak", "yanindaDegil", "karsiDegil"];
  const sinif = i => !ISTEK[i.tur].hedefli || i.tur === "yaninda" || i.tur === "karsi" ? 2 : OLUMSUZ.includes(i.tur) ? 0 : 1;
  // güvenlik ağı: birden çok çözüm varsa farklılaşan yolculardan birine, örnekleri en çok eleyen tekli isteği ekle
  // (4 tekli istek koltuğu tam belirler). sinirli: yalnız isteği ENFAZLA'dan az olan yolcuya ekler (bilgi paneli taşmasın);
  // farklılaşan yolcuların hepsi doluysa önce birinin gereksiz (çıkınca çözüm sayısı artmayan) isteği çıkarılıp yer açılır.
  function sabitle(ist, sayi, sinirli) {
    for (let k = 0; sayi > 1 && k < 4 * yolcular.length; k++) {
      const ornekler = []; cozumSayHizli(geom, ist, 48, ornekler, null, ekCift);
      const farkli = yolcular.filter((v, p) => ornekler.some(S => S[p] !== yer[v]));
      let en = null;
      farkli.forEach(v => {
        const dolu = ist[v].length >= ENFAZLA;
        if (sinirli && dolu) return;
        havuz[v].forEach(a => {
          if (a.q >= 0 || a.tur === "yalniz" || ist[v].some(o => ayni(o, a))) return;
          const e = ornekler.filter(S => !tutar(a, S, 0)).length;
          if (e && (!en || dolu < en.dolu || (dolu === en.dolu && e > en.e))) en = { v, a, e, dolu };
        });
      });
      if (!en && sinirli) {
        let acildi = false;
        for (const v of farkli.filter(v => ist[v].length >= 2)) {
          for (const i of ist[v].slice().sort((a, b) => sinif(a) - sinif(b))) {   // önce en zayıf (olumsuz) istek
            const eski = ist[v]; ist[v] = eski.filter(o => o !== i);
            if (cozumSayHizli(geom, ist, sayi + 1, null, null, ekCift) <= sayi) { acildi = true; break; }
            ist[v] = eski;
          }
          if (acildi) break;
        }
        if (acildi) continue;
      }
      if (!en) break;
      ist[en.v].push({ tur: en.a.tur });
      sayi = cozumSayHizli(geom, ist, 2, null, null, ekCift);
    }
    return sayi;
  }
  // Bir aday bulmaca kurar: { istekler, sayi (çözüm sayısı), dugum (tekliği kanıtlayan aramanın düğüm sayısı = çıkarım zorluğu) }
  function kur() {
    let istekler = null, sayi = Infinity;
    for (let deneme = 0; deneme < DENEME && sayi !== 1; deneme++) {
      const ist = {}; yolcular.forEach(y => ist[y] = []);
      const kullanilan = new Set(), secilen = new Set();   // aynı çifte ikinci istek yok; aynı olgu iki kez yok
      const uygunlar = y => havuz[y].filter(a => !secilen.has(a) && !(a.q >= 0 && kullanilan.has(a.k)));
      const ekle = (y, a) => { ist[y].push({ tur: a.tur, hedef: a.hedef }); secilen.add(a); if (a.q >= 0) kullanilan.add(a.k); };
      // herkese bir istek; tanıtım bölümünde yeni mekaniğin isteği en az bir kez görünsün (öğretici balon ilk karşılaşmada çıkar)
      let yeniGoruldu = !zb.yeni;
      yolcular.forEach(y => {
        const l = uygunlar(y); if (!l.length) return;
        const yl = yeniGoruldu ? [] : l.filter(a => TUR_MEKANIK[a.tur] === zb.yeni);
        if (yl.length) yeniGoruldu = true;
        ekle(y, agirlikliSec(yl.length ? yl : l));
      });
      // açgözlü: olası çözümlerden örnek al, asıl çözümde doğru olup örneklerin en çoğunu eleyen isteği ekle
      let tavan = ENFAZLA, s = Infinity;
      for (let tur = 0; tur < 80; tur++) {
        const ornekler = [];
        s = cozumSayHizli(geom, ist, 48, ornekler, r, ekCift);
        if (s <= 1) break;
        const dolular = ornekler.map(doluMaske);
        // bütün örneklerde asıl koltuğunda oturan yolcular: yalnız onlara bağlı olgu hiçbir örneği eleyemez (hız için atlanır)
        const sabit = yolcular.map((v, p) => ornekler.every(S => S[p] === yer[v]));
        let enIyi = null, enIyiPuan = 0;
        yolcular.forEach(y => {
          if (ist[y].length >= tavan) return;
          uygunlar(y).forEach(a => {
            if (!a.yal && sabit[a.p] && (a.q < 0 || sabit[a.q])) return;
            let elenen = 0;
            for (let k = 0; k < ornekler.length; k++) if (!tutar(a, ornekler[k], dolular[k])) elenen++;
            const puan = elenen * (.5 + a.w) + r() * .3;
            if (elenen > 0 && puan > enIyiPuan) { enIyiPuan = puan; enIyi = [y, a]; }
          });
        });
        // sıkışınca: yeni bir denemeye geç; son denemede bir yolcuya bir istek fazlasına izin ver
        if (!enIyi) { if (deneme === DENEME - 1 && tavan === ENFAZLA) { tavan++; continue; } break; }
        ekle(...enIyi);
      }
      // birkaç (≤ KABUL) çözümde takılan deneme atılmaz: kalan belirsizliği güvenlik ağı giderir (yeniden kurmaktan çok daha hızlı)
      if (s > 1 && s <= KABUL) s = sabitle(ist, s, true);
      if (s < sayi) { sayi = s; istekler = ist; }
    }
    if (sayi > 1) sayi = sabitle(istekler, sayi, false);   // son çare: sınır gözetmeden sabitle
    // fazlalık istekleri ayıkla (tek çözüm korunarak): daha az ipucu, daha çok çıkarım. Her istek u olasılıkla denenir
    // (z .1'de 0, eski tavanda (u = 1) hepsi). Eski tavanın ötesinde (u > 1) önce doğrudan, sonra dolaylı istekler denenir: kalanlar dolaylı ve olumsuz olur.
    if (sayi === 1 && u > 0) {
      const adaylar = karistir(yolcular.flatMap(y => istekler[y].map(i => [y, i])), r);
      if (u > 1) adaylar.sort((a, b) => sinif(b[1]) - sinif(a[1]));
      for (const [y, i] of adaylar) {
        if (istekler[y].length < 2 || r() > u) continue;
        const eski = istekler[y]; istekler[y] = eski.filter(o => o !== i);
        if (cozumSayHizli(geom, istekler, 2, null, null, ekCift) !== 1) istekler[y] = eski;
      }
    }
    // çözüm sayısı, tekliği kanıtlayan aramanın düğüm sayısı ve zorluk puanı:
    // çıkarım derinliği (düğüm) arttıkça, dolaylı/olumsuz istek payı arttıkça ve ipucu azaldıkça puan artar
    sayi = cozumSayHizli(geom, istekler, 2, null, null, ekCift);
    const dugum = cozumSayHizli.dugum, hep = yolcular.flatMap(y => istekler[y]);
    const puan = Math.log2(dugum + 1) + 2 * hep.filter(i => sinif(i) < 2).length / hep.length - 4 * hep.length / yolcular.length;
    return { istekler, sayi, dugum, puan };
  }
  // Tek çözümlü adaylar kurulur (z < .15: 1, öbürleri 3), zorluk puanına göre sıralanır; z'ye göre biri seçilir (süreye bağlı değil,
  // aynı numara aynı bölüm): tanıtım bölümü en kolayını, z ≤ .55 (eski eğrinin aralığı) ortancayı (eski üreticinin tek adayına denk),
  // z .55 → 1 arası giderek daha zorunu (z ≥ .78 en zorunu) alır. Tek çözümlü aday çıkmazsa 6 aday daha denenir.
  const yeniMi = zb.tur === "yeni", ADAY = zb.z < .15 && !yeniMi ? 1 : 3, adaylar = [];
  const q = yeniMi ? 0 : zb.z <= .55 ? .5 : .5 + (zb.z - .55) / .9;
  let son = null;
  for (let k = 0; k < ADAY || (!adaylar.length && k < ADAY + 6); k++) { son = kur(); if (son.sayi === 1) adaylar.push(son); }
  adaylar.sort((a, b) => a.puan - b.puan);
  const secilen = adaylar.length ? adaylar[Math.round(q * (adaylar.length - 1))] : son;
  return { no, yolcular, koltukSayi, siraSayi, istekler: secilen.istekler, cozum: yer, hikaye, cozumSayisi: secilen.sayi, sessiz: true,
    yon: acik("sag"), z: zb.z, zTur: zb.tur, dugum: secilen.dugum };
}

// ---------- Durum ----------
let bolum = null;
let yer = {};          // yolcu -> koltuk (oturanlar)
let secili = null;
let bitti = false;

let demo = null;   // örnek oynanış çalışırken egitim/ornek-oynanis.js nesnesi

// ---------- Oynama kipi ----------
// "kampanya": Sefere devam (seviye, hikâye, hak bugünkü gibi). "tekrar": haritadan geçilmiş bir bölüm — seviye, hikâye,
// tanışılan yolcular, öğretici bayrakları ve 🎫 hak DEĞİŞMEZ (gece-treni-v1'e hiç yazılmaz); yalnız daha iyi yıldız ek kayda yazılır.
// "misafir": ?bolum= bağlantısıyla seviyenin ötesinde bir bölüm (yıldız çekirdeğin misafir kaydına). "gunluk": Günün Seferi.
// Kampanya dışındaki üç kipte gece-treni-v1'e HİÇ yazılmaz.
let kip = "kampanya";
const kampanyada = () => !demo && kip === "kampanya";
let gunlukBilgisi = null;   // günlük kipte çekirdeğin gunlukBilgi'si (anahtar, no, tohum, haftaGunu, nokta, gecmis)
let ipucuSayi = 0, hamleSayi = 0, seferBasi = 0;
// öğretici balon bayrağı: kampanyada ana kayda yazılır; öbür kiplerde yalnız bu oturum için hatırlanır
// (eskiden bellekteki kayıt nesnesine yazılıyordu ve sonraki bir kampanya kaydıyla diske sızıyordu)
const oturumIpucu = {};
const ipucuGoruldu = a => !!(kayit.ipucu[a] || oturumIpucu[a]);
function ipucuIsaretle(a) { if (kampanyada()) { kayit.ipucu[a] = true; kaydet(); } else oturumIpucu[a] = true; }

// ---------- Hatalı oturtma hakkı ----------
// Oyun boyu kalıcı (kayit.hak). Yanlış koltuk 1 hak yer; arka arkaya yolcuların %50'si hatasız → +1 (seferde bir kez);
// bütün sefer hatasız → +2. Hak yokken hata yapılırsa vagon boşalır ve 1 hak geri verilir.
const HAK_BASLANGIC = 3, HAK_UST = 9;
let seferHata = 0, seri = new Set(), seriOdul = false, ipucuAlindi = false;
if (typeof kayit.hak !== "number") kayit.hak = HAK_BASLANGIC;

// ---------- Sessiz vagon (5. bölümden itibaren) ----------
// Yerleştirirken hiçbir geri bildirim yok (rozet, renk, ses, hak). Herkes oturunca 🔔 Kalkış:
// hepsi mutluysa tren kalkar; değilse mutsuzlar bir sonraki hamleye (en çok 6 sn) kadar işaretlenir ve 1 hak gider.
// İlk kontrolde ve ipucusuz kalkış: kusursuz +2. Üst üste 3 sessiz vagon ilk kontrolde (ipucusuz): +1 (kayit.sessizSeri).
let kalkisDeneme = 0, mutsuzIsaret = null, mutsuzZaman = null;
if (typeof kayit.sessizSeri !== "number") kayit.sessizSeri = 0;   // eski kayıtlarda yok: varsayılanla eklenir
const sessizMi = () => !!(bolum && bolum.sessiz && !demo);
const herkesOturdu = () => bolum.yolcular.every(y => yer[y] != null);
function isaretTemizle() { clearTimeout(mutsuzZaman); mutsuzIsaret = null; }
function hakGoster(anim) {
  const e = $("hak"); if (!e) return;
  e.textContent = "🎫 " + kayit.hak; e.title = t("hak.ad"); e.setAttribute("aria-label", t("hak.ad") + ": " + kayit.hak);
  e.classList.toggle("az", kayit.hak === 0);
  if (anim) { e.classList.remove(anim); void e.offsetWidth; e.classList.add(anim); }
}
function hakYerlesti(y) {
  if (demo || bitti || yer[y] == null || sessizMi()) return;   // sessiz vagonda yerleştirme başına hak/seri yok
  const yanlis = istekDurumu(y).some(x => x.d === false);
  if (!kampanyada()) { if (yanlis) seferHata++; return; }   // tekrar kipi: hak ve seri yok; hata yalnız yıldız için sayılır
  if (!yanlis) {
    seri.add(y);
    if (!seriOdul && !ipucuAlindi && seri.size >= Math.ceil(bolum.yolcular.length / 2)) {
      seriOdul = true; kayit.hak = Math.min(HAK_UST, kayit.hak + 1); kaydet(); hakGoster("artti"); balon(t("b.seri"), 2);
    }
    return;
  }
  seri.clear(); seferHata++;
  if (kayit.hak > 0) { kayit.hak--; kaydet(); hakGoster("azaldi"); balon(t("b.hata", { n: kayit.hak }), 2); return; }
  // hak bitti: vagon boşalır, oyuncu kilitlenmesin diye 1 hak geri gelir
  kayit.hak = 1; kaydet(); hakGoster("azaldi");
  yer = {}; secili = null; ciz(); balon(t("b.hakBitti"), 2.5, "uzgun"); titre([40, 40, 40]);
}
// yıldızlar motorun z'sine bağlı (testere dişi: tanıtım/nefes bölümü daha az yıldız). 6 = Uzman ★★★★★
const zorlukYildiz = no => { const z = zorlukBilgi(no).z; return z < .1 ? 1 : z < .2 ? 2 : z < .35 ? 3 : z < .5 ? 4 : z < .7 ? 5 : 6; };
// "Zor" rozeti: dişin son bölümü (zor) ve her 50. bölüm (çok zor) başında kısa balon
function zorRozet(no) { const tr = zorlukBilgi(no).tur; return tr === "cokZor" ? t("zr.cokZor") : tr === "zor" ? t("zr.zor") : null; }
// Zorluk göstergesi noktalarla (●●○○○): yıldız (⭐) yalnız KAZANILAN ödül için kullanılır.
// Tekrar oynanan bölümde daha önce kazanılan yıldız da görünür (★★☆); ilk oynanışta görünmez.
function zorlukMetni(no) {
  if (kip === "gunluk" && gunlukBilgisi) { const n = gunlukBilgisi.nokta; return "●".repeat(n) + "○".repeat(5 - n) + (bolum && bolum.sessiz ? " · 🤫" : ""); }
  const y = zorlukYildiz(no), n = Math.min(5, y);
  let s = "●".repeat(n) + "○".repeat(5 - n) + (y >= 6 ? " " + t("ui.uzman") : "");
  const once = kip === "kampanya" ? (ekVeri.yildiz[no] || 0) : yildizAl(no);
  if (once > 0) s += " · " + "★".repeat(once) + "☆".repeat(3 - once);
  return s + (bolum && bolum.sessiz ? " · 🤫" : "");
}
function zorlukEtiket(no) {
  const C = typeof Cekicilik !== "undefined" ? Cekicilik.metin : k => k;
  if (kip === "gunluk" && gunlukBilgisi) return C("zorluk") + ": " + gunlukBilgisi.nokta + "/5";
  const once = kip === "kampanya" ? (ekVeri.yildiz[no] || 0) : yildizAl(no);
  return C("zorluk") + ": " + Math.min(5, zorlukYildiz(no)) + "/5" + (once > 0 ? " · " + C("yildiz") + ": " + once + "/3" : "");
}

// Günün Seferi: çekirdeğin tohumuyla sabit üretim. Mekanikler ve zorluk tabanı o günün eşdeğer bölümünden (bilgi.no) gelir;
// tur "normal" sayılır (zor rozeti çıkmaz). İstasyon çifti de tohumdan seçilir: aynı gün herkes aynı vagonu ve aynı hattı görür.
function gunlukUret(b) {
  const zb = Object.assign({}, zorlukBilgi(b.no), { tur: "normal" });
  const bl = bolumUret(b.no, { tohum: b.tohum, zb });
  bl.durakTohum = (rastgele((b.tohum ^ 0x2545F491) >>> 0)() * 1e6) | 0;
  bl.gunluk = b.anahtar;
  return bl;
}
// [nereden, nereye] — dil (ve isim ülkesi) değişince yeniden okunur
function durakAdlari() {
  const l = hat(), n = l.length;
  if (bolum && bolum.durakTohum != null) { const i = bolum.durakTohum % n; return [l[i], l[(i + 1) % n]]; }
  const no = Math.max(1, bolum ? bolum.no : 1);
  return [l[(no - 1) % n], l[no % n]];
}
// Kip rozeti (üst çubukta hak göstergesinin yerinde) ve varış kartının üst satırı
function kipYazisi(rozet) {
  if (kip === "tekrar") return "↺ " + t("c.tekrar");
  if (kip === "misafir") return "🤝 " + t("c.misafir");
  if (kip === "gunluk") return (rozet ? "" : "📅 ") + t("c.gunSefer");   // üst çubukta 📅 zaten durak kutusunda
  return "";
}
function ustYaz(hazir) {
  $("hak").classList.toggle("gizli", !!hazir || kip !== "kampanya");   // kampanya dışında hak göstergesi yerine kip rozeti
  $("kip").classList.toggle("gizli", !!hazir || kip === "kampanya");
  $("kip").textContent = hazir ? "" : kipYazisi(true);
  $("durak-no").textContent = hazir ? "▶" : kip === "gunluk" ? "📅" : bolum.no;
  if (hazir) $("durak-ad").textContent = t("ui.ornekSefer");
  else { const [a, b] = durakAdlari(); $("durak-ad").textContent = `${a} → ${b}`; }
  $("zorluk").textContent = hazir ? "" : zorlukMetni(bolum.no);
  if (hazir) $("zorluk").removeAttribute("aria-label"); else $("zorluk").setAttribute("aria-label", zorlukEtiket(bolum.no));
}
// Bölüm, oyuncunun henüz kampanyada tanışmadığı bir mekanik içeriyor mu? (günlük ve misafir kipinde Pamuk önceden söyler)
function yeniMekanikVar() {
  const zb = kip === "gunluk" && gunlukBilgisi ? zorlukBilgi(gunlukBilgisi.no) : zorlukBilgi(bolum.no), oyuncu = zorlukBilgi(kayit.seviye).acik;
  return zb.acik.some(m => !oyuncu.includes(m));
}
// Giriş ekranının arkasındaki vagon: kampanya bölümü, hiçbir şey yazılmaz (açılıştaki gibi)
function arkaBolum() {
  kip = "kampanya"; gunlukBilgisi = null;
  bolum = bolumUret(kayit.seviye); yer = {}; secili = null; bitti = false; kutlamaIfade = false; isaretTemizle(); clearTimeout(kuyrukZaman);
  hakGoster(); ustYaz(false); ciz(); olcekle();
}

function bolumBaslat(no, hazir, kipSec, ek) {
  kip = hazir ? "kampanya" : (["tekrar", "misafir", "gunluk"].includes(kipSec) && (kipSec !== "gunluk" || ek) ? kipSec : "kampanya");
  gunlukBilgisi = kip === "gunluk" ? ek : null;
  bolum = hazir || (kip === "gunluk" ? gunlukUret(ek) : bolumUret(no));
  // ♥ çifti her kipte görünür (sessiz vagonda tek çözüm kalple kurulur); hikâye yalnız kampanyada ilerler (varisGoster)
  if (!hazir && kip === "kampanya" && typeof cekimBekleyenUygula === "function") cekimBekleyenUygula();   // tekrarda kazanılan hak kampanyada eklenir
  yer = {}; secili = null; bitti = false; kutlamaIfade = false;
  seferHata = 0; seri = new Set(); seriOdul = false; ipucuAlindi = false; hakGoster();
  ipucuSayi = 0; hamleSayi = 0; seferBasi = performance.now();
  kalkisDeneme = 0; isaretTemizle(); clearTimeout(kuyrukZaman);
  ustYaz(hazir);
  // günlükte hava gerçek havadır; çevrim dışıysa tohumlu rastgele (herkes aynı göğü görür)
  havaAyarla(hazir ? "" : durakAdlari()[1], !!hazir, kip === "gunluk" ? rastgele((bolum.durakTohum * 7 + 13) >>> 0) : null);
  ciz(); olcekle();
  if (typeof gtHikayeIptal === "function") gtHikayeIptal();
  if (demo) return;
  // Aşama 3: tanıtım bölümünde Pamuk bilgi kartını sunar (egitim.js). Öğretici balonlar kart kapanınca gelir (cekim.js balonKuyruk sarmalı).
  const kartlar = typeof gtBaslangicKartlari === "function" ? gtBaslangicKartlari() : [];
  if (kartlar.length) { const b = bolum; setTimeout(() => { if (bolum === b && !demo) kartlar.forEach(gtKartAc); }, 0); }
  const on = [];   // öğretici balonlardan önce: Pamuk'un ilk selamı (bir kez; ek kayıt), zor bölüm rozeti, "bu seferde yeni bir şey var"
  if (kip === "kampanya" && !ekVeri.selam) { ekVeri.selam = 1; ekKaydet(); on.push([() => t("c4.selam", { ad: t("c.pamuk") }), 4.2]); }
  const rozet = kip === "gunluk" ? null : zorRozet(no);
  if (rozet) on.push([rozet, 2]);
  if ((kip === "gunluk" || kip === "misafir") && yeniMekanikVar() && !kartlar.length) on.push(["🐈 " + t("c.yeniSey"), 2.6]);
  if (bolum.sessiz) { sessizOgret(on); return; }
  const yonVar = bolum.yolcular.some(y => bolum.istekler[y].some(i => ["sag", "sol", "ileri", "geri"].includes(i.tur)));
  let ogret = null;
  if (no === 1 && !ipucuGoruldu("surukle")) ogret = [t("b.surukle"), 4];
  else if (yonVar && !ipucuGoruldu("yon")) { ogret = [t("b.yon"), 4]; ipucuIsaretle("yon"); }   // yön istekleri sessiz vagondan önce gelir
  else if (bolum.hikaye && !ipucuGoruldu("kalp")) { ogret = [t("b.kalp"), 5]; ipucuIsaretle("kalp"); }
  else if (!ipucuGoruldu("hak") && kip === "kampanya") { ogret = [t("b.hakTanit", { n: kayit.hak }), 5]; ipucuIsaretle("hak"); }
  const l = on.concat(ogret ? [ogret] : []);
  if (l.length) balonKuyruk(l);
}
// Sessiz vagonda öğretici balonlar sırayla: önce sessiz vagonun kendisi (bir kez), sonra bu vagonda ilk kez görülen istek türleri.
// Bir vagonda en çok 3 balon; gösterilmeyenler sonraki vagonlarda gelir. on: en başta gösterilecekler (zor rozeti, "yeni bir şey var").
function sessizOgret(on) {
  const varMi = (...turler) => bolum.yolcular.some(y => bolum.istekler[y].some(i => turler.includes(i.tur)));
  const adaylar = [
    ["sessiz", () => t("b.sessiz"), 8, true],
    ["yon", () => t("b.yon"), 4, varMi("sag", "sol", "ileri", "geri")],
    ["capraz", () => t("b.capraz"), 4, varMi("capraz", "ayniTaraf")],
    ["koridorKarsi", () => t("b.koridorKarsi"), 4, varMi("koridorKarsi")],
    ["sira", () => t("b.sira"), 4.5, varMi("onunde", "arkasinda")],
    ["degil", () => t("b.degil"), 4.5, varMi("yanindaDegil", "karsiDegil")],
    ["kalp", () => t("b.kalp"), 5, !!bolum.hikaye],
    ["hak", () => t("b.hakTanit", { n: kayit.hak }), 5, kip === "kampanya"],
  ].filter(([a, , , kosul]) => kosul && !ipucuGoruldu(a)).slice(0, 3);
  const l = (on || []).concat(adaylar.map(([, m, sure]) => [m, sure]));
  if (!l.length) return;
  if (adaylar.length) { adaylar.forEach(([a]) => { if (kampanyada()) kayit.ipucu[a] = true; else oturumIpucu[a] = true; }); if (kampanyada()) kaydet(); }
  balonKuyruk(l);
}

function doluKoltuklar() { return new Set(Object.values(yer)); }

function istekDurumu(y) {
  const dolu = doluKoltuklar();
  return bolum.istekler[y].map(i => {
    if (yer[y] == null) return { i, d: null };
    if (i.hedef && yer[i.hedef] == null) return { i, d: null };
    return { i, d: ISTEK[i.tur].kontrol(y, i, yer, dolu) };
  });
}
function kalpDurumu(y) {
  const h = bolum.hikaye; if (!h || (y !== h.a && y !== h.b)) return undefined;
  const o = y === h.a ? h.b : h.a;
  if (yer[y] == null || yer[o] == null) return null;
  return yanYana(yer[y], yer[o]);
}
function mutluMu(y) { return yer[y] != null && istekDurumu(y).every(x => x.d === true); }

// ---------- İfade (Aşama 4) ----------
// Geri bildirimli vagonda yolcu isteklerinin durumunu yüzüyle gösterir: hepsi tamam → mutlu, kısmen → şaşkın, hiçbiri → üzgün.
// Sessiz vagonda (21+) yerleştirirken HİÇBİR ifade doğruyu ele vermez; yalnız 🔔 Kalkış'tan sonra: başarıda herkes mutlu (dalga), başarısızlıkta yalnız mutsuz işaretliler üzgün.
let kutlamaIfade = false, dalgaSira = 0;
const bekleIfade = y => (typeof PORTRE !== "undefined" && PORTRE[y] && PORTRE[y].uykulu) ? "uykulu" : "normal";
function bebekAglar() {   // Murat ya da Hakan, Ayşe'den uzak oturmak isterken aynı masaya düşerse bebek ağlar (istek denetiminden; yeni kural yok)
  if (yer.ayse == null) return false;
  return bolum.yolcular.some(p => p !== "ayse" && yer[p] != null && bolum.istekler[p].some(i => i.tur === "uzak" && i.hedef === "ayse") && ayniMasa(yer[p], yer.ayse));
}
function ifadeBul(y) {
  if (!bolum) return "normal";
  if (bitti && kutlamaIfade) return "mutlu";
  if (sessizMi()) return yer[y] != null && mutsuzIsaret && mutsuzIsaret.has(y) ? "uzgun" : bekleIfade(y);
  if (yer[y] == null) return bekleIfade(y);
  const ds = istekDurumu(y), iyi = ds.filter(x => x.d === true).length, kotu = ds.filter(x => x.d === false).length;
  if (iyi === ds.length) return "mutlu";
  if (y === "ayse" && bebekAglar()) return "uzgun";
  if (!kotu) return bekleIfade(y);   // karşıdaki yolcu henüz oturmadı: yargı yok
  return iyi === 0 ? "uzgun" : "saskin";
}
function titrekMi(y) {   // gazete titremesi: uzak oturmak istediği kişiyle aynı masada
  return yer[y] != null && bolum.istekler[y].some(i => i.tur === "uzak" && yer[i.hedef] != null && !ISTEK.uzak.kontrol(y, i, yer));
}
// ---------- Çizim (DOM) ----------
function yolcuEl(y, ozel) {
  const k = KARAKTERLER[y];
  const e = document.createElement("div");
  const sessiz = sessizMi(), mutsuz = sessiz && yer[y] != null && !!mutsuzIsaret && mutsuzIsaret.has(y);
  e.className = "yolcu" + (secili === y ? " secili" : "") + (mutsuz ? " mutsuz" : "");
  e.dataset.yolcu = y;
  const kalp = kalpDurumu(y);
  let rozet = "";
  if (yer[y] != null && !sessiz) {   // sessiz vagonda rozet yok: doğruluk ancak 🔔 Kalkış'ta görünür
    const ds = istekDurumu(y), iyi = ds.filter(x => x.d === true).length;
    rozet = `<div class="durum ${iyi === ds.length ? "iyi" : "kotu"}">${iyi === ds.length ? "✓" : iyi + "/" + ds.length}</div>`;
  } else if (mutsuz) rozet = `<div class="durum kotu mutsuz-rozet">😟</div>`;
  const ifade = ozel && ozel.ifade ? ozel.ifade : ifadeBul(y);
  e.innerHTML = `<div class="yuz">${portreHtml(y, ifade, ifade === "uzgun" && !sessiz && titrekMi(y) ? "titrek" : "")}</div><div class="ad">${kisa(y)}</div>` + rozet +
    (kalp !== undefined ? `<div class="kalp">${kalp ? "💞" : "♡"}</div>` : "");
  if (kutlamaIfade && bitti && yer[y] != null) { e.classList.add("kutla"); e.style.setProperty("--dalga", (dalgaSira++ * 60) + "ms"); }
  return e;
}
// Erişilebilirlik (Aşama 3): ekran okuyucu etiketi — "Elif: 2 istek, peronda bekliyor" / "Koltuk 3, Cam kenarı, Koridorun solu, boş"
function yolcuEtiket(y) {
  if (yer[y] == null) return t("c3.bekliyor", { ad: adi(y), n: bolum.istekler[y].length });
  if (sessizMi()) return t("c3.oturduSessiz", { ad: adi(y) });
  const ds = istekDurumu(y);
  return t("c3.oturdu", { ad: adi(y), iyi: ds.filter(x => x.d === true).length, n: ds.length });
}
function yolcuErisim(e, y) {
  e.setAttribute("role", "button"); e.tabIndex = 0;
  e.setAttribute("aria-pressed", String(secili === y)); e.setAttribute("aria-label", yolcuEtiket(y));
  return e;
}
function koltukErisim(el, s, y) {
  el.setAttribute("role", "button"); el.tabIndex = 0;
  el.setAttribute("aria-label", [t("c3.koltuk", { n: s + 1 }), t(cam(s) ? "i.cam" : "i.koridor"), t(taraf(s) ? "i.sag" : "i.sol"), y ? yolcuEtiket(y) : t("c3.bos")].join(", "));
  if (y) { el.setAttribute("aria-pressed", String(secili === y)); const c = el.querySelector(".yolcu"); if (c) c.setAttribute("aria-hidden", "true"); }
}

function ciz() {
  const v = $("vagon"); v.innerHTML = ""; dalgaSira = 0;
  v.classList.toggle("az", bolum.siraSayi === 2);
  v.classList.toggle("sessiz", sessizMi());
  if (sessizMi()) { const pl = document.createElement("div"); pl.className = "plaka"; pl.textContent = "🤫 " + t("c4.sessizPlaka"); v.appendChild(pl); }   // sessiz vagon plakası (pencerede Pamuk uyur)
  // yön istekleri (sağ/sol, gidiş yönü, daha önde/arkada) "sagSolIleriGeri" mekaniğiyle (11. bölüm) gelir
  if (bolum.yon) { const yon = document.createElement("div"); yon.className = "yon"; yon.textContent = "▲ " + t("ui.yon") + " ▲"; v.appendChild(yon); }
  const kimde = {}; Object.entries(yer).forEach(([y, s]) => kimde[s] = y);
  const iliskili = new Set();
  if (secili) bolum.istekler[secili].forEach(i => { if (i.hedef && yer[i.hedef] != null) iliskili.add(yer[i.hedef]); });
  const bosHedef = !!secili && yer[secili] == null && !bitti && !demo;   // dokun-dokun: önce yolcu, sonra boş koltuk

  for (let b = 0; b < bolum.siraSayi / 2; b++) {
    const bl = document.createElement("div"); bl.className = "bolme";
    [b * 2, -1, b * 2 + 1].forEach(sr => {
      if (sr === -1) { const m = document.createElement("div"); m.className = "masa"; m.innerHTML = "<div></div><div></div><div></div><div></div><div></div>"; bl.appendChild(m); return; }
      const satir = document.createElement("div"); satir.className = "sira" + (sr % 2 === 0 ? " ust" : "");
      for (let c = 0; c < 4; c++) {
        if (c === 2) { const k = document.createElement("div"); k.className = "koridor"; satir.appendChild(k); }
        const s = sr * 4 + c;
        const el = document.createElement("div");
        el.className = "koltuk" + (cam(s) ? " cam " + (c === 0 ? "sol" : "sag") : "") + (iliskili.has(s) ? " iliskili" : "") + (bosHedef && !kimde[s] ? " bos-hedef" : "");
        el.dataset.koltuk = s;
        if (kimde[s]) el.appendChild(yolcuEl(kimde[s]));
        koltukErisim(el, s, kimde[s]);
        satir.appendChild(el);
      }
      bl.appendChild(satir);
    });
    v.appendChild(bl);
  }

  const p = $("peron-yolcular"); p.innerHTML = "";
  bolum.yolcular.filter(y => yer[y] == null).forEach(y => p.appendChild(yolcuErisim(yolcuEl(y), y)));
  const kalkisVar = sessizMi() && !bitti && herkesOturdu();   // sessiz vagon: herkes oturunca peronda 🔔 Kalkış
  if (kalkisVar) {
    const k = document.createElement("button"); k.id = "b-kalkis"; k.className = "birincil"; k.textContent = t("ui.kalkis");
    k.onclick = kalkisKontrol; p.appendChild(k);
  }
  p.classList.toggle("kalkis-var", kalkisVar);
  bilgiCiz();
}

function bilgiCiz() {
  const b = $("bilgi-ic");
  const sessiz = sessizMi();
  if (!secili) { b.innerHTML = `<div style="opacity:.75">${sessiz ? t("ui.bilgiSessiz") : t("ui.bilgi", { ok: '<b style="color:var(--iyi)">✓</b>' })}</div>`; return; }
  const k = KARAKTERLER[secili];
  let h = `<div class="bilgi-ust"><span class="yuz">${portreHtml(secili, ifadeBul(secili))}</span><b>${adi(secili)}</b><small>${ozellik(secili)}</small></div><div class="istekler">`;
  istekDurumu(secili).forEach(({ i, d }) => {
    if (sessiz) d = null;   // sessiz vagon: istekler nötr görünür (✓/✕ yok)
    const c = d === true ? "iyi" : d === false ? "kotu" : "bekle";
    h += `<span class="istek ${c}"><span class="isaret">${d === true ? "✓" : d === false ? "✕" : "·"}</span>${typeof istekIkon === "function" ? istekIkon(i.tur) : ISTEK[i.tur].ikon} ${ISTEK[i.tur].metin(i)}</span>`;
  });
  const kd = kalpDurumu(secili);
  if (kd !== undefined) {
    const h2 = bolum.hikaye, o = secili === h2.a ? h2.b : h2.a;
    h += `<span class="istek kalp ${kd ? "iyi" : "bekle"}"><span class="isaret">${kd ? "♥" : "♡"}</span>${t("i.kalp", adV(o))}</span>`;
  }
  b.innerHTML = h + "</div>";
}

// ---------- Ekrana sığdırma ----------
// Kaydırma yok: peron jetonları ve koltuklar ekranda kalan alana göre boyutlanır.
// Boş kalan dikey alanın bir kısmı pencere manzarasına verilir (dengesiz boşluk yok); geniş düzende pencere kendi yüksekliğinde kalır.
function olcekle() {
  if (!bolum) return;
  const kok = document.documentElement; kok.style.setProperty("--pen-ek", "0px");
  olcekleIc();
  if (innerWidth >= 900) return;
  const v = $("vagon"), ilk = v.firstElementChild, son = v.lastElementChild; if (!ilk) return;
  const bos = v.clientHeight - (son.offsetTop + son.offsetHeight - ilk.offsetTop) - 8, ek = Math.max(0, Math.min(bos * .6, 110));
  if (ek > 12) { kok.style.setProperty("--pen-ek", Math.round(ek) + "px"); boyutla(); olcekleIc(); }
}
function olcekleIc() {
  if (!bolum) return;
  const p = $("peron-yolcular"), v = $("vagon");
  // 1) peron: bütün yolcular için yer ayır (bekleyen sayısı değişince düzen oynamasın)
  const n = bolum.yolcular.length;
  const tok = Math.round(Math.max(44, Math.min(60, innerHeight * .068)));
  const genislik = p.clientWidth - 10;
  const satirBasi = Math.max(1, Math.floor((genislik + 5) / (tok + 5)));
  const satir = Math.ceil(n / satirBasi);
  p.style.setProperty("--tok", tok + "px");
  p.style.height = (satir * (tok + 5) + 7) + "px";   // +2 kenarlık
  // bilgi paneli: bu bölümde en çok etiketi olan yolcuya göre sabit yükseklik
  const b = $("bilgi-ic"), eskiSecili = secili;
  b.style.height = "auto";
  let enYuksek = 0;
  [null, ...bolum.yolcular].forEach(y => { secili = y; bilgiCiz(); enYuksek = Math.max(enYuksek, b.scrollHeight); });   // null: yolcu seçili değilken çıkan yardım yazısı
  secili = eskiSecili; bilgiCiz();
  b.style.height = Math.max(enYuksek, Math.min(86, innerHeight * .11)) + "px";
  // 2) vagon: kalan yükseklikte taşmayan en büyük koltuk boyunu ikili aramayla bul
  const kolG = (v.clientWidth - 24 - 18 - 4 * 5) / 4;      // bir koltuğun genişliği
  let lo = 26, hi = Math.min(innerWidth >= 900 ? 128 : 104, kolG * .95);
  const dene = kh => { v.style.setProperty("--kh", kh + "px"); v.style.setProperty("--olc", Math.min(1, Math.max(.7, kh / 60)).toFixed(2)); return v.scrollHeight <= v.clientHeight + 1; };
  if (dene(hi)) return;
  for (let i = 0; i < 8; i++) { const o = (lo + hi) / 2; if (dene(o)) lo = o; else hi = o; }
  dene(Math.floor(lo));
}
let olcekZaman = null;
addEventListener("resize", () => { clearTimeout(olcekZaman); olcekZaman = setTimeout(olcekle, 60); });

let balonZaman = null;
// Konuşma balonu Pamuk'tan çıkar (Aşama 4): solda küçük Pamuk, sağda metin; pencere şeridinin ortasına oturur, koltukları örtmez.
function balon(m, sure = 2, ifade = "bekle") {
  const e = $("ipucu-balon"); e.textContent = "";
  try {
    const px = 40, d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement("canvas");
    cv.width = cv.height = Math.round(px * d); cv.style.width = cv.style.height = px + "px"; cv.className = "bln-pamuk"; cv.setAttribute("aria-hidden", "true");
    const c = cv.getContext("2d"); c.scale(d, d);
    pamukCiz(c, px, { ifade, t: 1, susler: takiliSus, mevsim: typeof gtMevsim === "function" ? gtMevsim() : {} });
    e.appendChild(cv);
  } catch (x) { /* Pamuk çizilemezse yalnız metin */ }
  const sp = document.createElement("span"); sp.className = "bln-yazi"; sp.textContent = String(m).replace(/^🐈\s*/, ""); e.appendChild(sp);
  e.classList.remove("gizli");
  try { const r = $("pencere").getBoundingClientRect(); e.style.top = Math.round(Math.max(r.top + r.height / 2, r.top + 4 + e.offsetHeight / 2)) + "px"; } catch (x) {}   // uzun balon üst çubuğu örtmesin: üst kenarı pencerenin üstünden yukarı çıkmaz
  clearTimeout(balonZaman); balonZaman = setTimeout(() => e.classList.add("gizli"), sure * 1000);
}
// öğretici balonları arka arkaya göster: l = [[metin | () => metin, saniye], ...]
let kuyrukZaman = null;
function balonKuyruk(l) {
  clearTimeout(kuyrukZaman);
  const sonraki = () => {
    const x = l.shift(); if (!x) return;
    balon(typeof x[0] === "function" ? x[0]() : x[0], x[1]);
    kuyrukZaman = setTimeout(sonraki, x[1] * 1000 + 250);
  };
  sonraki();
}

// ---------- Sürükle bırak ----------
let tut = null;  // { yolcu, x, y, surukleniyor, hayalet }
document.addEventListener("pointerdown", e => {
  sesBaslat();
  if (demo) return;
  const el = e.target.closest(".yolcu");
  if (!el || bitti || !bolum) return;
  tut = { yolcu: el.dataset.yolcu, x: e.clientX, y: e.clientY, surukleniyor: false, hayalet: null };
});
document.addEventListener("pointermove", e => {
  if (!tut) return;
  if (!tut.surukleniyor && Math.hypot(e.clientX - tut.x, e.clientY - tut.y) > 8) {
    tut.surukleniyor = true;
    const h = yolcuEl(tut.yolcu, { ifade: "saskin" }); h.classList.add("surukle"); titre(6); document.body.appendChild(h); tut.hayalet = h;
    secili = tut.yolcu; bilgiCiz(); vurguKaldir(); iliskiVurgula();
  }
  if (tut.surukleniyor) {
    tut.hayalet.style.left = e.clientX + "px"; tut.hayalet.style.top = e.clientY + "px";
    vurguKaldir();
    const hedef = hedefBul(e.clientX, e.clientY);
    if (hedef) hedef.classList.add("hedef");
  }
});
document.addEventListener("pointerup", e => {
  if (!tut) return;
  const t = tut; tut = null;
  if (!t.surukleniyor) { yolcuSec(t.yolcu); return; }
  t.hayalet.remove(); vurguKaldir();
  const hedef = hedefBul(e.clientX, e.clientY);
  birak(t.yolcu, hedef);
});
document.addEventListener("pointercancel", () => { if (tut && tut.hayalet) tut.hayalet.remove(); tut = null; vurguKaldir(); });

// Yolcuya dokun / Enter: seç ya da bırak. Bekleyen yolcu ilk kez seçilince Pamuk dokun-dokun yerleştirmeyi söyler (bir kez; ek kayıt).
function yolcuSec(y) {
  secili = secili === y ? null : y; ciz();
  if (!secili) return;
  ton(700, .05, "triangle", .03);
  if (yer[y] == null && !demo && !ekVeri.dokunIpucu) { ekVeri.dokunIpucu = 1; ekKaydet(); balon(t("c3.dokunKoltuk"), 3.4); }
}
// Dokun-dokun yerleştirme: bekleyen yolcu seçiliyken boş koltuğa dokunmak onu oraya oturtur (sürüklemeye gerek yok)
document.addEventListener("click", e => {
  if (demo || bitti || !bolum || !secili || yer[secili] != null) return;
  const k = e.target && e.target.closest ? e.target.closest(".koltuk") : null;
  if (!k || k.querySelector(".yolcu") || !k.closest("#vagon")) return;
  birak(secili, k);
});
// Klavye: Tab ile yolcu jetonları ve koltuklar; Enter/Boşluk seç ve oturt; Delete/Backspace koltuktakini perona döndürür; Esc seçimi bırakır.
function odakKoru(f) {
  const a = document.activeElement, ds = a && a.dataset ? a.dataset : {};
  const k = ds.koltuk, y = ds.yolcu;
  f();
  let h = null;
  if (k != null) h = document.querySelector('#vagon .koltuk[data-koltuk="' + k + '"]');
  else if (y) h = document.querySelector('#peron-yolcular .yolcu[data-yolcu="' + y + '"]') || (yer[y] != null ? document.querySelector('#vagon .koltuk[data-koltuk="' + yer[y] + '"]') : null);
  if (!h && !bitti) h = document.querySelector("#b-kalkis") || document.querySelector("#peron-yolcular .yolcu");
  if (h) h.focus({ preventScroll: true });
}
document.addEventListener("keydown", e => {
  if (demo || !bolum || bitti || e.altKey || e.ctrlKey || e.metaKey) return;
  const el = e.target && e.target.closest ? e.target.closest("#peron-yolcular .yolcu, #vagon .koltuk") : null;
  if (!el) return;
  const etkin = e.key === "Enter" || e.key === " " || e.key === "Spacebar";
  if (el.classList.contains("yolcu")) {
    if (etkin) { e.preventDefault(); sesBaslat(); odakKoru(() => yolcuSec(el.dataset.yolcu)); }
    else if (e.key === "Escape" && secili) { e.preventDefault(); odakKoru(() => { secili = null; ciz(); }); }
    return;
  }
  const s = +el.dataset.koltuk, kimde = Object.keys(yer).find(z => yer[z] === s);
  if (etkin) {
    e.preventDefault(); sesBaslat();
    if (secili && secili !== kimde && (yer[secili] == null || !kimde)) odakKoru(() => birak(secili, el));   // seçili yolcuyu bu koltuğa oturt
    else if (kimde) odakKoru(() => yolcuSec(kimde));
    else balon(t("c3.onceYolcu"), 2.6);
  } else if ((e.key === "Delete" || e.key === "Backspace") && kimde) { e.preventDefault(); odakKoru(() => birak(kimde, $("peron-yolcular"))); }
  else if (e.key === "Escape" && secili) { e.preventDefault(); odakKoru(() => { secili = null; ciz(); }); }
});

function hedefBul(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  return el.closest(".koltuk") || el.closest("#peron-yolcular") || (el.closest("#peron") ? $("peron-yolcular") : null);
}
function vurguKaldir() { document.querySelectorAll(".hedef").forEach(e => e.classList.remove("hedef")); }
function iliskiVurgula() { /* ciz() ilişkili koltukları zaten işaretliyor */ }

function birak(y, hedef) {
  const eski = yer[y];
  const oncekiMutlu = new Set(bolum.yolcular.filter(mutluMu));
  isaretTemizle();   // mutsuz işaretleri bir sonraki hamleye kadar durur
  if (hedef && hedef.dataset && hedef.dataset.koltuk != null) {
    const s = +hedef.dataset.koltuk;
    const oradaki = Object.keys(yer).find(k => yer[k] === s);
    if (oradaki && oradaki !== y) { if (eski != null) yer[oradaki] = eski; else delete yer[oradaki]; }
    yer[y] = s;
    sesYerles(); titre(8);
    if (typeof susKalpKonfeti === "function") susKalpKonfeti(hedef.getBoundingClientRect());   // 💞 Kalpli bilet zımbası süsü
    if (!demo) hamleSayi++;
    if (!demo && !ipucuGoruldu("surukle")) { ipucuIsaretle("surukle"); if (!sessizMi()) balon(t("b.rozet"), 4); }   // sessiz vagonda rozet yok
  } else {
    delete yer[y];
  }
  secili = y;
  ciz();
  if (sessizMi()) return;   // sessiz vagon: mutlu/üzgün sesi, hak ve otomatik kalkış yok; oyuncu 🔔 Kalkış'a basar
  // yeni mutlu olanlar için küçük ses
  const yeniMutlu = bolum.yolcular.filter(z => mutluMu(z) && !oncekiMutlu.has(z));
  if (yeniMutlu.length) sesMutlu();
  else if (yer[y] != null && !mutluMu(y)) {
    sesHata();
    if (istekDurumu(y).some(x => x.d === false)) { titre([20]); const el = document.querySelector(`#vagon .yolcu[data-yolcu="${y}"]`); if (el) el.classList.add("yanlis"); }   // yanlış koltuk: kısa sallanma
  }
  yeniMutlu.forEach(z => { const el = document.querySelector(`#vagon .yolcu[data-yolcu="${z}"]`); if (el) el.classList.add("sevin"); });   // mutlu olan yolcu kısa zıplar
  hakYerlesti(y);
  kazandiMi();
}

// ---------- Kazanma ----------
function kazandiMi() {
  if (bitti || sessizMi()) return;
  if (!bolum.yolcular.every(mutluMu)) return;
  kalkis(seferHata === 0 && !ipucuAlindi);
}
function kalkis(kusursuz, ekMetin = "") {
  bitti = true; secili = null; kutlamaIfade = true; isaretTemizle(); ciz();
  sesDuduk(); titre([30, 60, 30]); kalkisAn = zaman;   // kalkisAn: altın düdük süsünün buharı (manzara)
  if (kampanyada() && kusursuz) { kayit.hak = Math.min(HAK_UST, kayit.hak + 2); kaydet(); hakGoster("artti"); balon(t("b.kalkis") + " " + t("b.kusursuz") + ekMetin, ekMetin ? 3.6 : 2.6, "kutla"); }
  else balon(t("b.kalkis"), 2, "kutla");
  hizHedef = 2.4;
  setTimeout(varisGoster, 1600);
}
// 🔔 Kalkış (sessiz vagon): bütün istekler burada, bilinçli bir kontrolle denetlenir
function kalkisKontrol() {
  if (!sessizMi() || bitti || !herkesOturdu()) return;
  kalkisDeneme++;
  const mutsuzlar = bolum.yolcular.filter(y => !mutluMu(y));
  if (!mutsuzlar.length) {
    const kusursuz = kalkisDeneme === 1 && !ipucuAlindi;
    let ek = "";
    if (kampanyada()) {   // tekrar kipinde sessiz vagon serisi ve hak değişmez
      if (kusursuz && ++kayit.sessizSeri >= 3) { kayit.sessizSeri = 0; kayit.hak = Math.min(HAK_UST, kayit.hak + 1); ek = " " + t("b.sessizSeri"); }
      if (!kusursuz) kayit.sessizSeri = 0;
      kaydet();
    }
    kalkis(kusursuz, ek);
    return;
  }
  sesHata(); titre([40, 40, 40]);
  // Aşama 3: ikinci başarısız 🔔 Kalkış'tan sonra Pamuk "Kafanda bir tablo kur" kartını önerir (bir kez)
  if (kalkisDeneme === 2 && typeof gtTabloOner === "function") { const b = bolum; setTimeout(() => { if (bolum === b && !bitti) gtTabloOner(); }, 1400); }
  if (!kampanyada()) {   // tekrar kipi: bilet gitmez, mutsuzlar yine işaretlenir
    isaretTemizle(); mutsuzIsaret = new Set(mutsuzlar);
    mutsuzZaman = setTimeout(() => { mutsuzIsaret = null; if (bolum && !bitti) ciz(); }, 6000);
    secili = null; ciz(); balon(t("c.mutsuz"), 3, "saskin");
    return;
  }
  kayit.sessizSeri = 0;
  if (kayit.hak > 0) {
    kayit.hak--; kaydet(); hakGoster("azaldi");
    isaretTemizle(); mutsuzIsaret = new Set(mutsuzlar);
    mutsuzZaman = setTimeout(() => { mutsuzIsaret = null; if (bolum && !bitti) ciz(); }, 6000);
    secili = null; ciz(); balon(t("b.mutsuz", { n: kayit.hak }), 3, "uzgun");
    return;
  }
  // hak bitti: mevcut davranış — vagon boşalır, oyuncu kilitlenmesin diye 1 hak geri gelir
  kayit.hak = 1; kaydet(); hakGoster("azaldi");
  isaretTemizle(); yer = {}; secili = null; ciz(); balon(t("b.hakBitti"), 2.5, "uzgun");
}

function varisGoster() {
  if (!bitti) return;                   // örnek oynanış bu arada kapatıldıysa
  $("b-arkadas").classList.add("gizli"); $("varis-mevsim").classList.add("gizli");
  if (demo) { $("varis-yildiz").textContent = ""; $("varis-kazanc").textContent = ""; demo.varis(); return; }   // örnek oynanış kayda yazmaz
  const no = bolum.no, kampanya = kip === "kampanya";
  const defterOnce = typeof cekimDefterDurum === "function" ? cekimDefterDurum() : null;
  $("varis-ust").textContent = kampanya ? t("ui.sonraki") : kipYazisi();
  $("varis-ad").textContent = durakAdlari()[1];
  $("varis-hava").textContent = havaMetni();
  const kutu = $("varis-hikaye"); kutu.innerHTML = "";
  if (kampanya) bolum.yolcular.forEach(y => { if (!kayit.tanisilan.includes(y)) kayit.tanisilan.push(y); });   // öbür kiplerde ana kayda yazılmaz

  // Hikâye ilerlemesi yalnız burada okunur (sabit üretim): çift yan yana oturduysa kampanyada o çiftin SIRADAKİ adımı oynanır.
  // Hikâye bittiyse ya da kampanya dışındaysa çiftten biri söz söyler.
  const h = bolum.hikaye;
  const yanyana = !!h && yer[h.a] != null && yer[h.b] != null && yanYana(yer[h.a], yer[h.b]);
  let sozId = null;
  if (yanyana && kampanya && (kayit.hikaye[h.id] || 0) < h.adimlar.length) {
    const adim = kayit.hikaye[h.id] || 0;
    const satirlar = h.adimlar[adim];
    kayit.hikaye[h.id] = adim + 1;
    kutu.innerHTML = `<div class="hikaye-baslik">💞 ${t(`h.${h.id}.baslik`)} · ${adim + 1}/${h.adimlar.length}</div>`;
    satirlar.forEach(([kim], i) => {
      const k = KARAKTERLER[kim];
      const d = document.createElement("div"); d.className = "replik"; d.style.animationDelay = (0.25 + i * 0.7) + "s";
      d.innerHTML = `<span class="yuz">${portreHtml(kim, "normal")}</span><div class="balon"><b>${adi(kim)}</b>${t(`h.${h.id}.${adim}.${i}`)}</div>`;
      kutu.appendChild(d);
    });
    if (adim + 1 === h.adimlar.length) {
      const d = document.createElement("div"); d.className = "soz"; d.style.animationDelay = (0.3 + satirlar.length * 0.7) + "s"; d.classList.add("replik");
      d.textContent = t("ui.hikayeTamam") + " ✨"; kutu.appendChild(d);
    }
    ton(523, .5, "sine", .05, .3); ton(659, .5, "sine", .05, .6);
    if (typeof gtHikayeIzle === "function") gtHikayeIzle(satirlar.length);   // replikler sonuna kadar okununca 💞 +1 (egitim.js)
  } else {
    if (yanyana) {
      const d = document.createElement("div"); d.className = "hikaye-baslik";
      d.innerHTML = `💞 ${portreHtml(h.a, "mutlu", "mini")}${portreHtml(h.b, "mutlu", "mini")} `; d.appendChild(document.createTextNode(t(`h.${h.id}.baslik`)));
      kutu.appendChild(d);
    } else if (h) {
      const d = document.createElement("div"); d.className = "soz";
      d.innerHTML = `${portreHtml(h.a, "normal", "mini")}${portreHtml(h.b, "normal", "mini")} `; d.appendChild(document.createTextNode(t("ui.uzaktan")));
      kutu.appendChild(d);
    }
    const r = rastgele((kip === "gunluk" ? bolum.durakTohum : no) * 31 + 7), y = sec(yanyana ? [h.a, h.b] : bolum.yolcular, r), k = KARAKTERLER[y];
    const d = document.createElement("div"); d.className = "replik"; d.style.animationDelay = ".3s";
    const si = (r() * SOZLER[y].length) | 0;   // sec() ile aynı rastgele adım
    d.innerHTML = `<span class="yuz">${portreHtml(y, "normal")}</span><div class="balon"><b>${adi(y)}</b>${t(`s.${y}.${si}`)}</div>`;
    kutu.appendChild(d);
    sozId = `soz-${y}-${si}`;
  }
  if (kampanya) { kayit.seviye = no + 1; kaydet(); }
  // Kazanılan yıldız (1.1): ipucu → 1; ipucusuz → 2; ipucusuz ve hatasız (sessiz vagonda ilk 🔔 Kalkış) → 3
  const yildiz = ipucuAlindi ? 1 : (bolum.sessiz ? (kalkisDeneme === 1 ? 3 : 2) : (seferHata === 0 ? 3 : 2));
  const sonuc = typeof cekimVaris === "function" ? cekimVaris({ no, yildiz, kip, gunluk: gunlukBilgisi, ipucu: ipucuSayi, hamle: hamleSayi, sure: Math.round((performance.now() - seferBasi) / 1000),
    sozId, hava: { tur: HAVA.tur, gunduz: !!HAVA.gunduz }, defterOnce }) : null;
  varisYildizCiz(yildiz);
  $("varis-kazanc").textContent = "";
  if (sonuc && sonuc.serit && sonuc.serit.length) sonuc.serit.forEach(s => {
    const e = document.createElement("span"); e.className = "kazanc";
    if (s && typeof s === "object") { e.textContent = s.metin; const b = document.createElement("b"); b.className = "kazanc-ek"; b.textContent = s.ek; e.appendChild(b); }
    else e.textContent = s;
    $("varis-kazanc").appendChild(e);
  });
  $("b-devam").textContent = devamYazisi();
  $("b-arkadas").classList.toggle("gizli", kip === "gunluk");   // 📤 Arkadaşına gönder (ikincil): günlükte paylaşım günlük ekranında
  if (typeof cekimVarisEk === "function") cekimVarisEk();   // yılbaşı şeridi, düğme metinleri (cekim.js)
  $("varis").classList.remove("gizli");
  // Aşama 4: replikler okunana kadar "Yola devam" soluk durur (en çok 2,5 sn); dokunulursa replikler hemen tamamlanır, ikinci dokunuşta kart geçilir.
  // Konuşan yolcunun ağzı replik belirirken oynar; hikâye tamamlanınca iki yolcu da mutlu olur.
  const rep = Array.from(kutu.querySelectorAll(".replik")), son = rep.reduce((m, r) => Math.max(m, parseFloat(r.style.animationDelay) || 0), 0);
  const tamam = !!kutu.querySelector(".soz.replik") && yanyana && kampanya;   // hikâye bitti: iki yolcu da mutlu
  rep.forEach(r => { const im = r.querySelector("img.portre"); if (im) setTimeout(() => portreKonus(im, 1300, tamam ? "mutlu" : "normal"), (parseFloat(r.style.animationDelay) || 0) * 1000); });
  clearTimeout(varisBekleZaman); const bk = $("b-devam"); bk.classList.add("bekle");
  varisBekleZaman = setTimeout(() => bk.classList.remove("bekle"), Math.min(2500, son * 1000 + 450));
  $("b-devam").focus({ preventScroll: true });   // klavyeyle oynayan çocuk Enter ile devam eder
}
// Varış kartının birincil düğmesi: kampanya "Yola devam"; tekrar → kampanyaya dön; misafir → kendi seferine dön; günlük → "Sonucu gör"
function devamYazisi() {
  if (kip === "kampanya") return t("ui.devam");
  if (kip === "misafir") return "▶ " + t("c.kendiSefer", { n: kayit.seviye });
  if (kip === "gunluk" && gunlukBilgisi && !gunlukBilgisi.gecmis) return "📅 " + t("c.sonucGor");
  return "▶ " + t("c.devam", { n: kayit.seviye });
}
// Varış kartında kazanılan yıldızlar sırayla dolar (az harekette hepsi birden; ses yine sırayla)
function varisYildizCiz(n) {
  const e = $("varis-yildiz"); e.textContent = "";
  e.setAttribute("aria-label", (typeof Cekicilik !== "undefined" ? Cekicilik.metin("yildiz") : "★") + ": " + n + "/3");
  for (let i = 0; i < 3; i++) {
    const s = document.createElement("span"); s.className = "vy" + (i < n ? " dolu" : ""); s.textContent = i < n ? "★" : "☆";
    s.style.animationDelay = (0.2 + i * 0.28) + "s"; s.setAttribute("aria-hidden", "true"); e.appendChild(s);
    if (i < n) ton(660 + i * 130, .16, "triangle", .05, .2 + i * .28);
  }
}

let varisBekleZaman = null;
$("b-devam").onclick = () => {
  if (demo) { window.ornekOynanisKapat(); return; }
  if ($("b-devam").classList.contains("bekle")) {   // ilk dokunuş: replikler hemen tamamlanır
    clearTimeout(varisBekleZaman); $("b-devam").classList.remove("bekle");
    document.querySelectorAll("#varis-hikaye .replik").forEach(r => { r.style.animation = "none"; r.style.opacity = "1"; });
    return;
  }
  $("varis").classList.add("gizli"); hizHedef = 1;
  const gun = kip === "gunluk" && gunlukBilgisi && !gunlukBilgisi.gecmis ? gunlukBilgisi.anahtar : null;
  if (gun) {   // Günün Seferi: "Sonucu gör" → giriş ekranı arkada, üstte çekirdeğin günlük ekranı (birincil düğmesi 📤 Paylaş)
    arkaBolum(); $("giris").classList.remove("gizli");
    if (typeof cekimGunlukSonuc === "function") cekimGunlukSonuc(gun);
    if (typeof cekimVarisKapandi === "function") cekimVarisKapandi();
    return;
  }
  bolumBaslat(kayit.seviye);   // tekrar, misafir ve geçmiş günlükten sonra da kampanyaya (Sefere devam · Bölüm N) dönülür
  if (typeof cekimVarisKapandi === "function") cekimVarisKapandi();   // büyük kutlamalar, rozetler, sandık: kart kapandıktan sonra
};
$("b-arkadas").onclick = () => { if (!demo && bolum && typeof Cekicilik !== "undefined") { try { Cekicilik.sesCal("dokun"); Cekicilik.bolumPaylas(bolum.no); } catch (e) {} } };

// ---------- Düğmeler ----------
$("b-basla").onclick = () => { sesBaslat(); $("giris").classList.add("gizli"); bolumBaslat(kayit.seviye); };
$("b-bastan").onclick = () => { if (bitti) return; isaretTemizle(); yer = {}; secili = null; ciz(); ton(300, .1, "triangle", .04); };
$("b-ipucu").onclick = () => {
  if (!bitti) ipucuAlindi = true;   // ipucu alınan seferde hak ödülü yok
  if (bitti) return;
  if (!demo) ipucuSayi++;
  // çözüme göre yanlış yerdeki ilk yolcuyu doğru koltuğa taşı (sessiz vagonda önce yanlış oturmuş olanı)
  const y = sessizMi()
    ? bolum.yolcular.find(z => yer[z] != null && yer[z] !== bolum.cozum[z]) || bolum.yolcular.find(z => yer[z] !== bolum.cozum[z])
    : bolum.yolcular.find(z => yer[z] !== bolum.cozum[z] && !mutluMu(z)) || bolum.yolcular.find(z => yer[z] !== bolum.cozum[z]);
  if (!y) return;
  const s = bolum.cozum[y];
  const hedef = document.querySelector(`.koltuk[data-koltuk="${s}"]`);
  balon(t("b.ipucu", { ad: adi(y) }), 2, "mutlu");
  birak(y, hedef);
};
// Ses aç/kapa (☰ menüsünden). Ses bir tercihtir; bugünkü gibi ana kayda yazılır.
function sesDegistir() { kayit.ses = !kayit.ses; kaydet(); if (typeof cekimMenuYenile === "function") cekimMenuYenile(); }

// Kondüktör Defteri: dört deterministik set (Yolcular, Hikâye Sayfaları, Hatıralar, Kartpostallar) cekim.js'te çizilir.
// Veri yalnız ana kayıttan (tanisilan, hikaye, seviye) okunur; deftere hiçbir şey yazılmaz.
function defterAc() {
  if (typeof cekimDefterCiz === "function") cekimDefterCiz($("defter-icerik"));
  $("defter").classList.remove("gizli");
  const k = document.querySelector("#defter .kart"); if (k) k.scrollTop = 0;
}
// (Aşama 2: giriş ekranındaki Defter karesinin yerini 📅 Günün Seferi aldı; Defter Albüm'de ve ☰ menüde)
$("b-defter-kapat").onclick = () => $("defter").classList.add("gizli");
function dilListeAc() { document.querySelectorAll("#dil-liste button").forEach(b => b.classList.toggle("etkin", b.lang === DIL)); $("dil-liste").classList.toggle("gizli"); }
$("b-dil").onclick = dilListeAc;
// oyun ortasında dil değişince: yerleşimi bozmadan bütün metinleri yeniden çiz
function dilYenile() {
  hakGoster(); havaGoster(); if ($("varis-hava").textContent) $("varis-hava").textContent = havaMetni();
  if (bolum) {
    ustYaz($("durak-no").textContent === "▶");   // durak adları, zorluk, kip rozeti
    if (!$("varis").classList.contains("gizli") && !demo) { $("varis-ust").textContent = kip === "kampanya" ? t("ui.sonraki") : kipYazisi(); $("varis-ad").textContent = durakAdlari()[1]; $("b-devam").textContent = devamYazisi(); }
    ciz(); olcekle();
  }
  if (typeof cekimDilYenile === "function") cekimDilYenile();
  if (!$("defter").classList.contains("gizli")) defterAc();
}

// ---------- Pencere manzarası ----------
const tv = $("pencere"), cx = tv.getContext("2d");
let dpr = 1, pw = 0, ph = 0;
function boyutla() {
  dpr = Math.min(devicePixelRatio || 1, 2.5);
  pw = tv.clientWidth; ph = tv.clientHeight;
  tv.width = pw * dpr; tv.height = ph * dpr;
}
addEventListener("resize", boyutla); boyutla();

const yildizlar = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random() * .6, r: Math.random() * 1.2 + .3, f: Math.random() * 6 }));
const evler = Array.from({ length: 40 }, () => ({ x: Math.random() * 1600, w: 14 + Math.random() * 30, h: 10 + Math.random() * 34, isik: Math.random() }));
let kaydir = 0, hiz = 1, hizHedef = 1, zaman = 0, sonTak = 0, kalkisAn = -99;

function manzara(dt) {
  hiz += (hizHedef - hiz) * Math.min(1, dt * 1.5);
  // mevsim (çekirdeğin tarihi): kışın yer, çatılar ve direk başları HER havada karlı; YAĞAN kar yalnız gerçek kar havasında.
  // MV.az: çekirdeğin az hareket ayarı ya da prefers-reduced-motion → manzara kaymaz, yıldızlar parlamaz, yağış 1/4 ve yavaş, şimşek yok
  const MV = typeof gtMevsim === "function" ? gtMevsim() : { ad: "", yilbasi: false, az: false };
  if (!MV.az) kaydir += dt * 90 * hiz;
  zaman += dt;
  const c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  // gökyüzü: varış istasyonunun havası (hava.js)
  const H = HAVA, gun = H.gunduz, tur = H.tur, karli = tur === "kar";
  const yerKarli = karli || MV.ad === "kis";
  const renk = HAVA_GOK[tur][gun ? 1 : 0];
  const g = c.createLinearGradient(0, 0, 0, ph); g.addColorStop(0, renk[0]); g.addColorStop(1, renk[1]);
  c.fillStyle = g; c.fillRect(0, 0, pw, ph);
  if (MV.ad === "ilkbahar" && !gun) { c.fillStyle = "rgba(255,190,220,.08)"; c.fillRect(0, 0, pw, ph); }   // ilkbaharda alacakaranlık daha açık
  if (!gun && (tur === "acik" || tur === "bulut")) {
    const parlak = tur === "acik" ? 1 : .35;
    yildizlar.forEach(s => { c.fillStyle = `rgba(255,255,240,${(.4 + Math.sin((MV.az ? 0 : zaman) * 2 + s.f) * .3) * parlak})`; c.beginPath(); c.arc(s.x * pw, s.y * ph, s.r, 0, 7); c.fill(); });
    // ay (🌙 Ay rozeti süsü takılıysa büyür ve hale kazanır)
    const ayR = takiliSus.boyun === "ay" ? 20 : 16, ax = pw * .78, ay = ph * .3;
    if (ayR > 16) {   // hale
      const hl = c.createRadialGradient(ax, ay, ayR * .6, ax, ay, ayR * 2.4); hl.addColorStop(0, "rgba(255,243,207,.38)"); hl.addColorStop(1, "rgba(255,243,207,0)");
      c.fillStyle = hl; c.beginPath(); c.arc(ax, ay, ayR * 2.4, 0, 7); c.fill();
    }
    // hilal kesimle çizilir (eskiden üstüne gök renginde daire konuyordu; degradeli gökte koyu bir leke kalıyordu)
    c.save(); c.beginPath(); c.arc(ax, ay, ayR, 0, 7); c.clip();
    c.fillStyle = "#fff3cf"; c.beginPath(); c.rect(ax - ayR, ay - ayR, ayR * 2, ayR * 2); c.arc(ax + ayR * .44, ay - ayR * .25, ayR * .875, 0, 7); c.fill("evenodd"); c.restore();
  }
  if (gun && (tur === "acik" || tur === "bulut")) {
    // güneş
    const gx = pw * .78, gy = ph * .28;
    const hale = c.createRadialGradient(gx, gy, 6, gx, gy, 46); hale.addColorStop(0, "rgba(255,240,170,.9)"); hale.addColorStop(1, "rgba(255,240,170,0)");
    c.fillStyle = hale; c.beginPath(); c.arc(gx, gy, 46, 0, 7); c.fill();
    c.fillStyle = "#fff4b8"; c.beginPath(); c.arc(gx, gy, 17, 0, 7); c.fill();
  }
  // bulutlar
  const bulutRenk = gun ? (tur === "acik" || tur === "bulut" || karli ? "rgba(255,255,255,.88)" : tur === "firtina" ? "rgba(70,76,88,.95)" : "rgba(150,158,168,.92)")
                        : (tur === "firtina" ? "rgba(28,30,40,.95)" : "rgba(58,62,86,.85)");
  for (let i = 0; i < HAVA_BULUT_SAYI[tur]; i++) {
    const b = bulutlar[i], x = ((b.x - kaydir * .08 * b.h) % 1400 + 1400) % 1400 - 120;
    if (x < pw + 20) bulutCiz(c, x, ph * (.08 + b.y), b.s * (tur === "acik" ? .8 : 1.2), bulutRenk);
  }
  // uzak tepeler (karda ve kış mevsiminde beyaz; sonbaharda turuncu-kahve)
  c.fillStyle = yerKarli ? (gun ? "#e8eef3" : "#7c88a8") : MV.ad === "sonbahar" ? (gun ? "#a0703a" : "#2e2030") : gun ? (tur === "acik" ? "#5d8a5e" : "#56705a") : "#1c1b3d";
  c.beginPath(); c.moveTo(0, ph);
  const tepeY = x => ph * .62 - Math.sin((x + kaydir * .15) * .012) * 14 - Math.sin((x + kaydir * .15) * .031) * 6;
  for (let x = 0; x <= pw; x += 8) c.lineTo(x, tepeY(x));
  c.lineTo(pw, ph); c.fill();
  if (typeof gtTepeSusu === "function") gtTepeSusu(c, pw, ph, tepeY, kaydir, gun, MV);   // ilkbahar çiçekleri
  // kasaba (gündüz açık havada ışıklar sönük; yılbaşında bazı pencerelerde renkli ışıklar)
  const isikYak = !gun || tur === "firtina" || tur === "yagmur" || tur === "sis";
  const ISIK_RENK = ["255,205,120", "255,120,120", "130,230,150", "130,180,255"];
  evler.forEach((e, k) => {
    const x = ((e.x - kaydir * .45) % 1600 + 1600) % 1600 - 100; if (x > pw + 50) return;
    c.fillStyle = gun ? "#5b4e5c" : "#151230"; c.fillRect(x, ph * .8 - e.h, e.w, e.h + 20);
    if (yerKarli) { c.fillStyle = gun ? "#ffffff" : "#c9d2e6"; c.fillRect(x - 1, ph * .8 - e.h - 3, e.w + 2, 4); }
    if (isikYak && e.isik > .35) { const ir = MV.yilbasi ? ISIK_RENK[k % 4] : ISIK_RENK[0]; c.fillStyle = `rgba(${ir},${(gun ? .45 : .6) + (MV.az ? 0 : Math.sin(zaman + e.x) * .15)})`; c.fillRect(x + 4, ph * .8 - e.h + 5, 4, 4); if (e.w > 26) c.fillRect(x + e.w - 9, ph * .8 - e.h + 5, 4, 4); }
  });
  // yakın direkler (kışın başları karlı, yılbaşında kolda küçük çelenk)
  c.fillStyle = gun ? "#2b2430" : "#0a0816";
  const direkX = []; for (let i = 0; i < 4; i++) { const x = ((i * 260 - kaydir * 2.2) % 1040 + 1040) % 1040 - 60; direkX.push(x); c.fillRect(x, ph * .2, 5, ph); c.fillRect(x - 14, ph * .25, 34, 3); }
  c.strokeStyle = gun ? "rgba(43,36,48,.8)" : "rgba(10,8,22,.8)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, ph * .27); c.lineTo(pw, ph * .27); c.stroke();
  if (typeof gtDirekSusu === "function") gtDirekSusu(c, ph, direkX, yerKarli, gun, MV, zaman);
  // yağış: yağmur / fırtına çizgi, kar tane (trenin hızıyla geriye doğru eğik). Az harekette kar taneleri durur.
  if (damlalar.length) {
    if (karli) {
      c.fillStyle = "rgba(255,255,255,.9)";
      damlalar.forEach((d, k) => {
        if (MV.az && k % 4) return;   // az harekette tanelerin dörtte biri, yavaş
        {
          const a = MV.az ? .3 : 1;
          d.y += d.v * .004 * a; d.x -= (.0009 * hiz + Math.sin(zaman + d.f) * .0006) * a;
          if (d.y > 1) { d.y = 0; d.x = Math.random(); } if (d.x < 0) d.x += 1;
        }
        c.beginPath(); c.arc(d.x * pw, d.y * ph, d.r, 0, 7); c.fill();
      });
    } else {
      const firt = tur === "firtina";
      c.strokeStyle = gun ? "rgba(225,235,245,.55)" : "rgba(170,190,230,.5)"; c.lineWidth = firt ? 1.3 : 1;
      c.beginPath();
      damlalar.forEach((d, k) => {
        if (MV.az && k % 4) return;   // az harekette damlaların dörtte biri, yavaş
        const a = MV.az ? .3 : 1;
        d.y += d.v * (firt ? .045 : .032) * a; d.x -= (firt ? .012 : .007) * hiz * a;
        if (d.y > 1) { d.y -= 1; d.x = Math.random(); } if (d.x < 0) d.x += 1;
        const x = d.x * pw, y = d.y * ph; c.moveTo(x, y); c.lineTo(x - (firt ? 9 : 5) * hiz, y + (firt ? 16 : 12));
      });
      c.stroke();
    }
  }
  // fırtınada şimşek
  if (tur === "firtina") {
    sonrakiSimsek -= dt;
    if (sonrakiSimsek <= 0) { simsek = 1; sonrakiSimsek = 4 + Math.random() * 6; ton(55, 1.2, "sawtooth", .03, .35); }
    if (simsek > 0 && MV.az) simsek = 0;   // ışığa duyarlılık: az harekette şimşek parlaması yok (gök gürültüsü kalır)
    if (simsek > 0) { c.fillStyle = `rgba(235,240,255,${simsek * .55})`; c.fillRect(0, 0, pw, ph); simsek = Math.max(0, simsek - dt * 3); }
  }
  // sis
  if (tur === "sis") {
    const s = c.createLinearGradient(0, ph * .35, 0, ph); s.addColorStop(0, gun ? "rgba(225,228,230,0)" : "rgba(120,124,140,0)"); s.addColorStop(1, gun ? "rgba(225,228,230,.75)" : "rgba(120,124,140,.6)");
    c.fillStyle = s; c.fillRect(0, 0, pw, ph);
  }
  // vagon duvarı ve pencere çerçeveleri
  const pg = (pw - 36) / 2, pt = 12, py = ph - 24;
  const po = { pw, ph, pg, pt, py, zaman, gun, tur, hiz, MV };
  if (typeof gtPencereArka === "function") gtPencereArka(c, po);   // camın ardı/üstü: altın buhar, kırağı, ateş böcekleri, yapraklar
  c.fillStyle = takiliSus.duvar === "duvar" ? "#1d2850" : "#3b2a3f"; c.beginPath(); c.rect(0, 0, pw, ph);   // 🌌 Gece mavisi vagon süsü
  [[12, pt], [24 + pg, pt]].forEach(([x, y]) => { yuvarlakDortgen(c, x, y, pg, py, 16); });
  c.fill("evenodd");
  c.strokeStyle = "#c9a35a"; c.lineWidth = 2.5;
  [[12, pt], [24 + pg, pt]].forEach(([x, y]) => { c.beginPath(); yuvarlakDortgen(c, x, y, pg, py, 16); c.stroke(); });
  // cam yansıması
  c.fillStyle = "rgba(255,255,255,.05)"; c.beginPath(); c.moveTo(30, pt); c.lineTo(70, pt); c.lineTo(30, pt + py); c.fill();
  if (typeof gtPencereOn === "function") gtPencereOn(c, po);   // duvar önü: perdeler, tavan ampulleri, pervazdaki Pamuk
  // ray sesi
  if (zaman - sonTak > .85 / hiz && !sesAz() && !document.querySelector(".alt-sayfa:not(.gizli)")) { sonTak = zaman; tak(0, .04); tak(.11, .03); }
  // vagon sallantısı
  const vg = $("vagon");
  if (MV.az) { if (vg.style.transform) vg.style.transform = ""; }   // az harekette vagon sallanmaz
  else vg.style.transform = `translateY(${Math.sin(zaman * 3.1) * .8}px)`;
}
function yuvarlakDortgen(c, x, y, w, h, r) {
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

let once = performance.now();
function dongu(t) { const dt = Math.min(.05, (t - once) / 1000); once = t; manzara(dt); requestAnimationFrame(dongu); }
requestAnimationFrame(dongu);

// giriş arkasında örnek vagon
bolum = bolumUret(kayit.seviye); ustYaz(false); ciz(); olcekle();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

// ---------- Pamuk'a dokunmak (Aşama 4): mırlar, kuyruğunu sallar, mutlu olur; ipucu vermez (sessiz vagonda da böyle) ----------
$("pencere").addEventListener("pointerdown", e => {
  if (demo || !pamukKutu) return;
  const r = $("pencere").getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = pamukKutu, pay = 8;
  if (x < k.x - pay || x > k.x + k.s + pay || y < k.y - pay || y > k.y + k.s + pay) return;
  sesBaslat(); sesMirla(); titre(10); pamukHis = zaman + 1.4;
});
