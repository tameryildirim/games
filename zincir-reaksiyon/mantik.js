"use strict";
// Zincir Reaksiyon · SAF mantık (DOM yok). Simülasyon, seviye üretici, çözücü, puan/yıldız, kayıt temizleme.
// Tarayıcıda window.ZR, Node'da module.exports. Bağımlılık yalnız ZORLUK (zorluk.js).
// Üretim tamamen tohumludur: aynı numara (ve aynı ek) hep aynı seviyeyi verir; rastgelelik ve saat kullanılmaz.
(function () {
  const Z = typeof ZORLUK !== "undefined" ? ZORLUK : require("./zorluk.js");
  const UST = 1000, KAYIT = "zincir-reaksiyon-v1", YIL = 1;
  const MEK = ["dinamit", "yag", "tuz", "roket"];
  // yön kodu: 0 yukarı, 1 sağa, 2 aşağı, 3 sola; çaprazlar 4..7
  const YONLER = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
  // tur: ışın yönü sayısı (4 düz, 8 hepsi, 1 = nesnenin yönü), menzil, fitil (tur)
  const TUR = {
    bomba: { isin: 4, menzil: 1, fitil: 1, simge: "💣", harf: "B" },
    dinamit: { isin: 4, menzil: 3, fitil: 2, simge: "🧨", harf: "D" },
    yag: { isin: 8, menzil: 1, fitil: 1, simge: "🛢️", harf: "Y" },
    roket: { isin: 1, menzil: 99, fitil: 1, simge: "🚀", harf: "R" },
    tuz: { isin: 0, menzil: 0, fitil: 0, simge: "🧂", harf: "T" },
  };
  const FITIL = { bomba: 1, dinamit: 2, yag: 1, roket: 1, tuz: 0 };

  function hash32(a, b, c) { let x = 0x811c9dc5; for (const n of [a, b, c]) { x ^= (n >>> 0); x = Math.imul(x, 0x01000193); } return x >>> 0; }
  function tohumlu(x) {   // mulberry32
    let a = x >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let y = Math.imul(a ^ (a >>> 15), 1 | a); y ^= y + Math.imul(y ^ (y >>> 7), 61 | y); return ((y ^ (y >>> 14)) >>> 0) / 4294967296; };
  }
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));

  // ------------------------------------------------------------------ simülasyon (tek doğruluk kaynağı)
  // girdi: W, H, nesneler [{t,x,y,dir}] (tuz dahil), kivilcim {x,y}
  function sim(W, H, nesneler, kivilcim) {
    const g = new Array(W * H).fill(null);
    let hedefSayisi = 0;
    nesneler.forEach(o => {
      g[o.y * W + o.x] = { t: o.t, x: o.x, y: o.y, dir: o.dir | 0, ates: 0, yandi: false };
      if (o.t !== "tuz") hedefSayisi++;
    });
    const tumKalan = () => { const k = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[y * W + x]; if (c && c.t !== "tuz" && !c.yandi) k.push({ x, y, t: c.t }); } return k; };
    const s = kivilcim && kivilcim.x >= 0 && kivilcim.y >= 0 && kivilcim.x < W && kivilcim.y < H ? g[kivilcim.y * W + kivilcim.x] : null;
    if (!s || s.t === "tuz") return { kazandi: false, turSayisi: 0, olaylar: [], kalan: tumKalan(), patlayanSayisi: 0, hedefSayisi };
    s.ates = FITIL[s.t];
    const olaylar = []; let tur = 0, patSay = 0;
    for (let guard = 0; guard < 100; guard++) {
      if (!g.some(c => c && c.ates > 0)) break;
      tur++;
      const pat = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = g[y * W + x];
        if (c && c.ates > 0) { c.ates--; if (c.ates === 0) { c.yandi = true; pat.push(c); } }
      }
      const baglar = [];
      for (const c of pat) {
        const T = TUR[c.t];
        const yonler = c.t === "roket" ? [YONLER[c.dir & 3]] : YONLER.slice(0, T.isin);
        for (const d of yonler) {
          for (let k = 1; k <= T.menzil; k++) {
            const nx = c.x + d[0] * k, ny = c.y + d[1] * k;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) break;
            const h = g[ny * W + nx];
            if (!h) continue;
            if (h.t !== "tuz" && !h.yandi && h.ates === 0) { h.ates = FITIL[h.t]; baglar.push({ kx: c.x, ky: c.y, hx: nx, hy: ny }); }
            break;
          }
        }
      }
      olaylar.push({ tur, patlayan: pat.map(c => ({ x: c.x, y: c.y, t: c.t })), baglar });
      pat.forEach(c => { g[c.y * W + c.x] = null; patSay++; });
    }
    const kalan = tumKalan();
    return { kazandi: kalan.length === 0, turSayisi: tur, olaylar, kalan, patlayanSayisi: patSay, hedefSayisi };
  }

  // ------------------------------------------------------------------ seviye üretici
  function dene(no, ek, b, v, zorla) {
    const r = tohumlu((Math.imul(no, 2654435761) ^ Math.imul((ek >>> 0) + 1, 0x9E3779B1) ^ Math.imul(v + 1, 0x85EBCA6B) ^ 0x5bd1e995) >>> 0);
    const z = b.z;
    let W = Z.basamak(z, [[0, 4], [.1, 5], [.5, 6]]), H = Z.basamak(z, [[0, 4], [.1, 5], [.3, 6], [.6, 7]]);
    if (no <= 3) { W = 4; H = 4; }
    let N = Z.basamak(z, [[0, 3], [.06, 4], [.12, 5], [.2, 6], [.3, 7], [.4, 8], [.5, 9], [.65, 10], [.8, 11]]);
    N = Math.max(3, Math.min(N, Math.floor(W * H * 0.42)));
    if (zorla) N = Math.min(N, 5);
    let k = no <= 3 ? 0 : (z >= .35 ? 2 : 1);
    if ((b.tur === "nefes" || b.tur === "yeni") && k > 1) k--;
    const turler = ["bomba"].concat(b.acik.filter(x => x !== "tuz"));
    const objs = [], seg = new Set();
    const occ = (x, y) => objs.some(o => o.x === x && o.y === y);
    const sec = () => { if (b.yeni && b.yeni !== "tuz" && !objs.some(o => o.t === b.yeni)) return b.yeni; return turler[Math.floor(r() * turler.length)]; };
    // 1. kök
    const rc = Math.floor(r() * W) + Math.floor(r() * H) * W;
    const kokT = sec();
    objs.push({ t: kokT, x: rc % W, y: (rc / W) | 0, dir: Math.floor(r() * 4), p: -1 });
    // 2. büyütme
    while (objs.length < N) {
      let ok = false;
      for (let a = 0; a < 60 && !ok; a++) {
        const pi = r() < .6 ? Math.max(0, objs.length - 1 - Math.floor(r() * 2)) : Math.floor(r() * objs.length), P = objs[pi], T = TUR[P.t];
        const yonler = P.t === "roket" ? [YONLER[P.dir]] : YONLER.slice(0, T.isin);
        const d = yonler[Math.floor(r() * yonler.length)];
        const maxs = P.t === "roket" ? Math.max(W, H) - 1 : T.menzil, s = 1 + Math.floor(r() * maxs);
        const cells = []; let kotu = false;
        for (let q = 1; q <= s; q++) {
          const x = P.x + d[0] * q, y = P.y + d[1] * q;
          if (x < 0 || y < 0 || x >= W || y >= H || occ(x, y)) { kotu = true; break; }
          cells.push(y * W + x);
        }
        if (kotu) continue;
        const c = cells[cells.length - 1];
        if (seg.has(c)) continue;
        cells.forEach(q => seg.add(q));
        objs.push({ t: sec(), x: c % W, y: (c / W) | 0, dir: Math.floor(r() * 4), p: pi });
        ok = true;
      }
      if (!ok) return null;
    }
    // 3. tuz
    const nt = b.yeni === "tuz" ? 2 : (b.acik.includes("tuz") ? Math.floor(r() * (1 + z * 4)) : 0);
    const tuz = [];
    for (let a = 0; a < nt * 10 && tuz.length < nt; a++) {
      const c = Math.floor(r() * W * H), x = c % W, y = (c / W) | 0;
      if (occ(x, y) || seg.has(c) || tuz.some(q => q.x === x && q.y === y)) continue;
      tuz.push({ x, y });
    }
    const tuzObj = tuz.map(q => ({ t: "tuz", x: q.x, y: q.y }));
    // 4. doğrulama 1: kurucu tahta kökten kazanmalı
    const tam = sim(W, H, objs.map(o => ({ t: o.t, x: o.x, y: o.y, dir: o.dir })).concat(tuzObj), { x: objs[0].x, y: objs[0].y });
    if (!tam.kazandi) return { hata: true };
    const dmin = zorla ? 1 : Z.ara(z, 2, 6);
    if (tam.turSayisi < dmin) return null;
    // 5. çanta
    const idx = objs.map((o, i) => i).slice(1), cocuklu = new Set(objs.map(o => o.p)), canta = [];
    for (let q = 0; q < k && idx.length; q++) {
      const w = idx.map(i => cocuklu.has(i) ? 2 : 1); let top = w.reduce((a, c) => a + c, 0), x = r() * top, j = 0;
      for (; j < idx.length; j++) { x -= w[j]; if (x <= 0) break; }
      j = Math.min(j, idx.length - 1); canta.push(idx[j]); idx.splice(j, 1);
    }
    const zeminO = objs.filter((o, i) => !canta.includes(i));
    // 7. kolaylık denetimi (örnekleme)
    const bos = [];
    for (let c = 0; c < W * H; c++) if (!zeminO.some(o => o.y * W + o.x === c) && !tuz.some(q => q.y * W + q.x === c)) bos.push(c);
    const S = 300; let kazan = 0;
    for (let s = 0; s < S; s++) {
      const bo = zeminO.map(o => ({ t: o.t, x: o.x, y: o.y, dir: o.dir })).concat(tuzObj);
      for (const bi of canta) {
        if (r() < .1) continue;
        const c = bos[Math.floor(r() * bos.length)];
        const d = Math.floor(r() * 4);
        if (bo.some(o => o.y * W + o.x === c)) continue;
        bo.push({ t: objs[bi].t, x: c % W, y: (c / W) | 0, dir: d });
      }
      const hs = bo.filter(o => o.t !== "tuz"), sp = hs[Math.floor(r() * hs.length)];
      if (sim(W, H, bo, { x: sp.x, y: sp.y }).kazandi) kazan++;
    }
    const oran = kazan / S, esik = no <= 3 ? 1 : (z < .1 ? .5 : z < .4 ? .3 : z < .7 ? .12 : .06);
    if (!zorla && oran > esik) return null;
    const zemin = zeminO.map(o => o.t === "roket" ? { t: o.t, x: o.x, y: o.y, dir: o.dir } : { t: o.t, x: o.x, y: o.y })
      .concat(tuz.map(q => ({ t: "tuz", x: q.x, y: q.y }))).sort((p, q) => p.y - q.y || p.x - q.x);
    return {
      n: no, ek: ek >>> 0, v, W, H, z, tur: b.tur, yeni: b.yeni, zemin,
      canta: canta.map(i => ({ t: objs[i].t })), hak: 3, hedef: N,
      cozum: { kivilcim: { x: objs[0].x, y: objs[0].y }, yerles: canta.map((i, q) => ({ i: q, x: objs[i].x, y: objs[i].y, dir: objs[i].t === "roket" ? objs[i].dir : 0 })) },
      derinlik: tam.turSayisi, oran,
    };
  }
  function uret(no, ek) {
    no = Math.max(1, Math.floor(no) || 1); ek = ek >>> 0 || 0;
    const b = Z.bilgi(no, MEK);
    for (let v = 0; v < 80; v++) {
      const L = dene(no, ek, b, v, false);
      if (L && L.hata) throw new Error("kurucu tahta kazanmadi: " + no);
      if (L) return L;
    }
    const L = dene(no, ek, b, 0, true);
    if (L && L.hata) throw new Error("kurucu tahta kazanmadi: " + no);
    if (L) return L;
    throw new Error("seviye üretilemedi: " + no);
  }

  // ------------------------------------------------------------------ yardımcılar
  // seviye + yerleşim → sim girdisi
  function tahta(L, yerles, kivilcim) {
    const ns = L.zemin.map(o => ({ t: o.t, x: o.x, y: o.y, dir: o.dir | 0 }));
    (yerles || []).forEach(p => { if (p) ns.push({ t: L.canta[p.i].t, x: p.x, y: p.y, dir: p.dir | 0 }); });
    return sim(L.W, L.H, ns, kivilcim);
  }
  // çözücü (bağımsız kaba kuvvet): tüm çanta yerleşimleri x yönler x kıvılcım hedefleri. opt.ilk: ilk kazananda dur
  function coz(L, opt) {
    opt = opt || {};
    const dolu = new Set(L.zemin.map(o => o.y * L.W + o.x)), bos = [];
    for (let c = 0; c < L.W * L.H; c++) if (!dolu.has(c)) bos.push(c);
    let toplam = 0, kazanan = 0, ornek = null, dur = false;
    const yerles = [];
    const bitir = () => {
      const ns = L.zemin.map(o => ({ t: o.t, x: o.x, y: o.y, dir: o.dir | 0 }));
      yerles.forEach(p => { if (p) ns.push({ t: L.canta[p.i].t, x: p.x, y: p.y, dir: p.dir }); });
      for (const o of ns) {
        if (o.t === "tuz") continue;
        toplam++;
        if (sim(L.W, L.H, ns, { x: o.x, y: o.y }).kazandi) { kazanan++; if (!ornek) ornek = { kivilcim: { x: o.x, y: o.y }, yerles: yerles.filter(Boolean).map(p => Object.assign({}, p)) }; if (opt.ilk) { dur = true; return; } }
      }
    };
    const rec = (i, kullanilan) => {
      if (dur) return;
      if (i === L.canta.length) { bitir(); return; }
      yerles[i] = null; rec(i + 1, kullanilan);
      const roket = L.canta[i].t === "roket";
      for (const c of bos) {
        if (kullanilan.has(c)) continue;
        for (let d = 0; d < (roket ? 4 : 1); d++) {
          yerles[i] = { i, x: c % L.W, y: (c / L.W) | 0, dir: d };
          kullanilan.add(c); rec(i + 1, kullanilan); kullanilan.delete(c);
          if (dur) return;
        }
      }
      yerles[i] = null;
    };
    rec(0, new Set());
    return { kazanan, toplam, ornek };
  }

  function yildizHesapla(ates, ipucu) { return ates === 1 && ipucu === 0 ? 3 : (ates <= 2 && ipucu <= 1 ? 2 : 1); }
  function puanHesapla(olaylar, yildiz, kullanilmayanParca, kusursuzSeri) {
    let taban = 0;
    (olaylar || []).forEach(e => { taban += 10 * (e.patlayan ? e.patlayan.length : 0) * e.tur; });
    const carpan = 1 + 0.1 * Math.min(5, Math.max(0, kusursuzSeri | 0));
    return Math.round(taban * carpan + 100 * (yildiz | 0) + 25 * (kullanilmayanParca | 0));
  }

  // elle tasarlanmış örnek seviye (demo): 5x3, doğru çözüm 5 tur
  function ornekSeviye() {
    return {
      n: 0, ek: 0, v: 0, W: 5, H: 3, z: 0, tur: "normal", yeni: null, ornek: true,
      zemin: [{ t: "bomba", x: 0, y: 1 }, { t: "bomba", x: 2, y: 1 }, { t: "bomba", x: 3, y: 1 }, { t: "bomba", x: 3, y: 2 }],
      canta: [{ t: "bomba" }], hak: 3, hedef: 5,
      cozum: { kivilcim: { x: 0, y: 1 }, yerles: [{ i: 0, x: 1, y: 1, dir: 0 }] }, derinlik: 5, oran: 0,
    };
  }

  // ------------------------------------------------------------------ kayıt
  const ZEHIR = { "__proto__": 1, "constructor": 1, "prototype": 1 };
  const sayi = (x, d) => (typeof x === "number" && isFinite(x) && x >= 0 ? Math.floor(x) : d);
  function varsayilanKayit() { return { v: YIL, max: 1, yildiz: {}, puan: {}, kusursuz: 0, enKusursuz: 0, ist: { ates: 0, patlayan: 0, enZincir: 0, cozulen: 0 }, ses: true, tit: true, hiz: 1, dil: null, az: null }; }
  function kayitTemizle(k) {
    const o = varsayilanKayit();
    if (!k || typeof k !== "object" || Array.isArray(k)) return o;
    for (const a of Object.keys(k)) if (!ZEHIR[a] && !(a in o)) o[a] = k[a];
    o.max = sinir(sayi(Number(k.max), 1) || 1, 1, UST);
    ["yildiz", "puan"].forEach(ad => {
      const kaynak = k[ad]; o[ad] = {};
      if (kaynak && typeof kaynak === "object" && !Array.isArray(kaynak)) for (const n of Object.keys(kaynak)) {
        const no = Number(n); if (ZEHIR[n] || !Number.isInteger(no) || no < 1 || no > UST) continue;
        const v = kaynak[n]; if (typeof v !== "number" || !isFinite(v) || v < 0) continue;
        o[ad][no] = ad === "yildiz" ? Math.min(3, Math.floor(v)) : Math.floor(v);
      }
    });
    o.kusursuz = sayi(k.kusursuz, 0); o.enKusursuz = Math.max(sayi(k.enKusursuz, 0), 0);
    const ist = k.ist && typeof k.ist === "object" ? k.ist : {};
    for (const a of Object.keys(ist)) if (!ZEHIR[a]) o.ist[a] = ist[a];
    ["ates", "patlayan", "enZincir", "cozulen"].forEach(a => { o.ist[a] = sayi(ist[a], 0); });
    o.ses = typeof k.ses === "boolean" ? k.ses : true; o.tit = typeof k.tit === "boolean" ? k.tit : true;
    o.hiz = k.hiz === 2 ? 2 : 1;
    o.dil = typeof k.dil === "string" && k.dil ? k.dil : null;
    o.az = typeof k.az === "boolean" ? k.az : null;
    o.v = YIL;
    return o;
  }

  const ZR = { UST, KAYIT, YIL, MEK, TUR, FITIL, YONLER, sim, uret, dene, coz, tahta, yildizHesapla, puanHesapla, kayitTemizle, varsayilanKayit, tohumlu, hash32, ornekSeviye };
  if (typeof window !== "undefined") window.ZR = ZR;
  if (typeof module !== "undefined" && module.exports) module.exports = ZR;
})();
