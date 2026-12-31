"use strict";
// İnatçı Karınca · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm, rozetler, süsler + maskot, günün haritası/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "inatci-karinca-cekim-v1"e yazar. Oyunun kaydı "inatci-karinca-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.IKIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const BOLGE = [["🌿", "#65a30d", "#f1f8e4"], ["🪨", "#a8a29e", "#f5f3f0"], ["🟤", "#a16207", "#f7efe1"], ["➡️", "#0284c7", "#e6f4fb"], ["🧺", "#e11d48", "#fdecef"], ["🍬", "#f59e0b", "#fff6df"]];
  const YUVA_EMOJI = ["🐜", "🍬", "🍞", "🪨", "🍃", "🧭"], PIKNIK_EMOJI = ["🧺", "🍓", "🧀", "🍪", "🍯", "🍉"];
  const SUS = [["sapka1", "sapka", "👒", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🤓", 20], ["boyun1", "boyun", "🧣", 10], ["boyun2", "boyun", "🏅", 24]];
  const KART = [["enkisa", "📏", "mantik"], ["pusula", "🧭", "mantik"], ["dolayli", "🪨", "planlama"], ["tersten", "🔁", "planlama"], ["camur", "🟤", "uzamsal"], ["tekyon", "➡️", "uzamsal"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 2];
  const rozet = (id, simge, o) => Object.assign({ id: "ik-" + id, simge, ad: dil => IKDil.t("rozetAd." + id, null, dil), aciklama: dil => IKDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("par10", "🎯", { sayac: "par", hedef: 10 }), rozet("par50", "🏹", { sayac: "par", hedef: 50 }),
    rozet("seri5", "🔥", { kosul: () => S().enSeri >= 5 }), rozet("seri12", "☄️", { kosul: () => S().enSeri >= 12 }),
    rozet("inat", "🐜", { sayac: "inat", hedef: 5 }), rozet("sonSaniye", "⏳", { sayac: "sonSaniye", hedef: 3 }),
    rozet("camur", "🟤", { sayac: "camur", hedef: 10 }), rozet("tekyon", "➡️", { sayac: "tekyon", hedef: 10 }),
    rozet("dortTas", "🪨", { sayac: "dortTas", hedef: 3 }), rozet("maraton", "🏃", { kosul: () => S().enMaraton >= 10 })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "inatci-karinca", ad: "ad", simge: "🐜",
    anaKayit: "inatci-karinca-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => IKDil.kod(), t: (k, v) => IKDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { seker: { simge: "🍬", ad: "cek.seker" } },
    odul: (tur, miktar) => { if (tur === "seker") { S().seker = Math.min(1e7, (S().seker || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [98, 8, 18, 33, 52, 78, 98],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "seker", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "seker", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "yuva", ad: "cek.set.yuva", simge: "🐜", odul: { sus: "gozluk1" }, ogeler: YUVA_EMOJI.map((e, i) => ({ id: "y" + i, ad: "cek.oge.y" + i, emoji: e })) },
      { id: "piknik", ad: "cek.set.piknik", simge: "🧺", odul: { sus: "boyun1" }, ogeler: PIKNIK_EMOJI.map((e, i) => ({ id: "p" + i, ad: "cek.oge.p" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "boyun", ad: "cek.yuva.boyun", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["mantik", "planlama", "uzamsal", "sabir"],
    beceriAgirlik: { mantik: 2, planlama: 3, uzamsal: 2, sabir: 1 },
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
    cekAyarla: (ad, deger) => { try { if (CK.ayar(ad) !== deger) CK.ayarla(ad, deger); } catch (e) {} },
    gunlukSonuc: k => { try { return CK.gunlukSonuc(k); } catch (e) { return null; } },
    seri: () => { try { return CK.seri(); } catch (e) { return null; } },
    gunlukBilgi: k => { try { return CK.gunlukBilgi(k); } catch (e) { return null; } },
    bugun: () => { try { return CK.bugun(); } catch (e) { return null; } },
    paylasGunluk: k => { try { return CK.gunlukPaylas(k); } catch (e) { return null; } },
    paylasBolum: no => { try { return CK.bolumPaylas(no); } catch (e) { return null; } },
    menuEk(kap, maskotYer) {
      if (kap) ["harita", "album", "rozetler", "susler", "bilgi", "ogretmen", "sandik"].forEach(e => { try { kap.appendChild(CK.dugme(e, { etiket: true })); } catch (x) {} });
      if (maskotYer) { try { maskotYer.appendChild(CK.maskot(56, "bekle")); } catch (e) {} }
    }
  });
  // iki sistem tek ayara bağlanır: oyunun ses ayarı kapalıysa çekirdek de kapalı olur
  try { if (!!CK.ayar("ses") !== !!S().ay.ses) CK.ayarla("ses", !!S().ay.ses); } catch (e) {}
  try { CK.dilDegisti(); } catch (e) {}
})();
