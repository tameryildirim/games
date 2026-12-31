"use strict";
// Çift Parmak · çekicilik katmanı: ortak çekirdeğe (/cekicilik/) bağlanır (harita, yıldız/sandık, albüm, rozetler, süsler,
// günlük seri/bağlantı, bilgi kartları + beceri puanları, öğretmen/veli ekranı, mola/ayarlar). Ana kayıt (cift-parmak-v1)
// çekirdeğe verilmez; çekirdek kendi verisini "cift-parmak-cekim-v1" anahtarında tutar. game.js'ten SONRA yüklenir.
(function () {
  const D = window.CIFT;
  if (!D || typeof Cekicilik === "undefined") return;   // çekirdek yoksa oyun yalın hâliyle çalışır
  const CK = Cekicilik, K = D.K, B = D.B, S = () => D.S(), t = (k, v) => D.t(k, v);
  const TOPLAM_BOLUM = 100;

  const BOLGELER = [
    { ad: "z1", simge: "🙌", renk: "#1f8a7a", zemin: "#0e2a2a", odul: { tur: "yildiz", miktar: 2 } },
    { ad: "z2", simge: "🥁", renk: "#ffb347", zemin: "#2e2210", odul: { sus: "gozluk" } },
    { ad: "z3", simge: "🌃", renk: "#c58cff", zemin: "#1a1240", odul: { tur: "yildiz", miktar: 3 } },
    { ad: "z4", simge: "🌵", renk: "#ff7a3a", zemin: "#2a1a14", odul: { sus: "saat" } },
    { ad: "z5", simge: "🎪", renk: "#ffd23f", zemin: "#1a2662", odul: { sus: "tac" } }
  ];
  const PARMAK = ["👆", "✌️", "🤞", "🤟", "🖖", "🤙"], RITIM = ["🥁", "🎹", "🎸", "🎺", "🎻", "🔔"];
  const SET1 = PARMAK.map((emoji, i) => ({ id: "p" + (i + 1), ad: "a_e" + (i + 1), emoji }));
  const SET2 = RITIM.map((emoji, i) => ({ id: "r" + (i + 1), ad: "a_e" + (i + 7), emoji }));

  const ROZET_SIMGE = { ilk: "🥇", uyum20: "🙌", zincir50: "🔥", temiz: "💎", tuzak20: "🛑", diken5: "🌵", ters: "🔄", ayna: "🪞", usta: "🏆", antrenor: "🎓" };
  const ROZETLER = D.ROZETLER.map(k => ({
    id: "cp-" + k, simge: ROZET_SIMGE[k], ad: () => t("r_" + k) + " — " + t("rd_" + k),
    kosul: d => !!S().rozet[k] || (k === "zincir50" && S().istat.enIyiSeri >= 50) || (k === "uyum20" && S().istat.enIyiUyum >= 20) || (k === "tuzak20" && S().istat.tuzakKacin >= 20) || (k === "diken5" && S().istat.dikenTur >= 5)
  }));

  const KART = [["sol", "👈", "koordinasyon"], ["sag", "👉", "hiz"], ["uyum", "🙌", "koordinasyon"], ["tuzak", "🛑", "dikkat"], ["diken", "🌵", "dikkat"], ["uzun", "⏳", "sabir"], ["gezgin", "🧭", "dikkat"], ["ters", "🔄", "koordinasyon"]]
    .map(([id, simge, beceri]) => ({ id, mekanik: id, simge, baslik: "k_" + id + "_b", metin: "k_" + id + "_t", hayat: "k_" + id + "_h",
      soru: { metin: "k_" + id + "_q", secenekler: ["k_" + id + "_s0", "k_" + id + "_s1", "k_" + id + "_s2"], dogru: 1 }, beceri }));

  function beceriPuani(olay, veri) {
    const p = {};
    if (olay === "ciftBitti" && veri) {
      const d = (veri.tuzakKacin || 0) + (veri.dikenVar ? 5 : 0), k = (veri.uyum || 0) + (veri.tersVar ? 5 : 0), h = Math.floor((veri.isabet || 0) / 4);
      if (d > 0) p.dikkat = d; if (k > 0) p.koordinasyon = k; if (h > 0) p.hiz = h;
    } else if (olay === "kartDogru") { if (veri && veri.beceri) p[veri.beceri] = 3; }
    else if (olay === "tekrar") p.sabir = 1;
    return p;
  }
  const ses = tur => {
    const x = D.SFX; if (!x) return;
    try { (tur === "hata" ? x.hata : tur === "kazan" ? x.ok : tur === "sandik" ? x.rozet : tur === "ac" ? x.ok : x.tik)(); } catch (e) { /* ses yoksa sessiz */ }
  };

  // ---- game.js kancaları ----
  K.ilerleme = function () {
    const s = S(); let top = s.ekY;
    for (const k in s.kamp.y) top += s.kamp.y[k];
    return { seviye: s.kamp.s, yildizlar: s.kamp.y, toplamYildiz: top };
  };
  K.bolumAc = function (no, o) {
    o = o || {};
    no = Math.max(1, Math.min(TOPLAM_BOLUM, Math.floor(Number(no)) || 1));
    const s = S(), misafir = !!o.misafir && !o.tekrar;
    if (!misafir && no > s.kamp.s) no = Math.min(TOPLAM_BOLUM, s.kamp.s);
    CK.kapat();
    D.macKur("macera", { no, misafir });
  };
  K.gunlukBaslat = function (bilgi) {
    if (!bilgi || !bilgi.anahtar) return;
    const tohum = bilgi.tohum >>> 0, no = Math.max(1, Math.min(TOPLAM_BOLUM, Math.floor(Number(bilgi.no)) || 1));
    const kural = ["normal", "ayna", "ters"][Math.floor(B.rastgele(tohum)() * 3)];
    CK.kapat();
    D.macKur("gunluk", { no, tohum, gunKey: bilgi.anahtar, kural });
  };
  K.turBasla = function () { CK.bekle(true); };   // oyun sırasında bildirim/kutlama beklesin
  K.seri = () => CK.seri().uzunluk;
  K.macBitti = function (M, basari) {
    CK.bekle(false);
    const o = M.oz, E = D.E(), sure = Math.round((E ? E.t : 0) / 1000), dikenVar = M.plan.diken.length > 0, tersVar = !!M.plan.ters;
    if (M.mod === "macera" && basari) CK.olay("bolumBitti", { no: M.no, yildiz: M.yildiz, ipucu: 0, hamle: o.isabet, sure, misafir: !!M.misafir });
    else if (M.mod === "gunluk" && basari && M.gunKey) CK.olay("bolumBitti", { no: 0, yildiz: M.yildiz, ipucu: 0, hamle: o.isabet, sure, gunluk: M.gunKey });
    else if ((M.mod === "macera" || M.mod === "gunluk") && !basari) CK.olay("tekrar", {});
    CK.olay("ciftBitti", { miktar: 1, mod: M.mod, kazanildi: !!basari, uyum: o.uyum, isabet: o.isabet, hata: o.hata, enIyiSeri: o.enIyiSeri, tuzakKacin: E ? E.tuzakKacin || 0 : 0, dikenVar, tersVar });
    CK.yenile();   // oyun kaydındaki rozetler (rozetVer) şimdi çekirdekte denetlenir
    const kartlar = (CK.durum() || {}).kart || {};
    const yeni = ["sol", "sag"].concat(o.uyum > 0 ? ["uyum"] : [], M.plan.mekanikler || []).find(x => !kartlar[x]);   // bir turda en fazla bir yeni bilgi kartı
    if (yeni) CK.olay("mekanik", { id: yeni });
  };

  CK.kur({
    oyun: "cift-parmak", ad: () => t("baslik"), simge: "🙌", anaKayit: "cift-parmak-v1", anaSayfa: false,
    dil: () => D.dilKodu(), t: (k, v) => t(k, v),
    ilerleme: K.ilerleme,
    odul: (tur, miktar) => { if (tur === "yildiz") { const s = S(); s.ekY = Math.min(100000, s.ekY + miktar); D.kaydet(); } },
    odulTurleri: { yildiz: { simge: "⭐", ad: "yildizAd" } },
    bolumAc: K.bolumAc, gunlukBaslat: K.gunlukBaslat,
    gunlukBant: [45, 5, 15, 25, 40, 60, 80],
    toplamBolum: TOPLAM_BOLUM, albumAraligi: 4, baglanti: true,
    bolgeler: BOLGELER,
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "yildiz", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "parmak", ad: "a_set1", simge: "🖐️", odul: { sus: "eldiven" }, ogeler: SET1 },
      { id: "ritim", ad: "a_set2", simge: "🥁", odul: { tur: "yildiz", miktar: 5 }, ogeler: SET2 }
    ] },
    rozetler: ROZETLER,
    yuvalar: [{ id: "bas", ad: "y_bas", konum: "bas" }, { id: "yuz", ad: "y_yuz", konum: "yuz" }, { id: "el", ad: "y_el", konum: "el" }],
    susler: [
      { id: "sapka", yuva: "bas", ad: "s_sapka", emoji: "🧢", fiyat: 6 }, { id: "tac", yuva: "bas", ad: "s_tac", emoji: "👑", fiyat: 40 },
      { id: "gozluk", yuva: "yuz", ad: "s_gozluk", emoji: "😎", fiyat: 10 }, { id: "eldiven", yuva: "el", ad: "s_eldiven", emoji: "🧤", fiyat: 14 },
      { id: "saat", yuva: "el", ad: "s_saat", emoji: "⌚", fiyat: 20 }
    ],
    bilgiKartlari: KART,
    beceriler: [{ id: "dikkat", ad: "b_dikkat", simge: "🎯" }, { id: "koordinasyon", ad: "b_koord", simge: "🙌" }, { id: "hiz", ad: "b_hiz", simge: "⚡" }, "sabir"],
    beceriPuani,
    sesAyari: { oku: () => S().ses, yaz: b => { S().ses = !!b; D.kaydet(); } },
    sesCal: ses,
    ayarDegisti: () => { try { D.dilUygula(); } catch (e) { /* yok */ } }
  });
  K.hazir = true;
  D.dilUygula();
  if (D.faz() === "menu" && !/[#&]d=/.test(location.hash || "")) D.menu();   // menü çekirdek düğmeleriyle yeniden çizilir
})();
