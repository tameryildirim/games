"use strict";
// Eksik Parça · saf oyun mantığı (DOM yok, rastgelelik YALNIZ tohumludur). game.js, demo.js ve test/ bunu kullanır.
// Kavramlar:
//   hucre = { renk:0-5, sekil:0-5, boyut:0-2, adet:0-2, doku:0-2 }   (tam sayı dizinleri; ALAN)
//   desen = { v:1, no, k, tohum, grid:[[h,h,h],[h,h,h],[h,h,null]], hedef, secenek:[h,h,h,h], dogru:0-3,
//             kural:{ renk:{tur}, … }, aktif:[nitelik], izin:[tür], yeni, ince, minFark, deneme }
//   tür   = sabit | satir | sutun | latin | setSatir | setSutun  (yalnız "eşit mi / farklı mı" örüntüsüne bakar)
// Çözülebilirlik GARANTİSİ (G1–G4) üretimde denetlenir, dogrula() bunu YENİDEN hesaplar.
(function (kok) {
  const SURUM = 1;
  const NIT = ["renk", "sekil", "boyut", "adet", "doku"];
  const ALAN = { renk: 6, sekil: 6, boyut: 3, adet: 3, doku: 3 };
  const TURLER = ["sabit", "satir", "sutun", "latin", "setSatir", "setSutun"];
  const CAN = 3, DESEN_SAYISI = 5, TOPLAM_BOLUM = 120, BOLGE_BOY = 20, KAYIT_ANAHTAR = "eksik-parca-v1";
  const MAKS_DENEME = 200;
  const istatistik = { deneme: 0, geriDonus: 0, uretim: 0, yedekSecenek: 0 };   // testler için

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
  function karistir(dizi, r) {
    const a = dizi.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  // zorluk: çekirdekteki tabanZ ile aynı eğri
  function tabanZ(no) { const n = Math.max(1, no); const t = Math.min(1, Math.log(1 + (n - 1) / 80) / Math.log(1 + 999 / 80)); return +(.05 + .85 * t).toFixed(3); }

  // ---------- zorluk eğrisi ----------
  const HEPSI = NIT.slice();
  const T_SATIR = ["satir"], T_SS = ["satir", "sutun"], T_SSL = ["satir", "sutun", "latin"], T_SSLS = ["satir", "sutun", "latin", "setSatir"];
  const T_HEPSI = ["satir", "sutun", "latin", "setSatir", "setSutun"];
  // bant: [nit, k, turler, minFark, ince, yeni(bandın ilk bölümünde)]
  const BANTLAR = [
    [["sekil", "renk"], 1, T_SATIR, 4, 0, "satir"],
    [["renk", "sekil", "boyut"], 1, T_SS, 3, 0, "sutun"],
    [["renk", "sekil", "boyut", "adet"], 1, T_SSL, 3, 0, "latin"],
    [["renk", "sekil"], 2, T_SS, 3, 0, "iki"],
    [["renk", "sekil", "boyut", "adet"], 2, T_SSL, 3, 1, null],
    [HEPSI, 2, T_SSL, 2, 1, "doku"],
    [HEPSI, 2, T_SSLS, 2, 1, "set"],
    [HEPSI, 3, T_SSLS, 2, 1, "uc"],
    [HEPSI, 3, T_HEPSI, 2, 2, "setSutun"],
    [HEPSI, 3, T_HEPSI, 1, 2, "ince"],
    [HEPSI, 4, T_HEPSI, 2, 2, "dort"],
    [HEPSI, 4, T_HEPSI, 1, 3, null]
  ];
  function profil(no) {
    let n = Math.floor(Number(no)); if (!Number.isFinite(n)) n = 1;
    n = sinir(n, 1, TOPLAM_BOLUM);
    let p;
    if (n <= 48) {
      const b = Math.floor((n - 1) / 4), B = BANTLAR[b];
      p = { no: n, z: tabanZ(n), bant: b + 1, k: B[1], nit: B[0].slice(), turler: B[2].slice(), minFark: B[3], ince: B[4], yeni: (n - 1) % 4 === 0 ? B[5] : null };
    } else {
      const d = (n - 1) % 10, k0 = n <= 72 ? 3 : n <= 96 ? 4 : 5;
      p = { no: n, z: tabanZ(n), bant: 12 + Math.ceil((n - 48) / 10), k: sinir(k0 + (d === 9 ? 1 : 0) - (d === 0 ? 1 : 0), 3, 5), nit: HEPSI.slice(), turler: T_HEPSI.slice(),
        minFark: 1, ince: d === 0 ? 1 : d === 9 ? 3 : 2, yeni: null };
    }
    p.hedefSn = 6 + 3 * p.k;
    return p;
  }

  // ---------- kural türleri: değer etiketlerinden bağımsız "eşit/farklı" yüklemleri ----------
  const sSabit = (g, i) => g[i][0] === g[i][1] && g[i][1] === g[i][2];
  const sFarkli = (g, i) => g[i][0] !== g[i][1] && g[i][0] !== g[i][2] && g[i][1] !== g[i][2];
  const cSabit = (g, i) => g[0][i] === g[1][i] && g[1][i] === g[2][i];
  const cFarkli = (g, i) => g[0][i] !== g[1][i] && g[0][i] !== g[2][i] && g[1][i] !== g[2][i];
  function uyar(g, tur) {   // g: 3×3 değer tablosu (tam dolu)
    switch (tur) {
      case "sabit": { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (g[r][c] !== g[0][0]) return false; return true; }
      case "satir": return sSabit(g, 0) && sSabit(g, 1) && sSabit(g, 2) && g[0][0] !== g[1][0] && g[0][0] !== g[2][0] && g[1][0] !== g[2][0];
      case "sutun": return cSabit(g, 0) && cSabit(g, 1) && cSabit(g, 2) && g[0][0] !== g[0][1] && g[0][0] !== g[0][2] && g[0][1] !== g[0][2];
      case "latin": {
        for (let i = 0; i < 3; i++) if (!sFarkli(g, i) || !cFarkli(g, i)) return false;
        const k = new Set(); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) k.add(g[r][c]);
        return k.size === 3;
      }
      case "setSatir": return [0, 1, 2].every(i => sSabit(g, i) || sFarkli(g, i));
      case "setSutun": return [0, 1, 2].every(i => cSabit(g, i) || cFarkli(g, i));
      default: return false;
    }
  }
  const izinListe = turler => { const l = ["sabit"]; (turler || []).forEach(t => { if (TURLER.indexOf(t) > 0 && l.indexOf(t) < 0) l.push(t); }); return l; };
  // gridOzellik: 3×3, [2][2] boş. Dönüş: görünür değerlerden, (2,2)'ye konunca izinli türlerden en az birini sağlayanlar (G2'nin C_a'sı)
  function tamamlama(gridOzellik, turler) {
    const izin = izinListe(turler), gor = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(r === 2 && c === 2) && gor.indexOf(gridOzellik[r][c]) < 0) gor.push(gridOzellik[r][c]);
    const sonuc = [];
    gor.forEach(v => {
      const g = [gridOzellik[0].slice(), gridOzellik[1].slice(), gridOzellik[2].slice()]; g[2][2] = v;
      if (izin.some(t => uyar(g, t))) sonuc.push(v);
    });
    return sonuc;
  }
  function gecerliMi(g, v, izin) {   // v (2,2)'ye konunca izinli türlerden biri sağlanıyor mu (görünür olmayan değerler de olabilir)
    const x = [g[0].slice(), g[1].slice(), g[2].slice()]; x[2][2] = v;
    return izin.some(t => uyar(x, t));
  }

  // ---------- örüntü üreticileri ----------
  function perm3(r) { return karistir([0, 1, 2], r); }
  function setSatirG(r) {
    for (let d = 0; d < 40; d++) {
      const g = [[], [], []], tip = [];
      for (let i = 0; i < 3; i++) { const a = Math.floor(r() * 3), b = Math.floor(r() * 3); g[i] = [a, b, a === b ? a : 3 - a - b]; tip.push(a === b); }
      if (tip[0] !== tip[1]) return g;
    }
    return [[0, 0, 0], [0, 1, 2], [1, 1, 1]];
  }
  function ornuntu(tur, r) {
    let g;
    switch (tur) {
      case "satir": { const p = perm3(r); g = [0, 1, 2].map(i => [p[i], p[i], p[i]]); break; }
      case "sutun": { const p = perm3(r); g = [0, 1, 2].map(() => [p[0], p[1], p[2]]); break; }
      case "latin": { const d = 1 + Math.floor(r() * 2), e = 1 + Math.floor(r() * 2), k0 = Math.floor(r() * 3); g = [0, 1, 2].map(i => [0, 1, 2].map(c => (d * c + e * i + k0) % 3)); break; }
      case "setSatir": g = setSatirG(r); break;
      case "setSutun": { const s = setSatirG(r); g = [0, 1, 2].map(i => [0, 1, 2].map(c => s[c][i])); break; }
      default: { const v = Math.floor(r() * 3); g = [[v, v, v], [v, v, v], [v, v, v]]; }
    }
    return g;
  }
  const hucreAnahtar = h => NIT.map(n => h[n]).join(",");
  const hucreKopya = h => ({ renk: h.renk, sekil: h.sekil, boyut: h.boyut, adet: h.adet, doku: h.doku });
  const ozellikGrid = (grid, n) => [0, 1, 2].map(r => [0, 1, 2].map(c => (grid[r][c] ? grid[r][c][n] : null)));

  function secenekUret(hedef, U, aktifler, minFark, inceN, r) {
    const aktifMi = n => aktifler.indexOf(n) >= 0;
    const yanlis = [], anahtarlar = new Set([hucreAnahtar(hedef)]);
    const ekle = w => { const k = hucreAnahtar(w); if (anahtarlar.has(k)) return false; anahtarlar.add(k); yanlis.push(w); return true; };
    const yeniDeger = (n, tek) => {
      const alt = (aktifMi(n) && U[n].length >= 2) ? U[n].filter(v => v !== hedef[n]) : [];
      if (alt.length) return alt[Math.floor(r() * alt.length)];
      const t = []; for (let v = 0; v < ALAN[n]; v++) if (v !== hedef[n]) t.push(v);
      return t[Math.floor(r() * t.length)];
    };
    const incelenebilir = aktifler.filter(n => U[n].length >= 2);
    for (let i = 0, d = 0; i < inceN && d < 60 && incelenebilir.length; d++) {
      const n = incelenebilir[Math.floor(r() * incelenebilir.length)], w = hucreKopya(hedef);
      w[n] = yeniDeger(n);
      if (ekle(w)) i++;
    }
    for (let d = 0; yanlis.length < 3 && d < 50; d++) {
      const m = sinir(minFark + (r() < .5 ? 1 : 0), 1, 5), w = hucreKopya(hedef);
      karistir(NIT, r).slice(0, m).forEach(n => { w[n] = yeniDeger(n); });
      ekle(w);
    }
    for (let i = 0; yanlis.length < 3 && i < 5; i++) {   // belirli yedek: özellik i'nin değerini bir ileri al
      istatistik.yedekSecenek++;
      for (let s = 1; s < 6 && yanlis.length < 3; s++) { const n = NIT[i], w = hucreKopya(hedef); w[n] = (hedef[n] + s) % ALAN[n]; ekle(w); }
    }
    const dogru = Math.floor(r() * 4), secenek = [];
    for (let i = 0, y = 0; i < 4; i++) secenek.push(i === dogru ? hucreKopya(hedef) : yanlis[y++]);
    return { secenek, dogru };
  }

  // ---------- üretim ----------
  function deneme1(p, r, inceN) {
    const havuz = p.nit.filter(n => NIT.indexOf(n) >= 0);
    let sira = karistir(havuz, r);
    if (p.yeni === "doku" && havuz.indexOf("doku") >= 0) sira = ["doku"].concat(sira.filter(n => n !== "doku"));
    const aN = Math.min(p.k, havuz.length), aktifler = sira.slice(0, aN);
    // türler
    const turHavuz = p.turler.filter(t => t !== "sabit" && TURLER.indexOf(t) > 0);
    const kural = {}; NIT.forEach(n => { kural[n] = { tur: "sabit" }; });
    const zorunlu = [];
    if (p.yeni === "iki") zorunlu.push("satir", "sutun");
    else if (p.yeni === "set") zorunlu.push("setSatir");
    else if (turHavuz.indexOf(p.yeni) >= 0) zorunlu.push(p.yeni);
    const turSec = aktifler.map((n, i) => (i < zorunlu.length ? zorunlu[i] : turHavuz[Math.floor(r() * turHavuz.length)]));
    if (aN >= 2 && turHavuz.length >= 2 && turSec.every(t => t === turSec[0])) return null;
    aktifler.forEach((n, i) => { kural[n].tur = turSec[i]; });
    // değer haritası + örüntü
    const g = {}, grid = [[{}, {}, {}], [{}, {}, {}], [{}, {}, {}]];
    NIT.forEach(n => {
      const harita = karistir(Array.from({ length: ALAN[n] }, (_, i) => i), r).slice(0, 3);
      g[n] = ornuntu(kural[n].tur, r);
      for (let i = 0; i < 3; i++) for (let c = 0; c < 3; c++) grid[i][c][n] = harita[g[n][i][c]];
    });
    const hedef = hucreKopya(grid[2][2]); grid[2][2] = null;
    // kapılar
    const U = {}, izin = p.turler;
    for (const n of NIT) {
      const og = ozellikGrid(grid, n); U[n] = [];
      for (let i = 0; i < 3; i++) for (let c = 0; c < 3; c++) if (!(i === 2 && c === 2) && U[n].indexOf(og[i][c]) < 0) U[n].push(og[i][c]);
      if (U[n].indexOf(hedef[n]) < 0) return null;                                  // G1
      const C = tamamlama(og, izin);
      if (C.length !== 1 || C[0] !== hedef[n]) return null;                        // G2
    }
    if (aktifler.length < 1) return null;                                          // G4
    if (aktifler.length >= 2) {                                                    // G3
      const ayni = h => NIT.every(n => h[n] === hedef[n]);
      if (ayni(grid[2][1]) || ayni(grid[1][2])) return null;
    }
    const { secenek, dogru } = secenekUret(hedef, U, aktifler, p.minFark, inceN, r);
    return { v: 1, no: p.no, k: aktifler.length, tohum: 0, grid, hedef, secenek, dogru, kural, aktif: NIT.filter(n => aktifler.indexOf(n) >= 0), izin: izin.slice(), yeni: p.yeni, ince: inceN, minFark: p.minFark, deneme: 0 };
  }
  function desenUret(p, tohum, opt) {
    p = p && p.nit ? p : profil(p && p.no);
    opt = opt || {};
    const inceN = sinir(p.ince + (opt.i === 4 ? 1 : 0), 0, 3);
    const r = rng(tohum);
    istatistik.uretim++;
    for (let d = 1; d <= MAKS_DENEME; d++) {
      istatistik.deneme++;
      const x = deneme1(p, r, inceN);
      if (x) { x.tohum = tohum >>> 0; x.deneme = d; return x; }
    }
    istatistik.geriDonus++;
    const y = yedekDesen(p); y.tohum = tohum >>> 0; y.deneme = MAKS_DENEME + 1; return y;
  }
  // Bant 1 tipinde sabit bir yedek: şekil satır kuralı, geri kalan özellik sabit
  function yedekDesen(p) {
    const taban = { renk: 0, boyut: 1, adet: 0, doku: 0 }, S = [0, 1, 2];
    const grid = S.map(i => S.map(() => Object.assign({ sekil: S[i] }, taban)));
    const hedef = hucreKopya(grid[2][2]); grid[2][2] = null;
    const kural = {}; NIT.forEach(n => { kural[n] = { tur: n === "sekil" ? "satir" : "sabit" }; });
    const w = [{ sekil: 0, renk: 1, boyut: 0, adet: 1, doku: 1 }, { sekil: 1, renk: 2, boyut: 2, adet: 2, doku: 2 }, { sekil: 0, renk: 3, boyut: 0, adet: 1, doku: 2 }];
    const secenek = [hucreKopya(hedef), w[0], w[1], w[2]];
    return { v: 1, no: (p && p.no) || 1, k: 1, tohum: 0, grid, hedef, secenek, dogru: 0, kural, aktif: ["sekil"], izin: ["satir"], yeni: null, ince: 0, minFark: 4, deneme: 0 };
  }

  // ---------- doğrulayıcı: üretimden bağımsız YENİDEN hesaplar ----------
  function dogrula(d) {
    const h = [], hata = m => h.push(m);
    try {
      if (!d || typeof d !== "object") return { tamam: false, hatalar: ["desen yok"] };
      const gecerliHucre = c => c && typeof c === "object" && NIT.every(n => Number.isInteger(c[n]) && c[n] >= 0 && c[n] < ALAN[n]);
      const grid = d.grid;
      if (!Array.isArray(grid) || grid.length !== 3 || grid.some(s => !Array.isArray(s) || s.length !== 3)) return { tamam: false, hatalar: ["ızgara biçimi"] };
      let dolu = 0;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 2 && c === 2) continue; if (gecerliHucre(grid[r][c])) dolu++; }
      if (dolu !== 8) hata("8 görünür hücre dolu değil");
      if (grid[2][2] !== null) hata("grid[2][2] null değil");
      if (!gecerliHucre(d.hedef)) return { tamam: false, hatalar: h.concat("hedef geçersiz") };
      if (dolu !== 8) return { tamam: false, hatalar: h };
      const izin = izinListe(d.izin && d.izin.length ? d.izin : NIT.map(n => (d.kural && d.kural[n] && d.kural[n].tur) || "sabit"));
      // seçenekler
      if (!Array.isArray(d.secenek) || d.secenek.length !== 4 || !d.secenek.every(gecerliHucre)) return { tamam: false, hatalar: h.concat("seçenekler geçersiz") };
      const ks = new Set(d.secenek.map(hucreAnahtar)); if (ks.size !== 4) hata("seçenekler ayrık değil");
      if (!(d.dogru >= 0 && d.dogru < 4) || hucreAnahtar(d.secenek[d.dogru]) !== hucreAnahtar(d.hedef)) hata("doğru seçenek hedefe eşit değil");
      d.secenek.forEach((s, i) => {
        if (i === d.dogru) return;
        if (hucreAnahtar(s) === hucreAnahtar(d.hedef)) hata("yanlış seçenek hedefe eşit: " + i);
        const fark = NIT.filter(n => s[n] !== d.hedef[n]);
        if (!fark.length) hata("yanlış seçenekte özellik farkı yok: " + i);
        // kanıtlı yanlış: en az bir özellikte kural bozulur
        const bozuk = NIT.some(n => !gecerliMi(ozellikGrid(grid, n), s[n], izin));
        if (!bozuk) hata("yanlış seçenek kuralı bozmuyor: " + i);
      });
      // kural tutarlılığı, G1, G2
      let aktifSay = 0;
      NIT.forEach(n => {
        const og = ozellikGrid(grid, n), tam = [og[0].slice(), og[1].slice(), og[2].slice()]; tam[2][2] = d.hedef[n];
        const tur = d.kural && d.kural[n] && d.kural[n].tur;
        if (TURLER.indexOf(tur) < 0) hata("kural türü yok: " + n);
        else { if (!uyar(tam, tur)) hata("9 hücre kurala uymuyor: " + n); if (tur !== "sabit") aktifSay++; }
        const gor = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(r === 2 && c === 2)) gor.push(og[r][c]);
        if (gor.indexOf(d.hedef[n]) < 0) hata("G1 hedef görünür değil: " + n);
        const C = tamamlama(og, izin);
        if (C.length !== 1 || C[0] !== d.hedef[n]) hata("G2 tamamlama tek değil: " + n);
      });
      if (aktifSay < 1) hata("G4 sabit olmayan özellik yok");
      if (d.k != null && d.k !== aktifSay) hata("k aktif sayıya eşit değil");
      if (aktifSay >= 2) {
        const ayni = c => NIT.every(n => c[n] === d.hedef[n]);
        if (ayni(grid[2][1]) || ayni(grid[1][2])) hata("G3 komşu kopyası");
      }
    } catch (e) { hata("doğrulama hatası: " + (e && e.message)); }
    return { tamam: h.length === 0, hatalar: h };
  }
  const TUR_ADI_SIRA = NIT;
  function kuralCipleri(d) { return TUR_ADI_SIRA.map(n => ({ nit: n, tur: (d && d.kural && d.kural[n] && d.kural[n].tur) || "sabit" })); }

  // ---------- desen kümeleri ----------
  function bolumDesenleri(no) {
    const p = profil(no), n = p.no, l = [];
    for (let i = 0; i < DESEN_SAYISI; i++) l.push(desenUret(p, tohumla("eksik-parca|bolum|" + n + "|" + i), { i }));
    return l;
  }
  function gunlukDesenleri(gunTohum, no) {
    const p = profil(no), l = [];
    for (let i = 0; i < DESEN_SAYISI; i++) l.push(desenUret(p, karma(gunTohum >>> 0, i + 1), { i }));
    return l;
  }
  function sonsuzDesen(bas, n) {
    n = Math.max(0, Math.floor(Number(n)) || 0);
    const lv = n <= 79 ? 1 + Math.floor(1.5 * n) : 100 + ((n - 80) % 21);
    return desenUret(profil(Math.min(120, lv)), karma(bas >>> 0, n + 1), { i: 0 });
  }

  // ---------- skor ----------
  const carpan = z => Math.min(5, 1 + Math.floor(Math.max(0, z) / 3));
  const hizBonus = sn => Math.max(0, 50 - 5 * Math.max(0, sn - 2));
  function puanHesapla(o) {
    o = o || {};
    const k = Math.max(1, o.k || 1), sn = Number.isFinite(o.sn) ? o.sn : 99;
    const puan = Math.round((100 + hizBonus(sn) + 20 * (k - 1)) * carpan(o.zincir || 0));
    return o.ipucu ? Math.round(puan / 2) : puan;
  }
  function yildizHesapla(hata, ipucu) {
    const y = hata <= 0 ? 3 : hata === 1 ? 2 : hata === 2 ? 1 : 0;
    return ipucu > 0 ? Math.min(y, 2) : y;
  }

  // ---------- koşu durum makinesi ----------
  function kosuYeni(ayar) {
    ayar = ayar || {};
    const mod = ayar.mod === "gunluk" || ayar.mod === "sonsuz" ? ayar.mod : "bolum";
    const K = { mod, no: ayar.no || 1, tohum: ayar.tohum || 0, gunluk: ayar.gunluk || null, n: 0, can: CAN, puan: 0, zincir: 0, enZincir: 0, hata: 0, ipucu: 0,
      ipucuHak: mod === "sonsuz" ? 2 : 1, dogruSayisi: 0, elenen: [], bitti: null, yildiz: 0, kayit: [] };
    if (mod === "sonsuz") { K.bas = (ayar.bas == null ? 1 : ayar.bas) >>> 0; K.desen = sonsuzDesen(K.bas, 0); }
    else {
      K.desenler = mod === "gunluk" ? gunlukDesenleri(ayar.tohum, K.no) : bolumDesenleri(K.no);
      K.desen = K.desenler[0];
    }
    return K;
  }
  function cevapla(K, i, sn) {
    if (!K || K.bitti || !K.desen || !(i >= 0 && i < 4) || K.elenen.indexOf(i) >= 0) return null;
    const d = K.desen, dogru = i === d.dogru, ipuculi = K.elenen.length > 0;
    let puan = 0, hiz = 0, c = 1;
    if (dogru) {
      K.zincir++; K.enZincir = Math.max(K.enZincir, K.zincir); K.dogruSayisi++;
      hiz = hizBonus(sn); c = carpan(K.zincir);
      puan = puanHesapla({ k: d.k, zincir: K.zincir, sn, ipucu: ipuculi });
      K.puan += puan;
    } else { K.can--; K.hata++; K.zincir = 0; }
    K.kayit.push({ i, dogru, sn: Number.isFinite(sn) ? sn : 0, puan });
    if (K.can <= 0) K.bitti = K.mod === "sonsuz" ? "sonsuz" : "kayip";
    else if (K.mod !== "sonsuz" && K.n + 1 >= DESEN_SAYISI) { K.bitti = "tamam"; K.yildiz = yildizHesapla(K.hata, K.ipucu); }
    let sonraki = null;
    if (!K.bitti) {
      K.n++; K.elenen = [];
      K.desen = K.mod === "sonsuz" ? sonsuzDesen(K.bas, K.n) : K.desenler[K.n];
      sonraki = K.desen;
    }
    return { dogru, puan, carpan: dogru ? c : 1, hiz, sonraki, bitti: K.bitti };
  }
  function ipucuKullan(K) {
    if (!K || K.bitti || K.ipucuHak <= 0 || K.elenen.length > 0) return false;
    const l = []; for (let i = 0; i < 4 && l.length < 2; i++) if (i !== K.desen.dogru) l.push(i);
    K.elenen = l; K.ipucuHak--; K.ipucu++;
    return true;
  }

  // ---------- kayıt ----------
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const sayi = (x, a, b, v) => { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" && x.length < 30 ? Number(x) : NaN); return Number.isFinite(n) ? sinir(Math.floor(n), a, b) : v; };
  const ikili = (x, v) => (x === 0 || x === false ? 0 : x === 1 || x === true ? 1 : v);
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, rekor: 0, enSonsuz: 0, enZincir: 0, parilti: 0, bitti120: false,
      ist: { desen: 0, dogru: 0, yanlis: 0, bolum: 0, sonsuzKosu: 0 }, sayac: { ikiKural: 0, ucKural: 0, dortKural: 0, ince: 0, kusursuz: 0 },
      rozet: {}, ay: { ses: 1, tit: 1, onay: 0 }, gorulen: { ogr: 0, balon: {} } };
  }
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    if (!nesneMi(ham)) return d;
    try {
      Object.keys(ham).forEach(k => { if (guvenli(k) && !(k in d)) d[k] = ham[k]; });   // bilinmeyen alanlar korunur (ileri sürüm uyumu)
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      if (nesneMi(ham.y)) {
        let n = 0;
        Object.keys(ham.y).forEach(k => {
          if (n >= 120 || !guvenli(k) || !/^\d{1,3}$/.test(k)) return;
          const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return;
          const v = sayi(ham.y[k], 0, 3, 0); if (v > 0) { d.y[String(no)] = v; n++; }
        });
      }
      d.rekor = sayi(ham.rekor, 0, 1e9, 0); d.enSonsuz = sayi(ham.enSonsuz, 0, 1e6, 0); d.enZincir = sayi(ham.enZincir, 0, 1e6, 0); d.parilti = sayi(ham.parilti, 0, 1e7, 0);
      d.bitti120 = ham.bitti120 === true;
      if (nesneMi(ham.ist)) Object.keys(d.ist).forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e9, 0); });
      if (nesneMi(ham.sayac)) Object.keys(d.sayac).forEach(k => { d.sayac[k] = sayi(ham.sayac[k], 0, 1e9, 0); });
      if (nesneMi(ham.rozet)) { let n = 0; Object.keys(ham.rozet).forEach(k => { if (n < 60 && guvenli(k) && /^[a-z0-9]{1,16}$/i.test(k) && ham.rozet[k]) { d.rozet[k] = 1; n++; } }); }
      if (nesneMi(ham.ay)) { d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.onay = ikili(ham.ay.onay, 0); }
      if (nesneMi(ham.gorulen)) {
        d.gorulen.ogr = ikili(ham.gorulen.ogr, 0);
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
    try { return { kayit: kayitTemizle(JSON.parse(ham)), bozuk: null }; } catch (e) { bozuk = String(ham).slice(0, 20000); }
    return { kayit: varsayilanKayit(), bozuk };
  }

  const EP = { SURUM, NIT, ALAN, TURLER, CAN, DESEN_SAYISI, TOPLAM_BOLUM, BOLGE_BOY, KAYIT_ANAHTAR, tohumla, karma, rng, tabanZ, profil, desenUret, yedekDesen, dogrula,
    tamamlama, uyar, bolumDesenleri, gunlukDesenleri, sonsuzDesen, kuralCipleri, carpan, hizBonus, puanHesapla, yildizHesapla, kosuYeni, cevapla, ipucuKullan,
    kayitTemizle, kayitOku, varsayilanKayit, hucreAnahtar, istatistik };
  if (typeof module !== "undefined" && module.exports) module.exports = EP;
  kok.EP = EP;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
