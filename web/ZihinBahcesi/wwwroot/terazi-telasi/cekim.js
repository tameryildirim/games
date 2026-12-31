"use strict";
// Terazi Telaşı · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (5 bölge × 20 bölüm), yıldız sandığı, albüm, rozetler, süsler + maskot, günün bulmacası/seri/paylaşım/bağlantı, bilgi kartları, öğretmen ekranı.
// Çekirdek yalnız "terazi-telasi-cekim-v1"e yazar; oyun kaydını (terazi-telasi-v1) bu dosya HİÇ yazmaz.
(function () {
  const IC = window.TT, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yoksa oyun yalın çalışır
  const S = () => IC.S();
  const BOLGE = [["🧺", "#ca8a04", "#fff7df", { tur: "yildiz", miktar: 2 }], ["🎈", "#e8598b", "#ffeaf2", { sus: "gozluk1" }], ["🌫️", "#5b9bd5", "#e9f3ff", { tur: "yildiz", miktar: 3 }], ["💍", "#9b6be8", "#f3ecff", { sus: "fular1" }], ["🗼", "#2fb8a0", "#e4faf5", { sus: "sapka2" }]];
  const SUS = [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 30], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🤓", 18], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["denge", "⚖️", "hesap"], ["fark", "➖", "hesap"], ["iri", "🪨", "planlama"], ["balon", "🎈", "hesap"], ["tek", "🔭", "planlama"], ["gizli", "🧠", "hafiza"], ["ikiz", "♊", "hesap"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 2, 1];
  const rozet = (id, simge, o) => Object.assign({ id: "tt-" + id, simge, ad: dil => TTDil.t("rozetAd." + id, null, dil), aciklama: dil => TTDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("tam50", "🎯", { sayac: "tam", hedef: 50 }), rozet("tam500", "💫", { sayac: "tam", hedef: 500 }),
    rozet("zincir3", "🔗", { kosul: () => S().enZincir >= 3 }), rozet("zincir5", "⛓️", { kosul: () => S().enZincir >= 5 }),
    rozet("kilpayi", "😅", { sayac: "kilPayi", hedef: 10 }), rozet("sontam", "🏁", { sayac: "sonTam", hedef: 10 }), rozet("kusursuz", "👑", { sayac: "kusursuz", hedef: 5 }),
    rozet("iri", "🪨", { sayac: "iriTur", hedef: 10 }), rozet("balon", "🎈", { sayac: "balonTur", hedef: 10 }), rozet("gizli", "🧠", { sayac: "gizliTur", hedef: 10 }),
    rozet("sonsuz", "♾️", { kosul: () => S().enDalga >= 8 }), rozet("usta", "🏆", { kosul: () => !!S().bitti100 })
  ];
  function ilerleme() {
    const s = S(); let top = s.ekY;
    for (const k in s.y) top += Math.max(0, Math.min(3, Math.floor(Number(s.y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(100, s.max)), yildizlar: s.y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "terazi-telasi", ad: "ad", simge: "⚖️", anaKayit: "terazi-telasi-v1", anaSayfa: false,
    dil: () => TTDil.kod(), t: (k, v) => TTDil.t(k, v), otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme, odulTurleri: { yildiz: { simge: "⭐", ad: "cek.yildiz" } },
    odul: (tur, miktar) => { if (tur === "yildiz") { S().ekY = Math.min(100000, S().ekY + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o), gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [45, 8, 20, 40, 60, 80, 100], toplamBolum: 100, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: b[3] })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "yildiz", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "yuk", ad: "cek.set.yuk", simge: "🏋️", odul: { sus: "sapka1" }, ogeler: ["🍎", "🧱", "🪨", "🔩", "🎒", "🏋️"].map((e, i) => ({ id: "y" + i, ad: "cek.oge.y" + i, emoji: e })) },
      { id: "olcu", ad: "cek.set.olcu", simge: "📏", odul: { tur: "yildiz", miktar: 5 }, ogeler: ["⚖️", "📏", "⏱️", "🌡️", "🧭", "🥄"].map((e, i) => ({ id: "o" + i, ad: "cek.oge.o" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER, varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({ id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] } })),
    beceriler: [{ id: "hesap", simge: "🔢", ad: "cek.hesap" }, "planlama", { id: "hafiza", simge: "🧠", ad: "cek.hafiza" }, { id: "hiz", simge: "⚡", ad: "cek.hiz" }, "sabir"],
    beceriAgirlik: { hesap: 3, planlama: 2, hafiza: 1, hiz: 1, sabir: 1 },
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ay.ses, yaz: b => IC.sesYaz(!!b) },
    sesCal: tur => IC.sesCal(tur), ayarDegisti: (ad, deger) => IC.ayarDegisti(ad, deger), susDegisti: tak => IC.susDegisti(tak), harita: true
  };
  CK.kur(KUR);
  Object.assign(IC, {
    ol: (ad, v) => { try { return CK.olay(ad, v); } catch (e) { return []; } },
    yenile: () => { try { return CK.yenile(); } catch (e) { return []; } },
    bekle: b => { try { CK.bekle(b); } catch (e) {} },
    ac: (e, s) => { try { return CK.ac(e, s); } catch (x) { return false; } },
    kapat: () => { try { CK.kapat(); } catch (e) {} },
    dilDegisti: () => { try { CK.dilDegisti(); } catch (e) {} },
    metin: (k, v) => CK.metin(k, v),
    durum: () => { try { return CK.durum(); } catch (e) { return null; } },
    cekAyarla: (ad, deger) => { try { if (CK.ayar && CK.ayar(ad) !== deger) CK.ayarla(ad, deger); } catch (e) {} },
    paylasGunluk: (anahtar, ek) => { try { CK.paylas(CK.paylasimMetni(anahtar) + "\n" + ek, CK.baglantiUret({ gun: anahtar })); } catch (e) {} },
    bolumPaylas: no => { try { CK.bolumPaylas(no); } catch (e) {} },
    menuEk(kap, maskotYer) {
      if (kap) ["harita", "album", "rozetler", "susler", "bilgi", "ogretmen", "sandik"].forEach(e => { try { kap.appendChild(CK.dugme(e, { etiket: true })); } catch (x) {} });
      if (maskotYer) { try { maskotYer.appendChild(CK.maskot(56, "bekle")); } catch (e) {} }
    }
  });
  try { if (!!CK.ayar("ses") !== !!S().ay.ses) CK.ayarla("ses", !!S().ay.ses); } catch (e) {}
  try { CK.dilDegisti(); } catch (e) {}
})();
