"use strict";
// Kör Tünel · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm (zeminler + tünel çantası), rozetler, süsler + maskot, günün tüneli/seri/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "kor-tunel-cekim-v1"e yazar. Oyunun kaydı "kor-tunel-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.KTIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const BOLGE = [["🛤️", "#94a3b8", "#f1f5f9"], ["🔴", "#ef4444", "#fee2e2"], ["🪞", "#38bdf8", "#e0f2fe"], ["🥁", "#f59e0b", "#fffbeb"], ["🤫", "#b45309", "#fef3c7"], ["🌌", "#8b5cf6", "#ede9fe"]];
  const ZEMIN_EMOJI = ["🛤️", "🧊", "🟤", "⛸️", "👣", "🌧️"], TUNEL_EMOJI = ["🚇", "🔦", "⏱️", "🎯", "🔔", "🧭"];
  const SUS = [["sapka1", "sapka", "⛑️", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🥽", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["hiz", "🏃", "mantik"], ["ikiKat", "🧊", "oran"], ["yarim", "🟤", "oran"], ["sayac", "⏱️", "zamanlama"], ["bagil", "🔴", "mantik"], ["parca", "🧩", "mantik"]];
  const KART_DOGRU = [1, 0, 2, 1, 1, 0];
  const rozet = (id, simge, o) => Object.assign({ id: "kt-" + id, simge, ad: dil => KTDil.t("rozetAd." + id, null, dil), aciklama: dil => KTDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("tam25", "🎯", { sayac: "tam", hedef: 25 }), rozet("tam250", "🏹", { sayac: "tam", hedef: 250 }),
    rozet("seri5", "🔗", { kosul: () => S().enSeri >= 5 }), rozet("seri10", "⛓️", { kosul: () => S().enSeri >= 10 }), rozet("seri20", "🌠", { kosul: () => S().enSeri >= 20 }),
    rozet("sifir", "💠", { sayac: "sifir", hedef: 5 }), rozet("buz", "🧊", { sayac: "buzTam", hedef: 20 }), rozet("camur", "🟤", { sayac: "camurTam", hedef: 20 }),
    rozet("ikiTop", "🔴", { sayac: "ikiTopTam", hedef: 10 }), rozet("kusursuz", "💎", { sayac: "kusursuz", hedef: 5 }),
    rozet("sonsuz", "♾️", { kosul: () => S().enSonsuz >= 20 }), rozet("usta", "🧠", { kosul: () => Object.keys(S().eniyi).some(k => S().eniyi[k] <= 40) })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "kor-tunel", ad: "ad", simge: "🚇",
    anaKayit: "kor-tunel-v1", anaSayfa: false,             // oyunun kendi 🏠 düğmesi var
    dil: () => KTDil.kod(), t: (k, v) => KTDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { parilti: { simge: "✨", ad: "cek.parilti" } },
    odul: (tur, miktar) => { if (tur === "parilti") { S().parilti = Math.min(1e7, (S().parilti || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),                 // b.z ve b.r() KULLANILMAZ
    gunlukBant: [45, 8, 14, 18, 22, 24, 50],               // Paz, Pzt … Cmt: eşdeğer bölüm. İki top yalnız hafta sonu
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "parilti", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "parilti", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "zemin", ad: "cek.set.zemin", simge: "🧊", odul: { sus: "gozluk1" }, ogeler: ZEMIN_EMOJI.map((e, i) => ({ id: "z" + i, ad: "cek.oge.z" + i, emoji: e })) },
      { id: "tunel", ad: "cek.set.tunel", simge: "🚇", odul: { sus: "fular1" }, ogeler: TUNEL_EMOJI.map((e, i) => ({ id: "t" + i, ad: "cek.oge.t" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["mantik", { id: "zamanlama", simge: "⏱️", ad: "cek.zamanlama" }, { id: "oran", simge: "⚖️", ad: "cek.oran" }, "sabir"],
    beceriAgirlik: { mantik: 2, zamanlama: 3, oran: 2, sabir: 1 },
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
