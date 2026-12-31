"use strict";
// İnatçı Karınca · saf oyun mantığı (DOM yok, Math.random YOK; rastgelelik yalnız tohumludur).
// game.js, demo.js, ogretici.js ve test/ bunu kullanır.
//
// Kavramlar (hücre dizini c = y * w + x):
//   harita H = { w, h, z:[w*h], a (karınca), s (şeker), k:[kırıntılar, sayısal artan], y:[yuva 0|1 tane] }
//   z: 0 boş · 1 kaya · 2 çamur (girmek 2 adım) · 3 tek yön ↑ · 4 → · 5 ↓ · 6 ←
//   TEK yol tanımı: yolBul (oyun, üretici, çözücü, demo, öğretici hepsi aynı işlevi kullanır).
//   Çözülebilirlik GARANTİSİ: üretici kuruluş taşlarıyla haritayı kurar; parKapisi/enAzTas par'ı kesinleştirir; dogrula() YENİDEN hesaplar.
(function (kok) {
  const SURUM = 1, URETIM_SURUM = 1, TOPLAM_BOLUM = 120, BOLGE_BOY = 20, KAYIT_ANAHTAR = "inatci-karinca-v1", MAKS_TAS = 6;
  const YON = [{ ad: "yukari", dx: 0, dy: -1 }, { ad: "sag", dx: 1, dy: 0 }, { ad: "asagi", dx: 0, dy: 1 }, { ad: "sol", dx: -1, dy: 0 }];
  const INF = 1e9;
  const istatistik = { deneme: 0, uretim: 0, asama: [0, 0, 0, 0], enDeneme: 0, dugum: 0 };

  // ---------- tohumlu rastgele ----------
  function tohumla(s) {   // FNV-1a 32 bit (Cekicilik.saf.tohum ile aynı)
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
  function tabanZ(no) { const n = Math.max(1, no); const t = Math.min(1, Math.log(1 + (n - 1) / 80) / Math.log(1 + 999 / 80)); return +(.05 + .85 * t).toFixed(3); }
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const say = (a, b) => a - b;
  const sirala = d => d.sort(say);           // SAYISAL sıralama (karşılaştırıcısız sort YASAK)
  const esitDizi = (a, b) => { if (a === b) return true; if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const icinde = (d, x) => d.indexOf(x) >= 0;
  function kumeAnahtar(sirali) { let k = 0; for (let i = 0; i < sirali.length; i++) k = k * 64 + (sirali[i] + 1); return k; }
  function kumeKarsilastir(a, b) { for (let i = 0; i < a.length && i < b.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return a.length - b.length; }
  function karistirR(dizi, r) {
    const a = dizi.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(r() * (i + 1))); const x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  // ---------- zorluk eğrisi ----------
  // bant: [w, h, kaya, camur, tekyon, K, kirinti, ek, maksCozum, maksEsit, yuva]
  const BANTLAR = [
    [5, 6, 8, 0, 0, 1, 1, 2, 4, 1, 0], [5, 6, 8, 0, 0, 2, 2, 2, 4, 1, 0], [5, 7, 8, 0, 0, 2, 3, 2, 4, 3, 0], [6, 6, 8, 0, 0, 2, 3, 2, 3, 3, 0],
    [6, 6, 7, 0, 0, 3, 3, 2, 4, 3, 0], [6, 7, 7, 0, 0, 3, 3, 2, 4, 99, 0], [6, 7, 7, 0, 0, 3, 4, 2, 3, 99, 0], [6, 7, 8, 0, 0, 3, 4, 2, 2, 99, 0],
    [5, 7, 3, 4, 0, 2, 2, 1, 3, 99, 0], [6, 6, 4, 4, 0, 2, 3, 1, 3, 99, 0], [6, 7, 5, 4, 0, 3, 3, 1, 4, 99, 0], [6, 7, 5, 5, 0, 3, 4, 1, 3, 99, 0],
    [5, 7, 3, 0, 2, 2, 2, 1, 3, 99, 0], [6, 6, 4, 0, 3, 2, 3, 1, 3, 99, 0], [6, 7, 4, 3, 2, 3, 3, 1, 4, 99, 0], [6, 7, 5, 3, 2, 3, 4, 1, 3, 99, 0],
    [6, 7, 6, 2, 1, 3, 3, 1, 3, 99, 1], [6, 7, 6, 3, 2, 3, 4, 1, 3, 99, 1], [6, 7, 7, 3, 2, 3, 4, 1, 2, 99, 1], [6, 7, 7, 3, 2, 4, 4, 1, 4, 99, 1],
    [6, 7, 7, 4, 2, 3, 4, 1, 2, 99, 1], [6, 7, 7, 4, 2, 4, 4, 1, 3, 99, 1], [6, 7, 6, 4, 3, 4, 4, 1, 3, 99, 1], [6, 7, 6, 4, 3, 4, 4, 1, 3, 99, 1]
  ];
  function profil(no) {
    let n = Math.floor(Number(no)); if (!Number.isFinite(n)) n = 1;
    n = sinir(n, 1, TOPLAM_BOLUM);
    const bant = Math.floor((n - 1) / 5), B = BANTLAR[bant], d = (n - 1) % 5;
    const K = B[5];
    const p = { no: n, z: tabanZ(n), bant: bant + 1, w: B[0], h: B[1], kaya: B[2], camur: B[3], tekyon: B[4], K, kirinti: B[6], ek: 0, maksCozum: 0, maksEsit: B[9], yuva: B[10], ag: 0, minUzak: 0 };
    if (n >= 4 && n <= 5) p.kirinti = 2;
    p.maksCozum = Math.max(K >= 4 ? 2 : 1, B[8] + (d === 0 ? 1 : 0) - (d === 4 ? 1 : 0));
    p.ek = Math.max(0, B[7] - (d === 4 && n >= 20 ? 1 : 0));
    p.ag = (K === 2 || K === 3) ? (d <= 1 ? 1 : d >= 3 ? 2 : 0) : 0;
    p.minUzak = Math.floor((p.w + p.h) / 2);
    return p;
  }
  function sureHesapla(par, kirinti, n0) { return sinir(16 + 10 * par + 3 * kirinti + Math.round(0.4 * n0 * par), 30, 120); }
  function maratonLv(i) { const L = 1 + 2 * i + Math.floor(i * i / 12); return L <= 120 ? L : 110 + (i % 11); }

  // ---------- yol: TEK tanım ----------
  const _d = new Int32Array(64), _b = new Uint8Array(64);
  function maske(H, tas) {
    if (tas instanceof Uint8Array) return tas;
    const m = new Uint8Array(H.w * H.h);
    if (tas) for (let i = 0; i < tas.length; i++) m[tas[i]] = 1;
    return m;
  }
  // Şekerden geriye Dijkstra (n ≤ 42 → O(n²)). Ters kenar kuralı: maliyet ve tek yön kısıtı GİRİLEN hücreye (u) aittir.
  function mesafe(H, m, d) {
    const w = H.w, h = H.h, z = H.z, n = w * h, b = _b;
    for (let i = 0; i < n; i++) { d[i] = INF; b[i] = 0; }
    d[H.s] = 0;
    for (;;) {
      let u = -1, en = INF;
      for (let i = 0; i < n; i++) if (!b[i] && d[i] < en) { en = d[i]; u = i; }
      if (u < 0) break;
      b[u] = 1;
      const zu = z[u], mal = zu === 2 ? 2 : 1, ux = u % w, uy = (u - ux) / w, du = d[u] + mal;
      for (let y = 0; y < 4; y++) {
        if (zu >= 3 && zu - 3 !== y) continue;
        const px = ux - YON[y].dx, py = uy - YON[y].dy;
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const p = py * w + px;
        if (z[p] === 1 || m[p]) continue;
        if (du < d[p]) d[p] = du;
      }
    }
    return d;
  }
  function uzaklik(H, tas) {
    const m = maske(H, tas), d = mesafe(H, m, _d), n = H.w * H.h, o = new Array(n);
    for (let i = 0; i < n; i++) o[i] = d[i] >= INF ? Infinity : d[i];
    return o;
  }
  function yolBul(H, tas) {
    const w = H.w, h = H.h, z = H.z, m = maske(H, tas), d = mesafe(H, m, _d);
    if (d[H.a] >= INF) return null;
    const yol = [H.a], esit = [], uz = d[H.a];
    let c = H.a, koruma = 0;
    while (c !== H.s && koruma++ < 400) {
      const cx = c % w, cy = (c - cx) / w;
      let sec = -1, sy = 0;
      for (let y = 0; y < 4; y++) {
        const vx = cx + YON[y].dx, vy = cy + YON[y].dy;
        if (vx < 0 || vy < 0 || vx >= w || vy >= h) continue;
        const v = vy * w + vx;
        if (z[v] === 1 || m[v]) continue;
        if (z[v] >= 3 && z[v] - 3 !== y) continue;
        if ((z[v] === 2 ? 2 : 1) + d[v] === d[c]) { sy++; if (sec < 0) sec = v; }
      }
      if (sec < 0) return null;
      if (sy > 1) esit.push(c);
      yol.push(sec); c = sec;
    }
    return { yol, uzunluk: uz, esit };
  }
  function kazanir(H, yol) {
    if (!yol) return false;
    const d = Array.isArray(yol) ? yol : yol.yol; if (!d) return false;
    for (let i = 0; i < H.k.length; i++) if (!icinde(d, H.k[i])) return false;
    for (let i = 0; i < H.y.length; i++) if (icinde(d, H.y[i])) return false;
    return true;
  }
  function kapsananlar(H, yol) { const d = Array.isArray(yol) ? yol : (yol && yol.yol) || []; return H.k.filter(c => icinde(d, c)); }
  function komsular(H, c) {
    const w = H.w, x = c % w, y = (c - x) / w, o = [];
    for (let i = 0; i < 4; i++) { const nx = x + YON[i].dx, ny = y + YON[i].dy; if (nx >= 0 && ny >= 0 && nx < w && ny < H.h) o.push(ny * w + nx); }
    return o;
  }
  function yakinlar(H, yol) {
    const d = Array.isArray(yol) ? yol : (yol && yol.yol) || [];
    return H.k.filter(c => !icinde(d, c) && komsular(H, c).some(v => icinde(d, v)));
  }
  function konabilir(H, c) {
    if (!(c >= 0 && c < H.w * H.h)) return false;
    return c !== H.a && c !== H.s && (H.z[c] === 0 || H.z[c] === 2) && !icinde(H.k, c) && !icinde(H.y, c);
  }
  function uyuyanlar(H, tas) {
    const t = Array.from(tas || []), p = yolBul(H, t), o = [];
    if (!p) return o;
    for (let i = 0; i < t.length; i++) {
      const q = yolBul(H, t.filter((x, j) => j !== i));
      if (q && esitDizi(q.yol, p.yol)) o.push(t[i]);
    }
    return o;
  }
  // Kazanma anında etkisiz taşlar düşer (son konan önce; yol birebir aynı kalıyorsa).
  function buda(H, tas) {
    const t = Array.from(tas || []), p = yolBul(H, t), dusen = [];
    if (!p) return { kalan: t, dusen };
    let kalan = t.slice();
    for (let i = t.length - 1; i >= 0; i--) {
      const dene = kalan.filter(x => x !== t[i]), q = yolBul(H, dene);
      if (q && esitDizi(q.yol, p.yol)) { kalan = dene; dusen.push(t[i]); }
    }
    return { kalan, dusen };
  }

  // ---------- çözücü ----------
  function ekle(T, c) { const n = T.slice(); n.push(c); return sirala(n); }
  function enAzTas(H, ust) {
    let katman = new Map(); katman.set(0, []);
    let dugum = 0;
    for (let L = 0; L <= ust; L++) {
      const cozum = [], sonraki = new Map();
      katman.forEach(T => {
        const p = yolBul(H, T); dugum++;
        if (!p) return;
        if (kazanir(H, p)) { cozum.push(T); return; }
        if (L >= ust) return;
        for (let i = 0; i < p.yol.length; i++) {
          const c = p.yol[i];
          if (!konabilir(H, c) || icinde(T, c)) continue;
          const N = ekle(T, c), key = kumeAnahtar(N);
          if (!sonraki.has(key)) sonraki.set(key, N);
        }
      });
      if (cozum.length) { cozum.sort(kumeKarsilastir); return { par: L, sayi: cozum.length, cozumler: cozum, dugum }; }
      katman = sonraki;
    }
    return { par: -1, sayi: 0, cozumler: [], dugum };
  }
  function parKapisi(H, K, maksCozum) {
    let katman = new Map(); katman.set(0, []);
    for (let L = 0; L <= K; L++) {
      let cozumSay = 0; const sonraki = new Map(); let az = false, cok = false;
      katman.forEach(T => {
        if (az || cok) return;
        const p = yolBul(H, T);
        if (!p) return;
        if (kazanir(H, p)) { if (L < K) { az = true; return; } cozumSay++; if (cozumSay > maksCozum) cok = true; return; }
        if (L >= K) return;
        for (let i = 0; i < p.yol.length; i++) {
          const c = p.yol[i];
          if (!konabilir(H, c) || icinde(T, c)) continue;
          const N = ekle(T, c), key = kumeAnahtar(N);
          if (!sonraki.has(key)) sonraki.set(key, N);
        }
      });
      if (az) return "az";
      if (cok) return "cok";
      if (L === K) return cozumSay ? "tamam" : "yok";
      katman = sonraki;
    }
    return "yok";
  }
  function permutasyonlar(a) {   // sözlük sırasıyla (a sayısal sıralı)
    const o = [];
    (function f(kal, onek) { if (!kal.length) { o.push(onek); return; } for (let i = 0; i < kal.length; i++) f(kal.filter((x, j) => j !== i), onek.concat(kal[i])); })(a.slice(), []);
    return o;
  }
  function acgozlu(H, S) {
    const p0 = yolBul(H, []); if (!p0) return false;
    const ilk = kapsananlar(H, p0.yol).length;
    const perm = permutasyonlar(sirala(S.slice()));
    for (let q = 0; q < perm.length; q++) {
      let onceki = ilk, tas = [], ok = true;
      for (let i = 0; i < perm[q].length; i++) {
        tas.push(perm[q][i]);
        const y = yolBul(H, tas);
        if (!y) { ok = false; break; }
        const k = kapsananlar(H, y.yol).length;
        if (k <= onceki) { ok = false; break; }
        onceki = k;
      }
      if (ok) return true;
    }
    return false;
  }
  function cozumSirasi(H, S) {
    const perm = permutasyonlar(sirala(S.slice()));
    for (let q = 0; q < perm.length; q++) {
      const tas = []; let ok = true;
      for (let i = 0; i < perm[q].length; i++) {
        const y = yolBul(H, tas);
        if (!y || !icinde(y.yol, perm[q][i])) { ok = false; break; }
        tas.push(perm[q][i]);
      }
      if (ok) return perm[q];
    }
    return sirala(S.slice());
  }

  // ---------- elle yazılmış haritalar ----------
  const EL = [null,
    { w: 5, h: 6, z: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0], a: 27, s: 6, k: [8], y: [] },
    { w: 5, h: 6, z: [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], a: 26, s: 0, k: [2], y: [] },
    { w: 5, h: 6, z: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 0], a: 23, s: 5, k: [1], y: [] }
  ];
  const Y2a = { w: 5, h: 6, z: [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1], a: 23, s: 5, k: [1, 12], y: [] };
  const Y2b = { w: 6, h: 6, z: [0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0], a: 24, s: 3, k: [5, 31, 34], y: [] };
  const Y3 = { w: 6, h: 7, z: [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1], a: 38, s: 1, k: [8, 20, 37], y: [] };
  const YEDEK = [EL[1], Y2a, Y2b, Y3];

  function haritaKopya(H0) { return { w: H0.w, h: H0.h, z: H0.z.slice(), a: H0.a, s: H0.s, k: sirala((H0.k || []).slice()), y: (H0.y || []).slice() }; }
  function elBolum(H0, ayar) {
    ayar = ayar || {};
    const H = haritaKopya(H0), p0 = yolBul(H, []), c = enAzTas(H, 4);
    const n0 = p0 ? p0.yol.filter(x => konabilir(H, x)).length : 0;
    const par = c.par, hak = ayar.hak != null ? ayar.hak : Math.min(MAKS_TAS, par + 2);
    const sure = ayar.sure != null ? ayar.sure : sureHesapla(par, H.k.length, n0);
    return { v: 1, us: URETIM_SURUM, no: ayar.no || 0, tohum: 0, H, par, hak, sure, cozum: c.cozumler[0], cozumler: c.cozumler.slice(0, 6), cozumSayisi: c.sayi,
      kurulus: c.cozumler[0] ? c.cozumler[0].slice() : [], K: par, kirinti: H.k.length, ek: hak - par, asama: 0, deneme: 0, p0: p0 ? p0.yol : [], n0 };
  }
  let _yedekPar = null;
  function yedekBolum(pr, tohum) {
    if (!_yedekPar) _yedekPar = YEDEK.map(H => enAzTas(H, 4).par);
    const uygun = []; YEDEK.forEach((H, i) => { if (_yedekPar[i] <= pr.K) uygun.push(H); });
    const H = uygun[tohum % uygun.length], par0 = enAzTas(H, 4).par;
    const b = elBolum(H, { hak: Math.min(MAKS_TAS, par0 + pr.ek), no: pr.no });
    b.asama = 3; b.tohum = tohum;
    return b;
  }

  // ---------- üretici ----------
  function rIdx(r, uzunluk) { return Math.min(uzunluk - 1, Math.floor(r() * uzunluk)); }
  function dene(P, r) {
    const w = P.w, h = P.h, n = w * h;
    // 1. karınca ve şeker
    const D = karistirR(Array.from({ length: n }, (_, i) => i), r);
    const a = D[0];
    let s = -1;
    for (let i = 1; i < n; i++) {
      const c = D[i];
      if (Math.abs((a % w) - (c % w)) + Math.abs(Math.floor(a / w) - Math.floor(c / w)) >= P.minUzak) { s = c; break; }
    }
    if (s < 0) return null;
    const kalan = D.filter(c => c !== a && c !== s);
    // 2. kaya, çamur, tek yön
    const z = new Array(n).fill(0);
    let q = 0;
    for (let i = 0; i < P.kaya; i++) z[kalan[q++]] = 1;
    for (let i = 0; i < P.camur; i++) z[kalan[q++]] = 2;
    for (let i = 0; i < P.tekyon; i++) {
      const c = kalan[q++], rr = r(), cx = c % w, cy = Math.floor(c / w), gecerli = [];
      for (let k = 0; k < 4; k++) {
        const gx = cx - YON[k].dx, gy = cy - YON[k].dy;
        if (gx < 0 || gy < 0 || gx >= w || gy >= h || z[gy * w + gx] === 1) continue;
        let cik = false;
        for (let j = 0; j < 4; j++) {
          const ox = cx + YON[j].dx, oy = cy + YON[j].dy;
          if (ox === gx && oy === gy) continue;
          if (ox >= 0 && oy >= 0 && ox < w && oy < h && z[oy * w + ox] !== 1) { cik = true; break; }
        }
        if (cik) gecerli.push(k);
      }
      if (gecerli.length) z[c] = 3 + gecerli[Math.min(gecerli.length - 1, Math.floor(rr * gecerli.length))];
    }
    const H = { w, h, z, a, s, k: [], y: [] };
    // 3. taşsız yol
    const P0 = yolBul(H, []);
    if (!P0) return null;
    if (P.kapilar && P0.esit.length > P.maksEsit) return null;
    // 4. kuruluş taşları
    const G = []; let PK = P0;
    for (let i = 0; i < P.K; i++) {
      const adaylar = PK.yol.filter(c => konabilir(H, c));
      let secim = 0, ok = false;
      while (secim < 6 && adaylar.length) {
        const j = rIdx(r, adaylar.length), c = adaylar[j]; secim++;
        G.push(c);
        const y = yolBul(H, G);
        if (!y) { G.pop(); adaylar.splice(j, 1); continue; }
        PK = y; ok = true; break;
      }
      if (!ok) return null;
    }
    if (P.kapilar && PK.esit.length > P.maksEsit) return null;
    // 5. kırıntılar
    const kad = PK.yol.filter(c => c !== a && c !== s && z[c] === 0 && !icinde(P0.yol, c));
    if (kad.length < P.kirinti) return null;
    H.k = sirala(karistirR(kad, r).slice(0, P.kirinti));
    // 6. yuva
    if (P.yuva === 1) {
      const yad = P0.yol.filter(c => c !== a && c !== s && z[c] === 0 && !icinde(PK.yol, c) && !icinde(G, c));
      if (!yad.length) return null;
      H.y = [yad[rIdx(r, yad.length)]];
    }
    // 8. kapılar (ucuzdan pahalıya)
    if (P.kapilar && (P.camur + P.tekyon > 0)) {
      const H2 = { w, h, z: z.map(v => (v >= 2 ? 0 : v)), a, s, k: [], y: [] };
      const A = yolBul(H2, []), B = yolBul(H2, G);
      if (A && B && esitDizi(A.yol, P0.yol) && esitDizi(B.yol, PK.yol)) return null;
    }
    if (parKapisi(H, P.K, P.maksCozum) !== "tamam") return null;
    const c = enAzTas(H, P.K);
    if (c.par !== P.K) return null;
    istatistik.dugum += c.dugum;
    for (let i = 0; i < H.k.length; i++) { const k = H.k[i]; if (k === a || k === s || z[k] !== 0 || icinde(H.y, k)) return null; }
    if (new Set(H.k).size !== P.kirinti) return null;
    if (P.kapilar && P.ag === 1 && !c.cozumler.some(S => acgozlu(H, S))) return null;
    if (P.kapilar && P.ag === 2 && c.cozumler.some(S => acgozlu(H, S))) return null;
    const n0 = P0.yol.filter(x => konabilir(H, x)).length;
    return { v: 1, us: URETIM_SURUM, no: P.no, tohum: 0, H, par: c.par, hak: Math.min(MAKS_TAS, c.par + P.ek), sure: sureHesapla(c.par, H.k.length, n0),
      cozum: c.cozumler[0], cozumler: c.cozumler.slice(0, 6), cozumSayisi: c.sayi, kurulus: sirala(G.slice()), K: P.K, kirinti: P.kirinti, ek: P.ek,
      asama: 0, deneme: 0, p0: P0.yol, n0 };
  }
  const LIMIT = [800, 300, 400];
  function uretici(pr, tohum) {
    const r = rng(tohum), st = { asama: 0, ad: 0, deneme: 0, bolum: null };
    const u = { deneme: 0, asama: 0 };
    function param() {
      const P = Object.assign({}, pr); P.kapilar = st.asama === 0;
      if (st.asama >= 1) P.maksCozum = pr.maksCozum + 2;
      if (st.asama >= 2) { P.K = Math.max(1, pr.K - 1); P.kirinti = Math.min(pr.kirinti, 3); P.maksCozum = 6; }
      return P;
    }
    function bitir(b) {
      b.tohum = tohum; b.asama = st.asama; b.deneme = st.deneme; st.bolum = b;
      istatistik.uretim++; istatistik.asama[st.asama]++; istatistik.deneme += st.deneme; if (st.deneme > istatistik.enDeneme) istatistik.enDeneme = st.deneme;
      u.deneme = st.deneme; u.asama = st.asama;
      return b;
    }
    u.adim = function (maks) {
      if (st.bolum) return st.bolum;
      for (let i = 0; i < maks; i++) {
        st.deneme++; st.ad++;
        const b = dene(param(), r);
        if (b) return bitir(b);
        if (st.ad >= LIMIT[st.asama]) {
          st.asama++; st.ad = 0;
          if (st.asama === 3) return bitir(yedekBolum(pr, tohum));
        }
      }
      u.deneme = st.deneme; u.asama = st.asama;
      return null;
    };
    return u;
  }
  function bolumUret(pr, tohum) { const u = uretici(pr, tohum); for (;;) { const b = u.adim(50); if (b) return b; } }
  const bolumTohum = (no, us) => tohumla("inatci-karinca|u" + (us || URETIM_SURUM) + "|bolum|" + no);
  const _onbellek = new Map();
  function bolumGetir(no) {
    no = sinir(Math.floor(Number(no)) || 1, 1, TOPLAM_BOLUM);
    if (_onbellek.has(no)) { const b = _onbellek.get(no); _onbellek.delete(no); _onbellek.set(no, b); return b; }
    const b = no <= 3 ? elBolum(EL[no], { hak: 3, no }) : bolumUret(profil(no), bolumTohum(no));
    _onbellek.set(no, b);
    if (_onbellek.size > 8) _onbellek.delete(_onbellek.keys().next().value);
    return b;
  }
  const bolumOnbellekte = no => _onbellek.has(no);
  function bolumSakla(b) {
    if (!b || !(b.no >= 1)) return b;
    _onbellek.set(b.no, b);
    if (_onbellek.size > 8) _onbellek.delete(_onbellek.keys().next().value);
    return b;
  }
  // dilimli üreticiler: uretici ile aynı adim(maks) sözleşmesi; bitince gunlukBolum/maratonBolum ile aynı son işlemi uygular
  function sarmala(u, son) {
    let bitmis = null;
    const w = { adim(m) { if (bitmis) return bitmis; const b = u.adim(m); if (b) bitmis = son(b); w.deneme = u.deneme; w.asama = u.asama; return bitmis; }, deneme: 0, asama: 0 };
    return w;
  }
  function gunlukUretici(gunTohum, no) {
    return sarmala(uretici(profil(no), karma(gunTohum >>> 0, URETIM_SURUM)), b => { b.hak = MAKS_TAS; b.sure = 0; b.ek = MAKS_TAS - b.par; return b; });
  }
  function maratonUretici(bas, i) {
    return sarmala(uretici(profil(maratonLv(i)), karma(karma(bas >>> 0, URETIM_SURUM), i + 1)), b => { b.hak = Math.min(MAKS_TAS, b.par + 1); b.ek = b.hak - b.par; return b; });
  }
  function gunlukBolum(gunTohum, no) {
    const b = bolumUret(profil(no), karma(gunTohum >>> 0, URETIM_SURUM));
    b.hak = MAKS_TAS; b.sure = 0; b.ek = MAKS_TAS - b.par;
    return b;
  }
  function maratonBolum(bas, i) {
    const b = bolumUret(profil(maratonLv(i)), karma(karma(bas >>> 0, URETIM_SURUM), i + 1));
    b.hak = Math.min(MAKS_TAS, b.par + 1); b.ek = b.hak - b.par;
    return b;
  }
  function tanitimlar(b) {
    const H = b.H, p = yolBul(H, []), o = [];
    if (p && p.esit.length > 0) o.push("pusula");
    if (H.k.length >= 2) o.push("ikiKirinti");
    if (b.par >= 2) o.push("ikiTas");
    if (b.par >= 3) o.push("ucTas");
    if (b.par >= 4) o.push("dortTas");
    if (H.z.indexOf(2) >= 0) o.push("camur");
    if (H.z.some(v => v >= 3 && v <= 6)) o.push("tekyon");
    if (H.y.length > 0) o.push("yuva");
    return o;
  }
  function dogrula(b) {
    const hatalar = [], h = m => hatalar.push(m);
    try {
      const H = b.H, n = H.w * H.h;
      if (!(H.w >= 3 && H.h >= 3 && H.w * H.h <= 64) || H.z.length !== n) h("boyut");
      if (!H.z.every(v => v >= 0 && v <= 6 && v === Math.floor(v))) h("z");
      if (H.a === H.s || !(H.a >= 0 && H.a < n) || !(H.s >= 0 && H.s < n)) h("a/s");
      else if (H.z[H.a] !== 0 || H.z[H.s] !== 0) h("a/s z");
      if (!H.k.length || H.k.length > 4) h("k sayısı");
      for (let i = 0; i < H.k.length; i++) { if (i && H.k[i] <= H.k[i - 1]) h("k sıra"); if (H.k[i] === H.a || H.k[i] === H.s || H.z[H.k[i]] !== 0) h("k konum"); }
      if (H.y.length > 1) h("y sayısı");
      if (H.y.length && (H.z[H.y[0]] !== 0 || icinde(H.k, H.y[0]) || H.y[0] === H.a || H.y[0] === H.s)) h("y konum");
      const p0 = yolBul(H, []);
      if (!p0) h("p0 yok");
      else {
        if (kazanir(H, p0)) h("p0 kazanıyor");
        if (H.y.length && !icinde(p0.yol, H.y[0])) h("yuva p0 dışında");
      }
      const c = enAzTas(H, 4);
      if (!(b.par >= 1) || c.par !== b.par) h("par " + c.par + "≠" + b.par);
      if (c.sayi !== b.cozumSayisi) h("çözüm sayısı");
      if (!esitDizi(b.cozumler.map(x => x.join(",")), c.cozumler.slice(0, 6).map(x => x.join(",")))) h("cozumler");
      if (!esitDizi(b.cozum, b.cozumler[0])) h("cozum");
      const kumeler = b.cozumler.concat([b.kurulus]);
      for (let i = 0; i < kumeler.length; i++) {
        const T = kumeler[i];
        if (!T.every(x => konabilir(H, x))) h("küme konabilir değil");
        if (i < b.cozumler.length && T.length !== b.par) h("küme boyutu");
        if (!kazanir(H, yolBul(H, T))) h("küme kazanmıyor");
      }
      if (!(b.par <= b.hak && b.hak <= MAKS_TAS)) h("hak");
      if (!(b.sure === 0 || (b.sure >= 30 && b.sure <= 120))) h("sure");
    } catch (e) { h("istisna: " + e.message); }
    return { tamam: hatalar.length === 0, hatalar };
  }

  // ---------- oyun durumu ----------
  function yenileTuret(O) {
    const H = O.bolum.H, r = yolBul(H, O.tas);
    O.yol = r ? r.yol : []; O.uzunluk = r ? r.uzunluk : 0; O.esit = r ? r.esit : [];
    O.kapsanan = r ? kapsananlar(H, r.yol) : []; O.yakin = r ? yakinlar(H, r.yol) : [];
    O.uyuyan = uyuyanlar(H, O.tas);
    return r;
  }
  function oyunYeni(bolum, ayar) {
    ayar = ayar || {};
    const mod = ayar.mod || "bolum", sureli = (mod === "gunluk" || mod === "demo") ? false : (ayar.sureli !== false && (mod === "maraton" || bolum.sure > 0));
    const kalan = sureli ? (ayar.sure != null ? ayar.sure : bolum.sure) : null;
    const O = { bolum, mod, tas: [], yol: [], uzunluk: 0, esit: [], kapsanan: [], yakin: [], uyuyan: [], tekUzak: false, basladi: mod === "maraton",
      kalan, gecen: 0, hamle: 0, ipucu: 0, ipucuHak: ayar.ipucuHak != null ? ayar.ipucuHak : 1, artiAlan: [], dusen: [], gosterildi: false, bitti: null, yildiz: 0,
      deneme: ayar.deneme || 1, kayit: [], hak: ayar.hak != null ? ayar.hak : bolum.hak, sureli: kalan !== null, baslangicSure: kalan, maksSure: kalan !== null ? kalan + 3 * bolum.H.k.length : 0 };
    yenileTuret(O);
    O.tekUzak = birHamleUzak(O) !== null;
    return O;
  }
  function yildizHesapla(tas, par, ipucu) {
    let y = tas <= par ? 3 : tas === par + 1 ? 2 : 1;
    if (ipucu > 0) y = Math.min(y, 2);
    return y;
  }
  function birHamleUzak(O) {
    const H = O.bolum.H, tas = O.tas, hak = O.hak;
    for (let i = 0; i < tas.length; i++) if (kazanir(H, yolBul(H, tas.filter((x, j) => j !== i)))) return { tur: "kaldir", c: tas[i] };
    const yol = yolBul(H, tas);
    if (tas.length < hak && yol) {
      for (let i = 0; i < yol.yol.length; i++) { const c = yol.yol[i]; if (konabilir(H, c) && !icinde(tas, c) && kazanir(H, yolBul(H, tas.concat(c)))) return { tur: "koy", c }; }
    }
    if (tas.length === hak) {
      for (let i = 0; i < tas.length; i++) {
        const t = tas[i], rest = tas.filter((x, j) => j !== i), P = yolBul(H, rest);
        if (!P) continue;
        for (let j = 0; j < P.yol.length; j++) {
          const c = P.yol[j];
          if (c === t || !konabilir(H, c) || icinde(rest, c)) continue;
          if (kazanir(H, yolBul(H, rest.concat(c)))) return { tur: "tasi", c: t, c2: c };
        }
      }
    }
    return null;
  }
  function sonrasi(O, tur, c, once) {
    const H = O.bolum.H;
    yenileTuret(O);
    const degisti = !esitDizi(once.yol, O.yol);
    const yeniKapsanan = O.kapsanan.filter(x => !icinde(once.kapsanan, x));
    const dusen = once.kapsanan.filter(x => !icinde(O.kapsanan, x));
    const yeniYakin = O.yakin.filter(x => !icinde(once.yakin, x));
    let artiSure = 0;
    if (O.mod !== "maraton" && O.kalan !== null) {
      yeniKapsanan.forEach(k => { if (!icinde(O.artiAlan, k)) { O.artiAlan.push(k); artiSure += 3; } });
      if (artiSure) O.kalan = Math.min(O.maksSure, O.kalan + artiSure);
    } else yeniKapsanan.forEach(k => { if (!icinde(O.artiAlan, k)) O.artiAlan.push(k); });
    let kazandi = false, dusenTas = [];
    if (O.yol.length && kazanir(H, O.yol)) {
      const b = buda(H, O.tas);
      O.tas = b.kalan; O.dusen = b.dusen; dusenTas = b.dusen.slice();
      O.bitti = "kazandi"; kazandi = true;
      O.yildiz = O.gosterildi ? 1 : yildizHesapla(O.tas.length, O.bolum.par, O.ipucu);
      yenileTuret(O);
    }
    const eskiTek = O.tekUzak;
    O.tekUzak = kazandi ? false : birHamleUzak(O) !== null;
    O.kayit.push({ tur, c, t: Math.round(O.gecen * 100) / 100 });
    return { tur, c, yol: O.yol.slice(), oncekiYol: once.yol, degisti, kapsanan: O.kapsanan.slice(), yeniKapsanan, dusen, yakin: O.yakin.slice(), yeniYakin,
      uyuyan: O.uyuyan.slice(), tekUzak: O.tekUzak, yeniTekUzak: !eskiTek && O.tekUzak, artiSure, kazandi, dusenTas };
  }
  const onceki = O => ({ yol: O.yol.slice(), kapsanan: O.kapsanan.slice(), yakin: O.yakin.slice() });
  function dokun(O, c) {
    const red = neden => ({ tur: "red", neden, c });
    if (!O || O.bitti) return red("bitti");
    const H = O.bolum.H;
    if (!(c >= 0 && c < H.w * H.h) || c !== Math.floor(c)) return red("yasak");
    const idx = O.tas.indexOf(c), once = onceki(O);
    if (idx >= 0) {
      O.tas = O.tas.filter(x => x !== c); O.hamle++; O.basladi = true;
      return sonrasi(O, "kalkti", c, once);
    }
    if (!konabilir(H, c)) return red("yasak");
    if (O.tas.length >= O.hak) return red("hak");
    if (!yolBul(H, O.tas.concat(c))) return red("kapali");
    O.tas = O.tas.concat(c); O.hamle++; O.basladi = true;
    return sonrasi(O, "kondu", c, once);
  }
  function geriAl(O) {
    if (!O || O.bitti || !O.tas.length) return { tur: "red", neden: "bos", c: -1 };
    return dokun(O, O.tas[O.tas.length - 1]);
  }
  function temizle(O) {
    if (!O || O.bitti || !O.tas.length) return { tur: "red", neden: "bos", c: -1 };
    const once = onceki(O), n = O.tas.length;
    O.tas = []; O.hamle += n; O.basladi = true;
    return sonrasi(O, "kalkti", -1, once);
  }
  function tik(O, dt) {
    if (!O || O.bitti || !(dt > 0) || !O.basladi) return O;
    O.gecen += dt;
    if (O.kalan !== null) { O.kalan -= dt; if (O.kalan <= 0) { O.kalan = 0; O.bitti = "sure"; } }
    return O;
  }
  function ipucuAl(O) {
    if (!O || O.bitti || O.ipucuHak <= 0) return null;
    const H = O.bolum.H, tas = O.tas, cz = O.bolum.cozumler;
    let sec = cz[0], en = -1;
    for (let i = 0; i < cz.length; i++) { const k = cz[i].filter(x => icinde(tas, x)).length; if (k > en) { en = k; sec = cz[i]; } }
    let sonuc = null;
    if (tas.every(x => icinde(sec, x))) {
      const eksik = sirala(sec.filter(x => !icinde(tas, x)));
      if (!eksik.length) return null;
      const yol = yolBul(H, tas), yolda = eksik.filter(x => yol && icinde(yol.yol, x));
      sonuc = { tur: "koy", c: (yolda.length ? yolda : eksik)[0] };
    } else sonuc = { tur: "kaldir", c: tas.filter(x => !icinde(sec, x))[0] };
    O.ipucuHak--; O.ipucu++;
    return sonuc;
  }
  function yolGoster(O) {
    const sira = cozumSirasi(O.bolum.H, O.bolum.cozumler[0]);
    O.tas = []; O.gosterildi = true; yenileTuret(O);
    return sira;
  }
  const carpan = seri => Math.min(5, 1 + Math.floor((seri || 0) / 3));
  function puanHesapla(o) {
    const kalan = o.kalan == null ? 0 : o.kalan;
    return Math.round((100 * o.yildiz + 2 * Math.floor(Math.max(0, kalan)) + (o.ilkDeneme ? 50 : 0) + (o.tekSefer ? 100 : 0)) * carpan(o.seri));
  }
  const ESIKLER = [10, 25, 45, 70, 100];
  function odulSatiri(no, toplamYildiz) {
    const bk = 20 - no % 20;
    if (no % 20 !== 0 && bk <= 2) return { tur: "bolge", n: bk, bolge: Math.floor((no - 1) / 20) };
    const ak = 5 - no % 5;
    if (no % 5 !== 0 && ak <= 2) return { tur: "album", n: ak };
    for (let i = 0; i < ESIKLER.length; i++) if (ESIKLER[i] > toplamYildiz) { if (ESIKLER[i] - toplamYildiz <= 3) return { tur: "sandik", n: ESIKLER[i] - toplamYildiz }; break; }
    return { tur: "album", n: no % 5 === 0 ? 5 : ak };
  }

  // ---------- kayıt ----------
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const sayiT = (x, a, b, v) => { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" && x.length < 30 ? Number(x) : NaN); return Number.isFinite(n) ? sinir(Math.floor(n), a, b) : v; };
  const ikili = (x, v) => (x === 0 || x === false ? 0 : x === 1 || x === true ? 1 : v);
  function varsayilanKayit() {
    return { v: 1, us: URETIM_SURUM, max: 1, y: {}, enAz: {}, enPuan: {}, temiz: {}, puan: 0, rekor: 0, enMaraton: 0, seri: 0, askida: 0, enSeri: 0, seker: 0, bitti120: false,
      takil: { no: 0, n: 0 }, gun: {}, ist: { oyun: 0, kazanma: 0, sureDoldu: 0, tas: 0, gunluk: 0, maraton: 0 }, ay: { ses: 1, tit: 1, sure: 1 }, gorulen: { ogr: 0, balon: {} } };
  }
  function haritaSayi(ham, d, ad, a, b) {
    if (!nesneMi(ham)) return;
    let n = 0;
    Object.keys(ham).forEach(k => {
      if (n >= 120 || !guvenli(k) || !/^\d{1,3}$/.test(k)) return;
      const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return;
      const v = sayiT(ham[k], a, b, 0); if (v > 0) { d[ad][String(no)] = v; n++; }
    });
  }
  // bilinen alt nesnelerdeki bilinmeyen güvenli ilkel alanlar (yeni sürüm verisi) korunur; boyut sınırlı
  function altAnahtar(ham, hedef) {
    let n = 0;
    Object.keys(ham).forEach(k => {
      if (n >= 30 || !guvenli(k) || (k in hedef)) return;
      const v = ham[k], t = typeof v;
      if (t === "number" ? isFinite(v) : t === "boolean" || (t === "string" && v.length <= 200)) { hedef[k] = v; n++; }
    });
  }
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      let toplam = 0;
      Object.keys(ham).forEach(k => {
        if (!guvenli(k) || (k in d)) return;
        let n = 0; try { n = JSON.stringify(ham[k]).length; } catch (e) { return; }
        if (n > 4000 || toplam + n > 20000) return; // kota koruması: dev bilinmeyen alan tutulmaz
        toplam += n; d[k] = ham[k];
      });
      d.max = sayiT(ham.max, 1, TOPLAM_BOLUM, 1);
      haritaSayi(ham.y, d, "y", 1, 3); haritaSayi(ham.enAz, d, "enAz", 1, 6); haritaSayi(ham.enPuan, d, "enPuan", 0, 1e6); haritaSayi(ham.temiz, d, "temiz", 1, 1);
      { let en = 0; Object.keys(d.y).forEach(k => { en = Math.max(en, +k); }); d.max = Math.max(d.max, Math.min(TOPLAM_BOLUM, en + 1)); } // ilerleme tamamlanan bölümlerden türetilir
      d.puan = Object.keys(d.enPuan).reduce((t, k) => t + d.enPuan[k], 0);
      d.rekor = sayiT(ham.rekor, 0, 1e9, 0); d.enMaraton = sayiT(ham.enMaraton, 0, 1e6, 0); d.seri = sayiT(ham.seri, 0, 1e6, 0); d.enSeri = sayiT(ham.enSeri, 0, 1e6, 0);
      d.askida = sayiT(ham.askida, 0, TOPLAM_BOLUM, 0); d.seker = sayiT(ham.seker, 0, 1e7, 0); d.bitti120 = ham.bitti120 === true;
      if (nesneMi(ham.takil)) { d.takil = { no: sayiT(ham.takil.no, 0, TOPLAM_BOLUM, 0), n: sayiT(ham.takil.n, 0, 99, 0) }; altAnahtar(ham.takil, d.takil); }
      if (nesneMi(ham.gun)) {
        const anahtarlar = Object.keys(ham.gun).filter(k => guvenli(k) && /^\d{4}-\d{2}-\d{2}$/.test(k) && nesneMi(ham.gun[k])).sort();
        anahtarlar.slice(-400).forEach(k => {
          const g = ham.gun[k], dd = sayiT(g.d, 1, 999, 0), yy = sayiT(g.y, 1, 3, 0), tt = sayiT(g.t, 1, 6, 0);
          if (dd > 0) d.gun[k] = { d: dd, y: yy || 1, t: tt || 1 };
        });
      }
      if (nesneMi(ham.ist)) { Object.keys(d.ist).forEach(k => { d.ist[k] = sayiT(ham.ist[k], 0, 1e9, 0); }); altAnahtar(ham.ist, d.ist); }
      if (nesneMi(ham.ay)) { d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.sure = ikili(ham.ay.sure, 1); altAnahtar(ham.ay, d.ay); }
      if (nesneMi(ham.gorulen)) {
        d.gorulen.ogr = sayiT(ham.gorulen.ogr, 0, 1, 0); altAnahtar(ham.gorulen, d.gorulen);
        if (nesneMi(ham.gorulen.balon)) { let n = 0; Object.keys(ham.gorulen.balon).forEach(k => { if (n < 40 && guvenli(k) && /^[a-z0-9_]{1,16}$/i.test(k) && ham.gorulen.balon[k]) { d.gorulen.balon[k] = 1; n++; } }); }
      }
      const us = sayiT(ham.us, 0, 1e6, URETIM_SURUM);
      if (ham.us != null && us !== URETIM_SURUM) { d.enAzEski = Object.assign({}, nesneMi(ham.enAzEski) ? ham.enAzEski : {}, d.enAz); d.enAz = {}; }
      d.us = URETIM_SURUM;
    } catch (e) { return varsayilanKayit(); }
    return d;
  }
  // iki sekme güvenliği: bellekteki kayıt depodakini EZMEZ (ilerleme yalnız ileri gider)
  function kayitBirlestir(bellek, depo) {
    const m = kayitTemizle(bellek), p = kayitTemizle(depo);
    const sonuc = Object.assign({}, p, m);
    sonuc.max = Math.max(m.max, p.max);
    ["y", "enPuan"].forEach(ad => { const o = Object.assign({}, m[ad]); Object.keys(p[ad]).forEach(k => { o[k] = Math.max(o[k] || 0, p[ad][k]); }); sonuc[ad] = o; });
    { const o = Object.assign({}, m.enAz); Object.keys(p.enAz).forEach(k => { o[k] = o[k] ? Math.min(o[k], p.enAz[k]) : p.enAz[k]; }); sonuc.enAz = o; }
    sonuc.temiz = Object.assign({}, m.temiz, p.temiz);
    sonuc.gorulen = { ogr: Math.max(m.gorulen.ogr, p.gorulen.ogr), balon: Object.assign({}, m.gorulen.balon, p.gorulen.balon) };
    ["enSeri", "enMaraton", "rekor"].forEach(k => { sonuc[k] = Math.max(m[k], p[k]); });
    sonuc.bitti120 = !!(m.bitti120 || p.bitti120);
    const g = {};
    Object.keys(m.gun).concat(Object.keys(p.gun)).forEach(k => {
      const a = p.gun[k], b = m.gun[k];
      g[k] = a && b ? { d: a.d, y: Math.max(a.y, b.y), t: Math.min(a.t, b.t) } : Object.assign({}, a || b);
    });
    sonuc.gun = g;
    sonuc.seri = m.seri; sonuc.askida = m.askida; sonuc.takil = Object.assign({}, p.takil, m.takil); sonuc.seker = m.seker; sonuc.ay = Object.assign({}, p.ay, m.ay); sonuc.ist = Object.assign({}, p.ist, m.ist);
    sonuc.puan = Object.keys(sonuc.enPuan).reduce((t, k) => t + sonuc.enPuan[k], 0);
    sonuc.us = URETIM_SURUM;
    return sonuc;
  }
  function kayitOku(depo, anahtar) {
    let ham = null, bozuk = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try {
      const j = JSON.parse(ham);
      if (!nesneMi(j)) bozuk = String(ham).slice(0, 20000); // geçerli JSON ama nesne değil: bozuk sayılır, yedeklenir
      else return { kayit: kayitTemizle(j), bozuk: null };
    } catch (e) { bozuk = String(ham).slice(0, 20000); }
    return { kayit: varsayilanKayit(), bozuk };
  }

  const IK = { SURUM, URETIM_SURUM, YON, TOPLAM_BOLUM, BOLGE_BOY, KAYIT_ANAHTAR, MAKS_TAS, EL, YEDEK, tohumla, karma, rng, tabanZ, profil, sureHesapla, maratonLv,
    uzaklik, yolBul, kazanir, kapsananlar, yakinlar, konabilir, uyuyanlar, buda, enAzTas, parKapisi, acgozlu, cozumSirasi, uretici, bolumUret, bolumTohum, elBolum,
    yedekBolum, dogrula, tanitimlar, bolumGetir, bolumOnbellekte, bolumSakla, gunlukUretici, maratonUretici, gunlukBolum, maratonBolum, oyunYeni, dokun, geriAl, temizle, birHamleUzak, ipucuAl, yolGoster, tik,
    yildizHesapla, carpan, puanHesapla, odulSatiri, kayitTemizle, kayitBirlestir, kayitOku, varsayilanKayit, istatistik };
  if (typeof module !== "undefined" && module.exports) module.exports = IK;
  kok.IK = IK;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
