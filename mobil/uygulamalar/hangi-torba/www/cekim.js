"use strict";
// Hangi Torba · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm, rozetler, süsler + maskot, günün turu/seri/paylaşım/bağlantı,
// bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "hangi-torba-cekim-v1"e yazar. Oyunun kaydı "hangi-torba-v1"e bu dosya HİÇ yazmaz (game.js yazar).
(function () {
  const IC = window.HTIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const S = () => IC.S();
  const BOLGE = [["🧺", "#f472b6", "#ffe9f3"], ["🎨", "#5b8def", "#e8f0ff"], ["🌫️", "#9aa7b8", "#eef2f6"], ["🕳️", "#e8a23c", "#fff3df"], ["🚪", "#a45be8", "#f3eaff"], ["🗼", "#ffd166", "#fff8e0"]];
  const KART = [["oran", "⚖️", "olasilik"], ["kanit", "🔎", "mantik"], ["orneklem", "📊", "olasilik"], ["yanilgi", "🎭", "karar"], ["esik", "🚩", "karar"], ["iadesiz", "⛔", "olasilik"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 2];
  const rozet = (id, simge, o) => Object.assign({ id: "ht-" + id, simge, ad: dil => HTDil.t("rozetAd." + id, null, dil), aciklama: dil => HTDil.t("rozetAlt." + id, null, dil) }, o);
  const ROZETLER = [
    rozet("d50", "🎒", { sayac: "dogru", hedef: 50 }), rozet("d500", "🧿", { sayac: "dogru", hedef: 500 }),
    rozet("tam10", "🚩", { sayac: "tamZaman", hedef: 10 }), rozet("tam100", "🎯", { sayac: "tamZaman", hedef: 100 }),
    rozet("seri4", "🔗", { kosul: () => S().enSeri >= 4 }), rozet("seri8", "🌠", { kosul: () => S().enSeri >= 8 }),
    rozet("cesur", "⚡", { sayac: "erken", hedef: 10 }), rozet("tuzak", "⚠", { sayac: "tuzakKacti", hedef: 15 }),
    rozet("sabirli", "🐢", { sayac: "hatasiz", hedef: 10 }), rozet("iadesiz", "⛔", { sayac: "iadesiz", hedef: 20 }),
    rozet("dort", "🚪", { sayac: "dort", hedef: 20 }), rozet("kusursuz", "💎", { sayac: "kusursuz", hedef: 3 }),
    rozet("altin10", "🏁", { kosul: () => Object.keys(S().ab).length >= 10 }),
    rozet("usta", "🧠", { kosul: () => S().usta.length >= 10 && HT.ortalama(S().usta) >= 90 }),
    rozet("sonsuz", "♾️", { kosul: () => S().enSonsuz >= 20 })
  ];
  function ilerleme() {
    const y = S().y; let top = 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, S().max)), yildizlar: y, toplamYildiz: top };
  }
  const KUR = {
    oyun: "hangi-torba", ad: "ad", simge: "🎒",
    anaKayit: "hangi-torba-v1", anaSayfa: false,           // oyunun kendi 🏠 düğmesi var
    dil: () => HTDil.kod(), t: (k, v) => HTDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true,
    ilerleme,
    odulTurleri: { kristal: { simge: "🔮", ad: "cek.kristal" } },
    odul: (tur, miktar) => { if (tur === "kristal") { S().kristal = Math.min(1e7, (S().kristal || 0) + (Number(miktar) || 0)); IC.kaydet(); } },
    bolumAc: (no, o) => IC.bolumAc(no, o),
    gunlukBaslat: b => IC.gunlukBaslat(b),
    gunlukBant: [70, 8, 22, 35, 52, 85, 105],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "kristal", miktar: 2 + i } })),
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "kristal", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "bilye", ad: "cek.set.bilye", simge: "🔮", odul: { sus: "gozluk1" }, ogeler: ["🔴", "🔵", "🟡", "🟢", "🟣", "⚪"].map((e, i) => ({ id: "b" + i, ad: "cek.oge.b" + i, emoji: e })) },
      { id: "olasilik", ad: "cek.set.olasilik", simge: "🎲", odul: { sus: "fular1" }, ogeler: ["🎲", "🪙", "🎯", "⚖️", "📊", "🃏"].map((e, i) => ({ id: "o" + i, ad: "cek.oge.o" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER, varsayilanRozetler: true,
    yuvalar: [{ id: "sapka", ad: "cek.yuva.sapka", konum: "bas" }, { id: "gozluk", ad: "cek.yuva.gozluk", konum: "yuz" }, { id: "fular", ad: "cek.yuva.fular", konum: "boyun" }],
    susler: [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🧐", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]]
      .map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["mantik", { id: "olasilik", simge: "🎲", ad: "cek.olasilik" }, { id: "karar", simge: "⚖️", ad: "cek.karar" }, "sabir"],
    beceriAgirlik: { olasilik: 3, mantik: 2, karar: 2, sabir: 1 },
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ay.ses, yaz: b => IC.sesYaz(!!b) },
    sesCal: tur => IC.sesCal(tur),
    ayarDegisti: (ad, deger) => IC.ayarDegisti(ad, deger),
    susDegisti: tak => IC.susDegisti(tak),
    harita: true
  };
  CK.kur(KUR);
  const KARE = { g: "🟩", s: "🟨", t: "🟧", k: "🟥" };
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
    },
    // paylaşım metni: YALNIZ ilk denemenin kaydından (S.gun); hangi torbanın doğru olduğu ya da bilye sırası paylaşılmaz
    paylasimMetni(anahtar) {
      const gun = S().gun, g = Object.prototype.hasOwnProperty.call(gun, anahtar) ? gun[anahtar] : null;
      if (!g || g.b !== 1) return null;
      return CK.paylasimMetni(anahtar) + "\n🎯 %" + g.y + " · " + g.p + (g.m ? " 🔍" : "") + "\n" + String(g.k).split("").map(c => KARE[c] || "").join("");
    },
    paylas(anahtar) {
      try { const m = IC.paylasimMetni(anahtar); if (m == null) return Promise.resolve("basarisiz"); return CK.paylas(m, CK.baglantiUret({ gun: anahtar })); }
      catch (e) { return Promise.resolve("basarisiz"); }
    }
  });
  // iki sistem tek ayara bağlanır: oyunun ses ayarı kapalıysa çekirdek de kapalı olur
  try { if (!!CK.ayar("ses") !== !!S().ay.ses) CK.ayarla("ses", !!S().ay.ses); } catch (e) {}
  try { CK.dilDegisti(); } catch (e) {}
})();
