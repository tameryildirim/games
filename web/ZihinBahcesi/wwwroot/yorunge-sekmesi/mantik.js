"use strict";
// Yörünge Sekmesi · SAF motor + tohumlu rota üretici + kayıt temizliği. DOM, saat ve Math.random YOK.
// Birim b (dünya genişliği 100 b, y yukarı artar), zaman tam sayı ms, motor adımı ADIM = 4 ms.
// Tarayıcıda global YS, Node'da module.exports. Şartname: fırlatma sonucu fırlatma ANINDA kapalı biçimle belirlenir.
(function (kok) {
  const SURUM = 1, ADIM = 4, W = 100, KENAR = 4, DY_MIN = 34, BOSLUK = 8, RO_EK = 4, RK = 1.2, DENEME = 40;
  const T_OTUR = 220, TAMPON = 150, T_DONUS = 320, AGIR_ORAN = 0.6, BEKLE_MIN = 200, BEKLE_UST = 0.6, IPEK_MIN = 40, YAKIN_B = 6, OLUM_EK = 120, OLUM_UST = 600;
  const KAYIT_ANAHTAR = "yorunge-sekmesi-v1", TOPLAM_BOLUM = 120, ROTA = 35, GUNLUK_ROTA = 60, ESIKLER = [10, 20, 35], TIP_SAYISI = 6;
  const MOTIF = ["S", "KKU", "KU", "UUK", "KKKU", "KUUKS"];
  const DIS = [-.05, -.03, -.015, 0, -.02, .01, .025, .04, .015, .06];
  const TAU = Math.PI * 2;
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (z, a, b) => a + (b - a) * sinir(z, 0, 1);
  const yv = (x, b) => Math.round(x / b) * b, y1 = x => Math.round(x * 10) / 10;
  const mod2 = a => ((a % TAU) + TAU) % TAU;
  const asagiAdim = x => Math.floor(x / ADIM) * ADIM, yukariAdim = x => Math.ceil(x / ADIM - 1e-9) * ADIM;
  const yumusak = x => { x = sinir(x, 0, 1); return x * x * (3 - 2 * x); };

  // ---------- tohum (cekicilik.js saf.tohum / saf.rastgele ile birebir) ----------
  function tohum(m) { let x = 0x811c9dc5; const s = String(m); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return x >>> 0; }
  function rastgele(t) { let a = t >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- zorluk ----------
  function zBolum(no) {
    const n = sinir(Math.floor(Number(no) || 1), 1, 100000);
    return sinir(.04 + .86 * Math.min(1, Math.pow((n - 1) / 119, .75)) + (n > 10 ? DIS[(n - 1) % 10] : 0), 0, 1);
  }
  function zAdim(z0, k, mod) {
    if (mod === "sonsuz") return sinir(.12 + .28 * Math.min(1, k / 20) + .06 * Math.min(1, Math.max(0, k - 20) / 20) + .42 * Math.min(1, Math.max(0, k - 40) / 50) + .12 * Math.min(1, Math.max(0, k - 90) / 50), 0, 1);
    if (mod === "gunluk") return sinir(z0 + .25 * Math.min(1, k / 60) - .25 * Math.max(0, 1 - k / 5), 0, 1);
    return sinir(z0 + .18 * Math.min(1, k / 35), 0, 1);
  }
  // ekPen (ms): bölüm numarasına bağlı pencere payı. Başta rahat oyuncuyu tıkamasın, 50. bölüme dek yumuşak iniş, 35+ sonrası taban yükselir, her 5. bölüm nefes bölümü.
  function ekPen(no) {
    no = Math.floor(Number(no) || 0); if (no < 1) return 0;
    const ini = 90 * Math.max(0, 1 - (no - 1) / 50), taban = 60 * Math.min(1, Math.max(0, no - 35) / 40);
    return Math.round(Math.max(ini, taban) + (no > 1 && no % 5 === 0 ? 30 : 0));
  }
  function prm(z, ek) {
    ek = Math.max(0, Number(ek) || 0);
    const esik = Math.round(lerp(z, 350, 180)) + ek;
    return { z, esik, ust: Math.round((esik - ek) * 1.7 + ek * 1.2), Tmin: yv(lerp(z, 1800, 1200), 10), Tmax: yv(lerp(z, 2400, 2300) + ek * 7, 10),
      RhMin: y1(lerp(z, 21, 13)), RhMax: y1(lerp(z, 25, 17)), Lmin: y1(lerp(z, 44, 44)), Lmax: y1(lerp(z, 50, 60)),
      betaDer: y1(lerp(z, 18, 58)), beta: y1(lerp(z, 18, 58)) * Math.PI / 180, hiz: Math.round(lerp(z, 95, 150)), yakitTur: Math.round(lerp(z, 2.2, 1.6) * 100) / 100 };
  }
  function motifL(r, harf) { return harf === "K" ? r * .45 : harf === "U" ? .55 + r * .45 : r; }
  function gorev(no) {
    no = Math.floor(Number(no) || 0);
    if (no <= 3) return null;
    const tur = ["ipek", "akis", "kalkansiz"][(no - 4) % 3], d = Math.floor((no - 1) / 30);
    return { tur, hedef: tur === "ipek" ? 3 + d : tur === "akis" ? 5 + d : 20 };
  }
  function yardim(mod, no, k, ayarOk, rekorSonsuz) {
    let yay = 0, ok = 0, isik = false;
    if (mod === "bolum") {
      yay = no <= 10 ? 1 : no <= 30 ? 1 - (no - 10) / 20 : 0;
      ok = no <= 8 ? 34 : no <= 20 ? 34 - 24 * (no - 8) / 12 : no <= 30 ? 10 * (1 - (no - 20) / 10) : 0;
      isik = no <= 5 && k < 3;
    } else if (mod === "gunluk") yay = k < 3 ? 1 : 0;
    else if (mod === "sonsuz") yay = (rekorSonsuz || 0) < 15 && k < 5 ? 1 : 0;
    else if (mod === "demo") { yay = 1; ok = 20; }
    let ipucu = false;
    if (ayarOk) { if (yay < .7) { yay = .7; ipucu = true; } if (ok < 14) { ok = 14; ipucu = true; } }
    return { yay, ok, isik, ipucu };
  }
  const yildiz = sayi => (sayi >= 35 ? 3 : sayi >= 20 ? 2 : sayi >= 10 ? 1 : 0);
  const carpan = (ipekSeri, akis) => 1 + Math.min(4, Math.max(0, ipekSeri | 0)) + ((akis | 0) >= 5 ? 1 : 0);

  // ---------- geometri (kapalı biçim) ----------
  const dAlfa = (L, ro, Rh) => Math.acos((ro - Rh) / L) - Math.acos((ro + Rh) / L);
  function pencere(A, B) {
    const L = Math.hypot(B.x - A.x, B.y - A.y), fi = Math.atan2(B.y - A.y, B.x - A.x), q = B.q || 0;
    const a0 = Math.acos((A.ro - B.Rh) / L), a1 = Math.acos((A.ro + B.Rh) / L), ac = Math.acos((A.ro - B.rg) / L);
    const aie = Math.acos((A.ro - B.Rh * (1 - q)) / L), aig = Math.acos((A.ro + B.Rh * (1 - q)) / L), da = a0 - a1;
    return { L, fi, da, a0, a1, ac, aie, aig, ms: Math.round(da * A.T / TAU),
      kenar: { "1": [fi - a0, fi - a1], "-1": [fi + a0, fi + a1] }, cevir: { "1": fi - ac, "-1": fi + ac },
      ipek: { "1": [fi - aie, fi - aig], "-1": [fi + aie, fi + aig] } };
  }
  function ipekSure(A, B, q) {   // [erken, geç] ipek kuşağı süresi (ms)
    const L = Math.hypot(B.x - A.x, B.y - A.y), om = TAU / A.T, ro = A.ro, Rh = B.Rh;
    return [(Math.acos((ro - Rh) / L) - Math.acos((ro - Rh * (1 - q)) / L)) / om, (Math.acos((ro + Rh * (1 - q)) / L) - Math.acos((ro + Rh) / L)) / om];
  }
  function qSec(A, B, penMs) {
    let q = Math.round(sinir(80 / penMs, .30, .45) * 100) / 100;
    for (; q <= .5001; q = Math.round((q + .01) * 100) / 100) { const s = ipekSure(A, B, q); if (Math.min(s[0], s[1]) >= IPEK_MIN) return q; }
    return null;
  }
  // l[i]'den th açısında, yon yönüyle fırlatmanın sonucu. Hız l[i].hiz.
  function firlatSonucu(l, i, th, yon) {
    const A = l[i], B = l[i + 1], s = yon, hiz = A.hiz, om = TAU / A.T;
    const c = Math.cos(th), sn = Math.sin(th), px = A.x + A.ro * c, py = A.y + A.ro * sn, vx = -s * sn, vy = s * c;
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), fi = Math.atan2(dy, dx), al = th - fi;
    const e = L * Math.cos(al) - A.ro, a = -s * L * Math.sin(al), d = Math.abs(e);
    const a0 = Math.acos((A.ro - B.Rh) / L), a1 = Math.acos((A.ro + B.Rh) / L), da = a0 - a1, thE = fi - s * a0;
    let tur = "kacti", t = 0, j = -1, yon2 = s, ipek = false, thG = 0, korur = false;
    if (a > 0 && d <= B.Rh) {
      tur = "yakala"; j = i + 1;
      const yol = a - Math.sqrt(Math.max(0, B.Rh * B.Rh - d * d)); t = yol / hiz * 1000;
      korur = e < -B.rg; yon2 = korur ? s : -s; ipek = d >= B.Rh * (1 - (B.q || 0));
      thG = Math.atan2(py + vy * yol - B.y, px + vx * yol - B.x);
    }
    // hedef olmayan gövdelere çarpma (hedef halkaya girişten ÖNCE ise)
    let enT = tur === "yakala" ? t : Infinity, cj = -1;
    for (let k = Math.max(0, i - 6), son = Math.min(l.length - 1, i + 6); k <= son; k++) {
      if (k === i || k === i + 1) continue;
      const C = l[k], ex = C.x - px, ey = C.y - py, ak = ex * vx + ey * vy; if (ak <= 0) continue;
      const pe = Math.abs(ex * vy - ey * vx), R = C.rg + RK; if (pe >= R) continue;
      const tk = (ak - Math.sqrt(R * R - pe * pe)) / hiz * 1000;
      if (tk < enT) { enT = tk; cj = k; }
    }
    if (cj >= 0) { tur = "carp"; t = Math.max(0, enT); j = cj; ipek = false; }
    // zaman hatası ve kademe (hedef pencereye göre)
    const p = mod2(s * (th - thE));
    let zamanHata = 0, thKenar = th;
    if (p > da) { const gec = p - da, erken = TAU - p; if (gec <= erken) { zamanHata = gec / om; thKenar = fi - s * a1; } else { zamanHata = -erken / om; thKenar = thE; } }
    const bosluk = d - B.Rh, enYakinT = Math.max(0, a) / hiz * 1000, olumT = Math.min(yukariAdim(enYakinT + OLUM_EK), OLUM_UST);
    let kademe = "yok";
    if (a > 0 && bosluk <= YAKIN_B) kademe = "kil"; else if (a <= 0) kademe = "yok"; else if (Math.abs(zamanHata) <= 150) kademe = "yakin"; else if (Math.abs(zamanHata) <= A.T / 4) kademe = "uzak";
    return { tur, t, j, d, e, a, yon2, korur, ipek, thG, bosluk, zamanHata, kademe, enYakinT, olumT, thKenar, px, py, vx, vy };
  }
  function pencereIc(l, i, th, yon) {
    const A = l[i], B = l[i + 1]; if (!B) return false;
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), al = th - Math.atan2(dy, dx);
    return -yon * L * Math.sin(al) > 0 && Math.abs(L * Math.cos(al) - A.ro) <= B.Rh;
  }
  // O'dan sO yönüyle pencere ORTASINDA fırlatılıp A'ya oturan yıldız için, otur bitiminden A→B penceresinin açılışına kalan süre (ms). Pencere içindeyse −1.
  function bekle(O, A, B, sO) {
    const w = pencere(O, A), th = w.fi - sO * (w.a0 + w.a1) / 2;
    const r = firlatSonucu([O, A], 0, th, sO); if (r.tur !== "yakala") return NaN;
    const om = TAU / A.T, th0 = r.thG + r.yon2 * om * T_OTUR, w2 = pencere(A, B), ac = w2.fi - r.yon2 * w2.a0;
    const fark = mod2((ac - th0) * r.yon2);
    return fark > TAU - w2.da ? -1 : fark / om;
  }

  // ---------- üretici ----------
  function sertDenetim(A, B, p, muaf) {   // A.T yazılmış olmalı; geçerse { pen, yakit, q }, kalırsa ret adı
    const L = Math.hypot(B.x - A.x, B.y - A.y);
    if (B.x - B.Rh < KENAR || B.x + B.Rh > W - KENAR) return "kenar";
    if (B.y - A.y < DY_MIN) return "dy";
    if (L < A.ro + B.Rh + BOSLUK) return "yakin";
    if (!muaf && (A.T < p.Tmin || A.T > p.Tmax)) return "hiz";
    const pen = Math.round(dAlfa(L, A.ro, B.Rh) * A.T / TAU);
    if (pen < p.esik) return "dar";
    if (!muaf && pen > p.ust) return "genis";
    const yakit = asagiAdim(p.yakitTur * A.T);
    if (yakit < A.T + Math.ceil(pen / AGIR_ORAN) + 300) return "yakit";
    const q = qSec(A, B, pen); if (q == null) return "ipek";
    return { pen, yakit, q };
  }
  function adayCek(r, p, A, harf) {   // TAM 5 rng çağrısı: rg, Rh, L, b, u
    const rg = 5 + Math.floor(r() * 3), ro = rg + RO_EK, Rh = yv(lerp(r(), p.RhMin, p.RhMax), .5);
    const L = lerp(motifL(r(), harf), p.Lmin, p.Lmax);
    let b = (r() * 2 - 1) * p.beta, x = A.x + L * Math.sin(b);
    if (x - Rh < KENAR || x + Rh > W - KENAR) { b = -b; x = A.x + L * Math.sin(b); }
    const y = A.y + L * Math.cos(b), u = r();
    const B = { x: y1(x), y: y1(y), rg, ro, Rh }, L2 = Math.hypot(B.x - A.x, B.y - A.y);
    if (L2 < A.ro + Rh + BOSLUK) return { B, T: null };
    const da = dAlfa(L2, A.ro, Rh), alt = Math.max(p.esik * 1.04, (p.Tmin + 10) * da / TAU), ust = Math.min(p.ust * .97, (p.Tmax - 10) * da / TAU);
    return { B, T: alt > ust ? -1 : yv(TAU * lerp(u, alt, ust) / da, 10) };
  }
  function yedekUret(A, p) {   // sonlu ve garantili; bekleme ölçütü aranmaz
    for (let Rh = yv(p.RhMax, .5); Rh >= 13 - 1e-9; Rh -= .5) {
      const x = sinir(A.x, KENAR + Rh, W - KENAR - Rh), dx = x - A.x, Lh = Math.max(p.Lmin, A.ro + Rh + BOSLUK + .5);
      const dy = Math.max(DY_MIN, Math.sqrt(Math.max(0, Lh * Lh - dx * dx)));
      const B = { x, y: Math.ceil((A.y + dy) * 10 - 1e-9) / 10, rg: 6, ro: 10, Rh }, L = Math.hypot(B.x - A.x, B.y - A.y);
      if (L < A.ro + Rh + BOSLUK) continue;
      const T = sinir(yv(TAU * (p.esik * 1.3) / dAlfa(L, A.ro, Rh), 10), p.Tmin, p.Tmax), eskiT = A.T;
      A.T = T; const s = sertDenetim(A, B, p, false); A.T = eskiT;
      if (typeof s === "object") return { B, T, s };
    }
    throw new Error("yedek bulunamadı");
  }
  function onEk1() {   // Bölüm 1 ön eki: ilk üç sıçrama ≥ 605 ms pencere (rng tüketmez)
    const l = [{ x: 50, y: 0, rg: 6, ro: 10, Rh: 20, q: 0 }, { x: 50, y: 48, rg: 6, ro: 10, Rh: 30, sabit: true }, { x: 42, y: 95.4, rg: 6, ro: 10, Rh: 30, sabit: true }, { x: 54, y: 140.5, rg: 6, ro: 10, Rh: 27, sabit: true }];
    const z0 = zBolum(1);
    for (let i = 0; i < 3; i++) {
      const A = l[i], B = l[i + 1], L = Math.hypot(B.x - A.x, B.y - A.y), p = prm(zAdim(z0, i, "bolum"), ekPen(1));
      A.T = yv(TAU * 605 / dAlfa(L, A.ro, B.Rh), 10); A.pen = Math.round(dAlfa(L, A.ro, B.Rh) * A.T / TAU);
      A.hiz = p.hiz; A.esik = p.esik; A.yakit = asagiAdim(p.yakitTur * A.T); B.q = qSec(A, B, A.pen);
    }
    return l;
  }
  const ONEK1 = onEk1();
  const kopya = g => Object.assign({}, g);
  function tipSec(Z, k) { return tohum(Z.tohum + "|tip|" + k) % TIP_SAYISI; }
  function uret(Z, son) {   // Z.l'yi (gizli dâhil) son+1 indeksine kadar uzatır; yalnız EKLER
    const l = Z.l, r = Z._r, rr = () => { Z.cagri++; return r(); };
    if (Z.gizli) { l.push(Z.gizli); Z.gizli = null; }
    for (let k = l.length; k <= son + 1; k++) {
      const p = prm(zAdim(Z.z0, k - 1, Z.mod), Z.ek), A = l[k - 1], O = k >= 2 ? l[k - 2] : null;
      A.hiz = p.hiz; A.esik = p.esik;
      const harfler = Z.mod === "sonsuz" ? MOTIF[Math.floor((k - 1) / 20) % 6] : Z.motif, harf = harfler[(k - 1) % harfler.length];
      let B = null, sonuc = null, ilk = null;
      for (let d = 0; d < Z.denemeSiniri && !B; d++) {
        Z.deneme++;
        const c = adayCek(rr, p, A, harf);
        if (c.T == null) continue;
        A.T = c.T;
        const s = sertDenetim(A, c.B, p, false);
        if (typeof s !== "object") continue;
        let tempo = true;
        if (O) for (const sO of [1, -1]) { const bk = bekle(O, A, c.B, sO); if (!(bk >= BEKLE_MIN && bk <= BEKLE_UST * A.T)) { tempo = false; break; } }
        if (tempo) { B = c.B; sonuc = s; } else if (!ilk) ilk = { B: c.B, T: c.T, s };
      }
      if (!B && ilk) { B = ilk.B; A.T = ilk.T; sonuc = ilk.s; Z.gevsek++; }
      if (!B) { const y = yedekUret(A, p); B = y.B; A.T = y.T; sonuc = y.s; Z.yedek++; }
      A.pen = sonuc.pen; A.yakit = sonuc.yakit; B.q = sonuc.q; B.i = k; B.tip = tipSec(Z, k);
      l.push(B);
    }
    Z.gizli = l.pop();
    return Z;
  }
  function zincirUret(o) {
    o = o || {};
    const mod = o.mod === "gunluk" || o.mod === "sonsuz" ? o.mod : "bolum";
    const no = sinir(Math.floor(Number(o.no) || 1), 1, 100000);
    const th = o.tohum != null ? (Number(o.tohum) >>> 0) : tohum("yorunge-sekmesi|" + mod + "|" + no);
    const n = Math.max(1, Math.floor(Number(o.n) || (mod === "gunluk" ? GUNLUK_ROTA : mod === "sonsuz" ? 12 : ROTA)));
    const motif = typeof o.motif === "string" && /^[KUS]+$/.test(o.motif) ? o.motif : (mod === "bolum" ? MOTIF[Math.floor((sinir(no, 1, TOPLAM_BOLUM) - 1) / 20) % 6] : "S");
    const Z = { v: 1, mod, no, tohum: th, z0: mod === "sonsuz" ? .12 : zBolum(no), ek: mod === "bolum" ? ekPen(no) : 0, motif, n, l: [], gizli: null, yedek: 0, gevsek: 0, deneme: 0, cagri: 0,
      denemeSiniri: o.denemeSiniri != null ? Math.max(0, Math.floor(o.denemeSiniri)) : DENEME };
    Object.defineProperty(Z, "_r", { value: rastgele(th), enumerable: false });
    if (mod === "bolum" && no === 1) Z.l = ONEK1.map(kopya); else Z.l = [{ x: 50, y: 0, rg: 6, ro: 10, Rh: 20, q: 0 }];
    Z.l.forEach((g, i) => { g.i = i; g.tip = tipSec(Z, i); });
    return uret(Z, n);
  }
  function zincirUzat(Z, adet) { Z.n += Math.max(0, Math.floor(adet) || 0); return uret(Z, Z.n); }
  function ozetle(Z) {
    return tohum(Z.l.map(g => [g.x, g.y, g.rg, g.Rh, g.T, g.pen, g.q, g.hiz, g.yakit].join("|")).join(";"));
  }

  // ---------- bağımsız doğrulama (üreticinin ara değerlerini kullanmaz) ----------
  function isinDaire(px, py, vx, vy, cx, cy, R) {   // ışının daireye ilk giriş uzaklığı; yoksa −1
    const ex = cx - px, ey = cy - py, a = ex * vx + ey * vy; if (a <= 0) return -1;
    const pe2 = ex * ex + ey * ey - a * a; if (pe2 > R * R) return -1;
    return a - Math.sqrt(R * R - pe2);
  }
  function dogrula(Z) {
    const hatalar = [], tum = Z.gizli ? Z.l.concat([Z.gizli]) : Z.l, serbest = Z.mod === "demo" || Z.serbest;
    const h = (k, m) => { if (hatalar.length < 40) hatalar.push("k" + k + ": " + m); };
    for (let k = 0; k + 1 < tum.length; k++) {
      const A = tum[k], B = tum[k + 1], muaf = !!B.sabit || serbest;
      const L = Math.hypot(B.x - A.x, B.y - A.y);
      if (A.ro !== A.rg + RO_EK) h(k, "ro");
      if (B.x - B.Rh < KENAR - 1e-9 || B.x + B.Rh > W - KENAR + 1e-9) h(k, "kenar");
      if (B.y - A.y < DY_MIN && !serbest) h(k, "dy");
      if (L < A.ro + B.Rh + BOSLUK - 1e-9) h(k, "yakın");
      if (!(B.Rh > 11)) h(k, "Rh küçük");
      const da = Math.acos((A.ro - B.Rh) / L) - Math.acos((A.ro + B.Rh) / L), pen = Math.round(da * A.T / TAU);
      if (pen !== A.pen) h(k, "pen " + pen + "≠" + A.pen);
      if (!(A.esik > 0) || pen < A.esik) h(k, "dar");
      if (!(A.yakit >= A.T + Math.ceil(pen / AGIR_ORAN) + 300) || A.yakit % ADIM !== 0) h(k, "yakıt");
      if (!(A.hiz > 0)) h(k, "hız");
      if (!serbest) {
        const p = prm(zAdim(Z.z0, k, Z.mod), Z.ek);
        if (A.hiz !== p.hiz) h(k, "hiz tablo"); if (A.esik !== p.esik) h(k, "esik tablo");
        if (A.yakit !== asagiAdim(p.yakitTur * A.T)) h(k, "yakit tablo");
        if (!muaf && (A.T < p.Tmin || A.T > p.Tmax || A.T % 10 !== 0)) h(k, "T aralık");
        if (!muaf && pen > p.ust) h(k, "geniş");
      }
      const q = B.q, om = TAU / A.T;
      if (!(q >= .3 && q <= .5)) h(k, "q");
      else {
        const te = (Math.acos((A.ro - B.Rh) / L) - Math.acos((A.ro - B.Rh * (1 - q)) / L)) / om, tg = (Math.acos((A.ro + B.Rh * (1 - q)) / L) - Math.acos((A.ro + B.Rh) / L)) / om;
        if (Math.min(te, tg) < IPEK_MIN - 1e-6) h(k, "ipek kuşağı");
        if (B.Rh * (1 - q) <= B.rg) h(k, "ipek-gövde");
      }
      // pencere içi ışınlar hedef halkaya girer ve başka gövdeye çarpmaz
      const fi = Math.atan2(B.y - A.y, B.x - A.x), a0 = Math.acos((A.ro - B.Rh) / L), a1 = Math.acos((A.ro + B.Rh) / L);
      for (const s of [1, -1]) for (let n = 0; n <= 16; n++) {
        const al = -s * (a0 + (a1 - a0) * (n + (n === 0 ? .01 : n === 16 ? -.01 : 0)) / 16), th = fi + al;
        const px = A.x + A.ro * Math.cos(th), py = A.y + A.ro * Math.sin(th), vx = -s * Math.sin(th), vy = s * Math.cos(th);
        const tg = isinDaire(px, py, vx, vy, B.x, B.y, B.Rh);
        if (tg < 0) { h(k, "pencere içi ıska s" + s + " n" + n); break; }
        for (let j = Math.max(0, k - 5); j < Math.min(tum.length, k + 6); j++) {
          if (j === k || j === k + 1) continue;
          const tc = isinDaire(px, py, vx, vy, tum[j].x, tum[j].y, tum[j].rg + RK);
          if (tc >= 0 && tc < tg) { h(k, "engel " + j); break; }
        }
      }
    }
    return { tamam: hatalar.length === 0, hatalar };
  }

  // ---------- motor ----------
  const BOS = Object.freeze([]);
  let TOP = null;
  const olay = e => { (TOP || (TOP = [])).push(e); };
  function yerlestir(S, ms, koru) {   // yıldızı pencerenin açılmasından tam ms önceki açıya koyar; koru=true: süpürme sayacı (akıcı şartı) sıfırlanmaz
    const l = S.Z.l, A = l[S.i], B = l[S.i + 1], om = TAU / A.T;
    let th = Math.PI / 2;
    if (B) { const w = pencere(A, B); th = w.fi - S.yon * w.a0 - S.yon * om * ms; }
    const sp = koru ? (S.supur || 0) : 0;
    S.th0 = th; S.t0 = S.t; S.om = om; S.supur0 = sp; S.supur = sp; S.agirIc = false;
    return S;
  }
  function yeni(Z, o) {
    o = o || {};
    const bas = Math.max(0, Math.floor(Number(o.bas) || 0));
    if (Z.mod === "sonsuz" && Z.l.length < bas + 6) zincirUzat(Z, bas + 6 - Z.l.length + 6);
    const i = Math.min(bas, Z.l.length - 2);
    const hedef = o.hedef != null ? Math.max(0, Math.floor(o.hedef)) : (Z.mod === "sonsuz" ? 0 : Z.l.length - 1);
    const S = { Z, hedef, rekor: Math.max(0, Math.floor(Number(o.rekor) || 0)), rekorVerildi: false, bas: i, alistirma: !!o.alistirma,
      i, yon: 1, faz: "yorunge", t: 0, sure: 0, sayi: i, puan: 0, ipekSeri: 0, akis: 0, carpan: 1, kalkan: 0, kusursuz: true, kalkansizSayi: -1,
      agirHak: false, agirBekle: false, agirIc: false, yakit: Z.l[i].yakit, yakitDur: true, th0: 0, t0: 0, om: 0, supur0: 0, supur: 0,
      ipek: 0, enIpekSeri: 0, enAkis: 0, akici: 0, kalkanHarcanan: 0, kilPayi: 0, iz: "", korurVar: false, tersVar: false, yakitAz: false, firlatma: 0,
      ucus: null, otur: null, donus: null, son: null, tampon: false, neden: "", yakitBitti: false, bekleyen: null };
    yerlestir(S, o.ilkBekle != null ? Math.max(0, Number(o.ilkBekle)) : 500);
    return S;
  }
  function klon(S) {
    const k = Object.assign({}, S);
    if (S.ucus) k.ucus = Object.assign({}, S.ucus);
    if (S.otur) k.otur = Object.assign({}, S.otur);
    if (S.donus) k.donus = Object.assign({}, S.donus);
    if (S.son) k.son = Object.assign({}, S.son);
    return k;
  }
  const acisal = S => S.th0 + S.yon * S.om * (S.t - S.t0);
  function pencerede(S) { return S.faz === "yorunge" && pencereIc(S.Z.l, S.i, acisal(S), S.yon); }
  function konum(S, ek) {
    ek = ek || 0;
    const l = S.Z.l, A = l[S.i];
    if (S.faz === "yorunge") { const th = S.th0 + S.yon * S.om * (S.t + ek - S.t0); return { x: A.x + A.ro * Math.cos(th), y: A.y + A.ro * Math.sin(th), aci: th + S.yon * Math.PI / 2, th, faz: S.faz }; }
    if (S.faz === "ucus") { const u = S.ucus, d = u.hiz * (S.t + ek - u.t0) / 1000; return { x: u.px + u.vx * d, y: u.py + u.vy * d, aci: Math.atan2(u.vy, u.vx), faz: S.faz }; }
    if (S.faz === "otur") {
      const o = S.otur, tau = sinir(S.t + ek - o.t0, 0, T_OTUR), r = A.ro + (o.Rh - A.ro) * (1 - yumusak(tau / T_OTUR)), th = o.thG + S.yon * (TAU / A.T) * tau;
      return { x: A.x + r * Math.cos(th), y: A.y + r * Math.sin(th), aci: th + S.yon * Math.PI / 2, th, faz: S.faz };
    }
    if (S.faz === "donus") { const d = S.donus, k = yumusak((S.t + ek - d.t0) / T_DONUS); return { x: d.x + (d.hx - d.x) * k, y: d.y + (d.hy - d.y) * k, aci: Math.atan2(d.hy - d.y, d.hx - d.x), faz: S.faz }; }
    const s = S.son || { x: A.x, y: A.y + A.ro, aci: 0 };
    return { x: s.x, y: s.y, aci: s.aci, faz: S.faz };
  }
  function firlat(S, oto, tampon) {
    const l = S.Z.l, A = l[S.i], th = acisal(S), r = firlatSonucu(l, S.i, th, S.yon);
    S.supur = S.supur0 + S.om * (S.t - S.t0);
    const akici = !oto && S.supur < TAU;
    const bit = r.tur === "kacti" ? r.olumT : Math.max(ADIM, yukariAdim(r.t));
    S.ucus = { t0: S.t, th, px: r.px, py: r.py, vx: r.vx, vy: r.vy, hiz: A.hiz, r, bit, oto: !!oto, akici, yon: S.yon };
    S.agirHak = false; S.agirIc = false; S.yakitDur = false; S.faz = "ucus"; S.firlatma++;
    olay({ t: "firlat", oto: !!oto, tampon: !!tampon, tur: r.tur, sure: bit, i: S.i, th });
  }
  function yakalaIsle(S) {
    const u = S.ucus, r = u.r, l = S.Z.l, B = l[S.i + 1], onceYon = u.yon;
    S.i++; S.sayi++;
    const ipek = r.ipek && !u.oto, akici = u.akici;
    if (ipek) { S.ipekSeri++; S.ipek++; if (S.ipekSeri > S.enIpekSeri) S.enIpekSeri = S.ipekSeri; } else S.ipekSeri = 0;
    if (akici) { S.akis++; S.akici++; if (S.akis > S.enAkis) S.enAkis = S.akis; } else S.akis = 0;
    S.carpan = carpan(S.ipekSeri, S.akis);
    const ek = ipek && S.ipekSeri >= 5 ? Math.min(50, 5 * (S.ipekSeri - 4)) : 0, kazanc = 10 * S.carpan + (akici ? 5 : 0) + ek;
    S.puan += kazanc; if (S.iz.length < 200) S.iz += ipek ? "i" : "n";
    if (r.korur) S.korurVar = true; else S.tersVar = true;
    S.yon = r.yon2; S.otur = { t0: S.t, thG: r.thG, Rh: B.Rh }; S.faz = "otur"; S.tampon = false; S.agirBekle = ipek;
    olay({ t: "yakala", i: S.i, ipek, d: r.d, yon: r.yon2, korur: r.yon2 === onceYon, carpan: S.carpan, puan: kazanc, ek, akici, akis: S.akis, ipekSeri: S.ipekSeri, alev: S.ipekSeri >= 5 });
    if (ipek && S.ipekSeri % 3 === 0 && S.kalkan === 0) { S.kalkan = 1; olay({ t: "kalkanKazan" }); }
    else if (akici && S.akis % 12 === 0 && S.kalkan === 0) { S.kalkan = 1; olay({ t: "kalkanKazan" }); }   // ortaya nişan alan güvenli oyuncu da kalkan kazanır: 12 akıcı sıçrama
    if (ESIKLER.indexOf(S.sayi) >= 0) olay({ t: "esik", yildiz: yildiz(S.sayi) });
    if (!S.rekorVerildi && S.rekor > 0 && S.sayi > S.rekor) { S.rekorVerildi = true; olay({ t: "rekor" }); }
    if (S.Z.mod === "sonsuz" && S.Z.l.length - S.i < 6) zincirUzat(S.Z, 10);
    if (S.hedef && S.sayi >= S.hedef) {
      S.son = { x: B.x + B.Rh * Math.cos(r.thG), y: B.y + B.Rh * Math.sin(r.thG), aci: Math.atan2(u.vy, u.vx) };
      S.faz = "bitti"; S.neden = "tamam"; olay({ t: "bitti", neden: "tamam" });
    }
  }
  function iskaIsle(S) {
    const u = S.ucus, r = u.r, d = u.hiz * (S.t - u.t0) / 1000, x = u.px + u.vx * d, y = u.py + u.vy * d;
    const veri = { neden: r.tur === "carp" ? "carpti" : "iska", j: r.j, i: S.i, bosluk: r.bosluk, zamanHata: r.zamanHata, kademe: r.kademe, thBirak: u.th, thKenar: r.thKenar, oto: u.oto,
      px: u.px, py: u.py, vx: u.vx, vy: u.vy, x, y, enYakin: Math.max(0, r.a) };
    if (r.kademe === "kil") S.kilPayi++;
    if (S.kalkan > 0) {
      S.kalkan = 0; S.kalkanHarcanan++; if (S.kusursuz) { S.kusursuz = false; S.kalkansizSayi = S.sayi; }
      S.ipekSeri = 0; S.akis = 0; S.carpan = 1; S.agirHak = false; S.agirBekle = false; if (S.iz.length < 200) S.iz += "k";
      const l = S.Z.l, A = l[S.i], w = pencere(A, l[S.i + 1]), th = w.fi - S.yon * w.a0 - S.yon * (TAU / A.T) * 600;
      S.donus = { t0: S.t, x, y, hx: A.x + A.ro * Math.cos(th), hy: A.y + A.ro * Math.sin(th) }; S.faz = "donus";
      veri.t = "kalkan"; olay(veri);
    } else {
      S.son = { x, y, aci: Math.atan2(u.vy, u.vx) }; S.faz = "bitti"; S.neden = veri.neden; S.yakitBitti = !!u.oto;
      veri.t = r.tur === "carp" ? "carp" : "kacti"; olay(veri); olay({ t: "bitti", neden: veri.neden, yakitBitti: !!u.oto });
    }
  }
  function adimBir(S) {
    if (S.faz === "bitti") return;
    S.t += ADIM;
    const l = S.Z.l, A = l[S.i];
    if (S.faz === "yorunge") {
      const om = TAU / A.T, th = acisal(S);
      S.supur = S.supur0 + S.om * (S.t - S.t0);
      const ic = S.agirHak ? pencereIc(l, S.i, th, S.yon) : false;
      if (S.agirHak && S.agirIc && !ic) { S.agirHak = false; S.agirIc = false; } else if (ic) S.agirIc = true;
      const yeniOm = S.agirHak && ic ? om * AGIR_ORAN : om;
      if (yeniOm !== S.om) { S.th0 = th; S.t0 = S.t; S.supur0 = S.supur; S.om = yeniOm; }
      if (!S.yakitDur) {
        S.sure += ADIM;
        const once = S.yakit, dolu = A.yakit; S.yakit -= ADIM;
        if (once > dolu * .5 && S.yakit <= dolu * .5) olay({ t: "yakit", oran: .5 });
        if (once > dolu * .25 && S.yakit <= dolu * .25) { S.yakitAz = true; olay({ t: "yakit", oran: .25 }); }
        if (S.yakit <= 0) { S.yakit = 0; olay({ t: "yakitBitti" }); firlat(S, true, false); }
      }
    } else if (S.faz === "ucus") {
      S.sure += ADIM;
      if (S.t - S.ucus.t0 >= S.ucus.bit) { if (S.ucus.r.tur === "yakala") yakalaIsle(S); else iskaIsle(S); }
    } else if (S.faz === "otur") {
      S.sure += ADIM;
      if (S.t - S.otur.t0 >= T_OTUR) {
        const om = TAU / A.T;
        S.th0 = S.otur.thG + S.yon * om * T_OTUR; S.t0 = S.t; S.om = om; S.supur0 = 0; S.supur = 0;
        S.yakit = A.yakit; S.yakitDur = false; S.agirHak = S.agirBekle; S.agirBekle = false; S.agirIc = false; S.faz = "yorunge";
        olay({ t: "otur", i: S.i });
        if (S.tampon) { S.tampon = false; if (pencereIc(l, S.i, S.th0, S.yon)) firlat(S, false, true); }
      }
    } else if (S.faz === "donus") {
      S.sure += ADIM;
      if (S.t - S.donus.t0 >= T_DONUS) { S.faz = "yorunge"; yerlestir(S, 600); S.yakit = A.yakit; S.yakitDur = false; S.donus = null; olay({ t: "dondu", i: S.i }); }
    }
  }
  function adim(S, dtMs) {
    const n = Math.round(dtMs / ADIM);
    TOP = S.bekleyen || null; S.bekleyen = null;
    for (let k = 0; k < n && S.faz !== "bitti"; k++) adimBir(S);
    const o = TOP; TOP = null;
    return o || BOS;
  }
  // komut: { t: "firlat" } → kabul edildiyse true. Ürettiği olay (firlat) bir sonraki adim() çağrısının başında döner.
  function komut(S, k) {
    if (!k || k.t !== "firlat" || !S.Z.l[S.i + 1]) return false;
    if (S.faz === "yorunge") { const eski = TOP; TOP = null; firlat(S, false, false); S.bekleyen = TOP; TOP = eski; return true; }
    if (S.faz === "otur") { if (T_OTUR - (S.t - S.otur.t0) <= TAMPON) { S.tampon = true; return true; } return false; }
    return false;
  }
  function ozet(S) {
    return { sayi: S.sayi, puan: S.puan, ipek: S.ipek, enIpekSeri: S.enIpekSeri, enAkis: S.enAkis, akici: S.akici, kalkan: S.kalkanHarcanan,
      kalkansizSayi: S.kusursuz ? S.sayi : S.kalkansizSayi, kusursuz: S.kusursuz, neden: S.neden, yakitBitti: S.yakitBitti, sure: Math.round(S.sure / 1000), iz: S.iz,
      alistirma: S.alistirma, bas: S.bas, kilPayi: S.kilPayi, korurVar: S.korurVar, tersVar: S.tersVar, yakitAz: S.yakitAz, yildiz: yildiz(S.sayi) };
  }
  function gorevTamam(g, o) {   // bölüm görevi koşu özetiyle tamamlandı mı
    if (!g || !o) return false;
    return g.tur === "ipek" ? o.ipek >= g.hedef : g.tur === "akis" ? o.enAkis >= g.hedef : o.kalkansizSayi >= g.hedef;
  }

  // ---------- kayıt (yüklerken YAZILMAZ; hiçbir alan "eski" diye silinmez; bilinmeyen alanlar üst düzeyde ve ay/ist/gun/gorulen içinde korunur; sınır: y/enIyi/puan/gorev haritalarında 1-120 dışı anahtarlar ve gorulen.balon'da desen dışı anahtarlar atılır, çünkü ilerleme sayımı anahtar sayısına dayanır) ----------
  const nesneMi = o => !!o && typeof o === "object" && !Array.isArray(o);
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const sayi = (v, a, b, y) => { const n = Math.floor(Number(v)); return typeof v !== "boolean" && v !== null && v !== "" && Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : y; };
  const ikili = (v, y) => (v === 1 || v === true ? 1 : v === 0 || v === false ? 0 : y);
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, enIyi: {}, puan: {}, gorev: {}, rekorSonsuz: 0, rekorPuan: 0, enIpekSeri: 0, enAkis: 0, tozu: 0,
      gun: { anahtar: "", enIyi: 0, puan: 0, ipek: 0, deneme: 0, iz: "", yavas: 0, seri: 0 },
      ist: { kosu: 0, gezegen: 0, ipek: 0, iska: 0, carpma: 0, yakit: 0, kilPayi: 0, tamRota: 0, kalkan: 0, kusursuz: 0, gorev: 0 },
      ay: { ses: 1, tit: 1, hiz: 100, ok: 0 }, gorulen: { ilk: 0, ogr: 0, balon: {} } };
  }
  function takvimGecerli(a) {   // "YYYY-AA-GG" gerçek bir takvim günü mü
    if (typeof a !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(a)) return false;
    const y = +a.slice(0, 4), ay = +a.slice(5, 7), g = +a.slice(8, 10), d = new Date(Date.UTC(2000, ay - 1, g)); d.setUTCFullYear(y);
    return y >= 2000 && d.getUTCFullYear() === y && d.getUTCMonth() === ay - 1 && d.getUTCDate() === g;
  }
  function gelecekMi(a, simdi) {   // anahtar bugünden (saat dilimi payıyla +1 gün) ileri mi
    const n = simdi instanceof Date ? simdi : new Date(), y = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), p = x => String(x).padStart(2, "0");
    return a > y.getFullYear() + "-" + p(y.getMonth() + 1) + "-" + p(y.getDate());
  }
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      Object.keys(ham).forEach(k => { if (guvenli(k) && !(k in d)) d[k] = ham[k]; });
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      const harita = (kaynak, hedef, ust) => {
        if (!nesneMi(kaynak)) return; let n = 0;
        Object.keys(kaynak).forEach(k => {
          if (n >= TOPLAM_BOLUM || !guvenli(k) || !/^\d{1,3}$/.test(k)) return;
          const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return;
          const v = sayi(kaynak[k], 0, ust, 0); if (v > 0) { hedef[String(no)] = v; n++; }
        });
      };
      harita(ham.y, d.y, 3); harita(ham.enIyi, d.enIyi, ROTA); harita(ham.puan, d.puan, 1e7); harita(ham.gorev, d.gorev, 1);
      d.rekorSonsuz = sayi(ham.rekorSonsuz, 0, 1e6, 0); d.rekorPuan = sayi(ham.rekorPuan, 0, 1e9, 0);
      d.enIpekSeri = sayi(ham.enIpekSeri, 0, 1e6, 0); d.enAkis = sayi(ham.enAkis, 0, 1e6, 0); d.tozu = sayi(ham.tozu, 0, 1e7, 0);
      if (nesneMi(ham.gun)) {
        const g = ham.gun;
        Object.keys(g).forEach(k => { if (guvenli(k) && !(k in d.gun)) d.gun[k] = g[k]; });
        d.gun.anahtar = takvimGecerli(g.anahtar) ? g.anahtar : ""; d.gun.seri = sayi(g.seri, 0, 1e6, 0);
        d.gun.enIyi = sayi(g.enIyi, 0, GUNLUK_ROTA, 0); d.gun.puan = sayi(g.puan, 0, 1e7, 0); d.gun.ipek = sayi(g.ipek, 0, GUNLUK_ROTA, 0); d.gun.deneme = sayi(g.deneme, 0, 1e6, 0);
        d.gun.iz = typeof g.iz === "string" && /^[ink]{0,30}$/.test(g.iz) ? g.iz : ""; d.gun.yavas = ikili(g.yavas, 0);
      }
      if (nesneMi(ham.ist)) Object.keys(ham.ist).forEach(k => { if (guvenli(k) && !(k in d.ist)) d.ist[k] = ham.ist[k]; });
      if (nesneMi(ham.ist)) Object.keys(varsayilanKayit().ist).forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e9, 0); });
      if (nesneMi(ham.ay)) {
        Object.keys(ham.ay).forEach(k => { if (guvenli(k) && !(k in d.ay)) d.ay[k] = ham.ay[k]; });
        d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.ok = ikili(ham.ay.ok, 0);
        d.ay.hiz = ham.ay.hiz === 70 || ham.ay.hiz === 85 ? ham.ay.hiz : 100;
      }
      if (nesneMi(ham.gorulen)) {
        Object.keys(ham.gorulen).forEach(k => { if (guvenli(k) && !(k in d.gorulen)) d.gorulen[k] = ham.gorulen[k]; });
        d.gorulen.ilk = ikili(ham.gorulen.ilk, 0); d.gorulen.ogr = ikili(ham.gorulen.ogr, 0);
        if (nesneMi(ham.gorulen.balon)) { let n = 0; Object.keys(ham.gorulen.balon).forEach(k => { if (n < 40 && guvenli(k) && /^[a-z0-9_]{1,16}$/i.test(k) && ham.gorulen.balon[k]) { d.gorulen.balon[k] = 1; n++; } }); }
      }
    } catch (e) { return varsayilanKayit(); }
    return d;
  }
  function kayitOku(depo, anahtar) {
    let ham = null, bozuk = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try {
      const j = JSON.parse(ham);
      if (!nesneMi(j)) bozuk = String(ham).slice(0, 20000);   // null / dizi / sayı / dize: geçerli JSON ama kayıt değil; ham metin yedeklenir
      else return { kayit: kayitTemizle(j), bozuk: null };
    } catch (e) { bozuk = String(ham).slice(0, 20000); }
    return { kayit: varsayilanKayit(), bozuk };
  }

  const YS = { SURUM, ADIM, W, KENAR, DY_MIN, BOSLUK, RO_EK, RK, DENEME, T_OTUR, TAMPON, T_DONUS, AGIR_ORAN, BEKLE_MIN, BEKLE_UST, IPEK_MIN, YAKIN_B, OLUM_EK, OLUM_UST,
    KAYIT_ANAHTAR, TOPLAM_BOLUM, ROTA, GUNLUK_ROTA, ESIKLER, MOTIF, ONEK1, TAU,
    tohum, rastgele, zBolum, zAdim, prm, ekPen, motifL, gorev, gorevTamam, yardim, zincirUret, zincirUzat, ozetle, pencere, ipekSure, qSec, bekle, firlatSonucu, pencereIc, dogrula,
    yeni, klon, komut, adim, yerlestir, konum, pencerede, yildiz, carpan, ozet, takvimGecerli, gelecekMi, kayitOku, kayitTemizle, varsayilanKayit, yumusak };
  if (typeof module !== "undefined" && module.exports) module.exports = YS;
  kok.YS = YS;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
