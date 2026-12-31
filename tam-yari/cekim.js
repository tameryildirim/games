"use strict";
// Tam Yarı · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm (dilimler + terzi çekmecesi), rozetler, süsler + maskot, günün bulmacası/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "tam-yari-cekim-v1"e yazar. Oyunun kaydı "tam-yari-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.TYIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const BOLGE = [["✂️", "#dc2626", "#ffe9e6"], ["🧩", "#2a9d8f", "#e4f7f4"], ["🥧", "#e8a23c", "#fff3df"], ["💨", "#5b8def", "#e8f0ff"], ["🌀", "#a45be8", "#f3eaff"], ["🏆", "#ffd166", "#fff8e0"]];
  const DILIM = ["🥧", "🍕", "🍉", "🧀", "🍰", "🥮"], CEKMECE = ["✂️", "📐", "📏", "🧵", "🪡", "🪚"];
  const SUS = [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🧐", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🎗️", 24]];
  const KART = [["yarim", "🌓", "oran"], ["kesir", "🥧", "oran"], ["alan", "🧩", "uzamsal"], ["agirlik", "⚖️", "uzamsal"], ["yon", "📐", "uzamsal"], ["goz", "👁️", "zamanlama"]];
  const KART_DOGRU = [1, 0, 0, 1, 1, 1];
  const rozet = (id, simge, o) => Object.assign({ id: "ty-" + id, simge, ad: dil => TYDil.t("rozetAd." + id, null, dil), aciklama: dil => TYDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("k10", "✂️", { sayac: "kusursuz", hedef: 10 }), rozet("k100", "🎯", { sayac: "kusursuz", hedef: 100 }), rozet("k500", "🏹", { sayac: "kusursuz", hedef: 500 }),
    rozet("tam1", "💎", { sayac: "tam", hedef: 1 }), rozet("tam25", "💠", { sayac: "tam", hedef: 25 }),
    rozet("seri3", "🔥", { kosul: () => S().rekor.seri >= 3 }), rozet("seri5", "☄️", { kosul: () => S().rekor.seri >= 5 }), rozet("seri8", "🌟", { kosul: () => S().rekor.seri >= 8 }),
    rozet("serbest25", "✍️", { sayac: "serbestKusursuz", hedef: 25 }), rozet("temiz", "🧼", { sayac: "temizTur", hedef: 5 }),
    rozet("sonsuz30", "♾️", { kosul: () => S().rekor.sonsuzKesim >= 30 }),
    rozet("lazer", "🔦", { kosul: () => { const l = S().son; return l.length === 50 && l.reduce((a, b) => a + b, 0) / 50 < 20; } })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "tam-yari", ad: "ad", simge: "✂️",
    anaKayit: "tam-yari-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => TYDil.kod(), t: (k, v) => TYDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true, harita: true,
    ilerleme,
    odulTurleri: { kivilcim: { simge: "✨", ad: "cek.kivilcim" } },
    odul: (tur, miktar) => { if (tur === "kivilcim") { S().kivilcim = Math.min(1e7, (S().kivilcim || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [45, 6, 14, 24, 38, 55, 75],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "kivilcim", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "kivilcim", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "dilim", ad: "cek.set.dilim", simge: "🥧", odul: { sus: "gozluk1" }, ogeler: DILIM.map((e, i) => ({ id: "d" + i, ad: "cek.oge.d" + i, emoji: e })) },
      { id: "cekmece", ad: "cek.set.cekmece", simge: "🧵", odul: { sus: "fular1" }, ogeler: CEKMECE.map((e, i) => ({ id: "c" + i, ad: "cek.oge.c" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["uzamsal", { id: "oran", simge: "🥧", ad: "cek.oran" }, { id: "zamanlama", simge: "⏱️", ad: "cek.zamanlama" }, "sabir"],
    beceriAgirlik: { uzamsal: 2, oran: 3, zamanlama: 2, sabir: 1 },
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ay.ses, yaz: b => IC.sesYaz(!!b) },
    sesCal: tur => IC.sesCal(tur),
    ayarDegisti: (ad, deger) => IC.ayarDegisti(ad, deger),
    susDegisti: tak => IC.susDegisti(tak)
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
