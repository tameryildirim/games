"use strict";
// Pixel Düello · çekicilik katmanı: ortak çekirdeğe (/cekicilik/) bağlanır.
// Harita (macera bölümleri), yıldız/sandık, albüm, rozetler, süsler, günlük seri/bağlantı, bilgi kartları + beceri puanları,
// öğretmen/veli ekranı, mola/ayarlar, mevsim. Oyunun ana kaydı (pixel-duello-v1) çekirdeğe verilmez; çekirdek kendi verisini
// "pixel-duello-cekim-v1" anahtarında tutar. Bu dosya game.js'ten SONRA yüklenir; game.js'in kancalarını (DUELLO.K) doldurur.
(function () {
  const D = window.DUELLO;
  if (!D || typeof Cekicilik === "undefined") return;   // çekirdek yoksa oyun yalın hâliyle çalışır
  const CK = Cekicilik, K = D.K, B = D.B, S = () => D.S(), t = k => D.t(k);
  const TOPLAM_BOLUM = 100;

  // ---- macera bölümleri: bölüm no → bot seviyesi, bulmaca zorluğu ve sabit tohum (aynı bölüm hep aynı bulmacalar) ----
  function kampAyar(no) {
    no = Math.max(1, Math.min(TOPLAM_BOLUM, no | 0));
    return { lvl: no <= 6 ? 1 : no <= 14 ? 2 : 3, diff: Math.min(2, Math.floor((no - 1) / 6)), seed: CK.saf.tohum("pixel-duello|bolum|" + no) };
  }

  // ---- albüm: pikselli amblemler (oyunun kendi sprite'ları) + arena eşyaları (emoji) ----
  const SEKIL = [
    [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    ["...X...", "...X...", "XXXXXXX", ".XXXXX.", "..XXX..", ".XX.XX.", ".X...X."],
    ["...X...", "..XXX..", ".XXXXX.", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    ["..XXX..", "..XXX..", "XXXXXXX", "XXXXXXX", "XXXXXXX", "..XXX..", "..XXX.."],
    ["....XX.", "...XX..", "..XX...", ".XXXXX.", "...XX..", "..XX...", ".XX...."],
    ["..XXX..", ".XXX...", "XXX....", "XXX....", "XXX....", ".XXX..X", "..XXXX."]
  ];
  const RENK = ["#ff5a7a", "#ffd23f", "#5ad1ff", "#7cff6b", "#c58cff", "#ff9a3c"];
  function emblemCiz(c, w, h, oge) {
    const k = oge.sekil, sh = SEKIL[k], u = Math.max(1, Math.floor(Math.min(w, h) / 10)), ox = Math.floor((w - 7 * u) / 2), oy = Math.floor((h - sh.length * u) / 2);
    c.fillStyle = "rgba(0,0,0,.45)"; sh.forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] === "X") c.fillRect(ox + x * u + 1, oy + y * u + 1, u, u); });
    c.fillStyle = RENK[k]; sh.forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] === "X") c.fillRect(ox + x * u, oy + y * u, u, u); });
  }
  const EMBLEM = [1, 2, 3, 4, 5, 6].map(i => ({ id: "e" + i, ad: "a_e" + i, emoji: "🔷", sekil: i - 1, ciz: emblemCiz }));
  const ESYA = [["kalkan", "🛡️", 7], ["yay", "🏹", 8], ["iksir", "🧪", 9], ["altin", "🪙", 10], ["can", "🔔", 11], ["kupa", "🏆", 12]].map(([id, emoji, n]) => ({ id, ad: "a_e" + n, emoji }));

  const BOLGELER = [
    { ad: "z1", simge: "🧱", renk: "#8a8678", zemin: "#2b2a25", odul: { tur: "yildiz", miktar: 2 } },
    { ad: "z2", simge: "🌃", renk: "#c58cff", zemin: "#1a1240", odul: { sus: "gozluk" } },
    { ad: "z3", simge: "⚓", renk: "#5ad1ff", zemin: "#0e2a4a", odul: { tur: "yildiz", miktar: 3 } },
    { ad: "z4", simge: "🏙️", renk: "#ff9a3c", zemin: "#2a1a2e", odul: { sus: "atki" } },
    { ad: "z5", simge: "🏟️", renk: "#ffd23f", zemin: "#1a2662", odul: { sus: "tac" } }
  ];

  const ROZET_ID = ["ilk", "seri3", "on", "temiz", "hizli", "bot3", "geri", "iki", "meydan", "cevap", "gun3", "gun7", "tum"];
  const ROZET_SIMGE = { ilk: "🥇", seri3: "🔥", on: "🎖️", temiz: "💎", hizli: "⚡", bot3: "🤖", geri: "🔄", iki: "👥", meydan: "🔗", cevap: "📨", gun3: "📅", gun7: "🗓️", tum: "🌈" };
  const ROZETLER = ROZET_ID.map(k => ({
    id: "pd-" + k, simge: ROZET_SIMGE[k], ad: () => t("r_" + k) + " — " + t("rd_" + k),
    kosul: d => !!S().rozet[k] || (k === "gun3" && d.enUzunSeri >= 3) || (k === "gun7" && d.enUzunSeri >= 7)
  }));

  const KART = [["sayi", "🔢", "mantik", ["10", "12", "13"]], ["esles", "🃏", "hafiza", ["1", "2", "3"]], ["dizi", "🔗", "oruntu", ["7", "8", "9"]], ["sira", "⚡", "hiz", ["4", "6", "7"]]]
    .map(([id, simge, beceri, sec]) => ({ id, mekanik: id, simge, baslik: "k_" + id + "_b", metin: "k_" + id + "_t", hayat: "k_" + id + "_h", soru: { metin: "k_" + id + "_q", secenekler: sec, dogru: 1 }, beceri }));
  const TUR_BECERI = { sayi: "mantik", esles: "hafiza", dizi: "oruntu", sira: "hiz" };

  function beceriPuani(olay, veri) {
    const p = {};
    if (olay === "duelloBitti") {
      const o = (veri && veri.oynanan) || {}, k = (veri && veri.kazanilan) || {};
      Object.keys(TUR_BECERI).forEach(x => { const n = (o[x] || 0) + (k[x] || 0); if (n > 0) p[TUR_BECERI[x]] = n; });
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
  K.kampAyar = kampAyar;
  K.bolumAc = function (no, o) {
    o = o || {};
    no = Math.max(1, Math.min(TOPLAM_BOLUM, Math.floor(Number(no)) || 1));
    const s = S(), misafir = !!o.misafir && !o.tekrar;
    if (!misafir && no > s.kamp.s) no = Math.min(TOPLAM_BOLUM, s.kamp.s);
    const a = kampAyar(no);
    CK.kapat();
    D.macKur("bot", { lvl: a.lvl, diff: a.diff, seed: a.seed, kamp: no, misafir });
  };
  K.gunlukBaslat = function (bilgi) {
    if (!bilgi || !bilgi.anahtar) return;
    const c = CK.saf.anahtarCoz(bilgi.anahtar); if (!c) return;
    const g = B.gunNo(c.y, c.a - 1, c.g);
    CK.kapat();
    D.macKur("gunluk", { seed: B.gunlukTohum(g), diff: 1, gun: g, gunKey: bilgi.anahtar });
  };
  K.turBasla = function (tip) { CK.bekle(true); if (window.PDOgretici) PDOgretici.balon(tip); };   // oyun sırasında bildirim/kutlama beklesin
  K.kilit = function () { if (window.PDOgretici) PDOgretici.kilitBalon(); };
  K.seri = () => CK.seri().uzunluk;
  K.macBitti = function (M, kaz) {
    CK.bekle(false);
    const oynanan = {}, kazanilan = {};
    M.tur.forEach(r => { oynanan[r.tip] = (oynanan[r.tip] || 0) + 1; if (r.kaz === 0) kazanilan[r.tip] = (kazanilan[r.tip] || 0) + 1; });
    const sure = Math.round(M.tur.reduce((a, r) => a + (r.kaz === 0 && r.s[0] ? r.s[0] : 0), 0) / 1000);
    if (M.kamp && kaz === 0) CK.olay("bolumBitti", { no: M.kamp, yildiz: M.yildiz, ipucu: 0, hamle: 0, sure, misafir: !!M.misafir });
    else if (M.mod === "gunluk" && kaz === 0 && M.gunKey) CK.olay("bolumBitti", { no: 0, yildiz: M.yildiz, ipucu: 0, hamle: 0, sure, gunluk: M.gunKey });
    else if ((M.kamp || M.mod === "gunluk") && kaz !== 0) CK.olay("tekrar", {});
    CK.olay("duelloBitti", { miktar: 1, mod: M.mod, kazanildi: kaz === 0, oynanan, kazanilan });
    CK.yenile();   // oyun kaydındaki rozetler (rozetVer) şimdi çekirdekte denetlenir
    const kartlar = (CK.durum() || {}).kart || {};
    const yeni = M.tur.map(r => r.tip).find(x => !kartlar[x]);   // bir maçta en fazla bir yeni bilgi kartı
    if (yeni) CK.olay("mekanik", { id: yeni });
  };

  CK.kur({
    oyun: "pixel-duello", ad: () => t("baslik"), simge: "⚔️", anaKayit: "pixel-duello-v1", anaSayfa: false,
    dil: () => D.dilKodu(), t: k => t(k),
    ilerleme: K.ilerleme,
    odul: (tur, miktar) => { if (tur === "yildiz") { const s = S(); s.ekY = Math.min(100000, s.ekY + miktar); D.kaydet(); } },
    odulTurleri: { yildiz: { simge: "⭐", ad: "yildizAd" } },
    bolumAc: K.bolumAc, gunlukBaslat: K.gunlukBaslat,
    gunlukBant: [20, 3, 8, 14, 22, 32, 45],
    toplamBolum: TOPLAM_BOLUM, albumAraligi: 4, baglanti: true,
    bolgeler: BOLGELER,
    sandik: { esikler: [10, 25, 45, 70, 100], odul: i => ({ tur: "yildiz", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "amblem", ad: "a_set1", simge: "🔷", odul: { sus: "sapka" }, ogeler: EMBLEM },
      { id: "esya", ad: "a_set2", simge: "🛡️", odul: { tur: "yildiz", miktar: 5 }, ogeler: ESYA }
    ] },
    rozetler: ROZETLER,
    yuvalar: [{ id: "bas", ad: "y_bas", konum: "bas" }, { id: "yuz", ad: "y_yuz", konum: "yuz" }, { id: "boyun", ad: "y_boyun", konum: "boyun" }, { id: "el", ad: "y_el", konum: "el" }],
    susler: [
      { id: "sapka", yuva: "bas", ad: "s_sapka", emoji: "🎩", fiyat: 6 }, { id: "tac", yuva: "bas", ad: "s_tac", emoji: "👑", fiyat: 40 },
      { id: "gozluk", yuva: "yuz", ad: "s_gozluk", emoji: "🕶️", fiyat: 12 }, { id: "atki", yuva: "boyun", ad: "s_atki", emoji: "🧣", fiyat: 9 },
      { id: "kilic", yuva: "el", ad: "s_kilic", emoji: "🗡️", fiyat: 20 }
    ],
    bilgiKartlari: KART,
    beceriler: ["mantik", { id: "hafiza", ad: "b_hafiza", simge: "🧠" }, "oruntu", { id: "hiz", ad: "b_hiz", simge: "⚡" }, "sabir"],
    beceriPuani,
    sesAyari: { oku: () => S().ses, yaz: b => { S().ses = !!b; D.kaydet(); if (D.muzikAyar) D.muzikAyar(); } },
    sesCal: ses,
    ayarDegisti: () => { try { D.dilUygula(); } catch (e) { /* yok */ } }
  });
  K.hazir = true;
  D.dilUygula();
  if (D.faz() === "menu" && !/[#&]d=/.test(location.hash || "")) D.menu();   // menü çekirdek düğmeleriyle yeniden çizilir
})();
