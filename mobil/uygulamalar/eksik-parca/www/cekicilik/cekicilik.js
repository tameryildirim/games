"use strict";
// ============================================================================================================
// ORTAK ÇEKİCİLİK ÇEKİRDEĞİ — beş oyunda birebir aynı dosya.
// Asıl kopya Games/cekicilik.js; her oyunun klasörüne BAYT BAYT kopyalanır, oyun içinde DEĞİŞTİRİLMEZ (cmp ile denetlenir).
// Yanında Games/cekicilik.css gelir: görünüm yalnız --ck-* CSS değişkenleriyle temalanır (oyunun style.css'i verir).
// Bağımlılık yok; zorluk.js varsa ondan bağımsız çalışır. Reklam, satın alma, dış bağlantı, izleme YOK; çevrim dışı çalışır.
//
// KAYIT: kendi verisini AYRI anahtarda tutar: "<oyun>-cekim-v1" (ör. "kok-cekim-v1"). Oyunun ana kaydına ASLA yazmaz;
//   ilerlemeyi yalnız oyunun verdiği ilerleme() geri çağrısından OKUR. Yüklerken yazmaz; bozuk/eski veride çökmez
//   (bozuk ham metin ilk kayıtta "<anahtar>-bozuk" anahtarına bir kez saklanır). Harcanan yıldız çekirdekte tutulur.
//
// KURULUM (oyunun game.js'inde, kaydı yükledikten sonra):
//   Cekicilik.kur({
//     oyun: "kok", ad: "Kök", simge: "🌳",                 // ad: metin | {tr,en,…} | anahtar (t ile çevrilir) | işlev(dil)
//     dil: () => DIL, t: (k, v) => t(k, v),                 // oyunun etkin dili ve çeviri işlevi (oyun metinleri için)
//     ilerleme: () => ({ seviye: kayit.seviye, yildizlar: kayit.yildiz, toplamYildiz }),  // salt okunur; seviye = oynanacak bölüm
//     odul: (tur, miktar, bilgi) => { … },                  // oyun kendi para birimini verir (bilgi.kaynak: sandik|bolge|set)
//     odulTurleri: { yagmur: { simge: "🌧️", ad: {tr: "Yağmur", en: "Rain"} } },          // ödül gösterimi
//     bolumAc: (no, { misafir, kaynak, tekrar }) => { … },  // haritadan / ?bolum= bağlantısından bölüm açar
//     gunlukBaslat: bilgi => { … },                         // günün bulmacası (bilgi: anahtar, no, z, tohum, r(), gecmis)
//     bolgeler: [{ ad, simge: "🌱", renk: "#6c4", zemin: "#efe", sahne: (c, w, h, t) => {}, odul: {tur, miktar} }],
//     sandik: { esikler: [10, 25, 45], odul: i => ({ tur: "yagmur", miktar: 1 }) },
//     album: { setler: [{ id, ad, simge, odul, ogeler: [{ id, ad, emoji, ciz(c, w, h, oge, acik) }] }] },
//     rozetler: [{ id, simge, ad?, aciklama?, sayac: "bolum", hedef: 10 } | { id, simge, ad, kosul: d => bool }],
//     yuvalar: [{ id: "sapka", ad, konum: "bas"|"yuz"|"boyun"|"el"|"arka" }],
//     susler: [{ id, yuva: "sapka", ad, emoji: "🎩", fiyat: 15 }],
//     bilgiKartlari: [{ id, mekanik, simge, baslik, metin, hayat, soru: { metin, secenekler: [..], dogru: 0 }, beceri }],
//     beceriler: ["mantik", "planlama", "uzamsal", "oruntu", "sabir", { id, ad, simge }],
//     beceriAgirlik: { mantik: 2, planlama: 1 },            // bölüm başına puan ağırlığı (ya da beceriPuani(olay, veri) → {id: puan})
//     maskot: { ad, ciz: (c, w, h, { ifade, t, susler, mevsim }) => {} },   // yoksa çekirdeğin sevimli rehberi çizilir
//     sesAyari: { oku: () => kayit.ses, yaz: b => { kayit.ses = b; kaydet(); } },   // ses ayarını oyunla eşler
//     sesCal: tur => {},                                    // dokun|ac|kazan|hata|sandik|tik; yoksa çekirdeğin minik sesi
//     ayarDegisti: (ad, deger) => {}, susDegisti: takililar => {},
//   });
//   Seçenekler (isteğe bağlı): toplamBolum (1000), albumAraligi (5), gunlukBant ([Paz..Cmt eşdeğer bölüm]), sandikAlbum (true),
//   otomatikBildir (true), baglanti (true: ?bolum / ?gun işlenir), zamanlayici (true), varsayilanRozetler (true),
//   bolgeOdul (her bölge sonu ödülü), tarih (() => Date, test), depo ({getItem,setItem}, test), rastgele (işlev, test),
//   anahtar ("…cekim…" içermeli; yoksa "<oyun>-cekim-v1"), anaKayit (oyunun ana anahtarı: buna yazma girişimi hata verir),
//   yerelPaylasim (false → navigator.share yerine hep panoya kopyala), baglantiTemizle (false → ?bolum/?gun adreste kalır),
//   harita (false → harita sekmesi yok).
//
// OLAYLAR: Cekicilik.olay(ad, veri) → kazanımlar dizisi [{tur, simge, baslik, metin, buyuk?, odul?}] (sırayla bildirilir:
//   küçükler alttan bildirim, büyükler — bölge sonu, set — kutlama penceresi; pencere açıkken bildirimler bekler).
//   "bolumBitti" { no, yildiz 0–3, ipucu, hamle, sure (sn), gunluk: true|"YYYY-AA-GG", misafir }  ← ÖNCE oyun kendi kaydını yazar.
//   "mekanik" { id }  → o mekaniğin bilgi kartı ilk kez gösterilir.   "tekrar" (yeniden dene; sabır puanı)   "ipucu".
//   Başka her ad bir sayaçtır (sayac[ad] += veri.miktar || 1); rozet koşulları kullanabilir.  Cekicilik.yenile(): oyun kaydı
//   sonradan değiştiyse sandık/rozetleri yeniden denetler.  Cekicilik.bekle(true|false): bildirim ve kutlamaları bekletir.
//
// EKRANLAR: Cekicilik.ac("gunluk"|"harita"|"album"|"rozetler"|"susler"|"bilgi"|"sandik"|"ogretmen"|"ayarlar"|"kart"|"mola", sec)
//   sec: { gun: "YYYY-AA-GG" } (gunluk), { id } (kart), { i } (sandik).  Cekicilik.kapat() hepsini kapatır.
//   Cekicilik.dugme(ekran, { etiket: true }) → yeni-öğe noktalı hazır giriş düğmesi.  Cekicilik.dilDegisti() dil değişince.
//   Erişilebilirlik ayarları <html>'e sınıf olarak uygulanır: ck-buyuk-yazi, ck-yuksek-karsitlik, ck-renk-koru, ck-az-hareket;
//   mevsim: ck-mevsim-kis|ilkbahar|yaz|sonbahar ve ck-yilbasi (15 Ara–7 Oca).  Cekicilik.parcacik(kap, {tur, adet}) mevsim
//   parçacığı ekler (azaltılmış harekette hiç çizilmez).  Cekicilik.maskot(boy, ifade) → canlı maskot tuvali.
//   Arayüz kökü (.ck-kok) dokunma/klavye olaylarını oyuna sızdırmaz; Esc kapatır, odak tuzağı ve odak geri dönüşü vardır.
// ============================================================================================================
const Cekicilik = (() => {
  const SURUM = 1;
  const KORUNAN = ["fener-adasi-v1", "gece-treni-v1", "kok-kayit-v1", "simit-sarayi-v1", "uykucu-v1"];
  const BOLGE_BOY = 20;
  const MOLA_SECENEK = [0, 15, 20, 30, 45, 60];
  const AYARLAR = ["buyukYazi", "yuksekKarsitlik", "renkKoru", "azHareket", "ses"];
  const AYAR_SINIF = { buyukYazi: "ck-buyuk-yazi", yuksekKarsitlik: "ck-yuksek-karsitlik", renkKoru: "ck-renk-koru", azHareket: "ck-az-hareket" };
  const AYAR_SIMGE = { buyukYazi: "🔠", yuksekKarsitlik: "🌓", renkKoru: "🎨", azHareket: "🐢", ses: "🔊" };
  const BECERI_SIMGE = { mantik: "🧩", planlama: "🗺️", uzamsal: "🧊", oruntu: "🔷", sabir: "🐢" };
  const GUNLUK_BANT = [50, 8, 20, 40, 70, 110, 160];   // Paz, Pzt … Cmt: o günün eşdeğer bölüm numarası (zorluk tabanı)
  const GUN_NOKTA = [3, 1, 2, 3, 3, 4, 5];             // zorluk noktası (1–5): Pzt en kolay, Cmt en zor, Paz orta
  const EKRAN_SIMGE = { gunluk: "📅", harita: "🗺️", merkez: "🗺️", sandik: "🎁", album: "📔", rozetler: "🏅", susler: "🎀", bilgi: "💡", ogretmen: "🎓", ayarlar: "⚙️" };
  const GUN_MS = 86400000;

  // ---------------------------------------------------------------- saf yardımcılar (DOM'suz, test edilebilir)
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const tam = (x, a, b, v) => { const n = typeof x === "string" && x.trim() === "" ? NaN : Number(x); return Number.isFinite(n) ? sinir(Math.floor(n), a, b) : v; };
  const iki = n => (n < 10 ? "0" : "") + n;
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";   // kayıttan prototip kirliliği olmasın
  const tekilMetinler = l => Array.isArray(l) ? [...new Set(l.filter(x => typeof x === "string" && x.length < 200))].slice(0, 5000) : [];
  const tekilSayilar = (l, ust) => Array.isArray(l) ? [...new Set(l.map(x => tam(x, 0, 1e7, -1)).filter(x => x >= 0))].slice(0, ust) : [];

  function tarihAnahtar(d) {
    const t = d instanceof Date ? d : new Date(d);
    if (isNaN(t)) return null;
    return t.getFullYear() + "-" + iki(t.getMonth() + 1) + "-" + iki(t.getDate());   // YEREL takvim günü
  }
  function anahtarCoz(k) {
    const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof k === "string" ? k : "");
    if (!r) return null;
    const y = +r[1], a = +r[2], g = +r[3];
    if (y < 2000 || y > 2999 || a < 1 || a > 12 || g < 1 || g > 31) return null;
    const ms = Date.UTC(y, a - 1, g), d = new Date(ms);
    if (d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
    return { y, a, g, gun: Math.round(ms / GUN_MS) };   // UTC gün numarası: yaz saati ve saat diliminden etkilenmez
  }
  const gecerliAnahtar = k => !!anahtarCoz(k);
  const gunNo = k => { const c = anahtarCoz(k); return c ? c.gun : NaN; };
  const gunFarki = (a, b) => gunNo(b) - gunNo(a);   // b − a (gün)
  function noAnahtar(n) { const d = new Date(n * GUN_MS); return d.getUTCFullYear() + "-" + iki(d.getUTCMonth() + 1) + "-" + iki(d.getUTCDate()); }
  const gunEkle = (k, n) => { const g = gunNo(k); return isNaN(g) ? null : noAnahtar(g + n); };
  const haftaGunu = k => { const g = gunNo(k); return isNaN(g) ? -1 : new Date(g * GUN_MS).getUTCDay(); };   // 0 Paz … 6 Cmt
  const haftaBasi = k => gunEkle(k, -((haftaGunu(k) + 6) % 7));   // Pazartesi

  function tohum(metin) {   // FNV-1a 32 bit
    let x = 0x811c9dc5; const s = String(metin);
    for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function rastgele(t) {   // mulberry32
    let a = t >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  // zorluk.js'teki tabanla aynı eğri: bölüm numarası → 0–1 zorluk (dişsiz)
  function tabanZ(no) { const n = Math.max(1, no); const t = Math.min(1, Math.log(1 + (n - 1) / 80) / Math.log(1 + 999 / 80)); return +(.05 + .85 * t).toFixed(3); }
  function gunlukBilgiSaf(oyun, k, bant) {
    const hg = haftaGunu(k);
    if (hg < 0) return null;
    const b = Array.isArray(bant) && bant.length === 7 ? bant : GUNLUK_BANT;
    const no = tam(b[hg], 1, 100000, GUNLUK_BANT[hg]), t = tohum(oyun + "|gunluk|" + k), nokta = GUN_NOKTA[hg];
    return { anahtar: k, haftaGunu: hg, no, z: tabanZ(no), nokta, etiket: nokta <= 2 ? "kolay" : nokta === 3 ? "orta" : nokta === 4 ? "zor" : "cokZor", tohum: t, r: rastgele(t) };
  }
  function enUzunSeri(kumeler) {
    const l = [...kumeler].map(gunNo).filter(x => !isNaN(x)).sort((a, b) => a - b);
    let en = 0, su = 0, onceki = null;
    for (const g of l) { su = onceki !== null && g === onceki + 1 ? su + 1 : g === onceki ? su : 1; en = Math.max(en, su); onceki = g; }
    return en;
  }
  // Seri: bugün çözüldüyse bugünden, değilse dünden geriye kesintisiz gün sayısı. Dün de yoksa 0 (kaçırılan gün sıfırlar).
  function seriHesapla(gunluk, bugun) {
    const kume = new Set(Object.keys(nesneMi(gunluk) ? gunluk : {}).filter(gecerliAnahtar));
    const bugunVar = kume.has(bugun);
    let k = gecerliAnahtar(bugun) ? (bugunVar ? bugun : gunEkle(bugun, -1)) : null, n = 0;
    while (k && kume.has(k)) { n++; k = gunEkle(k, -1); }
    return { uzunluk: n, bugunCozuldu: bugunVar, enUzun: Math.max(n, enUzunSeri(kume)) };
  }
  // Sandık eşikleri: varsayılan 10, 25, 45, 70, 100, 135 … (aralık 5'er büyür) ya da oyunun dizisi (sonrası son adımla sürer)
  function sandikEsik(i, esikler) {
    if (Array.isArray(esikler) && esikler.length) {
      const l = esikler.map(x => tam(x, 1, 1e7, 1)).sort((a, b) => a - b);
      if (i < l.length) return l[i];
      const son = l[l.length - 1], adim = l.length > 1 ? Math.max(1, son - l[l.length - 2]) : Math.max(1, son);
      return son + (i - l.length + 1) * adim;
    }
    return 10 * (i + 1) + 5 * i * (i + 1) / 2;
  }
  function sandikSayisi(toplam, esikler) { let i = 0; while (i < 5000 && sandikEsik(i, esikler) <= toplam) i++; return i; }
  function mevsim(d) {
    const t = d instanceof Date && !isNaN(d) ? d : new Date();
    const a = t.getMonth() + 1, g = t.getDate();
    const ad = a === 12 || a <= 2 ? "kis" : a <= 5 ? "ilkbahar" : a <= 8 ? "yaz" : "sonbahar";
    const yilbasi = (a === 12 && g >= 15) || (a === 1 && g <= 7);
    return { ad, yilbasi, parcacik: { kis: "kar", ilkbahar: "cicek", yaz: "isik", sonbahar: "yaprak" }[ad],
      simge: yilbasi ? "🎄" : { kis: "❄️", ilkbahar: "🌸", yaz: "☀️", sonbahar: "🍂" }[ad] };
  }
  // ?bolum=N (1–100000, yalnız rakam) ve ?gun=YYYY-AA-GG (geçerli ve bugünden ileri değil). Geçersiz girdi → null.
  function baglantiAyristir(arama, bugun) {
    const o = { bolum: null, gun: null };
    let p;
    try { p = new URLSearchParams(typeof arama === "string" ? arama : ""); } catch (e) { return o; }
    const b = p.get("bolum");
    if (b != null && /^\s*\d{1,6}\s*$/.test(b)) { const n = parseInt(b, 10); if (n >= 1 && n <= 100000) o.bolum = n; }
    const g = p.get("gun");
    if (g != null) { const k = g.trim(); if (gecerliAnahtar(k) && (!gecerliAnahtar(bugun) || gunFarki(k, bugun) >= 0)) o.gun = k; }
    return o;
  }
  // Kapı sorusu: 3–9 arası iki sayının çarpımı. Arapça/Hint/tam genişlik rakamlar da kabul edilir.
  function kapiSorusu(r) { const f = typeof r === "function" ? r : Math.random; const a = 3 + Math.floor(f() * 7), b = 3 + Math.floor(f() * 7); return { a, b, cevap: a * b }; }
  function rakamlariCevir(s) {
    return String(s == null ? "" : s).replace(/[٠-٩۰-۹०-९０-９]/g, c => {
      const k = c.charCodeAt(0);
      return String(k - (k >= 0xFF10 ? 0xFF10 : k >= 0x0966 ? 0x0966 : k >= 0x06F0 ? 0x06F0 : 0x0660));
    });
  }
  function kapiDenetle(soru, girdi) { const s = rakamlariCevir(girdi).trim(); return !!soru && /^\d{1,3}$/.test(s) && +s === soru.cevap; }
  function sureMetni(sn) { const s = Math.max(0, Math.round(sn || 0)); return Math.floor(s / 60) + ":" + iki(s % 60); }

  // ---------------------------------------------------------------- durum
  let S = null, V = null, depo = null, ANAHTAR = "", bozukHam = null;
  let saat = () => new Date();
  let BOLGELER = [], SETLER = [], OGE_HARITA = {}, ROZETLER = [], YUVALAR = [], SUSLER = [], SUS_HARITA = {}, KARTLAR = [], KART_HARITA = {}, KART_MEKANIK = {}, BECERILER = [], BECERI_IDS = new Set();
  const bugun = () => tarihAnahtar(saat());

  function bosVeri() {
    return { v: SURUM, gunluk: {}, enUzunSeri: 0, sandik: [], sandikBildirilen: 0, album: {}, setOdul: [], rozet: {}, sayac: {},
      sus: { acik: [], takili: {}, harcanan: 0 }, bolgeOdul: [], kart: {}, beceri: {}, enYuksek: 0, misafir: {}, yeni: { oge: [], rozet: [] },
      ayar: { buyukYazi: false, yuksekKarsitlik: false, renkKoru: false, azHareket: false, ses: true, mola: 0 }, sure: {} };
  }
  // Ham kaydı onarır: tür denetimi, sınırlar, bilinmeyen alanlar korunur (ileri sürümlerle uyum). Asla atmaz.
  function temizle(h) {
    const v = bosVeri();
    if (!nesneMi(h)) return v;
    Object.keys(h).forEach(k => { if (guvenli(k) && !Object.prototype.hasOwnProperty.call(v, k)) v[k] = h[k]; });
    if (nesneMi(h.gunluk)) Object.keys(h.gunluk).filter(guvenli).filter(gecerliAnahtar).sort().slice(-400).forEach(k => {
      const s = h.gunluk[k];
      if (nesneMi(s)) v.gunluk[k] = { yildiz: tam(s.yildiz, 0, 3, 0), ipucu: tam(s.ipucu, 0, 1e6, 0), hamle: tam(s.hamle, 0, 1e7, 0), sure: tam(s.sure, 0, 1e7, 0), deneme: tam(s.deneme, 1, 1e6, 1) };
    });
    v.enUzunSeri = tam(h.enUzunSeri, 0, 1e6, 0);
    v.sandik = tekilSayilar(h.sandik, 5000);
    v.sandikBildirilen = tam(h.sandikBildirilen, 0, 1e6, 0);
    if (nesneMi(h.album)) Object.keys(h.album).filter(guvenli).forEach(k => { if (Array.isArray(h.album[k])) v.album[k] = tekilMetinler(h.album[k]); });
    v.setOdul = tekilMetinler(h.setOdul);
    if (nesneMi(h.rozet)) Object.keys(h.rozet).filter(guvenli).forEach(k => { v.rozet[k] = gecerliAnahtar(h.rozet[k]) ? h.rozet[k] : "2000-01-01"; });
    if (nesneMi(h.sayac)) Object.keys(h.sayac).filter(guvenli).forEach(k => { const n = Number(h.sayac[k]); if (Number.isFinite(n) && n >= 0) v.sayac[k] = Math.min(n, 1e9); });
    if (nesneMi(h.sus)) {
      v.sus.acik = tekilMetinler(h.sus.acik);
      if (nesneMi(h.sus.takili)) Object.keys(h.sus.takili).filter(guvenli).forEach(y => { if (typeof h.sus.takili[y] === "string") v.sus.takili[y] = h.sus.takili[y]; });
      v.sus.harcanan = tam(h.sus.harcanan, 0, 1e9, 0);
    }
    v.bolgeOdul = tekilSayilar(h.bolgeOdul, 10000);
    if (nesneMi(h.kart)) Object.keys(h.kart).filter(guvenli).forEach(k => { const c = h.kart[k]; if (nesneMi(c)) v.kart[k] = { g: gecerliAnahtar(c.g) ? c.g : "2000-01-01", d: c.d === true }; });
    if (nesneMi(h.beceri)) Object.keys(h.beceri).filter(guvenli).forEach(k => { const n = Number(h.beceri[k]); if (Number.isFinite(n) && n >= 0) v.beceri[k] = Math.min(n, 1e9); });
    v.enYuksek = tam(h.enYuksek, 0, 1e7, 0);
    if (nesneMi(h.misafir)) Object.keys(h.misafir).filter(guvenli).filter(k => /^\d{1,6}$/.test(k)).slice(-50).forEach(k => { v.misafir[k] = tam(h.misafir[k], 0, 3, 0); });
    if (nesneMi(h.yeni)) { v.yeni.oge = tekilMetinler(h.yeni.oge); v.yeni.rozet = tekilMetinler(h.yeni.rozet); }
    if (nesneMi(h.ayar)) {
      AYARLAR.forEach(a => { if (typeof h.ayar[a] === "boolean") v.ayar[a] = h.ayar[a]; });
      const m = tam(h.ayar.mola, 0, 600, 0);
      v.ayar.mola = MOLA_SECENEK.includes(m) ? m : 0;
    }
    if (nesneMi(h.sure)) Object.keys(h.sure).filter(guvenli).filter(gecerliAnahtar).sort().slice(-60).forEach(k => { const n = Number(h.sure[k]); if (Number.isFinite(n) && n >= 0) v.sure[k] = Math.min(n, 86400); });
    v.v = Math.max(SURUM, tam(h.v, 0, 1e6, SURUM));
    return v;
  }
  function yukle() {
    bozukHam = null;
    let ham = null, o = null;
    try { ham = depo ? depo.getItem(ANAHTAR) : null; } catch (e) { ham = null; }
    if (ham != null && ham !== "") {
      try { o = JSON.parse(ham); } catch (e) { o = null; }
      if (!nesneMi(o)) { o = null; bozukHam = String(ham).slice(0, 200000); }
    }
    V = temizle(o);   // yüklerken YAZILMAZ
  }
  function kaydet() {
    if (!V || !depo) return;
    try {
      if (bozukHam != null) { if (depo.getItem(ANAHTAR + "-bozuk") == null) depo.setItem(ANAHTAR + "-bozuk", bozukHam); bozukHam = null; }
      depo.setItem(ANAHTAR, JSON.stringify(V));
    } catch (e) {}
  }
  function bellekDepo(baslangic) {
    const v = Object.assign({}, baslangic || {});
    return { getItem: k => (Object.prototype.hasOwnProperty.call(v, k) ? v[k] : null), setItem: (k, x) => { v[k] = String(x); }, removeItem: k => { delete v[k]; }, _v: v };
  }

  // ---------------------------------------------------------------- metin
  function dilKodu() {
    let d = "en";
    try { d = String((S && typeof S.dil === "function" && S.dil()) || "en").toLowerCase().split(/[-_]/)[0]; } catch (e) {}
    return d;
  }
  const yerlestir = (s, deg) => String(s).replace(/\{(\w+)\}/g, (k, a) => (deg && deg[a] != null ? String(deg[a]) : k));
  function m(anahtar, deg) {   // çekirdeğin kendi metni (16 dil; yoksa en)
    const sz = METIN[dilKodu()] || METIN.en;
    if (deg && deg.n === 1 && (sz[anahtar + "1"] != null)) return yerlestir(sz[anahtar + "1"], deg);
    let s = sz[anahtar];
    if (s == null) s = METIN.en[anahtar];
    if (s == null) s = anahtar;
    return deg ? yerlestir(s, deg) : s;
  }
  function om(x, deg) {   // oyunun verdiği metin: işlev | {dil: metin} | anahtar (oyunun t'si çevirirse) | düz metin
    if (x == null) return "";
    if (typeof x === "function") { try { const s = x(dilKodu(), deg); return s == null ? "" : String(s); } catch (e) { return ""; } }
    if (nesneMi(x)) {
      const d = dilKodu(), s = x[d] != null ? x[d] : x.en != null ? x.en : x.tr != null ? x.tr : Object.values(x)[0];
      return s == null ? "" : deg ? yerlestir(s, deg) : String(s);
    }
    const s = String(x);
    if (S && typeof S.t === "function") { try { const c = S.t(s, deg); if (c != null && c !== s) return String(c); } catch (e) {} }
    return deg ? yerlestir(s, deg) : s;
  }
  const yerel = () => dilKodu() + "-u-nu-latn";
  function tarihNesne(k) { const c = anahtarCoz(k); return c ? new Date(c.y, c.a - 1, c.g, 12) : new Date(); }
  function tarihBicim(k, sec) { try { return new Intl.DateTimeFormat(yerel(), sec).format(tarihNesne(k)); } catch (e) { return k; } }
  const tarihUzun = k => tarihBicim(k, { weekday: "long", day: "numeric", month: "long" });
  const tarihKisa = k => tarihBicim(k, { day: "numeric", month: "short" });
  const gunHarf = k => tarihBicim(k, { weekday: "narrow" });
  function yuzde(x) { try { return new Intl.NumberFormat(yerel(), { style: "percent", maximumFractionDigits: 0 }).format(x); } catch (e) { return Math.round(x * 100) + "%"; } }
  function romen(n) { const l = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [d, r] of l) while (n >= d) { s += r; n -= d; } return s; }

  // ---------------------------------------------------------------- tanımlar
  function tanimlariHazirla() {
    const dizi = x => (Array.isArray(x) ? x.filter(nesneMi) : []);
    BOLGELER = dizi(S.bolgeler);
    SETLER = []; OGE_HARITA = {};
    dizi((S.album && S.album.setler) || S.albumSetleri).forEach((s, i) => {
      const id = String(s.id || "set" + i), ogeler = [];
      dizi(s.ogeler).forEach((o, j) => { const oid = String(o.id || id + "-" + j); if (OGE_HARITA[oid]) return; const oge = Object.assign({}, o, { id: oid }); ogeler.push(oge); OGE_HARITA[oid] = { set: id, oge }; });
      if (ogeler.length) SETLER.push(Object.assign({}, s, { id, ogeler }));
    });
    const varsayilan = S.varsayilanRozetler === false ? [] : VARSAYILAN_ROZET.map(([id, simge, sayac, hedef]) => ({ id: "ck-" + id, simge, sayac, hedef }));
    ROZETLER = []; const rid = new Set();
    varsayilan.concat(dizi(S.rozetler)).forEach((r, i) => {
      const id = String(r.id || "rozet" + i);
      if (rid.has(id) || (!r.sayac && typeof r.kosul !== "function")) return;
      rid.add(id); ROZETLER.push(Object.assign({}, r, { id, simge: r.simge || "🏅", hedef: r.sayac ? tam(r.hedef, 1, 1e9, 1) : r.hedef }));
    });
    SUSLER = []; SUS_HARITA = {};
    dizi(S.susler).forEach((s, i) => { const id = String(s.id || "sus" + i); if (SUS_HARITA[id]) return; const su = Object.assign({}, s, { id, yuva: String(s.yuva || "bas"), fiyat: tam(s.fiyat, 0, 1e6, 0) }); SUSLER.push(su); SUS_HARITA[id] = su; });
    YUVALAR = dizi(S.yuvalar).map(y => Object.assign({}, y, { id: String(y.id) }));
    SUSLER.forEach(s => { if (!YUVALAR.some(y => y.id === s.yuva)) YUVALAR.push({ id: s.yuva, ad: s.yuva, konum: s.yuva }); });
    KARTLAR = []; KART_HARITA = {}; KART_MEKANIK = {};
    dizi(S.bilgiKartlari).forEach((k, i) => { const id = String(k.id || "kart" + i); if (KART_HARITA[id]) return; const kart = Object.assign({}, k, { id }); KARTLAR.push(kart); KART_HARITA[id] = kart; KART_MEKANIK[String(k.mekanik || id)] = kart; });
    BECERILER = (Array.isArray(S.beceriler) ? S.beceriler : Object.keys(BECERI_SIMGE)).map(b => typeof b === "string" ? { id: b } : nesneMi(b) && b.id ? Object.assign({}, b, { id: String(b.id) }) : null).filter(Boolean);
    BECERI_IDS = new Set(BECERILER.map(b => b.id));
  }
  const VARSAYILAN_ROZET = [
    ["ilk", "🌱", "bolum", 1], ["bolum10", "🎒", "bolum", 10], ["bolum50", "🏅", "bolum", 50], ["bolum200", "🏆", "bolum", 200],
    ["ipucusuz10", "🧠", "ipucusuz", 10], ["ipucusuz50", "💎", "ipucusuz", 50], ["uc10", "⭐", "ucYildiz", 10], ["uc50", "🌟", "ucYildiz", 50],
    ["gunluk1", "📅", "gunluk", 1], ["gunluk10", "🗓️", "gunluk", 10], ["seri3", "🔥", "seri", 3], ["seri7", "🚀", "seri", 7],
    ["sandik1", "🎁", "sandik", 1], ["set1", "📔", "set", 1], ["kart3", "💡", "kart", 3], ["misafir1", "🤝", "misafir", 1],
    ["bolge1", "🗺️", "bolge", 1], ["bolge5", "🏰", "bolge", 5],
  ];
  const ROZET_SABLON = { bolum: "rBolum", ipucusuz: "rIpucusuz", ucYildiz: "rUcYildiz", gunluk: "rGunluk", seri: "rSeri", sandik: "rSandik", set: "rSet", kart: "rKart", misafir: "rMisafir", bolge: "rBolge", yildiz: "rYildiz" };

  function ilerlemeAl() {
    let p = null;
    try { p = S && typeof S.ilerleme === "function" ? S.ilerleme() : null; } catch (e) { p = null; }
    p = nesneMi(p) ? p : {};
    const yildizlar = nesneMi(p.yildizlar) ? p.yildizlar : Array.isArray(p.yildizlar) ? Object.assign({}, p.yildizlar) : {};
    let toplam = Number(p.toplamYildiz);
    if (!Number.isFinite(toplam) || toplam < 0) { toplam = 0; for (const k in yildizlar) toplam += tam(yildizlar[k], 0, 3, 0); }
    return { seviye: tam(p.seviye, 1, 1e7, 1), yildizlar, toplamYildiz: Math.floor(Math.min(toplam, 1e9)) };
  }
  const yildizOku = (il, no) => tam(il.yildizlar[no], 0, 3, 0);

  // ---------------------------------------------------------------- günlük
  function gunlukBilgi(k) { const a = gecerliAnahtar(k) ? k : bugun(); const b = gunlukBilgiSaf(S ? S.oyun : "oyun", a, S && S.gunlukBant); if (b) b.gecmis = a !== bugun(); return b; }
  // dün başlayıp gece yarısından sonraki ilk saatte biten bulmaca da dünün kaydına geçer
  function gunlukSayilir(k, bg) { return k === bg || (k === gunEkle(bg, -1) && saat().getHours() < 1); }
  const dahaIyi = (a, b) => a.yildiz > b.yildiz || (a.yildiz === b.yildiz && (a.ipucu < b.ipucu || (a.ipucu === b.ipucu && a.hamle > 0 && (b.hamle === 0 || a.hamle < b.hamle))));
  function gunlukKaydet(k, s) {
    const kaz = [], eski = V.gunluk[k];
    if (eski) {   // aynı gün ikinci sonuç: seri değişmez, en iyisi kalır, deneme artar
      eski.deneme = Math.min(1e6, (eski.deneme || 1) + 1);
      if (dahaIyi(s, eski)) Object.assign(eski, s);
      return kaz;
    }
    const once = seriHesapla(V.gunluk, bugun()).uzunluk;
    V.gunluk[k] = Object.assign({}, s, { deneme: 1 });
    const anahtarlar = Object.keys(V.gunluk).sort();
    if (anahtarlar.length > 400) anahtarlar.slice(0, anahtarlar.length - 400).forEach(x => delete V.gunluk[x]);
    sayacArt("gunluk");
    const sr = seriHesapla(V.gunluk, bugun());
    V.enUzunSeri = Math.max(V.enUzunSeri, sr.enUzun);
    kaz.push(sr.uzunluk >= 2 && sr.uzunluk > once ? { tur: "seri", simge: "🔥", baslik: m("seriDevam", { n: sr.uzunluk }) } : { tur: "gunluk", simge: "📅", baslik: m("cozuldu") });
    const g = albumRastgele("gunluk" + k);
    if (g) kaz.push(...g);
    return kaz;
  }
  function seriBilgi() { const s = seriHesapla(V ? V.gunluk : {}, bugun()); s.enUzun = Math.max(s.enUzun, V ? V.enUzunSeri : 0); return s; }

  function paylasimMetni(k) {
    const a = gecerliAnahtar(k) ? k : bugun(), s = V && V.gunluk[a], b = gunlukBilgi(a), sr = seriBilgi();
    const satir = [(S.simge ? S.simge + " " : "") + om(S.ad) + " · " + m("gunun"), tarihBicim(a, { day: "numeric", month: "long", year: "numeric" }) + " · " + "●".repeat(b.nokta) + "○".repeat(5 - b.nokta)];
    if (s) satir.push("⭐".repeat(s.yildiz) + "☆".repeat(3 - s.yildiz) + "  💡" + s.ipucu + (s.hamle ? "  👣" + s.hamle : "") + (s.sure ? "  ⏱" + sureMetni(s.sure) : ""));
    satir.push("🔥 " + m("seri") + ": " + sr.uzunluk);
    let takvim = "";
    for (let i = 6; i >= 0; i--) takvim += V && V.gunluk[gunEkle(a, -i)] ? "🟩" : "⬜";
    satir.push(takvim);
    return satir.join("\n");
  }
  async function panoyaKopyala(s) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(s); return true; } } catch (e) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;left:0;opacity:0;user-select:text;-webkit-user-select:text";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return !!ok;
    } catch (e) { return false; }
  }
  // Paylaş: navigator.share varsa o; yoksa panoya kopyala + "Kopyalandı" bildirimi. Kişisel veri içermez.
  async function paylas(metin, url) {
    const tum = url ? metin + "\n" + url : String(metin);
    try { if (navigator.share && !(S && S.yerelPaylasim === false)) { await navigator.share({ text: tum }); return "paylasildi"; } }
    catch (e) { if (e && e.name === "AbortError") return "vazgecildi"; }
    if (await panoyaKopyala(tum)) { bildir({ simge: "📋", baslik: m("kopyalandi") }); return "kopyalandi"; }
    bildir({ simge: "⚠️", baslik: m("paylasilamadi") }); return "basarisiz";
  }
  const gunlukPaylas = k => paylas(paylasimMetni(k), baglantiUret({ gun: gecerliAnahtar(k) ? k : bugun() }));
  const bolumPaylas = no => paylas((S.simge ? S.simge + " " : "") + m("arkadasMetin", { oyun: om(S.ad), n: tam(no, 1, 100000, 1) }), baglantiUret({ bolum: no }));

  // ---------------------------------------------------------------- bağlantı
  function tabanAdres() {
    try { if (/^https?:$/.test(location.protocol)) return location.origin + location.pathname; return String(location.href).split(/[?#]/)[0]; } catch (e) { return ""; }
  }
  function baglantiUret(o) {
    const b = tabanAdres();
    if (o && o.bolum != null) { const n = tam(o.bolum, 1, 100000, null); if (n) return b + "?bolum=" + n; }
    if (o && gecerliAnahtar(o.gun)) return b + "?gun=" + o.gun;
    return b;
  }
  function baglantiIsle() {
    if (!V || typeof location === "undefined") return;
    const b = baglantiAyristir(location.search, bugun());
    if (b.bolum == null && b.gun == null) return;
    try {   // sorgu temizlenir: yenileyince bağlantı yeniden açılmaz
      const p = new URLSearchParams(location.search); p.delete("bolum"); p.delete("gun");
      const q = p.toString();
      if (S.baglantiTemizle !== false) history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash);
    } catch (e) {}
    if (b.bolum != null && typeof S.bolumAc === "function") {
      const il = ilerlemeAl();
      try { S.bolumAc(b.bolum, { misafir: b.bolum !== il.seviye, kaynak: "baglanti", tekrar: b.bolum < il.seviye }); } catch (e) {}
    } else if (b.gun) ac("gunluk", { gun: b.gun });
  }

  // ---------------------------------------------------------------- harita verisi
  const bolgeNo = no => Math.floor((Math.max(1, tam(no, 1, 1e7, 1)) - 1) / BOLGE_BOY);
  function bolgeTanim(i) {
    const l = BOLGELER, b = l.length ? l[i % l.length] : {}, tur = l.length ? Math.floor(i / l.length) : 0;
    let ad = b.ad != null ? om(b.ad) : m("bolge", { n: i + 1 });
    if (b.ad != null && tur > 0) ad += " " + romen(tur + 1);
    return { i, ad, adVar: b.ad != null, simge: b.simge || "⛰️", renk: b.renk || null, zemin: b.zemin || null, sahne: typeof b.sahne === "function" ? b.sahne : null, odul: b.odul };
  }
  function bolgeBilgi(i, il) {
    il = il || ilerlemeAl();
    const t = bolgeTanim(i), ilk = i * BOLGE_BOY + 1, son = ilk + BOLGE_BOY - 1;
    let biten = 0, yildiz = 0;
    for (let n = ilk; n <= son; n++) { const y = yildizOku(il, n); yildiz += y; if (y > 0 || n < il.seviye) biten++; }
    return Object.assign(t, { ilk, son, biten, yildiz, enCok: BOLGE_BOY * 3, acik: ilk <= il.seviye, bitti: biten === BOLGE_BOY, ilerleme: biten / BOLGE_BOY });
  }
  const bolgeSayisi = il => Math.ceil(Math.max(tam(S.toplamBolum, 1, 1e6, 1000), (il || ilerlemeAl()).seviye) / BOLGE_BOY);
  function bolgeBitti(i) {
    if (V.bolgeOdul.includes(i)) return [];
    V.bolgeOdul.push(i);
    const b = bolgeTanim(i);
    const odul = odulVer(b.odul != null ? b.odul : S.bolgeOdul, "bolge", i);
    const kaz = [{ tur: "bolge", buyuk: true, i, simge: b.simge, baslik: m("bolgeTamam"), metin: b.ad, odul }];
    const g = albumRastgele("bolge" + i);
    if (g) kaz.push(...g);
    return kaz;
  }

  // ---------------------------------------------------------------- ödül
  function odulVer(o, kaynak, i) {
    if (typeof o === "function") { try { o = o(i); } catch (e) { o = null; } }
    const l = Array.isArray(o) ? o : o ? [o] : [], goster = [];
    l.forEach(x => {
      if (!nesneMi(x)) return;
      if (typeof x.sus === "string" && SUS_HARITA[x.sus]) {
        const su = SUS_HARITA[x.sus];
        if (!V.sus.acik.includes(su.id)) V.sus.acik.push(su.id);
        goster.push({ simge: su.emoji || "🎀", metin: om(su.ad) });
        return;
      }
      const tur = String(x.tur || ""), mik = tam(x.miktar, 1, 1e6, 1);
      if (!tur) return;
      try { if (typeof S.odul === "function") S.odul(tur, mik, { kaynak, i }); } catch (e) {}
      const bilgi = (nesneMi(S.odulTurleri) && S.odulTurleri[tur]) || {};
      goster.push({ simge: bilgi.simge || x.simge || "🎁", metin: "+" + mik + (bilgi.ad ? " " + om(bilgi.ad) : "") });
    });
    return goster;
  }
  function odulOnizleme(o) {
    if (typeof o === "function") return "";
    const l = Array.isArray(o) ? o : o ? [o] : [];
    return l.filter(nesneMi).map(x => {
      if (typeof x.sus === "string" && SUS_HARITA[x.sus]) return (SUS_HARITA[x.sus].emoji || "🎀") + " " + om(SUS_HARITA[x.sus].ad);
      const b = (nesneMi(S.odulTurleri) && S.odulTurleri[x.tur]) || {};
      return (b.simge || x.simge || "🎁") + " +" + tam(x.miktar, 1, 1e6, 1);
    }).join("  ");
  }

  // ---------------------------------------------------------------- sandık
  function sandikDurumu() {
    const il = ilerlemeAl(), esik = S.sandik && S.sandik.esikler, hazir = sandikSayisi(il.toplamYildiz, esik), acilmamis = [];
    for (let i = 0; i < hazir; i++) if (!V.sandik.includes(i)) acilmamis.push(i);
    const e = sandikEsik(hazir, esik), onceki = hazir > 0 ? sandikEsik(hazir - 1, esik) : 0;
    return { toplam: il.toplamYildiz, acilan: V.sandik.slice(), acilmamis, sonraki: { i: hazir, esik: e, onceki, kalan: e - il.toplamYildiz } };
  }
  function sandikDenetle() {
    const d = sandikDurumu();
    if (d.sonraki.i > V.sandikBildirilen) { V.sandikBildirilen = d.sonraki.i; if (d.acilmamis.length) return [{ tur: "sandik", simge: "🎁", baslik: m("sandikHazir") }]; }
    return [];
  }
  // Açılmamış bir sandığı açar (i yoksa ilki). Döner: { i, odul: [{simge, metin}], ogeler: kazanımlar } ya da null.
  function sandikAc(i) {
    const d = sandikDurumu();
    if (i == null) i = d.acilmamis[0];
    if (!d.acilmamis.includes(i)) return null;
    V.sandik.push(i);
    const odul = odulVer(S.sandik && S.sandik.odul != null ? S.sandik.odul : null, "sandik", i);
    const ogeler = S.sandikAlbum === false ? [] : albumRastgele("sandik" + i) || [];
    const rozet = rozetDenetle();
    kaydet(); dugmeleriGuncelle();
    return { i, odul, ogeler, rozet };
  }

  // ---------------------------------------------------------------- albüm
  const sahipMi = (setId, ogeId) => Array.isArray(V.album[setId]) && V.album[setId].includes(ogeId);
  const albumToplam = () => SETLER.reduce((a, s) => a + s.ogeler.length, 0);
  const albumSahip = () => SETLER.reduce((a, s) => a + s.ogeler.filter(o => sahipMi(s.id, o.id)).length, 0);
  function albumVer(ogeId) {
    const h = OGE_HARITA[ogeId];
    if (!h || sahipMi(h.set, ogeId)) return [];
    (V.album[h.set] = V.album[h.set] || []).push(ogeId);
    if (!V.yeni.oge.includes(ogeId)) V.yeni.oge.push(ogeId);
    const kaz = [{ tur: "oge", simge: h.oge.emoji || "🧩", baslik: m("yeniParca"), metin: om(h.oge.ad), id: ogeId }];
    const set = SETLER.find(s => s.id === h.set);
    if (set && !V.setOdul.includes(set.id) && set.ogeler.every(o => sahipMi(set.id, o.id))) {
      V.setOdul.push(set.id);
      kaz.push({ tur: "set", buyuk: true, simge: set.simge || "📔", baslik: m("setTamam"), metin: om(set.ad), odul: odulVer(set.odul, "set", SETLER.indexOf(set)) });
    }
    return kaz;
  }
  function albumRastgele(kaynak) {
    const eksik = [];
    SETLER.forEach(s => s.ogeler.forEach(o => { if (!sahipMi(s.id, o.id)) eksik.push(o.id); }));
    if (!eksik.length) return null;
    const r = rastgele(tohum((S ? S.oyun : "") + "|album|" + albumSahip() + "|" + kaynak));
    return albumVer(eksik[Math.floor(r() * eksik.length)]);
  }

  // ---------------------------------------------------------------- rozetler
  function sayacArt(k, n) { V.sayac[k] = Math.min(1e9, (V.sayac[k] || 0) + (n == null ? 1 : n)); }
  const kartSayisi = () => KARTLAR.filter(k => V.kart[k.id]).length;
  // Çekirdek sonradan eklendiği için eski oyuncunun ilerlemesi de sayılır (bölüm, üç yıldız, bölge ana kayıttan okunur)
  function rozetDurumu() {
    const il = ilerlemeAl(), sr = seriBilgi(), sayac = Object.assign({}, V.sayac);
    let uc = 0;
    for (const k in il.yildizlar) if (tam(il.yildizlar[k], 0, 3, 0) === 3) uc++;
    sayac.bolum = Math.max(sayac.bolum || 0, il.seviye - 1);
    sayac.ucYildiz = Math.max(sayac.ucYildiz || 0, uc);
    return { sayac, seri: sr.uzunluk, enUzunSeri: sr.enUzun, toplamYildiz: il.toplamYildiz, seviye: il.seviye,
      album: albumSahip(), albumToplam: albumToplam(), set: V.setOdul.length, sandik: V.sandik.length, kart: kartSayisi(),
      bolge: Math.max(V.bolgeOdul.length, Math.floor((il.seviye - 1) / BOLGE_BOY)), beceri: Object.assign({}, V.beceri) };
  }
  function rozetDeger(r, d) {
    const ozel = { seri: d.enUzunSeri, sandik: d.sandik, set: d.set, kart: d.kart, bolge: d.bolge, album: d.album, yildiz: d.toplamYildiz, seviye: d.seviye - 1 };
    return r.sayac in ozel ? ozel[r.sayac] : d.sayac[r.sayac] || 0;
  }
  function rozetIlerleme(r, d) {
    if (r.sayac) return [Math.min(r.hedef, rozetDeger(r, d)), r.hedef];
    if (typeof r.ilerleme === "function") { try { const x = r.ilerleme(d); if (Array.isArray(x)) return [tam(x[0], 0, 1e9, 0), tam(x[1], 1, 1e9, 1)]; } catch (e) {} }
    return null;
  }
  function rozetKazanildiMi(r, d) { if (r.sayac) return rozetDeger(r, d) >= r.hedef; try { return !!r.kosul(d); } catch (e) { return false; } }
  function rozetMetni(r) {
    if (r.ad != null) return om(r.ad);
    if (r.aciklama != null) return om(r.aciklama);
    return ROZET_SABLON[r.sayac] ? m(ROZET_SABLON[r.sayac], { n: r.hedef }) : r.sayac + " ≥ " + r.hedef;
  }
  function rozetDenetle() {
    const d = rozetDurumu(), kaz = [];
    ROZETLER.forEach(r => {
      if (V.rozet[r.id] || !rozetKazanildiMi(r, d)) return;
      V.rozet[r.id] = bugun();
      if (!V.yeni.rozet.includes(r.id)) V.yeni.rozet.push(r.id);
      kaz.push({ tur: "rozet", simge: r.simge, baslik: m("yeniRozet"), metin: rozetMetni(r), id: r.id });
    });
    return kaz;
  }

  // ---------------------------------------------------------------- süsler (yıldızla açılır; para yok)
  const harcanabilir = () => Math.max(0, ilerlemeAl().toplamYildiz - (V ? V.sus.harcanan : 0));
  function susAc(id) {
    const s = SUS_HARITA[id];
    if (!s) return { ok: false, neden: "yok" };
    if (V.sus.acik.includes(id)) return { ok: true, zatenAcik: true };
    const h = harcanabilir();
    if (h < s.fiyat) return { ok: false, neden: "yetersiz", eksik: s.fiyat - h };
    V.sus.harcanan += s.fiyat; V.sus.acik.push(id); V.sus.takili[s.yuva] = id;   // açınca hemen takılır
    sayacArt("sus");
    const kaz = rozetDenetle();
    kaydet(); susBildir(); bildirimleriGoster(kaz);
    return { ok: true, harcanan: s.fiyat, kalan: harcanabilir() };
  }
  function susTak(id) {
    const s = SUS_HARITA[id];
    if (!s) return false;
    if (!V.sus.acik.includes(id)) { if (s.fiyat !== 0) return false; V.sus.acik.push(id); }
    V.sus.takili[s.yuva] = id; kaydet(); susBildir(); return true;
  }
  function susCikar(yuva) { if (!V.sus.takili[yuva]) return false; delete V.sus.takili[yuva]; kaydet(); susBildir(); return true; }
  function susTakili(yuva) { const id = V && V.sus.takili[yuva], s = id && SUS_HARITA[id]; return s && V.sus.acik.includes(id) ? s : null; }
  function susTakililar() { const o = {}; YUVALAR.forEach(y => { const s = susTakili(y.id); if (s) o[y.id] = s; }); return o; }
  function susBildir() { if (typeof S.susDegisti === "function") { try { S.susDegisti(susTakililar()); } catch (e) {} } }

  // ---------------------------------------------------------------- ayarlar
  function sesAcik() {
    if (S && S.sesAyari && typeof S.sesAyari.oku === "function") { try { return !!S.sesAyari.oku(); } catch (e) {} }
    return V ? V.ayar.ses !== false : true;
  }
  function ayar(ad) { if (ad === "ses") return sesAcik(); if (ad === "mola") return V ? V.ayar.mola : 0; return V ? !!V.ayar[ad] : false; }
  function ayarla(ad, deger) {
    if (!V) return false;
    if (ad === "mola") { const n = tam(deger, 0, 600, 0); V.ayar.mola = MOLA_SECENEK.includes(n) ? n : 0; oturum = 0; }
    else if (ad === "ses") { const b = !!deger; if (S.sesAyari && typeof S.sesAyari.yaz === "function") { try { S.sesAyari.yaz(b); } catch (e) {} } V.ayar.ses = b; }
    else if (AYARLAR.includes(ad)) V.ayar[ad] = !!deger;
    else return false;
    kaydet(); ayarlariUygula();
    if (typeof S.ayarDegisti === "function") { try { S.ayarDegisti(ad, ayar(ad)); } catch (e) {} }
    return true;
  }
  function ayarlariUygula() {
    if (typeof document === "undefined" || !V) return;
    const h = document.documentElement;
    Object.keys(AYAR_SINIF).forEach(a => h.classList.toggle(AYAR_SINIF[a], !!V.ayar[a]));
  }
  function azAyar() { return !!(V && V.ayar.azHareket); }   // yalnız oyun içi ayar (sistem tercihi değil): kutlama/sahne animasyonları yalnız bununla kapanır
  function azHareket() {
    if (V && V.ayar.azHareket) return true;
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  function mevsimUygula() {
    if (typeof document === "undefined") return;
    const ms = mevsim(saat()), h = document.documentElement;
    ["kis", "ilkbahar", "yaz", "sonbahar"].forEach(a => h.classList.toggle("ck-mevsim-" + a, a === ms.ad));
    h.classList.toggle("ck-yilbasi", ms.yilbasi);
  }

  // ---------------------------------------------------------------- oynama süresi ve mola
  let zam = null, sonTik = 0, oturum = 0, gizliAn = 0, kirli = 0;
  function zamanlayiciBaslat() {
    if (zam || typeof document === "undefined") return;
    sonTik = Date.now();
    zam = setInterval(tik, 5000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") { tik(); gizliAn = Date.now(); kaydet(); }
      else { if (gizliAn && Date.now() - gizliAn > 5 * 60000) oturum = 0; sonTik = Date.now(); }
    });
    window.addEventListener("pagehide", () => { tik(); kaydet(); });
  }
  function tik() {
    const simdi = Date.now(), dt = (simdi - sonTik) / 1000;
    sonTik = simdi;
    if (!V || document.visibilityState !== "visible" || !(dt > 0)) return;
    sureEkle(Math.min(dt, 15));
  }
  function sureEkle(sn) {
    if (!V || !(sn > 0)) return;
    const k = bugun();
    V.sure[k] = Math.min(86400, Math.round(((V.sure[k] || 0) + sn) * 10) / 10);
    const l = Object.keys(V.sure).sort();
    if (l.length > 60) l.slice(0, l.length - 60).forEach(x => delete V.sure[x]);
    oturum += sn;
    if (++kirli >= 6) { kirli = 0; kaydet(); }
    if (V.ayar.mola > 0 && oturum >= V.ayar.mola * 60) { oturum = 0; molaGoster(); }
  }
  function sureBilgi() {
    const bg = bugun(), hb = haftaBasi(bg), son7 = [];
    let hafta = 0;
    for (let i = 6; i >= 0; i--) { const k = gunEkle(bg, -i); son7.push({ k, sn: V.sure[k] || 0 }); }
    for (let k = hb; k && gunFarki(k, bg) >= 0; k = gunEkle(k, 1)) hafta += V.sure[k] || 0;
    return { bugun: V.sure[bg] || 0, hafta, son7 };
  }

  // ---------------------------------------------------------------- beceriler
  function beceriPuanHesapla(olayAd, veri) {
    if (typeof S.beceriPuani === "function") { try { const p = S.beceriPuani(olayAd, veri); return nesneMi(p) ? p : {}; } catch (e) { return {}; } }
    const p = {};
    if (olayAd === "bolumBitti") {
      const ag = nesneMi(S.beceriAgirlik) ? S.beceriAgirlik : null;
      BECERILER.forEach(b => { const w = ag ? Number(ag[b.id]) || 0 : 1; if (w > 0) p[b.id] = w * (1 + veri.yildiz); });
      if (BECERI_IDS.has("sabir")) p.sabir = (p.sabir || 0) + (veri.ipucu === 0 ? 2 : 0) + (veri.sure >= 90 ? 1 : 0);
    } else if (olayAd === "kartDogru") { if (veri.beceri) p[veri.beceri] = 3; }
    else if (olayAd === "tekrar") p.sabir = 1;
    return p;
  }
  function beceriEkle(p) {
    if (!nesneMi(p)) return;
    Object.keys(p).forEach(k => { const n = Number(p[k]); if (Number.isFinite(n) && n > 0 && BECERI_IDS.has(k)) V.beceri[k] = Math.min(1e9, Math.round(((V.beceri[k] || 0) + n) * 10) / 10); });
  }
  const beceriAdi = b => b.ad != null ? om(b.ad) : METIN.tr[b.id] ? m(b.id) : b.id;
  const beceriSimge = b => b.simge || BECERI_SIMGE[b.id] || "✨";

  // ---------------------------------------------------------------- olaylar
  function olay(ad, veri) {
    if (!V || typeof ad !== "string" || !ad) return [];
    const d = nesneMi(veri) ? veri : {}, kaz = [];
    if (ad === "bolumBitti") {
      const no = tam(d.no, 0, 1e7, 0), yildiz = tam(d.yildiz, 0, 3, 0), ipucu = tam(d.ipucu, 0, 1e6, 0), hamle = tam(d.hamle, 0, 1e7, 0), sure = tam(d.sure, 0, 1e7, 0);
      const bg = bugun();
      const gunA = d.gunluk ? (gecerliAnahtar(d.gunluk) ? d.gunluk : bg) : null;
      const gunlukSay = gunA && gunlukSayilir(gunA, bg);
      const misafir = !!d.misafir;
      sayacArt("oyun");
      if (gunA) {
        if (gunlukSay && !misafir) kaz.push(...gunlukKaydet(gunA, { yildiz, ipucu, hamle, sure }));
        else sayacArt("gecmisGunluk");
      } else if (misafir) {
        sayacArt("misafir");
        V.misafir[no] = Math.max(V.misafir[no] || 0, yildiz);
        const l = Object.keys(V.misafir);
        if (l.length > 50) delete V.misafir[l[0]];
      } else {
        sayacArt("bolum");
        if (ipucu === 0) sayacArt("ipucusuz");
        if (yildiz === 3) sayacArt("ucYildiz");
        const ilk = no > V.enYuksek;
        if (ilk) V.enYuksek = no;
        if (no > 0 && no % BOLGE_BOY === 0) kaz.push(...bolgeBitti(no / BOLGE_BOY - 1));   // önce bölge sonu (büyük kutlama), sonra albüm
        if (ilk && no > 0 && no % tam(S.albumAraligi, 1, 1000, 5) === 0) { const g = albumRastgele("bolum" + no); if (g) kaz.push(...g); }
      }
      beceriEkle(beceriPuanHesapla("bolumBitti", { no, yildiz, ipucu, hamle, sure, gunluk: !!gunA, misafir }));
    } else if (ad === "mekanik") {
      kartMekanik(String(d.id || ""));
    } else if (ad === "tekrar") {
      sayacArt("tekrar"); beceriEkle(beceriPuanHesapla("tekrar", d));
    } else if (ad === "ipucu") {
      sayacArt("ipucuAlindi");
    } else {
      sayacArt(ad, tam(d.miktar, 0, 1e6, 1));
      beceriEkle(beceriPuanHesapla(ad, d));
    }
    kaz.push(...sandikDenetle(), ...rozetDenetle());
    kaydet(); dugmeleriGuncelle();
    if (S.otomatikBildir !== false) bildirimleriGoster(kaz);
    return kaz;
  }
  // Oyun kendi kaydını sonradan yazdıysa (ör. yıldız) sandık ve rozetleri yeniden denetler
  function yenile() { if (!V) return []; const kaz = [...sandikDenetle(), ...rozetDenetle()]; if (kaz.length) kaydet(); dugmeleriGuncelle(); if (S.otomatikBildir !== false) bildirimleriGoster(kaz); return kaz; }

  // ================================================================ ARAYÜZ
  const DOM = typeof document !== "undefined";
  let kimlik = 0;
  function h(etiket, oz, ...cocuk) {
    const e = document.createElement(etiket);
    if (oz) for (const k in oz) {
      const v = oz[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "style") e.style.cssText = v;
      else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : String(v));
    }
    ekleCocuk(e, cocuk);
    return e;
  }
  function ekleCocuk(e, l) { l.forEach(x => { if (x == null || x === false) return; if (Array.isArray(x)) ekleCocuk(e, x); else e.append(x instanceof Node ? x : String(x)); }); }
  const dpr = () => Math.min(3, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
  const odaklanabilirler = kap => [...kap.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(e => !e.disabled && !e.hidden && e.getClientRects().length);
  function salla(e) { if (!e || azHareket()) return; e.classList.remove("ck-salla"); void e.offsetWidth; e.classList.add("ck-salla"); }

  // ---------------------------------------------------------------- kök ve katmanlar (odak tuzağı, Esc)
  let kok = null, toastKap = null, yoklama = null;
  const katmanlar = [];
  function kokAl() {
    if (kok && kok.isConnected) return kok;
    kok = h("div", { class: "ck-kok" });
    toastKap = h("div", { class: "ck-bildirimler", role: "status", "aria-live": "polite" });
    yoklama = h("span", { class: "ck-yoklama", "aria-hidden": "true" });
    kok.append(toastKap, yoklama);
    document.body.appendChild(kok);
    ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "click", "contextmenu", "wheel", "keydown", "keyup"].forEach(t => kok.addEventListener(t, e => e.stopPropagation()));   // oyunun dokunma/klavye işleyicileri tetiklenmesin
    document.addEventListener("keydown", tusIsle, true);
    return kok;
  }
  // dil yönü ve açık/koyu zemin algısı (gölge parçaların rengi buna göre)
  function kokHazirla() {
    kokAl();
    const d = dilKodu();
    kok.setAttribute("dir", d === "ar" ? "rtl" : "ltr");
    kok.setAttribute("lang", d);
    try {
      const r = /(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)/.exec(getComputedStyle(yoklama).color);
      if (r) kok.classList.toggle("ck-koyu", (0.2126 * r[1] + 0.7152 * r[2] + 0.0722 * r[3]) < 128);
    } catch (e) {}
  }
  function katmanAc(el, sec) {
    kokHazirla();
    const k = Object.assign({ el, onceki: document.activeElement }, sec || {});
    katmanlar.push(k);
    kok.appendChild(el);
    requestAnimationFrame(() => { if (!el.isConnected) return; const f = el.querySelector("[data-ck-odak]") || odaklanabilirler(el)[0]; if (f) f.focus({ preventScroll: true }); });
    return k;
  }
  function katmanKapat(k, odakSakla) {
    const i = katmanlar.indexOf(k);
    if (i < 0) return;
    katmanlar.splice(i, 1);
    k.el.remove();
    if (k.io) k.io.disconnect();
    if (typeof k.kapaninca === "function") { try { k.kapaninca(); } catch (e) {} }
    if (!odakSakla) {
      const ust = katmanlar[katmanlar.length - 1];
      if (k.onceki && k.onceki.isConnected && (!ust || ust.el.contains(k.onceki))) k.onceki.focus({ preventScroll: true });
      else if (ust) { const f = odaklanabilirler(ust.el)[0]; if (f) f.focus({ preventScroll: true }); }
    }
    setTimeout(() => { sonrakiPencere(); toastSonraki(); }, 0);
  }
  function tusIsle(e) {
    if (!katmanlar.length) return;
    const ust = katmanlar[katmanlar.length - 1];
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); katmanKapat(ust); return; }
    if (e.key === "Tab") {
      const l = odaklanabilirler(ust.el);
      if (!l.length) { e.preventDefault(); return; }
      const ilk = l[0], son = l[l.length - 1], a = document.activeElement, icinde = ust.el.contains(a);
      if (e.shiftKey && (a === ilk || !icinde)) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && (a === son || !icinde)) { e.preventDefault(); ilk.focus(); }
      return;
    }
    const hedef = e.target;
    if (hedef && hedef.getAttribute && hedef.getAttribute("role") === "tab" && /^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) {
      const sekmeler = [...hedef.parentNode.querySelectorAll('[role="tab"]')], i = sekmeler.indexOf(hedef), rtl = kok.getAttribute("dir") === "rtl";
      let j = e.key === "Home" ? 0 : e.key === "End" ? sekmeler.length - 1 : i + ((e.key === "ArrowRight") !== rtl ? 1 : -1);
      j = (j + sekmeler.length) % sekmeler.length;
      e.preventDefault(); sekmeler[j].focus(); sekmeler[j].click();
    }
    if (kok && hedef && !kok.contains(hedef)) e.stopPropagation();   // pencere açıkken arkadaki oyun tuş almasın
  }
  const pencereAcik = () => katmanlar.some(k => k.tur === "pencere");

  // ---------------------------------------------------------------- sayfa / çekmece (başlık, kapat, sekmeler)
  let sayfa = null;   // { k, o, sekme, govde, baslik, simgeEl, sekmeEl }
  function sayfaAc(o) {
    if (sayfa) katmanKapat(sayfa.k, true);
    const baslikId = "ck-b" + (++kimlik), govdeId = "ck-g" + kimlik;
    const simgeEl = h("span", { class: "ck-sayfa-simge", "aria-hidden": "true" }, o.simge || "");
    const baslik = h("h2", { id: baslikId, class: "ck-sayfa-baslik" }, o.baslik || "");
    const kapat = h("button", { class: "ck-kapat", type: "button", "aria-label": m("kapat"), title: m("kapat"), onclick: () => sayfaKapat() }, h("span", { "aria-hidden": "true" }, "✕"));
    const govde = h("div", { class: "ck-sayfa-govde", id: govdeId, tabindex: "-1" });
    const kutu = h("section", { class: "ck-sayfa ck-sayfa-" + o.id, role: "dialog", "aria-modal": "true", "aria-labelledby": baslikId },
      h("header", { class: "ck-sayfa-ust" }, h("span", { class: "ck-tutamak", "aria-hidden": "true" }), simgeEl, baslik, kapat));
    let sekmeEl = null;
    if (o.sekmeler && o.sekmeler.length > 1) {
      sekmeEl = h("div", { class: "ck-sekmeler", role: "tablist", "aria-label": o.baslik || "", style: "--ck-sekme-sayi:" + o.sekmeler.length });
      o.sekmeler.forEach(s => sekmeEl.append(h("button", { class: "ck-sekme", type: "button", role: "tab", id: "ck-s-" + s.id + kimlik, "aria-controls": govdeId, "data-sekme": s.id, onclick: () => sekmeSec(s.id) },
        h("span", { class: "ck-sekme-simge", "aria-hidden": "true" }, s.simge), h("span", { class: "ck-sekme-ad" }, s.ad), h("span", { class: "ck-nokta", hidden: true }))));
      kutu.append(sekmeEl);
      govde.setAttribute("role", "tabpanel");
    }
    kutu.append(govde);
    const perde = h("div", { class: "ck-perde ck-perde-sayfa", onclick: e => { if (e.target === perde) sayfaKapat(); } }, kutu);
    const k = katmanAc(perde, { tur: "sayfa", kapaninca: () => { if (sayfa && sayfa.k === k) sayfa = null; } });
    sayfa = { k, o, govde, baslik, simgeEl, sekmeEl, sekme: o.aktif || (o.sekmeler && o.sekmeler[0] && o.sekmeler[0].id) };
    sekmeCiz();
    noktaGuncelleSekme();
    return sayfa;
  }
  function sayfaKapat() { if (sayfa) katmanKapat(sayfa.k); }
  function sekmeSec(id) { if (!sayfa || sayfa.sekme === id) return; sayfa.sekme = id; sesCal("tik"); sekmeCiz(); }
  function sekmeCiz(korunsun) {
    if (!sayfa) return;
    const { o, govde } = sayfa;
    const s = o.sekmeler ? o.sekmeler.find(x => x.id === sayfa.sekme) || o.sekmeler[0] : null;
    if (sayfa.sekmeEl) sayfa.sekmeEl.querySelectorAll('[role="tab"]').forEach(b => { const sec = b.dataset.sekme === (s && s.id); b.setAttribute("aria-selected", String(sec)); b.tabIndex = sec ? 0 : -1; if (sec) govde.setAttribute("aria-labelledby", b.id); });
    if (s) { sayfa.baslik.textContent = s.baslik || s.ad; sayfa.simgeEl.textContent = s.simge; }
    const kaydirma = korunsun ? govde.scrollTop : 0, odakId = korunsun && document.activeElement && govde.contains(document.activeElement) ? document.activeElement.getAttribute("data-ck-id") : null;
    if (sayfa.k.io) { sayfa.k.io.disconnect(); sayfa.k.io = null; }
    govde.textContent = "";
    govde.className = "ck-sayfa-govde ck-govde-" + (s ? s.id : o.id);
    (s ? s.ciz : o.ciz)(govde, o.sec || {});
    if (korunsun) { govde.scrollTop = kaydirma; if (odakId) { const f = govde.querySelector('[data-ck-id="' + odakId + '"]'); if (f) f.focus({ preventScroll: true }); } }
  }
  function sekmeYenile() { sekmeCiz(true); noktaGuncelleSekme(); }
  function sekmeListesi() {
    const l = [];
    if (S.harita !== false) l.push({ id: "harita", ad: m("harita"), simge: EKRAN_SIMGE.harita, ciz: haritaCiz });
    if (SETLER.length) l.push({ id: "album", ad: m("album"), simge: EKRAN_SIMGE.album, ciz: albumCiz });
    if (ROZETLER.length) l.push({ id: "rozetler", ad: m("rozetler"), simge: EKRAN_SIMGE.rozetler, ciz: rozetCiz });
    if (SUSLER.length) l.push({ id: "susler", ad: m("susler"), simge: EKRAN_SIMGE.susler, ciz: susCiz });
    if (KARTLAR.length) l.push({ id: "bilgi", ad: m("bilgiKosesi"), simge: EKRAN_SIMGE.bilgi, ciz: bilgiKoseCiz });
    return l;
  }

  // ---------------------------------------------------------------- pencere (kutlama, sandık, kart, mola)
  function pencere(o) {
    const baslikId = "ck-p" + (++kimlik);
    const mk = o.maskot ? maskotTuval(o.maskotBoy || 112, o.maskot) : null;
    const dugme = h("button", { class: "ck-dugme ck-birincil", type: "button", "data-ck-odak": true, onclick: () => katmanKapat(k) }, o.dugme || m("tamam"));
    const kutu = h("div", { class: "ck-pencere " + (o.sinif || ""), role: o.uyari ? "alertdialog" : "dialog", "aria-modal": "true", "aria-labelledby": baslikId },
      o.ust || null, mk, h("h2", { id: baslikId, class: "ck-pencere-baslik" }, o.baslik || ""), o.icerik || null, dugme);
    const perde = h("div", { class: "ck-perde ck-perde-pencere", onclick: e => { if (e.target === perde) katmanKapat(k); } }, kutu);
    if (o.konfeti) konfeti(perde);
    const k = katmanAc(perde, { tur: "pencere", kapaninca: o.kapaninca });
    return { k, kutu, maskot: mk };
  }
  const pencereKuyruk = [];
  let bekleme = false;
  function pencereSirala(f) { pencereKuyruk.push(f); sonrakiPencere(); }
  function sonrakiPencere() { if (bekleme || pencereAcik() || !pencereKuyruk.length || !DOM || !document.body) return; pencereKuyruk.shift()(); }
  function kutla(o) { pencereSirala(() => kutlaGoster(o)); }
  function kutlaGoster(o) {
    const icerik = [];
    if (o.tur === "bolge") icerik.push(sahneTuval(o.i));
    if (o.metin) icerik.push(h("p", { class: "ck-kutla-metin" }, o.metin));
    if (o.odul && o.odul.length) icerik.push(odulListesi(o.odul));
    sesCal("kazan");
    return pencere({ sinif: "ck-kutla", maskot: "kutla", maskotBoy: o.tur === "bolge" ? 84 : 112, baslik: (o.simge ? o.simge + " " : "") + (o.baslik || ""), icerik, dugme: m("harika"), konfeti: true });
  }
  function odulListesi(l) {
    return h("ul", { class: "ck-odul-liste" }, l.map((x, i) => h("li", { style: "--ck-sira:" + i }, h("span", { class: "ck-odul-simge", "aria-hidden": "true" }, x.simge), h("span", null, x.metin))));
  }
  function molaGoster() {
    if (!DOM || !document.body || katmanlar.some(k => k.mola)) return;
    pencereSirala(() => { const p = pencere({ sinif: "ck-mola", maskot: "bekle", baslik: "🌿 " + m("molaBaslik"), icerik: [h("p", null, m("molaMetin"))], dugme: m("tamam"), uyari: true }); p.k.mola = true; });
  }

  // ---------------------------------------------------------------- bildirim (toast) kuyruğu
  const toastKuyruk = [];
  let toastAktif = false, toastNesil = 0;
  function bildir(o) { if (!nesneMi(o)) return; toastKuyruk.push(o); toastSonraki(); }
  function toastSonraki() {
    if (toastAktif || bekleme || pencereAcik() || !toastKuyruk.length || !DOM || !document.body) return;
    kokHazirla();
    const o = toastKuyruk.shift();
    toastAktif = true;
    const nesil = toastNesil;
    const t = h("div", { class: "ck-toast ck-toast-" + (o.tur || "bilgi") },
      h("span", { class: "ck-toast-simge", "aria-hidden": "true" }, o.simge || "✨"),
      h("span", { class: "ck-toast-metin" }, h("b", null, o.baslik || ""), o.metin ? h("span", null, o.metin) : null));
    toastKap.append(t);
    sesCal(o.tur === "rozet" || o.tur === "oge" || o.tur === "seri" ? "ac" : "tik");
    let bitti = false;
    const kapa = () => { if (bitti) return; bitti = true; t.classList.add("ck-cikis"); setTimeout(() => { t.remove(); if (nesil !== toastNesil) return; toastAktif = false; toastSonraki(); }, azHareket() ? 0 : 250); };
    t.addEventListener("click", kapa);
    setTimeout(kapa, azHareket() ? 3800 : 3000);
  }
  function bildirimleriGoster(kaz) {
    (kaz || []).forEach(g => { if (!g) return; if (g.buyuk) kutla(g); else bildir(g); });
  }
  function beklet(b) { bekleme = !!b; if (!bekleme) { sonrakiPencere(); toastSonraki(); } }

  // ---------------------------------------------------------------- ekran: günün bulmacası
  function zorlukRozeti(b) {
    return h("span", { class: "ck-zorluk", "aria-label": m("zorluk") + ": " + m(b.etiket) },
      h("span", { class: "ck-zorluk-nokta", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(i => h("i", { class: i < b.nokta ? "ck-dolu" : "" }))),
      h("span", { "aria-hidden": "true" }, m(b.etiket)));
  }
  function yildizMetni(y) { return h("span", { class: "ck-yildizlar", "aria-label": m("yildiz") + ": " + y + "/3" }, h("span", { "aria-hidden": "true" }, "★".repeat(y)), h("span", { class: "ck-bos-yildiz", "aria-hidden": "true" }, "☆".repeat(3 - y))); }
  function gunlukCiz(g, sec) {
    const bg = bugun(), k = sec && gecerliAnahtar(sec.gun) && gunFarki(sec.gun, bg) >= 0 ? sec.gun : bg;
    const b = gunlukBilgi(k), sonuc = V.gunluk[k], sr = seriBilgi(), gecmis = k !== bg;
    const ust = h("div", { class: "ck-gunluk-ust" }, maskotTuval(84, sonuc ? "mutlu" : "bekle"),
      h("div", { class: "ck-gunluk-bilgi" }, h("div", { class: "ck-tarih" }, tarihUzun(k)), zorlukRozeti(b), gecmis ? h("div", { class: "ck-not" }, m("gecmisGun")) : null));
    g.append(ust);
    parcacik(ust, { adet: 14 });
    const takvim = h("ol", { class: "ck-takvim" });
    for (let i = 6; i >= 0; i--) {
      const gk = gunEkle(bg, -i), var_ = !!V.gunluk[gk];
      takvim.append(h("li", { class: "ck-takvim-gun" + (var_ ? " ck-var" : "") + (gk === bg ? " ck-bugun" : ""), "aria-label": tarihKisa(gk) + ": " + m(var_ ? "cozulduKisa" : "cozulmedi") },
        h("span", { class: "ck-takvim-ad", "aria-hidden": "true" }, gunHarf(gk)), h("span", { class: "ck-takvim-isaret", "aria-hidden": "true" }, var_ ? "✓" : "")));
    }
    g.append(h("div", { class: "ck-seri-kutu" },
      h("div", { class: "ck-seri" }, h("span", { class: "ck-alev", "aria-hidden": "true" }, "🔥"), h("span", { class: "ck-seri-sayi" }, String(sr.uzunluk)),
        h("span", { class: "ck-seri-yazi" }, h("b", null, m("seri")), h("small", null, m("enUzun", { n: sr.enUzun })))),
      takvim));
    if (sonuc) {
      g.append(h("div", { class: "ck-sonuc" }, h("p", { class: "ck-sonuc-baslik" }, "🎉 " + m("cozuldu")),
        h("div", { class: "ck-sonuc-satir" }, yildizMetni(sonuc.yildiz),
          h("span", { "aria-label": m("ipucu") + ": " + sonuc.ipucu }, "💡 " + sonuc.ipucu),
          sonuc.hamle ? h("span", { "aria-label": m("hamle") + ": " + sonuc.hamle }, "👣 " + sonuc.hamle) : null,
          sonuc.sure ? h("span", { "aria-label": m("sure") + ": " + sureMetni(sonuc.sure) }, "⏱ " + sureMetni(sonuc.sure)) : null),
        h("p", { class: "ck-not" }, m("yarin"))));
      g.append(h("button", { class: "ck-dugme ck-birincil ck-genis", type: "button", "data-ck-odak": true, onclick: () => { sesCal("dokun"); gunlukPaylas(k); } }, "📤 " + m("paylas")));
    } else if (typeof S.gunlukBaslat === "function") {
      g.append(h("button", { class: "ck-dugme ck-birincil ck-genis", type: "button", "data-ck-odak": true, onclick: () => { sesCal("ac"); sayfaKapat(); try { S.gunlukBaslat(gunlukBilgi(k)); } catch (e) {} } }, "▶ " + m("oyna")));
    }
  }

  // ---------------------------------------------------------------- ekran: harita (yalnız görünen bölgeler çizilir)
  function sandikSeridi() {
    const d = sandikDurumu(), hazir = d.acilmamis.length;
    const oran = hazir ? 1 : sinir((d.toplam - d.sonraki.onceki) / Math.max(1, d.sonraki.esik - d.sonraki.onceki), 0, 1);
    return h("div", { class: "ck-sandik-serit" + (hazir ? " ck-hazir" : "") },
      h("span", { class: "ck-mini-sandik", "aria-hidden": "true" }, h("i"), h("b")),
      h("div", { class: "ck-serit-orta" },
        h("div", { class: "ck-serit-ust" }, h("b", null, m("sandik")), h("span", null, hazir ? m("sandikHazir") : "⭐ " + d.toplam + " / " + d.sonraki.esik)),
        h("div", { class: "ck-cubuk", role: "progressbar", "aria-label": m("sonrakiSandik", { n: Math.max(0, d.sonraki.kalan) }), "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(oran * 100) }, h("span", { style: "width:" + Math.round(oran * 100) + "%" })),
        hazir ? null : h("small", null, m("sonrakiSandik", { n: d.sonraki.kalan }))),
      hazir ? h("button", { class: "ck-dugme ck-birincil ck-kucuk", type: "button", "data-ck-odak": true, onclick: () => sandikPenceresi() }, m("sandikAc") + (hazir > 1 ? " ×" + hazir : "")) : null);
  }
  function haritaCiz(g) {
    const il = ilerlemeAl(), n = bolgeSayisi(il), simdiki = bolgeNo(il.seviye);
    g.append(sandikSeridi());
    const liste = h("div", { class: "ck-bolgeler" });
    const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) bolgeDoldur(x.target, il); else if (x.target._ckDolu) bolgeBosalt(x.target); }), { root: g, rootMargin: "500px 0px" }) : null;
    for (let i = 0; i < n; i++) { const b = bolgeKabuk(i, il, simdiki); liste.append(b); if (io) io.observe(b); else if (Math.abs(i - simdiki) <= 2) bolgeDoldur(b, il); }
    g.append(liste);
    if (sayfa) sayfa.k.io = io;
    requestAnimationFrame(() => { const b = liste.children[simdiki], s = g.querySelector(".ck-sandik-serit"); if (b && simdiki > 0) g.scrollTop = Math.max(0, b.offsetTop - (s ? s.offsetHeight : 0) - 22); });
  }
  function bolgeKabuk(i, il, simdiki) {
    const b = bolgeBilgi(i, il), kilit = !b.acik;
    const stil = (b.renk ? "--ck-bolge:" + b.renk + ";" : "") + (b.zemin ? "--ck-bolge-zemin:" + b.zemin + ";" : "");
    const kutu = h("section", { class: "ck-bolge" + (kilit ? " ck-kilitli" : "") + (b.bitti ? " ck-bitti" : "") + (i === simdiki ? " ck-simdiki" : ""), style: stil, "aria-label": b.ad },
      h("header", { class: "ck-bolge-ust" },
        h("span", { class: "ck-bolge-simge", "aria-hidden": "true" }, kilit ? "🔒" : b.simge),
        h("div", { class: "ck-bolge-ad" }, h("h3", null, b.ad), h("small", null, (b.adVar ? m("bolge", { n: i + 1 }) + " · " : "") + b.ilk + "–" + b.son)),
        h("div", { class: "ck-bolge-sayi" }, h("span", { "aria-label": m("bitenBolum") + ": " + b.biten + "/" + BOLGE_BOY }, (b.bitti ? "✓ " : "") + b.biten + "/" + BOLGE_BOY), h("span", { "aria-label": m("yildiz") + ": " + b.yildiz + "/" + b.enCok }, "★ " + b.yildiz))),
      h("div", { class: "ck-bolge-yol" }));
    kutu._ckI = i;
    return kutu;
  }
  function bolgeDoldur(kutu, il) {
    if (kutu._ckDolu) return;
    kutu._ckDolu = true;
    const yol = kutu.querySelector(".ck-bolge-yol"), i = kutu._ckI, b = bolgeTanim(i), ilk = i * BOLGE_BOY + 1;
    const noktalar = [];
    for (let j = 0; j < BOLGE_BOY; j++) {
      const r = Math.floor(j / 5), c = r % 2 === 0 ? j % 5 : 4 - (j % 5), no = ilk + j;   // yılan yol: satırlar sırayla yön değiştirir
      noktalar.push((c * 20 + 10) + "," + (r * 25 + 12.5));
      const d = bolumDugumu(no, il, b);
      d.style.gridRow = String(r + 1); d.style.gridColumn = String(c + 1);
      yol.append(d);
    }
    const yuruyen = sinir(il.seviye - ilk + 1, 0, BOLGE_BOY);   // şimdiki bölüme kadar boyalı yol
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "ck-yol-cizgi");
    [["ck-yol-tum", noktalar], ["ck-yol-biten", noktalar.slice(0, yuruyen)]].forEach(([s, l]) => {
      if (l.length < 2) return;
      const p = document.createElementNS(ns, "polyline"); p.setAttribute("points", l.join(" ")); p.setAttribute("class", s); p.setAttribute("vector-effect", "non-scaling-stroke"); svg.append(p);
    });
    yol.prepend(svg);
  }
  function bolgeBosalt(kutu) { kutu._ckDolu = false; const yol = kutu.querySelector(".ck-bolge-yol"); if (yol) yol.textContent = ""; }
  function bolumDugumu(no, il, b) {
    const y = yildizOku(il, no), bitti = y > 0 || no < il.seviye, simdi = no === il.seviye, kilit = no > il.seviye, son = no % BOLGE_BOY === 0;
    const etiket = m("bolum", { n: no }) + " · " + (kilit ? m("kilitli") : simdi ? m("buradasin") : m("yildiz") + ": " + y + "/3");
    const dugme = !kilit && typeof S.bolumAc === "function";
    const d = h(dugme ? "button" : "div", { class: "ck-dugum" + (bitti ? " ck-bitti" : "") + (simdi ? " ck-simdi" : "") + (kilit ? " ck-kilitli" : "") + (son ? " ck-son" : ""),
      type: dugme ? "button" : null, role: dugme ? null : "img", "aria-label": etiket, "aria-current": simdi ? "step" : null, "data-ck-id": "b" + no },
      h("span", { class: "ck-dugum-top", "aria-hidden": "true" }, son ? (bitti ? b.simge : "🎁") : String(no)),
      bitti ? h("span", { class: "ck-dugum-yildiz", "aria-hidden": "true" }, "★".repeat(y) + "☆".repeat(3 - y)) : kilit && !son ? h("span", { class: "ck-dugum-kilit", "aria-hidden": "true" }, "🔒") : null);
    if (dugme) d.addEventListener("click", () => { sesCal("dokun"); sayfaKapat(); try { S.bolumAc(no, { kaynak: "harita", tekrar: no < il.seviye, misafir: false }); } catch (e) {} });
    return d;
  }
  // bölge sonu sahnesi: oyunun çizimi ya da varsayılan (bölge rengi + simge + pırıltı)
  function sahneTuval(i) {
    const b = bolgeTanim(i), w = 300, hh = 150;
    const c = h("canvas", { class: "ck-sahne", "aria-hidden": "true", width: Math.round(w * dpr()), height: Math.round(hh * dpr()) });
    canliEkle({ c, w, h: hh, tur: "sahne", ciz: b.sahne || ((x, W, H, t) => varsayilanSahne(x, W, H, t, b)) });
    return c;
  }
  function varsayilanSahne(c, w, hh, t, b) {
    const g = c.createLinearGradient(0, 0, 0, hh);
    g.addColorStop(0, b.zemin || "#bfe3ff"); g.addColorStop(1, b.renk || "#7cc47a");
    c.fillStyle = g; c.beginPath(); c.roundRect ? c.roundRect(0, 0, w, hh, 18) : c.rect(0, 0, w, hh); c.fill();
    c.fillStyle = "rgba(255,255,255,.35)";
    for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(w * (.2 + k * .33), hh * .95, w * .28, hh * .28, 0, Math.PI, 0); c.fill(); }
    for (let k = 0; k < 9; k++) { const a = t * 1.5 + k * 1.3, x = w * ((k * 0.137 + .05) % 1), y = hh * (.15 + ((k * .29) % .5)), r = 2 + 2 * Math.abs(Math.sin(a)); c.fillStyle = "rgba(255,255,255," + (.5 + .5 * Math.sin(a)) + ")"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    emojiYaz(c, b.simge, w / 2, hh * .52 + Math.sin(t * 2) * 3, hh * .5);
  }

  // ---------------------------------------------------------------- sandık penceresi
  function sandikPenceresi(i) {
    const sonuc = sandikAc(i);
    if (!sonuc) return false;
    sesCal("sandik");
    const az = azAyar();
    const sahne = h("div", { class: "ck-sandik-sahne" + (az ? " ck-acik" : "") }, h("div", { class: "ck-isinlar", "aria-hidden": "true" }),
      h("div", { class: "ck-sandik", "aria-hidden": "true" }, h("div", { class: "ck-sandik-govde" }), h("div", { class: "ck-sandik-kapak" }), h("div", { class: "ck-sandik-kilit" })));
    const liste = sonuc.odul.concat(sonuc.ogeler.filter(x => x.tur === "oge" || x.tur === "set").map(x => ({ simge: x.simge, metin: x.tur === "set" ? m("setTamam") + " " + x.metin : x.metin })));
    if (!liste.length) liste.push({ simge: "✨", metin: m("harika") });
    const p = pencere({ sinif: "ck-sandik-pencere" + (az ? " ck-acik" : ""), baslik: m("sandikAcildi"), icerik: [sahne, odulListesi(liste)], dugme: m("harika"),
      kapaninca: () => { bildirimleriGoster(sonuc.rozet); if (sayfa) sekmeYenile(); } });
    if (!az) setTimeout(() => { if (!p.kutu.isConnected) return; sahne.classList.add("ck-acik"); p.kutu.classList.add("ck-acik"); sesCal("kazan"); konfeti(p.k.el); }, 700);
    return true;
  }

  // ---------------------------------------------------------------- ekran: albüm
  function ogeResmi(o, acik, boy) {
    const ciz = typeof o.ciz === "function" ? o.ciz : S.album && typeof S.album.ciz === "function" ? S.album.ciz : null;
    if (ciz) {
      const c = h("canvas", { class: "ck-oge-tuval", "aria-hidden": "true", width: Math.round(boy * dpr()), height: Math.round(boy * dpr()), style: "width:" + boy + "px;height:" + boy + "px" });
      const x = c.getContext && c.getContext("2d");
      if (x) {
        x.setTransform(dpr(), 0, 0, dpr(), 0, 0);
        try { ciz(x, boy, boy, o, acik); } catch (e) {}
        if (!acik) { x.globalCompositeOperation = "source-in"; x.fillStyle = kok && kok.classList.contains("ck-koyu") ? "rgba(255,255,255,.28)" : "rgba(0,0,0,.22)"; x.fillRect(0, 0, boy, boy); }
      }
      return c;
    }
    return h("span", { class: "ck-oge-emoji", "aria-hidden": "true" }, o.emoji || "❔");
  }
  function albumCiz(g) {
    const yeniler = V.yeni.oge.slice();
    g.append(h("p", { class: "ck-ozet" }, h("span", null, "📔 " + albumSahip() + " / " + albumToplam()), h("span", null, "✓ " + V.setOdul.length + " / " + SETLER.length)));
    SETLER.forEach(s => {
      const sahip = s.ogeler.filter(o => sahipMi(s.id, o.id)).length, tamam = sahip === s.ogeler.length, onizleme = odulOnizleme(s.odul);
      g.append(h("section", { class: "ck-kart-kutu ck-set" + (tamam ? " ck-tamam" : "") },
        h("header", { class: "ck-set-ust" }, h("span", { class: "ck-set-simge", "aria-hidden": "true" }, s.simge || "📔"), h("h3", null, om(s.ad)),
          h("span", { class: "ck-set-sayi" }, (tamam ? "✓ " : "") + sahip + "/" + s.ogeler.length)),
        onizleme ? h("p", { class: "ck-set-odul" }, (tamam ? "✓ " : "🎁 ") + m("odul") + ": " + onizleme) : null,
        h("ul", { class: "ck-izgara ck-album-izgara" }, s.ogeler.map(o => {
          const var_ = sahipMi(s.id, o.id);
          return h("li", { class: "ck-oge" + (var_ ? "" : " ck-golge"), "aria-label": var_ ? om(o.ad) : m("gizliParca") }, ogeResmi(o, var_, 52),
            h("span", { class: "ck-oge-ad", "aria-hidden": "true" }, var_ ? om(o.ad) : "?"), var_ && yeniler.includes(o.id) ? h("span", { class: "ck-yeni-etiket", "aria-hidden": "true" }, m("yeni")) : null);
        }))));
    });
    if (yeniler.length) { V.yeni.oge = []; kaydet(); dugmeleriGuncelle(); }
  }

  // ---------------------------------------------------------------- ekran: rozetler
  function rozetCiz(g) {
    const d = rozetDurumu(), yeniler = V.yeni.rozet.slice(), sayi = ROZETLER.filter(r => V.rozet[r.id]).length;
    g.append(h("p", { class: "ck-ozet" }, h("span", null, "🏅 " + sayi + " / " + ROZETLER.length)));
    g.append(h("ul", { class: "ck-izgara ck-rozet-izgara" }, ROZETLER.map(r => {
      const var_ = !!V.rozet[r.id], il = var_ ? null : rozetIlerleme(r, d), aciklama = r.ad != null && r.aciklama != null ? om(r.aciklama) : null;
      return h("li", { class: "ck-rozet" + (var_ ? " ck-kazanildi" : " ck-kilitli") },
        h("span", { class: "ck-rozet-simge", "aria-hidden": "true" }, r.simge),
        h("span", { class: "ck-rozet-ad" }, rozetMetni(r)), aciklama ? h("small", null, aciklama) : null,
        var_ ? h("span", { class: "ck-rozet-durum" }, "✓ " + tarihKisa(V.rozet[r.id])) :
          il ? h("span", { class: "ck-rozet-durum" }, h("span", { class: "ck-cubuk ck-ince", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": il[1], "aria-valuenow": il[0], "aria-label": rozetMetni(r) }, h("span", { style: "width:" + Math.round(100 * il[0] / il[1]) + "%" })), h("span", null, "🔒 " + il[0] + "/" + il[1])) :
          h("span", { class: "ck-rozet-durum" }, "🔒 " + m("kilitli")),
        var_ && yeniler.includes(r.id) ? h("span", { class: "ck-yeni-etiket", "aria-hidden": "true" }, m("yeni")) : null);
    })));
    if (yeniler.length) { V.yeni.rozet = []; kaydet(); dugmeleriGuncelle(); }
  }

  // ---------------------------------------------------------------- ekran: süs dükkânı
  function susCiz(g) {
    const mk = maskotTuval(96, "mutlu");
    g.append(h("div", { class: "ck-dukkan-ust" }, mk, h("div", { class: "ck-cuzdan" }, h("span", { class: "ck-cuzdan-sayi" }, "⭐ " + harcanabilir()), h("small", null, m("yildizlarin")))));
    YUVALAR.forEach(y => {
      const l = SUSLER.filter(s => s.yuva === y.id);
      if (!l.length) return;
      g.append(h("section", { class: "ck-kart-kutu ck-yuva" }, h("h3", null, om(y.ad)), h("ul", { class: "ck-izgara ck-sus-izgara" }, l.map(s => {
        const acik = V.sus.acik.includes(s.id) || s.fiyat === 0, takili = acik && V.sus.takili[s.yuva] === s.id;
        return h("li", { class: "ck-sus" + (takili ? " ck-takili" : "") + (acik ? "" : " ck-kapali" + (harcanabilir() < s.fiyat ? " ck-yetmez" : "")) }, ogeResmi(s, true, 44),
          h("span", { class: "ck-sus-ad" }, om(s.ad)), takili ? h("span", { class: "ck-sus-durum" }, "✓ " + m("takili")) : null, susDugmesi(s, acik, takili));
      }))));
    });
  }
  function susDugmesi(s, acik, takili) {
    const b = h("button", { class: "ck-dugme ck-ikincil ck-kucuk", type: "button", "data-ck-id": "s-" + s.id });
    if (takili) { b.textContent = m("cikar"); b.addEventListener("click", () => { susCikar(s.yuva); sesCal("dokun"); sekmeYenile(); }); }
    else if (acik) { b.textContent = m("tak"); b.addEventListener("click", () => { susTak(s.id); sesCal("ac"); sekmeYenile(); }); }
    else {
      b.textContent = "⭐ " + s.fiyat;
      b.setAttribute("aria-label", om(s.ad) + ": ⭐ " + s.fiyat);
      let onay = false;
      b.addEventListener("click", () => {
        const hb = harcanabilir();
        if (hb < s.fiyat) { sesCal("hata"); salla(b); bildir({ simge: "⭐", baslik: m("eksikYildiz", { n: s.fiyat - hb }) }); return; }
        if (!onay) {
          onay = true; b.textContent = m("acSor") + " ⭐ " + s.fiyat; b.classList.add("ck-onay"); sesCal("tik");
          setTimeout(() => { if (b.isConnected && onay) { onay = false; b.textContent = "⭐ " + s.fiyat; b.classList.remove("ck-onay"); } }, 3500);
          return;
        }
        const r = susAc(s.id);
        if (r.ok) { sesCal("kazan"); sekmeYenile(); }
      });
    }
    return b;
  }

  // ---------------------------------------------------------------- ekran: bilgi köşesi ve bilgi kartı
  function bilgiKoseCiz(g) {
    g.append(h("p", { class: "ck-ozet" }, h("span", null, "💡 " + m("kartSayi", { a: kartSayisi(), b: KARTLAR.length }))));
    g.append(h("ul", { class: "ck-kart-liste" }, KARTLAR.map(k => {
      const var_ = !!V.kart[k.id];
      return h("li", null, var_ ?
        h("button", { class: "ck-bilgi-satir", type: "button", "data-ck-id": "k-" + k.id, onclick: () => { sesCal("dokun"); kartGoster(k.id); } },
          h("span", { class: "ck-bilgi-simge", "aria-hidden": "true" }, k.simge || "💡"), h("span", { class: "ck-bilgi-ad" }, om(k.baslik)), V.kart[k.id].d ? h("span", { class: "ck-bilgi-tik", "aria-label": m("dogru") }, "✓") : null) :
        h("div", { class: "ck-bilgi-satir ck-golge" }, h("span", { class: "ck-bilgi-simge", "aria-hidden": "true" }, h("span", { class: "ck-oge-emoji" }, k.simge || "💡")), h("span", { class: "ck-bilgi-ad" }, "? · " + m("kesfet"))));
    })));
  }
  function kartMekanik(mekanik) { const k = KART_MEKANIK[mekanik]; if (!k || V.kart[k.id]) return false; pencereSirala(() => kartPenceresi(k.id)); return true; }
  function kartGoster(id) { if (!KART_HARITA[id] || !V) return false; kartPenceresi(id); return true; }
  function kartPenceresi(id) {
    const k = KART_HARITA[id];
    if (!k) return;
    const yeni = !V.kart[id];
    if (yeni) { V.kart[id] = { g: bugun(), d: false }; kaydet(); }
    const mk = maskotTuval(96, "mutlu");
    setTimeout(() => maskotIfade(mk, "bekle"), 1600);
    const geri = h("p", { class: "ck-geri", "aria-live": "polite" });
    let soruEl = null;
    if (k.soru && Array.isArray(k.soru.secenekler) && k.soru.secenekler.length) {
      const sec = h("div", { class: "ck-secenekler" });
      let bitti = false;
      k.soru.secenekler.forEach((x, i) => {
        const b = h("button", { class: "ck-dugme ck-secenek", type: "button" }, h("span", { class: "ck-isaret", "aria-hidden": "true" }), h("span", null, om(x)));
        b.addEventListener("click", () => {
          if (bitti || b.getAttribute("aria-disabled") === "true") return;
          if (i === tam(k.soru.dogru, 0, 99, 0)) {
            bitti = true; b.classList.add("ck-dogru"); b.querySelector(".ck-isaret").textContent = "✓";
            sec.querySelectorAll("button").forEach(x2 => { if (x2 !== b) x2.setAttribute("aria-disabled", "true"); });
            maskotIfade(mk, "kutla"); geri.textContent = m("dogru"); sesCal("kazan");
            if (!V.kart[id].d) { V.kart[id].d = true; beceriEkle(beceriPuanHesapla("kartDogru", { beceri: k.beceri, id })); kaydet(); }
          } else {
            b.classList.add("ck-yanlis"); b.setAttribute("aria-disabled", "true"); b.querySelector(".ck-isaret").textContent = "✗";
            maskotIfade(mk, "saskin"); setTimeout(() => { if (!bitti) maskotIfade(mk, "uzgun"); }, 900);
            geri.textContent = m("yanlis"); sesCal("hata"); salla(b);
          }
        });
        sec.append(b);
      });
      soruEl = h("div", { class: "ck-soru" }, h("h3", null, "❓ " + m("miniSoru")), h("p", null, om(k.soru.metin)), sec, geri);
    }
    const maskotAd = S.maskot && S.maskot.ad ? om(S.maskot.ad) : "";
    pencere({ sinif: "ck-kart",
      baslik: (k.simge ? k.simge + " " : "") + om(k.baslik),
      icerik: [h("div", { class: "ck-kart-ust" }, h("div", { class: "ck-maskot-kutu" }, mk, maskotAd ? h("small", null, maskotAd) : null),
        h("div", { class: "ck-balon" }, h("p", null, om(k.metin)))),
        k.hayat != null ?h("div", { class: "ck-hayat" }, h("h3", null, "🌍 " + m("hayatta")), h("p", null, om(k.hayat))) : null, soruEl],
      dugme: m("tamam"),
      kapaninca: () => { const kz = rozetDenetle(); kaydet(); dugmeleriGuncelle(); bildirimleriGoster(kz); if (sayfa) sekmeYenile(); } });
  }

  // ---------------------------------------------------------------- ekran: ayarlar ve öğretmen/veli ekranı
  function ayarSatirlari(liste) {
    return h("div", { class: "ck-ayarlar" }, liste.map(a => {
      const b = h("button", { class: "ck-anahtar", type: "button", role: "switch", "aria-checked": String(ayar(a)), "data-ck-id": "a-" + a },
        h("span", { class: "ck-anahtar-simge", "aria-hidden": "true" }, AYAR_SIMGE[a]), h("span", { class: "ck-anahtar-ad" }, m(a)),
        h("span", { class: "ck-anahtar-yuva", "aria-hidden": "true" }, h("span", { class: "ck-anahtar-top" })));
      b.addEventListener("click", () => { const y = !ayar(a); ayarla(a, y); b.setAttribute("aria-checked", String(ayar(a))); sesCal("dokun"); });
      return b;
    }));
  }
  function molaSecici() {
    const grup = h("div", { class: "ck-secim", role: "radiogroup", "aria-label": m("mola") });
    MOLA_SECENEK.forEach(dk => {
      const b = h("button", { class: "ck-secim-dugme", type: "button", role: "radio", "aria-checked": String(V.ayar.mola === dk), "data-ck-id": "m-" + dk }, dk ? m("dk", { n: dk }) : m("kapali"));
      b.addEventListener("click", () => { ayarla("mola", dk); grup.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", String(x === b))); sesCal("dokun"); });
      grup.append(b);
    });
    return h("div", { class: "ck-mola-satir" }, h("span", { class: "ck-anahtar-simge", "aria-hidden": "true" }, "⏰"), h("span", { class: "ck-mola-ad" }, m("mola")), grup);
  }
  function ayarlarCiz(g) { g.append(ayarSatirlari(AYARLAR)); }
  let ogretmenAcik = false;
  function ogretmenCiz(g) { if (ogretmenAcik) ogretmenIcerik(g); else kapiCiz(g); }
  function kapiCiz(g) {
    const rnd = typeof S.rastgele === "function" ? S.rastgele : Math.random;
    let soru = kapiSorusu(rnd);
    const girdiId = "ck-kapi" + (++kimlik);
    const soruEl = h("p", { class: "ck-kapi-soru", id: girdiId + "s" }, m("kapiSoru", soru));
    const girdi = h("input", { class: "ck-girdi", id: girdiId, type: "text", inputmode: "numeric", autocomplete: "off", maxlength: "3", "aria-describedby": girdiId + "s", "data-ck-odak": true });
    const geri = h("p", { class: "ck-geri", "aria-live": "assertive" });
    const form = h("form", { class: "ck-kapi", novalidate: true },
      h("div", { class: "ck-kapi-kilit", "aria-hidden": "true" }, "🔐"), h("p", { class: "ck-kapi-metin" }, m("kapiMetin")), soruEl,
      h("label", { class: "ck-gorunmez", for: girdiId }, m("kapiCevap")), girdi, geri,
      h("button", { class: "ck-dugme ck-birincil ck-genis", type: "submit" }, m("ac")));
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (kapiDenetle(soru, girdi.value)) { sesCal("ac"); ogretmenAcik = true; sekmeCiz(); if (sayfa) sayfa.govde.focus({ preventScroll: true }); return; }
      sesCal("hata"); salla(form);
      soru = kapiSorusu(rnd); soruEl.textContent = m("kapiSoru", soru); geri.textContent = m("kapiYanlis"); girdi.value = ""; girdi.focus();
    });
    g.append(form);
  }
  function cubukSatir(simge, ad, deger, oran, metin) {
    return h("li", { class: "ck-cubuk-satir" }, h("span", { class: "ck-cubuk-ad" }, h("span", { "aria-hidden": "true" }, simge + " "), ad),
      h("span", { class: "ck-cubuk", role: "progressbar", "aria-label": ad, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(oran * 100), "aria-valuetext": metin || String(deger) }, h("span", { style: "width:" + Math.round(Math.max(oran > 0 ? .03 : 0, oran) * 100) + "%" })),
      h("span", { class: "ck-cubuk-deger" }, metin || String(deger)));
  }
  function ogretmenIcerik(g) {
    const il = ilerlemeAl(), sr = seriBilgi(), bolum = V.sayac.bolum || 0, ipsiz = V.sayac.ipucusuz || 0, su = sureBilgi(), dk = sn => m("dk", { n: Math.round(sn / 60) });
    const kutucuk = (simge, ad, deger) => h("li", { class: "ck-kutucuk" }, h("span", { class: "ck-kutucuk-simge", "aria-hidden": "true" }, simge), h("span", { class: "ck-kutucuk-deger" }, String(deger)), h("span", { class: "ck-kutucuk-ad" }, ad));
    g.append(h("section", { class: "ck-bolum-kutu" }, h("h3", null, m("ilerleme")), h("ul", { class: "ck-kutucuklar" },
      kutucuk("📍", m("ilerleme"), m("bolum", { n: il.seviye })), kutucuk("✅", m("bitenBolum"), Math.max(bolum, il.seviye - 1)),kutucuk("⭐", m("yildiz"), il.toplamYildiz),
      kutucuk("💡", m("ipucusuz"), bolum ? yuzde(ipsiz / bolum) : "–"), kutucuk("🔥", m("seri"), sr.uzunluk + " / " + sr.enUzun), kutucuk("📅", m("gunun"), V.sayac.gunluk || 0),
      kutucuk("🏅", m("rozetler"), ROZETLER.filter(r => V.rozet[r.id]).length + " / " + ROZETLER.length))));
    const enCok = Math.max(60, ...su.son7.map(x => x.sn));
    g.append(h("section", { class: "ck-bolum-kutu" }, h("h3", null, m("oynamaSuresi")),
      h("p", { class: "ck-sure-ozet" }, h("span", null, m("bugun") + ": ", h("b", null, dk(su.bugun))), h("span", null, m("buHafta") + ": ", h("b", null, dk(su.hafta)))),
      h("ol", { class: "ck-sutunlar" }, su.son7.map(x => h("li", { "aria-label": tarihKisa(x.k) + ": " + dk(x.sn) },
        h("span", { class: "ck-sutun-deger", "aria-hidden": "true" }, Math.round(x.sn / 60)), h("span", { class: "ck-sutun", "aria-hidden": "true", style: "height:" + Math.round(4 + 56 * x.sn / enCok) + "px" }),
        h("span", { class: "ck-sutun-gun", "aria-hidden": "true" }, gunHarf(x.k)))))));
    const enCokBeceri = Math.max(1, ...BECERILER.map(b => V.beceri[b.id] || 0));
    g.append(h("section", { class: "ck-bolum-kutu" }, h("h3", null, m("beceriler")), h("ul", { class: "ck-cubuklar" }, BECERILER.map(b => cubukSatir(beceriSimge(b), beceriAdi(b), Math.round(V.beceri[b.id] || 0), (V.beceri[b.id] || 0) / enCokBeceri)))));
    const kazanilan = ROZETLER.filter(r => V.rozet[r.id]);
    g.append(h("section", { class: "ck-bolum-kutu" }, h("h3", null, m("rozetler")),
      kazanilan.length ? h("ul", { class: "ck-rozet-serit" }, kazanilan.map(r => h("li", { title: rozetMetni(r), "aria-label": rozetMetni(r) }, h("span", { "aria-hidden": "true" }, r.simge)))) : h("p", { class: "ck-not" }, m("yok"))));
    g.append(h("section", { class: "ck-bolum-kutu" }, h("h3", null, m("ayarlar")), ayarSatirlari(AYARLAR), molaSecici()));
  }

  // ---------------------------------------------------------------- canlı tuvaller: maskot ve sahne (tek rAF döngüsü)
  const canlilar = new Set();
  let rafNo = 0;
  const EMOJI_YAZI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  function emojiYaz(c, s, x, y, boy) { c.save(); c.globalAlpha = 1; c.fillStyle = "#000"; c.font = Math.round(boy) + "px " + EMOJI_YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y); c.restore(); }
  function canliEkle(o) { o.dogum = Date.now(); canlilar.add(o); canliCiz(o, 0); if (canliSurer() && !rafNo && typeof requestAnimationFrame === "function") rafNo = requestAnimationFrame(kare); }
  function canliSurer() { if (!azHareket()) return true; if (azAyar()) return false; for (const o of canlilar) if (o.tur !== "maskot") return true; return false; }   // sistem tercihi yalnız maskotu durdurur; sahne (kutlama) oynar
  function kare(ts) {
    rafNo = 0;
    const t = ts / 1000, simdi = Date.now();
    canlilar.forEach(o => { if (!o.c.isConnected) { if (simdi - o.dogum > 2000) canlilar.delete(o); return; } if (!document.hidden) canliCiz(o, t); });
    if (canlilar.size && canliSurer()) rafNo = requestAnimationFrame(kare);
  }
  function canliCiz(o, t) {
    const c = o.c.getContext && o.c.getContext("2d");
    if (!c) return;
    const d = dpr();
    if (o.c.width !== Math.round(o.w * d)) { o.c.width = Math.round(o.w * d); o.c.height = Math.round(o.h * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, o.w, o.h);
    try {
      if (o.tur === "maskot") {
        const durum = { ifade: o.ifade, t: azHareket() ? 0 : t, ifadeT: azHareket() ? 9 : (performance.now() - o.ifadeAn) / 1000, susler: susTakililar(), mevsim: mevsim(saat()), azHareket: azHareket() };
        if (S && S.maskot && typeof S.maskot.ciz === "function") S.maskot.ciz(c, o.w, o.h, durum); else varsayilanMaskot(c, o.w, durum, o);
      } else o.ciz(c, o.w, o.h, azAyar() ? 0 : t);
    } catch (e) {}
  }
  function maskotTuval(boy, ifade) {
    const c = h("canvas", { class: "ck-maskot", "aria-hidden": "true", width: Math.round(boy * dpr()), height: Math.round(boy * dpr()), style: "width:" + boy + "px;height:" + boy + "px" });
    const o = { c, w: boy, h: boy, tur: "maskot", ifade: ifade || "bekle", ifadeAn: typeof performance !== "undefined" ? performance.now() : 0 };
    c._ck = o;
    canliEkle(o);
    return c;
  }
  function maskotIfade(c, ifade) { const o = c && c._ck; if (!o) return; o.ifade = ifade; o.ifadeAn = performance.now(); if (azHareket()) canliCiz(o, 0); }
  let maskotRengi = null;
  // --ckx-* (kök içinde) → --ck-* (oyunun :root'u) → yedek. Okumalar 400 ms önbelleklenir.
  const renkOnbellek = {};
  function renkOku(ad, yedek) {
    const simdi = Date.now(), o = renkOnbellek[ad];
    if (o && simdi - o.t < 400) return o.v;
    let v = "";
    try {
      if (kok) v = getComputedStyle(kok).getPropertyValue(ad).trim();
      if (!v) v = getComputedStyle(document.documentElement).getPropertyValue(ad.replace("--ckx-", "--ck-")).trim();
    } catch (e) {}
    renkOnbellek[ad] = { t: simdi, v: v || yedek };
    return v || yedek;
  }
  // Varsayılan rehber: yuvarlak, yanakları pembe, anteni yıldızlı sevimli bir dost. İfadeler: bekle | mutlu | saskin | uzgun | kutla
  function varsayilanMaskot(c, s, d) {
    const t = d.t, ifade = d.ifade, renk = renkOku("--ckx-maskot", maskotRengi || "#8fd0ff"), yildizRenk = renkOku("--ckx-yildiz", "#ffc83d");
    const kutla = ifade === "kutla", uzgun = ifade === "uzgun", saskin = ifade === "saskin", mutlu = ifade === "mutlu" || kutla;
    const zipla = kutla ? Math.abs(Math.sin(t * 6)) * s * .09 : saskin && d.ifadeT < .4 ? Math.sin(d.ifadeT * 8) * s * .05 : Math.sin(t * 2.2) * s * .012;
    const nefes = 1 + Math.sin(t * 2.2) * .018 * (uzgun ? .5 : 1);
    const cx = s / 2, cy = s * .6 - zipla, rx = s * .33 * (2 - nefes), ry = s * .29 * nefes * (uzgun ? .97 : 1);
    const sus = d.susler || {}, konum = id => { const y = YUVALAR.find(x => x.id === id); return (y && (y.konum || y.id)) || id; };
    const suslerKonumda = k => Object.keys(sus).filter(id => konum(id) === k).map(id => sus[id]);
    suslerKonumda("arka").forEach(x => { c.globalAlpha = .45; emojiYaz(c, x.emoji || "✨", cx, s * .5, s * .8); c.globalAlpha = 1; });
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(cx, s * .93, rx * .72 * (1 - zipla / s), s * .035, 0, 0, 7); c.fill();
    // anten
    const ax = cx + Math.sin(t * 3) * s * .03, ay = cy - ry - s * .12;
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = s * .018; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx, cy - ry + s * .02); c.quadraticCurveTo(cx, ay + s * .05, ax, ay); c.stroke();
    c.fillStyle = yildizRenk; yildiz5(c, ax, ay, s * .055 * (1 + (kutla ? .25 * Math.sin(t * 10) : 0)));
    // kollar
    const kol = (yon) => {
      const kx = cx + yon * rx * .92, ky = cy + s * .02, aci = kutla ? -1.1 - .4 * Math.sin(t * 12 + yon) : saskin ? -.5 : uzgun ? .5 : .15 * Math.sin(t * 2 + yon);
      c.save(); c.translate(kx, ky); c.rotate(yon * aci); c.fillStyle = renk; c.beginPath(); c.ellipse(yon * s * .06, 0, s * .085, s * .05, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = s * .01; c.stroke(); c.restore();
    };
    kol(-1); kol(1);
    // ayaklar
    c.fillStyle = "rgba(0,0,0,.18)";
    [-1, 1].forEach(y => { c.beginPath(); c.ellipse(cx + y * s * .12, cy + ry * .93, s * .075, s * .04, 0, 0, 7); c.fill(); });
    // gövde
    const g = c.createRadialGradient(cx - rx * .35, cy - ry * .45, s * .03, cx, cy, rx * 1.15);
    g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(.25, renk); g.addColorStop(1, renk);
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(0,0,0,.14)"; c.lineWidth = s * .012; c.stroke();
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(cx, cy + ry * .38, rx * .55, ry * .38, 0, 0, 7); c.fill();
    // yanaklar
    c.fillStyle = "rgba(255,120,150,.45)";
    [-1, 1].forEach(y => { c.beginPath(); c.ellipse(cx + y * s * .19, cy + s * .055, s * .055, s * .033, 0, 0, 7); c.fill(); });
    // gözler
    const blinkT = t % 3.7, kirp = !kutla && blinkT < .14 ? Math.max(.08, Math.abs(blinkT - .07) / .07) : 1;
    const bak = uzgun ? s * .015 : Math.sin(t * .7) * s * .012, gy = cy - s * .045;
    [-1, 1].forEach(y => {
      const ex = cx + y * s * .115;
      if (kutla) { c.strokeStyle = "#2b2140"; c.lineWidth = s * .028; c.beginPath(); c.arc(ex, gy + s * .02, s * .045, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); return; }
      const er = saskin ? 1.2 : 1;
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(ex, gy, s * .07 * er, s * .08 * er * kirp, 0, 0, 7); c.fill();
      c.fillStyle = "#2b2140"; c.beginPath(); c.ellipse(ex + bak * .6, gy + (uzgun ? s * .02 : 0), s * (saskin ? .033 : .045), s * (saskin ? .033 : .05) * kirp, 0, 0, 7); c.fill();
      if (kirp > .5) { c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + bak * .6 - s * .015, gy - s * .02, s * (mutlu ? .02 : .015), 0, 7); c.fill(); }
      if (uzgun) { c.fillStyle = renk; c.beginPath(); c.ellipse(ex, gy - s * .07, s * .085, s * .05, y * .35, 0, 7); c.fill(); }
      if (saskin || uzgun) { c.strokeStyle = "rgba(43,33,64,.8)"; c.lineWidth = s * .018; c.beginPath(); const yuk = saskin ? s * .135 : s * .1; c.moveTo(ex - s * .05, gy - yuk + (uzgun ? -y * s * .02 : 0)); c.lineTo(ex + s * .05, gy - yuk + (uzgun ? y * s * .02 : 0)); c.stroke(); }
    });
    if (uzgun) { c.fillStyle = "rgba(120,190,255,.85)"; const dy = (d.ifadeT * s * .08) % (s * .12); c.beginPath(); c.ellipse(cx + s * .16, gy + s * .07 + dy, s * .018, s * .026, 0, 0, 7); c.fill(); }
    // ağız
    const my = cy + s * .085;
    c.strokeStyle = "#2b2140"; c.fillStyle = "#2b2140"; c.lineWidth = s * .022;
    if (kutla || ifade === "mutlu") {
      c.beginPath(); c.moveTo(cx - s * .075, my - s * .01); c.quadraticCurveTo(cx, my + s * (kutla ? .12 : .085), cx + s * .075, my - s * .01); c.closePath(); c.fill();
      c.fillStyle = "#ff8fa8"; c.beginPath(); c.ellipse(cx, my + s * (kutla ? .045 : .035), s * .035, s * .02, 0, 0, 7); c.fill();
    } else if (saskin) { c.beginPath(); c.ellipse(cx, my + s * .01, s * .03, s * .04, 0, 0, 7); c.fill(); }
    else if (uzgun) { c.beginPath(); c.arc(cx, my + s * .05, s * .05, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else { c.beginPath(); c.arc(cx, my - s * .02, s * .045, Math.PI * .2, Math.PI * .8); c.stroke(); }
    // süsler
    const bas = suslerKonumda("bas");
    if (bas.length) bas.forEach(x => emojiYaz(c, x.emoji || "🎩", cx, cy - ry - s * .02, s * .3));
    else if (d.mevsim && d.mevsim.yilbasi) {   // yılbaşı şapkası
      c.save(); c.translate(cx + s * .05, cy - ry + s * .03); c.rotate(.25);
      c.fillStyle = "#e5394b"; c.beginPath(); c.moveTo(-s * .13, 0); c.quadraticCurveTo(-s * .02, -s * .22, s * .12, -s * .2); c.lineTo(s * .13, 0); c.closePath(); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.roundRect ? c.roundRect(-s * .15, -s * .03, s * .3, s * .06, s * .03) : c.rect(-s * .15, -s * .03, s * .3, s * .06); c.fill();
      c.beginPath(); c.arc(s * .13, -s * .2, s * .04, 0, 7); c.fill(); c.restore();
    }
    suslerKonumda("yuz").forEach(x => emojiYaz(c, x.emoji || "👓", cx, gy, s * .3));
    suslerKonumda("boyun").forEach(x => emojiYaz(c, x.emoji || "🎀", cx, cy + ry * .78, s * .22));
    suslerKonumda("el").forEach(x => emojiYaz(c, x.emoji || "🎈", cx + rx * 1.1, cy - s * .02, s * .2));
  }
  function yildiz5(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }

  // ---------------------------------------------------------------- mevsim parçacıkları ve konfeti (azaltılmış harekette kapalı)
  function parcacik(kap, sec) {
    sec = sec || {};
    const bos = { dur() {} };
    if (!DOM || !kap || azHareket() || typeof requestAnimationFrame !== "function") return bos;
    const tur = sec.tur || mevsim(saat()).parcacik;
    const c = h("canvas", { class: "ck-parcacik", "aria-hidden": "true" });
    kap.appendChild(c);
    const x = c.getContext("2d");
    if (!x) return bos;
    let w = 0, hh = 0, calis = true, son = 0;
    const koyu = () => kok && kok.classList.contains("ck-koyu");
    const yeni = ilk => ({ x: Math.random(), y: ilk ? Math.random() : -0.05, v: .04 + Math.random() * .06, r: 1.5 + Math.random() * 2.5, a: Math.random() * 6.3, d: (Math.random() - .5) * 2, renk: Math.floor(Math.random() * 3) });
    const l = Array.from({ length: tam(sec.adet, 1, 120, 30) }, () => yeni(true));
    const RENK = { kar: ["#ffffff", "#e6f2ff", "#d4e8ff"], cicek: ["#ffb7cf", "#ffd1e0", "#ff9cbf"], yaprak: ["#f29b38", "#d9692b", "#f2c14e"], isik: ["#fff3a1", "#ffe066", "#fffbd6"] }[tur] || ["#fff", "#fff", "#fff"];
    function kare(ts) {
      if (!calis) return;
      if (!c.isConnected || azHareket()) { calis = false; c.remove(); return; }
      const dt = son ? Math.min(.05, (ts - son) / 1000) : 0; son = ts;
      const cw = c.clientWidth, ch = c.clientHeight, d = dpr();
      if (cw !== w || ch !== hh) { w = cw; hh = ch; c.width = Math.round(w * d); c.height = Math.round(hh * d); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, hh);
      l.forEach((p, i) => {
        p.y += p.v * dt * (tur === "isik" ? -.5 : 1); p.a += dt * (tur === "yaprak" ? 2 : 1.2); p.x += Math.sin(p.a) * dt * .03 + p.d * dt * .01;
        if (p.y > 1.05 || p.y < -0.08) l[i] = Object.assign(yeni(false), tur === "isik" ? { y: 1.02 } : {});
        const px = p.x * w, py = p.y * hh;
        x.fillStyle = tur === "kar" && !koyu() ? "rgba(140,175,215,.75)" : RENK[p.renk];
        x.globalAlpha = tur === "isik" ? .45 + .45 * Math.sin(p.a * 2) : .85;
        if (tur === "yaprak" || tur === "cicek") { x.save(); x.translate(px, py); x.rotate(p.a); x.beginPath(); x.ellipse(0, 0, p.r * 1.8, p.r, 0, 0, 7); x.fill(); x.restore(); }
        else { x.beginPath(); x.arc(px, py, p.r, 0, 7); x.fill(); }
      });
      x.globalAlpha = 1;
      requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
    return { dur() { calis = false; c.remove(); } };
  }
  function konfeti(kap) {
    if (!DOM || azHareket() || typeof requestAnimationFrame !== "function") return;
    const c = h("canvas", { class: "ck-konfeti", "aria-hidden": "true" });
    kap.appendChild(c);
    const x = c.getContext("2d");
    if (!x) return;
    const renkler = [renkOku("--ckx-vurgu", "#ff8a3d"), renkOku("--ckx-yildiz", "#ffc83d"), renkOku("--ckx-iyi", "#3cb371"), renkOku("--ckx-vurgu2", "#7c5cff"), "#ff7aa8"];
    const l = Array.from({ length: 90 }, () => ({ x: .5 + (Math.random() - .5) * .3, y: .35, vx: (Math.random() - .5) * .9, vy: -.4 - Math.random() * .7, a: Math.random() * 6, va: (Math.random() - .5) * 12, r: Math.floor(Math.random() * 5), s: 4 + Math.random() * 5 }));
    let bas = 0, son = 0;
    function kare(ts) {
      if (!c.isConnected) return;
      if (!bas) bas = ts;
      const dt = son ? Math.min(.05, (ts - son) / 1000) : 0; son = ts;
      const w = c.clientWidth, hh = c.clientHeight, d = dpr();
      if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(hh * d); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, hh);
      const kalan = 1 - (ts - bas) / 2600;
      l.forEach(p => {
        p.vy += .9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        x.save(); x.globalAlpha = Math.max(0, Math.min(1, kalan * 1.5)); x.translate(p.x * w, p.y * hh); x.rotate(p.a); x.fillStyle = renkler[p.r];
        if (p.r % 2) x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { x.beginPath(); x.arc(0, 0, p.s / 3, 0, 7); x.fill(); }
        x.restore();
      });
      if (kalan > 0) requestAnimationFrame(kare); else c.remove();
    }
    requestAnimationFrame(kare);
  }

  // ---------------------------------------------------------------- ses (oyun sesCal verirse o kullanılır)
  let actx = null;
  const NOTALAR = { dokun: [[740, .05, 0, .04]], tik: [[988, .04, 0, .025]], ac: [[660, .09, 0, .05], [880, .12, .07, .045]],
    kazan: [[523, .14, 0, .05], [659, .14, .1, .05], [784, .16, .2, .05], [1047, .3, .3, .045]], hata: [[247, .14, 0, .04], [208, .18, .1, .035]],
    sandik: [[392, .1, 0, .05], [494, .1, .08, .05], [587, .1, .16, .05], [784, .25, .26, .05]] };
  function sesCal(tur) {
    if (!sesAcik()) return;
    if (S && typeof S.sesCal === "function") { try { S.sesCal(tur); } catch (e) {} return; }
    try {
      if (!actx) {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // kullanıcı dokunmadan ses başlatılamaz
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = new AC();
      }
      if (actx.state === "suspended") actx.resume();
      const t0 = actx.currentTime;
      (NOTALAR[tur] || NOTALAR.tik).forEach(([f, sure, gec, hacim]) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = t0 + gec;
        o.type = "sine"; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hacim, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + sure + .05);
      });
    } catch (e) {}
  }

  // ---------------------------------------------------------------- giriş düğmeleri (yeni-öğe noktası)
  const dugmeler = new Set();
  function ekranAdi(e) { return { gunluk: m("gunun"), harita: m("harita"), merkez: m("harita"), sandik: m("sandik"), album: m("album"), rozetler: m("rozetler"), susler: m("susler"), bilgi: m("bilgiKosesi"), ogretmen: m("ogretmen"), ayarlar: m("ayarlar") }[e] || e; }
  function yeniSayisi(ekran) {
    if (!V || !S) return 0;
    const sandik = () => sandikDurumu().acilmamis.length;
    switch (ekran) {
      case "harita": case "sandik": return sandik();
      case "album": return V.yeni.oge.length;
      case "rozetler": return V.yeni.rozet.length;
      case "gunluk": return V.gunluk[bugun()] ? 0 : 1;
      case "merkez": return sandik() + V.yeni.oge.length + V.yeni.rozet.length;
      default: return 0;
    }
  }
  function noktaYaz(n, el, sayili) { if (!n) { el.hidden = true; el.textContent = ""; return; } el.hidden = false; el.textContent = sayili && n > 1 ? (n > 9 ? "9+" : String(n)) : ""; }
  function dugme(ekran, sec) {
    sec = sec || {};
    const ad = ekranAdi(ekran);
    const b = h("button", { class: "ck-giris-dugme" + (sec.etiket ? " ck-etiketli" : "") + (sec.sinif ? " " + sec.sinif : ""), type: "button", "aria-label": ad, title: ad },
      h("span", { class: "ck-giris-simge", "aria-hidden": "true" }, sec.simge || EKRAN_SIMGE[ekran] || "✨"), sec.etiket ? h("span", { class: "ck-giris-ad" }, ad) : null, h("span", { class: "ck-nokta", hidden: true }));
    b.addEventListener("click", e => { e.stopPropagation(); sesCal("dokun"); ac(ekran); });
    b._ck = { ekran, etiket: !!sec.etiket };
    dugmeler.add(b);
    noktaYaz(yeniSayisi(ekran), b.querySelector(".ck-nokta"), ekran !== "gunluk");
    return b;
  }
  function noktaGuncelleSekme() {
    if (!sayfa || !sayfa.sekmeEl) return;
    sayfa.sekmeEl.querySelectorAll('[role="tab"]').forEach(b => noktaYaz(b.dataset.sekme === sayfa.sekme ? 0 : yeniSayisi(b.dataset.sekme), b.querySelector(".ck-nokta"), true));
  }
  function dugmeleriGuncelle() {
    if (!DOM) return;
    dugmeler.forEach(b => {
      if (!b.isConnected && !document.body.contains(b)) { if (b._ckKopuk > 3) dugmeler.delete(b); b._ckKopuk = (b._ckKopuk || 0) + 1; return; }
      b._ckKopuk = 0;
      const ad = ekranAdi(b._ck.ekran);
      b.setAttribute("aria-label", ad); b.title = ad;
      const e = b.querySelector(".ck-giris-ad"); if (e) e.textContent = ad;
      noktaYaz(yeniSayisi(b._ck.ekran), b.querySelector(".ck-nokta"), b._ck.ekran !== "gunluk");
    });
    noktaGuncelleSekme();
  }
  function dilDegisti() {
    dugmeleriGuncelle(); if (DOM && S && anaDugme) anaSayfaDugmesi();
    if (kok) kokHazirla();
    if (sayfa) {
      const o = sayfa.o;
      if (o.sekmeler) { o.sekmeler = sekmeListesi(); o.sekmeler.forEach(s => { const b = sayfa.sekmeEl && sayfa.sekmeEl.querySelector('[data-sekme="' + s.id + '"] .ck-sekme-ad'); if (b) b.textContent = s.ad; }); if (sayfa.sekmeEl) sayfa.sekmeEl.setAttribute("aria-label", m("harita")); }
      else if (o.baslikAnahtar) { o.baslik = m(o.baslikAnahtar); sayfa.baslik.textContent = o.baslik; }
      sayfa.k.el.querySelector(".ck-kapat").setAttribute("aria-label", m("kapat"));
      sekmeCiz(true);
    }
  }

  // ---------------------------------------------------------------- ekran açma
  function ac(ekran, sec) {
    if (!V || !DOM || !document.body) return false;
    sec = sec || {};
    const tek = (id, anahtar, ciz) => sayfaAc({ id, baslik: m(anahtar), baslikAnahtar: anahtar, simge: EKRAN_SIMGE[id], ciz, sec });
    switch (ekran) {
      case "gunluk": tek("gunluk", "gunun", gunlukCiz); return true;
      case "ayarlar": tek("ayarlar", "ayarlar", ayarlarCiz); return true;
      case "ogretmen": ogretmenAcik = false; tek("ogretmen", "ogretmen", ogretmenCiz); sayfa.k.kapaninca = () => { ogretmenAcik = false; sayfa = null; }; return true;
      case "sandik": if (sandikDurumu().acilmamis.length) return sandikPenceresi(sec.i); return ac("harita");
      case "kart": return kartGoster(sec.id);
      case "mola": molaGoster(); return true;
      case "merkez": case "harita": case "album": case "rozetler": case "susler": case "bilgi": {
        const l = sekmeListesi();
        if (!l.length) return false;
        const aktif = l.some(s => s.id === ekran) ? ekran : l[0].id;
        sayfaAc({ id: "merkez", baslik: m("harita"), simge: EKRAN_SIMGE.harita, sekmeler: l, aktif, sec });
        return true;
      }
      default: return false;
    }
  }
  function kapat() { while (katmanlar.length) katmanKapat(katmanlar[katmanlar.length - 1], true); }

  // ---------------------------------------------------------------- kurulum
  // Ana sayfaya (site kökü) dönüş düğmesi: her oyunda köşede sabit durur; kayıtlar localStorage'ta olduğu için çıkmak ilerlemeyi bozmaz
  const ANA_AD = { tr: "Ana sayfa", en: "Home", de: "Startseite", fr: "Accueil", es: "Inicio", it: "Home", pt: "Início", nl: "Startpagina", pl: "Strona główna", ru: "Главная", ar: "الرئيسية", hi: "होम", id: "Beranda", ja: "ホーム", ko: "홈", zh: "首页" };
  let anaDugme = null;
  function anaSayfaDugmesi() {
    if (S.anaSayfa === false || typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return;
    const ad = () => ANA_AD[dilKodu()] || ANA_AD.en;
    if (!anaDugme || !anaDugme.isConnected) {
      anaDugme = h("a", { class: "ck-ana", href: "/" }, h("span", { "aria-hidden": "true" }, "🏠"));
      document.body.appendChild(anaDugme);
    }
    anaDugme.dataset.oyun = S.oyun; anaDugme.setAttribute("aria-label", ad()); anaDugme.title = ad();
  }
  function kur(s) {
    s = nesneMi(s) ? s : {};
    const oyun = String(s.oyun || "oyun").toLowerCase().replace(/[^a-z0-9-]/g, "") || "oyun";
    S = Object.assign({}, s, { oyun });
    saat = typeof s.tarih === "function" ? () => { let d = null; try { d = s.tarih(); } catch (e) {} return d instanceof Date && !isNaN(d) ? d : new Date(); } : () => new Date();
    depo = null;
    if (s.depo && typeof s.depo.getItem === "function") depo = s.depo;
    else { try { depo = typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { depo = null; } }
    let anahtar = oyun + "-cekim-v1";
    if (typeof s.anahtar === "string" && /cekim/.test(s.anahtar)) anahtar = s.anahtar;
    if (KORUNAN.includes(anahtar) || anahtar === s.anaKayit) throw new Error("Cekicilik: ana kayıt anahtarına yazılamaz");
    ANAHTAR = anahtar;
    yukle();
    tanimlariHazirla();
    if (DOM) {
      ayarlariUygula(); mevsimUygula();
      if (s.zamanlayici !== false) zamanlayiciBaslat();
      if (s.baglanti !== false) setTimeout(baglantiIsle, 0);
      anaSayfaDugmesi();
    }
    return api;
  }

  const api = {
    SURUM, BOLGE_BOY, MOLA_SECENEK,
    kur, olay, yenile, ac, kapat, dugme, dilDegisti, bildir, kutla, bekle: beklet,
    metin: m, oyunMetni: om, anahtar: () => ANAHTAR,
    durum: () => (V ? JSON.parse(JSON.stringify(V)) : null),
    ilerleme: ilerlemeAl,
    // günlük
    bugun, gunlukBilgi, seri: seriBilgi, gunlukSonuc: k => (V && V.gunluk[gecerliAnahtar(k) ? k : bugun()] ? Object.assign({}, V.gunluk[gecerliAnahtar(k) ? k : bugun()]) : null),
    paylas, paylasimMetni, gunlukPaylas, bolumPaylas,
    // bağlantı
    baglanti: () => baglantiAyristir(typeof location !== "undefined" ? location.search : "", bugun()), baglantiUret,
    // harita / sandık / albüm / rozet / süs
    bolgeNo, bolgeBilgi: i => bolgeBilgi(i), bolgeSayisi: () => bolgeSayisi(),
    sandik: () => sandikDurumu(), sandikAc, sandikPenceresi,
    album: () => ({ sahip: albumSahip(), toplam: albumToplam(), setler: SETLER.map(s => ({ id: s.id, sahip: s.ogeler.filter(o => sahipMi(s.id, o.id)).map(o => o.id), toplam: s.ogeler.length, tamam: V.setOdul.includes(s.id) })) }),
    albumVer: id => { const k = V ? albumVer(id) : []; if (k.length) { kaydet(); dugmeleriGuncelle(); if (S.otomatikBildir !== false) bildirimleriGoster(k); } return k; },
    rozetler: () => { const d = rozetDurumu(); return ROZETLER.map(r => ({ id: r.id, simge: r.simge, metin: rozetMetni(r), kazanildi: V.rozet[r.id] || null, ilerleme: rozetIlerleme(r, d) })); },
    harcanabilir, susAc, susTak, susCikar, susTakili, susTakililar,
    // ayar / mevsim / süre / beceri / kart / maskot
    ayar, ayarla, azHareket, mevsim: d => mevsim(d || saat()), parcacik,
    sure: () => (V ? sureBilgi() : null), beceriler: () => BECERILER.map(b => ({ id: b.id, ad: beceriAdi(b), simge: beceriSimge(b), puan: V ? V.beceri[b.id] || 0 : 0 })),
    kartGoster, maskot: (boy, ifade) => maskotTuval(tam(boy, 24, 512, 96), ifade), maskotIfade,
    sesCal, yeniSayisi,
    // saf işlevler (test ve oyun kullanımı)
    saf: { tarihAnahtar, anahtarCoz, gunFarki, gunEkle, haftaGunu, haftaBasi, tohum, rastgele, tabanZ, gunlukBilgi: gunlukBilgiSaf, seriHesapla, enUzunSeri,
      sandikEsik, sandikSayisi, mevsim, baglantiAyristir, kapiSorusu, kapiDenetle, rakamlariCevir, temizle, bosVeri, sureMetni },
    bellekDepo,
    _test: { sureEkle, saatAyarla: f => { saat = () => { const d = f(); return d instanceof Date && !isNaN(d) ? d : new Date(); }; }, oturum: () => oturum, katmanSayisi: () => katmanlar.length, ogretmenAc: () => { ogretmenAcik = true; if (sayfa) sekmeCiz(); },
      kuyrukTemizle: () => { pencereKuyruk.length = 0; toastKuyruk.length = 0; toastNesil++; toastAktif = false; if (toastKap) toastKap.textContent = ""; }, metinler: () => METIN },
    diller: () => Object.keys(METIN),
  };
  // ================================================================ METİNLER (16 dil; eksik dil → en)
  const METIN = {
    tr: {
      gunun: "Günün bulmacası", seri: "Seri", enUzun: "En uzun: {n}", paylas: "Paylaş", kopyalandi: "Kopyalandı", paylasilamadi: "Paylaşılamadı", oyna: "Oyna",
      cozuldu: "Bugünün bulmacası çözüldü!", cozulduKisa: "Çözüldü", cozulmedi: "Çözülmedi", yarin: "Yarın yeni bulmaca var", gecmisGun: "Önceki günün bulmacası",
      kolay: "Kolay", orta: "Orta", zor: "Zor", cokZor: "Çok zor", zorluk: "Zorluk",
      harita: "Harita", bolge: "Bölge {n}", bolum: "Bölüm {n}", buradasin: "Buradasın", kilitli: "Kilitli", bolgeTamam: "Bölge tamamlandı!",
      sandik: "Sandık", sandikHazir: "Sandık hazır!", sandikAc: "Sandığı aç", sandikAcildi: "Sandık açıldı!", sonrakiSandik: "Sonraki sandığa {n} ⭐",
      album: "Albüm", yeniParca: "Albüme yeni parça!", setTamam: "Set tamamlandı!", gizliParca: "Gizli parça", odul: "Ödül",
      rozetler: "Rozetler", yeniRozet: "Yeni rozet!", susler: "Süsler", yildizlarin: "Yıldızların", tak: "Tak", cikar: "Çıkar", takili: "Takılı", acSor: "Açılsın mı?", eksikYildiz: "{n} ⭐ daha topla",
      bilgiKosesi: "Bilgi köşesi", hayatta: "Hayatta nerede?", miniSoru: "Mini soru", dogru: "Doğru! Harikasın!", yanlis: "Olmadı, bir daha dene!", kesfet: "Oynadıkça açılır", kartSayi: "{a}/{b} kart",
      ogretmen: "Öğretmen ekranı", kapiMetin: "Bu ekran öğretmenler ve aileler için.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Cevap", ac: "Aç", kapiYanlis: "Olmadı. İşte yeni bir soru.",
      ilerleme: "İlerleme", bitenBolum: "Biten bölüm", yildiz: "Yıldız", ipucu: "İpucu", ipucusuz: "İpucusuz", sure: "Süre", hamle: "Hamle",
      oynamaSuresi: "Oynama süresi", bugun: "Bugün", buHafta: "Bu hafta", dk: "{n} dk", beceriler: "Beceriler",
      mantik: "Mantık", planlama: "Planlama", uzamsal: "Uzamsal düşünme", oruntu: "Örüntü", sabir: "Sabır",
      ayarlar: "Ayarlar", buyukYazi: "Büyük yazı", yuksekKarsitlik: "Yüksek karşıtlık", renkKoru: "Renk körü dostu", azHareket: "Azaltılmış hareket", ses: "Ses",
      mola: "Mola hatırlatıcısı", kapali: "Kapalı", molaBaslik: "Mola zamanı!", molaMetin: "Biraz kalk, gözlerini dinlendir, su iç. Sonra devam ederiz.",
      tamam: "Tamam", harika: "Harika!", kapat: "Kapat", arkadasMetin: "{oyun} · Bölüm {n}. Bu bölümü sen de dener misin?", arkadasaGonder: "Arkadaşına gönder",
      seriDevam: "{n} günlük seri!", yeni: "Yeni", yok: "Henüz yok",
      rBolum: "{n} bölüm bitir", rBolum1: "İlk bölümünü bitir", rIpucusuz: "İpucusuz {n} bölüm", rUcYildiz: "{n} kez 3 yıldız", rGunluk: "{n} günün bulmacası çöz", rGunluk1: "İlk günün bulmacasını çöz",
      rSeri: "{n} günlük seri", rSandik: "{n} sandık aç", rSandik1: "İlk sandığını aç", rSet: "{n} albüm seti tamamla", rSet1: "İlk albüm setini tamamla",
      rKart: "{n} bilgi kartı oku", rKart1: "İlk bilgi kartını oku", rMisafir: "{n} arkadaş bölümü oyna", rMisafir1: "Bir arkadaşının bölümünü oyna", rBolge: "{n} bölge bitir", rBolge1: "İlk bölgeni bitir", rYildiz: "{n} yıldız topla",
    },
    en: {
      gunun: "Daily puzzle", seri: "Streak", enUzun: "Best: {n}", paylas: "Share", kopyalandi: "Copied", paylasilamadi: "Couldn't share", oyna: "Play",
      cozuldu: "Today's puzzle is solved!", cozulduKisa: "Solved", cozulmedi: "Not solved", yarin: "A new puzzle comes tomorrow", gecmisGun: "A puzzle from an earlier day",
      kolay: "Easy", orta: "Medium", zor: "Hard", cokZor: "Very hard", zorluk: "Difficulty",
      harita: "Map", bolge: "Area {n}", bolum: "Level {n}", buradasin: "You are here", kilitli: "Locked", bolgeTamam: "Area complete!",
      sandik: "Chest", sandikHazir: "A chest is ready!", sandikAc: "Open chest", sandikAcildi: "Chest opened!", sonrakiSandik: "{n} ⭐ to the next chest",
      album: "Album", yeniParca: "New album piece!", setTamam: "Set complete!", gizliParca: "Hidden piece", odul: "Reward",
      rozetler: "Badges", yeniRozet: "New badge!", susler: "Decorations", yildizlarin: "Your stars", tak: "Wear", cikar: "Take off", takili: "Wearing", acSor: "Unlock?", eksikYildiz: "Collect {n} more ⭐",
      bilgiKosesi: "Fact corner", hayatta: "Where in real life?", miniSoru: "Mini quiz", dogru: "Correct! Great job!", yanlis: "Not quite, try again!", kesfet: "Unlocks as you play", kartSayi: "{a}/{b} cards",
      ogretmen: "Teacher screen", kapiMetin: "This screen is for teachers and families.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Answer", ac: "Open", kapiYanlis: "Not right. Here is a new question.",
      ilerleme: "Progress", bitenBolum: "Levels finished", yildiz: "Stars", ipucu: "Hints", ipucusuz: "No hints", sure: "Time", hamle: "Moves",
      oynamaSuresi: "Play time", bugun: "Today", buHafta: "This week", dk: "{n} min", beceriler: "Skills",
      mantik: "Logic", planlama: "Planning", uzamsal: "Spatial thinking", oruntu: "Patterns", sabir: "Patience",
      ayarlar: "Settings", buyukYazi: "Large text", yuksekKarsitlik: "High contrast", renkKoru: "Color-blind friendly", azHareket: "Reduce motion", ses: "Sound",
      mola: "Break reminder", kapali: "Off", molaBaslik: "Break time!", molaMetin: "Stand up, rest your eyes and drink some water. Then we'll carry on.",
      tamam: "OK", harika: "Great!", kapat: "Close", arkadasMetin: "{oyun} · Level {n}. Can you beat this level too?", arkadasaGonder: "Send to a friend",
      seriDevam: "{n}-day streak!", yeni: "New", yok: "None yet",
      rBolum: "Finish {n} levels", rBolum1: "Finish your first level", rIpucusuz: "{n} levels with no hints", rUcYildiz: "3 stars {n} times", rGunluk: "Solve {n} daily puzzles", rGunluk1: "Solve your first daily puzzle",
      rSeri: "{n}-day streak", rSandik: "Open {n} chests", rSandik1: "Open your first chest", rSet: "Complete {n} album sets", rSet1: "Complete your first album set",
      rKart: "Read {n} fact cards", rKart1: "Read your first fact card", rMisafir: "Play {n} friends' levels", rMisafir1: "Play a friend's level", rBolge: "Finish {n} areas", rBolge1: "Finish your first area", rYildiz: "Collect {n} stars",
    },
    de: {
      gunun: "Rätsel des Tages", seri: "Serie", enUzun: "Rekord: {n}", paylas: "Teilen", kopyalandi: "Kopiert", paylasilamadi: "Teilen hat nicht geklappt", oyna: "Spielen",
      cozuldu: "Das heutige Rätsel ist gelöst!", cozulduKisa: "Gelöst", cozulmedi: "Nicht gelöst", yarin: "Morgen gibt es ein neues Rätsel", gecmisGun: "Rätsel von einem früheren Tag",
      kolay: "Leicht", orta: "Mittel", zor: "Schwer", cokZor: "Sehr schwer", zorluk: "Schwierigkeit",
      harita: "Karte", bolge: "Gebiet {n}", bolum: "Level {n}", buradasin: "Du bist hier", kilitli: "Gesperrt", bolgeTamam: "Gebiet geschafft!",
      sandik: "Schatztruhe", sandikHazir: "Eine Truhe ist bereit!", sandikAc: "Truhe öffnen", sandikAcildi: "Truhe geöffnet!", sonrakiSandik: "Noch {n} ⭐ bis zur nächsten Truhe",
      album: "Album", yeniParca: "Neues Album­teil!", setTamam: "Set komplett!", gizliParca: "Verstecktes Teil", odul: "Belohnung",
      rozetler: "Abzei­chen",yeniRozet: "Neues Abzeichen!", susler: "Schmuck", yildizlarin: "Deine Sterne", tak: "Anlegen", cikar: "Ablegen", takili: "Angelegt", acSor: "Freischalten?", eksikYildiz: "Sammle noch {n} ⭐",
      bilgiKosesi: "Wissens­ecke", hayatta: "Wo im echten Leben?", miniSoru: "Mini-Quiz", dogru: "Richtig! Super gemacht!", yanlis: "Fast! Versuch es noch einmal!", kesfet: "Wird beim Spielen frei", kartSayi: "{a}/{b} Karten",
      ogretmen: "Lehrer­bereich", kapiMetin: "Dieser Bereich ist für Lehrkräfte und Familien.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Antwort", ac: "Öffnen", kapiYanlis: "Leider falsch. Hier ist eine neue Frage.",
      ilerleme: "Fortschritt", bitenBolum: "Geschaffte Level", yildiz: "Sterne", ipucu: "Tipps", ipucusuz: "Ohne Tipps", sure: "Zeit", hamle: "Züge",
      oynamaSuresi: "Spielzeit", bugun: "Heute", buHafta: "Diese Woche", dk: "{n} Min.", beceriler: "Fähigkeiten",
      mantik: "Logik", planlama: "Planen", uzamsal: "Räumliches Denken", oruntu: "Muster", sabir: "Geduld",
      ayarlar: "Einstellungen", buyukYazi: "Große Schrift", yuksekKarsitlik: "Hoher Kontrast", renkKoru: "Farbenblind-freundlich", azHareket: "Weniger Bewegung", ses: "Ton",
      mola: "Pausen-Erinnerung", kapali: "Aus", molaBaslik: "Zeit für eine Pause!", molaMetin: "Steh kurz auf, ruh deine Augen aus und trink etwas Wasser. Dann geht es weiter.",
      tamam: "OK", harika: "Super!", kapat: "Schließen", arkadasMetin: "{oyun} · Level {n}. Schaffst du dieses Level auch?", arkadasaGonder: "An Freunde senden",
      seriDevam: "{n} Tage in Folge!", yeni: "Neu", yok: "Noch keine",
      rBolum: "Schaffe {n} Level", rBolum1: "Schaffe dein erstes Level", rIpucusuz: "{n} Level ohne Tipps", rUcYildiz: "{n}-mal 3 Sterne", rGunluk: "Löse {n} Tagesrätsel", rGunluk1: "Löse dein erstes Tagesrätsel",
      rSeri: "{n} Tage in Folge", rSandik: "Öffne {n} Truhen", rSandik1: "Öffne deine erste Truhe", rSet: "Fülle {n} Album-Sets", rSet1: "Fülle dein erstes Album-Set",
      rKart: "Lies {n} Wissens­karten", rKart1: "Lies deine erste Wissens­karte", rMisafir: "Spiele {n} Level von Freunden", rMisafir1: "Spiele ein Level von Freunden", rBolge: "Schaffe {n} Gebiete", rBolge1: "Schaffe dein erstes Gebiet", rYildiz: "Sammle {n} Sterne",
    },
    fr: {
      gunun: "Énigme du jour", seri: "Série", enUzun: "Record : {n}", paylas: "Partager", kopyalandi: "Copié", paylasilamadi: "Partage impossible", oyna: "Jouer",
      cozuldu: "L'énigme du jour est résolue !", cozulduKisa: "Résolue", cozulmedi: "Pas résolue", yarin: "Nouvelle énigme demain", gecmisGun: "Énigme d'un jour précédent",
      kolay: "Facile", orta: "Moyen", zor: "Difficile", cokZor: "Très difficile", zorluk: "Difficulté",
      harita: "Carte", bolge: "Zone {n}", bolum: "Niveau {n}", buradasin: "Tu es ici", kilitli: "Verrouillé", bolgeTamam: "Zone terminée !",
      sandik: "Coffre", sandikHazir: "Un coffre est prêt !", sandikAc: "Ouvrir le coffre", sandikAcildi: "Coffre ouvert !", sonrakiSandik: "Encore {n} ⭐ pour le prochain coffre",
      album: "Album", yeniParca: "Nouvelle pièce d'album !", setTamam: "Collection complète !", gizliParca: "Pièce cachée", odul: "Récompense",
      rozetler: "Badges", yeniRozet: "Nouveau badge !", susler: "Décorations", yildizlarin: "Tes étoiles", tak: "Mettre", cikar: "Enlever", takili: "Porté", acSor: "Débloquer ?", eksikYildiz: "Encore {n} ⭐ à gagner",
      bilgiKosesi: "Coin du savoir", hayatta: "Où dans la vraie vie ?", miniSoru: "Mini quiz", dogru: "Bravo, c'est juste !", yanlis: "Presque ! Essaie encore !", kesfet: "Se débloque en jouant", kartSayi: "{a}/{b} cartes",
      ogretmen: "Espace enseignant", kapiMetin: "Cet espace est pour les enseignants et les familles.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Réponse", ac: "Ouvrir", kapiYanlis: "Ce n'est pas ça. Voici une nouvelle question.",
      ilerleme: "Progression", bitenBolum: "Niveaux terminés", yildiz: "Étoiles", ipucu: "Indices", ipucusuz: "Sans indice", sure: "Temps", hamle: "Coups",
      oynamaSuresi: "Temps de jeu", bugun: "Aujourd'hui", buHafta: "Cette semaine", dk: "{n} min", beceriler: "Compétences",
      mantik: "Logique", planlama: "Planification", uzamsal: "Pensée spatiale", oruntu: "Motifs", sabir: "Patience",
      ayarlar: "Réglages", buyukYazi: "Grand texte", yuksekKarsitlik: "Contraste élevé", renkKoru: "Adapté au daltonisme", azHareket: "Moins d'animations", ses: "Son",
      mola: "Rappel de pause", kapali: "Désactivé", molaBaslik: "C'est l'heure de la pause !", molaMetin: "Lève-toi, repose tes yeux et bois un peu d'eau. Ensuite, on continue.",
      tamam: "OK", harika: "Super !", kapat: "Fermer", arkadasMetin: "{oyun} · Niveau {n}. Tu relèves le défi ?", arkadasaGonder: "Envoyer à un ami",
      seriDevam: "{n} jours d'affilée !", yeni: "Nouveau", yok: "Pas encore",
      rBolum: "Termine {n} niveaux", rBolum1: "Termine ton premier niveau", rIpucusuz: "{n} niveaux sans indice", rUcYildiz: "3 étoiles {n} fois", rGunluk: "Résous {n} énigmes du jour", rGunluk1: "Résous ta première énigme du jour",
      rSeri: "{n} jours d'affilée", rSandik: "Ouvre {n} coffres", rSandik1: "Ouvre ton premier coffre", rSet: "Complète {n} collections", rSet1: "Complète ta première collection",
      rKart: "Lis {n} cartes savoir", rKart1: "Lis ta première carte savoir", rMisafir: "Joue {n} niveaux d'amis", rMisafir1: "Joue le niveau d'un ami", rBolge: "Termine {n} zones", rBolge1: "Termine ta première zone", rYildiz: "Gagne {n} étoiles",
    },
    it: {
      gunun: "Rompicapo del giorno", seri: "Serie", enUzun: "Record: {n}", paylas: "Condividi", kopyalandi: "Copiato", paylasilamadi: "Impossibile condividere", oyna: "Gioca",
      cozuldu: "Il rompicapo di oggi è risolto!", cozulduKisa: "Risolto", cozulmedi: "Non risolto", yarin: "Domani arriva un nuovo rompicapo", gecmisGun: "Rompicapo di un giorno passato",
      kolay: "Facile", orta: "Medio", zor: "Difficile", cokZor: "Molto difficile", zorluk: "Difficoltà",
      harita: "Mappa", bolge: "Zona {n}", bolum: "Livello {n}", buradasin: "Sei qui", kilitli: "Bloccato", bolgeTamam: "Zona completata!",
      sandik: "Forziere", sandikHazir: "Un forziere è pronto!", sandikAc: "Apri il forziere", sandikAcildi: "Forziere aperto!", sonrakiSandik: "Ancora {n} ⭐ per il prossimo forziere",
      album: "Album", yeniParca: "Nuovo pezzo nell'album!", setTamam: "Serie completata!", gizliParca: "Pezzo nascosto", odul: "Premio",
      rozetler: "Medaglie", yeniRozet: "Nuova medaglia!", susler: "Decorazioni", yildizlarin: "Le tue stelle", tak: "Indossa", cikar: "Togli", takili: "Indossato", acSor: "Sbloccare?", eksikYildiz: "Raccogli ancora {n} ⭐",
      bilgiKosesi: "Angolo del sapere", hayatta: "Dove nella vita reale?", miniSoru: "Mini quiz", dogru: "Giusto! Bravissimo!", yanlis: "Quasi! Riprova!", kesfet: "Si sblocca giocando", kartSayi: "{a}/{b} schede",
      ogretmen: "Area insegnanti", kapiMetin: "Quest'area è per insegnanti e famiglie.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Risposta", ac: "Apri", kapiYanlis: "Non è giusto. Ecco una nuova domanda.",
      ilerleme: "Progressi", bitenBolum: "Livelli finiti", yildiz: "Stelle", ipucu: "Aiuti", ipucusuz: "Senza aiuti", sure: "Tempo", hamle: "Mosse",
      oynamaSuresi: "Tempo di gioco", bugun: "Oggi", buHafta: "Questa settimana", dk: "{n} min", beceriler: "Abilità",
      mantik: "Logica", planlama: "Pianificazione", uzamsal: "Pensiero spaziale", oruntu: "Schemi", sabir: "Pazienza",
      ayarlar: "Impostazioni", buyukYazi: "Testo grande", yuksekKarsitlik: "Contrasto elevato", renkKoru: "Adatto ai daltonici", azHareket: "Meno animazioni", ses: "Suono",
      mola: "Promemoria pausa", kapali: "Spento", molaBaslik: "È ora di una pausa!", molaMetin: "Alzati, riposa gli occhi e bevi un po' d'acqua. Poi continuiamo.",
      tamam: "OK", harika: "Fantastico!", kapat: "Chiudi", arkadasMetin: "{oyun} · Livello {n}. Riesci a superarlo anche tu?", arkadasaGonder: "Invia a un amico",
      seriDevam: "{n} giorni di fila!", yeni: "Nuovo", yok: "Ancora nessuna",
      rBolum: "Finisci {n} livelli", rBolum1: "Finisci il primo livello", rIpucusuz: "{n} livelli senza aiuti", rUcYildiz: "3 stelle per {n} volte", rGunluk: "Risolvi {n} rompicapi del giorno", rGunluk1: "Risolvi il primo rompicapo del giorno",
      rSeri: "{n} giorni di fila", rSandik: "Apri {n} forzieri", rSandik1: "Apri il primo forziere", rSet: "Completa {n} serie dell'album", rSet1: "Completa la prima serie dell'album",
      rKart: "Leggi {n} schede", rKart1: "Leggi la prima scheda", rMisafir: "Gioca {n} livelli di amici", rMisafir1: "Gioca il livello di un amico", rBolge: "Finisci {n} zone", rBolge1: "Finisci la prima zona", rYildiz: "Raccogli {n} stelle",
    },
    es: {
      gunun: "Reto del día", seri: "Racha", enUzun: "Récord: {n}", paylas: "Compartir", kopyalandi: "Copiado", paylasilamadi: "No se pudo compartir", oyna: "Jugar",
      cozuldu: "¡Reto de hoy resuelto!", cozulduKisa: "Resuelto", cozulmedi: "Sin resolver", yarin: "Mañana habrá un reto nuevo", gecmisGun: "Reto de un día anterior",
      kolay: "Fácil", orta: "Medio", zor: "Difícil", cokZor: "Muy difícil", zorluk: "Dificultad",
      harita: "Mapa", bolge: "Zona {n}", bolum: "Nivel {n}", buradasin: "Estás aquí", kilitli: "Bloqueado", bolgeTamam: "¡Zona completada!",
      sandik: "Cofre", sandikHazir: "¡Hay un cofre listo!", sandikAc: "Abrir cofre", sandikAcildi: "¡Cofre abierto!", sonrakiSandik: "Faltan {n} ⭐ para el próximo cofre",
      album: "Álbum", yeniParca: "¡Nueva pieza del álbum!", setTamam: "¡Colección completa!", gizliParca: "Pieza oculta", odul: "Premio",
      rozetler: "Insignias", yeniRozet: "¡Nueva insignia!", susler: "Adornos", yildizlarin: "Tus estrellas", tak: "Poner", cikar: "Quitar", takili: "Puesto", acSor: "¿Desbloquear?", eksikYildiz: "Consigue {n} ⭐ más",
      bilgiKosesi: "Rincón del saber", hayatta: "¿Dónde en la vida real?", miniSoru: "Mini prueba", dogru: "¡Correcto! ¡Muy bien!", yanlis: "¡Casi! Inténtalo otra vez", kesfet: "Se desbloquea al jugar", kartSayi: "{a}/{b} tarjetas",
      ogretmen: "Pantalla docente", kapiMetin: "Esta pantalla es para docentes y familias.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Respuesta", ac: "Abrir", kapiYanlis: "No es correcto. Aquí tienes otra pregunta.",
      ilerleme: "Progreso", bitenBolum: "Niveles superados", yildiz: "Estrellas", ipucu: "Pistas", ipucusuz: "Sin pistas", sure: "Tiempo", hamle: "Movimientos",
      oynamaSuresi: "Tiempo de juego", bugun: "Hoy", buHafta: "Esta semana", dk: "{n} min", beceriler: "Habilidades",
      mantik: "Lógica", planlama: "Planificación", uzamsal: "Pensamiento espacial", oruntu: "Patrones", sabir: "Paciencia",
      ayarlar: "Ajustes", buyukYazi: "Texto grande", yuksekKarsitlik: "Alto contraste", renkKoru: "Apto para daltónicos", azHareket: "Menos movimiento", ses: "Sonido",
      mola: "Recordatorio de descanso", kapali: "Apagado", molaBaslik: "¡Hora de descansar!", molaMetin: "Levántate, descansa la vista y bebe un poco de agua. Luego seguimos.",
      tamam: "Vale", harika: "¡Genial!", kapat: "Cerrar", arkadasMetin: "{oyun} · Nivel {n}. ¿Te atreves con este nivel?", arkadasaGonder: "Enviar a un amigo",
      seriDevam: "¡{n} días seguidos!", yeni: "Nuevo", yok: "Todavía ninguna",
      rBolum: "Supera {n} niveles", rBolum1: "Supera tu primer nivel", rIpucusuz: "{n} niveles sin pistas", rUcYildiz: "3 estrellas {n} veces", rGunluk: "Resuelve {n} retos del día", rGunluk1: "Resuelve tu primer reto del día",
      rSeri: "{n} días seguidos", rSandik: "Abre {n} cofres", rSandik1: "Abre tu primer cofre", rSet: "Completa {n} colecciones", rSet1: "Completa tu primera colección",
      rKart: "Lee {n} tarjetas", rKart1: "Lee tu primera tarjeta", rMisafir: "Juega {n} niveles de amigos", rMisafir1: "Juega el nivel de un amigo", rBolge: "Supera {n} zonas", rBolge1: "Supera tu primera zona", rYildiz: "Consigue {n} estrellas",
    },
    pt: {
      gunun: "Desafio do dia", seri: "Sequência", enUzun: "Recorde: {n}", paylas: "Partilhar", kopyalandi: "Copiado", paylasilamadi: "Não foi possível partilhar", oyna: "Jogar",
      cozuldu: "O desafio de hoje está resolvido!", cozulduKisa: "Resolvido", cozulmedi: "Por resolver", yarin: "Amanhã há um desafio novo", gecmisGun: "Desafio de um dia anterior",
      kolay: "Fácil", orta: "Médio", zor: "Difícil", cokZor: "Muito difícil", zorluk: "Dificuldade",
      harita: "Mapa", bolge: "Zona {n}", bolum: "Nível {n}", buradasin: "Estás aqui", kilitli: "Bloqueado", bolgeTamam: "Zona concluída!",
      sandik: "Baú", sandikHazir: "Há um baú pronto!", sandikAc: "Abrir baú", sandikAcildi: "Baú aberto!", sonrakiSandik: "Faltam {n} ⭐ para o próximo baú",
      album: "Álbum", yeniParca: "Nova peça no álbum!", setTamam: "Coleção completa!", gizliParca: "Peça escondida", odul: "Prémio",
      rozetler: "Medalhas", yeniRozet: "Nova medalha!", susler: "Enfeites", yildizlarin: "As tuas estrelas", tak: "Usar", cikar: "Tirar", takili: "Em uso", acSor: "Desbloquear?", eksikYildiz: "Junta mais {n} ⭐",
      bilgiKosesi: "Cantinho do saber", hayatta: "Onde na vida real?", miniSoru: "Mini teste", dogru: "Certo! Muito bem!", yanlis: "Quase! Tenta outra vez!", kesfet: "Desbloqueia-se ao jogar", kartSayi: "{a}/{b} cartões",
      ogretmen: "Ecrã do professor", kapiMetin: "Este ecrã é para professores e famílias.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Resposta", ac: "Abrir", kapiYanlis: "Não está certo. Aqui vai uma nova pergunta.",
      ilerleme: "Progresso", bitenBolum: "Níveis concluídos", yildiz: "Estrelas", ipucu: "Dicas", ipucusuz: "Sem dicas", sure: "Tempo", hamle: "Jogadas",
      oynamaSuresi: "Tempo de jogo", bugun: "Hoje", buHafta: "Esta semana", dk: "{n} min", beceriler: "Competências",
      mantik: "Lógica", planlama: "Planeamento", uzamsal: "Pensamento espacial", oruntu: "Padrões", sabir: "Paciência",
      ayarlar: "Definições", buyukYazi: "Texto grande", yuksekKarsitlik: "Alto contraste", renkKoru: "Adequado a daltónicos", azHareket: "Menos movimento", ses: "Som",
      mola: "Lembrete de pausa", kapali: "Desligado", molaBaslik: "Hora da pausa!", molaMetin: "Levanta-te, descansa os olhos e bebe um pouco de água. Depois continuamos.",
      tamam: "OK", harika: "Fantástico!", kapat: "Fechar", arkadasMetin: "{oyun} · Nível {n}. Também consegues passar este nível?", arkadasaGonder: "Enviar a um amigo",
      seriDevam: "{n} dias seguidos!", yeni: "Novo", yok: "Ainda nenhuma",
      rBolum: "Conclui {n} níveis", rBolum1: "Conclui o primeiro nível", rIpucusuz: "{n} níveis sem dicas", rUcYildiz: "3 estrelas {n} vezes", rGunluk: "Resolve {n} desafios do dia", rGunluk1: "Resolve o primeiro desafio do dia",
      rSeri: "{n} dias seguidos", rSandik: "Abre {n} baús", rSandik1: "Abre o primeiro baú", rSet: "Completa {n} coleções", rSet1: "Completa a primeira coleção",
      rKart: "Lê {n} cartões", rKart1: "Lê o primeiro cartão", rMisafir: "Joga {n} níveis de amigos", rMisafir1: "Joga o nível de um amigo", rBolge: "Conclui {n} zonas", rBolge1: "Conclui a primeira zona", rYildiz: "Junta {n} estrelas",
    },
    nl: {
      gunun: "Puzzel van de dag", seri: "Reeks", enUzun: "Record: {n}", paylas: "Delen", kopyalandi: "Gekopieerd", paylasilamadi: "Delen lukt niet", oyna: "Spelen",
      cozuldu: "De puzzel van vandaag is opgelost!", cozulduKisa: "Opgelost", cozulmedi: "Niet opgelost", yarin: "Morgen is er een nieuwe puzzel", gecmisGun: "Puzzel van een eerdere dag",
      kolay: "Makkelijk", orta: "Gemiddeld", zor: "Moeilijk", cokZor: "Heel moeilijk", zorluk: "Moeilijkheid",
      harita: "Kaart", bolge: "Gebied {n}", bolum: "Level {n}", buradasin: "Je bent hier", kilitli: "Op slot", bolgeTamam: "Gebied klaar!",
      sandik: "Schatkist", sandikHazir: "Er staat een kist klaar!", sandikAc: "Kist openen", sandikAcildi: "Kist geopend!", sonrakiSandik: "Nog {n} ⭐ tot de volgende kist",
      album: "Album", yeniParca: "Nieuw albumstukje!", setTamam: "Set compleet!", gizliParca: "Verborgen stukje", odul: "Beloning",
      rozetler: "Badges", yeniRozet: "Nieuwe badge!", susler: "Versiering", yildizlarin: "Jouw sterren", tak: "Aandoen", cikar: "Afdoen", takili: "Aan", acSor: "Vrijspelen?", eksikYildiz: "Verzamel nog {n} ⭐",
      bilgiKosesi: "Weetjes", hayatta: "Waar in het echt?", miniSoru: "Miniquiz", dogru: "Goed zo! Knap gedaan!", yanlis: "Bijna! Probeer het nog eens!", kesfet: "Komt vrij tijdens het spelen", kartSayi: "{a}/{b} kaarten",
      ogretmen: "Leerkracht­scherm", kapiMetin: "Dit scherm is voor leerkrachten en ouders.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Antwoord", ac: "Openen", kapiYanlis: "Dat klopt niet. Hier is een nieuwe vraag.",
      ilerleme: "Voortgang", bitenBolum: "Levels klaar", yildiz: "Sterren", ipucu: "Hints", ipucusuz: "Zonder hints", sure: "Tijd", hamle: "Zetten",
      oynamaSuresi: "Speeltijd", bugun: "Vandaag", buHafta: "Deze week", dk: "{n} min", beceriler: "Vaardigheden",
      mantik: "Logica", planlama: "Plannen", uzamsal: "Ruimtelijk denken", oruntu: "Patronen", sabir: "Geduld",
      ayarlar: "Instellingen", buyukYazi: "Grote letters", yuksekKarsitlik: "Hoog contrast", renkKoru: "Kleurenblind­vriendelijk", azHareket: "Minder beweging", ses: "Geluid",
      mola: "Pauze­herinnering", kapali: "Uit", molaBaslik: "Tijd voor een pauze!", molaMetin: "Sta even op, laat je ogen rusten en drink wat water. Daarna gaan we verder.",
      tamam: "Oké", harika: "Super!", kapat: "Sluiten", arkadasMetin: "{oyun} · Level {n}. Lukt dit level jou ook?", arkadasaGonder: "Naar een vriend sturen",
      seriDevam: "{n} dagen op rij!", yeni: "Nieuw", yok: "Nog geen",
      rBolum: "Haal {n} levels", rBolum1: "Haal je eerste level", rIpucusuz: "{n} levels zonder hints", rUcYildiz: "{n} keer 3 sterren", rGunluk: "Los {n} dagpuzzels op", rGunluk1: "Los je eerste dagpuzzel op",
      rSeri: "{n} dagen op rij", rSandik: "Open {n} kisten", rSandik1: "Open je eerste kist", rSet: "Maak {n} albumsets vol", rSet1: "Maak je eerste albumset vol",
      rKart: "Lees {n} weetjes­kaarten", rKart1: "Lees je eerste weetjes­kaart", rMisafir: "Speel {n} levels van vrienden", rMisafir1: "Speel een level van een vriend", rBolge: "Haal {n} gebieden", rBolge1: "Haal je eerste gebied", rYildiz: "Verzamel {n} sterren",
    },
    pl: {
      gunun: "Zagadka dnia", seri: "Seria", enUzun: "Rekord: {n}", paylas: "Udostępnij", kopyalandi: "Skopiowano", paylasilamadi: "Nie udało się udostępnić", oyna: "Graj",
      cozuldu: "Dzisiejsza zagadka rozwiązana!", cozulduKisa: "Rozwiązana", cozulmedi: "Nierozwiązana", yarin: "Jutro nowa zagadka", gecmisGun: "Zagadka z wcześniejszego dnia",
      kolay: "Łatwa", orta: "Średnia", zor: "Trudna", cokZor: "Bardzo trudna", zorluk: "Trudność",
      harita: "Mapa", bolge: "Kraina {n}", bolum: "Poziom {n}", buradasin: "Jesteś tutaj", kilitli: "Zablokowane", bolgeTamam: "Kraina ukończona!",
      sandik: "Skrzynia", sandikHazir: "Skrzynia czeka!", sandikAc: "Otwórz skrzynię", sandikAcildi: "Skrzynia otwarta!", sonrakiSandik: "Do następnej skrzyni: {n} ⭐",
      album: "Album", yeniParca: "Nowy element albumu!", setTamam: "Zestaw ukończony!", gizliParca: "Ukryty element", odul: "Nagroda",
      rozetler: "Odznaki", yeniRozet: "Nowa odznaka!", susler: "Ozdoby", yildizlarin: "Twoje gwiazdki", tak: "Załóż", cikar: "Zdejmij", takili: "Założone", acSor: "Odblokować?", eksikYildiz: "Brakuje jeszcze: {n} ⭐",
      bilgiKosesi: "Kącik wiedzy", hayatta: "Gdzie w prawdziwym życiu?", miniSoru: "Mini quiz", dogru: "Dobrze! Świetnie!", yanlis: "Prawie! Spróbuj jeszcze raz!", kesfet: "Odblokuje się w trakcie gry", kartSayi: "Karty: {a}/{b}",
      ogretmen: "Ekran nauczyciela", kapiMetin: "Ten ekran jest dla nauczycieli i rodziców.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Odpowiedź", ac: "Otwórz", kapiYanlis: "To nie to. Oto nowe pytanie.",
      ilerleme: "Postępy", bitenBolum: "Ukończone poziomy", yildiz: "Gwiazdki", ipucu: "Podpowiedzi", ipucusuz: "Bez podpowiedzi", sure: "Czas", hamle: "Ruchy",
      oynamaSuresi: "Czas gry", bugun: "Dziś", buHafta: "Ten tydzień", dk: "{n} min", beceriler: "Umiejętności",
      mantik: "Logika", planlama: "Planowanie", uzamsal: "Myślenie przestrzenne", oruntu: "Wzory", sabir: "Cierpliwość",
      ayarlar: "Ustawienia", buyukYazi: "Duży tekst", yuksekKarsitlik: "Wysoki kontrast", renkKoru: "Przyjazne dla daltonistów", azHareket: "Mniej ruchu", ses: "Dźwięk",
      mola: "Przypomnienie o przerwie", kapali: "Wyłączone", molaBaslik: "Czas na przerwę!", molaMetin: "Wstań, daj odpocząć oczom i napij się wody. Potem gramy dalej.",
      tamam: "OK", harika: "Super!", kapat: "Zamknij", arkadasMetin: "{oyun} · Poziom {n}. Dasz radę przejść ten poziom?", arkadasaGonder: "Wyślij znajomemu",
      seriDevam: "Seria dni: {n}!", yeni: "Nowe", yok: "Jeszcze brak",
      rBolum: "Ukończone poziomy: {n}", rBolum1: "Ukończ pierwszy poziom", rIpucusuz: "Poziomy bez podpowiedzi: {n}", rUcYildiz: "3 gwiazdki, razy: {n}", rGunluk: "Zagadki dnia: {n}", rGunluk1: "Rozwiąż pierwszą zagadkę dnia",
      rSeri: "Seria dni: {n}", rSandik: "Otwarte skrzynie: {n}", rSandik1: "Otwórz pierwszą skrzynię", rSet: "Zestawy w albumie: {n}", rSet1: "Ukończ pierwszy zestaw w albumie",
      rKart: "Przeczytane karty: {n}", rKart1: "Przeczytaj pierwszą kartę", rMisafir: "Poziomy znajomych: {n}", rMisafir1: "Zagraj poziom znajomego", rBolge: "Ukończone krainy: {n}", rBolge1: "Ukończ pierwszą krainę", rYildiz: "Zebrane gwiazdki: {n}",
    },
    ru: {
      gunun: "Головоломка дня", seri: "Серия", enUzun: "Рекорд: {n}", paylas: "Поделиться", kopyalandi: "Скопировано", paylasilamadi: "Не удалось поделиться", oyna: "Играть",
      cozuldu: "Головоломка дня решена!", cozulduKisa: "Решено", cozulmedi: "Не решено", yarin: "Завтра будет новая головоломка", gecmisGun: "Головоломка прошлого дня",
      kolay: "Легко", orta: "Средне", zor: "Сложно", cokZor: "Очень сложно", zorluk: "Сложность",
      harita: "Карта", bolge: "Край {n}", bolum: "Уровень {n}", buradasin: "Ты здесь", kilitli: "Закрыто", bolgeTamam: "Край пройден!",
      sandik: "Сундук", sandikHazir: "Сундук готов!", sandikAc: "Открыть сундук", sandikAcildi: "Сундук открыт!", sonrakiSandik: "До следующего сундука: {n} ⭐",
      album: "Альбом", yeniParca: "Новая деталь в альбоме!", setTamam: "Набор собран!", gizliParca: "Скрытая деталь", odul: "Награда",
      rozetler: "Значки", yeniRozet: "Новый значок!", susler: "Украшения", yildizlarin: "Твои звёзды", tak: "Надеть", cikar: "Снять", takili: "Надето", acSor: "Открыть?", eksikYildiz: "Не хватает: {n} ⭐",
      bilgiKosesi: "Уголок знаний", hayatta: "Где это в жизни?", miniSoru: "Мини-вопрос", dogru: "Верно! Молодец!", yanlis: "Почти! Попробуй ещё раз!", kesfet: "Откроется во время игры", kartSayi: "Карточки: {a}/{b}",
      ogretmen: "Экран учителя", kapiMetin: "Этот экран для учителей и родителей.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Ответ", ac: "Открыть", kapiYanlis: "Неверно. Вот новый вопрос.",
      ilerleme: "Прогресс", bitenBolum: "Пройдено уровней", yildiz: "Звёзды", ipucu: "Подсказки", ipucusuz: "Без подсказок", sure: "Время", hamle: "Ходы",
      oynamaSuresi: "Время игры", bugun: "Сегодня", buHafta: "На этой неделе", dk: "{n} мин", beceriler: "Навыки",
      mantik: "Логика", planlama: "Планирование", uzamsal: "Пространственное мышление", oruntu: "Закономерности", sabir: "Терпение",
      ayarlar: "Настройки", buyukYazi: "Крупный текст", yuksekKarsitlik: "Высокий контраст", renkKoru: "Для дальтоников", azHareket: "Меньше движения", ses: "Звук",
      mola: "Напоминание о перерыве", kapali: "Выкл.", molaBaslik: "Пора отдохнуть!", molaMetin: "Встань, дай глазам отдохнуть и выпей воды. Потом продолжим.",
      tamam: "Хорошо", harika: "Отлично!", kapat: "Закрыть", arkadasMetin: "{oyun} · Уровень {n}. Сможешь пройти этот уровень?", arkadasaGonder: "Отправить другу",
      seriDevam: "Дней подряд: {n}!", yeni: "Новое", yok: "Пока нет",
      rBolum: "Пройдено уровней: {n}", rBolum1: "Пройди первый уровень", rIpucusuz: "Уровней без подсказок: {n}", rUcYildiz: "3 звезды, раз: {n}", rGunluk: "Головоломок дня: {n}", rGunluk1: "Реши первую головоломку дня",
      rSeri: "Дней подряд: {n}", rSandik: "Открыто сундуков: {n}", rSandik1: "Открой первый сундук", rSet: "Наборов в альбоме: {n}", rSet1: "Собери первый набор в альбоме",
      rKart: "Прочитано карточек: {n}", rKart1: "Прочитай первую карточку", rMisafir: "Уровней друзей: {n}", rMisafir1: "Сыграй уровень друга", rBolge: "Пройдено краёв: {n}", rBolge1: "Пройди первый край", rYildiz: "Собрано звёзд: {n}",
    },
    zh: {
      gunun: "每日谜题", seri: "连续", enUzun: "最长：{n}", paylas: "分享", kopyalandi: "已复制", paylasilamadi: "无法分享", oyna: "开始",
      cozuldu: "今天的谜题已解开！", cozulduKisa: "已解开", cozulmedi: "未解开", yarin: "明天有新谜题", gecmisGun: "往日谜题",
      kolay: "简单", orta: "中等", zor: "困难", cokZor: "非常难", zorluk: "难度",
      harita: "地图", bolge: "第{n}区", bolum: "第{n}关", buradasin: "你在这里", kilitli: "未解锁", bolgeTamam: "区域完成！",
      sandik: "宝箱", sandikHazir: "宝箱准备好了！", sandikAc: "打开宝箱", sandikAcildi: "宝箱打开了！", sonrakiSandik: "离下一个宝箱还差 {n} ⭐",
      album: "图鉴", yeniParca: "图鉴有新收藏！", setTamam: "套组集齐了！", gizliParca: "隐藏收藏", odul: "奖励",
      rozetler: "徽章", yeniRozet: "新徽章！", susler: "装饰", yildizlarin: "你的星星", tak: "戴上", cikar: "取下", takili: "已戴上", acSor: "解锁吗？", eksikYildiz: "还需要 {n} ⭐",
      bilgiKosesi: "知识角", hayatta: "生活中在哪里？", miniSoru: "小问题", dogru: "答对了！真棒！", yanlis: "差一点，再试一次！", kesfet: "玩着玩着就会解锁", kartSayi: "卡片 {a}/{b}",
      ogretmen: "教师页面", kapiMetin: "此页面供老师和家长使用。", kapiSoru: "{a} × {b} = ?", kapiCevap: "答案", ac: "打开", kapiYanlis: "不对。换一道新题。",
      ilerleme: "进度", bitenBolum: "已完成关卡", yildiz: "星星", ipucu: "提示", ipucusuz: "无提示", sure: "时间", hamle: "步数",
      oynamaSuresi: "游戏时间", bugun: "今天", buHafta: "本周", dk: "{n} 分钟", beceriler: "能力",
      mantik: "逻辑", planlama: "规划", uzamsal: "空间思维", oruntu: "规律", sabir: "耐心",
      ayarlar: "设置", buyukYazi: "大字体", yuksekKarsitlik: "高对比度", renkKoru: "色盲友好", azHareket: "减少动画", ses: "声音",
      mola: "休息提醒", kapali: "关闭", molaBaslik: "休息一下！", molaMetin: "站起来，让眼睛休息一下，喝点水。然后我们继续。",
      tamam: "好的", harika: "太棒了！", kapat: "关闭", arkadasMetin: "{oyun} · 第{n}关。你也能过这一关吗？", arkadasaGonder: "发给朋友",
      seriDevam: "连续 {n} 天！", yeni: "新", yok: "还没有",
      rBolum: "完成 {n} 关", rBolum1: "完成第一关", rIpucusuz: "无提示完成 {n} 关", rUcYildiz: "{n} 次三星", rGunluk: "解开 {n} 个每日谜题", rGunluk1: "解开第一个每日谜题",
      rSeri: "连续 {n} 天", rSandik: "打开 {n} 个宝箱", rSandik1: "打开第一个宝箱", rSet: "集齐 {n} 套图鉴", rSet1: "集齐第一套图鉴",
      rKart: "阅读 {n} 张知识卡", rKart1: "阅读第一张知识卡", rMisafir: "玩 {n} 个朋友的关卡", rMisafir1: "玩一个朋友的关卡", rBolge: "完成 {n} 个区域", rBolge1: "完成第一个区域", rYildiz: "收集 {n} 颗星星",
    },
    ja: {
      gunun: "今日のパズル", seri: "連続", enUzun: "最高：{n}", paylas: "シェア", kopyalandi: "コピーしました", paylasilamadi: "シェアできませんでした", oyna: "あそぶ",
      cozuldu: "今日のパズルをクリア！", cozulduKisa: "クリア", cozulmedi: "未クリア", yarin: "明日は新しいパズル", gecmisGun: "前の日のパズル",
      kolay: "やさしい", orta: "ふつう", zor: "むずかしい", cokZor: "とてもむずかしい", zorluk: "むずかしさ",
      harita: "マップ", bolge: "エリア{n}", bolum: "ステージ{n}", buradasin: "いまここ", kilitli: "ロック中", bolgeTamam: "エリアクリア！",
      sandik: "たからばこ", sandikHazir: "たからばこが開けられるよ！", sandikAc: "たからばこを開ける", sandikAcildi: "たからばこが開いた！", sonrakiSandik: "次のたからばこまで {n} ⭐",
      album: "アルバム", yeniParca: "アルバムに新しいアイテム！", setTamam: "セットコンプリート！", gizliParca: "ひみつのアイテム", odul: "ごほうび",
      rozetler: "バッジ", yeniRozet: "新しいバッジ！", susler: "かざり", yildizlarin: "きみの星", tak: "つける", cikar: "はずす", takili: "つけている", acSor: "開放する？", eksikYildiz: "あと {n} ⭐ 集めよう",
      bilgiKosesi: "ちしき", hayatta: "くらしのどこにある？", miniSoru: "ミニクイズ", dogru: "正解！すごいね！", yanlis: "おしい！もう一回！", kesfet: "あそぶと開放されます", kartSayi: "カード {a}/{b}",
      ogretmen: "先生用画面", kapiMetin: "この画面は先生とおうちの人のためのものです。", kapiSoru: "{a} × {b} = ?", kapiCevap: "答え", ac: "開く", kapiYanlis: "ちがいます。新しい問題です。",
      ilerleme: "進み具合", bitenBolum: "クリアしたステージ", yildiz: "星", ipucu: "ヒント", ipucusuz: "ヒントなし", sure: "時間", hamle: "手数",
      oynamaSuresi: "プレイ時間", bugun: "今日", buHafta: "今週", dk: "{n}分", beceriler: "スキル",
      mantik: "論理", planlama: "計画", uzamsal: "空間認識", oruntu: "パターン", sabir: "ねばり強さ",
      ayarlar: "設定", buyukYazi: "大きな文字", yuksekKarsitlik: "ハイコントラスト", renkKoru: "色覚にやさしい", azHareket: "動きを減らす", ses: "音",
      mola: "休けいのお知らせ", kapali: "オフ", molaBaslik: "休けいの時間！", molaMetin: "立ち上がって、目を休めて、水を飲もう。そのあと続けようね。",
      tamam: "OK", harika: "やったね！", kapat: "閉じる", arkadasMetin: "{oyun}・ステージ{n}。きみもクリアできるかな？", arkadasaGonder: "友だちに送る",
      seriDevam: "{n}日連続！", yeni: "NEW", yok: "まだありません",
      rBolum: "{n}ステージクリア", rBolum1: "はじめてのステージクリア", rIpucusuz: "ヒントなしで{n}ステージ", rUcYildiz: "星3つを{n}回", rGunluk: "今日のパズルを{n}回クリア", rGunluk1: "はじめての今日のパズル",
      rSeri: "{n}日連続", rSandik: "たからばこを{n}個開ける", rSandik1: "はじめてのたからばこ", rSet: "アルバムを{n}セット完成", rSet1: "はじめてのアルバムセット",
      rKart: "ちしきカードを{n}枚読む", rKart1: "はじめてのちしきカード", rMisafir: "友だちのステージを{n}回", rMisafir1: "友だちのステージであそぶ", rBolge: "{n}エリアクリア", rBolge1: "はじめてのエリアクリア", rYildiz: "星を{n}個集める",
    },
    ko: {
      gunun: "오늘의 퍼즐", seri: "연속 기록", enUzun: "최고: {n}", paylas: "공유", kopyalandi: "복사했어요", paylasilamadi: "공유할 수 없어요", oyna: "시작",
      cozuldu: "오늘의 퍼즐을 풀었어요!", cozulduKisa: "풀었음", cozulmedi: "안 풀었음", yarin: "내일 새 퍼즐이 나와요", gecmisGun: "지난날의 퍼즐",
      kolay: "쉬움", orta: "보통", zor: "어려움", cokZor: "아주 어려움", zorluk: "난이도",
      harita: "지도", bolge: "{n}구역", bolum: "{n}단계", buradasin: "현재 위치", kilitli: "잠김", bolgeTamam: "구역 완료!",
      sandik: "보물 상자", sandikHazir: "보물 상자가 준비됐어요!", sandikAc: "상자 열기", sandikAcildi: "상자를 열었어요!", sonrakiSandik: "다음 상자까지 {n} ⭐",
      album: "앨범", yeniParca: "앨범에 새 조각!", setTamam: "세트 완성!", gizliParca: "숨은 조각", odul: "보상",
      rozetler: "배지", yeniRozet: "새 배지!", susler: "꾸미기", yildizlarin: "내 별", tak: "착용", cikar: "벗기", takili: "착용 중", acSor: "열까요?", eksikYildiz: "⭐ {n}개 더 모아요",
      bilgiKosesi: "지식 코너", hayatta: "생활 속 어디에 있을까?", miniSoru: "미니 퀴즈", dogru: "정답! 정말 잘했어요!", yanlis: "아깝다! 다시 해 봐요!", kesfet: "플레이하면 열려요", kartSayi: "카드 {a}/{b}",
      ogretmen: "선생님 화면", kapiMetin: "이 화면은 선생님과 가족을 위한 곳이에요.", kapiSoru: "{a} × {b} = ?", kapiCevap: "답", ac: "열기", kapiYanlis: "틀렸어요. 새 문제예요.",
      ilerleme: "진행 상황", bitenBolum: "끝낸 단계", yildiz: "별", ipucu: "힌트", ipucusuz: "힌트 없이", sure: "시간", hamle: "이동 수",
      oynamaSuresi: "플레이 시간", bugun: "오늘", buHafta: "이번 주", dk: "{n}분", beceriler: "능력",
      mantik: "논리", planlama: "계획", uzamsal: "공간 사고", oruntu: "패턴", sabir: "끈기",
      ayarlar: "설정", buyukYazi: "큰 글씨", yuksekKarsitlik: "고대비", renkKoru: "색각 친화", azHareket: "움직임 줄이기", ses: "소리",
      mola: "휴식 알림", kapali: "끔", molaBaslik: "쉬는 시간!", molaMetin: "일어나서 눈을 쉬게 하고 물을 마셔요. 그다음 계속해요.",
      tamam: "확인", harika: "멋져요!", kapat: "닫기", arkadasMetin: "{oyun} · {n}단계. 너도 이 단계를 깰 수 있을까?", arkadasaGonder: "친구에게 보내기",
      seriDevam: "{n}일 연속!", yeni: "NEW", yok: "아직 없어요",
      rBolum: "{n}단계 끝내기", rBolum1: "첫 단계 끝내기", rIpucusuz: "힌트 없이 {n}단계", rUcYildiz: "별 3개 {n}번", rGunluk: "오늘의 퍼즐 {n}개 풀기", rGunluk1: "첫 오늘의 퍼즐 풀기",
      rSeri: "{n}일 연속", rSandik: "상자 {n}개 열기", rSandik1: "첫 상자 열기", rSet: "앨범 세트 {n}개 완성", rSet1: "첫 앨범 세트 완성",
      rKart: "지식 카드 {n}장 읽기", rKart1: "첫 지식 카드 읽기", rMisafir: "친구 단계 {n}개 하기", rMisafir1: "친구 단계 해 보기", rBolge: "{n}구역 끝내기", rBolge1: "첫 구역 끝내기", rYildiz: "별 {n}개 모으기",
    },
    ar: {
      gunun: "لغز اليوم", seri: "السلسلة", enUzun: "الأطول: {n}", paylas: "مشاركة", kopyalandi: "تم النسخ", paylasilamadi: "تعذّرت المشاركة", oyna: "العب",
      cozuldu: "حللت لغز اليوم!", cozulduKisa: "محلول", cozulmedi: "غير محلول", yarin: "لغز جديد غدًا", gecmisGun: "لغز يوم سابق",
      kolay: "سهل", orta: "متوسط", zor: "صعب", cokZor: "صعب جدًا", zorluk: "الصعوبة",
      harita: "الخريطة", bolge: "المنطقة {n}", bolum: "المرحلة {n}", buradasin: "أنت هنا", kilitli: "مقفل", bolgeTamam: "اكتملت المنطقة!",
      sandik: "الصندوق", sandikHazir: "صندوق جاهز!", sandikAc: "افتح الصندوق", sandikAcildi: "فُتح الصندوق!", sonrakiSandik: "للصندوق التالي: {n} ⭐",
      album: "الألبوم", yeniParca: "قطعة جديدة في الألبوم!", setTamam: "اكتملت المجموعة!", gizliParca: "قطعة مخفية", odul: "الجائزة",
      rozetler: "الأوسمة", yeniRozet: "وسام جديد!", susler: "الزينة", yildizlarin: "نجومك", tak: "ارتدِ", cikar: "انزع", takili: "مرتدى", acSor: "هل نفتحها؟", eksikYildiz: "اجمع المزيد: {n} ⭐",
      bilgiKosesi: "ركن المعرفة", hayatta: "أين نراه في الحياة؟", miniSoru: "سؤال صغير", dogru: "صحيح! أحسنت!", yanlis: "قريب! حاول مرة أخرى!", kesfet: "يُفتح أثناء اللعب", kartSayi: "البطاقات: {a}/{b}",
      ogretmen: "شاشة المعلم", kapiMetin: "هذه الشاشة للمعلمين والعائلات.", kapiSoru: "{a} × {b} = ؟", kapiCevap: "الإجابة", ac: "افتح", kapiYanlis: "ليست صحيحة. إليك سؤالًا جديدًا.",
      ilerleme: "التقدم", bitenBolum: "المراحل المنجزة", yildiz: "النجوم", ipucu: "التلميحات", ipucusuz: "بلا تلميحات", sure: "الوقت", hamle: "الحركات",
      oynamaSuresi: "وقت اللعب", bugun: "اليوم", buHafta: "هذا الأسبوع", dk: "{n} د", beceriler: "المهارات",
      mantik: "المنطق", planlama: "التخطيط", uzamsal: "التفكير المكاني", oruntu: "الأنماط", sabir: "الصبر",
      ayarlar: "الإعدادات", buyukYazi: "خط كبير", yuksekKarsitlik: "تباين عالٍ", renkKoru: "مناسب لعمى الألوان", azHareket: "حركة أقل", ses: "الصوت",
      mola: "تذكير بالاستراحة", kapali: "إيقاف", molaBaslik: "وقت الاستراحة!", molaMetin: "قف قليلًا، أرح عينيك واشرب بعض الماء. ثم نكمل.",
      tamam: "حسنًا", harika: "رائع!", kapat: "إغلاق", arkadasMetin: "{oyun} · المرحلة {n}. هل تستطيع اجتياز هذه المرحلة أيضًا؟", arkadasaGonder: "أرسل إلى صديق",
      seriDevam: "أيام متتالية: {n}!", yeni: "جديد", yok: "لا شيء بعد",
      rBolum: "المراحل المنجزة: {n}", rBolum1: "أنهِ مرحلتك الأولى", rIpucusuz: "مراحل بلا تلميحات: {n}", rUcYildiz: "3 نجوم، عدد المرات: {n}", rGunluk: "ألغاز اليوم المحلولة: {n}", rGunluk1: "حلّ أول لغز يومي",
      rSeri: "أيام متتالية: {n}", rSandik: "صناديق مفتوحة: {n}", rSandik1: "افتح أول صندوق", rSet: "مجموعات الألبوم: {n}", rSet1: "أكمل أول مجموعة في الألبوم",
      rKart: "بطاقات مقروءة: {n}", rKart1: "اقرأ أول بطاقة معرفة", rMisafir: "مراحل الأصدقاء: {n}", rMisafir1: "العب مرحلة صديق", rBolge: "مناطق منجزة: {n}", rBolge1: "أنهِ أول منطقة", rYildiz: "النجوم المجموعة: {n}",
    },
    hi: {
      gunun: "आज की पहेली", seri: "लगातार", enUzun: "सबसे लंबा: {n}", paylas: "शेयर करें", kopyalandi: "कॉपी हो गया", paylasilamadi: "शेयर नहीं हो सका", oyna: "खेलें",
      cozuldu: "आज की पहेली हल हो गई!", cozulduKisa: "हल", cozulmedi: "हल नहीं", yarin: "कल नई पहेली आएगी", gecmisGun: "पिछले दिन की पहेली",
      kolay: "आसान", orta: "मध्यम", zor: "कठिन", cokZor: "बहुत कठिन", zorluk: "कठिनाई",
      harita: "नक्शा", bolge: "क्षेत्र {n}", bolum: "स्तर {n}", buradasin: "तुम यहाँ हो", kilitli: "लॉक है", bolgeTamam: "क्षेत्र पूरा!",
      sandik: "खज़ाना", sandikHazir: "खज़ाना तैयार है!", sandikAc: "खज़ाना खोलें", sandikAcildi: "खज़ाना खुल गया!", sonrakiSandik: "अगले खज़ाने तक {n} ⭐",
      album: "एल्बम", yeniParca: "एल्बम में नया टुकड़ा!", setTamam: "सेट पूरा!", gizliParca: "छिपा टुकड़ा", odul: "इनाम",
      rozetler: "बैज", yeniRozet: "नया बैज!", susler: "सजावट", yildizlarin: "तुम्हारे तारे", tak: "पहनें", cikar: "उतारें", takili: "पहना है", acSor: "खोलें?", eksikYildiz: "और {n} ⭐ इकट्ठा करें",
      bilgiKosesi: "ज्ञान कोना", hayatta: "असल ज़िंदगी में कहाँ?", miniSoru: "छोटा सवाल", dogru: "सही! बहुत बढ़िया!", yanlis: "लगभग! फिर से कोशिश करो!", kesfet: "खेलते-खेलते खुलेगा", kartSayi: "कार्ड {a}/{b}",
      ogretmen: "शिक्षक स्क्रीन", kapiMetin: "यह स्क्रीन शिक्षकों और परिवारों के लिए है।", kapiSoru: "{a} × {b} = ?", kapiCevap: "उत्तर", ac: "खोलें", kapiYanlis: "सही नहीं। यह रहा नया सवाल।",
      ilerleme: "प्रगति", bitenBolum: "पूरे स्तर", yildiz: "तारे", ipucu: "संकेत", ipucusuz: "बिना संकेत", sure: "समय", hamle: "चालें",
      oynamaSuresi: "खेलने का समय", bugun: "आज", buHafta: "इस हफ़्ते", dk: "{n} मिनट", beceriler: "कौशल",
      mantik: "तर्क", planlama: "योजना", uzamsal: "स्थानिक सोच", oruntu: "पैटर्न", sabir: "धैर्य",
      ayarlar: "सेटिंग्स", buyukYazi: "बड़े अक्षर", yuksekKarsitlik: "हाई कंट्रास्ट", renkKoru: "कलर-ब्लाइंड के अनुकूल", azHareket: "कम हलचल", ses: "आवाज़",
      mola: "ब्रेक याद दिलाना", kapali: "बंद", molaBaslik: "ब्रेक का समय!", molaMetin: "थोड़ा उठो, आँखों को आराम दो और पानी पियो। फिर आगे खेलेंगे।",
      tamam: "ठीक है", harika: "शानदार!", kapat: "बंद करें", arkadasMetin: "{oyun} · स्तर {n}. क्या तुम भी यह स्तर पार कर सकते हो?", arkadasaGonder: "दोस्त को भेजें",
      seriDevam: "{n} दिन लगातार!", yeni: "नया", yok: "अभी कोई नहीं",
      rBolum: "{n} स्तर पूरे करो", rBolum1: "पहला स्तर पूरा करो", rIpucusuz: "बिना संकेत {n} स्तर", rUcYildiz: "{n} बार 3 तारे", rGunluk: "{n} दैनिक पहेलियाँ हल करो", rGunluk1: "पहली दैनिक पहेली हल करो",
      rSeri: "{n} दिन लगातार", rSandik: "{n} खज़ाने खोलो", rSandik1: "पहला खज़ाना खोलो", rSet: "{n} एल्बम सेट पूरे करो", rSet1: "पहला एल्बम सेट पूरा करो",
      rKart: "{n} ज्ञान कार्ड पढ़ो", rKart1: "पहला ज्ञान कार्ड पढ़ो", rMisafir: "दोस्तों के {n} स्तर खेलो", rMisafir1: "दोस्त का स्तर खेलो", rBolge: "{n} क्षेत्र पूरे करो", rBolge1: "पहला क्षेत्र पूरा करो", rYildiz: "{n} तारे इकट्ठा करो",
    },
    id: {
      gunun: "Teka-teki hari ini", seri: "Beruntun", enUzun: "Terlama: {n}", paylas: "Bagikan", kopyalandi: "Tersalin", paylasilamadi: "Gagal membagikan", oyna: "Main",
      cozuldu: "Teka-teki hari ini selesai!", cozulduKisa: "Selesai", cozulmedi: "Belum selesai", yarin: "Besok ada teka-teki baru", gecmisGun: "Teka-teki hari sebelumnya",
      kolay: "Mudah", orta: "Sedang", zor: "Sulit", cokZor: "Sangat sulit", zorluk: "Tingkat kesulitan",
      harita: "Peta", bolge: "Wilayah {n}", bolum: "Level {n}", buradasin: "Kamu di sini", kilitli: "Terkunci", bolgeTamam: "Wilayah selesai!",
      sandik: "Peti", sandikHazir: "Ada peti siap dibuka!", sandikAc: "Buka peti", sandikAcildi: "Peti terbuka!", sonrakiSandik: "{n} ⭐ lagi ke peti berikutnya",
      album: "Album", yeniParca: "Kepingan album baru!", setTamam: "Set lengkap!", gizliParca: "Kepingan rahasia", odul: "Hadiah",
      rozetler: "Lencana", yeniRozet: "Lencana baru!", susler: "Hiasan", yildizlarin: "Bintangmu", tak: "Pakai", cikar: "Lepas", takili: "Dipakai", acSor: "Buka kunci?", eksikYildiz: "Kumpulkan {n} ⭐ lagi",
      bilgiKosesi: "Info", hayatta: "Di mana dalam kehidupan nyata?", miniSoru: "Kuis mini", dogru: "Benar! Hebat!", yanlis: "Hampir! Coba lagi!", kesfet: "Terbuka sambil bermain", kartSayi: "Kartu {a}/{b}",
      ogretmen: "Layar guru", kapiMetin: "Layar ini untuk guru dan keluarga.", kapiSoru: "{a} × {b} = ?", kapiCevap: "Jawaban", ac: "Buka", kapiYanlis: "Belum tepat. Ini pertanyaan baru.",
      ilerleme: "Kemajuan", bitenBolum: "Level selesai", yildiz: "Bintang", ipucu: "Petunjuk", ipucusuz: "Tanpa petunjuk", sure: "Waktu", hamle: "Langkah",
      oynamaSuresi: "Waktu bermain", bugun: "Hari ini", buHafta: "Minggu ini", dk: "{n} mnt", beceriler: "Keterampilan",
      mantik: "Logika", planlama: "Perencanaan", uzamsal: "Berpikir spasial", oruntu: "Pola", sabir: "Kesabaran",
      ayarlar: "Pengaturan", buyukYazi: "Teks besar", yuksekKarsitlik: "Kontras tinggi", renkKoru: "Ramah buta warna", azHareket: "Kurangi gerakan", ses: "Suara",
      mola: "Pengingat istirahat", kapali: "Mati", molaBaslik: "Waktunya istirahat!", molaMetin: "Berdirilah, istirahatkan matamu, dan minum air. Lalu kita lanjut.",
      tamam: "Oke", harika: "Hebat!", kapat: "Tutup", arkadasMetin: "{oyun} · Level {n}. Bisakah kamu menyelesaikan level ini juga?", arkadasaGonder: "Kirim ke teman",
      seriDevam: "{n} hari beruntun!", yeni: "Baru", yok: "Belum ada",
      rBolum: "Selesaikan {n} level", rBolum1: "Selesaikan level pertama", rIpucusuz: "{n} level tanpa petunjuk", rUcYildiz: "3 bintang {n} kali", rGunluk: "Selesaikan {n} teka-teki harian", rGunluk1: "Selesaikan teka-teki harian pertama",
      rSeri: "{n} hari beruntun", rSandik: "Buka {n} peti", rSandik1: "Buka peti pertama", rSet: "Lengkapi {n} set album", rSet1: "Lengkapi set album pertama",
      rKart: "Baca {n} kartu pengetahuan", rKart1: "Baca kartu pengetahuan pertama", rMisafir: "Mainkan {n} level teman", rMisafir1: "Mainkan level teman", rBolge: "Selesaikan {n} wilayah", rBolge1: "Selesaikan wilayah pertama", rYildiz: "Kumpulkan {n} bintang",
    },
  };
  return api;
})();
if (typeof module !== "undefined") module.exports = Cekicilik;
