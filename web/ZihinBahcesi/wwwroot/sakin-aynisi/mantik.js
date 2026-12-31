"use strict";
// Sakın Aynısı · SAF oyun mantığı (arayüz, saat, rastgelelik kaynağı ve depo YOK; hepsi tohumdan türer).
// Kural: bütün taşları topla; sıradaki taş son toplananla ne aynı renk ne aynı şekil (üç özellikte: ne aynı dolgu) olabilir.
// Üretici çözümü önce yazar (K1), doğrulayıcı bağımsız yeniden hesaplar (K2). Zorluk ölçüsü: düzgün rastgele oyuncunun
// kazanma olasılığı (bit maskeli tam DP). Aşkın işlevler bilerek kullanılmaz: aynı bölüm no her motorda aynı tahtayı verir.
(function (kok) {
  const SURUM = 2, ALAN = { r: 4, s: 4, d: 2 }, TOPLAM_BOLUM = 120, BOLGE_BOY = 20, N_UST = 14, KAYIT_ANAHTAR = "sakin-aynisi-v1";
  const N_TABLO = [
    [6, 6, 6, 7, 7, 8, 8, 8, 9, 9, 8, 9, 9, 9, 10, 10, 10, 10, 12, 12],
    [9, 9, 10, 10, 10, 11, 11, 12, 12, 12, 10, 10, 11, 11, 12, 12, 12, 12, 12, 12],
    [10, 10, 10, 11, 11, 12, 12, 12, 12, 12, 10, 11, 12, 12, 12, 12, 12, 12, 12, 12],
    [8, 8, 9, 9, 10, 10, 10, 11, 12, 12, 10, 10, 11, 11, 12, 12, 12, 12, 12, 12],
    [8, 8, 9, 9, 9, 10, 10, 10, 11, 12, 9, 10, 10, 10, 11, 11, 12, 12, 12, 12],
    [12, 12, 12, 12, 13, 13, 14, 14, 14, 14, 12, 12, 13, 13, 14, 14, 14, 14, 14, 14]];
  const MINI = [10, 15, 25, 30, 35, 45, 50, 55, 65, 70, 75];
  // bant dışı kalan bölümler için sabit tuz (gerçek tohumlarla ölçülüp sabitlendi; değişirse tahtalar değişir)
  const TUZ = { 25: 7, 30: 2, 35: 1, 104: 1, 105: 1, 106: 9, 107: 2, 108: 24, 109: 3, 110: 1, 113: 1, 114: 4, 115: 8, 116: 3, 118: 3, 119: 5, 120: 1 };
  const GUN_N = [10, 8, 9, 10, 11, 11, 12], GUN_YOL = [3, 3, 3, 3, 3, 3, 2], GUN_MINTUR = [7, 6, 7, 7, 8, 8, 8];
  const SERBEST_HI = [.70, .62, .55, .48, .42, .37, .32, .28, .24, .21, .18, .16, .14, .12, .11, .10, .09];
  const YENI = { 4: "plan", 10: "isaretsiz", 21: "cogunluk", 41: "daryol", 61: "uclu", 81: "sis" };
  const istatistik = { geriDonus: 0, bellekDusme: 0 };
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const ara = (a, b, t) => a + (b - a) * t;
  const yuvarla3 = x => Math.round(x * 1000) / 1000;

  // ---------- tohumlu rastgelelik ----------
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
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function karistir(dizi, r) {
    for (let i = dizi.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const g = dizi[i]; dizi[i] = dizi[j]; dizi[j] = g; }
    return dizi;
  }
  const sirali = n => { const l = []; for (let i = 0; i < n; i++) l.push(i); return l; };

  // ---------- kural ----------
  const uyum = (a, b, D) => a.r !== b.r && a.s !== b.s && (!D || a.d !== b.d);
  function izgara(n) { return n <= 6 ? { K: 3, R: 2 } : n <= 9 ? { K: 3, R: 3 } : n <= 12 ? { K: 4, R: 3 } : { K: 4, R: 4 }; }
  const turSinir = p => p.C * p.S * (p.D ? 2 : 1);
  function turSayHam(tas) { let m = 0, s = 0; for (let i = 0; i < tas.length; i++) { const b = tas[i].r * 8 + tas[i].s * 2 + tas[i].d; if (!(m >>> b & 1)) { m |= 1 << b; s++; } } return s; }
  function ozet(t) {
    let s = t.n + "|" + t.K + "|" + t.R + "|" + (t.D ? 1 : 0) + "|" + (t.kor ? 1 : 0) + "|";
    for (let i = 0; i < t.tas.length; i++) s += t.tas[i].r + "," + t.tas[i].s + "," + t.tas[i].d + ";";
    return tohumla(s + "|" + t.hucre.join(",") + "|" + t.cozum.join(",") + "|" + t.altin);
  }

  // ---------- profil ----------
  // n belli olduktan sonra türetilen her şey TEK yerde hesaplanır (profil / serbest / günlük / bellek düşmesi hepsi burayı çağırır)
  function tamamla(p) {
    p.D = p.D ? 1 : 0;
    p.n = sinir(Math.floor(p.n), 3, Math.min(N_UST, turSinir(p)));
    p.minTur = p.minTurSabit ? Math.min(p.minTurSabit, p.n) : Math.min(Math.ceil(p.n / 2) + 1, turSinir(p) - 1, p.n);
    p.butce = p.n <= 10 ? 160 : p.n <= 12 ? 90 : 24;
    p.sure = p.kip === "serbest" ? sinir(18 + 3 * p.n, 30, 60) : sinir(Math.ceil(12 + 2.4 * p.n), 30, 54);
    p.hizliSn = Math.max(8, Math.ceil(p.n) + 3);
    const g = izgara(p.n); p.K = g.K; p.R = g.R;
    return p;
  }
  function profil(no) {
    const n0 = sinir(Math.floor(Number(no)) || 1, 1, TOPLAM_BOLUM), b = Math.floor((n0 - 1) / BOLGE_BOY), i = (n0 - 1) % BOLGE_BOY, t = i / 19, dis = (n0 - 1) % 10;
    const p = { kip: "bolum", no: n0, bolge: b, n: N_TABLO[b][i], C: 4, S: 4, D: 0, egim: 1, kor: 0, koruma: n0 <= 3 ? 1 : 0, mini: 0, parite: n0 >= 61 && n0 <= 63 ? 1 : 0, yeni: YENI[n0] || null };
    let lo, hi;
    if (b === 0) {
      p.C = i < 10 ? 3 : 4; p.S = 3;
      if (i <= 1) { lo = .6; hi = 1; }
      else if (i <= 7) { const u = (i - 2) / 5; lo = ara(.5, .42, u); hi = ara(.9, .7, u); }
      else { const v = (i - 8) / 11; lo = ara(.38, .28, v); hi = ara(.58, .46, v); }
    } else if (b === 1) { p.S = 3; p.egim = ara(2, 3.5, t); lo = ara(.24, .15, t); hi = ara(.46, .32, t); }
    else if (b === 2) { p.S = 3; p.egim = 2; lo = ara(.12, .06, t); hi = ara(.26, .16, t); }
    else if (b === 3) { p.D = 1; lo = ara(.30, .07, t); hi = ara(.60, .18, t); }
    else if (b === 4) { p.kor = 1; if (i < 10) p.S = 3; else p.D = 1; lo = ara(.22, .10, t); hi = ara(.46, .25, t); }
    else { if (i % 2) p.D = 1; else p.egim = 2.5; p.kor = dis === 9 || i >= 17 ? 1 : 0; lo = ara(.05, .025, t); hi = ara(.14, .09, t); }
    if (dis === 0 && n0 > 1) { lo = Math.min(.9, lo * 1.5); hi = Math.min(1, hi * 1.5); }   // nefes
    if (MINI.indexOf(n0) >= 0) { p.mini = 1; p.kor = 1; p.D = 0; p.C = 4; p.S = 3; p.egim = 1; p.n = 6 + ((n0 / 5) % 3); lo = .45; hi = .8; p.parite = 0; }
    p.lo = yuvarla3(lo); p.hi = yuvarla3(hi);
    p.altinOlur = n0 >= 12 && !p.kor && !p.mini ? 1 : 0;
    return tamamla(p);
  }
  function serbestProfil(s, o) {
    o = o || {};
    s = sinir(Math.floor(Number(s)) || 0, 0, 100000);
    const n = Math.min(N_UST, 8 + Math.floor(s / 3)), hi = SERBEST_HI[Math.min(s, 16)];
    const D = o.uclu && s >= 10 && s % 2 === 0 ? 1 : 0, kor = o.isaretsiz && s >= 14 && s % 3 === 2 ? 1 : 0;
    return tamamla({ kip: "serbest", no: 0, s, n, C: 4, S: D || n > 12 ? 4 : 3, D, egim: D ? 1 : 2, kor, koruma: 0, mini: 0, parite: 0, altinOlur: 0, lo: yuvarla3(hi * .45), hi });
  }

  // ---------- kuruluş: çözüm önce yazılır ----------
  function kur(p, r) {
    const n = p.n, C = p.C, S = p.S, D = p.D ? 1 : 0;
    const dizi = []; let on = null;
    for (let i = 0; i < n; i++) {
      let top = 0; for (let c = 0; c < C; c++) if (!on || c !== on.r) top += c === 0 ? p.egim : 1;
      let x = r() * top, renk = -1;
      for (let c = 0; c < C; c++) { if (on && c === on.r) continue; x -= c === 0 ? p.egim : 1; renk = c; if (x < 0) break; }
      let sekil;
      if (on) { sekil = Math.floor(r() * (S - 1)); if (sekil >= on.s) sekil++; } else sekil = Math.floor(r() * S);
      const dolgu = D ? (on ? 1 - on.d : Math.floor(r() * 2)) : 0;
      on = { r: renk, s: sekil, d: dolgu }; dizi.push(on);
    }
    const rp = karistir([0, 1, 2, 3], r), sp = karistir([0, 1, 2, 3], r);
    for (let i = 0; i < n; i++) { dizi[i].r = rp[dizi[i].r]; dizi[i].s = sp[dizi[i].s]; }
    const cozum = karistir(sirali(n), r), tas = new Array(n);
    for (let k = 0; k < n; k++) tas[cozum[k]] = dizi[k];
    const g = izgara(n), bos = karistir(sirali(g.K * g.R), r).slice(0, g.K * g.R - n), hucre = [];
    for (let h = 0, i = 0; h < g.K * g.R; h++) hucre.push(bos.indexOf(h) >= 0 ? -1 : i++);
    return { tas, cozum, hucre, K: g.K, R: g.R, renkler: rp.slice(0, C), sekiller: sp.slice(0, S) };
  }

  // ---------- ölçüm: bit maskeli DP ----------
  // say[m·n+l] = m toplanmış, son taş l iken tamamlama sayısı (14! < 2^53: tam). P = düzgün rastgele serbest seçimle kazanma olasılığı.
  const HAVUZ = { uretim: { boy: 0, say: null, P: null, damga: -1, n: 0 }, oyun: { boy: 0, say: null, P: null, damga: -1, n: 0 }, denetim: { boy: 0, say: null, P: null, damga: -1, n: 0 } };
  function komsular(tas, D) {
    const n = tas.length, kom = new Int32Array(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && uyum(tas[i], tas[j], D)) kom[i] |= 1 << j;
    return kom;
  }
  function analizHam(tas, D, hv) {
    const n = tas.length, F = 1 << n, tam = F - 1, boy = F * n, kom = komsular(tas, D);
    if (!hv.say || hv.boy < boy) {
      try { hv.say = new Float64Array(boy); hv.P = new Float32Array(boy); hv.boy = boy; }
      catch (e) { hv.say = null; hv.P = null; hv.boy = 0; const h = new Error("bellek"); h.bellek = true; throw h; }
    }
    const say = hv.say, P = hv.P;
    hv.damga = -1; hv.n = n;
    for (let m = tam; m > 0; m--) {
      const taban = m * n; let mm = m;
      while (mm) {
        const b = mm & -mm, l = 31 - Math.clz32(b); mm ^= b;
        if (m === tam) { say[taban + l] = 1; P[taban + l] = 1; continue; }
        let ser = kom[l] & ~m, c = 0, pp = 0, k = 0;
        while (ser) { const b2 = ser & -ser, j = 31 - Math.clz32(b2), x = (m | b2) * n + j; ser ^= b2; k++; c += say[x]; pp = Math.fround(pp + P[x]); }
        say[taban + l] = c; P[taban + l] = k ? pp / k : 0;
      }
    }
    const ilk = []; let toplam = 0, olu = 0, sans = 0, dolu = 0;
    for (let i = 0; i < n; i++) { const x = (1 << i) * n + i; ilk.push(P[x]); toplam += say[x]; if (!say[x]) olu++; sans += P[x]; if (tas[i].d === 0) dolu++; }
    sans = sans / n;
    let sansP = sans;
    if (D && n % 2 === 1) {
      const cok = dolu * 2 > n ? 0 : 1; let t = 0, a = 0;
      for (let i = 0; i < n; i++) if (tas[i].d === cok) { t += ilk[i]; a++; }
      sansP = a ? t / a : 0;
    }
    return { cozulebilir: toplam > 0, toplam, sans, sansP, zor: D ? sansP : sans, oluIlk: olu / n, turSay: turSayHam(tas), ilk };
  }
  function analiz(tahta, havuz) {
    const ad = havuz === "oyun" || havuz === "denetim" ? havuz : "uretim", hv = HAVUZ[ad];
    const o = analizHam(tahta.tas, tahta.D ? 1 : 0, hv);
    o.damga = ozet(tahta); o.havuz = ad; hv.damga = o.damga;
    return o;
  }
  // oynanan tahtanın tablosu: damga uyuşmuyorsa (araya başka analiz girmişse) yeniden koşar
  function tablo(tahta, damga) {
    const hv = HAVUZ.oyun, d = damga == null ? ozet(tahta) : damga;
    if (hv.damga !== d || hv.n !== tahta.n || !hv.say) analiz(tahta, "oyun");
    return hv;
  }

  // yol = yönsüz farklı tür dizisi sayısı (tamsayı; Burnside: (hepsi + palindromlar) / 2)
  function diziSay(uy, cok, bas, uzunluk) {
    const T = cok.length, carp = []; let durum = 1;
    for (let a = 0; a < T; a++) { carp.push(durum); durum *= cok[a] + 1; }
    const bellek = new Float64Array(durum * T).fill(-1), kalan = cok.slice();
    let kod = 0; for (let a = 0; a < T; a++) kod += carp[a] * cok[a];
    function git(kd, son, adet) {
      if (adet === 0) return 1;
      const x = son >= 0 ? kd * T + son : -1;
      if (x >= 0 && bellek[x] >= 0) return bellek[x];
      let top = 0;
      for (let a = 0; a < T; a++) {
        if (!kalan[a] || (son >= 0 && !(uy[son] >>> a & 1))) continue;
        kalan[a]--; top += git(kd - carp[a], a, adet - 1); kalan[a]++;
      }
      if (x >= 0) bellek[x] = top;
      return top;
    }
    return git(kod, bas, uzunluk);
  }
  function turYolHam(tas, D) {
    const tur = [], cok = [], yer = {};
    for (let i = 0; i < tas.length; i++) {
      const k = tas[i].r * 8 + tas[i].s * 2 + tas[i].d;
      if (yer[k] == null) { yer[k] = tur.length; tur.push(tas[i]); cok.push(1); } else cok[yer[k]]++;
    }
    const T = tur.length, uy = new Int32Array(T), n = tas.length;
    for (let a = 0; a < T; a++) for (let b = 0; b < T; b++) if (a !== b && uyum(tur[a], tur[b], D)) uy[a] |= 1 << b;
    const top = diziSay(uy, cok, -1, n);
    let pal = 0;
    if (n % 2 === 1) {
      let tek = -1, adet = 0;
      for (let a = 0; a < T; a++) if (cok[a] % 2) { tek = a; adet++; }
      if (adet === 1) { const yari = cok.map((c, a) => (a === tek ? (c - 1) / 2 : c / 2)); pal = diziSay(uy, yari, tek, (n - 1) / 2); }
    }
    return (top + pal) / 2;
  }
  const turYol = tahta => turYolHam(tahta.tas, tahta.D ? 1 : 0);

  // tohumlu oynatma ölçüleri: sezgi (en az seçenekli taşı önce al), ders (bol rengi erken harca), yakinOran (rastgele oyuncunun çıkmazlarında kalan ≤ 2)
  function oynatmaOlcHam(tas, D, tohum, N) {
    const n = tas.length, tam = (1 << n) - 1, kom = komsular(tas, D), r = rng(tohum >>> 0), ad = [], renkSay = [0, 0, 0, 0];
    N = N > 0 ? Math.floor(N) : 200;
    const bit = x => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
    function oyna(pol) {
      let m = 0, son = -1, kalan = n;
      while (kalan) {
        let ser = son < 0 ? tam & ~m : kom[son] & ~m;
        if (!ser) return kalan;
        ad.length = 0;
        if (pol === 0) { while (ser) { const b = ser & -ser; ser ^= b; ad.push(31 - Math.clz32(b)); } }
        else if (pol === 1) {
          let en = 99;
          while (ser) { const b = ser & -ser, i = 31 - Math.clz32(b); ser ^= b; const c = kalan === 1 ? 0 : bit(kom[i] & ~m & ~b); if (c < en) { en = c; ad.length = 0; ad.push(i); } else if (c === en) ad.push(i); }
        } else {
          renkSay[0] = renkSay[1] = renkSay[2] = renkSay[3] = 0;
          for (let j = 0; j < n; j++) if (!(m >>> j & 1)) renkSay[tas[j].r]++;
          let en = -1;
          while (ser) { const b = ser & -ser, i = 31 - Math.clz32(b); ser ^= b; const c = renkSay[tas[i].r]; if (c > en) { en = c; ad.length = 0; ad.push(i); } else if (c === en) ad.push(i); }
        }
        const sec = ad[Math.floor(r() * ad.length)];
        m |= 1 << sec; son = sec; kalan--;
      }
      return 0;
    }
    let kayip = 0, yakin = 0, sezgi = 0, ders = 0;
    for (let i = 0; i < N; i++) { const k = oyna(0); if (k) { kayip++; if (k <= 2) yakin++; } }
    for (let i = 0; i < N; i++) if (!oyna(1)) sezgi++;
    for (let i = 0; i < N; i++) if (!oyna(2)) ders++;
    return { sezgi: sezgi / N, ders: ders / N, yakinOran: kayip ? yakin / kayip : 1 };
  }
  const oynatmaOlc = (tahta, tohum, N) => oynatmaOlcHam(tahta.tas, tahta.D ? 1 : 0, tohum, N);

  // ---------- parçalı üretici (durum makinesi; sonuç dilimlemeden bağımsız) ----------
  function uretBasla(p, tohum) {
    return { p: Object.assign({}, p), tohum: tohum >>> 0, d: 0, faz: 0, eniyi: null, bitti: false, sonuc: null, olcumTop: 0, b: null, o: null, yer: null, r: null, olcum: 0, don: 0, butce: 0 };
  }
  const gunlukMu = p => p.kip === "gunluk";
  function olc(U) {
    const p = U.p; U.olcumTop++;
    if (gunlukMu(p)) return { yol: turYolHam(U.b.tas, 1), turSay: turSayHam(U.b.tas) };
    return analizHam(U.b.tas, p.D, HAVUZ.uretim);
  }
  function hedefte(U) {
    const p = U.p, o = U.o;
    if (gunlukMu(p)) return o.yol <= p.ust && o.turSay >= p.minTur;
    return o.zor <= p.hi && o.zor >= p.lo;
  }
  function birAdim(U) {
    const p = U.p;
    if (U.faz === 0) {
      U.r = rng(karma(U.tohum, U.d)); U.b = kur(p, U.r);
      U.yer = new Array(p.n); for (let k = 0; k < p.n; k++) U.yer[U.b.cozum[k]] = k;
      U.o = olc(U); U.olcum = 1; U.don = 0;
      U.butce = gunlukMu(p) ? 220 : Math.ceil(p.butce / (U.d < 2 ? 2 : 4));
      U.faz = 1; return 1;
    }
    if (U.faz === 1) {
      if (hedefte(U) || U.olcum >= U.butce || U.don >= 3000) { U.faz = 2; return 0; }
      U.don++;
      const r = U.r, b = U.b, poz = Math.floor(r() * p.n), k = U.yer[poz], es = b.tas[poz], yeni = { r: es.r, s: es.s, d: es.d };
      if (r() < .5) yeni.r = b.renkler[Math.floor(r() * p.C)]; else yeni.s = b.sekiller[Math.floor(r() * p.S)];
      if (yeni.r === es.r && yeni.s === es.s) return 0;
      const on = k > 0 ? b.tas[b.cozum[k - 1]] : null, so = k < p.n - 1 ? b.tas[b.cozum[k + 1]] : null;
      if ((on && !uyum(on, yeni, p.D)) || (so && !uyum(yeni, so, p.D))) return 0;   // gömülü çözüm bozulmaz (K1)
      b.tas[poz] = yeni;
      if (turSayHam(b.tas) < Math.min(p.minTur, U.o.turSay)) { b.tas[poz] = es; return 0; }
      const o2 = olc(U); U.olcum++;
      let kabul;
      if (gunlukMu(p)) kabul = o2.yol <= U.o.yol;
      else if (U.o.zor > p.hi) kabul = o2.zor < U.o.zor && o2.zor >= p.lo;      // zorlaştır
      else kabul = o2.zor > U.o.zor && o2.zor <= p.hi;                          // kolaylaştır (simetrik adım)
      if (kabul) U.o = o2; else b.tas[poz] = es;
      return 1;
    }
    if (U.faz === 2) {
      const o = U.o; let puan, uzaklik = 1;
      if (gunlukMu(p)) { uzaklik = hedefte(U) ? 1 : 2 + o.yol; puan = uzaklik + (o.turSay < p.minTur ? 1e6 : 0); }
      else {
        const m = oynatmaOlcHam(U.b.tas, p.D, karma(U.tohum, 0x51d), 200);
        uzaklik = o.zor > p.hi ? o.zor / p.hi : o.zor < p.lo ? p.lo / Math.max(1e-9, o.zor) : 1;
        const ceza = (o.turSay < p.minTur ? 5 : 0) + (m.yakinOran < .5 ? .5 : 0) + (p.kip === "bolum" && p.no >= 21 && p.no <= 40 && m.ders < 1.5 * o.sans ? .5 : 0) + (p.kip === "bolum" && p.no <= 20 && m.sezgi < .9 ? 1 : 0);
        puan = uzaklik + ceza;
      }
      if (!U.eniyi || puan < U.eniyi.puan) U.eniyi = { b: U.b, puan, uzaklik, d: U.d };
      const enCok = gunlukMu(p) ? 4 : 6;
      if (puan === 1 || U.d + 1 >= enCok) U.faz = 3; else { U.d++; U.faz = 0; }
      return 1;
    }
    // faz 3: en iyi adaydan tahta kurulur, altın taş seçilir, bağımsız doğrulanır
    const e = U.eniyi, b = e.b, D = p.D;
    const o = analizHam(b.tas, D, HAVUZ.uretim), m = oynatmaOlcHam(b.tas, D, karma(U.tohum, 0x51d), 200);
    const t = { v: 2, no: p.no || 0, tohum: U.tohum, n: p.n, K: b.K, R: b.R, C: p.C, S: p.S, D, kor: p.kor ? 1 : 0, koruma: p.koruma ? 1 : 0, mini: p.mini ? 1 : 0, parite: p.parite ? 1 : 0,
      altin: -1, yedek: false, tas: b.tas.map(x => ({ r: x.r, s: x.s, d: x.d })), hucre: b.hucre.slice(), cozum: b.cozum.slice(), sure: p.sure, hizliSn: p.hizliSn,
      olcu: { yol: turYolHam(b.tas, D), sans: o.sans, sansP: o.sansP, zor: o.zor, oluIlk: o.oluIlk, turSay: o.turSay, sezgi: m.sezgi, ders: m.ders, yakinOran: m.yakinOran }, bantDisi: e.uzaklik > 1 };
    if (p.altinOlur && karma(U.tohum, 0xa17) % 100 < 15) {
      const ad = [], say = HAVUZ.uretim.say;
      for (let g = 0; g < p.n; g++) if (say[(1 << g) * p.n + g] > 0) ad.push(g);
      if (ad.length) t.altin = ad[Math.floor(rng(karma(U.tohum, 0xa17))() * ad.length)];
    }
    const dg = dogrula(t);
    if (dg.tamam) U.sonuc = t;
    else { istatistik.geriDonus++; if (typeof console !== "undefined" && console.warn) console.warn("sakin-aynisi: üretim doğrulanamadı, yedek tahta", dg.hatalar); U.sonuc = yedekTahta(); }
    U.bitti = true; U.olcumTop++;
    return 1;
  }
  function uretAdim(U, enCok) {
    let kalan = Math.max(1, Math.floor(enCok) || 1);
    while (!U.bitti && kalan > 0) {
      try { kalan -= birAdim(U); }
      catch (h) {
        if (!h || !h.bellek || U.p.n <= 6) { istatistik.geriDonus++; U.sonuc = yedekTahta(); U.bitti = true; break; }
        istatistik.bellekDusme++; U.p.n = Math.max(6, U.p.n - 2); tamamla(U.p); U.d = 0; U.faz = 0; U.eniyi = null; kalan--;
      }
    }
    return U.bitti;
  }
  const uretSonuc = U => (U.bitti ? U.sonuc : null);
  function uret(p, tohum) { const U = uretBasla(p, tohum); while (!uretAdim(U, 64)) { /* sürer */ } return U.sonuc; }

  function bolumUretici(no) {
    const p = profil(no); let t = tohumla("sakin-aynisi|bolum|" + p.no);
    if (TUZ[p.no]) t = karma(t, 0x7a00 + TUZ[p.no]);
    return uretBasla(p, t);
  }
  const bolumTahta = no => { const U = bolumUretici(no); while (!uretAdim(U, 64)) { /* sürer */ } return U.sonuc; };
  function gunlukUretici(gunTohum, haftaGunu) {
    const hg = sinir(Math.floor(Number(haftaGunu)) || 0, 0, 6);
    const p = tamamla({ kip: "gunluk", no: 0, n: GUN_N[hg], C: 4, S: 4, D: 1, egim: 1, kor: 0, koruma: 0, mini: 0, parite: 0, altinOlur: 0, ust: GUN_YOL[hg], minTurSabit: GUN_MINTUR[hg], lo: 0, hi: 1 });
    return uretBasla(p, karma(gunTohum >>> 0, 0x67756e));
  }
  const gunlukTahta = (gunTohum, hg) => { const U = gunlukUretici(gunTohum, hg); while (!uretAdim(U, 64)) { /* sürer */ } return U.sonuc; };
  function serbestUretici(bas, k, o) {
    o = o || {};
    const kk = Math.max(0, Math.floor(Number(k)) || 0), p = serbestProfil(sinir(Math.floor(Number(o.lv0)) || 0, 0, 12) + kk, o);
    return uretBasla(p, karma(karma(bas >>> 0, kk + 1), Math.max(0, Math.floor(Number(o.kayip)) || 0)));
  }
  const serbestTahta = (bas, k, o) => { const U = serbestUretici(bas, k, o); while (!uretAdim(U, 64)) { /* sürer */ } return U.sonuc; };

  // ---------- sabit tahtalar ----------
  function sabitTahta(tas, hucre, cozum, K, R, D, ek) {
    return Object.assign({ v: 2, no: 0, tohum: 0, n: tas.length, K, R, C: 4, S: 4, D, kor: 0, koruma: 0, mini: 0, parite: 0, altin: -1, yedek: false,
      tas: tas.map(x => ({ r: x[0], s: x[1], d: x[2] })), hucre: hucre.slice(), cozum: cozum.slice(), sure: 30, hizliSn: Math.max(8, tas.length + 3),
      olcu: { yol: 0, sans: 0, sansP: 0, zor: 0, oluIlk: 0, turSay: 0, sezgi: 0, ders: 0, yakinOran: 0 }, bantDisi: false }, ek || {});
  }
  // demo tahtası = yedek tahta: A turuncu daire · B mavi kare · C turuncu kare / D mavi üçgen · E pembe daire · F turuncu üçgen. Çözüm A B F E C D.
  const yedekTahta = () => sabitTahta([[0, 0, 0], [1, 1, 0], [0, 1, 0], [1, 2, 0], [2, 0, 0], [0, 2, 0]], [0, 1, 2, 3, 4, 5], [0, 1, 5, 4, 2, 3], 3, 2, 0, { yedek: true });
  // üç özellik alıştırması (7 taş; dolu 4 / boş 3): turuncu daire dolu → mavi kare boş → pembe üçgen dolu → turuncu kare boş → mavi üçgen dolu → pembe daire boş → yeşil yıldız dolu
  const ALISTIRMA_UCLU = sabitTahta([[0, 1, 1], [1, 2, 0], [3, 3, 0], [0, 0, 0], [2, 0, 1], [1, 1, 1], [2, 2, 0]], [0, 1, -1, 2, 3, 4, -1, 5, 6], [3, 5, 6, 0, 1, 4, 2], 3, 3, 1, { koruma: 1, parite: 1, alistirma: 1 });

  // ---------- doğrulayıcı (K2): bağımsız yeniden hesap; yol'a bakmaz ----------
  function dogrula(t) {
    const h = [], tamMi = x => typeof x === "number" && Math.floor(x) === x;
    try {
      if (!t || typeof t !== "object") return { tamam: false, hatalar: ["tahta yok"] };
      const n = t.n;
      if (!tamMi(n) || n < 2 || n > N_UST) h.push("n");
      if (!Array.isArray(t.tas) || t.tas.length !== n) h.push("tas");
      if (!tamMi(t.K) || !tamMi(t.R) || t.K < 1 || t.R < 1 || t.K * t.R < n || t.K * t.R > 16) h.push("izgara");
      if (h.length) return { tamam: false, hatalar: h };
      const D = t.D ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const s = t.tas[i];
        if (!s || !tamMi(s.r) || !tamMi(s.s) || !tamMi(s.d) || s.r < 0 || s.r >= ALAN.r || s.s < 0 || s.s >= ALAN.s || s.d < 0 || s.d >= ALAN.d) { h.push("tas " + i); continue; }
        if (!D && s.d !== 0) h.push("dolgu " + i);
      }
      if (tamMi(t.C) && tamMi(t.S) && n > t.C * t.S * (D ? 2 : 1)) h.push("tur siniri");
      if (!Array.isArray(t.hucre) || t.hucre.length !== t.K * t.R) h.push("hucre");
      else { const g = new Array(n).fill(0); t.hucre.forEach(x => { if (x === -1) return; if (!tamMi(x) || x < 0 || x >= n) h.push("hucre deger"); else g[x]++; }); if (g.some(x => x !== 1)) h.push("hucre esleme"); }
      if (!Array.isArray(t.cozum) || t.cozum.length !== n) h.push("cozum");
      else {
        const g = new Array(n).fill(0); let gecerli = true;
        t.cozum.forEach(x => { if (!tamMi(x) || x < 0 || x >= n) gecerli = false; else g[x]++; });
        if (!gecerli || g.some(x => x !== 1)) h.push("cozum permutasyon");
        else if (!h.length) for (let k = 1; k < n; k++) if (!uyum(t.tas[t.cozum[k - 1]], t.tas[t.cozum[k]], D)) { h.push("cozum adim " + k); break; }
      }
      if (!tamMi(t.altin) || t.altin < -1 || t.altin >= n) h.push("altin");
      if (h.length) return { tamam: false, hatalar: h };
      const o = analizHam(t.tas, D, HAVUZ.denetim);
      if (!(o.toplam > 0)) h.push("cozulemez");
      if (t.altin >= 0 && !(HAVUZ.denetim.say[(1 << t.altin) * n + t.altin] > 0)) h.push("altin olu");
    } catch (e) { h.push("hata"); }
    return { tamam: h.length === 0, hatalar: h };
  }

  // ---------- tur durumu ----------
  function turYeni(tahta, o) {
    o = o || {};
    const a = analiz(tahta, "oyun");
    return { tahta, damga: a.damga, mask: 0, son: -1, sira: [], durum: "oyun", kalan: tahta.n, yanlis: 0, geri: 0, korumaTetik: false, ipucuHak: o.ipucuHak == null ? 1 : Math.max(0, Math.floor(o.ipucuHak) || 0), ipucu: 0 };
  }
  const toplandiMi = (T, i) => (T.mask >>> i & 1) === 1;
  function yasakMi(T, i) { return T.son >= 0 && !toplandiMi(T, i) && !uyum(T.tahta.tas[T.son], T.tahta.tas[i], T.tahta.D); }
  function serbestler(T) { const l = []; for (let i = 0; i < T.tahta.n; i++) if (!toplandiMi(T, i) && !yasakMi(T, i)) l.push(i); return l; }
  function zorunlu(T) { return T.durum === "oyun" && T.son >= 0 && T.kalan >= 2 && serbestler(T).length === 1; }
  function cakisan(a, b, D) { return a.r === b.r ? "renk" : a.s === b.s ? "sekil" : D && a.d === b.d ? "dolgu" : "renk"; }
  function sayAl(tahta, damga, mask, son) {
    const hv = tablo(tahta, damga), n = tahta.n;
    if (son < 0) { let t = 0; for (let i = 0; i < n; i++) t += hv.say[(1 << i) * n + i]; return t; }
    return hv.say[mask * n + son];
  }
  function geriSarHedef(tahta, sira) {
    const n = tahta.n, hv = tablo(tahta); let m = 0;
    for (let k = 0; k < sira.length; k++) { m |= 1 << sira[k]; if (!(hv.say[m * n + sira[k]] > 0)) return k; }
    return sira.length;
  }
  function hataHamlesi(tahta, sira, yasakTas) {
    const k = geriSarHedef(tahta, sira || []);
    if (k < (sira || []).length) return { k, neden: "olu" };
    if (yasakTas != null && yasakTas >= 0 && sira && sira.length) return { k: sira.length, neden: "yasak", ozellik: cakisan(tahta.tas[sira[sira.length - 1]], tahta.tas[yasakTas], tahta.D) };
    return { k: -1, neden: "yok" };
  }
  function cikmazNeden(tahta, mask, son) {
    if (son < 0) return "karisik";
    let renk = true, sekil = true, dolgu = !!tahta.D, adet = 0; const s = tahta.tas[son];
    for (let i = 0; i < tahta.n; i++) {
      if (mask >>> i & 1) continue;
      adet++; const x = tahta.tas[i];
      if (x.r !== s.r) renk = false; if (x.s !== s.s) sekil = false; if (x.d !== s.d) dolgu = false;
    }
    if (!adet) return "karisik";
    return renk ? "renk" : sekil ? "sekil" : dolgu ? "dolgu" : "karisik";
  }
  function dokun(T, i) {
    const t = T.tahta, n = t.n;
    if (T.durum !== "oyun" || typeof i !== "number" || Math.floor(i) !== i || i < 0 || i >= n || toplandiMi(T, i)) return { tur: "gecersiz", bitti: null, kalan: T.kalan };
    if (T.son < 0 && t.parite && t.D && n % 2 === 1) {   // parite koruması: tek sayıda taşta azınlık dolgusuyla başlanmaz
      let dolu = 0; for (let j = 0; j < n; j++) if (t.tas[j].d === 0) dolu++;
      const cok = dolu * 2 > n ? 0 : 1;
      if (t.tas[i].d !== cok) return { tur: "parite", ozellik: cok === 0 ? "dolu" : "bos", bitti: null, kalan: T.kalan };
    }
    if (yasakMi(T, i)) {
      const oz = cakisan(t.tas[T.son], t.tas[i], t.D);
      if (t.kor) { T.durum = "yasak"; T.yasakTas = i; return { tur: "yasak", ozellik: oz, bitti: "yasak", kalan: T.kalan }; }
      T.yanlis++;
      return { tur: "uyari", ozellik: oz, bitti: null, kalan: T.kalan };
    }
    T.mask |= 1 << i; T.son = i; T.sira.push(i); T.kalan--;
    if (T.kalan === 0) { T.durum = "kazandi"; return { tur: "topla", bitti: "kazandi", kalan: 0 }; }
    if (!serbestler(T).length) {
      if (t.koruma) { T.durum = "bekle"; T.korumaTetik = true; return { tur: "topla", bitti: null, geriSar: geriSarHedef(t, T.sira), kalan: T.kalan }; }
      T.durum = "cikmaz"; return { tur: "topla", bitti: "cikmaz", kalan: T.kalan };
    }
    return { tur: "topla", bitti: null, kalan: T.kalan };
  }
  function geriSar(T, k) {
    k = sinir(Math.floor(Number(k)) || 0, 0, T.sira.length);
    T.sira.length = k; T.mask = 0; for (let j = 0; j < k; j++) T.mask |= 1 << T.sira[j];
    T.son = k ? T.sira[k - 1] : -1; T.kalan = T.tahta.n - k; T.durum = "oyun"; T.yasakTas = undefined;
    return k;
  }
  function geriAl(T) {
    if ((T.durum !== "oyun" && T.durum !== "cikmaz") || !T.sira.length) return false;
    geriSar(T, T.sira.length - 1); T.geri++;
    return true;
  }
  function sureBitti(T) { if (T.durum !== "oyun" && T.durum !== "bekle") return false; T.durum = "sure"; return true; }
  function kazanilabilir(T) { return sayAl(T.tahta, T.damga, T.mask, T.son) > 0; }
  // ipucu: yalnız tamamlanabilir serbest taşlar; rastgele oyuncunun kazanma olasılığı en yüksek olan, eşitlikte küçük dizin
  function ipucuAl(T) {
    if (T.durum !== "oyun") return -1;
    const hv = tablo(T.tahta, T.damga), n = T.tahta.n; let en = -1, enP = -1;
    for (let i = 0; i < n; i++) {
      if (toplandiMi(T, i) || yasakMi(T, i)) continue;
      const x = (T.mask | 1 << i) * n + i;
      if (hv.say[x] > 0 && hv.P[x] > enP) { enP = hv.P[x]; en = i; }
    }
    return en;
  }
  // ilk taş olarak seçilince çıkışı olmayan taşlar (merdiven: "buradan başlanmaz")
  function oluIlkler(tahta) { const hv = tablo(tahta), n = tahta.n, l = []; for (let i = 0; i < n; i++) if (!(hv.say[(1 << i) * n + i] > 0)) l.push(i); return l; }

  // ---------- yıldız / puan ----------
  function yildizHesapla(o) {
    o = o || {};
    const deneme = Math.max(1, Math.floor(o.deneme) || 1), ipucu = Math.floor(o.ipucu) || 0;
    if (o.mod === "gunluk") { const e = 3 + Math.floor((o.n || 0) / 4); return deneme <= e && ipucu === 0 ? 3 : deneme <= 2 * e ? 2 : 1; }
    if (o.gecildi) return 1;
    const y = 1 + (deneme <= 2 ? 1 : 0) + (o.uygSn <= o.hizliSn ? 1 : 0);
    return ipucu > 0 || o.rahat ? Math.min(2, y) : y;
  }
  const carpan = seri => 1 + .25 * Math.min(Math.max(0, Math.floor(seri) || 0), 8);
  function puanHesapla(o) {
    o = o || {};
    const n = Math.max(0, Math.floor(o.n) || 0), p = Math.round((10 * n + 5 * Math.max(0, Math.floor(o.kalanSn) || 0) + (o.temiz ? 5 * n : 0)) * carpan(o.seri));
    return o.ipucu ? Math.round(p / 2) : p;
  }
  function denemeSatirlari(g, n) {
    const b = g && Array.isArray(g.b) ? g.b.slice(-6) : [], l = [];
    n = Math.max(1, Math.floor(n) || 1);
    b.forEach((a, i) => {
      a = sinir(Math.floor(Number(a)) || 0, 0, n);
      l.push("🟪".repeat(a) + "⬛".repeat(n - a) + (i === b.length - 1 && g.bitti && a === n ? " ✅" : ""));
    });
    return l.join("\n");
  }
  // serbest koşu: 3 can; tur = 3 tahta; kayıpta can gider ve aynı düzeyde yeni tohumlu tahta gelir
  function kosuYeni(o) {
    o = o || {};
    return { bas: o.bas >>> 0, lv0: sinir(Math.floor(Number(o.lv0)) || 0, 0, 12), uclu: !!o.uclu, isaretsiz: !!o.isaretsiz, k: 0, kayip: 0, can: 3, tur: 1, turIc: 0, puan: 0, seri: 0, devir: 0, tahta: 0, bitti: false };
  }
  function kosuSonuc(K, o) {
    o = o || {};
    const s = { puan: 0, turTamam: false, bonus: 0, bitti: false };
    if (K.bitti) { s.bitti = true; return s; }
    if (o.kazandi) {
      K.seri++; s.puan = puanHesapla({ n: o.n, kalanSn: o.kalanSn, temiz: o.temiz, seri: K.seri, ipucu: o.ipucu });
      K.puan += s.puan; K.tahta++; K.k++; K.turIc++; K.devir = sinir(Math.floor(Number(o.kalanSn)) || 0, 0, 15);
      if (K.turIc >= 3) { s.turTamam = true; s.bonus = 100 * K.tur; K.puan += s.bonus; K.can = Math.min(3, K.can + 1); K.tur++; K.turIc = 0; }
    } else {
      K.can = Math.max(0, K.can - 1); K.kayip++; K.seri = 0; K.devir = 0;
      if (K.can === 0) { K.bitti = true; s.bitti = true; }
    }
    return s;
  }
  const lv0Hesapla = max => sinir(Math.floor(((Number(max) || 1) - 1) / 8), 0, 12);

  // ---------- kayıt (yüklerken YAZILMAZ; bilinmeyen alanlar korunur; hiçbir yol kullanıcı verisini silmez) ----------
  const nesneMi = x => x != null && typeof x === "object" && !Array.isArray(x);
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const sayi = (x, a, b, v) => { const n = Math.floor(Number(x)); return typeof x !== "boolean" && x !== null && x !== "" && n === n && n !== Infinity && n !== -Infinity ? sinir(n, a, b) : v; };
  const ikili = (x, v) => (x === 1 || x === true ? 1 : x === 0 || x === false ? 0 : v);
  const TARIH = /^\d{4}-\d{2}-\d{2}$/, BOLUM_NO = /^\d{1,3}$/;
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, en: {}, den: {}, gec: {}, altin: {}, seri: 0, enSeri: 0, rekor: 0, enTur: 0, boncuk: 0, bitti120: false,
      ist: { tahta: 0, kazan: 0, yasak: 0, cikmaz: 0, sure: 0, yakin: 0, bolum: 0, serbestKosu: 0, tas: 0 },
      sayac: { temiz: 0, hizli: 0, uclu: 0, isaretsiz: 0, donus: 0, altin: 0 },
      gunluk: {}, ay: { ses: 1, tit: 1, rahat: 0 }, gorulen: { ogr: 0, balon: {} } };
  }
  const ekKoru = (hedef, ham) => { Object.keys(ham).forEach(k => { if (guvenli(k) && !Object.prototype.hasOwnProperty.call(hedef, k)) hedef[k] = ham[k]; }); };
  // Tanınmayan / aralık dışı alt anahtarlar silinmez: __artik.<alan> altına taşınır ve her kaydetmede geri yazılır (veri kaybı yok).
  const artikEkle = (art, alan, k, v) => { if (!guvenli(k)) return; const o = art[alan] || (art[alan] = {}); if (Object.keys(o).length < 200) o[k] = v; };
  function bolumAlani(ham, hedef, f, art, alan) {
    if (!nesneMi(ham)) return;
    Object.keys(ham).forEach(k => {
      if (!guvenli(k)) return;
      if (!BOLUM_NO.test(k) || +k < 1 || +k > TOPLAM_BOLUM) { artikEkle(art, alan, k, ham[k]); return; }
      const no = +k;
      const v = f(ham[k]); if (v != null) hedef[String(no)] = v;
    });
  }
  function kayitTemizle(ham, at) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      ekKoru(d, ham);
      const art = {}; if (nesneMi(ham.__artik)) Object.keys(ham.__artik).forEach(a => { if (guvenli(a) && nesneMi(ham.__artik[a])) Object.keys(ham.__artik[a]).forEach(k => artikEkle(art, a, k, ham.__artik[a][k])); });
      d.v = Math.max(1, sayi(ham.v, 1, 1e6, 1));
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      bolumAlani(ham.y, d.y, x => { const v = sayi(x, 0, 3, 0); return v > 0 ? v : null; }, art, "y");
      bolumAlani(ham.en, d.en, x => {
        if (!nesneMi(x)) return null;
        const o = {}; ekKoru(o, x);
        o.a = sayi(x.a, 0, N_UST, 0); o.sn = sayi(x.sn, 0, 1e6, 0); o.d = sayi(x.d, 0, 1e6, 0);
        return o;
      }, art, "en");
      bolumAlani(ham.den, d.den, x => { const v = sayi(x, 0, 1e6, 0); return v > 0 ? v : null; }, art, "den");
      bolumAlani(ham.gec, d.gec, x => (x ? 1 : null), art, "gec");
      bolumAlani(ham.altin, d.altin, x => (x ? 1 : null), art, "altin");
      d.seri = sayi(ham.seri, 0, 1e6, 0); d.enSeri = sayi(ham.enSeri, 0, 1e6, 0); d.rekor = sayi(ham.rekor, 0, 1e9, 0); d.enTur = sayi(ham.enTur, 0, 1e6, 0); d.boncuk = sayi(ham.boncuk, 0, 1e7, 0);
      d.bitti120 = ham.bitti120 === true;
      if (nesneMi(ham.ist)) { ekKoru(d.ist, ham.ist); ["tahta", "kazan", "yasak", "cikmaz", "sure", "yakin", "bolum", "serbestKosu", "tas"].forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e9, 0); }); }
      if (nesneMi(ham.sayac)) { ekKoru(d.sayac, ham.sayac); ["temiz", "hizli", "uclu", "isaretsiz", "donus", "altin"].forEach(k => { d.sayac[k] = sayi(ham.sayac[k], 0, 1e9, 0); }); }
      if (nesneMi(ham.gunluk)) Object.keys(ham.gunluk).forEach(k => {
        const x = ham.gunluk[k];
        if (!guvenli(k)) return;
        const ay = +k.slice(5, 7), gun = +k.slice(8, 10);
        if (!TARIH.test(k) || !nesneMi(x) || ay < 1 || ay > 12 || gun < 1 || gun > 31) { artikEkle(art, "gunluk", k, x); return; }
        const o = {}; ekKoru(o, x);
        o.d = sayi(x.d, 0, 1e6, 0); o.ip = ikili(x.ip, 0); o.h = ikili(x.h, 0); o.bitti = ikili(x.bitti, 0); o.sn = sayi(x.sn, 0, 1e6, 0);
        o.b = Array.isArray(x.b) ? x.b.map(a => sayi(a, 0, N_UST, 0)).slice(-12) : [];
        o.ol = Array.isArray(x.ol) ? x.ol.map(a => sayi(a, -1, 1e9, -1)).filter((a, i, l) => a >= 0 && a < N_UST && l.indexOf(a) === i).slice(0, 14) : [];
        d.gunluk[k] = o;
      });
      if (nesneMi(ham.ay)) { ekKoru(d.ay, ham.ay); d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.rahat = ikili(ham.ay.rahat, 0); }
      if (nesneMi(ham.gorulen)) {
        ekKoru(d.gorulen, ham.gorulen);
        d.gorulen.ogr = ikili(ham.gorulen.ogr, 0); d.gorulen.balon = {};
        if (nesneMi(ham.gorulen.balon)) { let n = 0; Object.keys(ham.gorulen.balon).forEach(k => { if (n < 60 && guvenli(k) && /^[a-z0-9_]{1,20}$/i.test(k) && ham.gorulen.balon[k]) { d.gorulen.balon[k] = 1; n++; } }); }
      }
      if (Object.keys(art).length) d.__artik = art; else delete d.__artik;
    } catch (e) { if (at) throw e; return varsayilanKayit(); }
    return d;
  }
  // alanı var ama türü yanlışsa (ör. max:"abc", y:[1,2]) kayıt temizlenirken veri atılır: ham metin yedeklensin
  function alanBozukMu(j) {
    const sayisal = ["max", "seri", "enSeri", "rekor", "enTur", "boncuk", "v"], nesnel = ["y", "en", "den", "gec", "altin", "ist", "sayac", "gunluk", "ay", "gorulen"];
    return sayisal.some(k => k in j && !(typeof j[k] === "number" && isFinite(j[k]))) || nesnel.some(k => k in j && !nesneMi(j[k]));
  }
  // depodan okur; ham metin bozuksa "bozuk" alanına koyar (yazmaz: ilk kaydetmede game.js -bozuk anahtarına saklar)
  function kayitOku(depo, anahtar) {
    let ham = null, bozuk = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try { const j = JSON.parse(ham); if (nesneMi(j)) return { kayit: kayitTemizle(j, true), bozuk: alanBozukMu(j) ? String(ham).slice(0, 200000) : null }; bozuk = String(ham).slice(0, 200000); } catch (e) { bozuk = String(ham).slice(0, 200000); }
    return { kayit: varsayilanKayit(), bozuk };
  }

  const SA = { SURUM, ALAN, TOPLAM_BOLUM, BOLGE_BOY, N_UST, KAYIT_ANAHTAR, N_TABLO, MINI, TUZ, GUN_N, GUN_YOL, GUN_MINTUR, SERBEST_HI, ALISTIRMA_UCLU,
    tohumla, karma, rng, karistir, ozet, uyum, profil, serbestProfil, tamamla, izgara, kur,
    analiz, turYol, oynatmaOlc, uretBasla, uretAdim, uretSonuc, uret, dogrula, yedekTahta,
    bolumTahta, bolumUretici, gunlukTahta, gunlukUretici, serbestTahta, serbestUretici,
    turYeni, serbestler, yasakMi, zorunlu, dokun, geriAl, geriSar, sureBitti, kazanilabilir, ipucuAl, hataHamlesi, cikmazNeden, geriSarHedef, oluIlkler,
    puanHesapla, yildizHesapla, carpan, denemeSatirlari, kosuYeni, kosuSonuc, lv0Hesapla,
    varsayilanKayit, kayitTemizle, kayitOku, istatistik };
  if (typeof module !== "undefined" && module.exports) module.exports = SA;
  if (kok) kok.SA = SA;
})(typeof window !== "undefined" ? window : null);
