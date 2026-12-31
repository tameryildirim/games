"use strict";
// Üç Saniye · çekicilik bağlantısı: ortak çekirdek (/cekicilik/cekicilik.js) burada oyuna bağlanır.
// "Bölüm" = bitirilen her oyun (koşu): yıldızı puandan gelir (mantik.yildizHesapla), bölge = 20 oyun.
// Kayıt kuralı: çekirdek verisi yalnız uc-saniye-cekim-v1'e yazılır. Oyunun kendi günlük/seri/rozet sistemi (uc-saniye-v1) TEK kaynaktır:
// çekirdeğin günlük sekmesi hiç açılmaz, günlük seri sayaçları çekirdeğe verilmez (tek seri sayacı kalır).
const ucCekim = (() => {
  const C = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);
  const tk = (k, v) => UCDil.t(k, v);
  const BOLGE_GORUNUM = [["🏘️", "#5b8def", "#e8f0ff"], ["🎨", "#e8453c", "#ffeceb"], ["🔷", "#3fbf5a", "#eaf8ee"], ["🪞", "#a45be8", "#f3eaff"], ["⚡", "#d9a400", "#fff7d6"], ["🗼", "#ff7a1a", "#fff0e0"]];
  const OGE_EMOJI = { r0: "🔴", r1: "🔵", r2: "🟢", r3: "🟡", r4: "🟣", s0: "⚪", s1: "🟦", s2: "🔺", s3: "🔶", s4: "⏱️" };
  const SUS = [["sapka1", "sapka", "🎩", 6], ["sapka2", "sapka", "👑", 18], ["gozluk1", "gozluk", "🕶️", 8], ["gozluk2", "gozluk", "🤩", 20], ["fular1", "fular", "🧣", 10], ["fular2", "fular", "🏅", 24]];
  const KART = [["refleks", "refleks", "⚡", "refleks"], ["bellek", "kurallar", "🧠", "mantik"], ["parite", "parite", "🔢", "mantik"], ["ayna", "ayna", "🪞", "oruntu"], ["hata", "hata", "🌱", "refleks"], ["goz", "goz", "👀", "refleks"]];
  const KART_DOGRU = [0, 0, 1, 0, 1, 1];
  const BECERILER = ["mantik", "oruntu", { id: "refleks", simge: "⚡", ad: "cek.refleks" }];
  let hazir = false, g = null, esitleme = false;

  function kur(ctx) {
    g = ctx;
    const K = C();
    if (!K || hazir) return !!K;
    const S = () => g.kayit();
    try {
      K.kur({
        oyun: "uc-saniye", ad: "ad", simge: "⏱️",
        dil: () => UCDil.kod(), t: (k, v) => tk(k, v),
        anaKayit: "uc-saniye-v1",
        anaSayfa: false,            // oyunun kendi 🏠 düğmesi var
        otomatikBildir: true, zamanlayici: true, baglanti: true,
        ilerleme: () => {
          const y = S().yil || "", yildizlar = {}; let top = 0;
          for (let i = 0; i < y.length; i++) { const v = +y[i]; yildizlar[i + 1] = v; top += v; }
          return { seviye: y.length + 1, yildizlar, toplamYildiz: top };
        },
        odulTurleri: { parilti: { simge: "✨", ad: "cek.parilti" } },
        odul: () => {},              // oyunda para birimi yok: ödüller süs, albüm parçası ve parıltıdır
        bolumAc: (no, bilgi) => g.bolumAc(no, bilgi || {}),
        bolgeler: BOLGE_GORUNUM.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: { tur: "parilti", miktar: 2 + i } })),
        sandik: { esikler: [10, 25, 45], odul: i => ({ tur: "parilti", miktar: 1 + (i % 3) }) },
        album: { setler: [
          { id: "renk", ad: "cek.set.renk", simge: "💎", odul: { sus: "gozluk1" }, ogeler: ["r0", "r1", "r2", "r3", "r4"].map(id => ({ id, ad: "cek.oge." + id, emoji: OGE_EMOJI[id] })) },
          { id: "sekil", ad: "cek.set.sekil", simge: "🔷", odul: { sus: "fular1" }, ogeler: ["s0", "s1", "s2", "s3", "s4"].map(id => ({ id, ad: "cek.oge." + id, emoji: OGE_EMOJI[id] })) }
        ] },
        rozetler: g.rozetIdleri.map(id => ({
          id: "uc-" + id, simge: g.rozetSimge[id] || "🏅",
          ad: dil => UCDil.t("rozetAd." + id, null, dil), aciklama: dil => UCDil.t("rozetAlt." + id, null, dil),
          kosul: () => !!(S().rozet && S().rozet[id])
        })).concat([
          { id: "ck-sandik1", simge: "🎁", sayac: "sandik", hedef: 1 }, { id: "ck-set1", simge: "📔", sayac: "set", hedef: 1 },
          { id: "ck-kart3", simge: "💡", sayac: "kart", hedef: 3 }, { id: "ck-bolge1", simge: "🗺️", sayac: "bolge", hedef: 1 }
        ]),
        varsayilanRozetler: false,
        yuvalar: ["sapka", "gozluk", "fular"].map(id => ({ id, ad: "cek.yuva." + id, konum: id === "sapka" ? "bas" : id === "gozluk" ? "yuz" : "boyun" })),
        susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
        bilgiKartlari: KART.map(([id, mekanik, simge, beceri], i) => ({
          id, mekanik, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
          soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
        })),
        beceriler: BECERILER, beceriAgirlik: { mantik: 2, oruntu: 1, refleks: 2 },
        maskot: { ad: "cek.maskot" },
        sesAyari: { oku: () => !!S().ay.ses, yaz: b => g.sesYaz(!!b) },
        sesCal: tur => g.sesCal(tur),
        ayarDegisti: (ad, deger) => { if (esitleme) return; esitleme = true; try { g.ayarDegisti(ad, deger); } finally { esitleme = false; } },
        susDegisti: t => g.susDegisti(t),
        harita: true, albumAraligi: 5, toplamBolum: 1000
      });
      hazir = true;
    } catch (e) { hazir = false; if (typeof console !== "undefined") console.error("Cekicilik kurulamadı", e); }
    return hazir;
  }
  const hazirMi = () => hazir;
  const olay = (ad, v) => { const K = C(); if (!hazir || !K) return []; try { return K.olay(ad, v) || []; } catch (e) { return []; } };
  return { kur, hazirMi, olay, KART, BECERILER, SUS, BOLGE_GORUNUM, OGE_EMOJI };
})();
