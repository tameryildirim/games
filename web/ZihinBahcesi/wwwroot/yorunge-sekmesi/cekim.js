"use strict";
// Yörünge Sekmesi · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm (gök cisimleri + uzay araçları), rozetler, süsler + maskot, günlük takımyıldız/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "yorunge-sekmesi-cekim-v1"e yazar. Oyunun kaydı "yorunge-sekmesi-v1"e bu dosya HİÇ yazmaz (game.js yazar).
// Bilinçli karar: çekirdek her bolumBitti'de sayac.bolum'u artırır; oyun bolumBitti'yi yalnız yıldız ARTTIĞINDA gönderir → "bolum" = yıldız kazanımı sayısı.
(function () {
  const IC = window.YSIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const BOLGE = [["🌙", "#a5b4fc", "#eef0ff"], ["🔴", "#f87171", "#ffecec"], ["🪐", "#e8c97a", "#fff6df"], ["❄️", "#7dd3fc", "#e6f7ff"], ["☀️", "#fbbf24", "#fff5d6"], ["🌌", "#b48cf2", "#f1e8ff"]];
  const GOK = ["🌙", "🪐", "☄️", "⭐", "🌍", "☀️"], ARAC = ["🚀", "🛰️", "🔭", "👨‍🚀", "🛸", "📡"];
  const SUS = [["sapka1", "sapka", "🧢", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🥽", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["teget", "📐", "uzamsal"], ["ipek", "✦", "dikkat"], ["yakit", "⛽", "zamanlama"], ["periyot", "🔄", "zamanlama"], ["kuyruklu", "☄️", "dikkat"], ["sapan", "🛰️", "uzamsal"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 2];
  const rozet = (id, simge, o) => Object.assign({ id: "ys-" + id, simge, ad: dil => YSDil.t("rozetAd." + id, null, dil), aciklama: dil => YSDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("g100", "🪐", { sayac: "gezegen", hedef: 100 }), rozet("g1000", "🌌", { sayac: "gezegen", hedef: 1000 }),
    rozet("ipek25", "✦", { sayac: "ipek", hedef: 25 }), rozet("ipek250", "💫", { sayac: "ipek", hedef: 250 }),
    rozet("seri5", "🔗", { kosul: () => S().enIpekSeri >= 5 }), rozet("seri10", "🌠", { kosul: () => S().enIpekSeri >= 10 }),
    rozet("rota1", "🏁", { sayac: "tamRota", hedef: 1 }), rozet("rota10", "🏆", { sayac: "tamRota", hedef: 10 }),
    rozet("sonsuz50", "♾️", { kosul: () => S().rekorSonsuz >= 50 }), rozet("akici100", "💨", { sayac: "akici", hedef: 100 }),
    rozet("kilpayi25", "😅", { sayac: "kilPayi", hedef: 25 }), rozet("kusursuz1", "💎", { sayac: "kusursuz", hedef: 1 }),
    rozet("gorev10", "🎯", { sayac: "gorev", hedef: 10 }), rozet("gorev50", "🎖️", { sayac: "gorev", hedef: 50 })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "yorunge-sekmesi", ad: "ad", simge: "☄️",
    anaKayit: "yorunge-sekmesi-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => YSDil.kod(), t: (k, v) => YSDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { tozu: { simge: "✨", ad: "cek.tozu" } },
    odul: (tur, miktar) => { if (tur === "tozu") { S().tozu = Math.min(1e7, (S().tozu || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [30, 5, 10, 18, 28, 40, 55],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "tozu", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "tozu", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "gok", ad: "cek.set.gok", simge: "🪐", odul: { sus: "gozluk1" }, ogeler: GOK.map((e, i) => ({ id: "g" + i, ad: "cek.oge.g" + i, emoji: e })) },
      { id: "arac", ad: "cek.set.arac", simge: "🚀", odul: { sus: "fular1" }, ogeler: ARAC.map((e, i) => ({ id: "a" + i, ad: "cek.oge.a" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: [{ id: "zamanlama", simge: "⏱️", ad: "cek.zamanlama" }, "uzamsal", { id: "dikkat", simge: "👁️", ad: "cek.dikkat" }, "sabir"],
    beceriAgirlik: { zamanlama: 3, uzamsal: 2, dikkat: 1, sabir: 1 },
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
  try { IC.susDegisti(CK.susTakililar()); } catch (e) {}
  try { CK.dilDegisti(); } catch (e) {}
})();
