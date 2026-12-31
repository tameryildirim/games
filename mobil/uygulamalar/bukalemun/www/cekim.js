"use strict";
// Bukalemun · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı: harita (5 bölge × 20 bölüm), yıldız sandığı, albüm, rozetler,
// süsler + maskot, günlük koşu/seri/bağlantı, bilgi kartları + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "bukalemun-cekim-v1"e yazar; oyunun kaydına ("bukalemun-v1") bu dosya HİÇ yazmaz (game.js yazar). game.js'ten SONRA yüklenir.
(function () {
  const IC = window.BUKA;
  if (!IC || typeof Cekicilik === "undefined") return;   // çekirdek yoksa oyun yalın çalışır
  const CK = Cekicilik, K = IC.K, B = IC.B, S = () => IC.S(), t = (k, v) => BKDil.t(k, v);
  const TOPLAM_BOLUM = 100;
  const ROZET = [["isabet100", "🎯", { sayac: "isabet", hedef: 100 }], ["isabet1000", "🏹", { sayac: "isabet", hedef: 1000 }],
    ["seri10", "🔥", { kosul: () => S().istat.enIyiSeri >= 10 }], ["seri25", "🌋", { kosul: () => S().istat.enIyiSeri >= 25 }], ["seri50", "☄️", { kosul: () => S().istat.enIyiSeri >= 50 }],
    ["kusursuz", "💎", { sayac: "kusursuz", hedef: 1 }], ["kusursuz10", "👑", { sayac: "kusursuz", hedef: 10 }], ["altin25", "✨", { sayac: "altin", hedef: 25 }],
    ["saymadan", "🧠", { sayac: "saymadan", hedef: 10 }], ["sonsuz100", "♾️", { kosul: () => S().sonsuz.m >= 100 }], ["sonsuz250", "🚀", { kosul: () => S().sonsuz.m >= 250 }],
    ["ters", "🪞", { sayac: "tersBolum", hedef: 5 }], ["tamKosu", "🏁", { sayac: "tamKosu", hedef: 1 }]];
  const ROZETLER = ROZET.map(([k, simge, o]) => Object.assign({ id: "bk-" + k, simge, ad: dil => BKDil.t("rozetAd." + k, null, dil), aciklama: dil => BKDil.t("rozetAlt." + k, null, dil) }, o));
  const KART_TANIM = [["cark", "🎡", "sayma", 1], ["geri", "➡️", "planlama", 0], ["altin", "✨", "planlama", 2], ["bes", "🖐️", "sayma", 1], ["ters", "🪞", "planlama", 1], ["dar", "🥁", "ritim", 0], ["alti", "🎲", "sayma", 2]];
  const KART = KART_TANIM.map(([id, simge, beceri, dogru], i) => ({ id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
    soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru } }));
  function beceriPuani(olay, veri) {
    const p = {};
    if (olay === "kosuBitti" && veri) {
      const a = Math.floor((veri.isabet || 0) / 4), b = Math.floor((veri.enIyiSeri || 0) / 5), c = Math.floor((veri.isabet || 0) / 6);
      if (a > 0) p.sayma = a; if (b > 0) p.planlama = b; if (c > 0) p.ritim = c;
    } else if (olay === "kartDogru") { if (veri && veri.beceri) p[veri.beceri] = 3; }
    else if (olay === "tekrar") p.sabir = 1;
    return p;
  }
  function ilerleme() {
    const s = S(); let top = s.ekY;
    for (const k in s.kamp.y) top += s.kamp.y[k];
    return { seviye: Math.min(TOPLAM_BOLUM + 1, s.kamp.s), yildizlar: s.kamp.y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "bukalemun", ad: () => t("ad"), simge: "🦎",
    anaKayit: "bukalemun-v1", anaSayfa: false,               // oyunun kendi 🏠 düğmesi var
    dil: () => BKDil.kod(), t: (k, v) => BKDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { yildiz: { simge: "⭐", ad: "cek.yildiz" } },
    odul: (tur, miktar) => { if (tur === "yildiz") { S().ekY = Math.min(100000, S().ekY + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: bilgi => IC.gunlukBaslat(bilgi),
    gunlukBant: B.GUNLUK_BANT.slice(),                       // Paz, Pzt … Cmt
    toplamBolum: TOPLAM_BOLUM, albumAraligi: 4,
    bolgeler: [
      { ad: "cek.bolge.0", simge: "🌿", renk: "#2fb344", zemin: "#0f2a17", odul: { tur: "yildiz", miktar: 2 } },
      { ad: "cek.bolge.1", simge: "🪻", renk: "#a855f7", zemin: "#22123a", odul: { sus: "gozluk" } },
      { ad: "cek.bolge.2", simge: "🪞", renk: "#3b82f6", zemin: "#0c1c3a", odul: { tur: "yildiz", miktar: 3 } },
      { ad: "cek.bolge.3", simge: "🎋", renk: "#f5c518", zemin: "#2b2408", odul: { sus: "fular" } },
      { ad: "cek.bolge.4", simge: "🍊", renk: "#fb923c", zemin: "#30180a", odul: { sus: "tac" } }
    ],
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "yildiz", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "surungen", ad: "cek.set.surungen", simge: "🦎", odul: { sus: "sapka" }, ogeler: ["🦎", "🐢", "🐊", "🐍", "🐸", "🦕"].map((emoji, i) => ({ id: "s" + i, ad: "cek.oge.s" + i, emoji })) },
      { id: "boya", ad: "cek.set.boya", simge: "🎨", odul: { tur: "yildiz", miktar: 5 }, ogeler: ["🎨", "🖌️", "🌈", "🖍️", "🧶", "🎏"].map((emoji, i) => ({ id: "b" + i, ad: "cek.oge.b" + i, emoji })) }
    ] },
    rozetler: ROZETLER, varsayilanRozetler: true,
    yuvalar: [{ id: "bas", ad: "cek.yuva.bas", konum: "bas" }, { id: "yuz", ad: "cek.yuva.yuz", konum: "yuz" }, { id: "boyun", ad: "cek.yuva.boyun", konum: "boyun" }],
    susler: [
      { id: "sapka", yuva: "bas", ad: "cek.sus.sapka", emoji: "🎩", fiyat: 6 }, { id: "tac", yuva: "bas", ad: "cek.sus.tac", emoji: "👑", fiyat: 40 },
      { id: "gozluk", yuva: "yuz", ad: "cek.sus.gozluk", emoji: "🕶️", fiyat: 10 },
      { id: "fular", yuva: "boyun", ad: "cek.sus.fular", emoji: "🧣", fiyat: 14 }, { id: "papyon", yuva: "boyun", ad: "cek.sus.papyon", emoji: "🎀", fiyat: 20 }
    ],
    bilgiKartlari: KART,
    beceriler: [{ id: "sayma", ad: "cek.beceri.sayma", simge: "🔢" }, "planlama", { id: "ritim", ad: "cek.beceri.ritim", simge: "🥁" }, "sabir"],
    beceriPuani,
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ses, yaz: b => IC.sesYaz(!!b) },
    sesCal: tur => IC.sesCal(tur),
    ayarDegisti: (ad, deger) => IC.ayarDegisti(ad, deger),
    susDegisti: tak => IC.susDegisti(tak),
    harita: true
  };
  CK.kur(KUR);

  const ol = (ad, v) => { try { const k = CK.olay(ad, v); return Array.isArray(k) ? k.length : 0; } catch (e) { return 0; } };
  // tur sonu olayları (oyun kendi kaydını YAZDIKTAN ve sonuç şeridi çizildikten sonra çağrılır); dönüş: kazanım sayısı (🎁 düğmesi)
  K.turBitti = function (M, oz) {
    let n = 0;
    const kip = M.kip, sure = M.sure || 0;
    if (kip === "bolum" && oz.basari) n += ol("bolumBitti", { no: M.no, yildiz: oz.yildiz, ipucu: M.ipucu !== "yok" ? 1 : 0, hamle: oz.dokunus, sure, misafir: !!M.misafir });
    else if (kip === "gunluk" && oz.yildiz >= 1 && M.gunKey) n += ol("bolumBitti", { no: 0, yildiz: oz.yildiz, ipucu: 0, hamle: 0, sure, gunluk: M.gunKey });
    else if (kip === "bolum" || kip === "gunluk") n += ol("tekrar", {});
    n += ol("kosuBitti", { miktar: 1, kip, isabet: oz.isabet, enIyiSeri: oz.enIyiSeri, mesafe: oz.mesafe });
    if (oz.isabet > 0) n += ol("isabet", { miktar: oz.isabet });
    if (oz.altin > 0) n += ol("altin", { miktar: oz.altin });
    if (kip === "bolum" && oz.kusursuz) n += ol("kusursuz", { miktar: 1 });
    if (kip === "bolum" && oz.basari && M.ipucu === "yok") n += ol("saymadan", { miktar: 1 });
    if (kip === "bolum" && oz.basari && M.plan.serit.some(s => s.ters)) n += ol("tersBolum", { miktar: 1 });
    if (kip === "gunluk" && oz.neden === "bitis") n += ol("tamKosu", { miktar: 1 });
    let kartlar = {}; try { kartlar = (CK.durum() || {}).kart || {}; } catch (e) { kartlar = {}; }
    const yeni = ["cark", "geri"].concat(M.plan.mekanikler || []).find(x => !kartlar[x]);   // bir turda en çok bir yeni bilgi kartı
    if (yeni) { ol("mekanik", { id: yeni }); n += 1; }
    try { const k = CK.yenile(); if (Array.isArray(k)) n += k.length; } catch (e) { /* yok */ }
    return n;
  };
  Object.assign(K, {
    hazir: true, kurAyar: KUR,
    kurTest: depo => CK.kur(Object.assign({}, KUR, { depo, baglanti: false, zamanlayici: false })),
    bekle: b => { try { CK.bekle(!!b); } catch (e) { /* yok */ } },
    ac: (e, s) => { try { return CK.ac(e, s); } catch (x) { return false; } },
    kapat: () => { try { CK.kapat(); } catch (e) { /* yok */ } },
    dilDegisti: () => { try { CK.dilDegisti(); } catch (e) { /* yok */ } },
    azHareket: () => { try { return !!CK.azHareket(); } catch (e) { return false; } },
    yeniSayisi: e => { try { return CK.yeniSayisi(e) || 0; } catch (x) { return 0; } },
    bugun: () => { try { return CK.bugun(); } catch (e) { return ""; } },
    metin: (k, v) => { try { return CK.metin(k, v); } catch (e) { return k; } },
    toplamYildiz: () => ilerleme().toplamYildiz,
    paylas: (metin, url) => { try { return CK.paylas(metin, url); } catch (e) { return null; } },
    baglanti: o => { try { return CK.baglantiUret(o || {}); } catch (e) { return ""; } },
    bolumPaylas: no => { try { return CK.bolumPaylas(no); } catch (e) { return null; } },
    katman: () => { try { return CK._test.katmanSayisi(); } catch (e) { return 0; } },
    parcacik: kap => { try { const p = CK.parcacik(kap, { adet: 36 }); setTimeout(() => { try { p.dur(); } catch (e) { /* yok */ } }, 1800); } catch (e) { /* yok */ } },
    sesEsle: b => { try { if (!!CK.ayar("ses") !== !!b) CK.ayarla("ses", !!b); } catch (e) { /* yok */ } },
    ilerleme
  });
  // iki sistem tek ayara bağlanır: oyunun ses ayarı kapalıysa çekirdek de kapalı olur
  try { if (!!CK.ayar("ses") !== !!S().ses) CK.ayarla("ses", !!S().ses); } catch (e) { /* yok */ }
  try { IC.susDegisti(CK.susTakililar()); } catch (e) { /* yok */ }
})();
