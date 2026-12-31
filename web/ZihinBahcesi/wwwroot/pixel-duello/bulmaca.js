"use strict";
// Pixel Düello · bulmaca motoru. SAF fonksiyonlar: rastgelelik yalnızca tohumlu üreteçten, saat ve DOM kullanılmaz.
// Aynı tohum + aynı tür + aynı zorluk = bütün cihazlarda birebir aynı bulmaca (meydan okuma kodu bu yüzden çalışır).
(function (G) {
  const TURLER = ["sayi", "esles", "dizi", "sira"];
  const REF = { sayi: 20000, esles: 30000, dizi: 22000, sira: 20000 };   // tipik insan süresi (ms)
  const LIMIT = 45000;                                                    // tur süre sınırı (ms)
  const DNF = 4999;                                                       // koddaki "bitiremedi" işareti (santisaniye)
  const SALT = "pixel-duello/1";
  const BOT_FAK = [0, 1.5, 1.05, .82];                                    // seviye 1..3 (ref süreyle çarpım)

  function mulberry32(a) { a |= 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function karma(s) { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  function karis(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function gauss(r) { let u = 0, v = 0; while (u < 1e-9) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  // ---- tur sırası ----
  function turTipi(seed, idx) { const r = mulberry32((seed >>> 0) ^ 0x5eed1234); const sira = karis(r, TURLER); return sira[((idx % 4) + 4) % 4]; }
  function turTohumu(seed, idx) { return ((seed >>> 0) ^ Math.imul(idx + 1, 0x9E3779B1)) >>> 0; }

  // ================= SAYI: toplamı hedefe getir =================
  function uretSayi(seed, diff) {
    const r = mulberry32(seed), max = 9 + diff * 3, adimlar = [];
    for (let a = 0; a < 3; a++) {
      const k = diff === 0 ? 2 : diff === 1 ? (a === 2 ? 3 : 2) : (a === 0 ? 2 : 3);
      for (let deneme = 0; deneme < 200; deneme++) {
        const havuz = karis(r, Array.from({ length: max }, (_, i) => i + 1)).slice(0, 9);
        const idx = karis(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, k);
        const hedef = idx.reduce((t, i) => t + havuz[i], 0);
        if (havuz.indexOf(hedef) >= 0) continue;          // tek hücre hedefe eşitse belirsiz olur
        adimlar.push({ hedef, sayilar: havuz, cozum: idx.slice().sort((x, y) => x - y) }); break;
      }
    }
    return { tip: "sayi", diff, adimlar };
  }
  // ================= EŞLEŞ: hafıza çiftleri =================
  const EMBLEM = 12;
  function uretEsles(seed, diff) {
    const r = mulberry32(seed), ids = karis(r, Array.from({ length: EMBLEM }, (_, i) => i)).slice(0, 6);
    const deste = karis(r, ids.concat(ids));
    return { tip: "esles", diff, deste };
  }
  // ================= DİZİ: eksik halka =================
  function aileler(diff) { return diff === 0 ? ["arit", "geo", "kare"] : diff === 1 ? ["arit", "geo", "kare", "artan", "alt"] : ["arit", "geo", "kare", "artan", "alt", "fib", "lin"]; }
  function dizi6(r, aile) {
    const s = [];
    if (aile === "arit") { let a = ri(r, 1, 20), d = ri(r, 2, 9); for (let i = 0; i < 6; i++) s.push(a + d * i); }
    else if (aile === "geo") { let a = ri(r, 1, 4), q = ri(r, 2, 3); for (let i = 0; i < 6; i++) s.push(a * Math.pow(q, i)); }
    else if (aile === "kare") { const o = ri(r, 1, 4); for (let i = 0; i < 6; i++) s.push((i + o) * (i + o)); }
    else if (aile === "artan") { let a = ri(r, 1, 12), d = ri(r, 1, 4), e = ri(r, 1, 3); for (let i = 0; i < 6; i++) { s.push(a); a += d + e * i; } }
    else if (aile === "alt") { let a = ri(r, 1, 15), p = ri(r, 2, 9), q = ri(r, 1, 6); if (p === q) q++; for (let i = 0; i < 6; i++) { s.push(a); a += (i % 2 === 0) ? p : q; } }
    else if (aile === "fib") { let a = ri(r, 1, 5), b = ri(r, 1, 6); s.push(a, b); for (let i = 2; i < 6; i++) s.push(s[i - 1] + s[i - 2]); }
    else { let a = ri(r, 1, 5), m = 2, c = ri(r, -1, 3); for (let i = 0; i < 6; i++) { s.push(a); a = m * a + c; } }
    return s;
  }
  // Gösterilen 5 terim için, hangi kural ailesi uyuyorsa onun tahmin ettiği 6. terimleri döndürür.
  function adaylar(p) {
    const n = p.length, out = [], d = []; for (let i = 1; i < n; i++) d.push(p[i] - p[i - 1]);
    if (d.every(x => x === d[0])) out.push(p[n - 1] + d[0]);                                   // sabit fark
    const d2 = []; for (let i = 1; i < d.length; i++) d2.push(d[i] - d[i - 1]);
    if (d2.every(x => x === d2[0])) out.push(p[n - 1] + d[d.length - 1] + d2[0]);                 // sabit 2. fark (kare, artan fark)
    if (p[0] !== 0 && p.every(x => x > 0)) { const q = p[1] / p[0]; if (Number.isInteger(q) && q > 1 && p.every((x, i) => i === 0 || x === p[i - 1] * q)) out.push(p[n - 1] * q); }
    if (d.length >= 4 && d.every((x, i) => x === d[i % 2])) out.push(p[n - 1] + d[(d.length) % 2]);  // dönüşümlü ekleme
    if (p.every((x, i) => i < 2 || x === p[i - 1] + p[i - 2])) out.push(p[n - 1] + p[n - 2]);     // fibonacci benzeri
    if (d[0] !== 0 && d.length >= 3) { const m = d[1] / d[0]; if (Number.isInteger(m) && m !== 0) { const c = p[1] - m * p[0]; if (p.every((x, i) => i === 0 || x === m * p[i - 1] + c)) out.push(m * p[n - 1] + c); } }
    return out;
  }
  function uretDizi(seed, diff) {
    const r = mulberry32(seed), al = aileler(diff), sorular = [], kullan = [];
    for (let q = 0; q < 5; q++) {
      let s = null, aile = null;
      for (let deneme = 0; deneme < 120 && !s; deneme++) {
        aile = al[(q + ri(r, 0, al.length - 1)) % al.length];
        if (deneme < 40 && kullan.length && aile === kullan[kullan.length - 1] && al.length > 1) continue;   // art arda aynı kural olmasın
        const t = dizi6(r, aile), goster = t.slice(0, 5), cevap = t[5];
        if (cevap > 2000 || goster.some(x => x < 0) || goster.every(x => x === goster[0])) continue;
        const ad = adaylar(goster);
        if (!ad.length || ad.some(x => x !== cevap)) continue;                    // belirsizse at
        s = t;
      }
      if (!s) { const a = ri(r, 1, 9), d = ri(r, 2, 5); s = [0, 1, 2, 3, 4, 5].map(i => a + d * i); aile = "arit"; }
      kullan.push(aile);
      const goster = s.slice(0, 5), cevap = s[5], son = goster[4], fark = goster[4] - goster[3];
      const aday = karis(r, [cevap + 1, cevap - 1, cevap + 2, cevap - 2, cevap + ri(r, 3, 9), cevap - ri(r, 3, 9), son + fark * 2, cevap * 2, son + 1, cevap + 10, cevap - 10]);
      const yanlis = [];
      for (const v of aday) { if (v !== cevap && v >= 0 && yanlis.indexOf(v) < 0 && adaylar(goster).indexOf(v) < 0) yanlis.push(v); if (yanlis.length === 3) break; }
      for (let v = cevap + 3; yanlis.length < 3; v++) if (v !== cevap && yanlis.indexOf(v) < 0) yanlis.push(v);
      const sec = karis(r, yanlis.concat([cevap]));
      sorular.push({ aile, goster, cevap, sec, dogru: sec.indexOf(cevap) });
    }
    return { tip: "dizi", diff, sorular };
  }
  // ================= SIRA: 1..N'i sırayla bul =================
  function uretSira(seed, diff) {
    const r = mulberry32(seed), n = diff === 0 ? 12 : diff === 1 ? 16 : 20;
    return { tip: "sira", diff, cols: 4, n, dizi: karis(r, Array.from({ length: n }, (_, i) => i + 1)) };
  }

  function uret(tip, seed, diff) {
    seed = seed >>> 0; diff = Math.max(0, Math.min(2, diff | 0));
    if (tip === "sayi") return uretSayi(seed, diff);
    if (tip === "esles") return uretEsles(seed, diff);
    if (tip === "dizi") return uretDizi(seed, diff);
    return uretSira(seed, diff);
  }

  // ---- durum makinesi ----
  function yeni(p) {
    if (p.tip === "sayi") return { adim: 0, secili: [], hata: 0, bitti: false };
    if (p.tip === "esles") return { acik: [], esl: p.deste.map(() => false), bekle: false, hata: 0, eslesen: 0, bitti: false };
    if (p.tip === "dizi") return { soru: 0, hata: 0, bitti: false };
    return { sonraki: 1, hata: 0, bitti: false };
  }
  function hamle(p, s, m) {
    if (s.bitti) return { ev: "yok" };
    if (p.tip === "sayi") {
      const a = p.adimlar[s.adim], i = m.i;
      if (!(i >= 0 && i < 9)) return { ev: "yok" };
      const k = s.secili.indexOf(i); if (k >= 0) s.secili.splice(k, 1); else s.secili.push(i);
      const top = s.secili.reduce((t, x) => t + a.sayilar[x], 0);
      if (top > a.hedef) { s.secili = []; s.hata++; return { ev: "hata" }; }
      if (top === a.hedef && s.secili.length >= 2) { s.adim++; s.secili = []; if (s.adim >= p.adimlar.length) { s.bitti = true; return { ev: "bitti" }; } return { ev: "adim" }; }
      return { ev: "sec" };
    }
    if (p.tip === "esles") {
      if (m.t === "kapat") { s.acik = []; s.bekle = false; return { ev: "kapat" }; }
      const i = m.i;
      if (s.bekle || !(i >= 0 && i < p.deste.length) || s.esl[i] || s.acik.indexOf(i) >= 0) return { ev: "yok" };
      s.acik.push(i);
      if (s.acik.length < 2) return { ev: "ac" };
      const a = s.acik[0], b = s.acik[1];
      if (p.deste[a] === p.deste[b]) { s.esl[a] = s.esl[b] = true; s.acik = []; s.eslesen++; if (s.eslesen >= p.deste.length / 2) { s.bitti = true; return { ev: "bitti" }; } return { ev: "esle" }; }
      s.bekle = true; s.hata++; return { ev: "yanlis" };
    }
    if (p.tip === "dizi") {
      const q = p.sorular[s.soru];
      if (!(m.i >= 0 && m.i < 4)) return { ev: "yok" };
      if (q.sec[m.i] === q.cevap) { s.soru++; if (s.soru >= p.sorular.length) { s.bitti = true; return { ev: "bitti" }; } return { ev: "adim" }; }
      s.hata++; return { ev: "hata" };
    }
    const i = m.i; if (!(i >= 0 && i < p.n)) return { ev: "yok" };
    if (p.dizi[i] === s.sonraki) { s.sonraki++; if (s.sonraki > p.n) { s.bitti = true; return { ev: "bitti" }; } return { ev: "adim" }; }
    if (p.dizi[i] < s.sonraki) return { ev: "yok" };
    s.hata++; return { ev: "hata" };
  }
  function adimSayisi(p) { return p.tip === "sayi" ? p.adimlar.length : p.tip === "esles" ? p.deste.length / 2 : p.tip === "dizi" ? p.sorular.length : p.n; }
  function ilerleme(p, s) {
    if (s.bitti) return 1;
    const n = adimSayisi(p);
    if (p.tip === "sayi") return s.adim / n; if (p.tip === "esles") return s.eslesen / n; if (p.tip === "dizi") return s.soru / n; return (s.sonraki - 1) / n;
  }
  // Çözücü: bir hamle listesi üretir (testler ve doğrulama için). esles için kapat hamleleri dahil.
  function coz(p) {
    const m = [];
    if (p.tip === "sayi") p.adimlar.forEach(a => a.cozum.forEach(i => m.push({ i })));
    else if (p.tip === "esles") { const gor = {}; p.deste.forEach((d, i) => { if (gor[d] === undefined) gor[d] = i; else { m.push({ i: gor[d] }); m.push({ i }); } }); }
    else if (p.tip === "dizi") p.sorular.forEach(q => m.push({ i: q.dogru }));
    else for (let v = 1; v <= p.n; v++) m.push({ i: p.dizi.indexOf(v) });
    return m;
  }
  function refSure(p) { const f = p.tip === "sira" ? p.n / 16 : p.tip === "sayi" ? 1 + .15 * p.diff : p.tip === "dizi" ? 1 + .1 * p.diff : 1; return Math.round(REF[p.tip] * f); }

  // ---- bot / hayalet ilerleme planı ----
  function planKur(p, tohum, toplam, bitmez) {
    const r = mulberry32((tohum >>> 0) ^ 0xB07B07), n = adimSayisi(p), w = [];
    let top = 0; for (let i = 0; i < n; i++) { const x = .55 + r(); w.push(x); top += x; }
    const t = []; let c = 0; for (let i = 0; i < n; i++) { c += w[i] / top * toplam; t.push(c); }
    return { toplam, n, t, bitmez: !!bitmez };
  }
  function botPlan(p, tohum, seviye) {
    seviye = Math.max(1, Math.min(3, seviye | 0));
    const r = mulberry32((tohum >>> 0) ^ 0xB07AA1), ham = refSure(p) * BOT_FAK[seviye] * Math.exp(.2 * gauss(r));
    return planKur(p, tohum, Math.round(Math.max(5000, Math.min(42000, ham))), false);
  }
  function hayaletPlan(p, tohum, santisn) {
    if (santisn >= DNF) return planKur(p, tohum, LIMIT, true);
    return planKur(p, tohum, Math.max(1000, santisn * 10), false);
  }
  // t (ms) anında 0..1 ilerleme; bitmez planda en çok .7
  function planIlerleme(pl, t) {
    if (pl.bitmez) return Math.max(0, Math.min(.7, t / pl.toplam * .7));
    if (t >= pl.toplam) return 1; if (t <= 0) return 0;
    let prev = 0; for (let i = 0; i < pl.n; i++) { if (t < pl.t[i]) return (i + (t - prev) / (pl.t[i] - prev)) / pl.n; prev = pl.t[i]; }
    return 1;
  }
  function planBitti(pl, t) { return !pl.bitmez && t >= pl.toplam; }

  // ---- meydan okuma kodu ----
  function adTemizle(a) { return String(a == null ? "" : a).replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 12); }
  function imza(seed, t, ad) { return karma(seed + "|" + t.join(",") + "|" + ad + "|" + SALT).toString(36).padStart(7, "0"); }
  function kodUret(o) {
    const seed = o.seed >>> 0, t = o.t.map(x => Math.max(0, Math.min(DNF, Math.round(x)))), ad = adTemizle(o.ad);
    return ["PD1", seed.toString(36)].concat(t.map(x => x.toString(36)), [encodeURIComponent(ad), imza(seed, t, ad)]).join(".");
  }
  function kodOku(s) {
    try {
      s = String(s == null ? "" : s).trim();
      const m = /PD1\.[0-9a-z]{1,7}\.[0-9a-z]{1,4}\.[0-9a-z]{1,4}\.[0-9a-z]{1,4}\.[^.\s#&]*\.[0-9a-z]{7}/i.exec(s);
      if (!m) return { ok: false, hata: "bicim" };
      const p = m[0].split("."); if (p.length !== 7) return { ok: false, hata: "bicim" };
      const seed = parseInt(p[1], 36), t = [parseInt(p[2], 36), parseInt(p[3], 36), parseInt(p[4], 36)];
      if (!(seed >= 0 && seed <= 4294967295) || t.some(x => !(x >= 0 && x <= DNF))) return { ok: false, hata: "aralik" };
      let ad; try { ad = adTemizle(decodeURIComponent(p[5])); } catch (e) { return { ok: false, hata: "bicim" }; }
      if (imza(seed, t, ad) !== p[6].toLowerCase()) return { ok: false, hata: "imza" };
      return { ok: true, seed, t, ad };
    } catch (e) { return { ok: false, hata: "bicim" }; }
  }
  function gunNo(y, a, g) { return Math.floor(Date.UTC(y, a, g) / 86400000); }
  function gunlukTohum(gun) { return karma("pd-gunluk-" + gun); }

  G.DBULMACA = { TURLER, REF, LIMIT, DNF, EMBLEM, mulberry32, karma, turTipi, turTohumu, uret, yeni, hamle, ilerleme, adimSayisi, coz, refSure, botPlan, hayaletPlan, planIlerleme, planBitti, adaylar, kodUret, kodOku, adTemizle, gunNo, gunlukTohum };
})(typeof window !== "undefined" ? window : globalThis);
