"use strict";
// Zincir Reaksiyon · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Kurallar: zincir-reaksiyon-v1 çekirdekçe ASLA yazılmaz (anaKayit); çekirdek verisi yalnız "zincir-reaksiyon-cekim-v1" anahtarında.
// Bölge = bölge (20 seviye), albüm = patlayıcılar + havai fişekler, süs = güvenlik ekipmanı, günlük = günün bulmacası.
// Günlük/seri: oyunun kendi gün serisi YOKTUR; tek gün-serisi sayacı çekirdeğinki (günün bulmacası sekmesi) ve ortak/seri.js.
var ZincirCekim = (() => {
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  const KART_DOGRU = { zincir: 1, canta: 0, dinamit: 0, yag: 0, tuz: 2, roket: 1, sira: 1 };
  const KART_SIMGE = { zincir: "⛓️", canta: "🎒", dinamit: "🧨", yag: "🛢️", tuz: "🧂", roket: "🚀", sira: "⏱️" };
  const KART_BECERI = { zincir: "mantik", canta: "planlama", dinamit: "uzamsal", yag: "oruntu", tuz: "mantik", roket: "uzamsal", sira: "planlama" };
  const BOLGE_SIMGE = ["🔧", "🪨", "⚓", "🌾", "🎆", "💎", "🌲", "🏜️", "❄️", "🌋"];
  const BOLGE_TON = [25, 200, 205, 90, 320, 260, 130, 40, 195, 8];
  const GUNLUK_BANT = [150, 8, 30, 70, 120, 220, 400];   // Paz, Pzt … Cmt: günün bulmacası seviye tabanı (+0–19)
  const OGE_PAT = [["p_bomba", "bomba", "💣"], ["p_dinamit", "dinamit", "🧨"], ["p_yag", "yag", "🛢️"], ["p_roket", "roket", "🚀"], ["p_tuz", "tuz", "🧂"], ["p_fitil", "fitil", "🧵"]];
  const OGE_SOV = [["s_peonya", "peonya", "🎆"], ["s_yildiz", "yildiz", "🎇"], ["s_kivilcim", "kivilcim", "✨"], ["s_gok", "gok", "💥"], ["s_alev", "alev", "🔥"], ["s_kutlama", "kutlama", "🎉"]];

  function kur(ic) {
    if (!C) return null;
    const t = ic.t;
    const romen = n => { const l = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [d, r] of l) while (n >= d) { s += r; n -= d; } return s; };
    const bolgeAd = i => () => t("bolge" + (i % 10)) + " " + romen(Math.floor(i / 10) + 1);

    // ---- bölge sahnesi: bölgeye göre tonlanan siluet + kıvılcımlar (çekirdek tuvali verir)
    const sahne = i => (c, w, h, tm) => {
      const hu = BOLGE_TON[i % 10], r = C.saf.rastgele(C.saf.tohum("zincir-bolge" + i));
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "hsl(" + hu + ",40%,10%)"); g.addColorStop(1, "hsl(" + hu + ",45%,26%)");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      let x = 0;
      while (x < w) {
        const bw = w * (.06 + .07 * r()), bh = h * (.18 + .38 * r());
        c.fillStyle = "hsl(" + hu + ",30%," + (6 + 5 * r()) + "%)"; c.fillRect(x, h - bh, bw, bh);
        if (r() < .4) { c.fillStyle = "hsl(" + hu + ",30%,14%)"; c.fillRect(x + bw * .35, h - bh - h * .08, bw * .2, h * .08); }
        x += bw + 1;
      }
      for (let k = 0; k < 22; k++) {
        const fy = (r() * h - (tm || 0) * 22 + h * 3) % h, fx = r() * w;
        c.fillStyle = r() < .5 ? "rgba(255,176,46,.8)" : "rgba(255,106,46,.7)"; c.fillRect(fx, fy, 2, 2);
      }
    };

    // ---- ilerleme (salt okunur): oynanacak seviye = S.max
    const ilerleme = () => {
      const S = ic.S(), y = {}; let T = 0;
      Object.keys(S.yildiz || {}).forEach(n => { const v = Math.max(0, Math.min(3, Number(S.yildiz[n]) || 0)); if (v > 0) { y[n] = v; T += v; } });
      return { seviye: Math.max(1, Math.min(1000, Math.floor(Number(S.max)) || 1)), yildizlar: y, toplamYildiz: T };
    };

    // ---- albüm
    const album = { setler: [
      { id: "patlayici", ad: "set_patlayici", simge: "🧨", odul: { sus: "gozluk1" }, ogeler: OGE_PAT.map(([id, k, e]) => ({ id, ad: "oge_" + k, emoji: e })) },
      { id: "sov", ad: "set_sov", simge: "🎆", odul: { sus: "atki1" }, ogeler: OGE_SOV.map(([id, k, e]) => ({ id, ad: "oge_" + k, emoji: e })) },
    ] };

    // ---- rozetler (çekirdeğin 18 varsayılan rozetine ek)
    const R = (id, simge, sayac, hedef) => ({ id, simge, sayac, hedef, ad: "r_" + id, aciklama: "ra_" + id });
    const rozetler = [R("pat100", "💥", "patlayan", 100), R("pat1000", "🎆", "patlayan", 1000), R("zincir6", "⛓️", "zincir6", 5), R("zincir10", "🌋", "zincir10", 1), R("tekAtis", "🎯", "tekAtis", 25),
      R("dinamit", "🧨", "dinamit", 10), R("yag", "🛢️", "yag", 10), R("tuz", "🧂", "tuz", 10), R("roket", "🚀", "roket", 10), R("kusursuz5", "🏆", "kusursuz5", 1)];

    // ---- süsler: güvenlik ekipmanı
    const yuvalar = [{ id: "sapka", ad: "yuva_sapka", konum: "bas" }, { id: "gozluk", ad: "yuva_gozluk", konum: "yuz" }, { id: "boyun", ad: "yuva_boyun", konum: "boyun" }];
    const susler = [["kask1", "sapka", "⛑️", 6], ["kask2", "sapka", "👷", 18], ["gozluk1", "gozluk", "🥽", 8], ["gozluk2", "gozluk", "😎", 20], ["atki1", "boyun", "🧣", 10], ["madalya", "boyun", "🏅", 24]]
      .map(([id, yuva, emoji, fiyat]) => ({ id, yuva, emoji, fiyat, ad: "sus_" + id }));

    // ---- bilgi kartları: kavramlar + mini soru
    const kartlar = Object.keys(KART_DOGRU).map(id => ({
      id: "k-" + id, mekanik: id, simge: KART_SIMGE[id], baslik: "k_" + id + "_b", metin: "k_" + id + "_m", hayat: "k_" + id + "_h", beceri: KART_BECERI[id],
      soru: { metin: "k_" + id + "_q", secenekler: ["k_" + id + "_o0", "k_" + id + "_o1", "k_" + id + "_o2"], dogru: KART_DOGRU[id] },
    }));

    const bolgeler = Array.from({ length: 50 }, (_, i) => ({ ad: bolgeAd(i), simge: BOLGE_SIMGE[i % 10], renk: "hsl(" + BOLGE_TON[i % 10] + ",60%,58%)",
      zemin: "linear-gradient(160deg,hsl(" + BOLGE_TON[i % 10] + ",40%,16%),hsl(" + BOLGE_TON[i % 10] + ",38%,30%))", sahne: sahne(i) }));

    let hazir = false;
    try {
      C.kur({
        oyun: "zincir-reaksiyon", ad: () => t("ad"), simge: "💥", anaKayit: "zincir-reaksiyon-v1", anaSayfa: false,
        dil: () => ic.dil(), t: (k, v) => t(k, v),
        ilerleme,
        odul: () => {}, bolumAc: (no, s) => ic.bolumAc(no, s || {}),
        gunlukBaslat: b => { const no = Math.min(1000, b.no + Math.floor(b.r() * 20)); ic.basla(no, { mod: "gunluk", gunluk: b.anahtar, ek: b.tohum }); },
        toplamBolum: 1000, albumAraligi: 20, sandikAlbum: true, gunlukBant: GUNLUK_BANT,
        bolgeler, sandik: { esikler: [10, 25, 45, 70, 100, 135] },
        album, rozetler, yuvalar, susler,
        bilgiKartlari: kartlar, beceriler: ["mantik", "planlama", "uzamsal", "oruntu"], beceriAgirlik: { mantik: 2, planlama: 2, uzamsal: 1 },
        maskot: { ad: "maskotAd" },
        sesAyari: { oku: () => !!ic.S().ses, yaz: b => { ic.S().ses = !!b; ic.kaydet(); } },
        sesCal: tur => ic.sesCal(tur),
        ayarDegisti: () => ic.ayarUygula(),
      });
      hazir = true;
    } catch (e) { hazir = false; window.zincirCekimHata = String((e && e.stack) || e); }
    if (!hazir) return null;

    // ---- olaylar (oyun kaydını ÖNCE yazar, sonra buraya bildirir)
    // s: { yildiz, ipucu, ates, sure, tur (zincir turu), patlayan, kusursuz }
    function bolumBitti(L, G, mod, gunluk, s) {
      const k = [];
      const gunlukAnahtar = mod === "gunluk" ? gunluk : undefined;
      k.push(...C.olay("bolumBitti", { no: L.n, yildiz: s.yildiz, ipucu: s.ipucu, hamle: s.ates, sure: s.sure, gunluk: gunlukAnahtar, misafir: mod === "misafir" }));
      if (mod === "normal" || mod === "tekrar") {
        C.olay("patlayan", { miktar: s.patlayan });
        if (s.tur >= 6) C.olay("zincir6");
        if (s.tur >= 10) C.olay("zincir10");
        if (s.yildiz === 3) C.olay("tekAtis");
        ["dinamit", "yag", "tuz", "roket"].forEach(m => { if (L.zemin.some(o => o.t === m) || L.canta.some(o => o.t === m)) C.olay(m); });
        if (s.kusursuz === 5) C.olay("kusursuz5");
      }
      return k;
    }
    // seviye başında: bilgi kartları (çekirdek her birini ilk kez gösterir)
    function kartlariTetikle(L) {
      C.olay("mekanik", { id: "zincir" });
      if (L.canta.length) C.olay("mekanik", { id: "canta" });
      ["dinamit", "yag", "tuz", "roket"].forEach(m => { if (L.zemin.some(o => o.t === m) || L.canta.some(o => o.t === m)) C.olay("mekanik", { id: m }); });
    }
    return {
      C, bolumBitti, kartlariTetikle,
      siraKarti: () => C.olay("mekanik", { id: "sira" }),
      tekrar: () => C.olay("tekrar"),
      ipucu: () => C.olay("ipucu"),
      bekle: b => C.bekle(!!b),
      dugme: (e, sec) => C.dugme(e, sec),
      paylas: no => C.bolumPaylas(no),
      dilDegisti: () => C.dilDegisti(),
      yeniSayisi: () => C.yeniSayisi(),
    };
  }
  return { kur, GUNLUK_BANT, KART_DOGRU };
})();
