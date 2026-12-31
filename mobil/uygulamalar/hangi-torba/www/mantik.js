"use strict";
// Hangi Torba · SAF oyun mantığı (DOM, Math.random, Date, performance, localStorage YOK; depo parametreyle gelir).
// Tüm hakemlik TAM SAYIDIR: sonsal p_b = w_b / W, eşikler çapraz çarpımla (w·10 >= 9·W). Üretim ve motor Math.log/pow/exp kullanmaz;
// tek istisna yalnız gösterim için olan tabanZ'dir (profil.z), üretici ve motor z'yi OKUMAZ.
// Zaman: tam sayı ms, yalnız ilerlet(K, dt) ile gelir. Tarayıcıda window.HT, Node'da module.exports.
(function (kok) {
  const SURUM = 2, KAYIT_ANAHTAR = "hangi-torba-v1", TOPLAM_BOLUM = 120, BOLGE_BOY = 20, SORU_SAYISI = 8, CAN = 3;
  const N_IADELI = 12, N_IADESIZ = 10, TOPLAM_BILYE = 10, MAKS_DENEME = 400, TUZAK_DENEME = 1600;
  const TOLERANS_MS = 250, ZIPLA_MS = 150, KORUMA_MS = 250, DEVAM_MS = 800, SON_MS = 4000, ACILIS_MS = 250, DT_UST = 250, KAVRAM_MS = 2000;
  const HIZLAN_ILK = 8, GUN_UST = 400, USTA_UST = 20, BALON_UST = 40, MERCEK_FIYAT = 2;
  const TEMALAR = [["cam", 0], ["ahsap", 30], ["neon", 60]];
  const ESIK = [9, 10], KARARLI = [4, 5], YANILTMA = [7, 10];
  const ALTIN_ESIK = 97;   // 8 sorudan en çok biri 1 bilye geç olabilir (insan için %100 = şans)
  const ORAN = [100, 86, 76, 66, 56, 46, 36, 30];
  // [ilk, son, T, R, fMin, fMax, nMin, nMax, sifir, iadesiz, aralik, tuzak, cesit, yeni]
  const BANTLAR = [
    [1, 2, 2, 2, 6, 10, 2, 3, 1, 0, 1100, 0, 0, null],
    [3, 10, 2, 2, 4, 6, 2, 4, 1, 0, 1050, 1, 0, "oran"],
    [11, 20, 3, 2, 3, 6, 2, 5, 1, 0, 1000, 1, 0, "uc"],
    [21, 30, 2, 3, 3, 6, 2, 5, 1, 0, 1000, 1, 0, "renk3"],
    [31, 40, 3, 3, 3, 6, 3, 6, 1, 0, 950, 1, 1, null],
    [41, 50, 2, 2, 3, 5, 4, 8, 0, 0, 900, 2, 0, "yakin"],
    [51, 60, 3, 3, 3, 5, 4, 8, 0, 0, 900, 2, 1, null],
    [61, 70, 2, 3, 2, 4, 2, 6, 1, 1, 900, 1, 0, "iadesiz"],
    [71, 80, 3, 3, 2, 4, 3, 7, 1, 1, 900, 1, 1, null],
    [81, 90, 4, 3, 3, 6, 3, 7, 1, 0, 850, 2, 0, "dort"],
    [91, 100, 4, 3, 2, 5, 4, 9, 0, 0, 850, 2, 1, null],
    [101, 110, 3, 3, 2, 4, 5, 10, 0, 0, 800, 2, 0, "usta"],
    [111, 120, 4, 3, 2, 4, 4, 9, 0, 2, 800, 2, 1, null]
  ];

  // ---------------------------------------------------------------- tohum araçları (çekirdekle aynı)
  function tohumla(s) { let x = 0x811c9dc5; const m = String(s); for (let i = 0; i < m.length; i++) { x ^= m.charCodeAt(i); x = Math.imul(x, 0x01000193); } return x >>> 0; }
  function karma(a, b) { let h = (a ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (b >>> 0), 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return h >>> 0; }
  function rng(t) { let a = t >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  // yalnız GÖSTERİM (çekirdekteki eğriyle aynı); üretim ve motor bunu okumaz
  function tabanZ(no) { const n = Math.max(1, no); const t = Math.min(1, Math.log(1 + (n - 1) / 80) / Math.log(1 + 999 / 80)); return +(.05 + .85 * t).toFixed(3); }
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const tam = (r, n) => Math.floor(r() * n);
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  function sayi(x, a, b, v) { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" ? Number(x) : NaN); return Number.isFinite(n) ? sinir(Math.floor(n), a, b) : v; }
  const ikili = (x, v) => (x === 1 || x === true ? 1 : x === 0 || x === false ? 0 : v);
  const bolumNo = no => { const n = Math.floor(Number(no)); return Number.isFinite(n) ? sinir(n, 1, TOPLAM_BOLUM) : 1; };

  // ---------------------------------------------------------------- profil
  function profil(no) {
    const n = bolumNo(no);
    let bi = 0; for (let i = 0; i < BANTLAR.length; i++) if (n >= BANTLAR[i][0] && n <= BANTLAR[i][1]) { bi = i; break; }
    const B = BANTLAR[bi];
    const gev = Math.floor(3 * (B[1] - n) / (B[1] - B[0] + 1));
    return { no: n, bant: bi + 1, ilk: B[0], son: B[1], T: B[2], R: B[3], fMin: B[4], fMax: B[5], nMin: B[6], nMax: B[7], sifir: B[8], iadesiz: B[9], aralik: B[10], tuzak: B[11], cesit: B[12],
      yeni: n === B[0] ? B[13] : null, gev, canli: n <= 2 ? 2 : n <= 5 ? 1 : 0, z: tabanZ(n) };
  }
  function pencere(p, ozel, tuzakMi) {
    const gev = (ozel || tuzakMi) ? 0 : p.gev;
    // bant girişi (41 ve 91) basamak atlamasın: bandın ilk 3 bölümünde en çok bilye bir azalır
    const yumus = (p.ilk === 41 || p.ilk === 91) && p.no - p.ilk < 3 ? 1 : 0;
    let nMin = p.nMin; const nMax = Math.max(p.nMin + 1, p.nMax - gev - yumus), fMax = Math.min(10, p.fMax + gev);
    if (ozel === "acilis") nMin = Math.max(nMin, 4);
    if (tuzakMi) nMin = Math.max(nMin, 2);
    return { nMin, nMax, fMax };
  }
  function fark(a, b) { let s = 0; const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) s += Math.abs((a[i] || 0) - (b[i] || 0)); return s / 2; }
  function torbaUret(p, r) {
    const lo = p.sifir ? 0 : 1;
    if (p.R === 2) { const a = lo + tam(r, 11 - 2 * lo); return [a, 10 - a]; }
    const a = lo + tam(r, 11 - 3 * lo), b = lo + tam(r, 11 - a - 2 * lo);
    return [a, b, 10 - a - b];
  }

  // ---------------------------------------------------------------- tam sayı olasılık
  function agirlikTek(torba, sayim, iadesiz) {
    let w = 1;
    for (let c = 0; c < sayim.length; c++) {
      const k = sayim[c]; if (!k) continue;
      const adet = torba[c] || 0;
      if (iadesiz) { for (let j = 0; j < k; j++) w *= Math.max(0, adet - j); } else { for (let j = 0; j < k; j++) w *= adet; }
    }
    return w;
  }
  function agirliklar(torbalar, sayim, iadesiz) {
    const w = torbalar.map(t => agirlikTek(t, sayim, iadesiz)); let W = 0;
    for (let i = 0; i < w.length; i++) W += w[i];
    return { w, W };
  }
  function egriHesapla(torbalar, dizi, iadesiz) {
    let R = 0; torbalar.forEach(t => { R = Math.max(R, t.length); });
    const sayim = new Array(R).fill(0), l = [];
    for (let n = 1; n <= dizi.length; n++) { sayim[dizi[n - 1]]++; l.push(agirliklar(torbalar, sayim, iadesiz)); }
    return l;
  }
  const egri = soru => egriHesapla(soru.torbalar, soru.dizi, !!soru.iadesiz);
  // en büyük kalan yöntemi: toplamı tam 100 olan tam sayı yüzdeler (yalnız gösterim)
  function yuzdeler(nokta) {
    const w = nokta && Array.isArray(nokta.w) ? nokta.w : [], T = w.length; let W = nokta ? nokta.W : 0;
    if (!T) return [];
    let agir = w;
    if (!(W > 0)) { agir = w.map(() => 1); W = T; }
    const taban = agir.map(x => Math.floor(x * 100 / W)), kalan = agir.map((x, i) => x * 100 - taban[i] * W);
    let eksik = 100; taban.forEach(x => { eksik -= x; });
    const sira = agir.map((x, i) => i).sort((a, b) => (kalan[b] - kalan[a]) || (a - b));
    for (let i = 0; i < eksik && i < T; i++) taban[sira[i]]++;
    return taban;
  }
  function idealBul(e) {
    for (let n = 1; n <= e.length; n++) { const x = e[n - 1]; for (let j = 0; j < x.w.length; j++) if (x.w[j] * ESIK[1] >= ESIK[0] * x.W) return { n, torba: j }; }
    return null;
  }
  function tuzakHesap(e, nIdeal, gizli) {
    for (let n = 1; n < nIdeal; n++) { const x = e[n - 1]; for (let j = 0; j < x.w.length; j++) if (j !== gizli && x.w[j] * YANILTMA[1] >= YANILTMA[0] * x.W) return true; }
    return false;
  }
  function tuzakMi(soru) { const e = soru.egri || egri(soru), id = idealBul(e); return id ? tuzakHesap(e, id.n, soru.gizli) : false; }
  const enYakinFark = (torbalar, gizli) => { let en = 99; for (let j = 0; j < torbalar.length; j++) if (j !== gizli) en = Math.min(en, fark(torbalar[gizli], torbalar[j])); return en; };
  const hazirlikMs = (T, i) => (i === 0 ? 1200 + 300 * T : 900 + 200 * T);

  // ---------------------------------------------------------------- üretici (rastgele sayı tüketim sırası sözleşmedir)
  function tekDeneme(p, pen, r, iadesiz, tur) {
    const torbalar = [];
    for (let i = 0; i < p.T; i++) torbalar.push(torbaUret(p, r));
    for (let i = 0; i < p.T; i++) for (let j = i + 1; j < p.T; j++) if (fark(torbalar[i], torbalar[j]) < p.fMin) return null;      // F1
    for (let c = 0; c < p.R; c++) { let var_ = false; for (let i = 0; i < p.T; i++) if (torbalar[i][c] > 0) var_ = true; if (!var_) return null; }   // F2
    const gizli = tam(r, p.T), yakin = enYakinFark(torbalar, gizli);
    if (yakin > pen.fMax) return null;                                                                                               // F3
    const N = iadesiz ? N_IADESIZ : N_IADELI; let dizi = [];
    if (iadesiz) {
      const h = []; torbalar[gizli].forEach((k, c) => { for (let i = 0; i < k; i++) h.push(c); });
      for (let i = h.length - 1; i > 0; i--) { const j = tam(r, i + 1), x = h[i]; h[i] = h[j]; h[j] = x; }
      dizi = h;
    } else for (let i = 0; i < N; i++) { let x = tam(r, 10), c = 0; while (x >= torbalar[gizli][c]) { x -= torbalar[gizli][c]; c++; } dizi.push(c); }
    const e = egriHesapla(torbalar, dizi, iadesiz), id = idealBul(e);
    if (!id) return null;                                                                                                            // K1
    if (id.torba !== gizli) return null;                                                                                             // K2
    if (id.n < pen.nMin || id.n > pen.nMax || id.n > N - 3) return null;                                                             // K3 (+ "bir bilye daha bekle" payı)
    for (let n = id.n; n <= N; n++) { const x = e[n - 1]; if (x.w[gizli] * KARARLI[1] < KARARLI[0] * x.W) return null; }             // K4
    const tz = tuzakHesap(e, id.n, gizli);
    if (tur === "normal" && tz) return null;                                                                                         // K5
    if (tur === "tuzak" && !tz) return null;
    return { torbalar, gizli, dizi, N, iadesiz, egri: e, nIdeal: id.n, fark: yakin, tuzak: tz };
  }
  function soruKur(p, tohum, i, h, ek) {
    return Object.assign({ v: 2, no: p.no, i, tohum: tohum >>> 0, T: h.torbalar.length, R: h.torbalar[0].length, torbalar: h.torbalar, gizli: h.gizli, dizi: h.dizi, N: h.N, iadesiz: !!h.iadesiz,
      aralik: p.aralik, hazirlik: hazirlikMs(h.torbalar.length, i), nIdeal: h.nIdeal, fark: h.fark, deneme: 0, yedek: false, tuzak: !!h.tuzak, ozel: "", rehber: null, egri: h.egri }, ek);
  }
  function soruUret(p, tohum, i, ozel, tuzakIste) {
    ozel = ozel === "final" || ozel === "acilis" ? ozel : "";
    const iadesiz = p.iadesiz === 2 ? (i % 2 === 1) : !!p.iadesiz;
    if (tuzakIste) {
      const pen = pencere(p, ozel, true);
      for (let d = 0; d < TUZAK_DENEME; d++) { const h = tekDeneme(p, pen, rng(karma(tohum, d)), iadesiz, "tuzak"); if (h) return soruKur(p, tohum, i, h, { deneme: d, ozel }); }
    }
    if (tuzakIste) {   // tuzak bulunamadıysa pencereyi bir kademe gevşetip bir kez daha dene (tutarlı tuzak sayısı)
      const g = pencere(p, ozel, true), pg = { nMin: g.nMin, nMax: Math.min(10, g.nMax + 1), fMax: Math.min(10, g.fMax + 1) };
      for (let d = 0; d < TUZAK_DENEME / 2; d++) { const h = tekDeneme(p, pg, rng(karma(tohum, 5000 + d)), iadesiz, "tuzak"); if (h) return soruKur(p, tohum, i, h, { deneme: d, ozel, gevsek: true }); }
    }
    const pen2 = pencere(p, ozel, false);
    for (let d = 0; d < MAKS_DENEME; d++) { const h = tekDeneme(p, pen2, rng(karma(tohum, (tuzakIste ? TUZAK_DENEME : 0) + d)), iadesiz, "normal"); if (h) return soruKur(p, tohum, i, h, { deneme: d, ozel }); }
    const y = yedekSoru(p, i, iadesiz); y.tohum = tohum >>> 0;
    return y;
  }
  // elle yazılı yedekler: [torbalar, dizi, iadesiz]; gizli hep 0 (döndürmeyle taşınır)
  const YEDEK = [
    [[[8, 2], [2, 8]], [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1], 0],
    [[[9, 1], [5, 5], [1, 9]], [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], 0],
    [[[9, 1], [6, 4], [4, 6], [1, 9]], [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], 0],
    [[[6, 3, 1], [2, 3, 5]], [0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 0, 0], 0],
    [[[7, 2, 1], [2, 6, 2], [1, 2, 7]], [0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0], 0],
    [[[8, 1, 1], [1, 8, 1], [1, 1, 8], [4, 3, 3]], [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0], 0],
    [[[7, 3], [3, 7]], [0, 0, 0, 1, 0, 0, 0, 1, 0, 1], 1],
    [[[6, 3, 1], [2, 3, 5]], [0, 0, 1, 0, 0, 2, 0, 1, 0, 1], 1],
    [[[7, 2, 1], [2, 6, 2], [1, 2, 7]], [0, 0, 0, 1, 0, 0, 0, 2, 0, 1], 1],
    [[[8, 1, 1], [1, 8, 1], [1, 1, 8], [4, 3, 3]], [0, 0, 0, 0, 1, 0, 0, 2, 0, 0], 1]
  ];
  function elSoru(p, i, torbalar, gizli, dizi, iadesiz, ek) {
    const e = egriHesapla(torbalar, dizi, iadesiz), id = idealBul(e);
    return soruKur(p, 0, i, { torbalar, gizli, dizi, N: dizi.length, iadesiz, egri: e, nIdeal: id ? id.n : dizi.length, fark: enYakinFark(torbalar, gizli), tuzak: id ? tuzakHesap(e, id.n, gizli) : false }, ek);
  }
  function yedekSoru(p, i, iadesiz) {
    const ia = iadesiz ? 1 : 0;
    const satir = YEDEK.find(y => y[0].length === p.T && y[0][0].length === p.R && y[2] === ia) || YEDEK.find(y => y[0].length === p.T && y[2] === ia) || YEDEK.find(y => y[0].length === p.T) || YEDEK[0];
    const T = satir[0].length, k = ((i % T) + T) % T;
    const kop = satir[0].map(t => t.slice());
    const torbalar = kop.slice(T - k).concat(kop.slice(0, T - k));   // eski 0. torba k. sıraya gelir
    return elSoru(p, i, torbalar, k % T, satir[1].slice(), !!satir[2], { yedek: true, tuzak: false, ozel: "" });
  }
  function tuzakYerleri(setTohum, adet, cesit) {
    const r = rng(karma(setTohum, 7)), aday = cesit ? [1, 2, 4, 5, 6] : [1, 2, 3, 4, 5, 6], sec = [];
    for (let k = 0; k < adet && aday.length; k++) { const j = tam(r, aday.length); sec.push(aday[j]); aday.splice(j, 1); }
    return sec;
  }
  const ozelBul = (p, i) => (i === SORU_SAYISI - 1 ? "final" : (p.cesit && i === 3 ? "acilis" : ""));
  function bolumSorulari(no, dn) {
    const p = profil(no), d = sayi(dn, 0, 1e9, 0), ty = tuzakYerleri(tohumla("hangi-torba|bolum|" + p.no + "|tuzak|" + d), p.tuzak, p.cesit), l = [];
    for (let i = 0; i < SORU_SAYISI; i++) l.push(soruUret(p, tohumla("hangi-torba|bolum|" + p.no + "|" + i + "|" + d), i, ozelBul(p, i), ty.indexOf(i) >= 0));
    return l;
  }
  function gunlukSorulari(gunTohum, no) {
    const p = profil(no), gt = gunTohum >>> 0, ty = tuzakYerleri(karma(gt, 99), p.tuzak, p.cesit), l = [];
    for (let i = 0; i < SORU_SAYISI; i++) l.push(soruUret(p, karma(gt, i + 1), i, ozelBul(p, i), ty.indexOf(i) >= 0));
    return l;
  }
  function serbestSoru(bas, n, lv) {
    const p = profil(lv), b = bas >>> 0;
    return soruUret(p, karma(b, n + 1), n, "", karma(b, 1000 + n) % 8 < p.tuzak);
  }
  function sonsuzSeviye(n, lv0) { const ham = sayi(lv0, 1, TOPLAM_BOLUM, 1) + Math.floor(3 * n / 2); return ham <= 120 ? ham : 100 + ((ham - 121) % 21); }
  const sonsuzSoru = (bas, n, lv0) => serbestSoru(bas, n, sonsuzSeviye(n, lv0));
  const antrenmanSoru = (bas, n, max) => serbestSoru(bas, n, sinir(sayi(max, 1, TOPLAM_BOLUM, 1) - 4 + (n % 5), 1, 120));
  function rehberSorulari() {
    const p = profil(1);
    const r = (i, torbalar, gizli, dizi, dur, kilit) => elSoru(p, i, torbalar, gizli, dizi, false, { hazirlik: 1200, rehber: { dur, kilit, id: "r" + (i + 1) } });
    return [
      r(0, [[8, 2], [2, 8]], 0, [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0], 2, true),
      r(1, [[9, 1], [4, 6]], 1, [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1], 12, false),
      r(2, [[7, 3], [3, 7]], 0, [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], 12, false)
    ];
  }

  // ---------------------------------------------------------------- bağımsız doğrulama (üretim yolunu kullanmaz: adım adım çarpım)
  function dogrula(soru, sec) {
    const h = [], ek = m => { h.push(m); };
    try {
      if (!nesneMi(soru) || !Array.isArray(soru.torbalar) || !Array.isArray(soru.dizi)) return { tamam: false, hatalar: ["biçim"] };
      const T = soru.torbalar.length, R = soru.R, N = soru.iadesiz ? N_IADESIZ : N_IADELI, g = soru.gizli;
      if (T !== soru.T || T < 2 || T > 4) ek("T");
      if (R !== 2 && R !== 3) ek("R");
      if (!(g >= 0 && g < T && Math.floor(g) === g)) ek("gizli");
      soru.torbalar.forEach((t, i) => { let s = 0; if (!Array.isArray(t) || t.length !== R) { ek("torba" + i); return; } t.forEach(x => { if (!(x >= 0 && Math.floor(x) === x)) ek("sayı" + i); s += x; }); if (s !== TOPLAM_BILYE) ek("toplam" + i); });
      if (soru.N !== N || soru.dizi.length !== N) ek("N");
      soru.dizi.forEach(c => { if (!(c >= 0 && c < R && Math.floor(c) === c)) ek("renk"); });
      if (h.length) return { tamam: false, hatalar: h };
      for (let c = 0; c < R; c++) if (!soru.torbalar.some(t => t[c] > 0)) ek("F2");
      let enAz = 99; for (let i = 0; i < T; i++) for (let j = i + 1; j < T; j++) enAz = Math.min(enAz, fark(soru.torbalar[i], soru.torbalar[j]));
      if (enAz < 1) ek("F1: özdeş torbalar");
      if (soru.iadesiz) { const say = new Array(R).fill(0); soru.dizi.forEach(c => { say[c]++; }); for (let c = 0; c < R; c++) if (say[c] !== soru.torbalar[g][c]) ek("iadesiz sıralama"); }
      // adım adım: her çekimde her torbanın ağırlığı o rengin (kalan) sayısıyla çarpılır
      const w = new Array(T).fill(1), kul = new Array(R).fill(0), e2 = [];
      let nIdeal = 0, idealTorba = -1, tuzak = false, k4 = true;
      for (let n = 1; n <= N; n++) {
        const c = soru.dizi[n - 1];
        for (let b = 0; b < T; b++) w[b] *= soru.iadesiz ? Math.max(0, soru.torbalar[b][c] - kul[c]) : soru.torbalar[b][c];
        kul[c]++;
        let W = 0; for (let b = 0; b < T; b++) W += w[b];
        e2.push({ w: w.slice(), W });
        if (!nIdeal) {
          for (let b = 0; b < T; b++) if (10 * w[b] >= 9 * W) { nIdeal = n; idealTorba = b; break; }
          if (!nIdeal) for (let b = 0; b < T; b++) if (b !== g && 10 * w[b] >= 7 * W) tuzak = true;
        } else if (5 * w[g] < 4 * W) k4 = false;
        if (!(10 * W < 9007199254740992)) ek("taşma");
      }
      if (!nIdeal) ek("K1"); else { if (idealTorba !== g) ek("K2"); if (!k4) ek("K4"); }
      if (nIdeal !== soru.nIdeal) ek("nIdeal");
      if (tuzak !== !!soru.tuzak) ek("tuzak alanı");
      if (!Array.isArray(soru.egri) || soru.egri.length !== N) ek("egri uzunluk");
      else for (let n = 0; n < N; n++) { const a = soru.egri[n]; if (!a || a.W !== e2[n].W || !Array.isArray(a.w) || a.w.length !== T || a.w.some((x, b) => x !== e2[n].w[b])) { ek("egri"); break; } }
      if (!sec || sec.pencere !== false) {
        const p = profil(soru.no), pen0 = pencere(p, soru.ozel, !!soru.tuzak), pen = soru.gevsek ? { nMin: pen0.nMin, nMax: pen0.nMax + 1, fMax: pen0.fMax + 1 } : pen0;
        if (soru.T !== p.T || soru.R !== p.R) ek("profil");
        if (enAz < p.fMin) ek("F1");
        if (nIdeal < pen.nMin || nIdeal > pen.nMax) ek("K3");
        if (enYakinFark(soru.torbalar, g) > pen.fMax) ek("F3");
        if (!p.sifir && soru.torbalar.some(t => t.some(x => x < 1))) ek("sıfır");
      }
    } catch (e) { ek("istisna: " + (e && e.message)); }
    return { tamam: h.length === 0, hatalar: h };
  }
  // i < ust olan ve o çekimde gizli torbanın olabilirliği seçilen (yanlış) torbanınkinden BÜYÜK olan çekimler
  function belirleyiciler(soru, yanlisTorba, ust) {
    const l = [], g = soru.torbalar[soru.gizli], y = soru.torbalar[yanlisTorba];
    if (!g || !y || yanlisTorba === soru.gizli) return l;
    const kul = new Array(soru.R).fill(0), son = Math.min(sayi(ust, 0, soru.dizi.length, 0), soru.dizi.length);
    for (let i = 0; i < son; i++) {
      const c = soru.dizi[i];
      const a = soru.iadesiz ? Math.max(0, g[c] - kul[c]) : g[c], b = soru.iadesiz ? Math.max(0, y[c] - kul[c]) : y[c];
      if (a > b) l.push(i);    // paydalar eşit (10 ya da 10 − i): çapraz çarpım sayımların karşılaştırmasına iner
      kul[c]++;
    }
    return l;
  }

  // ---------------------------------------------------------------- skor
  const oran = g => (g <= 0 ? 100 : ORAN[Math.min(Math.floor(g), 7)]);
  const carpan = (seri, tavan) => Math.min(tavan || 5, 1 + Math.floor(Math.max(0, seri) / 2));
  function puanHesapla(o) { const g = o.g; return (oran(g) * carpan(o.seriSonra, o.tavan || 5) + (g < 0 ? 20 * Math.min(3, -g) : 0)) * (o.final ? 2 : 1); }
  const yuzdeHesapla = (toplamOran, adet) => (adet > 0 ? Math.floor(toplamOran / adet) : 0);
  function yildizHesapla(yuzde, ipucu, tamam) { if (!tamam) return 0; const y = yuzde >= 90 ? 3 : yuzde >= 70 ? 2 : 1; return ipucu > 0 ? Math.min(y, 2) : y; }
  const kareKodu = (g, dogru) => (!dogru ? "k" : g <= 0 ? "g" : g <= 2 ? "s" : "t");
  const KARE_ORAN = { g: 100, s: 86, t: 66, k: 0 };

  // ---------------------------------------------------------------- tur motoru
  const tavanBul = K => (K.mod === "sonsuz" ? 8 : 5);
  function soruYukle(K) {
    const q = K.sorular ? K.sorular[K.n] : (K.mod === "antrenman" ? antrenmanSoru(K.bas, K.n, K.max) : sonsuzSoru(K.bas, K.n, K.lv0));
    K.soru = q; K.t = 0; K.hazirlik = q.hazirlik; K.faz = "hazir"; K.cekilen = 0; K.mercek = false; K.secim = null; K.kilitT = 0; K._basla = false;
    if (K.mod === "sonsuz" || K.mod === "antrenman") K.no = q.no;
    return q;
  }
  function turKapat(K, tur) {
    K.bitti = tur; K.faz = "geri";
    const adet = K.mod === "bolum" || K.mod === "gunluk" ? SORU_SAYISI : Math.max(1, K.kayit.length);
    K.yuzde = yuzdeHesapla(K.toplamOran, adet);
    K.yildiz = yildizHesapla(K.yuzde, K.ipucu, tur === "tamam");
    K.altin = tur === "tamam" && K.yuzde >= ALTIN_ESIK && K.ipucu === 0;
  }
  function turYeni(ayar) {
    ayar = ayar || {};
    const mod = ["bolum", "gunluk", "sonsuz", "antrenman"].indexOf(ayar.mod) >= 0 ? ayar.mod : "bolum";
    const K = { mod, no: bolumNo(ayar.no), dn: sayi(ayar.dn, 0, 1e9, 0), gunluk: typeof ayar.gunluk === "string" ? ayar.gunluk : null, n: 0, can: CAN, puan: 0, seri: 0, enSeri: 0, hata: 0, ipucu: 0,
      ipucuHak: mod === "sonsuz" ? 2 : mod === "antrenman" ? 0 : 1, dogruSayisi: 0, toplamOran: 0, kullanilan: 0, idealToplam: 0,
      sorular: null, soru: null, t: 0, hazirlik: 0, faz: "hazir", cekilen: 0, mercek: false, secim: null, kilitT: 0, tempo: ayar.tempo === 8 ? 8 : 5,
      bitti: null, yildiz: 0, yuzde: 0, altin: false, kayit: [],
      bas: (ayar.bas >>> 0), lv0: sayi(ayar.lv0, 1, TOPLAM_BOLUM, 1), max: sayi(ayar.max, 1, TOPLAM_BOLUM, 1), rehberli: false, _basla: false };
    if (mod === "bolum") {
      K.sorular = bolumSorulari(K.no, K.dn);
      if (ayar.rehber) { K.no = 1; K.sorular = rehberSorulari().concat(bolumSorulari(1, K.dn).slice(3)); K.rehberli = true; }
    } else if (mod === "gunluk") {
      K.sorular = gunlukSorulari(ayar.gunTohum >>> 0, K.no);
      const d = ayar.devam;
      if (nesneMi(d) && Array.isArray(d.o) && typeof d.k === "string") {
        const adet = Math.min(d.o.length, d.k.length, SORU_SAYISI);
        for (let i = 0; i < adet; i++) {
          const kod = d.k[i], o = sayi(d.o[i], 0, 100, 0), dogru = kod !== "k";
          K.kayit.push({ karar: -1, dogru, n: 0, nIdeal: K.sorular[i].nIdeal, g: 0, oran: o, puan: 0, tuzak: !!K.sorular[i].tuzak, devam: true });
          K.toplamOran += o; if (dogru) K.dogruSayisi++; else K.hata++;
          if (kod === "g") K.seri++; else if (kod === "k") K.seri = 0;   // g: ideal ya da erken doğru (seri+1), s/t: korunur, k: sıfırlanır
          K.enSeri = Math.max(K.enSeri, K.seri);
        }
        K.n = adet; K.puan = sayi(d.p, 0, 1e7, 0); K.ipucu = d.m ? 1 : 0; K.ipucuHak = d.m ? 0 : 1;
      }
    }
    if (K.sorular && K.n >= SORU_SAYISI) { K.soru = K.sorular[SORU_SAYISI - 1]; K.n = SORU_SAYISI - 1; turKapat(K, "tamam"); return K; }
    soruYukle(K);
    return K;
  }
  const aralikEtkin = K => K.soru.aralik * K.tempo / 5;
  function cekimAni(K, i) {
    const a = aralikEtkin(K);
    if (K.soru.ozel === "acilis") { const ac = ACILIS_MS * K.tempo / 5; return i <= 2 ? K.hazirlik + i * ac : K.hazirlik + 2 * ac + (i - 2) * a; }
    if (i > HIZLAN_ILK) return K.hazirlik + HIZLAN_ILK * a + (i - HIZLAN_ILK) * Math.round(a * 0.65);   // uzun çekilişte bekleme azalır
    return K.hazirlik + i * a;
  }
  const rehberDurdu = K => !!(K.soru && K.soru.rehber && K.cekilen >= K.soru.rehber.dur);
  function ilerlet(K, dtMs) {
    const ol = [];
    if (!K || K.bitti || K.faz === "geri" || !K.soru) return ol;
    if (rehberDurdu(K)) return ol;
    let dt = Math.floor(Number(dtMs)); if (!(dt > 0)) dt = 0; if (dt > DT_UST) dt = DT_UST;
    if (!K._basla) { K._basla = true; ol.push({ tur: "basla" }); }
    K.t += dt;
    const q = K.soru;
    if (K.faz === "hazir") { if (K.t >= K.hazirlik) K.faz = "cekim"; else return ol; }
    while (K.faz === "cekim" && K.cekilen < q.N && cekimAni(K, K.cekilen) <= K.t) {
      const i = K.cekilen; K.cekilen++;
      ol.push({ tur: "cekim", i, renk: q.dizi[i] });
      if (q.rehber && K.cekilen >= q.rehber.dur) { K.t = cekimAni(K, i); return ol; }     // rehber: zaman burada durur
      if (K.cekilen === q.N) { K.faz = "son"; ol.push({ tur: "sonBasladi" }); }
    }
    if (K.faz === "son" && K.t >= cekimAni(K, q.N - 1) + SON_MS) ol.push({ tur: "sureDoldu", sonuc: sonuclandir(K, -1) });
    return ol;
  }
  function hazirlikEkle(K, ms) { if (!K || K.faz !== "hazir" || K.t !== 0) return false; const m = sayi(ms, 0, 60000, 0); if (!m) return false; K.hazirlik += m; return true; }
  function atlaHazirlik(K) { if (!K || K.bitti || K.faz !== "hazir") return false; K.t = K.hazirlik; return true; }
  function kararOlur(K, torba) {
    if (!K || K.bitti || !K.soru || (K.faz !== "cekim" && K.faz !== "son")) return false;
    if (!(typeof torba === "number" && Math.floor(torba) === torba && torba >= 0 && torba < K.soru.T)) return false;
    if (K.cekilen < 1 || K.t < cekimAni(K, 0) + KORUMA_MS || K.t < K.kilitT) return false;
    if (K.soru.rehber && K.soru.rehber.kilit && torba !== K.soru.gizli) return false;
    return true;
  }
  function sayilan(K) {
    if (rehberDurdu(K)) return Math.max(1, K.cekilen);
    let n = 0; for (let i = 0; i < K.cekilen; i++) if (cekimAni(K, i) <= K.t - TOLERANS_MS) n++;
    return Math.max(1, n);
  }
  function sonuclandir(K, torba) {
    const q = K.soru, sure = torba < 0, n = sure ? q.N : sayilan(K), dogru = !sure && torba === q.gizli, g = n - q.nIdeal, final = q.ozel === "final";
    const yz = yuzdeler(q.egri[n - 1]);
    const r = { dogru, karar: torba, gizli: q.gizli, n, nIdeal: q.nIdeal, g, oran: 0, puan: 0, carpan: 1, seri: 0, erken: dogru && g < 0, tuzak: !!q.tuzak, final,
      guven: sure ? 0 : yz[torba], guvenGizli: yz[q.gizli], bekle: Math.max(0, q.nIdeal - n), belirleyici: [], canGeri: false, sureDoldu: sure, seriOnce: K.seri, bitti: null };
    if (dogru) {
      r.oran = oran(g);
      if (g <= 0) K.seri++;
      K.enSeri = Math.max(K.enSeri, K.seri);
      r.carpan = carpan(K.seri, tavanBul(K));
      r.puan = puanHesapla({ g, seriSonra: K.seri, tavan: tavanBul(K), final });
      K.puan += r.puan; K.dogruSayisi++; K.toplamOran += r.oran;
      if (K.mod === "sonsuz" && K.dogruSayisi % 10 === 0 && K.can < CAN) { K.can++; r.canGeri = true; }
    } else {
      K.seri = 0; K.hata++;
      if ((K.mod === "bolum" || K.mod === "sonsuz") && !q.rehber) K.can = Math.max(0, K.can - 1);
      if (!sure) r.belirleyici = belirleyiciler(q, torba, Math.max(n, q.nIdeal));
    }
    r.seri = K.seri;
    K.kullanilan += n; K.idealToplam += q.nIdeal;
    K.kayit.push({ karar: torba, dogru, n, nIdeal: q.nIdeal, g, oran: r.oran, puan: r.puan, tuzak: !!q.tuzak });
    K.faz = "geri"; K.secim = null;
    if ((K.mod === "bolum" || K.mod === "sonsuz") && K.can <= 0) turKapat(K, K.mod === "sonsuz" ? "sonsuz" : "kayip");
    else if ((K.mod === "bolum" || K.mod === "gunluk") && K.n + 1 >= SORU_SAYISI) turKapat(K, "tamam");
    r.bitti = K.bitti;
    return r;
  }
  function kararVer(K, torba) { return kararOlur(K, torba) ? sonuclandir(K, torba) : null; }
  function secimYap(K, torba) { if (!kararOlur(K, torba)) return false; K.secim = torba; return true; }
  function onayla(K) { if (!K || K.secim == null) return null; return kararVer(K, K.secim); }
  function duraklatCezasi(K) {
    if (!K || K.bitti || !K.soru || K.faz !== "cekim" || K.cekilen < 1 || K.cekilen >= K.soru.N || K.mod === "antrenman" || K.soru.rehber) return false;
    const tn = cekimAni(K, K.cekilen);
    K.t = Math.max(K.t, tn - DEVAM_MS); K.kilitT = tn + TOLERANS_MS;
    return true;
  }
  function sonraki(K) {
    if (!K || K.faz !== "geri" || K.bitti) return null;
    K.n++;
    return soruYukle(K);
  }
  function mercekKullan(K, ekHak) {
    if (!K || K.bitti || !K.soru || K.mercek || K.mod === "antrenman" || K.faz === "geri") return false;
    if (K.ipucuHak > 0) K.ipucuHak--; else if (ekHak !== true) return false;
    K.mercek = true; K.ipucu++;
    return true;
  }
  function canliDuzey(K) {
    if (!K || !K.soru) return 0;
    if (K.mercek || K.mod === "antrenman" || K.soru.rehber) return 2;
    return K.mod === "bolum" ? profil(K.no).canli : 0;
  }
  function gorunen(K) {
    const c = canliDuzey(K), n = K && K.soru ? K.cekilen : 0;
    if (!c) return { n, canli: 0, yuzdeler: null };
    return { n, canli: c, yuzdeler: n > 0 ? yuzdeler(K.soru.egri[n - 1]) : yuzdeler({ w: K.soru.torbalar.map(() => 1), W: K.soru.T }) };
  }
  // elle bitirilen tur (antrenman özeti): durumu değiştirmeden özet verir
  function ozetle(K) { const adet = Math.max(1, K.kayit.length); return { yuzde: yuzdeHesapla(K.toplamOran, adet), adet: K.kayit.length }; }

  // ---------------------------------------------------------------- kayıt (yüklerken yazılmaz; budama yalnız yazma yolunda)
  const TEMA_KIMLIK = TEMALAR.map(t => t[0]);
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, yz: {}, pz: {}, ab: {}, dn: {}, rekor: 0, enSonsuz: 0, enSeri: 0, kristal: 0, tema: "cam", temalar: ["cam"], bitti120: false,
      usta: [], gun: {},
      ist: { soru: 0, dogru: 0, yanlis: 0, sureDoldu: 0, tur: 0, sonsuzTur: 0, kullanilan: 0, tamZaman: 0, erken: 0, tuzakKacti: 0 },
      sayac: { kusursuz: 0, hatasiz: 0, iadesiz: 0, dort: 0 },
      ay: { ses: 1, tit: 1, onay: 0, sakin: 0 }, gorulen: { ogr: 0, balon: {} } };
  }
  function bolumHaritasi(ham, a, b, sifirDahil) {
    const d = {};
    if (!nesneMi(ham)) return d;
    Object.keys(ham).forEach(k => {
      if (!guvenli(k) || !/^\d{1,3}$/.test(k)) return;
      const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return;
      const v = sayi(ham[k], a, b, -1); if (v < 0 || (!sifirDahil && v === 0)) return;
      d[String(no)] = v;
    });
    return d;
  }
  function gunTemizle(g) {
    if (!nesneMi(g)) return null;
    let k = typeof g.k === "string" ? (g.k.match(/^[gstk]*/)[0]).slice(0, 8) : "";   // geçerli önek korunur
    let o = Array.isArray(g.o) ? g.o.slice(0, 8).map(x => sayi(x, 0, 100, 0)) : [];
    const kisa = Math.min(k.length, o.length); k = k.slice(0, kisa); o = o.slice(0, kisa);
    return { y: sayi(g.y, 0, 100, 0), k, o, p: sayi(g.p, 0, 1e7, 0), m: ikili(g.m, 0), a: sayi(g.a, 0, 8, 0), b: ikili(g.b, 0), d: sayi(g.d, 1, 999, 1) };
  }
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      Object.keys(ham).forEach(k => { if (guvenli(k) && !(k in d)) d[k] = ham[k]; });   // bilinmeyen alanlar korunur
      d.v = Math.max(sayi(ham.v, 1, 1e6, 1), 1);
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      d.y = bolumHaritasi(ham.y, 0, 3, false); d.yz = bolumHaritasi(ham.yz, 0, 100, true); d.pz = bolumHaritasi(ham.pz, 0, 1e7, true);
      d.ab = bolumHaritasi(ham.ab, 0, 1, false); d.dn = bolumHaritasi(ham.dn, 0, 9999, true);
      d.rekor = sayi(ham.rekor, 0, 1e9, 0); d.enSonsuz = sayi(ham.enSonsuz, 0, 1e6, 0); d.enSeri = sayi(ham.enSeri, 0, 1e6, 0); d.kristal = sayi(ham.kristal, 0, 1e7, 0);
      d.bitti120 = ham.bitti120 === true;
      const tl = ["cam"];
      if (Array.isArray(ham.temalar)) ham.temalar.forEach(x => { if (typeof x === "string" && TEMA_KIMLIK.indexOf(x) >= 0 && tl.indexOf(x) < 0) tl.push(x); });
      d.temalar = tl; d.tema = typeof ham.tema === "string" && tl.indexOf(ham.tema) >= 0 ? ham.tema : "cam";
      if (Array.isArray(ham.usta)) d.usta = ham.usta.filter(x => typeof x === "number" && Number.isFinite(x)).slice(-5000).map(x => sinir(Math.floor(x), 0, 100));
      if (nesneMi(ham.gun)) Object.keys(ham.gun).forEach(k => { if (!guvenli(k) || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return; const g = gunTemizle(ham.gun[k]); if (g) d.gun[k] = g; });
      ["ist", "sayac", "ay"].forEach(a => { if (nesneMi(ham[a])) Object.keys(ham[a]).forEach(k => { if (guvenli(k) && !(k in d[a])) d[a][k] = ham[a][k]; }); });
      if (nesneMi(ham.ist)) Object.keys(d.ist).forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e9, 0); });
      if (nesneMi(ham.sayac)) Object.keys(d.sayac).forEach(k => { d.sayac[k] = sayi(ham.sayac[k], 0, 1e9, 0); });
      if (nesneMi(ham.ay)) { d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.onay = ikili(ham.ay.onay, 0); d.ay.sakin = ikili(ham.ay.sakin, 0); }
      if (nesneMi(ham.gorulen)) {
        d.gorulen.ogr = ikili(ham.gorulen.ogr, 0);
        if (nesneMi(ham.gorulen.balon)) Object.keys(ham.gorulen.balon).forEach(k => { if (guvenli(k) && /^[a-z0-9_]{1,16}$/.test(k) && ham.gorulen.balon[k]) d.gorulen.balon[k] = 1; });
      }
    } catch (e) { return varsayilanKayit(); }
    return d;
  }
  // temizleme bir değeri atmak/düzeltmek zorunda kaldıysa (ya da bilinmeyen yeni sürümse) ham metin yedeklensin
  function kayitDuzeltildi(ham, d) {
    if (sayi(ham.v, 1, 1e6, 1) > 1) return true;
    for (const k of ["max", "rekor", "enSonsuz", "enSeri", "kristal"]) if (k in ham && ham[k] !== d[k]) return true;
    for (const k of ["y", "yz", "pz", "ab", "dn"]) { if (!(k in ham)) continue; if (!nesneMi(ham[k])) return true; const a = Object.keys(ham[k]); if (a.length !== Object.keys(d[k]).length || a.some(x => ham[k][x] !== d[k][x])) return true; }
    if ("tema" in ham && ham.tema !== d.tema) return true;
    return false;
  }
  function kayitOku(depo, anahtar) {
    let ham = null, bozuk = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try { const p = JSON.parse(ham); if (!nesneMi(p)) bozuk = String(ham).slice(0, 200000); else { const k = kayitTemizle(p); return { kayit: k, bozuk: kayitDuzeltildi(p, k) ? String(ham).slice(0, 200000) : null }; } } catch (e) { bozuk = String(ham).slice(0, 200000); }
    return { kayit: varsayilanKayit(), bozuk };
  }
  // yalnız YENİ gün eklenirken ve sınır aşılıyorsa en eski TEK gün çıkar
  function gunEkle(S, anahtar) {
    if (!S || typeof anahtar !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(anahtar)) return null;
    if (!nesneMi(S.gun)) S.gun = {};
    if (Object.prototype.hasOwnProperty.call(S.gun, anahtar)) return S.gun[anahtar];
    S.gun[anahtar] = { y: 0, k: "", o: [], p: 0, m: 0, a: 0, b: 0, d: 1 };
    const l = Object.keys(S.gun);
    if (l.length > GUN_UST) { l.sort(); const eski = l[0] === anahtar ? l[1] : l[0]; if (eski && eski !== anahtar) delete S.gun[eski]; }
    return S.gun[anahtar];
  }
  function ustaEkle(S, yuzde) {
    if (!S) return 0;
    if (!Array.isArray(S.usta)) S.usta = [];
    S.usta.push(sayi(yuzde, 0, 100, 0));
    if (S.usta.length > USTA_UST) S.usta = S.usta.slice(-USTA_UST);
    return S.usta.length;
  }
  function balonIsaretle(S, id) {
    if (!S || typeof id !== "string" || !/^[a-z0-9_]{1,16}$/.test(id) || !guvenli(id)) return false;
    if (!nesneMi(S.gorulen)) S.gorulen = { ogr: 0, balon: {} };
    if (!nesneMi(S.gorulen.balon)) S.gorulen.balon = {};
    if (S.gorulen.balon[id]) return false;
    if (Object.keys(S.gorulen.balon).length >= BALON_UST) return false;
    S.gorulen.balon[id] = 1;
    return true;
  }
  const ortalama = l => (l && l.length ? Math.floor(l.reduce((a, b) => a + b, 0) / l.length) : 0);
  function istatistik(S) {
    const y = (S && S.y) || {}, usta = (S && Array.isArray(S.usta)) ? S.usta : [];
    let yildiz = 0; Object.keys(y).forEach(k => { yildiz += sinir(Math.floor(Number(y[k]) || 0), 0, 3); });
    const o = { bolum: Object.keys(y).length, yildiz, altin: Object.keys((S && S.ab) || {}).length, ustalik: usta.length >= 3 ? ortalama(usta) : null, kiyas: null };
    if (usta.length >= 10) { const a = ortalama(usta.slice(-10, -5)), b = ortalama(usta.slice(-5)); o.kiyas = { a, b, yon: b - a >= 2 ? 1 : b - a <= -2 ? -1 : 0 }; }
    return o;
  }

  const HT = { SURUM, KAYIT_ANAHTAR, TOPLAM_BOLUM, BOLGE_BOY, SORU_SAYISI, CAN, N_IADELI, N_IADESIZ, TOPLAM_BILYE, MAKS_DENEME, TUZAK_DENEME,
    TOLERANS_MS, ZIPLA_MS, KORUMA_MS, DEVAM_MS, SON_MS, ACILIS_MS, DT_UST, KAVRAM_MS, GUN_UST, USTA_UST, BALON_UST, MERCEK_FIYAT, TEMALAR,
    ESIK, KARARLI, YANILTMA, ORAN, ALTIN_ESIK, BANTLAR, KARE_ORAN,
    tohumla, karma, rng, tabanZ, sinir,
    profil, pencere, fark, torbaUret, agirliklar, egri, yuzdeler, idealBul, tuzakMi,
    soruUret, yedekSoru, dogrula, belirleyiciler, tuzakYerleri, rehberSorulari,
    bolumSorulari, gunlukSorulari, sonsuzSoru, antrenmanSoru, sonsuzSeviye,
    oran, carpan, puanHesapla, yuzdeHesapla, yildizHesapla, kareKodu,
    turYeni, ilerlet, hazirlikEkle, atlaHazirlik, kararVer, secimYap, onayla, duraklatCezasi, sonraki, mercekKullan, gorunen, cekimAni, ozetle,
    varsayilanKayit, kayitTemizle, kayitOku, gunEkle, ustaEkle, balonIsaretle, istatistik, ortalama };
  if (typeof module !== "undefined" && module.exports) module.exports = HT;
  kok.HT = HT;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
