"use strict";
// Sıcak İz · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm (hazineler + kâşif çantası), rozetler, süsler + maskot, günün izi/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "sicak-iz-cekim-v1"e yazar. Oyunun kaydı "sicak-iz-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.SIIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır (günlük satırı gizlenir)
  const S = () => IC.S();
  const BOLGE_CEK = [["🏖️", "#38bdf8", "#e0f5ff"], ["🌲", "#34d399", "#e3fbf0"], ["🪷", "#a3b34a", "#f4f8dc"], ["⛰️", "#f59e0b", "#fff3dc"], ["🌙", "#818cf8", "#eaeaff"], ["🏛️", "#fbbf24", "#fff7dc"]];
  const HAZINE_EMOJI = ["💎", "👑", "🏺", "📿", "🗝️", "🪙"], CANTA_EMOJI = ["🧭", "🗺️", "🔦", "⛏️", "🪢", "🔭"];
  const SUS = [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🤓", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["uzaklik", "👣", "mantik"], ["halka", "⭕", "uzamsal"], ["eleme", "🧹", "mantik"], ["ucgen", "📐", "uzamsal"], ["bolme", "✂️", "planlama"], ["gece", "🌙", "mantik"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 1];
  const rozet = (id, simge, o) => Object.assign({ id: "si-" + id, simge, ad: dil => SIDil.t("rozetAd." + id, null, dil), aciklama: dil => SIDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("b25", "🧭", { sayac: "bulundu", hedef: 25 }), rozet("b250", "🗺️", { sayac: "bulundu", hedef: 250 }),
    rozet("par10", "🎯", { sayac: "parAlti", hedef: 10 }), rozet("par50", "🏹", { sayac: "parAlti", hedef: 50 }),
    rozet("tek", "🍀", { sayac: "tekAtis", hedef: 1 }), rozet("keskin", "⚡", { sayac: "keskin", hedef: 20 }),
    rozet("dar", "🪡", { sayac: "dar", hedef: 10 }), rozet("gece", "🦉", { sayac: "gece", hedef: 10 }),
    rozet("ap20", "🏅", { kosul: () => Object.keys(S().ap).length >= 20 }), rozet("parseri", "📆", { kosul: () => S().enParSeri >= 5 }),
    rozet("iz", "👣", { kosul: () => S().enIz >= 5 }), rozet("serbest", "♾️", { kosul: () => S().enAg >= 15 })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "sicak-iz", ad: "ad", simge: "🧭",
    anaKayit: "sicak-iz-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => SIDil.kod(), t: (k, v) => SIDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { altin: { simge: "🪙", ad: "cek.altin" } },
    odul: (tur, miktar) => { if (tur === "altin") { S().altin = Math.min(1e7, (S().altin || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [70, 15, 30, 45, 60, 90, 110],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE_CEK.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "altin", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "altin", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "hazine", ad: "cek.set.hazine", simge: "💎", odul: { sus: "gozluk1" }, ogeler: HAZINE_EMOJI.map((e, i) => ({ id: "h" + i, ad: "cek.oge.h" + i, emoji: e })) },
      { id: "canta", ad: "cek.set.canta", simge: "🎒", odul: { sus: "fular1" }, ogeler: CANTA_EMOJI.map((e, i) => ({ id: "c" + i, ad: "cek.oge.c" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["mantik", "uzamsal", "planlama", "sabir"],
    beceriAgirlik: { mantik: 3, uzamsal: 2, planlama: 2, sabir: 1 },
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
    bugun: () => { try { return CK.bugun(); } catch (e) { return null; } },
    seri: () => { try { return CK.seri(); } catch (e) { return null; } },
    gunlukBilgi: k => { try { return CK.gunlukBilgi(k); } catch (e) { return null; } },
    gunlukSonuc: k => { try { return CK.gunlukSonuc(k); } catch (e) { return null; } },
    paylas: (metin, o) => { try { CK.paylas(metin, CK.baglantiUret(o || {})); return true; } catch (e) { return false; } },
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
