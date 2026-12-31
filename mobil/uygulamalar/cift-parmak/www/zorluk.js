"use strict";
// Ortak zorluk motoru — beş oyunda birebir aynı dosya (her oyunun klasörüne kopyalanır; asıl kopya Games/zorluk.js).
// Bölüm numarasından (1–1000, sonrası da çalışır) zorluk üretir. Bölümler numaradan türediği için aynı numara hep aynı bölümdür.
//
// Eğri ("testere dişi"):
//   · taban: logaritmik, yavaş büyür. 50. bölüm ≈ %19, 100. ≈ %31, 300. ≈ %60, 1000. = %100.
//   · diş: 10 bölümlük dalga. Dişin 1. bölümü nefes (kolay), 10. bölümü zor; her 50. bölüm çok zor.
//   · yeni mekanik: yalnız bir dişin ilk bölümünde tanıtılır; o bölüm en kolayıdır, sonraki 4 bölümde yumuşama azalır.
//     İlk 10 bölüm yalnız temel oyundur. Aradaki boşluk giderek uzar: 11, 21, 41, 61, 81, 111, 141, 181, 221, 271, 331, 401…
//
// Kullanım:
//   const b = ZORLUK.bilgi(no, ["sirali", "dal", "gizli"]);   // listede oyunun mekanikleri, tanıtım sırasıyla
//   b.z      → 0–1 zorluk (dişli). Oyun parametrelerini bundan türetir: ZORLUK.ara(b.z, 3, 9) · ZORLUK.basamak(b.z, [[0,5],[.4,6]])
//   b.tur    → "yeni" | "nefes" | "normal" | "zor" | "cokZor"   (rozet / ödül için)
//   b.acik   → açılmış mekanikler · b.yeni → bu bölümde tanıtılan (yoksa null) · b.odak → tanıtım dişindeki en yeni mekanik
//   ZORLUK.sec(b, 2) → bu bölümde kullanılacak seçmeli mekanikler (odak hep içinde; tohumlu, numaradan türer)
//   Kalıcı mekanikler (açıldıktan sonra her bölümde olanlar) oyunun kararıdır: b.acik.includes(id) ile denetlenir.
const ZORLUK = (() => {
  const UST = 1000, DIS_BOY = 10;
  const ACILIS = [11, 21, 41, 61, 81, 111, 141, 181, 221, 271, 331, 401, 481, 571, 671, 781];
  const DIS = [-.06, -.04, -.02, 0, -.03, .01, .03, .05, .02, .08];   // dişin 10 bölümlük biçimi (1. nefes … 10. zor)
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const OLCEK = 80, LOG_UST = Math.log(1 + (UST - 1) / OLCEK);

  function taban(n) { return sinir(Math.log(1 + Math.max(0, n - 1) / OLCEK) / LOG_UST, 0, 1.2); }
  function tohumlu(t) {   // mulberry32
    let a = t >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  function acilislar(liste) {
    const o = {};
    (liste || []).forEach((id, i) => { o[id] = i < ACILIS.length ? ACILIS[i] : ACILIS[ACILIS.length - 1] + (i - ACILIS.length + 1) * 120; });
    return o;
  }
  function bilgi(no, liste) {
    const n = Math.max(1, Math.floor(no) || 1), l = liste || [], ac = acilislar(l);
    const konum = (n - 1) % DIS_BOY, t = taban(n);
    const acik = l.filter(id => ac[id] <= n);
    const yeni = l.find(id => ac[id] === n) || null;
    const son = acik.length ? acik[acik.length - 1] : null;
    const odak = son && n - ac[son] < DIS_BOY ? son : null;
    const yumusama = odak ? sinir(.08 - (n - ac[odak]) * .02, 0, .08) : 0;
    const cokZor = n % 50 === 0;
    const z = sinir(.05 + .85 * Math.min(t, 1) + DIS[konum] + (cokZor ? .05 : 0) - yumusama, 0, 1);
    const tur = yeni ? "yeni" : cokZor ? "cokZor" : konum === DIS_BOY - 1 ? "zor" : konum === 0 ? "nefes" : "normal";
    return { n, z: +z.toFixed(3), taban: +t.toFixed(3), konum, tur, acik, yeni, odak, r: tohumlu(Math.imul(n, 2654435761) ^ 0x5bd1e995) };
  }
  // z'ye göre a..b arası tam sayı (z=0 → a, z=1 → b)
  const ara = (z, a, b) => Math.round(a + (b - a) * sinir(z, 0, 1));
  // eşik tablosu: basamak(z, [[0, 5], [.35, 6], [.7, 7]]) → z'nin geçtiği son eşiğin değeri
  function basamak(z, tablo) { let v = tablo[0][1]; for (const [e, d] of tablo) if (z >= e) v = d; return v; }
  // seçmeli mekanikler: odak (tanıtım dişi) hep var; eskilerden tabana göre 0..enCok tane, tohumlu karışık
  function sec(b, enCok) {
    const ust = enCok == null ? 2 : enCok, eski = b.acik.filter(id => id !== b.odak);
    let adet = Math.min(eski.length, Math.floor(Math.min(b.taban, 1) * (ust + 1) + b.r() * 1.2), ust);
    if (b.tur === "nefes" || b.tur === "yeni") adet = Math.max(0, adet - 1);
    if (b.odak) adet = Math.min(adet, 1);   // tanıtım dişinde yeni mekaniğe yer aç
    for (let i = eski.length - 1; i > 0; i--) { const j = Math.floor(b.r() * (i + 1)); [eski[i], eski[j]] = [eski[j], eski[i]]; }
    return (b.odak ? [b.odak] : []).concat(eski.slice(0, Math.max(0, adet)));
  }
  return { UST, DIS_BOY, ACILIS, bilgi, taban, ara, basamak, sec, acilislar };
})();
if (typeof module !== "undefined") module.exports = ZORLUK;
