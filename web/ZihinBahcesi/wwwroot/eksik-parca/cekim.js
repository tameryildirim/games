"use strict";
// Eksik Parça · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm (şekiller + bulmaca dolabı), rozetler, süsler + maskot, günün bulmacası/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "eksik-parca-cekim-v1"e yazar. Oyunun kaydı "eksik-parca-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.EPIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const BOLGE = [["🌈", "#4fd1c5", "#e6fbf8"], ["🔷", "#5b8def", "#e8f0ff"], ["🌉", "#e8a23c", "#fff3df"], ["💎", "#a45be8", "#f3eaff"], ["🪞", "#ff6fa8", "#ffeaf3"], ["🗼", "#ffd166", "#fff8e0"]];
  const SEKIL_EMOJI = ["🔵", "🟥", "🔺", "⭐", "🔶", "➕"], BULMACA_EMOJI = ["🧩", "🔍", "🧠", "🔑", "🗝️", "💎"];
  const SUS = [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🤓", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["oruntu", "🔷", "oruntu"], ["satir", "📐", "oruntu"], ["latin", "🔠", "mantik"], ["iki", "✌️", "mantik"], ["set", "🃏", "mantik"], ["ince", "🔬", "dikkat"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 1];
  const rozet = (id, simge, o) => Object.assign({ id: "ep-" + id, simge, ad: dil => EPDil.t("rozetAd." + id, null, dil), aciklama: dil => EPDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("d25", "👀", { sayac: "dogru", hedef: 25 }), rozet("d250", "🧿", { sayac: "dogru", hedef: 250 }),
    rozet("zincir5", "🔗", { kosul: () => S().enZincir >= 5 }), rozet("zincir10", "⛓️", { kosul: () => S().enZincir >= 10 }), rozet("zincir20", "🌠", { kosul: () => S().enZincir >= 20 }),
    rozet("iki", "✌️", { sayac: "ikiKural", hedef: 10 }), rozet("uc", "🔱", { sayac: "ucKural", hedef: 10 }), rozet("dort", "🧠", { sayac: "dortKural", hedef: 5 }),
    rozet("ince", "🔬", { sayac: "ince", hedef: 10 }), rozet("sonsuz", "♾️", { kosul: () => S().enSonsuz >= 15 }), rozet("kusursuz", "💎", { sayac: "kusursuz", hedef: 5 })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "eksik-parca", ad: "ad", simge: "🧩",
    anaKayit: "eksik-parca-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => EPDil.kod(), t: (k, v) => EPDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { parilti: { simge: "✨", ad: "cek.parilti" } },
    odul: (tur, miktar) => { if (tur === "parilti") { S().parilti = Math.min(1e7, (S().parilti || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [75, 12, 28, 45, 62, 85, 105],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "parilti", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "parilti", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "sekil", ad: "cek.set.sekil", simge: "🔷", odul: { sus: "gozluk1" }, ogeler: SEKIL_EMOJI.map((e, i) => ({ id: "s" + i, ad: "cek.oge.s" + i, emoji: e })) },
      { id: "bulmaca", ad: "cek.set.bulmaca", simge: "🧩", odul: { sus: "fular1" }, ogeler: BULMACA_EMOJI.map((e, i) => ({ id: "p" + i, ad: "cek.oge.p" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["oruntu", "mantik", { id: "dikkat", simge: "👁️", ad: "cek.dikkat" }, "sabir"],
    beceriAgirlik: { oruntu: 3, mantik: 2, dikkat: 2, sabir: 1 },
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ay.ses, yaz: b => IC.sesYaz(!!b) },
    sesCal: tur => IC.sesCal(tur),
    ayarDegisti: (ad, deger) => IC.ayarDegisti(ad, deger),
    susDegisti: tak => IC.susDegisti(tak),
    harita: true
  };
  CK.kur(KUR);
  Object.assign(IC, {
    kurAyar: KUR,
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
    cekAyarla: (ad, deger) => { try { if (CK.ayar(ad) !== deger) CK.ayarla(ad, deger); } catch (e) {} },
    menuEk(kap, maskotYer) {
      if (kap) ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ogretmen", "sandik"].forEach(e => { try { kap.appendChild(CK.dugme(e, { etiket: true })); } catch (x) {} });
      if (maskotYer) { try { maskotYer.appendChild(CK.maskot(56, "bekle")); } catch (e) {} }
    }
  });
  // iki sistem tek ayara bağlanır: oyunun ses ayarı kapalıysa çekirdek de kapalı olur
  try { if (!!CK.ayar("ses") !== !!S().ay.ses) CK.ayarla("ses", !!S().ay.ses); } catch (e) {}
  try { CK.dilDegisti(); } catch (e) {}
})();
