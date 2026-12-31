"use strict";
// Sakın Aynısı · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm (taşlar + yasaklar), rozetler, süsler + maskot, günün bulmacası/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "sakin-aynisi-cekim-v1"e yazar. Oyunun kaydı "sakin-aynisi-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.SAIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const BOLGE = [["🌱", "#4ade80", "#eafff1"], ["🛍️", "#f59e0b", "#fff4df"], ["🧵", "#38bdf8", "#e6f6ff"], ["⚙️", "#f472b6", "#ffeaf5"], ["🌫️", "#94a3b8", "#eef2f7"], ["🗼", "#a78bfa", "#f1eaff"]];
  const TAS_EMOJI = ["🔴", "🟦", "🔺", "⭐", "⭕", "🔳"], YASAK_EMOJI = ["🚫", "⛔", "🚧", "🔒", "🗝️", "🧭"];
  const SUS = [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🤓", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["kural", "🚫", "mantik"], ["plan", "🗺️", "planlama"], ["cogunluk", "⚖️", "planlama"], ["daryol", "🧵", "mantik"], ["uclu", "🔱", "dikkat"], ["isaretsiz", "🧠", "dikkat"]];
  const KART_DOGRU = [1, 1, 0, 1, 1, 2];
  const rozet = (id, simge, o) => Object.assign({ id: "sa-" + id, simge, ad: dil => SADil.t("rozetAd." + id, null, dil), aciklama: dil => SADil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("tas100", "🔘", { sayac: "tas", hedef: 100 }), rozet("tas1000", "💠", { sayac: "tas", hedef: 1000 }),
    rozet("temiz10", "✨", { sayac: "temiz", hedef: 10 }), rozet("temiz50", "💎", { sayac: "temiz", hedef: 50 }),
    rozet("seri5", "🔗", { kosul: () => S().enSeri >= 5 }), rozet("seri10", "⛓️", { kosul: () => S().enSeri >= 10 }),
    rozet("hizli10", "⚡", { sayac: "hizli", hedef: 10 }), rozet("uclu10", "🔱", { sayac: "uclu", hedef: 10 }), rozet("isaretsiz10", "🧠", { sayac: "isaretsiz", hedef: 10 }),
    rozet("inat5", "🐢", { sayac: "donus", hedef: 5 }), rozet("altin5", "🥇", { sayac: "altin", hedef: 5 }), rozet("serbest5", "♾️", { kosul: () => S().enTur >= 5 })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += sinir(Math.floor(Number(y[k]) || 0), 0, 3);
    return { seviye: sinir(S().max, 1, 120), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "sakin-aynisi", ad: "ad", simge: "🚫",
    anaKayit: "sakin-aynisi-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => SADil.kod(), t: (k, v) => SADil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { boncuk: { simge: "🔮", ad: "cek.boncuk" } },
    odul: (tur, miktar) => { if (tur === "boncuk") { S().boncuk = Math.min(1e7, (S().boncuk || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [70, 62, 66, 70, 76, 80, 110],              // yalnız etiket (b.no / b.z); tahta haftaGunu'ndan üretilir
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "boncuk", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "boncuk", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "tas", ad: "cek.set.tas", simge: "🔷", odul: { sus: "gozluk1" }, ogeler: TAS_EMOJI.map((e, i) => ({ id: "t" + i, ad: "cek.oge.t" + i, emoji: e })) },
      { id: "yasak", ad: "cek.set.yasak", simge: "🚫", odul: { sus: "fular1" }, ogeler: YASAK_EMOJI.map((e, i) => ({ id: "y" + i, ad: "cek.oge.y" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["planlama", "mantik", { id: "dikkat", simge: "👁️", ad: "cek.dikkat" }, "sabir"],
    beceriAgirlik: { planlama: 3, mantik: 2, dikkat: 2, sabir: 1 },
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ay.ses, yaz: b => IC.sesYaz(!!b) },
    sesCal: tur => IC.sesCal(tur),
    ayarDegisti: (ad, deger) => IC.ayarDegisti(ad, deger),
    susDegisti: tak => IC.susDegisti(tak),
    harita: true
  };
  CK.kur(KUR);
  Object.assign(IC, {
    kurAyar: KUR, KART_DOGRU,
    kurTest: depo => CK.kur(Object.assign({}, KUR, { depo, baglanti: false, zamanlayici: false })),   // test: bellek deposuyla yeniden kur
    kurGercek: () => CK.kur(Object.assign({}, KUR, { baglanti: false })),
    ol: (ad, v) => { try { return CK.olay(ad, v); } catch (e) { return []; } },
    yenile: () => { try { return CK.yenile(); } catch (e) { return []; } },
    bekle: b => { try { CK.bekle(b); } catch (e) {} },
    ac: (e, s) => { try { return CK.ac(e, s); } catch (x) { return false; } },
    kapat: () => { try { CK.kapat(); } catch (e) {} },
    dilDegisti: () => { try { CK.dilDegisti(); } catch (e) {} },
    metin: (k, v) => CK.metin(k, v),
    durum: () => { try { return CK.durum(); } catch (e) { return null; } },
    pencereAcik: () => { try { return CK._test.katmanSayisi() > 0; } catch (e) { return false; } },   // süre kuralı: çekirdek penceresi açıkken süre akmaz
    cekAyarla: (ad, deger) => { try { if (CK.ayar(ad) !== deger) CK.ayarla(ad, deger); } catch (e) {} },
    menuEk(kap, maskotYer) {
      if (kap) ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ogretmen", "sandik"].forEach(e => { try { kap.appendChild(CK.dugme(e, { etiket: true })); } catch (x) {} });
      if (maskotYer) { try { maskotYer.appendChild(CK.maskot(52, "bekle")); } catch (e) {} }
    }
  });
  // iki sistem tek ayara bağlanır: oyunun ses ayarı kapalıysa çekirdek de kapalı olur
  try { if (!!CK.ayar("ses") !== !!S().ay.ses) CK.ayarla("ses", !!S().ay.ses); } catch (e) {}
  try { CK.dilDegisti(); } catch (e) {}
})();
