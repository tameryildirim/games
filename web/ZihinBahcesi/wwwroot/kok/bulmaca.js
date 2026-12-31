"use strict";
// Kök · Bulmaca katmanı — "Önce düşün, sonra dene"
// Sıralı su cepleri, sınırlı dal hakkı (kalem kaldırmadan çiz) ve saklı su.
// Her bölüm türü çözümü garanti eden bir üretici ve oyunun kendi kurallarıyla (adimEngeli) çalışan bir doğrulayıcıyla gelir:
// üretici bir çözüm rotası kurar, doğrulayıcı bu rotayı oyunun kurallarıyla oynatır; sığmayan bölüm hiç oyuncuya gelmez.
// Bu dosya zorluk.js'ten sonra, game.js'ten önce yüklenir; işlevler game.js sabitlerini (W, H, YUZEY, ADIM, TOHUM, YAKALAMA) yalnız çağrıldıklarında kullanır.

// ---------- Bölüm türü ve zorluk ----------
// Zorluk ortak motordan gelir (zorluk.js, bu dosyadan önce yüklenir): bölüm numarası → z (0–1, testere dişli eğri),
// tür (yeni | nefes | normal | zor | cokZor) ve açılmış mekanikler. Aynı numara hep aynı bölümdür.
// Mekanikler tanıtım sırasıyla: 11 sıralı · 21 tek çizgi · 41 iki dal · 61 bir saklı su · 81 sıralı + iki dal · 111 iki saklı su.
// İlk 10 bölüm yalnız temel oyundur (kök, su, taş); solucan, gübre ve kil z büyüdükçe parametreyle girer.
const MEKANIKLER = ["sirali", "tekCizgi", "ikiDal", "sakli1", "siraliDal", "sakli2"];

// sirali: cepler 1, 2, 3 sırasıyla içilir · dalHakki: en çok kaç çizgi (0 = sınırsız) · gizli: saklı su sayısı
// z / zorluk: motorun zorluğu ve bölüm türü (rozet için) · mek: bu bölümde kullanılan mekanikler · ayar: z'den türeyen parametreler
function bolumTuru(no) {
  const bi = ZORLUK.bilgi(no, MEKANIKLER);
  const secilen = bi.yeni ? [bi.yeni] : ZORLUK.sec(bi, 2);   // tanıtım bölümü yalnız yeni mekanikle gelir (en kolayı)
  const tur = { sirali: false, dalHakki: 0, gizli: 0, z: bi.z, zorluk: bi.tur, mek: [] };
  for (const m of secilen) {   // seçim sırasıyla (tanıtım dişinde en yeni mekanik başta): sığmayan birleşim atlanır
    const dal = m === "tekCizgi" ? 1 : m === "ikiDal" || m === "siraliDal" ? 2 : 0;
    const sakli = m === "sakli1" ? 1 : m === "sakli2" ? 2 : 0;
    const sira = m === "sirali" || m === "siraliDal";
    // desteklenmeyen birleşimler: saklı su yalnız serbest dallı ve sırasız bölümde (dal hakkıyla keşif yapılamaz,
    // sırası gelmemiş saklı cep görünmez bir taş olurdu) · tek çizgi ile iki dal aynı bölümde olmaz
    if (sakli && (tur.sirali || tur.dalHakki)) continue;
    if ((sira || dal) && tur.gizli) continue;
    if (dal && tur.dalHakki && dal !== tur.dalHakki) continue;
    if (sira) tur.sirali = true;
    if (dal) tur.dalHakki = dal;
    if (sakli) tur.gizli = Math.max(tur.gizli, sakli);
    tur.mek.push(m);
  }
  tur.ayar = bolumAyar(tur);
  return tur;
}

// z'den bölüm parametreleri.
// z ≤ .5: bugünkü 1–20. bölümlerin eğrisi; e = eski bölüm karşılığı (z .25 ≈ eski 10. bölüm, z .5 ≈ eski 20. bölüm = eski tavan).
// z > .5: bugünün ötesi (u 0–1): daha çok cep, taş ve kil, daha sıkı bütçe ve süre, saklı suda gizlenen nem ipuçları.
function bolumAyar(tur) {
  const z = tur.z || 0, e = Math.min(z, .5) * 40, u = Math.max(0, z - .5) / .5, B = ZORLUK.basamak;
  const a = {};
  if (tur.dalHakki === 2) a.su = 4;                                          // iki dal: her kolda iki cep
  else if (tur.dalHakki === 1) a.su = B(z, [[0, 3], [.42, 4], [.72, 5]]);    // tek çizgi: daha uzun rota
  else if (tur.sirali) a.su = B(z, [[0, 3], [.42, 4], [.64, 5], [.86, 6]]);
  else {
    a.su = Math.min(1 + Math.floor((e + 1) / 3), 4) + B(u, [[0, 0], [.25, 1], [.65, 2]]);
    if (tur.gizli) a.su = Math.max(a.su, tur.gizli === 2 ? 4 : 2);            // iki saklı su aynı satır ya da sütunda bir çift ister
  }
  a.tas = Math.min(3 + Math.floor(e * 0.9), 15) + Math.round(7 * u);
  a.kil = (e >= 6 ? Math.min(1 + Math.floor((e - 6) / 4), 4) : 0) + Math.round(3 * u);
  a.gubre = e >= 10 ? 2 : e >= 4 ? 1 : 0;
  a.solucan = e >= 8 ? 2 : e >= 3 ? 1 : 0;
  a.katsayi = sinirla(1.75 - e * 0.025, 1.3, 1.75);                           // klasik bütçe: bağlantı ağacı × katsayı + 90 + kil × 70
  a.klasikTavan = u > 0 ? 1.9 - 0.72 * u : Infinity;                          // bugünün ötesi: en çok çözüm × tavan + 30 (z 1'de 1,18)
  a.siraliPay = sinirla(1.32 - (e - 8) * 0.005, 1.16, 1.32) - 0.14 * u;      // sıralı: çözüm × pay + ek (z 1'de 1,12 + 20)
  a.siraliEk = 30 - 10 * u;
  a.cizgiPay = sinirla(1.2 - (e - 12) * 0.002, 1.12, 1.2) - 0.124 * u;       // tek çizgi / iki dal (z 1'de 1,06 + 12)
  a.cizgiEk = 20 - 8 * u;
  a.surePay = u > 0 ? 1 - 0.2 * u : sinirla(1.6 - e * 0.03, 1.0, 1.6);       // süre = 6 sn + uzunluk / 40 × pay
  a.ipucuSakla = tur.gizli ? B(u, [[0, 0], [.2, 1], [.55, 2], [.85, 3]]) : 0;  // saklı su: tek çözümü bozmadan "?" olan nem sayısı
  return a;
}

function karistir(l, r) {
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
// Süre: gereken kök uzunluğuna göre; zorluk arttıkça pay azalır (game.js'teki klasik formülün aynısı; pay bolumAyar'dan)
function sureHesapla(pay, uzunluk, ust) {
  return Math.round(sinirla(6 + uzunluk / 40 * pay, 10, ust));
}

// ---------- Doğrulayıcı ----------
// Çizgiyi parmak gibi 2 birim aralıklarla örnekler (örnek oynanıştaki gibi)
function yolOrnekle(cizgi) {
  const l = [{ x: cizgi[0].x, y: cizgi[0].y }];
  for (let i = 1; i < cizgi.length; i++) {
    const a = cizgi[i - 1], c = cizgi[i], n = Math.max(1, Math.ceil(uzak(a, c) / 2));
    for (let k = 1; k <= n; k++) l.push({ x: a.x + (c.x - a.x) * k / n, y: a.y + (c.y - a.y) * k / n });
  }
  return l;
}

// Rotayı (çizgi listesi; her çizginin ilk noktası parmağın dokunduğu yer) oyunun kurallarıyla, oyun durumuna dokunmadan oynatır.
// Engelle karşılaşan rota geçersizdir. Solucan bütçesi hesaba katılmaz (doğrulama oyuncudan daha az bütçeyle yapılır).
function rotaOyna(b, rota) {
  const kok = { x: TOHUM.x, y: TOHUM.y, d: 0 };
  const tum = [kok], parcalar = [], dallarS = [], dolu = new Set();
  let harcanan = 0, engel = null;
  const sirali = !!(b.tur && b.tur.sirali);
  const siradaki = () => { let m = Infinity; for (const s of b.sular) if (s.sira && !dolu.has(s) && s.sira < m) m = s.sira; return m; };
  const kilitli = sirali ? s => !!s.sira && !dolu.has(s) && s.sira !== siradaki() : null;
  for (const cizgi of rota) {
    if (b.dalHakki && dallarS.length >= b.dalHakki) { engel = "dal"; break; }
    if (harcanan >= b.butce - 1) { engel = "butce"; break; }
    const son = dallarS.length ? dallarS[dallarS.length - 1].at(-1) : null;
    const bas = enYakinKok(tum, son, cizgi[0]);
    if (!bas) { engel = "baslangic"; break; }
    const dal = [bas]; dallarS.push(dal);
    let uc = bas;
    for (const h0 of yolOrnekle(cizgi)) {
      const hedef = h0.y < uc.y ? { x: h0.x, y: uc.y } : h0;      // kök yukarı büyümez
      let m = uzak(uc, hedef);
      while (m >= ADIM) {
        const yeni = { x: uc.x + (hedef.x - uc.x) / m * ADIM, y: uc.y + (hedef.y - uc.y) / m * ADIM, d: uc.d + ADIM };
        const e = adimEngeli(b, uc, yeni, parcalar, bas, harcanan, kilitli);
        if (e.engel) { engel = e.engel; break; }
        dal.push(yeni); parcalar.push([uc, yeni]); tum.push(yeni);
        harcanan += e.maliyet; uc = yeni; m = uzak(uc, hedef);
        for (const s of b.sular) if (!dolu.has(s) && !(kilitli && kilitli(s)) && uzak(s, yeni) < s.r + 2) dolu.add(s);
      }
      if (engel) break;
    }
    if (dal.length < 2) dallarS.pop();
    if (engel) break;
  }
  return {
    tamam: !engel && dolu.size === b.sular.length, engel, dolu, harcanan, noktalar: tum, parcalar,
    sonUc: dallarS.length ? dallarS[dallarS.length - 1].at(-1) : null, dalSayi: dallarS.length, siradaki: siradaki(),
  };
}

// ---------- Yol bulucu (ızgara, Dijkstra) ----------
const IZ = 10;                                                    // ızgara adımı (dünya birimi)
const KOMSU = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2]];   // yukarı yok
const BOS_LISTE = [];

function Yigin() { this.d = []; this.o = []; }
Yigin.prototype.boyut = function () { return this.d.length; };
Yigin.prototype.ekle = function (deger, oncelik) {
  const d = this.d, o = this.o; let i = d.length; d.push(deger); o.push(oncelik);
  while (i > 0) { const u = (i - 1) >> 1; if (o[u] <= oncelik) break; d[i] = d[u]; o[i] = o[u]; i = u; }
  d[i] = deger; o[i] = oncelik;
};
Yigin.prototype.al = function () {
  const d = this.d, o = this.o, ilk = [d[0], o[0]], sd = d.pop(), so = o.pop();
  if (d.length) {
    let i = 0; const n = d.length;
    while (true) {
      let k = 2 * i + 1; if (k >= n) break;
      if (k + 1 < n && o[k + 1] < o[k]) k++;
      if (o[k] >= so) break;
      d[i] = d[k]; o[i] = o[k]; i = k;
    }
    d[i] = sd; o[i] = so;
  }
  return ilk;
};

function izgaraKur(b) {
  const gw = Math.ceil(W / IZ), gh = Math.ceil(H / IZ), n = gw * gh;
  const engel = new Uint8Array(n), carpan = new Float32Array(n);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x, p = { x: x * IZ + IZ / 2, y: y * IZ + IZ / 2 };
    carpan[i] = kildeMi(p, b) ? 3 : 1;
    if (p.y < YUZEY + 8 || p.x < 8 || p.x > W - 8 || p.y > H - 8) engel[i] = 1;
    else if (b.taslar.some(t => uzak(t, p) < t.r * 0.95 + 7)) engel[i] = 1;
  }
  return { gw, gh, n, engel, carpan };
}
const hucreMerkez = (iz, i) => ({ x: (i % iz.gw) * IZ + IZ / 2, y: ((i / iz.gw) | 0) * IZ + IZ / 2 });

// Kök parçalarını hücrelere dağıtır: bir noktanın 10 birim yakınındaki parçalar o noktanın hücre listesinde bulunur
function parcaKafesi(iz, parcalar) {
  const k = new Map();
  for (const p of parcalar) {
    const [a, c] = p;
    const x0 = Math.max(0, Math.floor(Math.min(a.x, c.x) / IZ) - 1), x1 = Math.min(iz.gw - 1, Math.floor(Math.max(a.x, c.x) / IZ) + 1);
    const y0 = Math.max(0, Math.floor(Math.min(a.y, c.y) / IZ) - 1), y1 = Math.min(iz.gh - 1, Math.floor(Math.max(a.y, c.y) / IZ) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * iz.gw + x; let l = k.get(i); if (!l) k.set(i, l = []); l.push(p);
    }
  }
  return k;
}
function yakinParcalar(iz, kafes, p) {
  const x = sinirla(Math.floor(p.x / IZ), 0, iz.gw - 1), y = sinirla(Math.floor(p.y / IZ), 0, iz.gh - 1);
  return kafes.get(y * iz.gw + x) || BOS_LISTE;
}
function kesenVar(a, c, adaylar, haric) {
  for (const [p, q] of adaylar) { if (p === haric || q === haric) continue; if (kesisir(a, c, p, q)) return true; }
  return false;
}

// Çok kaynaklı Dijkstra. Kaynaklar kökün gerçek noktaları; her kaynaktan 16 birim içindeki boş hücrelere doğrudan "fırlatma" kenarı var
// (oyun yeni dalın ilk 16 biriminde köke yakınlığa izin verir). Hedef hücreye en ucuz yolu döndürür: [kaynak, hücre merkezleri…].
function yolAra(iz, kaynaklar, hedef, ek, kafes) {
  const { gw, gh, n, engel, carpan } = iz;
  const mesafe = new Float64Array(n).fill(Infinity), ata = new Int32Array(n).fill(-1), kay = new Int32Array(n).fill(-1);
  const yg = new Yigin();
  const serbest = i => !engel[i] && !ek[i];
  kaynaklar.forEach((s, si) => {
    const cx = Math.floor(s.x / IZ), cy = Math.floor(s.y / IZ);
    for (let y = cy - 1; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) {
      if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
      const i = y * gw + x; if (!serbest(i)) continue;
      const m = hucreMerkez(iz, i);
      if (m.y < s.y) continue;
      const d = uzak(s, m); if (d > 16 || d < 1) continue;
      if (kesenVar(s, m, yakinParcalar(iz, kafes, s), s) || kesenVar(s, m, yakinParcalar(iz, kafes, m), s)) continue;
      const c = d * carpan[i];
      if (c < mesafe[i]) { mesafe[i] = c; kay[i] = si; ata[i] = -1; yg.ekle(i, c); }
    }
  });
  while (yg.boyut()) {
    const [i, d] = yg.al();
    if (d > mesafe[i]) continue;
    if (hedef[i]) {
      const l = []; for (let j = i; j >= 0; j = ata[j]) l.push(hucreMerkez(iz, j));
      l.push(kaynaklar[kay[i]]); l.reverse();
      return { yol: l, maliyet: d };
    }
    const x = i % gw, y = (i / gw) | 0;
    for (const [dx, dy, l] of KOMSU) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= gw || ny >= gh) continue;
      const j = ny * gw + nx; if (!serbest(j)) continue;
      if (dx && dy && (!serbest(y * gw + nx) || !serbest(ny * gw + x))) continue;   // çapraz giderken köşe kesme yok
      const c = d + l * IZ * (carpan[i] + carpan[j]) / 2;
      if (c < mesafe[j]) { mesafe[j] = c; ata[j] = i; kay[j] = kay[i]; yg.ekle(j, c); }
    }
  }
  return null;
}

// İki nokta arası düz çizginin bedeli (kil üç kat)
function seritMaliyet(b, a, c) {
  const L = uzak(a, c), n = Math.max(1, Math.ceil(L / 2.5)); let m = 0;
  for (let k = 1; k <= n; k++) m += (L / n) * (kildeMi({ x: a.x + (c.x - a.x) * (k - .5) / n, y: a.y + (c.y - a.y) * (k - .5) / n }, b) ? 3 : 1);
  return m;
}
// Düz çizgi güvenli mi: taşlardan, kilitli ceplerden, kenarlardan ve (dalın ilk 16 biriminden sonra) kökten pay bırakır, kökü kesmez
function duzAcik(b, iz, kafes, a, c, bas, kilitli) {
  if (c.y < a.y) return false;
  const L = uzak(a, c), n = Math.max(1, Math.ceil(L / 2.5)), adaylar = new Set();
  for (let k = 1; k <= n; k++) {
    const q = { x: a.x + (c.x - a.x) * k / n, y: a.y + (c.y - a.y) * k / n };
    if (q.y < YUZEY + 5 || q.x < 6 || q.x > W - 6 || q.y > H - 6) return false;
    if (b.taslar.some(t => uzak(t, q) < t.r * 0.95 + 4.5)) return false;
    if (kilitli.some(s => uzak(s, q) < s.r + 7)) return false;
    const yakin = yakinParcalar(iz, kafes, q);
    if (uzak(q, bas) > 16) for (const [p1, p2] of yakin) if (noktaDogruUzak(q, p1, p2) < 6) return false;
    for (const p of yakin) adaylar.add(p);
  }
  for (const p of adaylar) { if (p[0] === bas || p[1] === bas) continue; if (kesisir(a, c, p[0], p[1])) return false; }
  return true;
}
// Ham ızgara yolunu kısaltır: aradaki noktalar düz çizgiyle atlanabiliyorsa atlanır
function duzlestir(yol, acik) {
  const l = [yol[0]]; let i = 0;
  while (i < yol.length - 1) {
    let j = i + 1;
    while (j + 1 < yol.length && acik(i, j + 1)) j++;
    l.push(yol[j]); i = j;
  }
  return l;
}

// Serbest dallı bölümlerin çözüm rotası: her adımda ağaca en yakın cebi (sıralı bölümde sıradakini, kilitli ceplerin
// etrafından dolaşarak) ızgara yol bulucuyla bağlar; her çizgiyi oyunun kurallarıyla oynatıp doğrular. Bulamazsa null.
function cozumBul(b) {
  const iz = izgaraKur(b), tur = b.tur || {};
  const butce = b.butce; b.butce = Infinity;          // çözüm uzunluğu bütçeden bağımsız ölçülür
  try {
    const rota = [];
    for (let adim = 0; adim <= b.sular.length; adim++) {
      const d = rotaOyna(b, rota);
      if (d.engel) return null;
      if (d.tamam) return { rota, harcanan: d.harcanan };
      const kalan = b.sular.filter(s => !d.dolu.has(s));
      const hedefSu = tur.sirali ? kalan.filter(s => s.sira === d.siradaki) : kalan;
      const kilitli = tur.sirali ? kalan.filter(s => s.sira !== d.siradaki) : [];
      const kafes = parcaKafesi(iz, d.parcalar);
      const ek = new Uint8Array(iz.n), hedef = new Uint8Array(iz.n);
      for (let i = 0; i < iz.n; i++) {
        if (iz.engel[i]) continue;
        const m = hucreMerkez(iz, i);
        if (kilitli.some(s => uzak(s, m) < s.r + 9)) ek[i] = 1;
        else if (hedefSu.some(s => uzak(s, m) < s.r - 4)) hedef[i] = 1;
      }
      // kökün 9 birim yakınındaki hücreler kapalı (yeni dal kökü kesmesin, ona yapışmasın)
      for (const [p1, p2] of d.parcalar) {
        const x0 = Math.max(0, Math.floor((Math.min(p1.x, p2.x) - 9) / IZ)), x1 = Math.min(iz.gw - 1, Math.floor((Math.max(p1.x, p2.x) + 9) / IZ));
        const y0 = Math.max(0, Math.floor((Math.min(p1.y, p2.y) - 9) / IZ)), y1 = Math.min(iz.gh - 1, Math.floor((Math.max(p1.y, p2.y) + 9) / IZ));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * iz.gw + x;
          if (!hedef[i] && noktaDogruUzak(hucreMerkez(iz, i), p1, p2) < 9) ek[i] = 1;
        }
      }
      // oyun, son dalın ucuna 34 birimden yakın dokunuşu o uca yapıştırır: bu noktalar kaynak olamaz
      const son = d.sonUc;
      const kaynaklar = d.noktalar.filter(p => !son || p === son || uzak(p, son) >= YAKALAMA * 1.3);
      const bulunan = yolAra(iz, kaynaklar, hedef, ek, kafes);
      if (!bulunan) return null;
      const ham = bulunan.yol, on = [0];
      for (let k = 1; k < ham.length; k++) on.push(on[k - 1] + seritMaliyet(b, ham[k - 1], ham[k]));
      const duz = duzlestir(ham, (i, j) => seritMaliyet(b, ham[i], ham[j]) <= on[j] - on[i] + 0.5 && duzAcik(b, iz, kafes, ham[i], ham[j], ham[0], kilitli));
      let oldu = false;
      for (const aday of [duz, ham]) {
        const dd = rotaOyna(b, rota.concat([aday]));
        if (!dd.engel && dd.dolu.size > d.dolu.size) { rota.push(aday); oldu = true; break; }
      }
      if (!oldu) return null;
    }
    return null;
  } finally { b.butce = butce; }
}

// ---------- Saklı su (nem ipuçları) ----------
// Toprak 5 sütun × 4 satırlık bölgelere ayrılır; sütun ve satır başındaki sayılar o bölgedeki saklı cepleri sayar.
// Zor bölümlerde bazı sayılar gizlenir (null, ekranda "?"); kalan sayılarla yerleşim yine tek olmalıdır.
function nemHucre(nem, p) {
  const k = Math.floor(p.x / (W / nem.kolon)), s = Math.floor((p.y - nem.ust) / ((nem.alt - nem.ust) / nem.satir));
  return k < 0 || k >= nem.kolon || s < 0 || s >= nem.satir ? -1 : s * nem.kolon + k;
}
// Sayılardan tek bir yerleşim çıkıyor mu? (bütün hücre seçimleri denenir; saklı su sayısı oyuncuya şeritte söylenir)
function nemTekCozum(nem, adet) {
  const N = nem.kolon * nem.satir; let say = 0;
  const uyar = l => {
    const su = Array(nem.kolon).fill(0), sa = Array(nem.satir).fill(0);
    l.forEach(h => { su[h % nem.kolon]++; sa[(h / nem.kolon) | 0]++; });
    return su.every((v, i) => nem.sutunSay[i] == null || v === nem.sutunSay[i]) && sa.every((v, i) => nem.satirSay[i] == null || v === nem.satirSay[i]);
  };
  if (adet === 1) { for (let a = 0; a < N; a++) if (uyar([a])) say++; }
  else for (let a = 0; a < N; a++) for (let c = a + 1; c < N; c++) if (uyar([a, c])) say++;
  return say === 1;
}
function gizliSec(b, r, adet) {
  const nem = { kolon: 5, satir: 4, ust: YUZEY + 130, alt: H - 50 };
  const aday = b.sular.filter(s => nemHucre(nem, s) >= 0);
  let secilen = null;
  if (adet === 1) { if (aday.length) secilen = [aday[Math.floor(r() * aday.length)]]; }
  else {
    const ciftler = [];
    for (let i = 0; i < aday.length; i++) for (let j = i + 1; j < aday.length; j++) {
      const h1 = nemHucre(nem, aday[i]), h2 = nemHucre(nem, aday[j]);
      if (h1 !== h2 && (h1 % nem.kolon === h2 % nem.kolon || ((h1 / nem.kolon) | 0) === ((h2 / nem.kolon) | 0))) ciftler.push([aday[i], aday[j]]);
    }
    if (ciftler.length) secilen = ciftler[Math.floor(r() * ciftler.length)];
  }
  if (!secilen) return false;
  nem.sutunSay = Array(nem.kolon).fill(0); nem.satirSay = Array(nem.satir).fill(0);
  secilen.forEach(s => { const h = nemHucre(nem, s); nem.sutunSay[h % nem.kolon]++; nem.satirSay[(h / nem.kolon) | 0]++; });
  if (!nemTekCozum(nem, adet)) return false;
  // daha az bilgi: tek çözüm bozulmadıkça en çok `sakla` sayı "?" olur (oyuncu kalan sayılardan eleyerek bulur).
  // Önce sıfır olmayan sayılar gizlenir: görünen bir "1"in yanında gizlenen "0" hiçbir şey saklamaz.
  const sakla = (b.tur && b.tur.ayar && b.tur.ayar.ipucuSakla) || 0;
  if (sakla) {
    const l = [];
    for (let i = 0; i < nem.kolon; i++) l.push([nem.sutunSay, i]);
    for (let i = 0; i < nem.satir; i++) l.push([nem.satirSay, i]);
    karistir(l, r).sort((x, y) => (x[0][x[1]] > 0 ? 0 : 1) - (y[0][y[1]] > 0 ? 0 : 1));
    let gizlenen = 0;
    for (const [dizi, i] of l) {
      if (gizlenen >= sakla) break;
      const v = dizi[i]; dizi[i] = null;
      if (nemTekCozum(nem, adet)) gizlenen++; else dizi[i] = v;
    }
  }
  secilen.forEach(s => { s.gizli = true; s.goruldu = false; });
  nem.acik = new Uint8Array(nem.kolon * nem.satir);
  b.nem = nem;
  return true;
}

// ---------- Serbest dallı bölümü tamamla (klasik, sıralı, saklı su) ----------
// game.js'teki klasik yerleşimden sonra çağrılır: numaralar / saklı cepler seçilir, çözüm rotası kurulur, bütçe ayarlanır.
function bulmacaTamamla(b, r) {
  const tur = b.tur, a = tur.ayar;
  if (tur.sirali) { const s = karistir(b.sular.map((x, i) => i + 1), r); b.sular.forEach((x, i) => x.sira = s[i]); }
  if (tur.gizli && !gizliSec(b, r, tur.gizli)) return null;
  const c = cozumBul(b);
  if (!c) return null;
  if (tur.sirali) {
    // sıkı bütçe: rota planlamadan sığmaz
    b.butce = Math.round(c.harcanan * a.siraliPay + a.siraliEk);
    b.sure = sureHesapla(a.surePay, c.harcanan, 60);
    b.solucanlar.forEach(g => g.deger = Math.round(b.butce * 0.12 / 5) * 5);
  } else {
    const ilk = b.butce;
    // bugünün ötesinde klasik / saklı su bütçesi de çözüme göre daralır
    if (isFinite(a.klasikTavan)) b.butce = Math.min(b.butce, Math.round(c.harcanan * a.klasikTavan + 30));
    if (c.harcanan * 1.08 > b.butce) { b.butce = Math.round(c.harcanan * 1.15); b.butceArtti = true; }
    if (b.butce !== ilk) b.solucanlar.forEach(g => g.deger = Math.round(b.butce * 0.22 / 5) * 5);
  }
  const d = rotaOyna(b, c.rota);
  if (!d.tamam || d.harcanan > b.butce) return null;
  b.cozum = c.rota; b.cozumMaliyet = d.harcanan;
  return b;
}

// ---------- Tek çizgi / iki dal bölümleri ----------
// Önce çözüm yolu kurulur, su cepleri yolun üstüne konur; taşlar ve kil yolun koridorunu boş bırakır.
function rotaKur(r, tur, suSayi) {
  const bas = { x: TOHUM.x, y: TOHUM.y }, sular = [];
  const uygun = c => c.x >= 45 && c.x <= W - 45 && c.y <= H - 55 && uzak(c, TOHUM) >= 140 && sular.every(o => uzak(o, c) >= 115);
  // iki nokta arasına isteğe bağlı bir büküm koyarak bacak ekler (y hep artar, çizgi kendini kesemez)
  const bacak = (yol, a, c, xMin, xMax) => {
    if (c.y - a.y > 50 && r() < 0.6) {
      const by = a.y + (c.y - a.y) * (0.35 + r() * 0.3);
      const bx = sinirla(a.x + (c.x - a.x) * (0.2 + r() * 0.6) + (r() - 0.5) * 70, xMin, xMax);
      yol.push({ x: bx, y: by });
    }
    yol.push({ x: c.x, y: c.y });
  };
  const cepKoy = (yol, onceki, yMin, yMax, xMin, xMax, zikzak, bMin, bMax) => {
    for (let k = 0; k < 50; k++) {
      const c = { x: xMin + r() * (xMax - xMin), y: yMin + r() * (Math.max(yMin, yMax) - yMin), r: 20 + r() * 6, dolu: 0, ulasildi: false, faz: r() * 6 };
      if (zikzak && Math.abs(c.x - onceki.x) < 70) continue;
      if (!uygun(c)) continue;
      bacak(yol, onceki, c, bMin, bMax);
      sular.push(c); return c;
    }
    return null;
  };
  if (tur.dalHakki === 1) {
    const yol = [bas], yUst = YUZEY + 125, yAlt = H - 58, h = (yAlt - yUst) / suSayi;
    let onceki = bas;
    for (let i = 0; i < suSayi; i++) {
      onceki = cepKoy(yol, onceki, yUst + h * (i + 0.25), yUst + h * (i + 0.75), 45, W - 45, i > 0, 30, W - 30);
      if (!onceki) return null;
    }
    return { rota: [yol], sular };
  }
  // iki dal: ana çizgi bir yana iki cep, çatal noktasından çıkan dal öbür yana iki cep (sıralıysa ana 1-2, dal 3-4)
  const yan = r() < 0.5 ? -1 : 1;
  const F = { x: TOHUM.x + (r() - 0.5) * 40, y: YUZEY + 60 + r() * 40 };
  const ana = [bas, { x: F.x, y: F.y }], dal = [{ x: F.x, y: F.y }];
  const aralik = s => s < 0 ? [45, F.x - 60, 30, F.x] : [F.x + 60, W - 45, F.x, W - 30];
  const [a0, a1, ab0, ab1] = aralik(yan), [d0, d1, db0, db1] = aralik(-yan);
  const c1 = cepKoy(ana, F, F.y + 110, F.y + 210, a0, a1, false, ab0, ab1); if (!c1) return null;
  const c2 = cepKoy(ana, c1, c1.y + 95, H - 58, a0, a1, false, ab0, ab1); if (!c2) return null;
  const c3 = cepKoy(dal, F, F.y + 110, F.y + 230, d0, d1, false, db0, db1); if (!c3) return null;
  const c4 = cepKoy(dal, c3, c3.y + 95, H - 58, d0, d1, false, db0, db1); if (!c4) return null;
  return { rota: [ana, dal], sular };
}

function elipsIcinde(p, c, pay) {
  const dx = p.x - c.x, dy = p.y - c.y, ca = Math.cos(-c.ac), sa = Math.sin(-c.ac);
  const x = dx * ca - dy * sa, y = dx * sa + dy * ca, rx = c.rx + pay, ry = c.ry + pay;
  return (x * x) / (rx * rx) + (y * y) / (ry * ry) < 1;
}

function cizgiBolumuUret(no, tur, r) {
  const a = tur.ayar, suSayi = a.su;
  const kur = rotaKur(r, tur, suSayi);
  if (!kur) return null;
  const { rota, sular } = kur;
  if (tur.sirali) sular.forEach((s, i) => s.sira = i + 1);
  const ornek = []; rota.forEach(c => yolOrnekle(c).forEach((p, i) => { if (i % 3 === 0) ornek.push(p); }));
  const rotaUzak = p => { let m = Infinity; rota.forEach(c => { for (let i = 1; i < c.length; i++) m = Math.min(m, noktaDogruUzak(p, c[i - 1], c[i])); }); return m; };

  const taslar = [], tasSayi = a.tas;
  for (let i = 0; i < tasSayi; i++) for (let k = 0; k < 60; k++) {
    const t = { x: 20 + r() * (W - 40), y: YUZEY + 50 + r() * (H - YUZEY - 70), r: 16 + r() * 26, ac: r() * 6, sekil: [] };
    for (let j = 0; j < 9; j++) t.sekil.push(0.82 + r() * 0.3);
    if (uzak(t, TOHUM) < t.r + 55 || sular.some(s => uzak(s, t) < s.r + t.r + 16) ||
        taslar.some(o => uzak(o, t) < (o.r + t.r) * 0.75) || rotaUzak(t) < t.r + 15) continue;
    taslar.push(t); break;
  }
  const killer = [], kSayi = a.kil;
  for (let i = 0; i < kSayi; i++) for (let k = 0; k < 60; k++) {
    const c = { x: 40 + r() * (W - 80), y: YUZEY + 80 + r() * (H - YUZEY - 140), rx: 38 + r() * 40, ry: 22 + r() * 18, ac: (r() - .5) * .8, faz: r() * 100 };
    if (uzak(c, TOHUM) < c.rx + 40 || sular.some(s => uzak(s, c) < s.r + c.rx * .8) || ornek.some(p => elipsIcinde(p, c, 14))) continue;
    killer.push(c); break;
  }
  // mineraller yolun yakınında: üçüncü yıldız küçük bir sapmayla alınabilsin
  const mineraller = [];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 60; k++) {
    const q = ornek[Math.floor(r() * ornek.length)], a = r() * Math.PI * 2, dd = 18 + r() * 16;
    const m = { x: q.x + Math.cos(a) * dd, y: q.y + Math.sin(a) * dd, alindi: false, faz: r() * 6 };
    if (m.x < 30 || m.x > W - 30 || m.y < YUZEY + 60 || m.y > H - 30) continue;
    if (taslar.some(t => uzak(t, m) < t.r + 14) || sular.some(s => uzak(s, m) < s.r + 24) || mineraller.some(o => uzak(o, m) < 60)) continue;
    mineraller.push(m); break;
  }
  const gubreler = [], solucanlar = [];
  for (let i = 0; i < a.gubre; i++) for (let k = 0; k < 60; k++) {
    const g = { x: 40 + r() * (W - 80), y: YUZEY + 90 + r() * (H - YUZEY - 160), alindi: false, faz: r() * 6 };
    if (taslar.some(t => uzak(t, g) < t.r + 16) || sular.some(s => uzak(s, g) < s.r + 26) ||
        mineraller.some(m => uzak(m, g) < 40) || gubreler.some(o => uzak(o, g) < 80)) continue;
    gubreler.push(g); break;
  }
  for (let i = 0; i < a.solucan; i++) for (let k = 0; k < 60; k++) {
    const g = { x: 40 + r() * (W - 80), y: YUZEY + 70 + r() * (H - YUZEY - 150), alindi: false, faz: r() * 6 };
    if (taslar.some(t => uzak(t, g) < t.r + 16) || sular.some(s => uzak(s, g) < s.r + 26) ||
        mineraller.some(m => uzak(m, g) < 40) || gubreler.some(o => uzak(o, g) < 60) || solucanlar.some(o => uzak(o, g) < 80)) continue;
    solucanlar.push(g); break;
  }

  const b = { no, tur, dalHakki: tur.dalHakki, sular, taslar, mineraller, gubreler, solucanlar, killer, butce: Infinity, sure: 0 };
  const d = rotaOyna(b, rota);
  if (!d.tamam || d.dalSayi > tur.dalHakki) return null;
  // bütçe = kurulan yolun uzunluğu × pay (yol cep merkezlerinden geçtiği için gerçek en kısa yoldan biraz uzundur)
  b.butce = Math.round(d.harcanan * a.cizgiPay + a.cizgiEk);
  b.sure = sureHesapla(a.surePay, d.harcanan, 60);
  solucanlar.forEach(g => g.deger = Math.round(b.butce * 0.12 / 5) * 5);
  const son = rotaOyna(b, rota);
  if (!son.tamam || son.dalSayi > tur.dalHakki || son.harcanan > b.butce) return null;
  b.cozum = rota; b.cozumMaliyet = son.harcanan;
  return b;
}
