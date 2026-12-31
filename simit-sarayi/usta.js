"use strict";
// Simit Sarayı · 🧩 Usta bulmacası: süresiz, sabit tahtalı, malzeme sırası baştan tamamen görünen hamle bulmacaları.
// Kurallar (oyun ve çözücü AYNI işlevleri kullanır, ikisi hiç ayrışmaz):
//  · Ürün yalnız yan komşu kareye (sağ, sol, üst, alt) sürüklenir: boş kareye taşınır ya da aynı ürünle birleşir.
//  · Her hamleden sonra fırın, sıradaki malzemeyi az önce boşalan kareye koyar. Sıra baştan bellidir ve hep görünür.
//  · Müşteriye her kareden verilebilir; takım siparişinde parçaların hepsi aynı anda tahtada olmalıdır
//    (sürüklenen parçanın yerine sıradaki malzeme düşer, öbür parçaların yeri boş kalır).
//  · Geri almak serbesttir; yıldız, kullanılan hamle sayısına göredir (★★★ = en kısa çözüm).
// Her bulmaca, numarasından türetilen tohumla üretilir. Çözücü (IDA*: derinliği adım adım artan DFS + alt sınır
// budaması + yer tablosu) çözülebilirliği doğrular ve en az hamleyi bulur; aralığa uymayan aday atılır.
// Zorluk ortak motordan gelir (zorluk.js, ZORLUK.bilgi): bölüm numarası → z (0–1, testere dişli) ve bölümün mekanikleri.

const USTA_UST = 7;          // bulmacada en üst ürün: saray tepsisi
const USTA_SAYI = 1000;      // listede görünen bulmaca sayısı
const USTA_BUTCE = 40000;    // çözücünün aday başına düğüm bütçesi (sonuç makineden bağımsızdır; kabul edilen bulmaca ~0,5 sn içinde doğrulanır)
const USTA_IPUCU_BUTCE = 150000;   // ipucu: oyuncu isteyince yarım kalmış tahtadan çözülür, biraz daha uzun sürebilir
const USTA_CAY_YILDIZ = 9;   // usta bulmacalarında her 9 yıldızda +1 çay molası hakkı
const USTA_SAYFA = 20;       // bulmaca listesinde bir sayfadaki bulmaca

// ---------- Kurallar ----------
const ustaKomsuOnbellek = {};
function ustaKomsu(sut, sat) {   // her karenin yan komşuları (üst, sol, sağ, alt)
  const k = sut + "x" + sat;
  if (ustaKomsuOnbellek[k]) return ustaKomsuOnbellek[k];
  const l = [];
  for (let i = 0; i < sut * sat; i++) {
    const x = i % sut, y = (i / sut) | 0, n = [];
    if (y > 0) n.push(i - sut);
    if (x > 0) n.push(i - 1);
    if (x < sut - 1) n.push(i + 1);
    if (y < sat - 1) n.push(i + sut);
    l.push(n);
  }
  return (ustaKomsuOnbellek[k] = l);
}
// Takım siparişi: i karesindeki ürün sürüklenince öbür parçalar ona EN YAKIN eş ürünlerden alınır
// (eşitlikte küçük numaralı kare). Ana oyun da aynı kuralı kullanır. sev: seviye dizisi (0 = boş).
function takimSec(sev, sut, i, parcalar) {
  const kalan = parcalar.slice(), k = kalan.indexOf(sev[i]);
  if (k < 0) return null;
  kalan.splice(k, 1);
  const secilen = [i], ix = i % sut, iy = (i / sut) | 0;
  for (let p = 0; p < kalan.length; p++) {
    let en = -1, enU = 1e9;
    for (let j = 0; j < sev.length; j++) {
      if (sev[j] !== kalan[p] || secilen.indexOf(j) >= 0) continue;
      const u = Math.abs(j % sut - ix) + Math.abs(((j / sut) | 0) - iy);
      if (u < enU) { enU = u; en = j; }
    }
    if (en < 0) return null;
    secilen.push(en);
  }
  return secilen;
}
function ustaTamam(P, tah, servis) {
  const H = P.hedef;
  if (H.tur === "yap") { for (let i = 0; i < tah.length; i++) if (tah[i] >= H.lv) return true; return false; }
  return servis === (1 << H.musteri.length) - 1;
}
// Bir hamleyi uygula. dur = { tah: [seviyeler], servis: bit maskesi, d: yapılan hamle }.
// hamle = { a, b } (komşu kareye) ya da { a, m } (m. müşteriye). Geçersizse { hata }.
function ustaUygula(P, dur, h) {
  const tah = dur.tah.slice(), v = tah[h.a], q = dur.d < P.sira.length ? P.sira[dur.d] : 0;
  if (!v) return { hata: "bos" };
  if (h.m != null) {
    const H = P.hedef;
    if (H.tur !== "ver" || (dur.servis >> h.m & 1)) return { hata: "yok" };
    const parca = H.musteri[h.m];
    if (parca.indexOf(v) < 0) return { hata: "yanlis" };
    const s = takimSec(tah, P.sut, h.a, parca);
    if (!s) return { hata: "eksik" };
    s.forEach(i => tah[i] = 0); tah[h.a] = q;
    return { tah, servis: dur.servis | (1 << h.m), d: dur.d + 1, alinan: s, dusen: q ? h.a : -1 };
  }
  if (ustaKomsu(P.sut, P.sat)[h.a].indexOf(h.b) < 0) return { hata: "komsu" };
  const w = tah[h.b];
  if (w && w !== v) return { hata: "birlesmez" };
  if (w && v >= USTA_UST) return { hata: "ust" };
  tah[h.b] = w ? v + 1 : v; tah[h.a] = q;
  return { tah, servis: dur.servis, d: dur.d + 1, birlesti: !!w, dusen: q ? h.a : -1 };
}


// ---------- Çözücü ----------
// Yer tablosu anahtarı: Zobrist karması (iki 26 bitlik yarı → 52 bitlik sayı; çakışma olasılığı ihmal edilecek kadar küçük).
const USTA_Z = (function () {
  const r = rastgele(0x5EED), s26 = () => (r() * 67108864) | 0;
  const z = { a: new Int32Array(64 * 8), b: new Int32Array(64 * 8), da: new Int32Array(64), db: new Int32Array(64), sa: new Int32Array(16), sb: new Int32Array(16) };
  for (let i = 0; i < 64 * 8; i++) if (i % 8) { z.a[i] = s26(); z.b[i] = s26(); }
  for (let i = 0; i < 64; i++) { z.da[i] = s26(); z.db[i] = s26(); }
  for (let i = 0; i < 16; i++) { z.sa[i] = s26(); z.sb[i] = s26(); }
  return z;
})();
// Yer tablosu: açık adresli karma tablosu (yazılı diziler). Her çözümde damga artar; tabloyu silmeye gerek kalmaz.
const USTA_TT = { maske: (1 << 19) - 1, a: null, b: null, k: null, dm: null, damga: 0 };
function ustaTTHazirla() {
  const T = USTA_TT;
  if (!T.a) { const n = T.maske + 1; T.a = new Int32Array(n); T.b = new Int32Array(n); T.k = new Int8Array(n); T.dm = new Int32Array(n); }
  if (++T.damga > 2e9) { T.dm.fill(0); T.damga = 1; }
  return T;
}
// bas = { tah, servis, d } · ust: en çok kaç hamleye (mutlak d) kadar aranır · butce: düğüm sınırı
// Dönüş: { enAz, yol, dugum, h0 } · { yok: true } (ust'e kadar çözüm yok) · { asim: true } (bütçe aşıldı)
function ustaCoz(P, bas, ust, butce, fark) {
  const N = P.sut * P.sat, komsu = ustaKomsu(P.sut, P.sat), sira = P.sira, SL = sira.length, H = P.hedef, Z = USTA_Z;
  const yap = H.tur === "yap", mSay = yap ? 0 : H.musteri.length, tamMaske = (1 << mSay) - 1;
  const tah = new Uint8Array(N), c = new Int32Array(8), dem = new Int32Array(8), yol = [], T = ustaTTHazirla(), damga = T.damga;
  const on = new Int32Array((SL + 1) * 8);   // on[k*8+L]: sira[0..k-1] içindeki L sayısı
  for (let k = 0; k < SL; k++) { for (let L = 0; L < 8; L++) on[(k + 1) * 8 + L] = on[k * 8 + L]; on[(k + 1) * 8 + sira[k]]++; }
  const istek = yap ? [] : H.musteri.map(l => { const g = new Int32Array(8); l.forEach(p => g[p]++); return g; });
  const birK = new Int32Array(64 * 8), birE = new Int32Array(64 * 8);   // birK[d*8+L]: d derinliğinde L seviyesinde birleştirmeden sonraki kaba sınır (-1: henüz yok), birE: o anki eksik
  const cift = new Int32Array(8);   // cift[L]: yan yana duran eş L ürünü çifti (birleşebilir; L < USTA_UST)
  let za = 0, zb = 0, servis = bas.servis || 0, dugum = 0, asim = false;
  butce = butce || USTA_BUTCE;
  function kur(i, v) {
    const e = tah[i]; if (e === v) return;
    const ki = komsu[i];
    for (let j = 0; j < ki.length; j++) { const w = tah[ki[j]]; if (w === e) cift[e]--; else if (w === v) cift[v]++; }
    za ^= Z.a[i * 8 + e] ^ Z.a[i * 8 + v]; zb ^= Z.b[i * 8 + e] ^ Z.b[i * 8 + v]; c[e]--; c[v]++; tah[i] = v;
  }
  c[0] = N;
  for (let i = 0; i < N; i++) kur(i, bas.tah[i] | 0);
  function tamam() {
    if (yap) { for (let L = H.lv; L <= USTA_UST; L++) if (c[L]) return true; return false; }
    return servis === tamMaske;
  }
  // Kaba alt sınır: tahtadaki (c) ve sıradan k1..k2 arasında düşecek malzeme yer sorunu olmadan kullanılsa bile gereken
  // birleştirme sayısı + verilecek müşteri sayısı (srv: verilmiş müşteriler). Malzeme hiç yetmiyorsa 99.
  // eksik: L. biti, L seviyesinde açık (eksik ürün) olduğunu gösterir; L-1 seviyesindeki birleştirme ancak o zaman sınırı düşürür.
  let eksik = 0;
  function kaba(k1, k2, srv) {
    let ver = 0, bir = 0;
    eksik = 0;
    for (let L = 0; L < 8; L++) dem[L] = 0;
    if (yap) dem[H.lv] = 1;
    else for (let j = 0; j < mSay; j++) if (!(srv >> j & 1)) { ver++; const g = istek[j]; for (let L = 1; L < 8; L++) dem[L] += g[L]; }
    for (let L = USTA_UST; L >= 1; L--) {
      const v = c[L] + on[k2 * 8 + L] - on[k1 * 8 + L];
      if (dem[L] > v) { const e = dem[L] - v; if (L === 1) return 99; bir += e; dem[L - 1] += 2 * e; eksik |= 1 << L; }
    }
    return bir + ver;
  }
  // Alt sınır (sezgi): kaba sınır; şu an sınırı düşüren hiçbir hamle yoksa +1. Sınırı düşüren hamle: bir müşteriye vermek
  // ya da üst seviyesinde açık olan iki eş ürünü birleştirmek (her hamle kaba sınırı en çok 1 düşürür; düşürmeyen ilk hamle
  // en az 1 hamle daha demektir). Hiçbir zaman fazla tahmin etmez, bu yüzden bulunan ilk çözüm en kısadır.
  // tam: false iken +1 düzeltmesi yalnız budamayı değiştirebilecekse hesaplanır.
  function sezgi(d, sinir, tam, hb, eb) {   // hb/eb: ata önceden hesapladıysa bu düğümün kaba sınırı ve eksik maskesi
    const k1 = Math.min(d, SL), k2 = Math.max(k1, Math.min(sinir - 1, SL));   // son hamleden sonra düşen işe yaramaz
    let h; if (hb >= 0) { h = hb; eksik = eb; } else h = kaba(k1, k2, servis);
    if (h >= 99) return 99;
    if (h > 0 && (tam || d + h >= sinir)) {
      let olur = false;
      for (let j = 0; j < mSay && !olur; j++) {
        if (servis >> j & 1) continue;
        const g = istek[j]; let tm = true;
        for (let L = 1; L < 8; L++) if (g[L] > c[L]) { tm = false; break; }
        olur = tm;
      }
      const yarar = eksik >> 1;   // yarar'ın L. biti: L seviyesinde birleştirme sınırı düşürür
      for (let L = 1; L < USTA_UST && !olur; L++) if ((yarar >> L & 1) && cift[L] > 0) olur = true;
      if (!olur) return h + 1;
    }
    return h;
  }
  function ara(d, sinir, hb, eb) {
    if (tamam()) return true;
    if (d >= sinir || d + sezgi(d, sinir, false, hb, eb) > sinir) return false;
    const k1 = (za ^ Z.da[d] ^ Z.sa[servis]) & 0x3FFFFFF, k2 = (zb ^ Z.db[d] ^ Z.sb[servis]) & 0x3FFFFFF, kalan = sinir - d;
    let y = (k2 ^ (k1 << 5) ^ (k1 >>> 21)) & T.maske;
    while (T.dm[y] === damga && (T.a[y] !== k1 || T.b[y] !== k2)) y = (y + 1) & T.maske;
    if (T.dm[y] === damga) { if (T.k[y] >= kalan) return false; T.k[y] = kalan; }
    else { T.dm[y] = damga; T.a[y] = k1; T.b[y] = k2; T.k[y] = kalan; }
    if (++dugum > butce) { asim = true; return false; }
    const q = d < SL ? sira[d] : 0;
    // Çocuğa girmeden budama: hamle sonrası kaba sınır yalnız seviye sayılarına bağlıdır. Çocuğun sezgisi bundan küçük
    // olamaz; sınırı aşacak hamle hiç denenmez (sonuç ve düğüm sayısı aynı kalır, yalnız boşuna kurulan çocuklar atlanır).
    const w1 = Math.min(d + 1, SL), w2 = Math.max(w1, Math.min(sinir - 1, SL)), bk = d * 8;   // çocuğun sıra penceresi
    for (let L = 1; L < 8; L++) birK[bk + L] = -1;
    for (let a = 0; a < N; a++) {   // 1) birleştir
      const v = tah[a]; if (!v || v >= USTA_UST || !cift[v]) continue;
      const ka = komsu[a];
      for (let j = 0; j < ka.length; j++) {
        const b = ka[j]; if (tah[b] !== v) continue;
        let hb = birK[bk + v];
        if (hb < 0) { c[v] -= 2; c[v + 1]++; c[q]++; hb = birK[bk + v] = kaba(w1, w2, servis); birE[bk + v] = eksik; c[v] += 2; c[v + 1]--; c[q]--; }
        if (d + 1 + hb > sinir) break;   // bu seviyedeki her birleştirme sınırı aşar
        kur(b, v + 1); kur(a, q); yol.push(a * 256 + b);
        if (ara(d + 1, sinir, hb, birE[bk + v])) return true;
        yol.pop(); kur(a, v); kur(b, v);
        if (asim) return false;
      }
    }
    for (let m = 0; m < mSay; m++) {   // 2) müşteriye ver
      if (servis >> m & 1) continue;
      const parca = H.musteri[m], g = istek[m];
      let hepsi = true;
      for (let L = 1; L < 8; L++) if (g[L] > c[L]) { hepsi = false; break; }
      if (!hepsi) continue;   // parçaların hepsi tahtada değil: verilemez
      for (let p = 0; p < parca.length; p++) c[parca[p]]--;
      c[q]++; const hv = kaba(w1, w2, servis | (1 << m)), ev = eksik; c[q]--;
      for (let p = 0; p < parca.length; p++) c[parca[p]]++;
      if (d + 1 + hv > sinir) continue;
      for (let a = 0; a < N; a++) {
        if (!tah[a] || parca.indexOf(tah[a]) < 0) continue;
        const s = takimSec(tah, P.sut, a, parca); if (!s) continue;
        const eski = s.map(i => tah[i]);
        for (let i = 0; i < s.length; i++) kur(s[i], 0);
        kur(a, q); servis |= 1 << m; yol.push(65536 + a * 256 + m);
        if (ara(d + 1, sinir, hv, ev)) return true;
        yol.pop(); servis &= ~(1 << m); kur(a, 0); for (let i = 0; i < s.length; i++) kur(s[i], eski[i]);
        if (asim) return false;
      }
    }
    c[q]++; const ht = kaba(w1, w2, servis), et = eksik; c[q]--;
    if (d + 1 + ht > sinir) return false;   // 3) taşımada seviye sayıları değişmez
    for (let a = 0; a < N; a++) {   // 3) boş komşuya taşı
      const v = tah[a]; if (!v) continue;
      const ka = komsu[a];
      for (let j = 0; j < ka.length; j++) {
        const b = ka[j]; if (tah[b]) continue;
        kur(b, v); kur(a, q); yol.push(a * 256 + b);
        if (ara(d + 1, sinir, ht, et)) return true;
        yol.pop(); kur(a, v); kur(b, 0);
        if (asim) return false;
      }
    }
    return false;
  }
  const d0 = bas.d || 0, h0 = sezgi(d0, ust, true);
  if (fark && d0 + h0 + fark > ust) return { yok: true, dugum, h0 };   // üretici: bu aday yeterince düşündürmez
  if (tamam()) return { enAz: d0, yol: [], dugum, h0: 0 };
  for (let sinir = d0 + Math.max(1, h0); sinir <= ust; sinir++) {
    if (ara(d0, sinir)) return { enAz: d0 + yol.length, yol: yol.map(x => x >= 65536 ? { a: (x >> 8) & 255, m: x & 255 } : { a: x >> 8, b: x & 255 }), dugum, h0 };
    if (asim) return { asim: true, dugum, h0 };
  }
  return { yok: true, dugum, h0 };
}

// ---------- Üretici ----------
// Zorluk ortak motordan gelir: z (0–1) tahtayı, en kısa çözümün aralığını ve "fark" şartını, mekanikler siparişi belirler.
// Eski 60 bulmacanın hissi z ≈ 0–.55'e yayıldı (eski 20. bulmaca ≈ z .30 ≈ 90–100. bölüm, eski 60. ≈ z .55 ≈ 220–250. bölüm);
// z .55–1 bugünün ötesidir: 5×5 / 5×6 tahta, 15 hamleye kadar en kısa çözüm, daha büyük fark, daha kalabalık sipariş.
// Mekanikler (tanıtım sırası; motor 11, 21, 41, 61, 81. bölümde tanıtır, sonra ZORLUK.sec ile karışır):
//  ver: müşteriye tek ürün teslim · takim: iki parçalık takım · ikiMusteri: iki (sonra üç) müşteri · takim3: üç parçalık takım
//  saray: en üst ürün (saray tepsisi) hedefi. Hiçbiri seçilmezse hedef "şu ürünü yap"tır (ilk 10 bölüm yalnız budur).
const USTA_MEK = ["ver", "takim", "ikiMusteri", "takim3", "saray"];
const USTA_BASAMAK = [   // [z eşiği, { tahta sut×sat, en kısa çözüm lo–hi, başta boş kare, fark }]
  [0, { sut: 3, sat: 3, lo: 3, hi: 4, bos: [1, 2], fark: 0 }],
  [.08, { sut: 4, sat: 4, lo: 4, hi: 5, bos: [1, 2], fark: 0 }],
  [.15, { sut: 4, sat: 4, lo: 5, hi: 6, bos: [0, 2], fark: 0 }],
  [.21, { sut: 4, sat: 4, lo: 6, hi: 7, bos: [0, 1], fark: 1 }],
  [.26, { sut: 4, sat: 5, lo: 6, hi: 8, bos: [0, 2], fark: 1 }],
  [.32, { sut: 4, sat: 5, lo: 7, hi: 9, bos: [0, 1], fark: 1 }],
  [.37, { sut: 4, sat: 5, lo: 8, hi: 10, bos: [0, 1], fark: 2 }],
  [.42, { sut: 4, sat: 5, lo: 8, hi: 11, bos: [0, 1], fark: 2 }],
  [.47, { sut: 4, sat: 5, lo: 9, hi: 12, bos: [0, 1], fark: 2 }],
  [.51, { sut: 5, sat: 5, lo: 10, hi: 12, bos: [0, 1], fark: 2 }],
  [.60, { sut: 5, sat: 5, lo: 10, hi: 13, bos: [0, 1], fark: 3 }],
  [.68, { sut: 5, sat: 6, lo: 10, hi: 13, bos: [0, 1], fark: 3 }],
  [.76, { sut: 5, sat: 6, lo: 11, hi: 14, bos: [0, 1], fark: 3 }],
  [.84, { sut: 5, sat: 6, lo: 11, hi: 14, bos: [0, 1], fark: 3 }],
  [.92, { sut: 5, sat: 6, lo: 11, hi: 15, bos: [0, 1], fark: 3 }],
];
const ustaAyarOnbellek = {};
function ustaAyar(no) {
  if (ustaAyarOnbellek[no]) return ustaAyarOnbellek[no];
  const b = ZORLUK.bilgi(no, USTA_MEK), z = b.z, yeni = b.tur === "yeni", s = ZORLUK.basamak(z, USTA_BASAMAK);
  const a = { sut: s.sut, sat: s.sat, lo: s.lo, hi: s.hi, bos: s.bos, fark: yeni ? 0 : s.fark, z, zt: b.tur };
  a.mek = yeni ? [b.yeni] : ZORLUK.sec(b, z < .3 ? 1 : 2);   // tanıtım bölümü: yalnız yeni mekanik, kısa ve kolay
  if (a.sut * a.sat < 16 && (a.mek.length > 1 || a.mek.indexOf("takim3") >= 0 || a.mek.indexOf("saray") >= 0)) { a.sut = 4; a.sat = 4; }   // kalabalık sipariş 3×3'e sığmaz
  a.butce = USTA_BUTCE;   // bütçeyi aşan aday atılır: her bulmaca hızlı doğrulanır (önceden hazırlanmamışsa açılış ≤ 1 sn)
  return (ustaAyarOnbellek[no] = a);
}
function ustaAgirlikli(r, ag) { let x = r() * ag.reduce((s, w) => s + w, 0); for (let i = 0; i < ag.length; i++) if ((x -= ag[i]) <= 0) return i; return ag.length - 1; }
function ustaAday(no, A, r) {
  const N = A.sut * A.sat, M = A.mek, z = A.z, mk = id => M.indexOf(id) >= 0;
  const yapLv = () => A.lo <= 4 ? 3 + ustaAgirlikli(r, [1, 1.3]) : A.lo <= 6 ? 4 + ustaAgirlikli(r, [1.2, 1]) : 5 + ustaAgirlikli(r, [1.6, 1]);
  const SET2 = A.lo <= 7 ? [[2, 3], [2, 4], [3, 4]] : A.lo <= 10 ? [[2, 4], [3, 4], [3, 5], [2, 5]] : [[3, 4], [3, 5], [2, 5], [4, 5], [2, 4]];
  const SET3 = A.lo <= 8 ? [[2, 2, 3], [2, 3, 4]] : A.lo <= 11 ? [[2, 3, 4], [2, 2, 3], [3, 3, 4], [2, 3, 5]] : [[2, 3, 4], [3, 3, 4], [2, 3, 5], [3, 4, 5], [2, 4, 4]];
  // sipariş türleri: s3 (üç parçalık takım) · s2 (iki parçalık takım) · t (tek ürün) · 7 (saray tepsisi); en çok üç müşteri
  const tur = [];
  if (mk("takim3")) tur.push("s3");
  if (mk("takim")) tur.push("s2");
  if (mk("ver")) tur.push("t");
  if (mk("ikiMusteri")) { tur.push("t"); if (tur.length < 2) tur.push("t"); }
  let hedef = null;
  if (mk("saray")) { if (!tur.length) hedef = { tur: "yap", lv: USTA_UST }; else { if (tur.length > 2) tur.pop(); tur.push("7"); } }
  if (!hedef && !tur.length) hedef = { tur: "yap", lv: yapLv() };
  if (!hedef) {
    let onceki = 0;   // tek müşteri tek ürün isterse "yap" kadar zor; çok müşteride ürünler küçülür ve birbirinden ayrılır
    const tek = () => {
      if (tur.length === 1) return yapLv();
      onceki = onceki ? Math.min(6, onceki + 1 + ustaAgirlikli(r, [3, 1])) : (A.lo <= 6 ? 2 : A.lo <= 10 ? 3 : 4) + ustaAgirlikli(r, [3, 2]);
      return onceki;
    };
    hedef = { tur: "ver", musteri: tur.map(x => x === "s3" ? SET3[(r() * SET3.length) | 0].slice() : x === "s2" ? SET2[(r() * SET2.length) | 0].slice() : x === "7" ? [USTA_UST] : [tek()]) };
  }
  const iste = hedef.tur === "yap" ? [hedef.lv] : hedef.musteri.flat(), ustLv = Math.min(USTA_UST - 1, Math.max(...iste) - 1);
  // tahta: çoğu küçük ürün; sipariş edilen ürünler başta tahtada olmaz (hepsi yapılarak verilir)
  const yasak = hedef.tur === "ver" ? iste : [];
  const ag = [6, 4, 1.6, .7, .3, .15].slice(0, Math.max(1, ustLv)).map((w, i) => yasak.indexOf(i + 1) >= 0 ? 0 : w);
  if (!ag.some(w => w > 0)) ag[0] = 1;
  const tah = new Array(N).fill(0), bos = A.bos[0] + ((r() * (A.bos[1] - A.bos[0] + 1)) | 0);
  const yer = karistir([...Array(N).keys()], r), komsu = ustaKomsu(A.sut, A.sat);
  // çay / saray tepsisi gibi yüksek ürün için zincir: L-1, L-2, …, m, m (tam L-m birleştirmede L çıkar); zincir z ile uzar.
  // Zincir rastgele bir merkezin çevresine toplanır: parçalar birbirine yakın, ama yan yana dizili değil.
  const zincir = [];
  iste.forEach(L => {
    if (L < 6) return;
    const der = Math.min(L - 2, 2 + ((r() * (1 + z * 3.2)) | 0));
    for (let x = L - 1; x >= L - der; x--) zincir.push(x);
    zincir.push(L - der);
  });
  if (zincir.length) {
    const m = yer[bos + ((r() * (N - bos)) | 0)], mx = m % A.sut, my = (m / A.sut) | 0;
    const aday = yer.slice(bos).map(i => [i, Math.abs(i % A.sut - mx) + Math.abs(((i / A.sut) | 0) - my) + r() * 1.6]).sort((a, b) => a[1] - b[1]);
    const kume = karistir(aday.slice(0, Math.min(aday.length, Math.ceil(zincir.length * 1.6))).map(x => x[0]), r);
    zincir.forEach((lv, k) => { if (k < kume.length) tah[kume[k]] = lv; });
  }
  // geri kalan kareler: ağırlıklı rastgele ürün. Zor bulmacada eş ürünlerin yan yana gelmesi azalır (boş birleştirme azalır,
  // her hamle bir plan ister; çözücü de daha az dallanır).
  const ayir = z < .5 ? 0 : Math.min(.85, (z - .5) * 2.2);
  for (let k = bos; k < N; k++) {
    const i = yer[k]; if (tah[i]) continue;
    let v = 1 + ustaAgirlikli(r, ag);
    for (let d = 0; d < 3 && komsu[i].some(j => tah[j] === v) && r() < ayir; d++) v = 1 + ustaAgirlikli(r, ag);
    tah[i] = v;
  }
  const sira = [];
  for (let k = 0; k < A.hi + 4; k++) sira.push(r() < .7 ? 1 : 2);
  const P = { no, sut: A.sut, sat: A.sat, tah, sira, hedef };
  return ustaTamam(P, tah, 0) ? null : P;
}
// Yedek basamak: bir bölümün ilk 300 adayından hiçbiri uymazsa (en zor bölümlerde ~%10; çoğu en kısa çözümü 40 000 düğümde
// bulunamayan kalabalık tahta) sonraki adaylar aynı mekaniklerle bir alt zorlukta üretilir. Böylece her bölüm sınırlı sürede
// bulunur; USTA_ADAY tablosu bu kuralla tarandı (tabloda hangi bölümün yedeğe düştüğü bellidir: k ≥ 300).
const USTA_YEDEK = [[300, .55], [600, .40], [1000, .25]];   // [aday sırası, en çok z]
function ustaAyarK(no, k) {
  const A = ustaAyar(no);
  let zu = 1;
  for (let i = 0; i < USTA_YEDEK.length; i++) if (k >= USTA_YEDEK[i][0]) zu = USTA_YEDEK[i][1];
  if (A.z <= zu) return A;
  const anahtar = no + ":" + zu;
  if (ustaAyarOnbellek[anahtar]) return ustaAyarOnbellek[anahtar];
  const s = ZORLUK.basamak(zu, USTA_BASAMAK);
  const a = Object.assign({}, A, { sut: s.sut, sat: s.sat, lo: s.lo, hi: s.hi, bos: s.bos, fark: A.fark ? s.fark : 0, z: zu, yedek: zu });
  return (ustaAyarOnbellek[anahtar] = a);
}
// Bulmacanın k. adayı: tohum no ve k'den türer; çözücü en kısa çözümü bulur, aralığa ve "düşündürme" şartına uymayan aday atılır.
function ustaDene(no, k) {
  const A = ustaAyarK(no, k), P = ustaAday(no, A, rastgele((no * 1000003 + k * 7919 + 12345) >>> 0));
  if (!P) return null;
  const s = ustaCoz(P, { tah: P.tah, servis: 0, d: 0 }, A.hi, A.butce, A.fark);
  if (!s.yol || s.enAz < A.lo || s.enAz - s.h0 < A.fark) return null;
  P.enAz = s.enAz; P.cozum = s.yol; P.aday = k; P.dugum = s.dugum; P.h0 = s.h0; P.butce = A.butce; P.zt = A.zt; P.yedek = A.yedek || 0;
  P.limit = s.enAz + (s.enAz <= 5 ? 2 : 3);
  P.sira = P.sira.slice(0, P.limit);
  P.yildiz = [P.limit, s.enAz + 1, s.enAz];   // ★ · ★★ · ★★★ için en çok hamle
  return P;
}
const ustaOnbellek = {};
// Her bulmacanın uygun adayının sırası (başsız tarayıcıda çevrim dışı tarandı). Yalnız hızlandırır: aday yine çözücüyle
// doğrulanır, tutmazsa baştan aranır.
const USTA_ADAY = [   // 1000 bulmaca, satır başına 25 (1–25, 26–50, …); k ≥ 300: yedek basamakta bulundu
  0, 4, 0, 6, 1, 64, 6, 22, 5, 0, 0, 1, 2, 1, 0, 3, 2, 3, 1, 0, 2, 6, 1, 5, 1,
  3, 0, 2, 3, 9, 11, 10, 0, 7, 10, 0, 23, 29, 0, 6, 11, 2, 3, 1, 4, 0, 2, 0, 0, 0,
  5, 0, 0, 2, 4, 15, 4, 3, 0, 0, 1, 10, 1089, 16, 1, 0, 4, 1, 4, 6, 7, 1, 6, 7, 15,
  6, 19, 2, 5, 35, 11, 1, 0, 0, 2, 0, 12, 110, 13, 0, 12, 10, 2, 23, 26, 3, 6, 3, 7, 15,
  7, 1, 35, 1, 1, 9, 16, 4, 2, 3, 2, 0, 4, 0, 4, 4, 28, 150, 2, 32, 11, 2, 1, 4, 0,
  0, 10, 17, 4, 5, 1, 1, 57, 2, 0, 17, 41, 6, 29, 0, 3, 44, 10, 15, 14, 3, 18, 7, 2, 15,
  6, 3, 26, 2, 18, 5, 11, 3, 6, 2, 3, 27, 6, 146, 0, 16, 107, 12, 4, 8, 0, 18, 16, 1, 13,
  7, 27, 0, 1, 20, 0, 72, 2, 12, 0, 17, 95, 3, 7, 78, 36, 16, 6, 0, 3, 34, 6, 7, 6, 11,
  24, 4, 2, 3, 6, 3, 2, 24, 8, 7, 4, 0, 11, 28, 1, 10, 16, 457, 1, 30, 35, 32, 4, 4, 1,
  18, 18, 70, 6, 87, 7, 7, 22, 1, 0, 7, 35, 1, 9, 26, 17, 61, 11, 6, 23, 66, 541, 7, 21, 48,
  31, 43, 65, 8, 19, 87, 129, 4, 30, 301, 2, 46, 7, 521, 19, 19, 5, 15, 33, 50, 23, 1, 4, 40, 4,
  36, 18, 7, 25, 163, 1, 54, 517, 1, 13, 3, 13, 25, 15, 117, 82, 7, 38, 14, 59, 22, 25, 29, 11, 7,
  40, 2, 8, 5, 2, 8, 589, 102, 2, 67, 6, 41, 17, 461, 34, 2, 87, 213, 34, 37, 239, 7, 265, 12, 7,
  48, 106, 105, 531, 20, 13, 0, 14, 24, 4, 0, 58, 6, 25, 31, 606, 23, 60, 54, 3, 156, 0, 315, 9, 27,
  606, 349, 30, 2, 41, 18, 3, 20, 20, 235, 279, 11, 25, 43, 14, 12, 22, 334, 49, 149, 1, 372, 4, 13, 1,
  25, 58, 25, 11, 27, 78, 4, 13, 187, 11, 4, 43, 93, 241, 33, 26, 57, 317, 27, 80, 334, 53, 51, 139, 211,
  4, 32, 217, 52, 118, 0, 35, 71, 107, 72, 40, 1, 134, 5, 121, 178, 8, 33, 40, 0, 41, 227, 10, 0, 9,
  29, 111, 467, 188, 25, 10, 56, 10, 10, 11, 16, 16, 16, 73, 358, 25, 61, 28, 20, 69, 311, 304, 208, 83, 64,
  414, 75, 59, 3, 20, 10, 27, 355, 86, 17, 83, 21, 344, 39, 48, 152, 32, 106, 1, 749, 8, 22, 9, 10, 40,
  67, 256, 27, 192, 100, 401, 11, 8, 122, 95, 36, 120, 78, 147, 89, 34, 77, 3, 68, 15, 57, 30, 19, 62, 23,
  35, 12, 7, 30, 164, 212, 12, 71, 376, 288, 6, 59, 67, 50, 100, 187, 242, 9, 129, 100, 371, 2, 112, 303, 226,
  60, 37, 80, 38, 292, 22, 164, 17, 37, 29, 0, 56, 206, 54, 204, 70, 316, 41, 9, 333, 17, 25, 255, 54, 88,
  565, 302, 115, 25, 598, 68, 6, 11, 6, 31, 169, 37, 16, 140, 133, 66, 208, 170, 59, 322, 15, 235, 33, 101, 97,
  35, 41, 13, 291, 201, 286, 40, 604, 63, 215, 35, 306, 308, 93, 21, 606, 317, 27, 116, 116, 85, 16, 9, 2, 65,
  426, 24, 121, 115, 27, 348, 13, 38, 12, 80, 16, 261, 37, 137, 376, 116, 262, 53, 15, 107, 306, 29, 318, 128, 59,
  213, 145, 157, 16, 3, 600, 93, 10, 8, 75, 47, 659, 55, 104, 12, 25, 6, 107, 89, 18, 286, 101, 59, 64, 42,
  274, 46, 25, 218, 138, 0, 65, 143, 293, 28, 354, 229, 36, 70, 31, 105, 259, 133, 182, 179, 9, 5, 108, 303, 57,
  165, 5, 302, 177, 44, 600, 143, 109, 143, 31, 524, 135, 47, 67, 322, 206, 289, 76, 190, 13, 339, 47, 8, 29, 50,
  62, 21, 133, 42, 6, 11, 22, 8, 302, 326, 2, 132, 26, 77, 135, 1, 3, 73, 23, 129, 412, 362, 32, 4, 7,
  300, 8, 49, 47, 190, 42, 181, 57, 50, 18, 124, 47, 214, 313, 3, 468, 153, 52, 160, 114, 38, 28, 37, 19, 7,
  339, 160, 329, 235, 10, 44, 158, 44, 198, 177, 600, 3, 134, 134, 123, 16, 120, 34, 24, 54, 218, 75, 355, 18, 57,
  26, 37, 62, 267, 111, 561, 223, 36, 122, 150, 22, 80, 287, 10, 0, 317, 206, 108, 62, 4, 69, 36, 9, 52, 75,
  370, 26, 162, 379, 293, 58, 120, 28, 3, 51, 111, 16, 4, 22, 149, 11, 33, 48, 22, 7, 255, 121, 14, 392, 145,
  28, 191, 65, 607, 81, 484, 637, 518, 6, 228, 92, 1, 12, 2, 42, 53, 14, 533, 98, 189, 46, 642, 6, 167, 49,
  2, 60, 265, 133, 28, 93, 174, 398, 29, 49, 39, 52, 105, 219, 65, 341, 0, 239, 164, 107, 98, 207, 11, 0, 351,
  6, 29, 112, 525, 39, 5, 608, 48, 205, 124, 57, 592, 130, 8, 299, 441, 298, 82, 120, 26, 31, 2, 274, 38, 29,
  496, 104, 223, 72, 65, 13, 257, 425, 59, 38, 61, 72, 3, 59, 459, 89, 0, 61, 3, 41, 369, 33, 14, 144, 109,
  100, 86, 40, 115, 46, 14, 93, 92, 95, 38, 4, 23, 154, 337, 35, 500, 303, 6, 45, 63, 4, 301, 208, 13, 19,
  268, 635, 158, 207, 48, 25, 285, 17, 162, 14, 606, 181, 91, 61, 63, 152, 4, 24, 39, 8, 607, 16, 108, 163, 186,
  85, 53, 9, 5, 210, 64, 165, 161, 13, 15, 195, 20, 96, 29, 63, 301, 0, 210, 138, 67, 137, 79, 33, 15, 69
];
function ustaUret(no) {
  if (ustaOnbellek[no]) return ustaOnbellek[no];
  let P = USTA_ADAY[no - 1] != null ? ustaDene(no, USTA_ADAY[no - 1]) : null;
  for (let k = 0; !P && k < 20000; k++) P = ustaDene(no, k);
  return P ? (ustaOnbellek[no] = P) : null;
}
// Bir bulmacayı boşta kalan bir anda önceden hazırla (oyuncu açınca beklemesin)
function ustaOnceden(no) {
  if (!(no >= 1 && no <= USTA_SAYI) || ustaOnbellek[no]) return;
  const is = () => { if (!ustaOnbellek[no]) ustaUret(no); };
  if (window.requestIdleCallback) requestIdleCallback(is, { timeout: 3000 }); else setTimeout(is, 0);
}

// ---------- Günün bulmacası (çekicilik aşama 2; TASARIM § 2.1.1) ----------
// Çekirdek her gün aynı tohumu verir (oyun adı + tarih). Kalıp bulmaca hafta gününün bandından seçilir:
// kalip = bilgi.no + ⌊r()·10⌋ − 4 (tanıtım bölümüyse bir sonraki). Adaylar ustaDene'nin kurallarıyla, yalnız tohumu farklı
// aranır; ilk uyan aday günün bulmacasıdır. Bütçe düğüm sayısı olduğu için her cihaz aynı adayı kabul eder.
// Adaylar boşta küçük dilimlerle denenir (bir aday ~0–200 ms); oyuncu erken basarsa kalan adaylar hemen denenir.
const USTA_GIRIS_MEK = { ver: 11, takim: 21, ikiMusteri: 41, takim3: 61, saray: 81 };   // mekaniğin tanıtıldığı bölüm
const ustaGunlukOnbellek = {};
function ustaGunlukKalip(bilgi) {
  let kalip = sinirla(bilgi.no + Math.floor(rastgele(bilgi.tohum >>> 0)() * 10) - 4, 1, USTA_SAYI);   // r(): çekirdeğin üretecinin ilk sayısı
  if (ZORLUK.bilgi(kalip, USTA_MEK).tur === "yeni" && kalip < USTA_SAYI) kalip++;
  return kalip;
}
function ustaGunlukDene(kalip, tohum, k) {   // ustaDene'nin aynısı; tek fark aday tohumu (ustaDene değişmez)
  const A = ustaAyarK(kalip, k), P = ustaAday(kalip, A, rastgele((tohum + k * 7919) >>> 0));
  if (!P) return null;
  const s = ustaCoz(P, { tah: P.tah, servis: 0, d: 0 }, A.hi, A.butce, A.fark);
  if (!s.yol || s.enAz < A.lo || s.enAz - s.h0 < A.fark) return null;
  P.enAz = s.enAz; P.cozum = s.yol; P.aday = k; P.dugum = s.dugum; P.h0 = s.h0; P.butce = A.butce; P.zt = A.zt; P.yedek = A.yedek || 0;
  P.limit = s.enAz + (s.enAz <= 5 ? 2 : 3);
  P.sira = P.sira.slice(0, P.limit);
  P.yildiz = [P.limit, s.enAz + 1, s.enAz];
  P.mek = A.mek.slice();
  return P;
}
function ustaGunlukDurum(bilgi) {
  const a = bilgi.anahtar;
  return ustaGunlukOnbellek[a] || (ustaGunlukOnbellek[a] = { anahtar: a, kalip: ustaGunlukKalip(bilgi), tohum: bilgi.tohum >>> 0, k: 0, P: null });
}
function ustaGunlukAdim(d, dur) {   // sıradaki adayları dener; dur() true olunca bırakır (en az bir aday denenir)
  while (!d.P && d.k < 20000) {
    const P = ustaGunlukDene(d.kalip, d.tohum, d.k);
    if (P) { P.gunluk = d.anahtar; P.tohum = d.tohum; d.P = P; break; }
    d.k++;
    if (dur && dur()) break;
  }
  return d.P;
}
function ustaGunluk(bilgi) { return bilgi && bilgi.anahtar ? ustaGunlukAdim(ustaGunlukDurum(bilgi), null) : null; }
function ustaGunlukOnceden(bilgi) {   // Ana açılınca boşta hazırla
  if (!bilgi || !bilgi.anahtar) return;
  const d = ustaGunlukDurum(bilgi);
  if (d.P || d.calisiyor) return;
  d.calisiyor = true;
  const sonraki = () => window.requestIdleCallback ? requestIdleCallback(dilim, { timeout: 2500 }) : setTimeout(() => dilim(null), 40);
  const dilim = son => {
    ustaGunlukAdim(d, () => !son || son.timeRemaining() < 3);
    if (d.P || d.k >= 20000) { d.calisiyor = false; return; }
    sonraki();
  };
  sonraki();
}
// Günlükte bu oyuncunun henüz görmediği mekanikler (tanıtım bölümünü çözmediyse resimli kural kartı çıkar)
function ustaYeniMek(P) { const enB = ustaEnBuyuk(); return (P.mek || []).filter(m => USTA_GIRIS_MEK[m] && enB < USTA_GIRIS_MEK[m]); }
// Hafta günü adı (dilin kendi takvim adı) ve zorluk noktaları
function ustaGunAdi(anahtar) {
  try { const [y, a, g] = anahtar.split("-").map(Number); return new Intl.DateTimeFormat(DIL, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, a - 1, g))); } catch (e) { return ""; }
}
const ustaNokta = n => "●".repeat(n) + "○".repeat(5 - n);
// Seri takvimi (günlük sonuç kartı): çözülen günün kendisi ve önceki 6 gün; çözülen gün ✓, bugün çerçeveli
function ustaSeriTakvim(a) {
  if (!ckHazir || !a) return "";
  const S = Cekicilik.saf, bg = Cekicilik.bugun();
  let fmt = null, uzun = null;
  try { fmt = new Intl.DateTimeFormat(DIL, { weekday: "narrow", timeZone: "UTC" }); uzun = new Intl.DateTimeFormat(DIL, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); } catch (e) {}
  const tarih = k => { const [y, m, g] = k.split("-").map(Number); return new Date(Date.UTC(y, m - 1, g)); };
  let li = "";
  for (let i = 6; i >= 0; i--) {
    const k = S.gunEkle(a, -i), v = !!Cekicilik.gunlukSonuc(k), d = tarih(k);
    li += `<li class="${v ? "var" : ""}${k === bg ? " bugun" : ""}" aria-label="${esc((uzun ? uzun.format(d) : k) + ": " + Cekicilik.metin(v ? "cozulduKisa" : "cozulmedi"))}"><span aria-hidden="true">${esc(fmt ? fmt.format(d) : "")}</span><b aria-hidden="true">${v ? "✓" : ""}</b></li>`;
  }
  return `<ol class="uk-takvim">${li}</ol>`;
}
// "{n} gün": dilin çoğul kuralıyla (ck.gunSay.one / few / many / other …)
function ckGunSay(n) {
  let k = "other"; try { k = new Intl.PluralRules(DIL).select(n); } catch (e) {}
  const a = "ck.gunSay." + k, s = t(a, { n });
  return s !== a ? s : t("ck.gunSay.other", { n });
}

// ---------- Bulmaca oyunu ----------
// game.js'teki "usta" değişkeni, açık bulmacanın durumunu taşır:
// { no, P, dur: { tah, servis, d }, gecmis (geri alma), plan (bilinen en kısa yol), bitti, ipucuKullandi, kart, ... }
const ustaToplamYildiz = () => Object.values(kayit.usta).reduce((a, b) => a + b, 0);
const ustaEnBuyuk = () => Object.keys(kayit.usta).reduce((a, n) => Math.max(a, +n), 0);
const ustaAcik = no => no >= 1 && no <= USTA_SAYI && no <= ustaEnBuyuk() + 2;   // sırayla açılır; takılan bir sonrakine de geçebilir
const ustaHedefYazi = P => P.hedef.tur === "yap" ? t("uh.yap", { u: urunAdi(P.hedef.lv) }) : t("uh.ver");
const ustaAyni = (a, b) => !!a && a.a === b.a && a.b === b.b && a.m === b.m;
function ustaYildizHesap(U, d) { const y = d <= U.P.yildiz[2] ? 3 : d <= U.P.yildiz[1] ? 2 : 1; return U.ipucuKullandi ? Math.min(y, 2) : y; }
function ustaHamleVar(P, dur) {   // takıldı mı? (komşuya taşıma, birleştirme ya da müşteriye verme kaldı mı)
  const k = ustaKomsu(P.sut, P.sat), tah = dur.tah;
  for (let a = 0; a < tah.length; a++) {
    const v = tah[a]; if (!v) continue;
    for (const b of k[a]) if (!tah[b] || (tah[b] === v && v < USTA_UST)) return true;
  }
  if (P.hedef.tur === "ver") for (let m = 0; m < P.hedef.musteri.length; m++) {
    if (dur.servis >> m & 1) continue;
    for (let a = 0; a < tah.length; a++) if (tah[a] && takimSec(tah, P.sut, a, P.hedef.musteri[m])) return true;
  }
  return false;
}

// Tezgâhtaki müşteriler: "yap" hedefinde ortada hedef ürünü gösteren biri (🎯), "ver" hedefinde sipariş verenler
function ustaMusterileriKur(gelsin) {
  const U = usta, H = U.P.hedef;
  musteriler = [null, null, null]; gidenler = gidenler.filter(m => !m.usta);
  const yeni = (slot, j) => ({ slot, siparis: 0, takim: null, gorunus: U.gorunus[j], id: null, sabir: 1, sabirTop: 1, usta: true,
    x: gelsin ? -70 - j * 60 : G.slot[slot], durum: gelsin ? "gel" : "bekle", t: 0, faz: j * 3.3, kizgin: 0, adim: 0 });
  if (H.tur === "yap") { const m = yeni(1, 0); m.siparis = H.lv; m.hedef = true; musteriler[1] = m; return; }
  const yer = H.musteri.length === 1 ? [1] : H.musteri.length === 2 ? [0, 2] : [0, 1, 2];
  H.musteri.forEach((l, j) => {
    if (U.dur.servis >> j & 1) return;
    const m = yeni(yer[j], j); m.ustaNo = j;
    if (l.length > 1) m.takim = l.slice(); else m.siparis = l[0];
    musteriler[yer[j]] = m;
  });
}
function ustaTahtaYaz(pop) { tahta = usta.dur.tah.map(v => v ? { s: v, pop: pop || 0, dus: 0 } : null); }

// kip (çekicilik aşama 2; TASARIM § 0.2): normal · tekrar (çözülmüş bölüm) · gunluk (günün bulmacası) · misafir (arkadaş bağlantısı,
// henüz açık olmayan bölüm). Günlük ve misafir kayit.usta'ya yazmaz; ilerleme atlanmaz.
function ustaNesne(P, kip, bilgi) {
  kip = kip || "normal";
  const gunluk = kip === "gunluk", misafir = kip === "misafir";
  const U = {
    no: P.no, kip, gunluk: gunluk ? bilgi.anahtar : null, nokta: gunluk ? bilgi.nokta : 0,
    P, dur: { tah: P.tah.slice(), servis: 0, d: 0 }, gecmis: [], plan: { bas: 0, yol: P.cozum }, bitti: null, ipucuKullandi: false, kart: null,
    gorunus: [0, 1, 2].map(j => rastgeleGorunus(rastgele(gunluk ? (P.tohum + j * 17 + 5) >>> 0 : P.no * 131 + j * 17 + 5))),
    siraListe: () => U.P.sira.slice(U.dur.d),
    kilitli: () => !!U.bitti || !$("usta-kart").classList.contains("gizli") || !$("usta-liste").classList.contains("gizli"),
    baslik: () => gunluk ? `${ustaGunAdi(U.gunluk)} ${ustaNokta(U.nokta)} · ${ustaHedefYazi(U.P)}`
      : misafir ? ustaHedefYazi(U.P) : "🧩 " + t("ui.bulmacaNo", { n: U.no }) + " · " + ustaHedefYazi(U.P),
    // günlük ve misafirde başlıkta tezgâh adı yerine bulmacanın adı (game.js ozelBaslik)
    ustBaslik: gunluk ? () => "📅 " + t("ck.gunluk") : misafir ? () => "👫 " + t("ck.arkadasBulmaca", { n: U.no }) : null,
    rozet: () => { const r = gunluk ? null : ustaRozet(U.no); return r ? `<span class="zr-rozet${r.cok ? " cok" : ""}">${esc(r.yazi)}</span> ` : ""; },
    hud: () => ustaHud(), birak: (i, h) => ustaBirak(i, h), ipucu: () => ustaIpucu(), cizAlt: c => ustaCizAlt(c), cizUst: c => { ustaCizUst(c); ustaKlavyeCiz(c); },
  };
  return U;
}
// Kart üstündeki küçük satır: "🧩 BULMACA 21" · "📅 GÜNÜN BULMACASI" · "👫 ARKADAŞ BULMACASI 342"
function ustaKartUst(U) {
  if (U.kip === "gunluk") return "📅 " + t("ck.gunluk") + " · " + ustaGunAdi(U.gunluk);
  if (U.kip === "misafir") return "👫 " + t("ck.arkadasBulmaca", { n: U.no });
  return "🧩 " + t("ui.bulmacaNo", { n: U.no });
}
// no: bölüm (gunluk kipte yok sayılır) · kip: istenen kip ("gunluk" | "misafir" | boş) · bilgi: çekirdeğin günlük bilgisi
// Kip burada yeniden bulunur: çözülmüşse tekrar, açıksa normal, misafir yalnız açık değilse ve istenmişse.
function ustaBaslat(no, kip, bilgi) {
  if (demo) return;
  if (kip === "gunluk") { if (!bilgi || !bilgi.anahtar) return; }
  else {
    if (!(no >= 1 && no <= USTA_SAYI)) return;
    kip = kayit.usta[no] ? "tekrar" : ustaAcik(no) ? "normal" : kip === "misafir" ? "misafir" : null;
    if (!kip) return;
  }
  const gunluk = kip === "gunluk";
  if (window.ckGecGizle) ckGecGizle();
  const gd = gunluk ? ustaGunlukDurum(bilgi) : null;
  const bekletti = gunluk ? !gd.P : !ustaOnbellek[no];
  if (bekletti) balon(t("uk.hazirlaniyor"), 6);
  setTimeout(() => {   // önce ekran bir kez çizilsin, sonra bulmaca üretilsin
    const P = gunluk ? ustaGunluk(bilgi) : ustaUret(no);
    if (bekletti) $("ipucu-balon").classList.add("gizli");
    if (!P) return;
    ["giris", "hazir", "ozet", "mola", "defter", "usta-liste", "usta-kart", "dil-liste", "ayar-menu"].forEach(id => { const e = $(id); if (e) e.classList.add("gizli"); });
    mesai = null; durum = "usta"; usta = ustaNesne(P, kip, bilgi);
    usta.ckBastan = 0; usta.ckIpucu = 0;   // "sonrakine geç" teklifi için (yalnız normal kipte)
    ckBekle(true); ckAlbum("u1"); ckAlbum("mh-balat");   // bildirimler bulmaca bitince gelir
    $("uygulama").classList.add("usta-mod");
    tahtaBoyut(P.sut, P.sat);
    ustaKlavye.m = -1; ustaKlavye.i = Math.min(ustaKlavye.i, P.sut * P.sat - 1);   // klavye imleci yeni tahtada kalır
    secili = -1; tut = null; efektler = []; ipucuVurgu = null; cayAnim = 0; sozGizle(); gidenler = [];
    ustaTahtaYaz(); ustaMusterileriKur(true);
    siraAnahtar = ""; ustYaz(); hudYaz(); arkaYenile();
    ustaGiris();
    sesBardak();
    if (!gunluk && no < USTA_SAYI) setTimeout(() => { if (usta && usta.no === no && usta.kip !== "gunluk") ustaOnceden(no + 1); }, 2500);   // sonrakini boş bir anda önceden hazırla
  }, 40);
}
// Bulmaca açılınca: ilk kez temel kural kartı, günlükte görülmemiş mekanik kartı, sonra hedef balonu
function ustaGiris() {
  if (!usta) return;
  if (!kayit.ipucu.usta) { ustaKartKural(); return; }
  // yeni mekanik: günlükte ve tanıtım bulmacasında ilk kez (çözülmüş bulmacada mekanik zaten "yeni" sayılmaz)
  const P = usta.kip === "gunluk" ? usta.P : { mek: ustaAyar(usta.no).mek };   // bölüm bulmacasının mekanikleri ayar tablosunda
  const m = !usta.mekGordu ? ustaYeniMek(P).filter(k => usta.kip === "gunluk" || !ustaMekGorulen[k]) : [];
  if (m.length) { ustaKartYeniMek(m); return; }
  ustaTanit();
}
function ustaTanit() { const P = usta.P, r = usta.kip === "gunluk" ? null : ustaRozet(P.no); balon(`${r ? r.yazi + " · " : ""}${ustaHedefYazi(P)} · ${t("uh.yildiz", { n: P.yildiz[2] })}`, r ? 4.4 : 3.6); }
// "Zor" rozeti: motorun bölüm türü "zor" (her dişin 10. bölümü) ya da "cokZor" (her 50. bölüm) ise
function ustaRozet(no) { const tur = ZORLUK.bilgi(no, USTA_MEK).tur; return tur === "zor" || tur === "cokZor" ? { tur, cok: tur === "cokZor", yazi: t("zr." + tur) } : null; }
function ustaHud() {
  const U = usta, d = U.dur.d, L = U.P.limit;
  $("sure-yazi").textContent = "👣 " + d + "/" + L;
  $("sure").setAttribute("aria-label", t("ui.hamle") + ": " + d + " / " + L);
  $("sure").classList.toggle("az", !U.bitti && L - d <= 1);
  $("sure").classList.remove("cay");
  $("sure-dolu").style.width = ((L - d) / L * 100).toFixed(1) + "%";
  // şu an kazanılabilecek en çok yıldız ve onun hamle sınırı
  const son = U.bitti === "kazandi" ? d : Math.max(d + 1, U.P.enAz), y = ustaYildizHesap(U, son);
  const esik = U.bitti === "kazandi" ? d : y === 3 ? U.P.yildiz[2] : y === 2 ? U.P.yildiz[1] : L;
  const e = $("usta-yildiz");
  e.innerHTML = `<b>${"★".repeat(y)}</b><span class="sonuk">${"★".repeat(3 - y)}</span><small>≤${esik}</small>`;
  e.title = t("uh.yildizEsik", { y: "★".repeat(y), n: esik }); e.setAttribute("aria-label", e.title);
  // ekran okuyucu: tuvalin adı durumu söyler ("Bulmaca 21 · Siparişleri ver · Hamle: 0 / 6 · ★★★ için en çok 4")
  tuval.setAttribute("aria-label", [U.baslik(), t("ui.hamle") + ": " + d + " / " + L, e.title].join(" · "));
}

// Oyuncunun hamlesi (sürükle-bırak ya da seç-dokun)
function ustaBirak(i, hedef) {
  const U = usta; if (!U || U.bitti) return;
  let h, m = null;
  if (hedef.musteri != null) {
    m = musteriler[hedef.musteri]; if (!m || m.durum !== "bekle") return;
    if (m.hedef) { balon(t("uh.yap", { u: urunAdi(m.siparis) }), 1.8); return; }   // "yap" hedefi: ürün yapılınca kendiliğinden biter
    h = { a: i, m: m.ustaNo };
  } else { if (hedef.hucre === i) return; h = { a: i, b: hedef.hucre }; }
  const s = ustaUygula(U.P, U.dur, h);
  if (s.hata) {
    if (hedef.dokun && (s.hata === "komsu" || s.hata === "birlesmez")) { secili = hedef.hucre; urunBilgi(secili); ton(620, .05, "triangle", .03); return; }   // dokununca başka ürün seçilir
    sesHata();
    if (s.hata === "komsu") balon(t("ub.komsu"), 2.6);
    else if (s.hata === "birlesmez") balon(t("ub.birlesmez"), 1.8);
    else if (s.hata === "ust") balon(t("ub.ust"), 1.8);
    else if (s.hata === "yanlis") { m.kizgin = 1; balon(t("b.yanlis", { u: m.takim ? takimAdi(m.takim) : urunAdi(m.siparis) }), 1.8); hataIsareti(m); }   // ✗: renk tek başına bilgi taşımasın
    else if (s.hata === "eksik") balon(t("b.takimEksik", { u: takimAdi(takimEksik(m.takim)) }), 2.4);
    return;
  }
  const pl = U.plan;
  U.gecmis.push({ dur: U.dur, plan: pl });
  U.plan = pl && ustaAyni(pl.yol[U.dur.d - pl.bas], h) ? pl : null;   // bilinen en kısa yoldan sapınca ipucu yeniden hesaplanır
  U.dur = { tah: s.tah, servis: s.servis, d: s.d };
  ipucuVurgu = null; secili = -1;
  ustaTahtaYaz();
  if (m) {   // müşteriye verildi: memnun gider
    m.durum = "mutlu"; m.t = 0; musteriler[hedef.musteri] = null; gidenler.push(m);
    const by = balonY(m);
    parcaEfekt(m.x, by, 14, ["#ffe08a", "#ffd04d", "#fff7d6"], 150); yaziEfekt(m.x, by - G.bub * .2, "✓", "#9be3a0", 24);
    s.alinan.forEach(j => { if (j !== h.a) { const p = hucreMerkezi(j); parcaEfekt(p.x, p.y, 8, ["#ffe08a", "#fff7d6"], 90); } });
    sesServis(); titre([15, 30, 15]);
  } else if (s.birlesti) {
    tahta[h.b].pop = 1;
    const p = hucreMerkezi(h.b); halkaEfekt(p.x, p.y, "#ffe08a"); parcaEfekt(p.x, p.y, 10, ["#fff3c4", "#f6c453", "#ffffff"], 110);
    sesBirles(s.tah[h.b]); titre(10);
    ckAlbum("u" + s.tah[h.b]);   // ürün ilk kez yapılınca albüme
    U.enBuyuk = Math.max(U.enBuyuk || 0, s.tah[h.b]); U.birlesen = U.birlesen || {};   // bilgi kartı tetiği (açma, saray tepsisi)
    birlesmeYazisi(p, s.tah[h.b], U);   // "2 + 2 = 4" (TASARIM § 3.6.2)
  } else { tahta[h.b].pop = .5; sesTasi(); }
  if (s.dusen >= 0) { tahta[s.dusen].dus = 1; setTimeout(sesDus, 90); }
  hudYaz(); siraGoster(true); ustYaz();
  if (ustaTamam(U.P, U.dur.tah, U.dur.servis)) ustaKazandi();
  else if (U.dur.d >= U.P.limit || !ustaHamleVar(U.P, U.dur)) {
    U.bitti = U.dur.d >= U.P.limit ? "hamle" : "takildi"; hudYaz();
    setTimeout(() => { if (usta === U && U.bitti && U.bitti !== "kazandi") ustaKartBitti(); }, 750);
  }
}
function ustaGeriAl() {
  const U = usta; if (!U || U.bitti === "kazandi") return;
  if (!U.gecmis.length) { sesHata(); return; }
  const g = U.gecmis.pop(); U.dur = g.dur; U.plan = g.plan; U.bitti = null;
  U.geriAldi = true;   // beceri: geri alıp yine ★★★ alan sabır puanı kazanır (cekim-egitim.js beceriPuani)
  ustaKartKapat(); $("usta-liste").classList.add("gizli");
  ustaTahtaYaz(.35); ustaMusterileriKur(false);
  ipucuVurgu = null; secili = -1; tut = null;
  hudYaz(); siraGoster(); ustYaz(); ton(520, .07, "triangle", .04);
}
function ustaBastan() {
  const U = usta; if (!U) return;
  U.dur = { tah: U.P.tah.slice(), servis: 0, d: 0 }; U.gecmis = []; U.plan = { bas: 0, yol: U.P.cozum }; U.bitti = null; U.ipucuKullandi = false;
  ustaKartKapat(); $("usta-liste").classList.add("gizli");
  ustaTahtaYaz(.35); ustaMusterileriKur(true);
  ipucuVurgu = null; secili = -1; tut = null; efektler = [];
  hudYaz(); siraGoster(); ustYaz(); ton(440, .08, "triangle", .04); ton(660, .1, "triangle", .03, .07);
  ckOlay("tekrar");
  if (U.kip === "normal" && !kayit.usta[U.no] && ++U.ckBastan >= 3 && window.ckGecTeklif) ckGecTeklif(U.no);   // teklif yalnız normal kipte
}
// İpucu: oyuncu bilinen en kısa yoldaysa onun sıradaki hamlesi; değilse çözücü bu durumdan, kalan hamlelerle çözüm arar.
// İpucu alınan denemede en çok ★★ kazanılır (Baştan alınca sıfırlanır).
function ustaIpucu() {
  const U = usta; if (!U || U.kilitli()) return;
  let h = U.plan ? U.plan.yol[U.dur.d - U.plan.bas] : null;
  if (!h) {
    const s = ustaCoz(U.P, U.dur, U.P.limit, USTA_IPUCU_BUTCE);
    if (!s.yol || !s.yol.length) { sesHata(); balon(t(s.yok ? "ub.cozumYok" : "ub.zor"), 2.8); return; }
    U.plan = { bas: U.dur.d, yol: s.yol }; h = s.yol[0];
  }
  U.ipucuKullandi = true;
  if (h.m != null) { const slot = musteriler.findIndex(m => m && m.ustaNo === h.m); ipucuVurgu = { tur: "servis", a: h.a, musteri: slot, t: 3.4 }; }
  else ipucuVurgu = { tur: "birles", a: h.a, b: h.b, t: 3.4 };
  balon(t("ub.ipucu"), 2.8); ton(880, .08, "triangle", .04); ton(1175, .1, "triangle", .03, .07);
  hudYaz();
  ckOlay("ipucu");
  if (U.kip === "normal" && !kayit.usta[U.no] && ++U.ckIpucu >= 2 && window.ckGecTeklif) ckGecTeklif(U.no);
}

// Çizim: tutulan/seçilen ürünün gidebileceği komşu kareler (boş: altın, aynı ürün: yeşil)
function ustaCizAlt(c) {
  const U = usta; if (!U || U.bitti) return;
  const k = tut ? tut.i : secili;
  if (k == null || k < 0 || !tahta[k]) return;
  const v = tahta[k].s, h = G.h, nab = ERIS.az ? .5 : .5 + Math.sin(zaman * 6) * .5;   // az harekette nabız yok
  ustaKomsu(SUT, SAT)[k].forEach(j => {
    const w = tahta[j] ? tahta[j].s : 0;
    if (w && (w !== v || v >= USTA_UST)) return;
    const p = hucreMerkezi(j);
    c.fillStyle = w ? `rgba(95,207,128,${(.24 + nab * .14).toFixed(3)})` : `rgba(246,196,83,${(.18 + nab * .12).toFixed(3)})`;
    yuvarlakDortgen(c, p.x - h / 2 + 2, p.y - h / 2 + 2, h - 4, h - 4, h * .16); c.fill();
    if (!w) { c.strokeStyle = "rgba(200,140,40,.7)"; c.lineWidth = 2; c.setLineDash([6, 5]); yuvarlakDortgen(c, p.x - h / 2 + 6, p.y - h / 2 + 6, h - 12, h - 12, h * .14); c.stroke(); c.setLineDash([]); }
    else birlesIsareti(c, p, h);   // birleşecek kare: yeşile ek olarak köşede ＋ (renk tek başına bilgi taşımasın)
  });
}
// Çizim: ürün kaldırılınca boşalacak kareye fırından düşecek malzemenin gölgesi
function ustaCizUst(c) {
  const U = usta; if (!U || U.bitti) return;
  const k = tut && tut.surukle ? tut.i : secili;
  if (k == null || k < 0 || !tahta[k]) return;
  const q = U.P.sira[U.dur.d]; if (!q) return;
  const p = hucreMerkezi(k), h = G.h, surukle = tut && tut.surukle;
  const x = surukle ? p.x : p.x - h * .3, y = surukle ? p.y : p.y - h * .3, r = surukle ? h * .34 : h * .17;
  c.fillStyle = "rgba(255,253,247,.88)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = "#c8742f"; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]);
  urunCiz(c, q, x, y, r * 1.6, .9);
}

// ---------- Klavye (TASARIM § 3.5.2; yalnız usta bulmacası, mesai süreli olduğu için klavye sunulmaz) ----------
// Ok tuşları imleci gezdirir (en üst satırdan yukarı: bekleyen müşteriler), Enter/boşluk ürünü alır, ok + Enter bırakır.
// Esc elindekini bırakır. Z geri al · R baştan · H ipucu. Fareyle ya da dokunarak oynanınca imleç gizlenir.
const ustaKlavye = { aktif: false, i: 0, m: -1 };
function ustaKlavyeVar() { try { return !(window.matchMedia && matchMedia("(pointer: coarse)").matches); } catch (e) { return true; } }
function ustaKlavyeMusteriler() { return musteriler.map((m, s) => m && m.durum === "bekle" && !m.hedef ? s : -1).filter(s => s >= 0); }
function ustaKlavyeCiz(c) {
  const U = usta; if (!U || U.bitti || !ustaKlavye.aktif || U.kilitli()) return;
  const renk = ERIS.yk ? "#ffe500" : "#ffe08a", h = G.h;
  c.save(); c.strokeStyle = renk; c.lineWidth = ERIS.yk ? 4 : 3; c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 4;
  const m = ustaKlavye.m >= 0 ? musteriler[ustaKlavye.m] : null;
  if (m && m.durum === "bekle") {   // müşterinin sipariş balonunun çevresi
    const bw = balonEn(m), b = G.bub, y = balonY(m);
    yuvarlakDortgen(c, m.x - bw / 2 - 5, y - b / 2 - 5, bw + 10, b + 10, b * .3); c.stroke();
  } else {
    const p = hucreMerkezi(ustaKlavye.i);
    yuvarlakDortgen(c, p.x - h / 2 + 1.5, p.y - h / 2 + 1.5, h - 3, h - 3, h * .18); c.stroke();
    c.setLineDash([5, 4]); c.lineWidth = 1.5; yuvarlakDortgen(c, p.x - h / 2 + 6, p.y - h / 2 + 6, h - 12, h - 12, h * .14); c.stroke();
  }
  c.restore();
}
function ustaKlavyeTus(e) {
  const U = usta;
  if (!U || durum !== "usta" || demo || U.bitti === "kazandi") return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const k = e.key, ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
  const hedefEl = e.target && e.target.closest ? e.target.closest("button, a, input, select, textarea") : null;
  if (ok) {
    if (U.kilitli()) return false;
    if (hedefEl) hedefEl.blur();
    if (!ustaKlavye.aktif) { ustaKlavye.aktif = true; if (secili >= 0) ustaKlavye.i = secili; ustaKlavye.m = -1; ton(700, .03, "triangle", .02); return true; }
    const [dx, dy] = ok, mus = ustaKlavyeMusteriler();
    if (ustaKlavye.m >= 0) {   // müşteri sırasında
      if (dy > 0) { ustaKlavye.m = -1; }
      else if (dx) { const j = mus.indexOf(ustaKlavye.m) + dx; if (j >= 0 && j < mus.length) ustaKlavye.m = mus[j]; }
    } else {
      const x = ustaKlavye.i % SUT, y = Math.floor(ustaKlavye.i / SUT);
      if (dy < 0 && y === 0) {   // en üst satırdan yukarı: en yakın bekleyen müşteri
        if (mus.length) { const px = hucreMerkezi(ustaKlavye.i).x; ustaKlavye.m = mus.reduce((a, s) => Math.abs(musteriler[s].x - px) < Math.abs(musteriler[a].x - px) ? s : a, mus[0]); }
      } else { const nx = sinirla(x + dx, 0, SUT - 1), ny = sinirla(y + dy, 0, SAT - 1); ustaKlavye.i = ny * SUT + nx; }
    }
    ton(660, .025, "triangle", .018);
    return true;
  }
  if (k === "Enter" || k === " ") {
    if (hedefEl || !ustaKlavye.aktif || U.kilitli()) return false;
    if (ustaKlavye.m >= 0) {   // elindekini müşteriye ver
      if (secili >= 0 && tahta[secili]) { const a = secili; secili = -1; birakUygula(a, { musteri: ustaKlavye.m }); ustaKlavye.m = -1; }
      else { const m = musteriler[ustaKlavye.m]; if (m) balon(m.takim ? t("ui.takimIstiyor", { u: takimAdi(m.takim) }) : t("ui.istiyor", { u: urunAdi(m.siparis) }), 2); }
      return true;
    }
    const i = ustaKlavye.i;
    if (secili === i) { secili = -1; ton(520, .04, "triangle", .02); }
    else if (secili >= 0 && tahta[secili]) { const a = secili; secili = -1; birakUygula(a, { hucre: i, dokun: true }); }
    else if (tahta[i]) { secili = i; urunBilgi(i); ton(620, .05, "triangle", .03); }
    return true;
  }
  if (k === "Escape" && secili >= 0 && !U.kilitli()) { secili = -1; return true; }
  if (U.kilitli()) return false;
  const kk = k.toLowerCase();
  if (kk === "z") { ustaGeriAl(); return true; }
  if (kk === "r") { ustaBastan(); return true; }
  if (kk === "h") { ustaIpucu(); return true; }
  return false;
}
// yakalama evresinde: game.js'in Esc → mola kısayolundan önce (elinde ürün varken Esc yalnız bırakır)
document.addEventListener("keydown", e => {
  if (e.target && e.target.tagName === "INPUT") return;
  if (typeof ckAcik === "function" && ckAcik()) return;
  if (["giris", "mola", "defter", "dil-liste", "ayar-menu", "usta-liste"].some(id => { const el = $(id); return el && !el.classList.contains("gizli"); })) return;
  if (ustaKlavyeTus(e)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
tuval.addEventListener("pointerdown", () => { ustaKlavye.aktif = false; ustaKlavye.m = -1; }, true);

// ---------- Kazanma, bitme, kurallar kartı ----------
function ustaKazandi() {
  const U = usta;
  if (U.kip === "gunluk" || U.kip === "misafir") { ustaKazandiOzel(U); return; }
  const d = U.dur.d, y = ustaYildizHesap(U, d), once = kayit.usta[U.no] || 0;
  U.bitti = "kazandi";
  let cay = 0;
  if (y > once) {   // en iyi yıldız kayda; her 9 usta yıldızında +1 çay molası hakkı
    kayit.usta[U.no] = y;
    const hak = Math.floor(ustaToplamYildiz() / USTA_CAY_YILDIZ);
    if (hak > kayit.ustaCay) { const ek = hak - kayit.ustaCay, o = kayit.cay; kayit.ustaCay = hak; kayit.cay = Math.min(CAY_UST, kayit.cay + ek); cay = kayit.cay - o; }
    kaydet(); if (cay) cayGoster("artti");
  }
  // Çekirdeğe (oyun kendi kaydını yazdıktan sonra): ilk çözüm normal bölüm sayılır; çözülmüş bölümü yeniden oynamak yalnız sandık/rozet denetler
  if (window.ckGecGizle) ckGecGizle();
  if (!once) {
    if (U.no % 20 === 0 && window.ckBolgeAlbum) ckBolgeAlbum(U.no);   // bölgenin hatırası (ve sokak kedisi) bölge sonu kutlamasından önce
    if (ustaRozet(U.no)) ckOlay("zorBulmaca");
    const takim = U.P.hedef.tur === "yap" ? 0 : U.P.hedef.musteri.filter(l => l.length > 1).length;
    if (takim) ckOlay("takimServis", { miktar: takim });
    ckOlay("bolumBitti", { no: U.no, yildiz: y, ipucu: U.ipucuKullandi ? 1 : 0, hamle: d });
  } else ckOlay("haritaTekrar");
  U.sonuc = { d, y, once, cay };
  ustaKazandiSon(U);
}
function ustaKazandiSon(U) {   // kutlama efekti ve kart (bütün kiplerde aynı)
  if (U.P.hedef.tur === "yap") {
    const i = U.dur.tah.findIndex(v => v >= U.P.hedef.lv);
    if (i >= 0) { const p = hucreMerkezi(i); tahta[i].pop = 1; halkaEfekt(p.x, p.y, "#ffe08a"); parcaEfekt(p.x, p.y, 26, ["#ffe08a", "#ffd04d", "#fff7d6", "#ff8fa3"], 200); }
    const s = musteriler.findIndex(m => m && m.hedef);
    if (s >= 0) { const m = musteriler[s]; yaziEfekt(m.x, balonY(m), "✓", "#9be3a0", 26); m.durum = "mutlu"; m.t = 0; musteriler[s] = null; gidenler.push(m); }
  }
  [523, 659, 784, 1047].forEach((f, k) => ton(f, .32, "sine", .05, .15 + k * .12));
  hudYaz();
  setTimeout(() => {
    if (usta === U && U.bitti === "kazandi") { ustaKartKazandi(); if (window.ckKartDene) ckKartDene({ tur: "usta", yildiz: U.sonuc ? U.sonuc.y : 0, enBuyuk: U.enBuyuk || 0 }); }   // bilgi kartı kazanma kartından sonra sıraya girer
    setTimeout(() => { if (usta === U && U.bitti === "kazandi") ckBekle(false); }, 900);   // sandık, bölge sonu, albüm, rozet kartın üstünde
  }, 1150);
}
// Günlük ve misafir kip (TASARIM § 0.2, § 2.1.3, § 2.4): kayit.usta'ya yazılmaz.
// Günlük: yalnız günün İLK çözümünde ☕ +1 (en çok 9; doluysa "çayın zaten dolu"), sayaçlar ve 7 günlük seride Ankara kedisi.
// Misafir: çay yok; bolumBitti misafir: true ile gider (rozet 22).
function ustaKazandiOzel(U) {
  const d = U.dur.d, y = ustaYildizHesap(U, d), ipucu = U.ipucuKullandi ? 1 : 0;
  U.bitti = "kazandi";
  if (window.ckGecGizle) ckGecGizle();
  const r = { d, y, once: 0, cay: 0 };
  if (U.kip === "misafir") ckOlay("bolumBitti", { no: U.no, yildiz: y, ipucu, hamle: d, misafir: true });
  else if (ckHazir && !demo) {
    const a = U.gunluk, onceVar = !!Cekicilik.gunlukSonuc(a), seriOnce = Cekicilik.seri();
    ckOlay("bolumBitti", { no: U.no, yildiz: y, ipucu, hamle: d, gunluk: a });
    r.ilk = !onceVar && !!Cekicilik.gunlukSonuc(a);   // çekirdek bu çözümü günün ilk sonucu olarak kaydetti (geçmiş gün sayılmaz)
    const sr = Cekicilik.seri();
    r.seri = r.ilk || (a === Cekicilik.bugun() && sr.bugunCozuldu) ? sr.uzunluk : 0;   // geçmiş gün (?gun=) seriye sayılmaz
    if (r.ilk) {
      if (kayit.cay < CAY_UST) { const o = kayit.cay; kayit.cay = Math.min(CAY_UST, kayit.cay + 1); r.cay = kayit.cay - o; kaydet(); cayGoster("artti"); }
      else r.cayDolu = true;
      const hg = Cekicilik.saf.haftaGunu(a), pzt = Cekicilik.saf.haftaBasi(a);
      if (hg === 6) ckOlay("cumartesi");
      if (hg >= 1 && hg <= 6 && [0, 1, 2, 3, 4, 5].every(i => !!Cekicilik.gunlukSonuc(Cekicilik.saf.gunEkle(pzt, i)))) ckOlay("tamHafta");   // Pazartesi–Cumartesi hepsi
      if (ustaRozet(U.no)) ckOlay("zorBulmaca");
      const takim = U.P.hedef.tur === "yap" ? 0 : U.P.hedef.musteri.filter(l => l.length > 1).length;
      if (takim) ckOlay("takimServis", { miktar: takim });
      if (sr.uzunluk >= 7) ckAlbum("k-pamuk");   // 7 günlük seri: Sokak Kedileri'nden Ankara kedisi
      if (seriOnce.uzunluk === 0 && sr.uzunluk === 1 && sr.enUzun >= 2) r.enUzun = sr.enUzun;   // seri koptuktan sonra yeni seri: teselli satırı
    }
  }
  U.sonuc = r;
  ustaKazandiSon(U);
}
function ustaKartGoster(tur, ust, baslik, ic, dugmeler) {
  usta.kart = tur;
  $("uk-ust").textContent = ust; $("uk-baslik").textContent = baslik; $("uk-ic").innerHTML = ic;
  const d = $("uk-dugmeler"); d.innerHTML = "";
  dugmeler.forEach(([sinif, yazi, is]) => { const b = document.createElement("button"); b.type = "button"; b.className = sinif; b.textContent = yazi; b.onclick = is; d.appendChild(b); });
  $("usta-kart").classList.remove("gizli"); $("ipucu-balon").classList.add("gizli");   // kartın düğmesinin üstünde eski balon kalmasın
  $("usta-kart").querySelector(".kart").scrollTop = 0;
}
function ustaKartKapat() { $("usta-kart").classList.add("gizli"); if (usta) usta.kart = null; }
const ustaPortreler = {};
function ustaKartKazandi(yeniden) {
  const U = usta, r = U.sonuc, P = U.P;
  const yz = [0, 1, 2].map(i => `<span class="yildiz${i < r.y ? " dolu" : ""}" style="animation-delay:${(.15 + i * .25).toFixed(2)}s">★</span>`).join("");
  const satir = [t("uk.hamleSay", { n: r.d })];
  if (r.d > P.enAz) satir.push(t("uk.enKisa", { n: P.enAz }));
  if (U.ipucuKullandi) satir.push(t("uk.ipucuNot"));
  if (r.once > r.y) satir.push(t("uk.rekor", { y: "★".repeat(r.once) }));
  const pk = P.gunluk || P.no;   // portre önbelleği: günlük bulmacanın müşterisi kalıp bölümünkünden farklıdır
  // Övgüyü Kaptan söyler (TASARIM § 1.1.5, § 4.2): ★★★'te kutlar (kanat çırpar, zıplar), sonra mutlu bakar. Çekirdek yoksa bulmacanın müşterisi söyler.
  const ov = esc(t("uk.ov" + (r.y * 7 + P.no) % 4));
  let ic = `<div class="yildizlar usta-yildizlar">${yz}</div><p class="usta-satir">${satir.map(esc).join("<br>")}</p>`;
  if (ckHazir) ic += ustaKaptanSoz(ov, "usta-replik");
  else { if (!ustaPortreler[pk]) ustaPortreler[pk] = portreCiz(U.gorunus[0]); ic += `<div class="replik usta-replik"><img class="yuz" src="${ustaPortreler[pk]}" alt=""><div class="konusma">${ov}</div></div>`; }
  // Birincil düğme tam genişlikte ve tek satırda en üstte (style.css .birincil.tam); ikinciller altında yan yana
  const dug = [];
  let baslik = t(r.y === 3 ? "uk.usta" : r.y === 2 ? "uk.aferin" : "uk.cozdun"), ust = ustaKartUst(U);
  if (U.kip === "gunluk") {
    baslik = t("ck.gunlukKazandi");
    const od = [];
    if (r.seri >= 2) od.push("🔥 " + esc(t("ck.seriOldu", { gun: ckGunSay(r.seri) })));   // "1 gün üst üste" denmez; takvim zaten gösterir
    if (r.cay) od.push("☕ " + esc(t("uk.cayOdul", { n: r.cay })));
    else if (r.cayDolu) od.push("☕ " + esc(t("ck.cayDolu")));
    ic += ustaSeriTakvim(U.gunluk);
    if (od.length) ic += `<div class="odul">${od.join("<br>")}</div>`;
    if (r.enUzun) ic += `<p class="usta-not">${esc(t("ck.yeniSeri", { gun: ckGunSay(r.enUzun) }))}</p>`;
    else if (ckHazir && !r.ilk && U.gunluk !== Cekicilik.bugun()) ic += `<p class="usta-not">${esc(Cekicilik.metin("gecmisGun"))}</p>`;   // geçmiş gün: seriye sayılmadığını söyler
    dug.push(["birincil tam", t("ck.tamam"), () => anaMenu()]);
    if (ckHazir) dug.push(["ikincil", "📤 " + t("ck.sonucPaylas"), () => { sesBaslat(); Cekicilik.gunlukPaylas(U.gunluk); }]);
    dug.push(["ikincil", "⟲ " + t("ui.bastanKisa"), () => ustaBastan()]);
  } else if (U.kip === "misafir") {
    baslik = t("ck.misafirBaslik");
    ic += `<p class="usta-not">${esc(t("ck.misafirNot"))}</p>`;
    dug.push(["birincil tam", t("ck.kendiBulmacam") + " ▶", () => ustaBaslat(ustaSiradaki())]);
    dug.push(["ikincil", "⟲ " + t("ui.bastanKisa"), () => ustaBastan()]);
  } else {
    const top = ustaToplamYildiz(), kalan = USTA_CAY_YILDIZ - top % USTA_CAY_YILDIZ, ckSatir = window.ckSandikSatir ? ckSandikSatir() : "";
    ic += `<div class="odul">${r.cay ? "☕ " + esc(t("uk.cayOdul", { n: r.cay })) + "<br>" : ""}<small>★ ${top} · ${esc(t("ui.ustaCayKalan", { n: kalan }))}</small>${ckSatir ? `<small class="uk-sandik">${ckSatir}</small>` : ""}</div>`;
    if (P.no < USTA_SAYI) dug.push(["birincil tam", t("uk.sonraki") + " ▶", () => ustaBaslat(P.no + 1)]);
    else if (ckHazir) dug.push(["birincil tam", "🗺️ " + t("ck.harita"), () => { ustaKartKapat(); Cekicilik.ac("harita"); }]);
    else dug.push(["birincil tam", "🧩 " + t("ui.bulmacalar"), () => ustaListeAc()]);
    dug.push(["ikincil", "⟲ " + t("ui.bastanKisa"), () => ustaBastan()]);
    if (ckHazir) dug.push(["ikincil", "👫 " + t("ck.gonder"), () => { sesBaslat(); Cekicilik.bolumPaylas(P.no); }]);   // arkadaşa bağlantı: ?bolum=N
    const rz = ustaRozet(P.no); if (rz) ust += " · " + rz.yazi;
  }
  ustaKartGoster("kazandi", ust, baslik, ic, dug);
  ustaKaptanKoy(r.y === 3 && !yeniden ? "kutla" : "mutlu", r.y === 3 && !yeniden ? "mutlu" : null, !yeniden);
  if (!yeniden) [0, 1, 2].forEach(i => { if (i < r.y) ton(660 + i * 220, .3, "sine", .05, .15 + i * .25); });
}
// Kaptan kartta konuşur (çekicilik aşama 4): solda canlı maskot tuvali (64 px), sağda balon. Az harekette tuval sabit durur.
function ustaKaptanSoz(metin, sinif) {
  return `<div class="replik kaptan-replik ${sinif || ""}"><span class="kaptan-yer" data-kaptan aria-hidden="true"></span>`
    + `<div class="konusma"><b>${esc(t("ck.maskotAd"))}</b>${metin}</div></div>`;
}
function ustaKaptanKoy(ifade, sonra, sesli) {
  if (!ckHazir) return;
  const yer = document.querySelector("#uk-ic [data-kaptan]"); if (!yer) return;
  try {
    const mk = Cekicilik.maskot(64, ifade); yer.innerHTML = ""; yer.appendChild(mk);
    if (sonra) setTimeout(() => { try { Cekicilik.maskotIfade(mk, sonra); } catch (e) {} }, 1800);
    if (sesli && window.kaptanSesi) kaptanSesi(.45);
  } catch (e) {}
}
function ustaKartBitti() {
  const U = usta;
  ustaKartGoster("bitti", ustaKartUst(U), t(U.bitti === "hamle" ? "uk.hamleBitti" : "uk.takildi"), `<p class="usta-satir">${esc(t("uk.bittiAlt"))}</p>`,
    [["ikincil", "↩ " + t("ui.geriAl"), () => ustaGeriAl()], ["birincil", "⟲ " + t("ui.bastanKisa"), () => ustaBastan()]]);
}
// Kural kartı: üstte üç resimli panel (birleştir · yan kare · hedef; TASARIM § 3.6.1), altında kuralların yazısı.
// Fare ya da dokunmatik dışı (klavyeli) ekranda klavye satırı da görünür.
function ustaKartKural() {
  const k = [["👆", "uk.k1"], ["🔥", "uk.k2"], ["🎯", "uk.k3"], ["↩", "uk.k4"]];
  if (ustaKlavyeVar()) k.push(["⌨️", "sk.klavye"]);
  const panel = (tur, a) => `<figure class="uk-panel"><canvas data-panel="${tur}" aria-hidden="true"></canvas><figcaption>${esc(t(a))}</figcaption></figure>`;
  ustaKartGoster("kural", "🧩 " + t("ui.usta"), t("uk.kuralBaslik"),
    (ckHazir ? ustaKaptanSoz(esc(t("ak.kural")), "kural-kaptan") : "") +   // rehber Kaptan öğreticide konuşur (TASARIM § 4.2)
    `<div class="uk-paneller">${panel("birles", "sk.p1")}${panel("yan", "sk.p2")}${panel("hedef", "sk.p3")}</div>` +
    `<ul class="usta-kurallar">${k.map(([i, a]) => `<li><span class="i">${i}</span><span>${esc(t(a))}</span></li>`).join("")}</ul>`,
    [["birincil", t("uk.basla"), () => { kayit.ipucu.usta = true; kaydet(); ustaKartKapat(); ustaGiris(); }]]);
  ustaKaptanKoy("mutlu", "bekle", true);
  ustaPanelleriCiz();
}
// Yeni mekanik kartı: günlükte görülmemiş mekanik çıkınca ve mekaniğin tanıtım bulmacasında (11, 21, 41, 61, 81; ilk kez) bulmaca
// başlamadan önce; her mekaniğin tek panelli resmi (TASARIM § 3.6.1). Herkes yine aynı bulmacayı çözer (§ 2.1.1).
const USTA_MEK_SIMGE = { ver: "🙋", takim: "🥯🥐", ikiMusteri: "👥", takim3: "🥯🥐🥨", saray: "👑" };
const ustaMekGorulen = {};   // bu oturumda kartı görülen mekanik (kayda yazılmaz; bulmaca çözülünce zaten "yeni" sayılmaz)
function ustaKartYeniMek(mek) {
  usta.yeniMek = mek;
  ustaKartGoster("yeniMek", ustaKartUst(usta), t("ck.yeniKural"),
    (ckHazir ? ustaKaptanSoz(esc(t("ak.yeniKural")), "kural-kaptan") : "") +   // Kaptan yeni kuralı tanıtır
    `<ul class="usta-kurallar mek">${mek.map(m => `<li><canvas class="uk-mek-panel" data-panel="${m}" aria-hidden="true"></canvas><span class="mek-yazi"><span class="i" aria-hidden="true">${USTA_MEK_SIMGE[m] || "✨"}</span> ${esc(t("ck.mek." + m))}</span></li>`).join("")}</ul>`,
    [["birincil", t("uk.basla"), () => { if (usta) { usta.mekGordu = true; mek.forEach(m => ustaMekGorulen[m] = true); } ustaKartKapat(); ustaGiris(); }]]);
  ustaKaptanKoy("saskin", "mutlu", true);
  ustaPanelleriCiz();
}

// ---------- Resimli paneller (kural kartı ve yeni mekanik kartı) ----------
// Mantıksal kutu: küçük panel 92 × 96, mekanik paneli 280 × 96; tuvalin boyuna göre ölçeklenir ve ortalanır.
// Renk tek başına bilgi taşımaz: yasak yön ✗, hazır ✓, okların biçimi ve sıra numaraları resimde de var.
function ustaPanelleriCiz() {
  requestAnimationFrame(() => document.querySelectorAll("#uk-ic canvas[data-panel]").forEach(cv => {
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    const d = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    const c = cv.getContext("2d"), tur = cv.dataset.panel, kucuk = ["birles", "yan", "hedef"].includes(tur), LW = kucuk ? 92 : 280, LH = 96;
    const s = Math.min(r.width / LW, r.height / LH);
    c.setTransform(d * s, 0, 0, d * s, d * (r.width - LW * s) / 2, d * (r.height - LH * s) / 2);
    try { ustaPanel(c, tur); } catch (e) {}
  }));
}
function ustaPanelOk(c, x1, y1, x2, y2, renk) {   // kalın, ucu üçgen ok
  const a = Math.atan2(y2 - y1, x2 - x1), u = 7;
  c.strokeStyle = renk || "#f6c453"; c.fillStyle = renk || "#f6c453"; c.lineWidth = 3.2; c.lineCap = "round";
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * u * .8, y2 - Math.sin(a) * u * .8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - .5) * u * 1.4, y2 - Math.sin(a - .5) * u * 1.4); c.lineTo(x2 - Math.cos(a + .5) * u * 1.4, y2 - Math.sin(a + .5) * u * 1.4); c.closePath(); c.fill();
}
function ustaPanelKare(c, x, y, b, bos) {   // tahta karesi
  c.fillStyle = bos ? "rgba(246,226,196,.55)" : "#f6e2c4"; yuvarlakDortgen(c, x - b / 2, y - b / 2, b, b, b * .18); c.fill();
  c.strokeStyle = ERIS.yk ? "#fff" : "rgba(120,70,30,.35)"; c.lineWidth = ERIS.yk ? 1.6 : 1; c.stroke();
}
function ustaPanelIsaret(c, x, y, r, tur) {   // ✓ (yeşil daire) ya da ✗ (mercan daire) — biçim de farklı
  c.fillStyle = tur === "evet" ? "#5fcf80" : "#ff7a6b"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = "#2a1810"; c.lineWidth = Math.max(2, r * .28); c.lineCap = "round"; c.beginPath();
  if (tur === "evet") { c.moveTo(x - r * .45, y + r * .02); c.lineTo(x - r * .1, y + r * .38); c.lineTo(x + r * .5, y - r * .35); }
  else { c.moveTo(x - r * .38, y - r * .38); c.lineTo(x + r * .38, y + r * .38); c.moveTo(x + r * .38, y - r * .38); c.lineTo(x - r * .38, y + r * .38); }
  c.stroke();
}
function ustaPanelBalon(c, x, y, lvs) {   // sipariş balonu (içinde bir ya da birkaç ürün)
  const n = lvs.length, bw = 22 + n * 18, bh = 28;
  c.fillStyle = "#fffdf7"; yuvarlakDortgen(c, x - bw / 2, y - bh / 2, bw, bh, 9); c.fill();
  c.beginPath(); c.moveTo(x - 5, y + bh / 2 - 1); c.lineTo(x, y + bh / 2 + 6); c.lineTo(x + 5, y + bh / 2 - 1); c.fill();
  lvs.forEach((lv, i) => urunCiz(c, lv, x + (i - (n - 1) / 2) * 19, y, 22));
}
function ustaPanelKisi(c, x, y, boy, tohum, ruh) { kisiCiz(c, rastgeleGorunus(rastgele(tohum)), x, y, boy, ruh || "bekle", 0, null); }
function ustaPanel(c, tur) {
  const ALTIN = "#f6c453";
  if (tur === "birles") {   // iki simit → açma
    ustaPanelKare(c, 25, 24, 28); ustaPanelKare(c, 67, 24, 28); urunCiz(c, 2, 25, 24, 25); urunCiz(c, 2, 67, 24, 25);
    c.fillStyle = "#fff4e2"; c.font = `900 15px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("+", 46, 24);
    ustaPanelOk(c, 46, 42, 46, 56, ALTIN);
    ustaPanelKare(c, 46, 76, 34); urunCiz(c, 3, 46, 76, 31);
  } else if (tur === "yan") {   // ortadaki simit yalnız dört yan kareye gider, çapraza gidemez
    const b = 26, x0 = 46, y0 = 48;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) ustaPanelKare(c, x0 + i * (b + 3), y0 + j * (b + 3), b, !(i === 0 && j === 0));
    urunCiz(c, 2, x0, y0, 23);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => ustaPanelOk(c, x0 + i * 9, y0 + j * 9, x0 + i * (b + 3) * .98, y0 + j * (b + 3) * .98, ALTIN));
    [[1, 1], [-1, -1]].forEach(([i, j]) => ustaPanelIsaret(c, x0 + i * (b + 3), y0 + j * (b + 3), 7.5, "hayir"));
  } else if (tur === "hedef") {   // 🎯 hedef çipi (poğaça) → ✓
    c.fillStyle = "rgba(0,0,0,.3)"; yuvarlakDortgen(c, 12, 10, 68, 34, 17); c.fill();
    c.strokeStyle = ALTIN; c.lineWidth = 2; c.stroke();
    c.font = `20px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("🎯", 30, 28);
    urunCiz(c, 4, 58, 27, 28);
    ustaPanelOk(c, 46, 50, 46, 62, ALTIN);
    ustaPanelIsaret(c, 46, 78, 13, "evet");
  } else if (tur === "ver") {   // tahtadaki simit → simit isteyen müşteri → mutlu
    ustaPanelKare(c, 46, 60, 40); urunCiz(c, 2, 46, 60, 36);
    ustaPanelOk(c, 74, 60, 128, 60, ALTIN);
    ustaPanelKisi(c, 170, 92, 64, 3, "bekle"); ustaPanelBalon(c, 170, 20, [2]);
    ustaPanelOk(c, 204, 60, 226, 60, "rgba(255,244,226,.6)");
    ustaPanelKisi(c, 252, 92, 64, 3, "mutlu");
  } else if (tur === "takim") {   // iki parça kesik çizgiyle bir takım → müşteri
    c.strokeStyle = "#fff4e2"; c.lineWidth = 2; c.setLineDash([5, 4]); yuvarlakDortgen(c, 16, 34, 100, 52, 12); c.stroke(); c.setLineDash([]);
    ustaPanelKare(c, 42, 60, 38); ustaPanelKare(c, 90, 60, 38); urunCiz(c, 2, 42, 60, 34); urunCiz(c, 3, 90, 60, 34);
    ustaPanelOk(c, 124, 60, 170, 60, ALTIN);
    ustaPanelKisi(c, 222, 92, 64, 8, "mutlu"); ustaPanelBalon(c, 222, 20, [2, 3]);
  } else if (tur === "ikiMusteri") {   // iki müşteri: hangisi önce? (1 · 2 sırası senin planın)
    ustaPanelKisi(c, 70, 92, 62, 11, "bekle"); ustaPanelBalon(c, 70, 20, [2]);
    ustaPanelKisi(c, 210, 92, 62, 23, "bekle"); ustaPanelBalon(c, 210, 20, [4]);
    c.fillStyle = "#fff4e2"; c.font = `900 30px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 140, 52);
    [[70, "1"], [210, "2"]].forEach(([x, n]) => { c.fillStyle = "#8a4b1b"; c.beginPath(); c.arc(x + 30, 46, 10, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.font = `900 13px ${KART_FONT}`; c.fillText(n, x + 30, 46.5); });
  } else if (tur === "takim3") {   // üç parça: sürüklenen açmaya en yakın simit ve susam okla katılır
    const b = 32;
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].forEach(([i, j]) => ustaPanelKare(c, 30 + i * (b + 4), 32 + j * (b + 4), b, true));
    urunCiz(c, 3, 30 + (b + 4), 32 + (b + 4), 28); urunCiz(c, 2, 30, 32 + (b + 4), 28); urunCiz(c, 1, 30 + (b + 4), 32, 28); urunCiz(c, 2, 30 + 2 * (b + 4), 32, 24);
    c.strokeStyle = ALTIN; c.lineWidth = 2.6; c.setLineDash([4, 3]);
    c.beginPath(); c.moveTo(30 + 10, 32 + (b + 4)); c.lineTo(30 + (b + 4) - 14, 32 + (b + 4)); c.moveTo(30 + (b + 4), 32 + 12); c.lineTo(30 + (b + 4), 32 + (b + 4) - 14); c.stroke(); c.setLineDash([]);
    ustaPanelOk(c, 150, 60, 186, 60, ALTIN);
    ustaPanelKisi(c, 234, 92, 64, 31, "mutlu"); ustaPanelBalon(c, 234, 20, [1, 2, 3]);
  } else if (tur === "saray") {   // 64 susam = saray tepsisi (altı kez iki katına)
    c.fillStyle = "#fff4e2"; c.font = `900 26px ${KART_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("64 ×", 58, 50);
    urunCiz(c, 1, 112, 50, 40);
    c.font = `900 26px ${KART_FONT}`; c.fillText("=", 152, 50);
    urunCiz(c, 7, 214, 50, 78);
  }
}

// ---------- Bulmaca listesi ----------
// 1000 bulmaca 20'lik sayfalarda. Liste açılınca oynanan bulmacanın ya da açık son bölümün (çözülen en büyük bulmacanın
// bir sonrakinin) sayfası gelir. « » 100 bulmaca, ‹ › bir sayfa atlar; ortadaki aralığa dokununca açık son bölüme döner.
let ustaSayfa = 0;
const ustaSayfaSay = () => Math.ceil(USTA_SAYI / USTA_SAYFA);
const ustaSiradaki = () => Math.min(USTA_SAYI, ustaEnBuyuk() + 1);   // açık son bölüm
const ustaSayfaAralik = s => (s * USTA_SAYFA + 1) + "–" + Math.min(USTA_SAYI, (s + 1) * USTA_SAYFA);
function ustaListeCiz() {
  $("ul-baslik").textContent = t("ui.usta");
  $("ul-alt").textContent = t("ui.ustaAlt");
  const top = ustaToplamYildiz(), kalan = USTA_CAY_YILDIZ - top % USTA_CAY_YILDIZ;
  $("ul-ozet").innerHTML = `<span>★ ${top} / ${USTA_SAYI * 3}</span><span>☕ ${esc(t("ui.ustaCayKalan", { n: kalan }))}</span>`;
  const ss = ustaSayfaSay(); ustaSayfa = sinirla(ustaSayfa, 0, ss - 1);
  const bas = ustaSayfa * USTA_SAYFA + 1, son = Math.min(USTA_SAYI, bas + USTA_SAYFA - 1);
  const siradaki = kayit.usta[ustaSiradaki()] ? 0 : ustaSiradaki();
  let h = "";
  for (let no = bas; no <= son; no++) {
    const y = kayit.usta[no] || 0, acik = ustaAcik(no), rz = ustaRozet(no);
    h += `<button type="button" class="ub${y ? " cozuldu" : ""}${acik ? "" : " kilit"}${rz ? " zor-kart" + (rz.cok ? " cok" : "") : ""}${no === siradaki ? " siradaki" : ""}${usta && usta.no === no ? " simdiki" : ""}" data-no="${no}" aria-label="${esc(t("ui.bulmacaNo", { n: no }))}${y ? " " + "★".repeat(y) : ""}${rz ? " · " + esc(rz.yazi) : ""}">`
      + `<b>${acik ? no : "🔒"}</b><small>${acik ? "★".repeat(y) + "<i>" + "★".repeat(3 - y) + "</i>" : no}</small>`
      + (rz ? `<em class="ub-zor${rz.cok ? " cok" : ""}" aria-hidden="true">${rz.cok ? "⚡⚡" : "⚡"}</em>` : "") + `</button>`;
  }
  $("ul-izgara").innerHTML = h;
  $("ul-aralik").textContent = bas + "–" + son;
  $("ul-aralik").setAttribute("aria-label", bas + "–" + son + " / " + USTA_SAYI);
  $("ul-sayfa").querySelectorAll("button[data-git]").forEach(b => {
    const g = +b.dataset.git, hedef = sinirla(ustaSayfa + g, 0, ss - 1);
    b.disabled = hedef === ustaSayfa; b.setAttribute("aria-label", ustaSayfaAralik(hedef));
  });
  const d = $("ul-dugmeler"); d.innerHTML = "";
  const dugme = (sinif, yazi, is) => { const b = document.createElement("button"); b.type = "button"; b.className = sinif; b.textContent = yazi; b.onclick = is; d.appendChild(b); };
  if (usta) { dugme("ikincil", "🏠 " + t("ui.anaMenu"), () => anaMenu()); dugme("birincil", t("ui.devam"), () => ustaListeKapat()); }
  else dugme("birincil", t("ui.kapat"), () => ustaListeKapat());
}
function ustaSayfaGit(s) {
  const yeni = sinirla(s, 0, ustaSayfaSay() - 1);
  if (yeni === ustaSayfa) return;
  ustaSayfa = yeni; ustaListeCiz(); ton(520, .05, "triangle", .03);
}
function ustaListeAc() {
  ustaSayfa = Math.floor(((usta ? usta.no : ustaSiradaki()) - 1) / USTA_SAYFA);   // açık son bölüme kendiliğinden git
  ustaListeCiz();
  if (usta) { ustaKartKapat(); tut = null; secili = -1; }
  $("usta-liste").classList.remove("gizli");
  const s = $("ul-izgara").querySelector(".simdiki") || $("ul-izgara").querySelector(".siradaki");
  if (s) s.scrollIntoView({ block: "nearest" });
  if (!usta) ustaOnceden(ustaSiradaki());   // büyük olasılıkla açılacak bulmaca beklemeden hazır olsun
}
function ustaListeKapat() {
  $("usta-liste").classList.add("gizli");
  if (usta && usta.bitti === "kazandi") ustaKartKazandi(true);
  else if (usta && usta.bitti) ustaKartBitti();
}
// game.js çağırır: ana menüye dönerken (girisSahne)
function ustaSifirla() {
  usta = null;
  if (window.ckGecGizle) ckGecGizle();
  $("uygulama").classList.remove("usta-mod");
  ["usta-kart", "usta-liste"].forEach(id => $(id).classList.add("gizli"));
}
// game.js çağırır: oyun ortasında dil değişince
function ustaDilYenile() {
  if (!$("usta-liste").classList.contains("gizli")) ustaListeCiz();
  if (usta && usta.kart && !$("usta-kart").classList.contains("gizli")) {
    if (usta.kart === "kazandi") ustaKartKazandi(true); else if (usta.kart === "bitti") ustaKartBitti(); else if (usta.kart === "yeniMek") ustaKartYeniMek(usta.yeniMek); else ustaKartKural();
  }
}

(function ustaArayuzKur() {
  const u = $("uygulama");
  const liste = document.createElement("div"); liste.id = "usta-liste"; liste.className = "katman gizli";
  liste.innerHTML = `<div class="kart usta-liste-kart"><h2>🧩 <span id="ul-baslik"></span></h2><p id="ul-alt" class="usta-alt"></p>
    <div id="ul-ozet" class="usta-ozet"></div>
    <div id="ul-sayfa" class="usta-sayfa" dir="ltr"><button type="button" data-git="-5">«</button><button type="button" data-git="-1">‹</button>
      <button type="button" id="ul-aralik" class="usta-aralik"></button><button type="button" data-git="1">›</button><button type="button" data-git="5">»</button></div>
    <div id="ul-izgara"></div><div id="ul-dugmeler" class="kart-dugmeler"></div></div>`;
  const kart = document.createElement("div"); kart.id = "usta-kart"; kart.className = "katman gizli";
  kart.innerHTML = `<div class="kart usta-kart"><div id="uk-ust" class="kart-ust"></div><h2 id="uk-baslik"></h2><div id="uk-ic"></div><div id="uk-dugmeler" class="kart-dugmeler"></div></div>`;
  u.appendChild(liste); u.appendChild(kart);
  $("ul-izgara").addEventListener("click", e => {
    const b = e.target.closest("button[data-no]"); if (!b) return;
    const no = +b.dataset.no;
    if (!ustaAcik(no)) { sesHata(); balon(t("uk.kilit"), 2); return; }
    sesBaslat(); ustaBaslat(no);
  });
  $("ul-sayfa").addEventListener("click", e => {   // sayfa çubuğu: ‹ › bir sayfa, « » beş sayfa (100 bulmaca), aralık: açık son bölüm
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.id === "ul-aralik") ustaSayfaGit(Math.floor(((usta ? usta.no : ustaSiradaki()) - 1) / USTA_SAYFA));
    else ustaSayfaGit(ustaSayfa + +b.dataset.git);
  });
  liste.addEventListener("click", e => { if (e.target === liste) ustaListeKapat(); });
  const bagla = (id, is) => { const e = $(id); if (e) e.onclick = is; };   // eski önbellekten gelen index.html'de düğme olmayabilir
  bagla("b-usta", () => { sesBaslat(); ustaBaslat(ustaSiradaki()); });   // ana ekrandaki usta kartı: sıradaki bulmaca (liste yerine harita var)
  bagla("b-geri-al", () => ustaGeriAl());
  bagla("b-usta-bastan", () => ustaBastan());
  bagla("b-usta-liste", () => ustaListeAc());
  document.addEventListener("keydown", e => {
    if (e.target && e.target.tagName === "INPUT") return;
    if (ckAcik()) return;   // çekirdeğin sayfası/penceresi açıkken kısayollar susar
    if (!$("usta-liste").classList.contains("gizli") && (e.key === "PageUp" || e.key === "PageDown")) {   // listede sayfa çevir
      e.preventDefault(); ustaSayfaGit(ustaSayfa + (e.key === "PageDown" ? 1 : -1)); return;
    }
    if (!usta) { if (e.key === "Escape" && !$("usta-liste").classList.contains("gizli")) ustaListeKapat(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); ustaGeriAl(); }
    else if (e.key === "Escape" && !$("usta-liste").classList.contains("gizli")) ustaListeKapat();   // liste kapalıyken Esc molayı açar (game.js)
  });
})();
