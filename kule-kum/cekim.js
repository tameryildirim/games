"use strict";
// Kule Kum · ortak "çekicilik" çekirdeği (/cekicilik/cekicilik.js) bağlantısı. Çekirdeğe DOKUNMAZ; yalnız kur() seçeneklerini verir.
// Yeni veri çekirdeğin kendi anahtarında ("kule-kum-cekim-v1") durur; eski kayıt ("kule-kum-v1") silinmez/ezilmez.
// Tek sistem: taş dokuları + gökyüzü temaları + maskot süsleri = çekirdeğin "süsler"i (⭐ ile açılır). Atölye yalnız 4 oyun içi geliştirmeyi tutar.
// Tek seri sayacı: çekirdeğin günlük serisi. Eski P.gun.seri yalnızca içeride durur, ekranda gösterilmez (ilk açılışta çekirdeğe aktarılır).
const KK_CK = (function () {
  const K = window.KULE;
  const ANAHTAR = "kule-kum-cekim-v1";
  let ic = null, hazir = false;
  const tt = (k, v) => t(k, v);
  const C = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);

  const BOLGE = [["🏜️", "#e0a64a", "#fff1cf,#f2c96e"], ["🧱", "#d2674a", "#ffe3d6,#e88a68"], ["🌑", "#7d8798", "#e4e9f1,#8892a2"], ["🌄", "#e0687a", "#ffe1d0,#e0687a"], ["🌃", "#6a63d8", "#cfd6ff,#3a2a6a"],
    ["💨", "#58b9c8", "#dff8fb,#74c2f2"], ["🌪️", "#b8793a", "#f6dfb8,#b8793a"], ["🌌", "#3f6fd8", "#d2e2ff,#141c4c"], ["☁️", "#7fb2e8", "#f2f8ff,#8ccff5"], ["⭐", "#e0b83a", "#fff6c8,#33427f"]];
  const SET = [["yapi", "🏛️", [["piramit", "🔺"], ["kule", "🗼"], ["kopru", "🌉"], ["kale", "🏰"], ["pagoda", "🏯"]]],
    ["alet", "🧰", [["vinc", "🏗️"], ["cekic", "🔨"], ["cetvel", "📏"], ["eldiven", "🧤"], ["canta", "🧰"]]],
    ["col", "🌵", [["kaktus", "🌵"], ["deve", "🐪"], ["akrep", "🦂"], ["kertenkele", "🦎"], ["vaha", "🌴"]]]];
  // bilgi kartı: id → [beceri, doğru seçenek, simge]
  const KART = { denge: ["uzamsal", 0, "◆"], taban: ["uzamsal", 1, "🔺"], agir: ["uzamsal", 0, "🌑"], buz: ["mantik", 0, "🧊"], ruzgar: ["oruntu", 1, "💨"], deprem: ["planlama", 0, "🌋"], risk: ["planlama", 1, "⚖️"], hiza: ["uzamsal", 0, "🎯"] };
  const OZEL_ROZET = [["ilk", "🏗️"], ["kat10", "🔟"], ["kat25", "🏢"], ["kat50", "🏙️"], ["kat75", "☁️"], ["komb5", "✋"], ["komb10", "🩺"], ["kazan1000", "💰"], ["deprem", "🌋"], ["turler", "🧱"], ["kule100", "🏛️"], ["toplam10k", "🤑"], ["cesur", "😎"]];
  const TAS_SIMGE = { kum: "🏖️", tugla: "🧱", bazalt: "🌑", altin: "🥇", neon: "💠" };
  const GOK_SIMGE = { gunduz: "☀️", gunbatimi: "🌇", gece: "🌙", col: "🌪️", aurora: "🌌" };
  const TAS_YILDIZ = { kum: 0, tugla: 6, bazalt: 14, altin: 28, neon: 45 };
  const GOK_YILDIZ = { gunduz: 0, gunbatimi: 8, gece: 16, col: 30, aurora: 42 };

  const P = () => ic.P();
  const sahip = (tur, id) => { const p = P(); return !!(p.sahip && p.sahip[tur] && p.sahip[tur][id]); };

  // ---- ilerleme: biten her kule (≥5 kat, normal kip) bir bölümdür
  function ilerleme() {
    const p = P(), y = {}; let top = 0;
    const n = Math.min(p.bol, 3000), basla = p.bol - n;
    for (let i = 1; i <= n; i++) { const no = basla + i, c = p.yld.charAt(no - 1), d = c === "" ? 1 : Math.max(0, Math.min(3, +c)); y[no] = d; top += d; }
    for (let i = 0; i < basla; i++) { const c = p.yld.charAt(i); top += c === "" ? 1 : Math.max(0, Math.min(3, +c)); }
    return { seviye: p.bol + 1, yildizlar: y, toplamYildiz: top };
  }

  // ---- eski seriyi çekirdeğe bir kez aktar (çekirdek verisi henüz yoksa)
  function seriTohumla() {
    try {
      const dp = ic.depo || localStorage;
      if (dp.getItem(ANAHTAR) != null) return false;
      const g = P().gun;
      if (!g || !(g.seri > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(g.son || "")) return false;
      const [y, m, d] = g.son.split("-").map(Number), o = { v: 1, gunluk: {} }, z = n => (n < 10 ? "0" : "") + n;
      for (let i = 0; i < Math.min(g.seri, 400); i++) {
        const dt = new Date(Date.UTC(y, m - 1, d - i));
        o.gunluk[dt.getUTCFullYear() + "-" + z(dt.getUTCMonth() + 1) + "-" + z(dt.getUTCDate())] = { yildiz: 1, ipucu: 0, hamle: 0, sure: 0, deneme: 1 };
      }
      dp.setItem(ANAHTAR, JSON.stringify(o));
      return true;
    } catch (e) { return false; }
  }

  function susListesi() {
    const l = [];
    Object.keys(TAS_YILDIZ).forEach(id => l.push({ id: "tas-" + id, yuva: "tas", ad: () => tt("tas_" + id), emoji: TAS_SIMGE[id], fiyat: sahip("tas", id) ? 0 : TAS_YILDIZ[id] }));
    Object.keys(GOK_YILDIZ).forEach(id => l.push({ id: "gok-" + id, yuva: "gok", ad: () => tt("gok_" + id), emoji: GOK_SIMGE[id], fiyat: sahip("gok", id) ? 0 : GOK_YILDIZ[id] }));
    [["baret", "bas", "⛑️", 10], ["silindir", "bas", "🎩", 60], ["gozluk", "yuz", "🕶️", 20], ["atki", "boyun", "🧣", 25]].forEach(([id, yuva, emoji, fiyat]) => l.push({ id: "s-" + id, yuva, ad: () => tt("s_" + id), emoji, fiyat }));
    return l;
  }

  // çekirdeğin takılı süslerini oyun kaydına yansıt (kule-kum-v1 geri uyumlu kalır)
  function susAyarla(tk) {
    tk = tk || {}; const p = P(), c = C();
    p.tas = tk.tas ? tk.tas.id.slice(4) : "kum";
    p.gok = tk.gok ? tk.gok.id.slice(4) : "gunduz";
    try { const acik = c.durum().sus.acik; acik.forEach(id => { const m = /^(tas|gok)-(\w+)$/.exec(id); if (m && p.sahip[m[1]]) p.sahip[m[1]][m[2]] = 1; }); } catch (e) {}
    ic.kaydet(); if (ic.stilYenile) ic.stilYenile();
  }

  function migrasyon() {
    const c = C(), p = P(); let d;
    try { d = c.durum(); } catch (e) { return; }
    const acik = d.sus.acik, ilk = !d.sus.takili.tas, ilkG = !d.sus.takili.gok, tas0 = p.tas, gok0 = p.gok;   // susTak() her çağrıda susAyarla() tetikler (p.tas ezilir): seçimler önce saklanır
    ["tas", "gok"].forEach(tur => { const vars = tur === "tas" ? "kum" : "gunduz"; const l = Object.keys(p.sahip[tur] || {}).concat([vars]); l.forEach(id => { if (!acik.includes(tur + "-" + id)) c.susTak(tur + "-" + id); }); });
    if (ilk) c.susTak("tas-" + tas0);
    if (ilkG) c.susTak("gok-" + gok0);
    // eski "az hareket" tercihi (P.az) bir kez çekirdeğe taşınır; sonra tek ayar çekirdektekidir
    if (p.az === "on" && !d.ayar.azHareket && !d.sayac.azTasindi) { c.ayarla("azHareket", true); c.olay("azTasindi"); }
    susAyarla(c.susTakililar());
  }

  function kur(ic_) {
    ic = ic_;
    const c = C();
    if (!c || !K) return false;
    seriTohumla();
    const bolgeler = BOLGE.map((b, i) => ({ ad: () => tt("bg" + i), simge: b[0], renk: b[1], zemin: "linear-gradient(180deg," + b[2] + ")" }));
    const album = { setler: SET.map(([id, simge, ogeler]) => ({ id, simge, ad: () => tt("s_" + id), odul: { tur: "kum", miktar: 200 }, ogeler: ogeler.map(([o, emoji]) => ({ id: o, ad: () => tt("a_" + o), emoji })) })) };
    const rozetler = OZEL_ROZET.map(([id, simge]) => ({ id, simge, ad: () => tt("r_" + id), aciklama: () => tt("r_" + id + "_a"), kosul: () => !!P().rozet[id] }))
      .concat([{ id: "seri3", simge: "🔥", sayac: "seri", hedef: 3 }, { id: "seri7", simge: "🔥", sayac: "seri", hedef: 7 }, { id: "bolum10", simge: "🗼", sayac: "bolum", hedef: 10 }, { id: "bolum50", simge: "🏙️", sayac: "bolum", hedef: 50 },
        { id: "sandik3", simge: "🎁", sayac: "sandik", hedef: 3 }, { id: "set1", simge: "📔", sayac: "set", hedef: 1 }, { id: "kart8", simge: "💡", sayac: "kart", hedef: 8 }, { id: "bolge1", simge: "🗺️", sayac: "bolge", hedef: 1 }]);
    const kartlar = Object.keys(KART).map(id => ({ id, mekanik: id, simge: KART[id][2], beceri: KART[id][0], baslik: () => tt("k_" + id + "_t"), metin: () => tt("k_" + id + "_m"), hayat: () => tt("k_" + id + "_h"),
      soru: { metin: () => tt("k_" + id + "_q"), secenekler: [0, 1, 2].map(i => () => tt("k_" + id + "_" + i)), dogru: KART[id][1] } }));
    c.kur({
      oyun: "kule-kum", depo: ic.depo, tarih: ic.tarih, ad: "ad", simge: "🗼", anaKayit: "kule-kum-v1", anaSayfa: false,
      dil: () => dilKodu(), t: (k, v) => tt(k, v),
      ilerleme, toplamBolum: 200,
      odul: (tur, m) => { if (tur === "kum") { const p = P(); p.kum = Math.min(1e9, p.kum + m); ic.kaydet(); } },
      odulTurleri: { kum: { simge: "⛁", ad: () => tt("kum") } },
      bolumAc: (no, o) => { o = o || {}; try { c.kapat(); } catch (e) {} ic.oyna(no, o.misafir ? "misafir" : no === P().bol + 1 ? "normal" : "tekrar"); },
      gunlukBaslat: b => { if (!b || !b.anahtar) return; try { c.kapat(); } catch (e) {} ic.oyna(b.no || 1, "gunluk", b); },
      bolgeler, bolgeOdul: { tur: "kum", miktar: 500 },
      sandik: { odul: i => ({ tur: "kum", miktar: 100 + 20 * Math.min(i, 10) }) },
      album, rozetler, varsayilanRozetler: false,
      yuvalar: [{ id: "tas", ad: () => tt("y_tas"), konum: "tas" }, { id: "gok", ad: () => tt("y_gok"), konum: "gok" }, { id: "bas", ad: () => tt("y_bas"), konum: "bas" }, { id: "yuz", ad: () => tt("y_yuz"), konum: "yuz" }, { id: "boyun", ad: () => tt("y_boyun"), konum: "boyun" }],
      susler: susListesi(), susDegisti: susAyarla,
      bilgiKartlari: kartlar, beceriAgirlik: { uzamsal: 2, planlama: 1, oruntu: 1 },
      maskot: { ad: "Kumi" },
      sesAyari: { oku: () => P().ses, yaz: b => { P().ses = !!b; ic.kaydet(); } },
      ayarDegisti: (ad, v) => { if (ic.ayarDegisti) ic.ayarDegisti(ad, v); },
    });
    hazir = true;
    migrasyon();
    return true;
  }

  const gec = f => { try { return hazir ? f(C()) : undefined; } catch (e) { return undefined; } };
  // oyun bitti: {kip: normal|tekrar|misafir|gunluk, no, yildiz, kat, sure, anahtar, bilgi}
  function bitti(b) {
    gec(c => {
      if (b.kip === "gunluk") c.olay("bolumBitti", { no: b.no || 1, yildiz: Math.max(1, b.yildiz), ipucu: 0, hamle: b.kat, sure: b.sure, gunluk: b.anahtar || true });
      else if (b.yildiz > 0) { const v = { no: b.no, yildiz: b.yildiz, ipucu: 0, hamle: b.kat, sure: b.sure }; if (b.kip === "misafir") v.misafir = true; c.olay("bolumBitti", v); }
      else c.olay("tekrar", {});
      c.yenile();
    });
  }
  function mekanik(id) { gec(c => c.olay("mekanik", { id })); }
  function sayac(ad) { const d = gec(c => c.durum()); return d && d.sayac ? (d.sayac[ad] || 0) : 0; }
  return {
    kur, bitti, mekanik, ilerleme, seriTohumla, susListesi, susAyarla, migrasyon, BOLGE, SET, KART, OZEL_ROZET,
    ac: (e, s) => gec(c => c.ac(e, s)), bekle: b => gec(c => c.bekle(b)), seri: () => (gec(c => c.seri()) || { uzunluk: 0 }), sayac, olay: (a, v) => gec(c => c.olay(a, v)),
    dilDegisti: () => gec(c => c.dilDegisti()), dugme: (e, s) => gec(c => c.dugme(e, s)), maskot: (b, i) => gec(c => c.maskot(b, i)), get hazir() { return hazir; },
  };
})();
window.KK_CK = KK_CK;
