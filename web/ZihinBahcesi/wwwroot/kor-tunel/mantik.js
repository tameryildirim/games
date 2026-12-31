"use strict";
// Kör Tünel · saf oyun mantığı (DOM / Date / performance / Math.random YOK; rastgelelik yalnız tohumludur).
// game.js, ciz.js, demo.js, ogretici.js ve test/ bunu kullanır.
// Birimler: uzunluk "birim" (KARE = 10), zaman ms (tünelin t = 0 anına göre), adim = düz zeminde 1 birimin süresi (ms).
// Top konumu = topun MERKEZİ. Hareket parça parça sabit hızlıdır → her hedefin doğru anı kapalı biçimde ve tam sayı ms olarak bulunur.
// Çözülebilirlik kısıtları K1–K12 üretimde denetlenir; dogrula() hepsini BAĞIMSIZ yeniden hesaplar.
// Üretimi etkileyen bir sabit / formül / r() sırası değişirse URETIM_SURUM artırılır.
(function (kok) {
  const SURUM = 1, URETIM_SURUM = 1;
  const KARE = 10, SERIT = 120, SAG_PAY = 10, CEZA = 500, GECIKME_PAYI = 250;
  const TUNEL_SAYISI = 8, GUNLUK_TUNEL = 10, TOPLAM_BOLUM = 120, BOLGE_BOY = 20, KAYIT_ANAHTAR = "kor-tunel-v1", MAKS_DENEME = 200;
  const CARP2 = { duz: 2, buz: 1, camur: 4 };   // yarım-adım cinsinden süre çarpanı (düz 1, buz ½, çamur 2)
  const TURLER = ["duz", "buz", "camur"];
  const EKSI = -1e15;
  const istatistik = { uretim: 0, deneme: 0, gevsek: [0, 0, 0, 0] };   // gevsek[1..3]: kademeli gevşetme sayaçları (testler 0 bekler)

  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (z, a, b) => a + (b - a) * sinir(z, 0, 1);
  const r5 = x => Math.round(x / 5) * 5, r40 = x => Math.round(x / 40) * 40;

  // ---------- tohumlu rastgele ----------
  function tohumla(s) {   // FNV-1a 32 bit (çekirdekteki Cekicilik.saf.tohum ile aynı)
    let x = 0x811c9dc5; const m = String(s);
    for (let i = 0; i < m.length; i++) { x ^= m.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function karma(a, b) {
    let h = (a ^ 0x9e3779b9) >>> 0;
    h = Math.imul(h ^ (b >>> 0), 0x85ebca6b) >>> 0; h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
    return h >>> 0;
  }
  function rng(tohum) {   // mulberry32
    let a = tohum >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const tam = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  // ---------- zorluk eğrisi: 120 bölüm, 12 bant ----------
  const DIS = [-.06, -.04, -.02, 0, -.03, .01, .03, .05, .02, .08];
  // bant: [parça, hedef, iki top olasılığı, kip, ön yol (kare), ızgara]
  const BANT = [
    [[1, 2], [1, 1], 0, null, [3, 4], 10],
    [[2, 3], [1, 2], 0, null, [3, 4], 10],
    [[2, 3], [1, 2], .5, "sirali", [3, 4], 10],
    [[2, 4], [1, 2], .3, "sirali", [2, 3], 5],
    [[3, 5], [1, 2], .3, "sirali", [2, 3], 5],
    [[3, 5], [1, 2], .3, "sirali", [2, 3], 5],
    [[2, 4], [2, 2], .5, "birlikte", [2, 3], 5],
    [[3, 4], [2, 2], .4, "birlikte", [2, 3], 5],
    [[3, 5], [3, 3], .4, "birlikte", [2, 3], 5],
    [[3, 5], [3, 3], .5, "birlikte", [2, 2], 5],
    [[4, 6], [3, 3], .5, "birlikte", [2, 2], 5],
    [[4, 6], [3, 3], .6, "birlikte", [2, 2], 5]];
  const YENI = { 3: "buz", 7: "camur", 10: "karisik", 13: "ikiHedef", 25: "ikiTop", 31: "yarim", 41: "cokParca", 51: "ayna", 61: "birlikte", 71: "tempo", 81: "ucHedef", 91: "sessiz", 101: "usta" };
  const KAVRAMLAR = ["buz", "camur", "karisik", "ikiHedef", "ikiTop", "yarim", "cokParca", "ayna", "birlikte", "tempo", "ucHedef", "sessiz", "usta"];

  function profil(no) {
    const n = sinir(Math.floor(Number(no)) || 1, 1, TOPLAM_BOLUM), b = Math.floor((n - 1) / 10), B = BANT[b], d = (n - 1) % 10;
    const z = sinir((n - 1) / 119 + DIS[d] * .5, 0, 1);
    let turler = TURLER.slice(), parca = B[0].slice(), hedef = B[1].slice(), top2 = B[2];
    if (n <= 2) { turler = ["duz"]; parca = [1, 1]; }
    else if (n <= 6) { turler = ["duz", "buz"]; parca = [2, 2]; }
    else if (n <= 9) { turler = ["duz", "camur"]; parca = [2, 2]; }
    else if (n === 10) parca = [2, 3];
    if (n >= 11 && n <= 12) hedef = [1, 1];
    if (n >= 13 && n <= 14) { hedef = [1, 2]; parca = [1, 2]; }   // tanıtım bölümü kademeli
    if (n >= 21 && n <= 24) top2 = 0;
    if (n === 25) { top2 = .5; parca = [1, 2]; }
    if (n >= 61 && n <= 62) { top2 = 1; parca = [1, 2]; }
    return {
      no: n, z, bant: b + 1, d, nefes: d === 0 || d === 1 || d === 4, bantFinali: d === 9, turler, parca, hedef, top2, kip: B[3], on: B[4].slice(), izgara: B[5],
      vurus: [r40(lerp(z, 440, 240)), r40(lerp(z, 560, 400))], L: [Math.round(lerp(z, 4, 7)), Math.round(lerp(z, 6, 9))],
      yardim: n === 1 ? 3 : n === 2 ? 2 : n === 3 ? 1 : 0, etiket: n <= 20, ayna: n >= 53 ? .35 : n >= 51 ? 1 : 0, tempoDegisir: n >= 71, sessiz: n >= 91, yeni: YENI[n] || null
    };
  }
  // o profilin oynanması için bilinmesi gereken kavramlar (tanıtım sırasıyla)
  function gerekenKavramlar(p) {
    if (!p) return [];
    const l = [], buz = p.turler.indexOf("buz") >= 0, camur = p.turler.indexOf("camur") >= 0;
    if (buz) l.push("buz"); if (camur) l.push("camur"); if (buz && camur) l.push("karisik");
    if (p.hedef[1] >= 2 || p.top2 > 0) l.push("ikiHedef");
    if (p.top2 > 0) l.push("ikiTop");
    if (p.izgara === 5) l.push("yarim");
    if (p.parca[1] >= 4) l.push("cokParca");
    if (p.ayna > 0) l.push("ayna");
    if (p.top2 > 0 && p.kip === "birlikte") l.push("birlikte");
    if (p.tempoDegisir) l.push("tempo");
    if (p.hedef[1] >= 3) l.push("ucHedef");
    if (p.sessiz) l.push("sessiz");
    if (p.no >= 101) l.push("usta");
    return l;
  }

  // ---------- tolerans pencereleri (gizli süreyle ölçeklenir) ----------
  const esikHesapla = (z, gizli) => sinir(r5(lerp(z, 170, 90) + lerp(z, .07, .04) * gizli), 120, 450);
  const tamHesapla = gizli => sinir(r5(40 + .02 * gizli), 60, 140);
  const iyiHesapla = (esik, tm) => Math.max(tm + 25, r5(esik * .6));

  // ---------- kapalı biçimli hareket ----------
  function tKonum(T, b, x) {
    const B = T.toplar[b];
    let y = (Math.min(x, 0) + T.on) * 2;
    if (x > 0) for (const p of T.parcalar) { const a = Math.max(0, Math.min(x, p.son) - p.bas); if (a > 0) y += a * CARP2[p.tur]; }
    return B.gecikme + y * B.adim / 2;
  }
  function topKonum(T, b, t) {
    const B = T.toplar[b];
    let k = (t - B.gecikme) * 2 / B.adim;
    if (!(k > 0)) return -T.on;
    const yOn = T.on * 2;
    if (k <= yOn) return -T.on + k / 2;
    k -= yOn;
    for (const p of T.parcalar) { const c = CARP2[p.tur], u = (p.son - p.bas) * c; if (k <= u) return p.bas + k / c; k -= u; }
    return T.L;   // top tünelin sonunda, örtünün altında durur
  }
  function zeminAt(T, x) {
    if (x < 0) return "yol";
    for (const p of T.parcalar) if (x >= p.bas && x < p.son) return p.tur;
    return T.parcalar[T.parcalar.length - 1].tur;
  }
  const ortusme = (T, x, tur) => { let s = 0; for (const p of T.parcalar) if (p.tur === tur) s += Math.max(0, Math.min(x, p.son) - p.bas); return s; };
  function imza(T) {
    return [T.toplar.map(t => t.adim + ":" + t.gecikme).join(","), T.on, T.L, T.parcalar.map(q => q.tur[0] + q.bas).join(""), T.hedefler.map(h => h.top + ":" + h.x).join(",")].join("|");
  }

  // ---------- üretici (r() tüketim sırası SABİTTİR; şartname §3.1) ----------
  function deneme1(p, r, o) {
    const g = p.izgara, La = p.L[0], Lb = p.L[1], orta = (La + Lb) / 2;
    const Lk = o.final ? (r(), Lb) : (o.i % 2 === 0 ? tam(r, La, Math.floor(orta)) : tam(r, Math.ceil(orta), Lb));   // r#1
    let L = Lk * KARE;
    let onK = tam(r, p.on[0], p.on[1]); if (p.nefes) onK = p.on[1];                                                  // r#2
    let on = onK * KARE;
    const iki = r() < p.top2;                                                                                        // r#3
    const toplar = [{ adim: o.adim0, gecikme: 0, serit: 0 }], sirali = iki && p.kip === "sirali";
    if (iki) {
      const a = o.adim0, ad = [a / 2, a * 2 / 3, a * 3 / 2, a * 2].filter(v => Number.isInteger(v) && v % 2 === 0 && v >= 16 && v <= 80);
      if (!ad.length) return null;
      const a1 = ad[Math.floor(r() * ad.length)];                                                                    // r#4
      toplar.push({ adim: a1, gecikme: sirali ? 0 : tam(r, 0, 5) * 200, serit: 1 });                                 // r#5 (yalnız birlikte)
    }
    for (const t of toplar) while (on * t.adim < 700) on += KARE;                                                    // K5
    if (on + L > SERIT - SAG_PAY) L = SERIT - SAG_PAY - on;
    if (L < 30) return null;
    let k = tam(r, p.parca[0], p.parca[1]); if (p.nefes) k = p.parca[0];                                             // r#6
    k = Math.min(k, L / KARE); if (k < p.parca[0]) return null;
    const kes = []; let dn = 0;
    while (kes.length < k - 1 && dn++ < 60) { const c = tam(r, 1, L / g - 1) * g; if (c < KARE || c > L - KARE) continue; if (kes.every(q => Math.abs(q - c) >= KARE)) kes.push(c); }
    if (kes.length < k - 1) return null;
    kes.sort((x, y) => x - y);
    const sn = [0].concat(kes, [L]), parcalar = []; let onc = null;
    for (let j = 0; j < sn.length - 1; j++) { const s = p.turler.filter(t => t !== onc), tur = s[Math.floor(r() * s.length)]; parcalar.push({ tur, bas: sn[j], son: sn[j + 1] }); onc = tur; }
    if (p.turler.length > 1 && parcalar.length > 1 && !parcalar.some(q => q.tur !== "duz")) return null;
    const T = { on, L, parcalar, toplar, kip: iki ? p.kip : null, hedefler: [], izgara: g };
    let n = tam(r, p.hedef[0], p.hedef[1]); if (o.final) n = p.hedef[1]; else if (p.nefes) n = p.hedef[0]; if (iki) n = Math.max(n, 2);
    const gUst = n === 1 ? 3500 : p.no <= 20 ? 4200 : 5000, tUst = sirali ? 11000 : 9000;   // bekleme ölü zamanı: erken bölümlerde kısa gizli süre
    function aday(top) {
      const x = tam(r, 1, L / g - 1) * g, t = tKonum(T, top, x), gizli = t - tKonum(T, top, 0);
      if (gizli < 1500 || gizli > gUst || t > tUst) return false;                                                    // K1, K4
      const e = esikHesapla(p.z, gizli), tm = tamHesapla(gizli), iy = iyiHesapla(e, tm);
      if (!(tm < iy && iy < e)) return false;
      if (kes.some(c => Math.abs(tKonum(T, top, c) - t) < iy || Math.abs(c - x) < 2)) return false;                  // K2
      if (tKonum(T, top, L) - t < e + 100) return false;                                                             // K2 çıkış payı
      if (T.hedefler.some(h => Math.abs(h.t - t) < Math.max(600, h.esik + e + 100) || (h.top === top && Math.abs(h.x - x) < 10))) return false;   // K3, K6
      T.hedefler.push({ top, x, t, gizli, esik: e, tam: tm, iyi: iy }); return true;
    }
    let dd = 0;
    if (sirali) {
      const n0 = n - 1;
      while (T.hedefler.length < n0 && dd++ < 80) aday(0);
      if (T.hedefler.length < n0) return null;
      const son = T.hedefler.reduce((a, h) => (h.t + h.esik > a ? h.t + h.esik : a), 0);
      toplar[1].gecikme = Math.max(0, Math.ceil((son + 300 - on * toplar[1].adim) / 200) * 200);
      dd = 0; while (T.hedefler.length < n && dd++ < 80) aday(1);
      if (T.hedefler.length < n) return null;
    } else {
      while (T.hedefler.length < n && dd++ < 80) { const top = iki ? (T.hedefler.length < 2 ? T.hedefler.length : Math.floor(r() * 2)) : 0; aday(top); }
      if (T.hedefler.length < n) return null;
    }
    // K11: tanıtılan kavram hedefi gerçekten etkiler
    const dz = x => ortusme(T, x, "buz") + ortusme(T, x, "camur");
    if (parcalar.some(q => q.tur !== "duz") && !T.hedefler.some(h => dz(h.x) >= 5)) return null;
    if ((p.yeni === "buz" || p.yeni === "camur") && !T.hedefler.some(h => ortusme(T, h.x, p.yeni) >= 5)) return null;
    if (p.yeni === "karisik" && !T.hedefler.some(h => ortusme(T, h.x, "buz") >= 5 && ortusme(T, h.x, "camur") >= 5)) return null;
    if (p.yeni === "cokParca" && !T.hedefler.some(h => parcalar[1] && h.x > parcalar[1].son)) return null;
    T.hedefler.sort((a, b) => a.t - b.t);
    if (o.yasak && o.yasak.indexOf(imza(T)) >= 0) return null;                                                       // K12
    return T;
  }
  function tamamla(T, p, tohum, o, d, gevsek, ayna) {
    const son = T.hedefler[T.hedefler.length - 1];
    return {
      v: URETIM_SURUM, no: p.no, i: o.i | 0, tohum: tohum >>> 0, deneme: d, gevsek, z: p.z, on: T.on, L: T.L, parcalar: T.parcalar, toplar: T.toplar, kip: T.kip, hedefler: T.hedefler,
      izgara: T.izgara, yardim: p.yardim | 0, ayna: !!ayna, final: !!o.final, etiket: !!p.etiket,
      fazGizliBas: Math.min.apply(null, T.toplar.map((b, i) => tKonum(T, i, 0))), sureSon: son.t + son.esik + GECIKME_PAYI
    };
  }
  function tunelUret(p, tohum, o) {
    o = Object.assign({ i: 0, final: false, adim0: 40, yasak: null }, o || {});
    const th = karma(tohum >>> 0, URETIM_SURUM);
    const ayna = p.ayna > 0 && rng(karma(th, 7777))() < p.ayna;   // bağımsız akış
    istatistik.uretim++;
    for (let d = 0; d < MAKS_DENEME; d++) { istatistik.deneme++; const T = deneme1(p, rng(karma(th, d)), o); if (T) return tamamla(T, p, tohum, o, d, 0, ayna); }
    istatistik.gevsek[1]++;
    const p2 = profil(Math.max(1, p.no - 10));
    for (let d = 0; d < MAKS_DENEME; d++) { const T = deneme1(p2, rng(karma(th, 1000 + d)), o); if (T) return tamamla(T, p2, tohum, o, MAKS_DENEME, 1, false); }
    istatistik.gevsek[2]++;
    const p3 = Object.assign({}, p2, { top2: 0, hedef: [1, 1], yeni: null }), o3 = Object.assign({}, o, { yasak: null });
    for (let d = 0; d < MAKS_DENEME; d++) { const T = deneme1(p3, rng(karma(th, 2000 + d)), o3); if (T) return tamamla(T, p3, tohum, o, MAKS_DENEME, 2, false); }
    istatistik.gevsek[3]++;
    const y = yedekTunel(); y.i = o.i | 0; y.tohum = tohum >>> 0; y.final = !!o.final; return y;
  }
  // elle kurulan sabit tünel (yedek, alıştırma, demo, öğretici figürleri). z = 0.
  function ozelTunel(a) {
    const T = { on: a.on, L: a.L, parcalar: a.parcalar.map(q => ({ tur: q[0], bas: q[1], son: q[2] })), toplar: (a.toplar || [[a.adim || 50, 0]]).map((b, i) => ({ adim: b[0], gecikme: b[1], serit: i })), kip: a.kip || null, hedefler: [], izgara: a.izgara || 10 };
    a.hedefler.forEach(h => {
      const top = h[0], x = h[1], t = tKonum(T, top, x), gizli = t - tKonum(T, top, 0), e = esikHesapla(0, gizli), tm = tamHesapla(gizli);
      T.hedefler.push({ top, x, t, gizli, esik: e, tam: tm, iyi: iyiHesapla(e, tm) });
    });
    T.hedefler.sort((x, y) => x.t - y.t);
    const son = T.hedefler[T.hedefler.length - 1];
    return {
      v: URETIM_SURUM, no: 0, i: 0, tohum: 0, deneme: 0, gevsek: a.gevsek || 0, ozel: true, z: 0, on: T.on, L: T.L, parcalar: T.parcalar, toplar: T.toplar, kip: T.kip, hedefler: T.hedefler, izgara: T.izgara,
      yardim: a.yardim | 0, ayna: !!a.ayna, final: false, etiket: a.etiket !== false,
      fazGizliBas: Math.min.apply(null, T.toplar.map((b, i) => tKonum(T, i, 0))), sureSon: son.t + son.esik + GECIKME_PAYI
    };
  }
  const yedekTunel = () => ozelTunel({ on: 30, L: 50, adim: 50, parcalar: [["duz", 0, 50]], hedefler: [[0, 30]], gevsek: 3 });
  const alistirmaTuneli = () => ozelTunel({ on: 30, L: 50, adim: 50, parcalar: [["duz", 0, 50]], hedefler: [[0, 30]], yardim: 3 });

  // ---------- doğrulama (K1–K12; her şey yeniden hesaplanır) ----------
  function dogrula(T, p, yasak) {
    const hata = {}, ek = k => { hata[k] = 1; };
    try {
      const tamS = Number.isInteger, hd = T.hedefler, iki = T.toplar.length === 2;
      // K7 yapı
      let yapi = tamS(T.on) && tamS(T.L) && T.on % KARE === 0 && T.L % KARE === 0 && T.L >= KARE && T.on + T.L <= SERIT - SAG_PAY && Array.isArray(T.parcalar) && T.parcalar.length >= 1 && (T.toplar.length === 1 || iki) && hd.length >= 1;
      if (yapi) {
        let x = 0, onc = null;
        for (const q of T.parcalar) { if (!(q.tur in CARP2) || q.bas !== x || !tamS(q.son) || q.son - q.bas < KARE || q.tur === onc) yapi = false; x = q.son; onc = q.tur; }
        if (x !== T.L) yapi = false;
        const a0 = T.toplar[0].adim, serbest = T.ozel === true || T.gevsek === 3;
        if (!tamS(a0) || a0 % 2 !== 0 || a0 < 24 || a0 > 56 || (a0 % 4 !== 0 && !(serbest && !iki)) || T.toplar[0].gecikme !== 0) yapi = false;
        if (iki) {
          const a1 = T.toplar[1].adim, g1 = T.toplar[1].gecikme;
          if (!tamS(a1) || a1 % 2 !== 0 || a1 < 16 || a1 > 80 || [a0 / 2, a0 * 2 / 3, a0 * 3 / 2, a0 * 2].indexOf(a1) < 0 || !tamS(g1) || g1 < 0 || g1 % 200 !== 0) yapi = false;
          if (T.kip !== "sirali" && T.kip !== "birlikte") yapi = false;
        } else if (T.kip !== null) yapi = false;
        if (T.izgara !== 10 && T.izgara !== 5) yapi = false;
      }
      if (!yapi) { ek("K7"); return { ok: false, hatalar: Object.keys(hata) }; }
      // K5
      if (T.on < 2 * KARE || T.toplar.some(b => T.on * b.adim < 700)) ek("K5");
      const kes = T.parcalar.slice(1).map(q => q.bas), gUst = hd.length === 1 ? 3500 : 6000, tUst = T.kip === "sirali" ? 15000 : 9000;
      const gb = Math.min.apply(null, T.toplar.map((b, i) => tKonum(T, i, 0)));
      if (T.fazGizliBas !== gb) ek("K8");
      hd.forEach((h, i) => {
        if (!(h.top === 0 || (iki && h.top === 1)) || !tamS(h.x) || h.x <= 0 || h.x >= T.L) { ek("K7"); return; }
        const t = tKonum(T, h.top, h.x), gir = tKonum(T, h.top, 0), gizli = t - gir, e = esikHesapla(T.z, gizli), tm = tamHesapla(gizli), iy = iyiHesapla(e, tm);
        if (!tamS(t) || h.t !== t || h.gizli !== gizli || h.esik !== e || h.tam !== tm || h.iyi !== iy || !(tm < iy && iy < e)) ek("K8");
        if (i > 0 && !(hd[i - 1].t < h.t)) ek("K8");
        if (gizli < 1500 || gizli > gUst) ek("K1");
        if (kes.some(c => Math.abs(tKonum(T, h.top, c) - t) < iy || Math.abs(c - h.x) < 2) || tKonum(T, h.top, T.L) - t < e + 100) ek("K2");
        if (t > tUst) ek("K4");
        if (t - e < gir + 300 || t - e < gb + 300) ek("K10");
        for (let j = 0; j < i; j++) {
          const q = hd[j];
          if (Math.abs(q.t - h.t) < Math.max(600, q.esik + h.esik + 100)) ek("K3");
          if (q.top === h.top && Math.abs(q.x - h.x) < 10) ek("K6");
        }
      });
      if (T.kip === "sirali") {
        const son0 = hd.filter(h => h.top === 0).reduce((a, h) => Math.max(a, h.t + h.esik), 0);
        if (tKonum(T, 1, 0) < son0 + 300) ek("K10");
      }
      const son = hd[hd.length - 1];
      if (T.sureSon !== son.t + son.esik + GECIKME_PAYI) ek("K8");
      // K11a
      const dz = x => ortusme(T, x, "buz") + ortusme(T, x, "camur");
      if (T.parcalar.some(q => q.tur !== "duz") && !hd.some(h => dz(h.x) >= 5)) ek("K11");
      if (p) {
        if (p.yeni === "buz" || p.yeni === "camur") { if (!hd.some(h => ortusme(T, h.x, p.yeni) >= 5)) ek("K11"); }
        if (p.yeni === "karisik" && !hd.some(h => ortusme(T, h.x, "buz") >= 5 && ortusme(T, h.x, "camur") >= 5)) ek("K11");
        if (p.yeni === "cokParca" && !hd.some(h => T.parcalar[1] && h.x > T.parcalar[1].son)) ek("K11");
        if (T.gevsek === 0) {   // K9 profil uyumu
          const k = T.parcalar.length, n = hd.length;
          if (k < p.parca[0] || k > p.parca[1]) ek("K9");
          if (n < p.hedef[0] || n > Math.max(p.hedef[1], iki ? 2 : 0)) ek("K9");
          if (T.parcalar.some(q => p.turler.indexOf(q.tur) < 0)) ek("K9");
          if (T.izgara !== p.izgara || kes.some(c => c % p.izgara !== 0) || hd.some(h => h.x % p.izgara !== 0)) ek("K9");
          if (T.L < 30 || T.L > p.L[1] * KARE || T.on < p.on[0] * KARE) ek("K9");
          if (iki ? (T.kip !== p.kip || !hd.some(h => h.top === 0) || !hd.some(h => h.top === 1)) : T.kip !== null) ek("K9");
          if (T.z !== p.z) ek("K9");
        }
      }
      if (yasak && yasak.indexOf(imza(T)) >= 0) ek("K12");
      // ulaşılabilirlik: gerçekten oynat (yalnız yapı sağlamsa anlamlı)
      if (!Object.keys(hata).length) {
        if (kusursuzOyna(T).some(r => r.sinif !== "tam" || r.sapma !== 0)) ek("OYUN");
        hd.forEach((h, i) => {
          [[h.tam, "tam"], [-h.tam, "tam"], [h.tam + 1, "iyi"], [-h.tam - 1, "iyi"], [h.iyi, "iyi"], [-h.iyi, "iyi"], [h.esik, "yakin"], [-h.esik, "yakin"], [h.esik + 1, "iska"], [-h.esik - 1, "iska"]].forEach(c => {
            const K = ozelKosu(T); tunelBaslat(K);
            for (let j = 0; j < i; j++) dokun(K, hd[j].t);
            dokun(K, h.t + c[0]);
            if (!K.sonuc[i] || K.sonuc[i].sinif !== c[1]) ek("OYUN");
          });
        });
      }
    } catch (e) { ek("K7"); }
    const l = Object.keys(hata);
    return { ok: l.length === 0, hatalar: l };
  }
  function ozelKosu(T) { return kosuYeni({ mod: "alistirma", tuneller: [T] }); }
  function kusursuzOyna(T) {
    const K = ozelKosu(T); tunelBaslat(K);
    return T.hedefler.map(h => { const r = dokun(K, h.t); return r && r.sinif ? { sinif: r.sinif, sapma: r.sapma } : { sinif: "yut", sapma: null }; });
  }

  // ---------- tur temposu ve tur üretimi ----------
  const tempoSec = (p, r) => tam(r, p.vurus[0] / 40, p.vurus[1] / 40) * 4;   // adim (ms/birim)
  function turTemposu(kip, anahtar, p) {
    if (kip === "bolum") {
      const rT = rng(karma(tohumla("kor-tunel|bolum|" + p.no + "|tempo"), URETIM_SURUM)), a = tempoSec(p, rT); let b = a;
      if (p.tempoDegisir) { let k = 0; do { b = tempoSec(p, rT); k++; } while (b === a && k < 10); if (b === a) b = (a === p.vurus[0] / 10 ? p.vurus[1] / 10 : p.vurus[0] / 10); }
      return { adimA: a, adimB: b };
    }
    if (kip === "gunluk") { const a = tempoSec(p, rng(karma(karma(anahtar >>> 0, 999), URETIM_SURUM))); return { adimA: a, adimB: a }; }
    const a = tempoSec(p, rng(karma(karma(anahtar[0] >>> 0, 5000 + anahtar[1]), URETIM_SURUM)));
    return { adimA: a, adimB: a };
  }
  function bolumTunelleri(no) {
    const p = profil(no), tp = turTemposu("bolum", p.no, p), l = [], yasak = [];
    for (let i = 0; i < TUNEL_SAYISI; i++) {
      const T = tunelUret(p, tohumla("kor-tunel|bolum|" + p.no + "|" + i), { i, final: i === TUNEL_SAYISI - 1, adim0: p.tempoDegisir && i >= 4 ? tp.adimB : tp.adimA, yasak: p.no <= 10 ? yasak.slice(-1) : yasak });
      l.push(T); yasak.push(imza(T));
    }
    return l;
  }
  function gunlukTunelleri(gunTohum, no) {   // b.z ve b.r() KULLANILMAZ: yalnız tohum ve eşdeğer bölüm numarası
    const p = profil(no), gt = gunTohum >>> 0, a0 = turTemposu("gunluk", gt, p).adimA, l = [], yasak = [];
    for (let i = 0; i < GUNLUK_TUNEL; i++) { const T = tunelUret(p, karma(gt, i + 1), { i, final: i === GUNLUK_TUNEL - 1, adim0: a0, yasak }); l.push(T); yasak.push(imza(T)); }
    return l;
  }
  const sonsuzSeviye = (lv0, n) => { const ham = lv0 + 2 * n; return ham <= TOPLAM_BOLUM ? ham : 100 + ((ham - 121) % 21); };
  function sonsuzTunel(bas, n, lv0, adim0, yasak) {
    const p = profil(sonsuzSeviye(lv0, n));
    return tunelUret(p, karma(bas >>> 0, n + 1), { i: n, final: false, adim0, yasak: yasak || null });
  }
  function sonsuzSiradaki(K) {
    const p = profil(sonsuzSeviye(K.lv0, K.n));
    if (K.n % 8 === 0) K.adim0 = turTemposu("sonsuz", [K.bas, K.n / 8], p).adimA;
    const T = sonsuzTunel(K.bas, K.n, K.lv0, K.adim0, K.yasak.slice(-8));
    K.yasak.push(imza(T)); if (K.yasak.length > 16) K.yasak.shift();
    return T;
  }
  // hedefe kadar geçilen parçalar (tünel girişinden itibaren): etiketler, ekran okuyucu özeti, ıska açıklaması
  function vuruslar(T, hedefIndex) {
    const h = T.hedefler[hedefIndex]; if (!h) return [];
    const oran = T.toplar[h.top].adim / T.toplar[0].adim, l = [];
    for (const q of T.parcalar) { const a = Math.max(0, Math.min(h.x, q.son) - q.bas); if (a > 0) l.push({ tur: q.tur, kare: a / KARE, vurus: a / KARE * CARP2[q.tur] / 2 * oran }); }
    return l;
  }

  // ---------- puan, kombo, yıldız ----------
  function puanHesapla(sinif, sapma, tm) {
    if (sinif === "tam") return 100 + Math.round(50 * Math.max(0, tm - Math.abs(sapma)) / tm);
    return sinif === "iyi" ? 60 : sinif === "yakin" ? 30 : 0;
  }
  const carpan = kombo => Math.min(5, 1 + Math.floor(Math.max(0, kombo) / 4));
  const yildizOlcut = hedef => ({ isabet3: Math.ceil(.6 * hedef) });
  function yildizHesapla(o) {
    if (!o || !(o.bitti === true || o.bitti === "tamam")) return 0;
    if (o.iska === 0 && (o.tam + o.iyi) >= yildizOlcut(o.hedef).isabet3) return 3;
    return o.iska <= 1 ? 2 : 1;
  }
  function canHesapla(tuneller) { let H = 0; (tuneller || []).forEach(t => { H += t.hedefler.length; }); return 3 + Math.floor(Math.max(0, H - 8) / 8); }

  // ---------- koşu durum makinesi ----------
  function kosuYeni(a) {
    a = a || {};
    const mod = ["alistirma", "bolum", "gunluk", "sonsuz"].indexOf(a.mod) >= 0 ? a.mod : "bolum";
    const K = { mod, no: 1, tohum: (a.tohum >>> 0) || 0, gunluk: a.gunluk || null, n: 0, tuneller: null, tunel: null, can: 0, canBas: 0, canUst: 0, canVar: false,
      puan: 0, seri: 0, kombo: 0, enSeri: 0, iska: 0, tamSay: 0, iyiSay: 0, yakinSay: 0, hedefSay: 0, toplamKatki: 0, enYakin: null,
      bek: 0, sonKabul: EKSI, refrakterSon: EKSI, iptal: 0, iptalHak: 1, faz: "okuma", sonuc: [], kayit: [], bitti: null, yildiz: 0, ort: 0 };
    if (mod === "alistirma") { K.no = 0; K.tuneller = Array.isArray(a.tuneller) && a.tuneller.length ? a.tuneller : [alistirmaTuneli()]; }
    else if (mod === "bolum") { K.no = profil(a.no).no; K.tuneller = bolumTunelleri(K.no); K.canVar = true; K.can = K.canBas = K.canUst = canHesapla(K.tuneller); }
    else if (mod === "gunluk") { K.no = profil(a.no).no; K.tuneller = gunlukTunelleri(K.tohum, K.no); }
    else { K.bas = (a.bas >>> 0) || 1; K.lv0 = sinir(Math.floor(Number(a.lv0)) || 1, 1, TOPLAM_BOLUM); K.no = K.lv0; K.canVar = true; K.can = K.canBas = 3; K.canUst = 5; K.yasak = []; K.adim0 = 40; }
    K.tunel = K.tuneller ? K.tuneller[0] : sonsuzSiradaki(K);
    return K;
  }
  function tunelBaslat(K) { if (K.bitti || K.faz !== "okuma") return; K.faz = "hareket"; K.sonKabul = EKSI; K.refrakterSon = EKSI; }
  function kosuBitir(K, neden) {
    K.bitti = neden; K.ort = ortSapma(K);
    K.yildiz = yildizHesapla({ iska: K.iska, tam: K.tamSay, iyi: K.iyiSay, hedef: K.hedefSay, bitti: neden });
  }
  // bir hedefi kesinleştirir (sinif: tam|iyi|yakin|iska; s: sapma ms ya da null = kaçtı)
  function isle(K, sinif, s, tMs) {
    const T = K.tunel, i = K.bek, h = T.hedefler[i], onceSeri = K.seri, onceKombo = K.kombo, kacti = s == null;
    let puan = 0, canGeri = false;
    K.hedefSay++;
    if (sinif === "iska") { K.iska++; K.seri = 0; K.kombo = 0; K.toplamKatki += CEZA; if (K.canVar) K.can = Math.max(0, K.can - 1); }
    else {
      const m = Math.abs(s); K.toplamKatki += m; K.enYakin = K.enYakin == null ? Math.round(m) : Math.min(K.enYakin, Math.round(m));
      if (sinif === "tam") { K.tamSay++; K.seri++; K.kombo += 2; } else if (sinif === "iyi") { K.iyiSay++; K.seri++; K.kombo += 1; } else K.yakinSay++;
      puan = puanHesapla(sinif, s, h.tam) * carpan(K.kombo) * (T.final ? 2 : 1);
      K.puan += puan; K.enSeri = Math.max(K.enSeri, K.seri);
      if (K.seri > onceSeri && K.seri % 5 === 0 && K.canVar && K.can < K.canUst) { K.can++; canGeri = true; }
    }
    const m = kacti ? null : Math.abs(s);
    const r = { h: i, top: h.top, sinif, yon: kacti ? "kacti" : s < 0 ? "erken" : "gec", sapma: kacti ? null : s,
      ustSinifa: kacti || sinif === "tam" ? 0 : sinif === "iyi" ? m - h.tam : sinif === "yakin" ? m - h.iyi : m - h.esik,
      topX: kacti ? null : topKonum(T, h.top, tMs), puan, carpan: carpan(K.kombo), seri: K.seri, kombo: K.kombo, seriKirildi: sinif === "iska" && (onceSeri > 0 || onceKombo > 0), canGeri,
      kacanlar: [], tunelBitti: false, bitti: null };
    K.sonuc[i] = r; K.kayit.push({ n: K.n, h: i, sinif, sapma: r.sapma });
    K.bek++;
    if (K.canVar && K.can <= 0) { K.faz = "acik"; kosuBitir(K, K.mod === "sonsuz" ? "sonsuz" : "kayip"); }
    else if (K.bek >= T.hedefler.length) {
      K.faz = "acik";
      if (K.tuneller && K.n >= K.tuneller.length - 1) kosuBitir(K, "tamam");
    }
    r.tunelBitti = K.faz === "acik"; r.bitti = K.bitti;
    return r;
  }
  function kacir(K) {
    const T = K.tunel, sonraki = T.hedefler[K.bek + 1];
    const r = isle(K, "iska", null, null);
    if (sonraki) K.refrakterSon = sonraki.t - sonraki.esik;
    return r;
  }
  function zamanIlerle(K, tMs) {   // rAF ve test: kaçışı ancak GECIKME_PAYI sonra kesinleştirir
    const l = []; if (!K || K.faz !== "hareket" || !Number.isFinite(tMs)) return l;
    let h;
    while (K.faz === "hareket" && (h = K.tunel.hedefler[K.bek]) && tMs > h.t + h.esik + GECIKME_PAYI) l.push(kacir(K));
    return l;
  }
  function dokun(K, tMs) {   // tMs monoton olmayabilir; "tek hata en çok tek ıska"
    if (!K || K.faz !== "hareket" || !Number.isFinite(tMs)) return null;
    if (tMs < K.sonKabul + 150) return { yut: "cift", kacanlar: [] };
    const T = K.tunel, kacanlar = [];
    let h;
    while (K.faz === "hareket" && (h = T.hedefler[K.bek]) && tMs > h.t + h.esik) kacanlar.push(kacir(K));
    if (K.faz !== "hareket" || !(h = T.hedefler[K.bek])) return { yut: "bitti", kacanlar };
    if (tMs < tKonum(T, h.top, 0) + 300) return { yut: "henuz", kacanlar };
    if (tMs <= K.refrakterSon) return { yut: "refrakter", kacanlar };
    const s = tMs - h.t, m = Math.abs(s), sinif = m <= h.tam ? "tam" : m <= h.iyi ? "iyi" : m <= h.esik ? "yakin" : "iska";
    const r = isle(K, sinif, s, tMs);
    if (s < -h.esik) K.refrakterSon = h.t + h.esik;
    K.sonKabul = tMs; r.kacanlar = kacanlar;
    return r;
  }
  // duraklatma / sekme gizlenmesi / donma: çözülmüş hedeflerin sonucu KALICIDIR
  function tunelIptal(K, tMs) {
    if (!K || K.faz !== "hareket") return { tekrar: false, sonuclar: [] };
    // top henüz görünürken (hiçbir bilgi gizlenmedi, hiçbir hedef çözülmedi) duraklatma bedelsizdir: hak harcanmaz
    if (Number.isFinite(tMs) && K.bek === 0 && altFaz(K, tMs) === "gorunur") { K.faz = "okuma"; K.sonKabul = EKSI; K.refrakterSon = EKSI; return { tekrar: true, bedelsiz: true, sonuclar: [] }; }
    K.iptal++;
    if (K.iptalHak > 0) { K.iptalHak--; K.faz = "okuma"; K.sonKabul = EKSI; K.refrakterSon = EKSI; return { tekrar: true, sonuclar: [] }; }
    const l = []; while (K.faz === "hareket" && K.tunel.hedefler[K.bek]) l.push(kacir(K));
    return { tekrar: false, sonuclar: l };
  }
  function altFaz(K, tMs) {
    if (!K || K.faz === "okuma") return "okuma";
    if (K.faz === "acik") return "acik";
    const h = K.tunel.hedefler[K.bek]; if (!h) return "acik";
    return tMs >= tKonum(K.tunel, h.top, 0) ? "gizli" : "gorunur";
  }
  function tunelSonraki(K) {
    if (!K || K.bitti || K.faz !== "acik") return null;
    K.n++;
    if (K.mod === "sonsuz") { if (K.n % 5 === 0 && K.can < K.canUst) K.can++; K.tunel = sonsuzSiradaki(K); K.no = K.tunel.no; }
    else K.tunel = K.tuneller[K.n];
    K.bek = 0; K.sonKabul = EKSI; K.refrakterSon = EKSI; K.sonuc = []; K.faz = "okuma";
    return K.tunel;
  }
  const ortSapma = K => (K.hedefSay ? Math.round(K.toplamKatki / K.hedefSay) : 0);
  const KARE_EMOJI = { tam: "🟩", iyi: "🟨", yakin: "🟧", iska: "🟥" };
  const paylasimSatiri = K => K.kayit.map(k => KARE_EMOJI[k.sinif] || "🟥").join("");
  function egilim(K) {
    const l = K.kayit.filter(k => k.sapma != null && k.sinif !== "iska").map(k => k.sapma).sort((a, b) => a - b);
    if (!l.length) return { medyan: 0, n: 0 };
    const o = l.length >> 1;
    return { medyan: Math.round(l.length % 2 ? l[o] : (l[o - 1] + l[o]) / 2), n: l.length };
  }
  function medyan(l) { const s = l.slice().sort((a, b) => a - b), o = s.length >> 1; return s.length ? (s.length % 2 ? s[o] : (s[o - 1] + s[o]) / 2) : 0; }

  // ---------- sahne modeli (çizim için saf veri) ----------
  // gorunum: { acik: tünel saydam mı, sonuc: K.sonuc, etiket: vuruş etiketleri zorla açık, sayim: kare sayım rakamları }
  function sahneModeli(T, tMs, g) {
    g = g || {};
    const acik = !!g.acik, sonuc = g.sonuc || [], iki = T.toplar.length > 1, t = tMs == null ? -1 : tMs;
    const parcalar = T.parcalar.map(q => ({ x0: q.bas, x1: q.son, tur: q.tur, kare: (q.son - q.bas) / KARE, vurus: (q.son - q.bas) / KARE * CARP2[q.tur] / 2 }));
    const kareler = [], yarimlar = [];
    for (let x = -T.on; x <= T.L; x += KARE) kareler.push(x);
    if (T.izgara === 5) for (let x = 5; x < T.L; x += KARE) yarimlar.push(x);
    const hedefler = T.hedefler.map((h, i) => {
      const r = sonuc[i], sk = ms => [topKonum(T, h.top, h.t - ms), topKonum(T, h.top, h.t + ms)];
      return { i, x: h.x, serit: iki ? h.top : 0, top: h.top, durum: r ? r.sinif : null, yon: r ? r.yon : null, sapma: r ? r.sapma : null, kare: h.x / KARE, serit3: { tam: sk(h.tam), iyi: sk(h.iyi), yakin: sk(h.esik) } };
    });
    const toplar = T.toplar.map((b, i) => { const x = topKonum(T, i, t); return { x, serit: iki ? i : 0, top: i, gorunur: x < 0 || acik, zemin: zeminAt(T, x) }; });
    const hayaletler = acik ? sonuc.filter(r => r && r.topX != null).map(r => ({ h: r.h, x: sinir(r.topX, -T.on, T.L), serit: iki ? r.top : 0, top: r.top, sinif: r.sinif, yon: r.yon, sapma: r.sapma, sonda: r.topX >= T.L })) : [];
    const isik = [];
    if (!acik && tMs != null) for (let c = -T.on + KARE; c < T.L; c += KARE) {
      const kapsam = c <= 0 || T.yardim === 3 || (T.yardim === 2 && c < T.L / 2) || (T.yardim === 1 && c <= KARE);
      if (!kapsam) continue;
      const dt = t - tKonum(T, 0, c);
      if (dt >= 0 && dt < 240) isik.push({ x: c, guc: 1 - dt / 240, n: (c + T.on) / KARE });
    }
    return { on: T.on, L: T.L, iki, etiket: !!(T.etiket || g.etiket), izgara: T.izgara, final: !!T.final, parcalar, kareler, yarimlar, hedefler, toplar, hayaletler, isik, ortu: acik ? .18 : 1, ayna: !!T.ayna, acik };
  }
  // SAF yerleşim: şerit ölçüleri + bütün metin kutuları. o: { g: genişlik px, yazi: 11|13, olc(metin, px) → px, ond: ondalık ayırıcı, yatay }
  function sahneDuzeni(M, o) {
    o = o || {};
    const g = o.g || 300, yazi = o.yazi || 11, ond = o.ond || ",", olc = o.olc || ((m, px) => String(m).length * px * .62), iki = !!M.iki;
    const olcek = g / SERIT, sol = (SERIT - (M.on + M.L)) / 2;
    const X = x => { const u = (sol + M.on + x) * olcek; return M.ayna ? g - u : u; };
    const hH = iki ? 26 : 30, cH = iki ? 16 : 18, eH = iki ? 14 : 16, sH = iki ? (o.yatay ? 30 : 33) : (o.yatay ? 44 : 56), gH = iki ? sH * 2 : sH, satH = 14;
    const yC = hH, yE = hH + cH, yG = yE + eH, yS = yG + gH, h = yS + 2 * satH;
    const say = v => String(Math.round(v * 100) / 100).replace(".", ond);
    const kutular = [];
    const carpisir = (a, b) => a.x < b.x + b.w + 2 && b.x < a.x + a.w + 2 && a.y < b.y + b.h && b.y < a.y + a.h;
    function yerlestir(k, satirlar) {
      k.x = sinir(k.x, 1, Math.max(1, g - 1 - k.w));
      for (const y of satirlar) { k.y = y; if (!kutular.some(q => carpisir(k, q))) { kutular.push(k); return true; } }
      const x0 = k.x;
      for (let d = 2; d <= g; d += 2) for (const yon of [1, -1]) {
        const x = x0 + d * yon; if (x < 1 || x + k.w > g - 1) continue;
        for (const y of satirlar) { k.x = x; k.y = y; if (!kutular.some(q => carpisir(k, q))) { kutular.push(k); return true; } }
      }
      return false;   // sığmayan kutu çizilmez (aynı bilgi #serit-ad özetinde vardır)
    }
    // (1) parça etiketleri: kare uzunluğu ya da vuruş değeri
    M.parcalar.forEach((q, i) => {
      const a = X(q.x0), b = X(q.x1), pw = Math.abs(b - a), orta = (a + b) / 2;
      let metin = (M.etiket ? "♩" : "") + say(M.etiket ? q.vurus : q.kare), px = yazi, w = olc(metin, px);
      if (w > pw - 2) { px = yazi - 2; w = olc(metin, px); }
      if (w > pw - 2 && M.etiket) { metin = say(q.vurus); w = olc(metin, px); }
      if (w > pw - 2) return;
      kutular.push({ tip: "parcaEtiket", i, x: orta - w / 2, y: hH - px - 2, w, h: px, metin, px });
    });
    // (2) cetvel numaraları (tünel içi kare çizgileri)
    for (let n = 1; n < M.L / KARE; n++) { const metin = String(n), px = yazi - 1, w = olc(metin, px); kutular.push({ tip: "cetvelNo", i: n, x: X(n * KARE) - w / 2, y: yC + cH - px - 1, w, h: px, metin, px }); }
    // (3) hedef etiketleri: kare cinsinden konum (+ iki topta top işareti payı)
    M.hedefler.slice().sort((a, b) => X(a.x) - X(b.x)).forEach(hd => {
      const metin = say(hd.kare), px = yazi, isaret = iki ? px + 1 : 0, w = olc(metin, px) + isaret;
      yerlestir({ tip: "hedefEtiket", i: hd.i, top: hd.top, x: X(hd.x) - w / 2, y: 0, w, h: px, metin, px, isaret }, [yE, yE + eH]);
    });
    // (4) sonuç işaretleri (yalnız saydam gösterimde): ok + işaretli sayı
    if (M.acik) M.hedefler.filter(hd => hd.durum).sort((a, b) => X(a.x) - X(b.x)).forEach(hd => {
      const erkenOk = M.ayna ? "▶" : "◀", gecOk = M.ayna ? "◀" : "▶";
      const metin = hd.sapma == null ? "✗" : hd.sapma === 0 ? "0" : (hd.sapma < 0 ? erkenOk + "−" : gecOk + "+") + Math.abs(Math.round(hd.sapma)), px = yazi, w = olc(metin, px);
      yerlestir({ tip: "sonucIsaret", i: hd.i, top: hd.top, sinif: hd.durum, yon: hd.yon, x: X(hd.x) - w / 2, y: 0, w, h: px, metin, px }, [yS + 1, yS + 1 + satH]);
    });
    const serit = [];
    for (let i = 0; i < (iki ? 2 : 1); i++) serit.push({ y: yG + i * sH, h: sH });
    return { g, h, olcek, sol, yazi, X, bant: { harita: { y: 0, h: hH }, cetvel: { y: yC, h: cH }, etiket: { y: yE, h: eH }, govde: { y: yG, h: gH }, alt: { y: yS, h: 2 * satH } }, serit, topCap: Math.min(22, sH - 12, g < 340 ? 18 : 22), kutular };
  }

  // ---------- kayıt ----------
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const sayi = (x, a, b, v) => { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" && x.length < 30 ? Number(x) : NaN); return Number.isFinite(n) ? sinir(Math.floor(n), a, b) : v; };
  const ikili = (x, v) => (x === 0 || x === false ? 0 : x === 1 || x === true ? 1 : v);
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, eniyi: {}, rekor: 0, enSonsuz: 0, enSeri: 0, enYakin: null, parilti: 0, bitti120: false, gunIlk: {},
      ist: { tunel: 0, hedef: 0, tam: 0, iyi: 0, yakin: 0, iska: 0, bolum: 0, sonsuzKosu: 0, iptal: 0 }, sayac: { kusursuz: 0, sifir: 0 },
      rozet: {}, ay: { ses: 1, tit: 1, etiket: 0, kaydirma: 0, kayKaynak: null, kayOrnek: [] }, gorulen: { ogr: 0, hud: 0, balon: {} } };
  }
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      // bilinmeyen alanlar korunur (ileri sürüm uyumu); toplam boyut ve anahtar sayısı sınırlı (kota koruması)
      let bil = 0, boy = 0;
      Object.keys(ham).forEach(k => {
        if (!guvenli(k) || (k in d) || bil >= 40) return;
        let n; try { n = JSON.stringify(ham[k]); } catch (e) { return; }
        if (n === undefined || boy + n.length > 20000) return;
        d[k] = ham[k]; bil++; boy += n.length;
      });
      d.v = Math.max(1, sayi(ham.v, 1, 1e6, 1));   // ileri sürüm numarası düşürülmez
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      const bolumHaritasi = (kaynak, hedef, a, b) => {
        if (!nesneMi(kaynak)) return; let n = 0;
        Object.keys(kaynak).forEach(k => {
          if (n >= 120 || !guvenli(k) || !/^\d{1,3}$/.test(k)) return;
          const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return;
          const v = sayi(kaynak[k], 0, b, null); if (v != null && v >= a) { hedef[String(no)] = v; n++; }
        });
      };
      bolumHaritasi(ham.y, d.y, 1, 3); bolumHaritasi(ham.eniyi, d.eniyi, 0, 500);
      d.rekor = sayi(ham.rekor, 0, 1e9, 0); d.enSonsuz = sayi(ham.enSonsuz, 0, 1e6, 0); d.enSeri = sayi(ham.enSeri, 0, 1e6, 0); d.parilti = sayi(ham.parilti, 0, 1e7, 0);
      d.enYakin = ham.enYakin == null ? null : sayi(ham.enYakin, 0, 500, null);
      d.bitti120 = ham.bitti120 === true;
      if (nesneMi(ham.gunIlk)) Object.keys(ham.gunIlk).forEach(k => {
        const g = ham.gunIlk[k]; if (!guvenli(k) || !/^\d{4}-\d{2}-\d{2}$/.test(k) || !nesneMi(g)) return;
        const bitti = g.d === "bitti";
        d.gunIlk[k] = bitti ? { d: "bitti", ort: sayi(g.ort, 0, 500, 0), tam: sayi(g.tam, 0, 999, 0), hedef: sayi(g.hedef, 0, 999, 0), yildiz: sayi(g.yildiz, 0, 3, 0), satir: typeof g.satir === "string" ? g.satir.slice(0, 400) : "", iptal: sayi(g.iptal, 0, 99, 0) } : { d: "basladi" };
      });
      if (nesneMi(ham.ist)) Object.keys(d.ist).forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e9, 0); });
      if (nesneMi(ham.sayac)) Object.keys(d.sayac).forEach(k => { d.sayac[k] = sayi(ham.sayac[k], 0, 1e9, 0); });
      if (nesneMi(ham.rozet)) { let n = 0; Object.keys(ham.rozet).forEach(k => { if (n < 60 && guvenli(k) && /^[a-z0-9_-]{1,32}$/i.test(k) && ham.rozet[k]) { d.rozet[k] = 1; n++; } }); }
      if (nesneMi(ham.ay)) {
        d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.etiket = ikili(ham.ay.etiket, 0);
        d.ay.kaydirma = sayi(ham.ay.kaydirma, -120, 120, 0);
        d.ay.kayKaynak = ham.ay.kayKaynak === "oto" || ham.ay.kayKaynak === "elle" ? ham.ay.kayKaynak : null;
        if (Array.isArray(ham.ay.kayOrnek)) d.ay.kayOrnek = ham.ay.kayOrnek.slice(0, 12).map(x => sayi(x, -500, 500, null)).filter(x => x != null);
      }
      if (nesneMi(ham.gorulen)) {
        d.gorulen.ogr = ikili(ham.gorulen.ogr, 0); d.gorulen.hud = ikili(ham.gorulen.hud, 0);
        if (nesneMi(ham.gorulen.balon)) { let n = 0; Object.keys(ham.gorulen.balon).forEach(k => { if (n < 40 && guvenli(k) && /^[a-z0-9_]{1,16}$/i.test(k) && ham.gorulen.balon[k]) { d.gorulen.balon[k] = 1; n++; } }); }
      }
    } catch (e) { return varsayilanKayit(); }
    return d;
  }
  // depodan okur; ham metin bozuksa bozuk alanına koyar (yazılmaz: ilk kaydetmede game.js saklar)
  function kayitOku(depo, anahtar) {
    let ham = null, bozuk = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try {
      const p = JSON.parse(ham);
      if (!nesneMi(p)) bozuk = String(ham).slice(0, 20000);   // null / dizi / sayı / metin: varsayılana dön, ham değer yedeklensin
      else return { kayit: kayitTemizle(p), bozuk: null };
    } catch (e) { bozuk = String(ham).slice(0, 20000); }
    return { kayit: varsayilanKayit(), bozuk };
  }
  // yeni gün girişi eklenirken 40'ı aşan en eski anahtarlar düşer (yalnız yazarken)
  function gunIlkBudama(S) { const l = Object.keys(S.gunIlk).sort(); while (l.length > 40) delete S.gunIlk[l.shift()]; }

  const KT = { SURUM, URETIM_SURUM, KARE, SERIT, SAG_PAY, CEZA, GECIKME_PAYI, TUNEL_SAYISI, GUNLUK_TUNEL, TOPLAM_BOLUM, BOLGE_BOY, KAYIT_ANAHTAR, MAKS_DENEME, CARP2, KAVRAMLAR, istatistik,
    tohumla, karma, rng, profil, gerekenKavramlar, esikHesapla, tamHesapla, iyiHesapla, tKonum, topKonum, zeminAt, ortusme,
    tunelUret, yedekTunel, alistirmaTuneli, ozelTunel, imza, dogrula, kusursuzOyna, turTemposu, bolumTunelleri, gunlukTunelleri, sonsuzTunel, sonsuzSeviye, vuruslar,
    puanHesapla, carpan, yildizHesapla, yildizOlcut, canHesapla, kosuYeni, tunelBaslat, tunelIptal, zamanIlerle, dokun, altFaz, tunelSonraki, ortSapma, paylasimSatiri, egilim, medyan,
    sahneModeli, sahneDuzeni, varsayilanKayit, kayitTemizle, kayitOku, gunIlkBudama };
  if (typeof module !== "undefined" && module.exports) module.exports = KT;
  kok.KT = KT;
})(typeof window !== "undefined" ? window : globalThis);
