"use strict";
// Tam Yarı · SAF oyun mantığı (DOM yok, rastgelelik yalnız tohumdan, saat yok). Tarayıcıda window.TY, Node'da module.exports.
// İçerik: tohum, zorluk profili, çokgen geometrisi, tohumlu şekil üretici, parçalı hızlı hareket ve kusursuz penceresi,
// tur durumu (havuz, seri, puan), yıldız, biçim (paylaşım), kayıt temizleme. Bütün puanlama tam sayıdır (binde / onda).
(function (kok) {
  const SURUM = 1, URETIM_SURUM = 1, KAYIT_ANAHTAR = "tam-yari-v1", TOPLAM_BOLUM = 120, BOLGE_BOY = 20, SEKIL_SAYISI = 10, TAVAN_ONDA = 250,
    KUSURSUZ_ONDA = 10, KUSURSUZ_SERBEST_ONDA = 20, PENCERE_ALT = 80, BANT = .008, F_A = .15, F_B = .85, KACTI_PAY = .25,
    TG = 350, TC = 300, TY_ALT = 2200, TY_UST = 7000, T_STAR_UST = 4800, ON_PAY = 14, ARKA_PAY = 6, CIZGI_X = 50, RB = 28, RB_SERBEST = 28,
    SERBEST_KORUMA_MS = 200, HAVUZ_TABAN = 240, HAVUZ_EK = 420, HAVUZ_US = 1.6, MERKEZ_Y = 56, SERBEST_EN_AZ = 14, DENEME_UST = 30;
  const PI2 = Math.PI * 2;
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const y2 = x => Math.round(x * 100) / 100 + 0, y3 = x => Math.round(x * 1000) / 1000 + 0, y4 = x => Math.round(x * 1e4) / 1e4 + 0, y6 = x => Math.round(x * 1e6) / 1e6 + 0;

  // ---------- tohum ----------
  function tohumla(metin) {   // FNV-1a 32 bit (Cekicilik.saf.tohum ile aynı)
    let x = 0x811c9dc5; const s = String(metin);
    for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function karma(a, b, c) {
    let h = 2166136261;
    for (const v of [a, b, c]) { const n = v >>> 0; for (let k = 0; k < 4; k++) h = Math.imul(h ^ ((n >>> (8 * k)) & 255), 16777619); }
    return h >>> 0;
  }
  function rng(t) {   // mulberry32 (Cekicilik.saf.rastgele ile aynı)
    let a = t >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  const planOzeti = plan => tohumla(JSON.stringify(plan));

  // ---------- zorluk profili ----------
  const DIS = [-.08, -.03, -.015, 0, -.02, .01, .025, .04, .015, .06];
  const TANITIM = { 4: "kesir", 5: "serbest", 21: "icbukey", 41: "garip", 61: "ivme", 81: "delik", 91: "donme", 101: "usta" };
  const TANITIM_NO = [4, 5, 21, 41, 61, 81, 91, 101];
  const YUM = [.06, .045, .03, .015, 0];
  const K = (pay, payda) => [pay, payda];
  function kesirHavuzu(no) {
    if (no <= 3) return [K(1, 2)];
    const l = [K(1, 2), K(1, 3), K(2, 3)];
    if (no >= 8) l.push(K(1, 4), K(3, 4));
    if (no >= 31) l.push(K(2, 5), K(3, 5));
    if (no >= 41) l.push(K(1, 5), K(4, 5));
    if (no >= 51) l.push(K(3, 8), K(5, 8));
    if (no >= 71) l.push(K(2, 7), K(3, 7), K(4, 7), K(5, 7));
    if (no >= 111) l.push(K(37, 100), K(45, 100), K(55, 100), K(62, 100));
    return l;
  }
  function profil(no) {
    no = sinir(Math.floor(Number(no)) || 1, 1, TOPLAM_BOLUM);
    const z0 = (no - 1) / 119;
    let yum = 0;
    for (const tn of TANITIM_NO) { const f = no - tn; if (f >= 0 && f < 5) yum = YUM[f]; }
    const z = sinir(z0 + DIS[(no - 1) % 10] - yum, 0, 1);
    const yeni = TANITIM[no] || null;
    const tur = yeni ? "yeni" : no % 20 === 0 ? "patron" : (no - 1) % 10 === 0 ? "nefes" : no % 10 === 0 ? "zor" : "normal";
    const kip = no % 20 === 0 ? "kayan" : no % 5 === 0 ? "serbestli" : no >= 101 ? "karma" : "kayan";
    const nefes = tur === "nefes";
    const c = nefes ? 1.30 : kip === "serbestli" ? 1.15 : kip === "karma" ? 1.25 : 1;
    const havuz0 = Math.round((HAVUZ_TABAN + HAVUZ_EK * Math.pow(1 - z, HAVUZ_US)) * c);
    let gen = .08 + .28 * z; if (nefes) gen = Math.min(.12, gen);
    return {
      no, z, tur, yeni, surpriz: no === 7 ? "ivme" : no === 13 ? "delik" : no === 17 ? "donme" : null, bolge: Math.floor((no - 1) / BOLGE_BOY),
      kip, korumali: no <= 3, pencere: Math.max(PENCERE_ALT, Math.round(90 - 10 * z)), havuz0, tavan: Math.min(TAVAN_ONDA, Math.floor(havuz0 / 2)),
      kose: 10 + Math.round(16 * z), gen, centik: no < 21 || nefes ? 0 : z < .45 ? 1 : z < .75 ? 2 : 3, esneme: 1 + .5 * z,
      kesirler: nefes ? [K(1, 2)] : kesirHavuzu(no), ivme: no >= 61 ? .5 : 0, delik: no >= 81 ? .4 : 0, delikAz: no >= 96 ? 5 : no >= 81 ? 3 : 0, delikCok: no >= 96 ? 2 : 1,
      donme: no >= 91 ? .6 : 0
    };
  }
  const sonsuzProfil = d => profil(Math.min(TOPLAM_BOLUM, 1 + 2 * Math.max(0, Math.floor(d) || 0)));
  function gunlukProfil(no) { const p = profil(Math.min(TOPLAM_BOLUM, Math.max(1, Math.floor(no) || 1))); p.kip = "gunluk"; p.donme = 0; p.korumali = true; return p; }
  function kesirNesne(k) { const p = k[0] / k[1]; return { pay: k[0], payda: k[1], p, binde: Math.round(1000 * p), yuzde: k[1] === 100 }; }
  const hedefAnahtar = (binde, kip) => (kip === "serbest" ? Math.min(binde, 1000 - binde) : binde);
  // r: [0,1) tek sayı; oncekiler: [{ binde, kip }]; kip: "kayan" | "serbest". Aynı hedef art arda en çok 2 (patronda 1) kez gelir.
  function kesirSec(pr, r, oncekiler, kip, zorla) {
    let l = pr.kesirler.map(kesirNesne);
    const on = oncekiler || [], n = on.length, ust = pr.tur === "patron" ? 1 : 2;
    if (n === 0 && pr.no <= 20 && !zorla) l = l.filter(h => h.binde === 500);
    if (zorla) { const z = l.filter(zorla); if (z.length) l = z; }
    if (l.length > 1 && n >= ust) {
      const es = (h, o) => (kip === "serbest" || o.kip === "serbest" ? hedefAnahtar(h.binde, "serbest") === hedefAnahtar(o.binde, "serbest") : h.binde === o.binde);
      const f = l.filter(h => { for (let j = 1; j <= ust; j++) if (!es(h, on[n - j])) return true; return false; });
      if (f.length) l = f;
    }
    return l[Math.min(l.length - 1, Math.floor(r * l.length))];
  }

  // ---------- geometri (halka: [[x, y], …]; halkalar[0] dış halka saat yönünün tersine, ötekiler delik ve saat yönünde) ----------
  function alan(h) { let s = 0; for (let i = 0, n = h.length; i < n; i++) { const a = h[i], b = h[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
  function netAlan(hs) { let s = 0; for (const h of hs) s += alan(h); return s; }
  function merkez(hs) {
    let A = 0, cx = 0, cy = 0;
    for (const h of hs) for (let i = 0, n = h.length; i < n; i++) { const a = h[i], b = h[(i + 1) % n], k = a[0] * b[1] - b[0] * a[1]; A += k; cx += (a[0] + b[0]) * k; cy += (a[1] + b[1]) * k; }
    return A === 0 ? [0, 0] : [cx / (3 * A), cy / (3 * A)];
  }
  function kirp(h, nx, ny, d) {   // Sutherland–Hodgman: n·x ≤ d yarı düzlemi
    const o = [], n = h.length;
    for (let i = 0; i < n; i++) {
      const a = h[i], b = h[(i + 1) % n], da = nx * a[0] + ny * a[1] - d, db = nx * b[0] + ny * b[1] - d;
      if (da <= 0) o.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
    }
    return o;
  }
  function yanAlan(hs, nx, ny, d) { let s = 0; for (const h of hs) { const k = kirp(h, nx, ny, d); if (k.length >= 3) s += alan(k); } return s; }
  function icinde(hs, x, y) {
    let ic = false;
    for (const h of hs) for (let i = 0, n = h.length, j = n - 1; i < n; j = i++) {
      const a = h[i], b = h[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) ic = !ic;
    }
    return ic;
  }
  const yon = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  function kesisir(a, b, c, d) { const o1 = yon(a, b, c), o2 = yon(a, b, d), o3 = yon(c, d, a), o4 = yon(c, d, b); return ((o1 > 0) !== (o2 > 0)) && ((o3 > 0) !== (o4 > 0)) && o1 !== 0 && o2 !== 0 && o3 !== 0 && o4 !== 0; }
  function kendiniKeser(h) {
    const n = h.length; if (n < 3) return true;
    for (let i = 0; i < n; i++) { const a = h[i], b = h[(i + 1) % n]; if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) return true; }
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (kesisir(h[i], h[(i + 1) % n], h[j], h[(j + 1) % n])) return true;
    }
    return false;
  }
  function genislik(h) {
    let enAz = Infinity, enCok = 0;
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 12, c = Math.cos(a), s = Math.sin(a); let mn = Infinity, mx = -Infinity;
      for (const p of h) { const v = p[0] * c + p[1] * s; if (v < mn) mn = v; if (v > mx) mx = v; }
      enAz = Math.min(enAz, mx - mn); enCok = Math.max(enCok, mx - mn);
    }
    return { enAz, enCok };
  }
  function dondur(hs, aci) {
    const q = Math.round(aci * 1e4) / 1e4; if (q === 0) return hs;
    const c = Math.cos(q), s = Math.sin(q);
    return hs.map(h => h.map(p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]));
  }
  function refleksSayisi(h) {   // dış halka saat yönünün tersine varsayılır; iç açı > 190°
    let n = 0; const m = h.length, es = 10 * Math.PI / 180;
    for (let i = 0; i < m; i++) {
      const a = h[(i + m - 1) % m], b = h[i], c = h[(i + 1) % m], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
      if (Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) < -es) n++;
    }
    return n;
  }
  function kenarKesim(h, p, q) { let n = 0; for (let i = 0, m = h.length; i < m; i++) if (kesisir(p, q, h[i], h[(i + 1) % m])) n++; return n; }
  const parcaKeser = (hs, x1, y1, x2, y2) => kenarKesim(hs[0], [x1, y1], [x2, y2]) >= 2;
  function noktaKenar(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = sinir(t, 0, 1);
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }
  function halkaUzaklik(h, p) { let m = Infinity; for (let i = 0, n = h.length; i < n; i++) m = Math.min(m, noktaKenar(p, h[i], h[(i + 1) % n])); return m; }
  function ikiyeBol(f, hedef, lo, hi) { for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (f(m) < hedef) lo = m; else hi = m; } return (lo + hi) / 2; }

  // ---------- şekil üretici ----------
  // Tek deneme: r tohumlu akış. Kabul denetimlerinden biri tutmazsa null.
  function sekilDene(r, prm) {
    const n = prm.kose, gen = prm.gen;
    const a2 = gen * (.5 + .5 * r()), a3 = gen * (.3 + .5 * r()), a5 = gen * (.2 + .4 * r()), f2 = r() * PI2, f3 = r() * PI2, f5 = r() * PI2;
    const qb = th => Math.max(.35, 1 + a2 * Math.sin(2 * th + f2) + a3 * Math.sin(3 * th + f3) + a5 * Math.sin(5 * th + f5));
    const md = th => ((th % PI2) + PI2) % PI2, fark = (a, b) => { const d = Math.abs(md(a) - md(b)); return Math.min(d, PI2 - d); };
    let ks = [];
    for (let i = 0; i < n; i++) { const th = (i + (r() - .5) * .5) * PI2 / n; ks.push([md(th), Math.max(.35, qb(th) + (r() - .5) * gen * .5)]); }
    const merkezler = [];
    for (let c = 0; c < (prm.centik || 0); c++) {
      let thc = 0, tamam = false;
      for (let d = 0; d < 12; d++) { thc = r() * PI2; if (merkezler.every(m => fark(m, thc) >= 1.2)) { tamam = true; if (d < 11) { for (let e = d + 1; e < 12; e++) r(); } break; } }
      const w = .25 + .2 * r(), dr = .35 + .25 * r();
      if (!tamam) continue;
      merkezler.push(thc);
      ks = ks.filter(k => fark(k[0], thc) >= w + .02);
      ks.push([md(thc - w), qb(thc - w)], [md(thc), Math.max(.30, qb(thc) * (1 - dr))], [md(thc + w), qb(thc + w)]);
    }
    ks.sort((a, b) => a[0] - b[0]);
    const rot = r() * PI2, cr = Math.cos(rot), sr = Math.sin(rot), esn = prm.esneme || 1;
    let dis = ks.map(k => { const x = k[1] * Math.cos(k[0]) * esn, y = k[1] * Math.sin(k[0]); return [x * cr - y * sr, x * sr + y * cr]; });
    if (dis.length < 5) return null;
    const m = merkez([dis]); let uzak = 0;
    dis = dis.map(p => [p[0] - m[0], p[1] - m[1]]); for (const p of dis) uzak = Math.max(uzak, Math.hypot(p[0], p[1]));
    const ol = (prm.rb || RB) / uzak;
    dis = dis.map(p => [y3(p[0] * ol), y3(p[1] * ol)]);
    if (alan(dis) < 0) dis.reverse();
    const halkalar = [dis], Ad = alan(dis);
    // delikler: merkez adayının dış kenara uzaklığına göre yerleşir (her delik dışın içinde, kenardan ≥ 3 birim, yarıçap ≥ 4,2, toplam pay %5–15)
    const istenen = prm.delik || 0, delikler = [];
    for (let di = 0; di < istenen; di++) {
      let kondu = false;
      for (let d = 0; d < 8; d++) {
        let eniyi = null;
        for (let a = 0; a < 6; a++) {
          const ro = Math.sqrt(r()) * (prm.rb || RB) * .6, fi = r() * PI2, p = [ro * Math.cos(fi), ro * Math.sin(fi)];
          if (!icinde([dis], p[0], p[1])) continue;
          const u = halkaUzaklik(dis, p); if (!eniyi || u > eniyi.u) eniyi = { p, u };
        }
        const kk = 7 + Math.floor(r() * 3), ra = r(), fa = r() * PI2;
        if (kondu || !eniyi) continue;
        const kalanPay = .15 - delikler.reduce((s, x) => s + x.pay, 0), altPay = istenen > 1 ? .03 : .05;
        const kat = kk * .7 * Math.sin(Math.PI / kk);   // yıldız alanı = kat · rd²
        const rdAlt = Math.max(4.2, Math.sqrt(altPay * Ad / kat) + .05), rdUst = Math.min(eniyi.u - 3.05, Math.sqrt(Math.max(0, kalanPay) * Ad / kat) - .05);
        if (!(rdUst >= rdAlt)) continue;
        const rd = rdAlt + (rdUst - rdAlt) * ra * .8;
        if (delikler.some(x => Math.hypot(x.p[0] - eniyi.p[0], x.p[1] - eniyi.p[1]) < x.rd + rd + 3.05)) continue;
        const h = [];
        for (let j = 2 * kk - 1; j >= 0; j--) { const aa = fa + j * Math.PI / kk, rr = j % 2 ? rd * .7 : rd; h.push([y3(eniyi.p[0] + rr * Math.cos(aa)), y3(eniyi.p[1] + rr * Math.sin(aa))]); }
        if (alan(h) > 0) h.reverse();
        if (!h.every(q => icinde([dis], q[0], q[1]) && halkaUzaklik(dis, q) >= 3)) continue;
        delikler.push({ p: eniyi.p, rd, pay: -alan(h) / Ad, h }); kondu = true;
      }
    }
    for (const d of delikler) halkalar.push(d.h);
    const A = netAlan(halkalar);
    // kabul denetimleri (ucuzlar)
    if (!(A >= 590)) return null;
    const g = genislik(dis); if (g.enAz < 26.5 || g.enAz / g.enCok < .45) return null;
    if (kendiniKeser(dis)) return null;
    if ((prm.centik || 0) > 0 && refleksSayisi(dis) < prm.centik) return null;
    if (istenen > 0) { const pay = delikler.reduce((s, x) => s + x.pay, 0); if (!delikler.length || pay < .05 || pay > .15) return null; }
    return kutu({ halkalar, A });
  }
  function kutu(g) { let mn = Infinity, mx = -Infinity; for (const p of g.halkalar[0]) { if (p[0] < mn) mn = p[0]; if (p[0] > mx) mx = p[0]; } g.xmin = mn; g.xmax = mx; return g; }
  function yedekSekil() { const h = []; for (let i = 0; i < 16; i++) { const a = i * PI2 / 16; h.push([y3(24 * Math.cos(a)), y3(24 * Math.sin(a))]); } return kutu({ halkalar: [h], A: alan(h) }); }
  // Genel giriş: en çok 30 deneme; prm.kabul(geo) verilmişse (pahalı hareket denetimi) o da tutmalıdır.
  function sekilUret(tohum, prm) {
    for (let deneme = 0; deneme < DENEME_UST; deneme++) {
      const g = sekilDene(rng(karma(tohum, prm.i || 0, deneme)), prm); if (!g) continue;
      let ek = true; if (prm.kabul) { ek = prm.kabul(g, deneme); if (!ek) continue; }
      g.deneme = deneme; g.yedek = false; if (prm.kabul) g.ek = ek; return g;
    }
    const y = yedekSekil(); y.deneme = DENEME_UST; y.yedek = true; return y;
  }

  // ---------- hareket ----------
  function u(h, v) { v = sinir(v, 0, 1); return h.tur === "hizlanan" ? h.a * v + (1 - h.a) * v * v : h.tur === "yavaslayan" ? (2 - h.a) * v - (1 - h.a) * v * v : v; }
  function uTers(h, x) {
    x = sinir(x, 0, 1);
    if (h.tur === "hizlanan") return (-h.a + Math.sqrt(h.a * h.a + 4 * (1 - h.a) * x)) / (2 * (1 - h.a));
    if (h.tur === "yavaslayan") return ((2 - h.a) - Math.sqrt(Math.max(0, (2 - h.a) * (2 - h.a) - 4 * (1 - h.a) * x))) / (2 * (1 - h.a));
    return x;
  }
  function gecen(hs, A, c, aci) { return sinir(yanAlan(aci ? dondur(hs, aci) : hs, -1, 0, -c) / A, 0, 1); }
  const Gs = (sekil, s) => { const h = sekil.hareket; return gecen(sekil.halkalar, sekil.A, CIZGI_X - (h.x0 + h.L * s), h.aci0 + h.donme * s); };
  function sigma(sekil, t) {
    const h = sekil.hareket;
    if (!(t > 0)) return 0;
    if (t <= h.TG) return h.sA * t / h.TG;
    if (t <= h.TG + h.TY) return h.sA + (h.sB - h.sA) * u(h, (t - h.TG) / h.TY);
    if (t >= h.T) return 1;
    return h.sB + (1 - h.sB) * (t - h.TG - h.TY) / h.TC;
  }
  function konum(sekil, t) { const h = sekil.hareket, s = sigma(sekil, t); return { cx: h.x0 + h.L * s, cy: h.cy, aci: h.aci0 + h.donme * s, s, bitti: t >= h.T }; }
  const oranKayan = (sekil, t) => Gs(sekil, sigma(sekil, t));
  function idealC(hs, A, aci, p) { const r = aci ? dondur(hs, aci) : hs; let mn = Infinity, mx = -Infinity; for (const q of r[0]) { if (q[0] < mn) mn = q[0]; if (q[0] > mx) mx = q[0]; } return ikiyeBol(c => 1 - sinir(yanAlan(r, -1, 0, -c) / A, 0, 1), 1 - p, mn - 1, mx + 1); }
  // Hareket alanlarını ve işaretli anları kurar; koşullardan biri tutmazsa null. o: { pencere, tur, a, donme, dy, serbestSinir }
  function hareketKur(geo, p, o) {
    const hs = geo.halkalar, A = geo.A, don = y4(o.donme || 0);
    let xmin = geo.xmin, xmax = geo.xmax;
    if (don) { let rm = 0; for (const q of hs[0]) rm = Math.max(rm, Math.hypot(q[0], q[1])); xmax = y3(rm); xmin = -xmax; }
    const h = { x0: y3(CIZGI_X - xmax - ON_PAY), L: y3(ON_PAY + (xmax - xmin) + ARKA_PAY), cy: y3(MERKEZ_Y + (o.dy || 0)), aci0: 0, donme: don, tur: o.tur || "dogrusal", a: y3(o.a == null ? 1 : o.a), sA: 0, sB: 0, TG, TY: 0, TC, T: 0 };
    const G = s => gecen(hs, A, CIZGI_X - (h.x0 + h.L * s), h.aci0 + h.donme * s);
    let on = G(0); if (on > 1e-9) return null;
    for (let i = 1; i <= 400; i++) { const g = G(i / 400); if (g < on - 1e-9) return null; on = g; }
    if (on < 1 - 1e-9) return null;
    h.sA = y6(ikiyeBol(G, F_A, 0, 1)); h.sB = y6(ikiyeBol(G, F_B, 0, 1));
    const sS = y6(ikiyeBol(G, p, 0, 1)), sLo = y6(ikiyeBol(G, p - BANT, 0, 1)), sHi = y6(ikiyeBol(G, p + BANT, 0, 1)), sK = p >= .75 ? 1 : y6(ikiyeBol(G, Math.min(1, p + KACTI_PAY), 0, 1));
    if (!(h.sA < sLo && sLo < sS && sS < sHi && sHi < h.sB)) return null;
    { const a = Math.max(0, sLo - .02), b = Math.min(1, sHi + .02); let g0 = G(a); for (let i = 1; i <= 200; i++) { const g = G(a + (b - a) * i / 200); if (!(g > g0)) return null; g0 = g; } }
    const w = s => uTers(h, (s - h.sA) / (h.sB - h.sA));
    const yan = Math.min(w(sS) - w(sLo), w(sHi) - w(sS)); if (!(yan > 0)) return null;
    h.TY = Math.max(TY_ALT, Math.ceil((o.pencere / 2 + .02) / yan)); h.T = h.TG + h.TY + h.TC;
    if (h.TY > TY_UST && !o.serbestSinir) return null;
    const an = s => (s <= h.sB ? h.TG + h.TY * w(s) : h.TG + h.TY + h.TC * (s - h.sB) / (1 - h.sB));
    const tS = y2(an(sS)); if (tS > T_STAR_UST && !o.serbestSinir) return null;
    const tLo = y2(an(sLo)), tHi = y2(an(sHi));
    return { hareket: h, ideal: { t: tS, s: sS, c: y3(CIZGI_X - (h.x0 + h.L * sS)) }, tLo, tHi, tKac: y2(an(sK)), pencere: y2(tHi - tLo) };
  }
  function zamanCarp(sekil, carpan) {
    const k = Object.assign({}, sekil), c = carpan > 0 ? carpan : 1;
    if (sekil.hareket) { const h = Object.assign({}, sekil.hareket); h.TG *= c; h.TY *= c; h.TC *= c; h.T = h.TG + h.TY + h.TC; k.hareket = h; }
    if (sekil.ideal) { k.ideal = Object.assign({}, sekil.ideal); if (k.ideal.t != null) k.ideal.t *= c; }
    k.tLo = sekil.tLo * c; k.tHi = sekil.tHi * c; k.tKac = sekil.tKac * c; k.pencere = sekil.pencere * c; k.sureMs = Math.round((sekil.sureMs || 0) * c);
    return k;
  }
  // serbest kesik: sahne koordinatı (şekil (50, 56) merkezde). a: doğrunun n·x ≤ d yanının bindesi.
  function oranSerbest(sekil, x1, y1, x2, y2) {
    const hs = sekil.halkalar, ax = x1 - CIZGI_X, ay = y1 - MERKEZ_Y, bx = x2 - CIZGI_X, by = y2 - MERKEZ_Y, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
    const o = { a: 0, gecerli: false, neden: null, nx: 0, ny: 0, d: 0 };
    if (!(l >= SERBEST_EN_AZ)) { o.neden = "kisa"; return o; }
    if (icinde([hs[0]], ax, ay) || icinde([hs[0]], bx, by)) { o.neden = "icerde"; return o; }   // delik içinden başlamak da şeklin içinden başlamaktır
    if (kenarKesim(hs[0], [ax, ay], [bx, by]) < 2) { o.neden = "degmedi"; return o; }
    o.nx = -dy / l; o.ny = dx / l; o.d = o.nx * ax + o.ny * ay;
    const s = yanAlan(hs, o.nx, o.ny, o.d);
    if (!(s > 1e-9 && s < sekil.A - 1e-9)) { o.neden = "bos"; return o; }
    o.a = Math.round(1000 * s / sekil.A); o.gecerli = true; return o;
  }
  // (nx, ny) yönünde hedefi veren doğru (yerel koordinatta d). dRef verilirse p ve 1 − p çözümlerinden ona yakın olan döner.
  function idealSerbest(sekil, nx, ny, dRef) {
    const hs = sekil.halkalar; let mn = Infinity, mx = -Infinity;
    for (const q of hs[0]) { const v = q[0] * nx + q[1] * ny; if (v < mn) mn = v; if (v > mx) mx = v; }
    const H = d => sinir(yanAlan(hs, nx, ny, d) / sekil.A, 0, 1), p = sekil.hedef.p;
    const d1 = ikiyeBol(H, p, mn, mx);
    if (dRef == null) return d1;
    const d2 = ikiyeBol(H, 1 - p, mn, mx);
    return Math.abs(d2 - dRef) < Math.abs(d1 - dRef) ? d2 : d1;
  }

  // ---------- tur planı ----------
  const bolumTohumu = no => tohumla("tam-yari|u" + URETIM_SURUM + "|b|" + no);
  const SEKIL_ALAN = 0x4B, TUR_ALAN = 0x54, ZORLA = [1, 4, 7];
  function baglam(o) {
    const mod = o.mod, no = o.no, tohum = o.tohum >>> 0, k0 = o.k0 || 0, onlu = mod === "bolum" || mod === "gunluk";
    const pr0 = mod === "gunluk" ? gunlukProfil(no) : mod === "sonsuz" ? null : profil(no);
    const B = { mod, no, tohum, k0, onlu, pr0, hedefler: [], secimler: [] };
    B.profil = i => (mod === "sonsuz" ? sonsuzProfil(k0 + i) : pr0);
    const rt = rng(karma(tohum, 255, TUR_ALAN));
    const sec = (adet, ust, haric) => { const l = []; for (let i = 0; i < ust; i++) if (!haric || haric.indexOf(i) < 0) l.push(i); const s = []; while (s.length < adet && l.length) s.push(l.splice(Math.floor(rt() * l.length), 1)[0]); return s; };
    let serbest = [];
    if (mod === "bolum") serbest = pr0.tur === "patron" ? [] : pr0.kip === "serbestli" ? [4, 7, 9] : pr0.kip === "karma" ? sec(3, 9).concat([9]) : [];
    else if (mod === "gunluk") serbest = [9];
    B.serbestMi = i => (onlu ? serbest.indexOf(i) >= 0 : mod === "rovans" ? false : i % 5 === 4);
    B.delikZorla = onlu && pr0.delikAz > 0 ? sec(pr0.delikAz, 10) : [];
    B.zorla = mod === "bolum" && pr0.yeni ? ZORLA : [];
    B.secim = i => {
      if (B.secimler[i]) return B.secimler[i];
      const pr = B.profil(i), r = rng(karma(tohum, i, SEKIL_ALAN)), v = []; for (let j = 0; j < 10; j++) v.push(r());
      const kip = B.serbestMi(i) ? "serbest" : "kayan", zor = B.zorla.indexOf(i) >= 0 ? pr.yeni : null, sur = mod === "bolum" && i === 9 ? pr.surpriz : null;
      const s = { rh: v[0], kip, tur: "dogrusal", a: 1, dy: y3(-4 + 8 * v[4]), donme: 0, delik: 0, zor };
      if (kip === "kayan") {
        if (v[1] < pr.ivme || zor === "ivme" || sur === "ivme") { s.tur = v[2] < .5 ? "hizlanan" : "yavaslayan"; s.a = y3(.45 + .35 * v[3]); }
        if (mod !== "gunluk" && (v[5] < pr.donme || zor === "donme" || sur === "donme")) s.donme = y4((40 + 80 * pr.z * v[6]) * Math.PI / 180 * (v[7] < .5 ? -1 : 1));
      }
      if (v[8] < pr.delik || B.delikZorla.indexOf(i) >= 0 || sur === "delik") s.delik = pr.delikCok > 1 && v[9] < .5 ? 2 : 1;
      B.secimler[i] = s; return s;
    };
    B.hedef = i => {
      for (let j = B.hedefler.length; j <= i; j++) {
        const pr = B.profil(j), s = B.secim(j), on = [];
        for (let q = Math.max(0, j - 2); q < j; q++) on.push({ binde: B.hedefler[q].binde, kip: B.secim(q).kip });
        const zorla = s.zor === "kesir" ? h => h.binde !== 500 : s.zor === "garip" ? h => h.payda >= 5 : null;
        B.hedefler.push(kesirSec(pr, s.rh, j === 0 ? [] : on, s.kip, zorla));
      }
      return B.hedefler[i];
    };
    return B;
  }
  function sekilTopla(i, kip, final, hedef, geo, hk, z, deneme, yedek, ist) {
    const s = { i, kip, final, hedef, halkalar: geo.halkalar, A: geo.A, hareket: null, ideal: null, tLo: 0, tHi: 0, tKac: 0, pencere: 0, sureMs: 0, deneme, yedek, ist };
    if (kip === "kayan") { s.hareket = hk.hareket; s.ideal = hk.ideal; s.tLo = hk.tLo; s.tHi = hk.tHi; s.tKac = hk.tKac; s.pencere = hk.pencere; }
    else { s.ideal = { nx: 1, ny: 0, d: 0 }; s.ideal.d = y3(idealSerbest(s, 1, 0)); s.sureMs = Math.round(8000 - 2000 * z); }
    return s;
  }
  function sekilKur(B, i) {
    const pr = B.profil(i), sc = B.secim(i), hedef = B.hedef(i), final = B.onlu && i === SEKIL_SAYISI - 1;
    const prm = { kose: pr.kose, gen: pr.gen, centik: pr.centik, esneme: pr.esneme, delik: sc.delik };
    const ist = { centik: prm.centik, delik: sc.delik };
    for (let deneme = 0; deneme < DENEME_UST; deneme++) {
      const geo = sekilDene(rng(karma(B.tohum, i, deneme)), prm); if (!geo) continue;
      let hk = null;
      if (sc.kip === "kayan") {
        for (const d of sc.donme ? [sc.donme, sc.donme / 2, sc.donme / 4, 0] : [0]) { hk = hareketKur(geo, hedef.p, { pencere: pr.pencere, tur: sc.tur, a: sc.a, donme: d, dy: sc.dy }); if (hk) break; }
        if (!hk) continue;
      }
      const s = sekilTopla(i, sc.kip, final, hedef, geo, hk, pr.z, deneme, false, ist);
      if (dogrulaSekil(s).length) continue;
      return s;
    }
    return yedekKur(i, sc.kip, final, hedef, pr, sc.dy);
  }
  function yedekKur(i, kip, final, hedef, pr, dy) {
    const geo = yedekSekil(), hk = kip === "kayan" ? hareketKur(geo, hedef.p, { pencere: pr.pencere, tur: "dogrusal", a: 1, donme: 0, dy: dy || 0, serbestSinir: true }) : null;
    return sekilTopla(i, kip, final, hedef, geo, hk, pr.z, DENEME_UST, true, { centik: 0, delik: 0 });
  }
  function patronKur(B) {
    const pr = B.pr0, prm = { kose: pr.kose, gen: pr.gen, centik: pr.centik, esneme: pr.esneme, delik: pr.delikAz > 0 ? 1 : 0 };
    for (let deneme = 0; deneme < DENEME_UST; deneme++) {
      const taban = sekilDene(rng(karma(B.tohum, 254, deneme)), prm); if (!taban) continue;
      const l = [];
      for (let i = 0; i < SEKIL_SAYISI; i++) {
        const sc = B.secim(i), hedef = B.hedef(i);
        const hs = i === 0 ? taban.halkalar : dondur(taban.halkalar, i * 36 * Math.PI / 180).map(h => h.map(p => [y3(p[0]), y3(p[1])]));
        const geo = kutu({ halkalar: hs, A: netAlan(hs) });
        const g = genislik(hs[0]); if (kendiniKeser(hs[0]) || g.enAz < 26.5 || g.enAz / g.enCok < .45 || refleksSayisi(hs[0]) < prm.centik) break;
        const hk = hareketKur(geo, hedef.p, { pencere: pr.pencere, tur: sc.tur, a: sc.a, donme: 0, dy: sc.dy }); if (!hk) break;
        const s = sekilTopla(i, "kayan", i === SEKIL_SAYISI - 1, hedef, geo, hk, pr.z, deneme, false, { centik: prm.centik, delik: prm.delik });
        if (dogrulaSekil(s).length) break;
        l.push(s);
      }
      if (l.length === SEKIL_SAYISI) return l;
    }
    return null;
  }
  function sekilPlanla(o) {
    if (o.mod === "bolum" && profil(o.no).tur === "patron") return turUret(o).sekiller[o.i];
    return sekilKur(baglam(o), o.i);
  }
  function turUret(o) {
    const mod = o.mod || "bolum", no = mod === "sonsuz" ? 0 : sinir(Math.floor(Number(o.no)) || 1, 1, TOPLAM_BOLUM);
    const tohum = (o.tohum == null ? bolumTohumu(no) : o.tohum) >>> 0, k0 = o.k0 || 0;
    const B = baglam({ mod, no, tohum, k0 }), pr = B.pr0;
    const plan = { v: 1, u: URETIM_SURUM, mod, no, tohum, kip: pr ? pr.kip : "sonsuz", havuz0: 0, tavan: 0, korumali: false, sekiller: [] };
    if (mod === "bolum") { plan.havuz0 = pr.havuz0; plan.tavan = pr.tavan; plan.korumali = pr.korumali; }
    else if (mod === "sonsuz") { plan.havuz0 = 300; plan.tavan = 150; plan.k0 = k0; }
    if (mod === "bolum" && pr.tur === "patron") {
      const l = patronKur(B);
      if (l) { plan.sekiller = l; return plan; }
      plan.patronYedek = true;
    }
    const adet = B.onlu ? SEKIL_SAYISI : 1;
    for (let i = 0; i < adet; i++) plan.sekiller.push(sekilKur(B, i));
    return plan;
  }
  function dogrulaSekil(s) {
    const e = [], hs = s.halkalar, dis = hs[0], p = s.hedef.p, hb = s.hedef.binde, ist = s.ist || {};
    if (kendiniKeser(dis)) e.push("kendini kesiyor");
    if (!(alan(dis) > 0)) e.push("yön");
    if (!(netAlan(hs) >= 590 || s.yedek)) e.push("alan");
    if (Math.abs(netAlan(hs) - s.A) > 1e-6) e.push("A");
    if (!s.yedek) { const g = genislik(dis); if (g.enAz < 26.5 || g.enAz / g.enCok < .45) e.push("en-boy"); }
    if ((ist.centik || 0) > 0 && refleksSayisi(dis) < ist.centik) e.push("çentik");
    if ((ist.delik || 0) > 0 && hs.length < 2) e.push("delik yok");
    for (let j = 1; j < hs.length; j++) if (!hs[j].every(q => icinde([dis], q[0], q[1]) && halkaUzaklik(dis, q) >= 3 - 1e-9)) e.push("delik kenarda");
    if (!(p >= .2 && p <= .8)) e.push("hedef aralığı");
    if (s.kip === "kayan") {
      const h = s.hareket, F = t => oranKayan(s, t);
      if (sapmaOnda(F(s.ideal.t), hb) !== 0) e.push("ideal");
      if (sapmaOnda(F(s.tLo), hb) > 9 || sapmaOnda(F(s.tHi), hb) > 9) e.push("bant");
      if (!(Math.min(s.ideal.t - s.tLo, s.tHi - s.ideal.t) >= 40)) e.push("pencere");
      if (!s.yedek && !(h.TY >= TY_ALT && h.TY <= TY_UST)) e.push("TY");
      if (!(s.ideal.t > TG) || (!s.yedek && s.ideal.t > T_STAR_UST)) e.push("t*");
      if (!(s.tKac > s.tHi)) e.push("tKac");
      let on = F(0); if (on > 1e-9) e.push("F(0)");
      for (let i = 1; i <= 200; i++) { const g = F(h.T * i / 200); if (g < on - 1e-9) { e.push("tekdüze"); break; } on = g; }
      if (on < 1 - 1e-9) e.push("F(T)");
    } else {
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 12, nx = Math.cos(a), ny = Math.sin(a), d = idealSerbest(s, nx, ny);
        if (Math.abs(Math.round(1000 * yanAlan(hs, nx, ny, d) / s.A) - hb) !== 0) { e.push("serbest yön " + k); break; }
      }
    }
    return e;
  }
  function dogrula(plan) {
    const hatalar = [];
    if (!plan || !Array.isArray(plan.sekiller) || !plan.sekiller.length) return { tamam: false, hatalar: ["plan"] };
    plan.sekiller.forEach((s, i) => dogrulaSekil(s).forEach(x => hatalar.push(i + ": " + x)));
    return { tamam: !hatalar.length, hatalar };
  }

  // ---------- puan ----------
  const sapmaOnda = (F, hedefBinde) => Math.min(TAVAN_ONDA, Math.abs(Math.round(1000 * F) - hedefBinde));
  function sinif(sapma, kacti, kip) {
    if (kacti) return "kacti";
    if (sapma === 0) return "tam";
    if (sapma < (kip === "serbest" ? KUSURSUZ_SERBEST_ONDA : KUSURSUZ_ONDA)) return "kusursuz";
    return sapma <= 19 ? "kilpayi" : sapma <= 49 ? "iyi" : "uzak";
  }
  const carpan = seri => [1, 2, 4, 8][sinir(Math.floor(seri) || 0, 0, 3)];
  const iade = seri => (seri <= 2 ? 20 : seri === 3 ? 30 : 40);
  // seri: kesimden ÖNCEKİ kusursuz serisi (çarpan bir sonraki kesime uygulanır)
  const kesimPuani = (sapma, seri, final) => (Math.max(0, 100 - sapma) + (sapma === 0 ? 50 : 0)) * carpan(seri) * (final ? 2 : 1);
  function yildizEsik(pr) {
    const g = (pr.kip === "serbestli" ? 1.30 : pr.kip === "karma" ? 1.30 : pr.kip === "gunluk" ? 1.05 : 1) * (pr.tur === "patron" ? .85 : 1);   // serbest kesik göz kararı: gevşek; patron: sıkı
    return { E2: Math.min(38, Math.round(.11 * pr.havuz0)) * g, E3: Math.min(20, Math.round(.075 * pr.havuz0)) * g };
  }
  function yildizHesapla(toplamOnda, adet, pr, bitti) {
    if (bitti !== "tamam" || !(adet > 0)) return 0;
    const ort = toplamOnda / adet, e = yildizEsik(pr);
    return ort <= e.E3 ? 3 : ort <= e.E2 ? 2 : 1;
  }

  // ---------- tur durumu ----------
  function turYeni(plan, o) {
    o = o || {}; const kip = o.kip || plan.mod, hv = (kip === "bolum" || kip === "sonsuz" || kip === "demo") && plan.havuz0 > 0;
    return { plan, kip, hiz: o.hiz === 75 || o.hiz === 60 ? o.hiz : 100, i: 0, havuzVar: hv, havuz: hv ? plan.havuz0 : 0, havuz0: hv ? plan.havuz0 : 0, tavan: hv ? plan.tavan : 0,
      korumali: !!plan.korumali, seri: 0, enSeri: 0, puan: 0, toplamOnda: 0, kusursuz: 0, tam: 0, kacan: 0, can: 0, kesimler: [], bitti: null, carp: {}, _o: {} };
  }
  function sekilAl(K, i) {
    i = i == null ? K.i : i; const ham = K.plan.sekiller[i]; if (!ham) return null;
    const c = (100 / K.hiz) / (K.carp[i] || 1), a = i + "|" + c;
    if (!K._o[a]) K._o[a] = zamanCarp(ham, c);
    return K._o[a];
  }
  function bittiMi(K) {
    if (K.kip === "bolum" || K.kip === "demo") { if (K.havuzVar && K.havuz <= 0 && !K.korumali) return "havuz"; return K.i >= (K.kip === "demo" ? K.plan.sekiller.length : SEKIL_SAYISI) ? "tamam" : null; }
    if (K.kip === "gunluk") return K.i >= SEKIL_SAYISI ? "tamam" : null;
    if (K.kip === "sonsuz") return K.havuz <= 0 ? "havuz" : null;
    return null;
  }
  function isle(K, s, sapma, kacti, ek) {
    const sn = sinif(sapma, kacti, s.kip), kus = sn === "tam" || sn === "kusursuz", once = K.seri, hOnce = K.havuz;
    const r = Object.assign({ i: K.i, kip: s.kip, final: !!s.final, hedefBinde: s.hedef.binde, sapmaOnda: sapma, dusOnda: 0, sinif: sn, kusursuz: kus, seriOnce: once, seri: 0, carpan: carpan(once), iade: 0, puan: 0,
      havuzOnce: hOnce, havuz: hOnce, bitti: null, can: 0, kalanOnda: 0 }, ek);
    if (kus) {
      K.seri = once + 1; K.kusursuz++; if (sn === "tam") K.tam++;
      if (K.havuzVar) {
        r.iade = Math.round(iade(K.seri) * (s.final ? 2 : 1) * (K.kip === "sonsuz" ? Math.max(.5, 1 - Math.max(0, K.i - 40) / 160) : 1));   // sonsuzda derinleştikçe iade azalır K.havuz = Math.max(K.havuz, Math.min(K.havuz0, K.havuz + r.iade));
        if (K.kip === "sonsuz" && K.kusursuz % 8 === 0) { r.can = 50; K.can++; K.havuz = Math.min(400, K.havuz + 50); }
      }
    } else {
      K.seri = 0; if (kacti) K.kacan++;
      if (K.havuzVar) { r.dusOnda = Math.min(sapma, K.tavan); K.havuz -= r.dusOnda; if (K.korumali && K.havuz < 0) K.havuz = 0; }
      r.kalanOnda = kacti ? 0 : sapma - ((s.kip === "serbest" ? KUSURSUZ_SERBEST_ONDA : KUSURSUZ_ONDA) - 1);
    }
    r.puan = kacti ? 0 : kesimPuani(sapma, once, s.final);
    K.puan += r.puan; K.enSeri = Math.max(K.enSeri, K.seri); K.toplamOnda += sapma; r.seri = K.seri; r.havuz = K.havuz;
    K.kesimler.push({ i: r.i, sapmaOnda: sapma, sinif: sn, kip: s.kip }); K.i++;
    K.bitti = bittiMi(K); r.bitti = K.bitti;
    if (K.bitti === "tamam" && K.havuzVar && K.kip !== "demo") { r.bonus = 5 * Math.floor(Math.max(0, K.havuz) / 10); K.puan += r.bonus; }
    return r;
  }
  function kacir(K) {
    const s = sekilAl(K); if (!s || K.bitti) return null;
    return isle(K, s, TAVAN_ONDA, true, { aBinde: 0, bBinde: 1000, farkMs: 0, ideal: s.kip === "kayan" ? { c: s.ideal.c } : s.ideal });
  }
  function kesKayan(K, tMs) {
    const s = sekilAl(K); if (!s || K.bitti || s.kip !== "kayan") return null;
    if (!Number.isFinite(tMs) || tMs < s.hareket.TG) return { yoksay: "erken" };
    if (tMs >= s.tKac) return kacir(K);
    const k = konum(s, tMs), F = gecen(s.halkalar, s.A, CIZGI_X - k.cx, k.aci), a = Math.round(1000 * F);
    return isle(K, s, sapmaOnda(F, s.hedef.binde), false, { aBinde: a, bBinde: 1000 - a, farkMs: s.ideal.t - tMs, tMs, cx: k.cx, cy: k.cy, aci: k.aci, cKes: CIZGI_X - k.cx,
      ideal: { c: idealC(s.halkalar, s.A, k.aci, s.hedef.p) } });
  }
  function kesSerbest(K, x1, y1, x2, y2) {
    const s = sekilAl(K); if (!s || K.bitti || s.kip !== "serbest") return null;
    const o = oranSerbest(s, x1, y1, x2, y2); if (!o.gecerli) return { iptal: true, neden: o.neden };
    const h = s.hedef.binde, yakin = Math.abs(o.a - h) <= Math.abs(1000 - o.a - h), a = yakin ? o.a : 1000 - o.a;
    const dI = idealSerbest(s, o.nx, o.ny, o.d);
    return isle(K, s, Math.min(TAVAN_ONDA, Math.abs(a - h)), false, { aBinde: a, bBinde: 1000 - a, farkMs: 0, farkBirim: Math.abs(dI - o.d), nx: o.nx, ny: o.ny, d: o.d, yanA: o.a,
      ideal: { nx: o.nx, ny: o.ny, d: dI } });
  }
  // günlük yarıda kaldıysa: önceki sapmalar tura işlenir (seri sıfırdan başlar)
  function turSurdur(K, k) {
    (k || []).forEach(sp => { const s = sekilAl(K); if (!s || K.bitti) return; const kc = sp >= TAVAN_ONDA; isle(K, s, sinir(Math.floor(sp) || 0, 0, TAVAN_ONDA), kc, {}); K.seri = 0; });
    return K;
  }
  function ozet(K) {
    const adet = K.kesimler.length;
    return { adet, toplamOnda: K.toplamOnda, ort: adet ? K.toplamOnda / adet : 0, puan: K.puan, kusursuz: K.kusursuz, tam: K.tam, kacan: K.kacan, enSeri: K.enSeri, havuz: K.havuz, bitti: K.bitti };
  }

  // ---------- biçim ----------
  const kare = (s, serbest) => (s >= TAVAN_ONDA ? "⬛" : s < (serbest ? KUSURSUZ_SERBEST_ONDA : KUSURSUZ_ONDA) ? "🟩" : s < 30 ? "🟨" : s < 60 ? "🟧" : "🟥");
  // günlükte yalnız 10. şekil (indeks 9) serbest kesiktir; kusursuz sınırı orada 1,5
  const kareler = k => (k || []).map((s, i) => kare(s, i === 9)).join("");
  function paylasimMetni(o) {
    const l = [o.baslik, o.tarih, o.toplamEtiket + ": " + o.toplamMetin + (o.hiz && o.hiz < 100 ? " 🐢" : ""), kareler(o.k)];
    if (o.seri > 0) l.push("🔥 " + o.seri);
    return l.filter(x => x != null && x !== "").join("\n");
  }
  const GOZ_EN_AZ = 20;   // unvan en az bu kadar ilk-oynanış kesiminden sonra görünür
  const UNVAN_ESIK = [50, 42, 35, 30, 25, 20, 16];
  function gozAyari(son) {
    const l = Array.isArray(son) ? son : []; if (l.length < GOZ_EN_AZ) return { ortOnda: null, unvan: 0, sonrakiOnda: UNVAN_ESIK[0], adet: l.length };
    const ort = l.reduce((a, b) => a + b, 0) / l.length; let un = 0;
    while (un < 7 && ort < UNVAN_ESIK[un]) un++;
    return { ortOnda: ort, unvan: un, sonrakiOnda: un < 7 ? UNVAN_ESIK[un] : null, adet: l.length };
  }
  function gunNo(k) {
    const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof k === "string" ? k : ""); if (!r) return NaN;
    let y = +r[1]; const m = +r[2], d = +r[3]; if (m < 1 || m > 12 || d < 1 || d > 31) return NaN;
    y -= m <= 2 ? 1 : 0; const era = Math.floor(y / 400), yoe = y - era * 400, doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1, doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
    const z = era * 146097 + doe - 719468; return noGun(z) === k ? z : NaN;   // 2026-02-31 gibi imkânsız gün → NaN
  }
  function noGun(z) {
    z += 719468; const era = Math.floor(z / 146097), doe = z - era * 146097, yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9, y = yoe + era * 400 + (m <= 2 ? 1 : 0);
    return y + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
  }
  const gunEkle = (k, n) => { const g = gunNo(k); return isNaN(g) ? null : noGun(g + n); };
  function grafikVerisi(ort, bugun, gun) {
    const n = gun || 14, b = gunNo(bugun), l = []; if (isNaN(b) || !nesneMi(ort)) return l;
    for (let i = n - 1; i >= 0; i--) { const a = noGun(b - i), v = ort[a]; if (Array.isArray(v) && v[1] > 0) l.push({ a, ort: v[0] / v[1] }); }
    return l;
  }
  const gunSayilir = (anahtar, bugun, saat) => anahtar === bugun || (anahtar === gunEkle(bugun, -1) && saat < 1);

  // ---------- kayıt ----------
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  function nesneMi(o) { return o !== null && typeof o === "object" && !Array.isArray(o); }
  const sayi = (x, a, b, v) => { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" && x.length < 30 ? Number(x) : NaN); return Number.isFinite(n) ? sinir(Math.floor(n), a, b) : v; };
  const ikili = (x, v) => (x === 0 || x === false ? 0 : x === 1 || x === true ? 1 : v);
  const gunMu = k => typeof k === "string" && !isNaN(gunNo(k)) && noGun(gunNo(k)) === k;
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, eniyi: {}, puan: {}, tam: {}, ilkMax: 0, bitti120: false, kivilcim: 0,
      rekor: { sonsuzKesim: 0, sonsuzPuan: 0, seri: 0 }, ist: { kesim: 0, kusursuz: 0, tam: 0, kacan: 0, tur: 0, serbest: 0, toplamOnda: 0 },
      son: [], ort: {}, gun: {}, gunAcik: null, ay: { ses: 1, tit: 1, hiz: 100 }, gorulen: { ilk: 0, ogr: 0, balon: {} } };
  }
  const sapmaDizi = (l, ust) => (Array.isArray(l) ? l.slice(0, ust).map(x => sayi(x, 0, TAVAN_ONDA, TAVAN_ONDA)) : []);
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      Object.keys(ham).forEach(k => { if (guvenli(k) && !(k in d)) d[k] = ham[k]; });   // bilinmeyen alanlar korunur
      d.v = Math.max(SURUM, sayi(ham.v, 1, 1e6, SURUM));   // daha yeni sürümün v'si korunur
      const ekle = (hedef, kaynak) => { if (nesneMi(kaynak)) Object.keys(kaynak).forEach(k => { if (guvenli(k) && !(k in hedef)) hedef[k] = kaynak[k]; }); };   // iç nesnelerde bilinmeyen alan korunur
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      const bolumSozluk = (ad, alt, ust) => { if (nesneMi(ham[ad])) Object.keys(ham[ad]).forEach(k => { if (!guvenli(k) || !/^\d{1,3}$/.test(k)) return; const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return; const v = sayi(ham[ad][k], alt - 1, ust, alt - 1); if (v >= alt) d[ad][String(no)] = v; }); };
      bolumSozluk("y", 1, 3); bolumSozluk("eniyi", 0, 2500); bolumSozluk("puan", 0, 1e9); bolumSozluk("tam", 1, 1e6);
      if (!Number.isFinite(Number(ham.max)) || ham.max === null || ham.max === "") { const en = Math.max(0, ...Object.keys(d.y).map(Number), ...Object.keys(d.puan).map(Number), ...Object.keys(d.eniyi).map(Number)); if (en) d.max = Math.min(TOPLAM_BOLUM, en + 1); }   // max bozuksa ilerleme başka alanlardan türetilir
      d.ilkMax = sayi(ham.ilkMax, 0, TOPLAM_BOLUM, 0); d.bitti120 = ham.bitti120 === true; d.kivilcim = sayi(ham.kivilcim, 0, 1e7, 0);
      if (nesneMi(ham.rekor)) Object.keys(d.rekor).forEach(k => { d.rekor[k] = sayi(ham.rekor[k], 0, 1e9, 0); });
      ekle(d.rekor, ham.rekor); ekle(d.ist, ham.ist);
      if (nesneMi(ham.ist)) Object.keys(d.ist).forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e12, 0); });
      d.son = sapmaDizi(Array.isArray(ham.son) ? ham.son.slice(-50) : [], 50);
      if (nesneMi(ham.ort)) Object.keys(ham.ort).slice(-800).forEach(k => { const v = ham.ort[k]; if (guvenli(k) && gunMu(k) && Array.isArray(v) && v.length === 2) { const a = sayi(v[0], 0, 1e9, -1), b = sayi(v[1], 1, 1e7, 0); if (a >= 0 && b >= 1) d.ort[k] = [a, b]; } });
      if (nesneMi(ham.gun)) Object.keys(ham.gun).slice(-800).forEach(k => {
        const v = ham.gun[k]; if (!guvenli(k) || !gunMu(k) || !nesneMi(v)) return;
        const o = { s: sayi(v.s, 0, 2500, 0), k: sapmaDizi(v.k, 10), h: v.h === 75 || v.h === 60 ? v.h : 100 }; if (v.yarim) o.yarim = 1; ekle(o, v); d.gun[k] = o;
      });
      const g = ham.gunAcik;
      if (nesneMi(g) && gunMu(g.a)) d.gunAcik = { a: g.a, tohum: sayi(g.tohum, 0, 4294967295, 0), no: sayi(g.no, 1, 100000, 1), k: sapmaDizi(g.k, 10), h: g.h === 75 || g.h === 60 ? g.h : 100,
        i: sayi(g.i, -1, 9, -1), o: typeof g.o === "string" ? g.o.slice(0, 40) : "", zs: sayi(g.zs, 0, 1e15, 0) };
      if (nesneMi(ham.ay)) { d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.hiz = ham.ay.hiz === 75 || ham.ay.hiz === 60 ? ham.ay.hiz : 100; ekle(d.ay, ham.ay); }
      if (nesneMi(ham.gorulen)) {
        ekle(d.gorulen, ham.gorulen); d.gorulen.ilk = ikili(ham.gorulen.ilk, 0); d.gorulen.ogr = ikili(ham.gorulen.ogr, 0);
        if (nesneMi(ham.gorulen.balon)) { let n = 0; Object.keys(ham.gorulen.balon).forEach(k => { if (n < 60 && guvenli(k) && /^[a-z0-9_-]{1,24}$/i.test(k) && ham.gorulen.balon[k]) { d.gorulen.balon[k] = Math.min(9, sayi(ham.gorulen.balon[k], 1, 9, 1)); n++; } }); }
      }
    } catch (e) { return varsayilanKayit(); }
    return d;
  }
  const kanonik = o => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => { a[x] = v[x]; return a; }, {}) : v));
  function kayitOku(depo, anahtar) {   // yalnız okur; bozuk ham metni geri verir (ilk kaydetmede game.js saklar)
    let ham = null, bozuk = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try {
      const j = JSON.parse(ham);
      if (nesneMi(j)) { const k = kayitTemizle(j); return { kayit: k, bozuk: kanonik(k) === kanonik(j) ? null : String(ham) }; }   // alan düzeltmesi yapıldıysa özgün metin yedeklenir
      bozuk = String(ham);
    } catch (e) { bozuk = String(ham); }
    return { kayit: varsayilanKayit(), bozuk };
  }
  function budama(o, ust) { const k = Object.keys(o).sort(); for (let i = 0; i < k.length - ust; i++) delete o[k[i]]; }
  function gunAcikSurdur(kayit, anahtar) {
    const g = kayit && kayit.gunAcik; if (!g || g.a !== anahtar) return null;
    const k = g.k.slice(0, SEKIL_SAYISI); if (g.i === k.length && k.length < SEKIL_SAYISI) k.push(TAVAN_ONDA);
    return { k, baslangic: k.length };
  }
  function gunAcikEskiKapat(kayit, sayilirlar) {
    const g = kayit && kayit.gunAcik; if (!g || (sayilirlar || []).indexOf(g.a) >= 0) return false;
    if (!kayit.gun[g.a]) { const k = g.k.slice(0, SEKIL_SAYISI); while (k.length < SEKIL_SAYISI) k.push(TAVAN_ONDA); kayit.gun[g.a] = { s: k.reduce((a, b) => a + b, 0), k, h: g.h, yarim: 1 }; }
    kayit.gunAcik = null; return true;
  }

  const API = { SURUM, URETIM_SURUM, KAYIT_ANAHTAR, TOPLAM_BOLUM, BOLGE_BOY, SEKIL_SAYISI, TAVAN_ONDA, KUSURSUZ_ONDA, KUSURSUZ_SERBEST_ONDA, PENCERE_ALT, BANT, F_A, F_B, KACTI_PAY,
    TG, TC, TY_ALT, TY_UST, T_STAR_UST, ON_PAY, ARKA_PAY, CIZGI_X, RB, RB_SERBEST, SERBEST_KORUMA_MS, HAVUZ_TABAN, HAVUZ_EK, HAVUZ_US, MERKEZ_Y, SERBEST_EN_AZ, UNVAN_ESIK, GOZ_EN_AZ, TANITIM,
    sinir, tohumla, karma, rng, planOzeti, bolumTohumu, profil, sonsuzProfil, gunlukProfil, kesirSec, kesirNesne,
    alan, netAlan, merkez, kirp, yanAlan, icinde, kendiniKeser, genislik, dondur, refleksSayisi, parcaKeser, halkaUzaklik,
    sekilDene, sekilUret, yedekSekil, sekilPlanla, turUret, dogrula, dogrulaSekil, hareketKur, sekilTopla,
    u, uTers, sigma, konum, oranKayan, zamanCarp, oranSerbest, idealSerbest, idealC, gecen,
    turYeni, sekilAl, kesKayan, kesSerbest, kacir, bittiMi, turSurdur,
    sapmaOnda, sinif, carpan, iade, kesimPuani, yildizHesapla, yildizEsik, ozet,
    kareler, paylasimMetni, gozAyari, grafikVerisi, gunNo, gunEkle, gunSayilir,
    varsayilanKayit, kayitTemizle, kayitOku, budama, gunAcikSurdur, gunAcikEskiKapat };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  kok.TY = API;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
