"use strict";
// Sıcak İz · saf oyun mantığı (DOM yok, Math.random yok; rastgelelik YALNIZ tohumludur). game.js, demo.js ve test/ bunu kullanır.
// Ağ: 6–20 düğüm, yönsüz, bağlı. Hazine tek düğümde. Dokunuş = o düğümün hazineye yol uzaklığı. Aday kümesi n-bitlik maskedir.
// Çözülebilirlik: cozucu().olur(S, k) "S içindeki hazine k dokunuşta KESİN bulunur" demektir; hak her zaman ≥ D verilir (şartname § 4.5).
// Üretici çıktısını değiştiren her değişiklik URETIC_SURUM'u artırır (kayıtlı günlükler eski ağla çelişmesin).
(function (kok) {
  const SURUM = 1, URETIC_SURUM = 1, SUT = 4, TOPLAM_BOLUM = 120, BOLGE_BOY = 20, MAKS_DENEME = 40, HAVUZ = 10, ERKEN_KES = 25, KAYIT_ANAHTAR = "sicak-iz-v1";
  const ONEK = "sicak-iz|u" + URETIC_SURUM + "|";
  const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
  const bitSay = x => { let c = 0; x = x >>> 0; while (x) { x &= x - 1; c++; } return c; };
  const bitler = S => { const l = []; for (let i = 0; i < 20; i++) if (S >> i & 1) l.push(i); return l; };

  // ---------- tohumlu rastgele (çekirdekteki Cekicilik.saf.tohum / rastgele ile aynı: FNV-1a + mulberry32) ----------
  function tohumla(s) {
    let x = 0x811c9dc5; const m = String(s);
    for (let i = 0; i < m.length; i++) { x ^= m.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function rng(tohum) {
    let a = tohum >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- profil tabloları ----------
  const BOLGE = [
    { n: [6, 15], capraz: .15, sil: .40, D: [3, 3], iyiUst: 1, bir: [.50, .90], bot: [.72, .90] },
    { n: [12, 15], capraz: .25, sil: .35, D: [3, 4], iyiUst: 1, bir: [.40, .90], bot: [.68, .86] },
    { n: [13, 16], capraz: .35, sil: .30, D: [3, 4], iyiUst: .80, bir: [.35, .85], bot: [.64, .82] },
    { n: [14, 18], capraz: .45, sil: .25, D: [3, 4], iyiUst: .60, bir: [.30, .80], bot: [.60, .78] },
    { n: [16, 19], capraz: .50, sil: .20, D: [3, 5], iyiUst: .45, bir: [.30, .80], bot: [.58, .75] },
    { n: [17, 19], capraz: .55, sil: .15, D: [3, 5], iyiUst: .35, bir: [.25, .75], bot: [.55, .72] }];
  const N0 = [6, 7, 8, 9, 10, 12, 12, 13, 13, 14, 11, 12, 13, 13, 14, 14, 14, 15, 15, 15];
  const CESNI = [["iz", "iz", "iz"], ["iz", "iz", "gece"], ["gecit", "gecit", "gece"], ["iz", "gecit", "gece"], ["gece", "gecit", "gece"], ["gecit", "gece", "iz"]];
  const GECE_N = [[8, 8], [8, 9], [10, 10], [12, 12], [13, 14], [15, 15]];
  // haftaGunu (0 = Paz) → durak n ve pay değerleri
  const GUN_TABLO = [
    { n: [11, 14, 17], pay: [1, 0, 0] }, { n: [10, 12, 14], pay: [1, 1, 0] }, { n: [10, 13, 15], pay: [1, 1, 0] }, { n: [11, 14, 16], pay: [1, 0, 0] },
    { n: [12, 15, 17], pay: [1, 0, 0] }, { n: [13, 16, 18], pay: [0, 0, 0] }, { n: [14, 17, 19], pay: [0, 0, 0] }];
  const satKur = n => sinirla(Math.ceil(n / 4) + (n % 4 === 0 && n <= 16 ? 1 : 0), 2, 5);
  const duzN = (b, i) => b === 0 ? N0[i] : Math.round(BOLGE[b].n[0] + (BOLGE[b].n[1] - BOLGE[b].n[0]) * i / 19);
  function payDuz(b, i) {
    if (b === 0) return (i === 6 || (i >= 9 && i % 2 === 1)) ? 0 : 1;
    if (b === 1) return i % 2 === 1 ? 0 : 1;
    if (b === 2) return i % 3 === 0 ? 1 : 0;
    if (b === 3) return i % 4 === 0 ? 1 : 0;
    return 0;
  }
  function profilUygula(p, ek) {
    const q = Object.assign({}, p, ek || {});
    if (q.gece) q.pay = 1;
    if (q.pay === 1 || q.tur === "uzun" || q.cesni !== "yok") q.iyiUst = 1;
    if (q.tur === "uzun" || q.cesni !== "yok") q.bot = null; else if (q.pay === 1) q.bot = q.b === 0 && (q.i == null || q.i < 5) ? [.95, 1] : null;
    q.sat = satKur(q.n);
    return q;
  }
  function profil(no) {
    const m = sinirla(Math.floor(Number(no) || 1), 1, TOPLAM_BOLUM), b = Math.floor((m - 1) / 20), i = (m - 1) % 20, j = i % 10, B = BOLGE[b];
    const nefes = j === 0 && m > 1, zor = j === 9, uzun = b === 0 ? (i === 13 || i === 16) : (j === 3 || j === 6 || (b >= 3 && j === 8));
    let cesni = "yok"; const sl = [2, 5, 7].indexOf(j); if (sl >= 0 && !(b === 0 && i < 10)) cesni = CESNI[b][sl]; if (b === 0 && i === 11) cesni = "gece";
    let n = duzN(b, i); if (zor) n = Math.min(20, n + 1); if (nefes) n = Math.max(10, n - 3); if (uzun) n = Math.max(14, n); if (cesni === "gece") n = GECE_N[b][i < 10 ? 0 : 1];
    let pay = payDuz(b, i); if (zor) pay = 0; if (nefes) pay = 1; if (uzun && b <= 2) pay = 1;
    const tur = nefes ? "nefes" : zor ? "zor" : uzun ? "uzun" : "normal";
    return profilUygula({ no: m, b, i, n, capraz: uzun ? .30 : B.capraz, sil: uzun ? .50 : B.sil, D: uzun ? [4, 5] : cesni === "gece" ? [3, 4] : B.D, pay,
      gece: cesni === "gece", cesni, iyiUst: B.iyiUst, bir: uzun ? [.30, .95] : B.bir, bot: B.bot, tur });
  }

  // ---------- ağ üretimi (rastgele sayı çekme sırası prototiple birebir; değiştirme) ----------
  function agUret(p, tohum) {
    const r = rng(tohum), R = p.sat, C = SUT;
    const dolu = new Array(R * C).fill(true); let say = R * C;
    const kom4 = i => { const y = Math.floor(i / C), x = i % C, l = []; if (x > 0) l.push(i - 1); if (x < C - 1) l.push(i + 1); if (y > 0) l.push(i - C); if (y < R - 1) l.push(i + C); return l; };
    const bagli = d => { const b = d.indexOf(true); if (b < 0) return false; const g = new Set([b]), k = [b]; while (k.length) { const u = k.pop(); for (const v of kom4(u)) if (d[v] && !g.has(v)) { g.add(v); k.push(v); } } return g.size === d.filter(Boolean).length; };
    let deneme = 0;
    while (say > p.n && deneme < 400) { deneme++; const i = Math.floor(r() * R * C); if (!dolu[i]) continue; dolu[i] = false; if (bagli(dolu)) say--; else dolu[i] = true; }
    if (say !== p.n) return null;
    const kim = new Array(R * C).fill(-1), dug = [];
    for (let i = 0; i < R * C; i++) if (dolu[i]) {
      kim[i] = dug.length; const y = Math.floor(i / C), x = i % C;
      let dx = (r() - .5) * .36, dy = (r() - .5) * .36;
      if (x === 0) dx = Math.abs(dx); if (x === C - 1) dx = -Math.abs(dx);     // kenar hücrelerde titreme yalnız içe
      if (y === 0) dy = Math.abs(dy); if (y === R - 1) dy = -Math.abs(dy);
      dug.push({ x: x + dx, y: y + dy, gx: x, gy: y });
    }
    const kenar = []; const ek = (a, b) => { if (a >= 0 && b >= 0) kenar.push([Math.min(a, b), Math.max(a, b)]); };
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
      const i = y * C + x;
      if (x < C - 1) ek(kim[i], kim[i + 1]); if (y < R - 1) ek(kim[i], kim[i + C]);
      if (x < C - 1 && y < R - 1 && r() < p.capraz) { if (r() < .5) ek(kim[i], kim[i + C + 1]); else ek(kim[i + 1], kim[i + C]); }
    }
    const n = dug.length;
    const bagliK = ks => { const k = Array.from({ length: n }, () => []); ks.forEach(([a, b]) => { k[a].push(b); k[b].push(a); }); const g = new Uint8Array(n); g[0] = 1; const q = [0]; let s = 1; while (q.length) { const u = q.pop(); for (const v of k[u]) if (!g[v]) { g[v] = 1; s++; q.push(v); } } return s === n; };
    let ks = kenar.slice(); const hedef = Math.max(n - 1, Math.round(ks.length * (1 - p.sil)));
    const sira = ks.map((_, i) => i); for (let i = sira.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = sira[i]; sira[i] = sira[j]; sira[j] = x; }
    const sil = new Set();
    for (const i of sira) { if (ks.length - sil.size <= hedef) break; sil.add(i); if (!bagliK(ks.filter((_, j) => !sil.has(j)))) sil.delete(i); }
    ks = ks.filter((_, j) => !sil.has(j));
    return { n, sat: R, dug, kenar: ks };
  }
  function geometriDenetle(a) {
    let enYakinDugum = 9, enYakinKenar = 9, kesisim = 0; const d = a.dug;
    for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) enYakinDugum = Math.min(enYakinDugum, Math.hypot(d[i].x - d[j].x, d[i].y - d[j].y));
    const ns = (p, a1, b1) => { const vx = b1.x - a1.x, vy = b1.y - a1.y, t = sinirla(((p.x - a1.x) * vx + (p.y - a1.y) * vy) / (vx * vx + vy * vy), 0, 1); return Math.hypot(p.x - a1.x - t * vx, p.y - a1.y - t * vy); };
    for (const [x, y] of a.kenar) for (let k = 0; k < d.length; k++) if (k !== x && k !== y) enYakinKenar = Math.min(enYakinKenar, ns(d[k], d[x], d[y]));
    const yon = (p, q, s) => (q.x - p.x) * (s.y - p.y) - (q.y - p.y) * (s.x - p.x);
    for (let i = 0; i < a.kenar.length; i++) for (let j = i + 1; j < a.kenar.length; j++) {
      const [p1, p2] = a.kenar[i], [q1, q2] = a.kenar[j];
      if (p1 === q1 || p1 === q2 || p2 === q1 || p2 === q2) continue;
      const A = d[p1], B = d[p2], Cc = d[q1], Dd = d[q2];
      if (yon(A, B, Cc) * yon(A, B, Dd) < 0 && yon(Cc, Dd, A) * yon(Cc, Dd, B) < 0) kesisim++;
    }
    return { enYakinDugum, enYakinKenar, kesisim };
  }
  const geoUygun = g => g.enYakinDugum >= 0.60 && g.enYakinKenar >= 0.36 && g.kesisim === 0;
  function komsular(a) { const k = Array.from({ length: a.n }, () => []); a.kenar.forEach(([x, y]) => { k[x].push(y); k[y].push(x); }); return k; }
  function uzakliklar(a) {
    const n = a.n, k = komsular(a), U = [];
    for (let s = 0; s < n; s++) { const d = new Int8Array(n).fill(-1); d[s] = 0; const q = [s]; for (let h = 0; h < q.length; h++) { const u = q[h]; for (const v of k[u]) if (d[v] < 0) { d[v] = d[u] + 1; q.push(v); } } U.push(d); }
    return U;
  }
  function yolBul(a, bas, son) {   // en kısa yol (düğüm dizisi, uçlar dahil)
    const k = komsular(a), once = new Int16Array(a.n).fill(-1), g = new Uint8Array(a.n); g[bas] = 1; const q = [bas];
    for (let h = 0; h < q.length; h++) { const u = q[h]; if (u === son) break; for (const v of k[u]) if (!g[v]) { g[v] = 1; once[v] = u; q.push(v); } }
    if (!g[son]) return [];
    const yol = []; for (let u = son; u >= 0; u = once[u]) { yol.push(u); if (u === bas) break; }
    return yol.reverse();
  }
  const halka = (U, v, d) => { const l = []; for (let h = 0; h < U.length; h++) if (U[v][h] === d) l.push(h); return l; };

  // ---------- minimaks çözücü ----------
  function cozucu(U, n, izin) {
    const TUM = ((1 << n) - 1) >>> 0; if (izin == null) izin = TUM;
    const memo = new Map(), fm = new Map(), bm = new Map();
    const tek = S => S !== 0 && (S & (S - 1)) === 0;
    function sinif(S, v) { const m = new Map(); for (let h = 0; h < n; h++) if (S >> h & 1) { const d = U[v][h]; m.set(d, (m.get(d) || 0) | (1 << h)); } return m; }
    // v bu aday kümesi için anlamlı bir dokunuş mu? (tek aday kaldıysa kapalı olsa da o adaya dokunulur: kilit açılır)
    function boler(S, v) { if (v < 0 || v >= n || S === 0) return false; if (tek(S)) return S === (1 << v); if (!(izin >> v & 1)) return false; if (S >> v & 1) return true; return sinif(S, v).size > 1; }
    function korur(S, v, k) { if (k < 1 || !boler(S, v)) return false; for (const [d, T] of sinif(S, v)) { if (d === 0) continue; if (!olur(T, k - 1)) return false; } return true; }
    function olur(S, k) {
      if (S === 0) return true; if (k <= 0) return false; if (tek(S)) return true; if (k === 1) return false;
      const key = S * 8 + k, c = memo.get(key); if (c !== undefined) return c;
      let res = false;
      for (let v = 0; v < n && !res; v++) { if (!(izin >> v & 1)) continue; if (korur(S, v, k)) res = true; }
      memo.set(key, res); return res;
    }
    function D(S) { for (let k = 1; k <= 7; k++) if (olur(S, k)) return k; return 99; }
    function enCok(S, k) {
      if (S === 0 || k <= 0) return 0; if (tek(S)) return 1;
      const key = S * 8 + k, c = fm.get(key); if (c !== undefined) return c;
      let en = 0;
      for (let v = 0; v < n; v++) { if (!(izin >> v & 1)) continue; const m = sinif(S, v); if (m.size === 1 && !m.has(0)) continue; let t = 0; for (const [d, T] of m) { if (d === 0) t += 1; else t += enCok(T, k - 1); } if (t > en) en = t; }
      fm.set(key, en); return en;
    }
    function deger(S, v, k) { if (k <= 0) return 0; let t = S >> v & 1; for (const [d, T] of sinif(S, v)) if (d !== 0) t += enCok(T, k - 1); return t; }
    function iyiIlk(S, k) { let s = 0; for (let v = 0; v < n; v++) { if (!(izin >> v & 1)) continue; if (korur(S, v, k)) s++; } return s; }
    function bot(S, k) {   // rastgele aday botunun kesin kazanma olasılığı (örneklemesiz)
      if (S === 0) return 1; if (k <= 0) return 0; const b = bitSay(S); if (b === 1) return 1;
      const key = S * 8 + k, c = bm.get(key); if (c !== undefined) return c;
      const A = S & izin; if (A === 0) { bm.set(key, 0); return 0; }
      const na = bitSay(A); let top = 0;
      for (let v = 0; v < n; v++) if (A >> v & 1) { let t = 0; for (const [d, T] of sinif(S, v)) { if (d === 0) t += 1 / b; else t += bitSay(T) / b * bot(T, k - 1); } top += t; }
      const r = top / na; bm.set(key, r); return r;
    }
    function enBuyukSinif(S, v) { let en = 0; for (const [d, T] of sinif(S, v)) if (d !== 0) en = Math.max(en, bitSay(T)); return en; }
    // sıralama anahtarı: büyük olan iyi (4. ve 6. ölçüt eksiyle çevrildi)
    function anahtar(S, v, kPar, kHak) {
      const k3 = kPar >= 2 ? kPar - 1 : kHak;
      return [kPar >= 1 && korur(S, v, kPar) ? 1 : 0, korur(S, v, kHak) ? 1 : 0, deger(S, v, k3), -enBuyukSinif(S, v), sinif(S, v).size, -v];
    }
    const kars = (a, b, m) => { for (let i = 0; i < m; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
    function enIyiDokunus(S, kPar, kHak, acik) {
      let en = -1, ea = null; acik = acik || 0;
      for (let v = 0; v < n; v++) { if (acik >> v & 1) continue; if (!boler(S, v)) continue; const a = anahtar(S, v, kPar, kHak); if (!ea || kars(a, ea, 6) > 0) { ea = a; en = v; } }
      return en;
    }
    function enIyiKume(S, kPar, kHak, acik) {
      const en = enIyiDokunus(S, kPar, kHak, acik); if (en < 0) return 0;
      const ea = anahtar(S, en, kPar, kHak); let m = 0; acik = acik || 0;
      for (let v = 0; v < n; v++) { if (acik >> v & 1) continue; if (!boler(S, v)) continue; if (kars(anahtar(S, v, kPar, kHak), ea, 4) === 0) m |= 1 << v; }
      return m >>> 0;
    }
    return { TUM, izin, n, sinif, boler, korur, olur, D, enCok, deger, iyiIlk, bot, enBuyukSinif, anahtar, enIyiDokunus, enIyiKume };
  }

  // ---------- ağ seçimi (kabul kapıları) ----------
  function yedekAg(p) {   // ızgarada yılan gibi dolaşan yol; her zaman çözülür
    const n = p.n, sat = Math.max(2, Math.ceil(n / SUT)), dug = [], kenar = [];
    for (let i = 0; i < n; i++) { const y = Math.floor(i / SUT), c = i % SUT, x = y % 2 === 0 ? c : SUT - 1 - c; dug.push({ x, y, gx: x, gy: y }); if (i > 0) kenar.push([i - 1, i]); }
    const ag = { n, sat, dug, kenar }, U = uzakliklar(ag), coz = cozucu(U, n), D = coz.D(coz.TUM);
    return { ag, U, coz, D, hak: D + 1, izin: coz.TUM, on: -1, iyiIlk: coz.iyiIlk(coz.TUM, D + 1), parAltiPay: coz.enCok(coz.TUM, D - 1) / n, bot: null, deneme: MAKS_DENEME, bant: false, yedek: true, yilan: true };
  }
  function agSec(p, anahtar) {
    const havuz = []; let gevsek = null;
    for (let d = 0; d < MAKS_DENEME; d++) {
      const ag = agUret(p, tohumla(anahtar + "|" + d)); if (!ag) continue;
      if (!geoUygun(geometriDenetle(ag))) continue;
      const U = uzakliklar(ag), r = rng(tohumla(anahtar + "|" + d + "|ek")), n = ag.n;
      let izin = ((1 << n) - 1) >>> 0, on = -1, D;
      if (p.cesni === "gecit") { const kap = Math.max(2, Math.round(n * .2)); let K = 0; while (bitSay(K) < kap) K |= 1 << Math.floor(r() * n); izin = (izin & ~K) >>> 0; }
      const coz = cozucu(U, n, izin);
      if (p.cesni === "iz") {
        const sira = []; for (let x = 0; x < n; x++) sira.push(x);
        for (let x = n - 1; x > 0; x--) { const y = Math.floor(r() * (x + 1)); const g = sira[x]; sira[x] = sira[y]; sira[y] = g; }
        let iki = -1;
        for (const v of sira) { let enD = 0; for (const [dd, T] of coz.sinif(coz.TUM, v)) if (dd > 0) enD = Math.max(enD, coz.D(T)); if (enD === 3) { on = v; D = 3; break; } if (enD === 2 && iki < 0) iki = v; }
        if (on < 0 && iki >= 0) { on = iki; D = 2; }
        if (on < 0) continue;
        return { ag, U, coz, D, hak: D + p.pay, izin, on, iyiIlk: n, parAltiPay: 0, bot: null, deneme: d, bant: true, yedek: false };
      }
      D = coz.D(coz.TUM); if (D < p.D[0] || D > p.D[1]) continue;
      const hak = D + p.pay, iyi = coz.iyiIlk(coz.TUM, hak), bir = coz.enCok(coz.TUM, D - 1) / n;
      const o = { ag, U, coz, D, hak, izin, on, iyiIlk: iyi, parAltiPay: bir, bot: null, deneme: d, bant: false, yedek: false };
      if (!gevsek) gevsek = o;
      if (iyi < 2 || iyi / n > p.iyiUst + 1e-9 || bir < p.bir[0] || bir > p.bir[1]) { if (d >= ERKEN_KES - 1 && !havuz.length) break; continue; }
      o.bot = coz.bot(coz.TUM, hak);
      if (!p.bot || (o.bot >= p.bot[0] && o.bot <= p.bot[1])) { o.bant = true; return o; }
      havuz.push(o); if (havuz.length >= HAVUZ) break;
    }
    if (havuz.length) { const orta = (p.bot[0] + p.bot[1]) / 2; havuz.sort((x, y) => Math.abs(x.bot - orta) - Math.abs(y.bot - orta) || x.deneme - y.deneme); return havuz[0]; }
    if (gevsek) { gevsek.yedek = true; return gevsek; }
    return yedekAg(p);
  }
  function hazineSec(anahtar, n, deneme, yasak) {
    yasak = yasak || 0; let onceki = -1, h = 0; const son = (Math.max(0, Math.floor(deneme) || 0)) % 64;
    for (let i = 0; i <= son; i++) {
      const r = rng(tohumla(anahtar + "|hazine|" + i)); h = Math.floor(r() * n); let adim = 1 + Math.floor(r() * (n - 1)), tur = 0;
      while (((yasak >> h & 1) || h === onceki) && tur++ < n * 2) { h = (h + adim) % n; adim = 1; }
      onceki = h;
    }
    return h;
  }

  // ---------- bölüm, günlük, serbest tanımları ----------
  const onbellek = new Map();
  function sakla(k, f) { if (onbellek.has(k)) return onbellek.get(k); const v = f(); if (onbellek.size > 24) onbellek.delete(onbellek.keys().next().value); onbellek.set(k, v); return v; }
  function tanimYap(s, p, anahtar, ek) {
    return Object.assign({ v: SURUM, u: URETIC_SURUM, anahtar, ag: s.ag, U: s.U, coz: s.coz, D: s.D, hak: s.hak, pay: s.hak - s.D, gece: !!p.gece && !s.yilan, cesni: s.yilan ? "yok" : p.cesni, izin: s.izin, on: s.on, tur: p.tur, profil: p,
      secim: { deneme: s.deneme, bant: s.bant, yedek: s.yedek, bot: s.bot, iyiIlk: s.iyiIlk, parAltiPay: s.parAltiPay } }, ek || {});
  }
  function bolum(no) {
    const m = Math.floor(Number(no)); if (!Number.isFinite(m) || m < 1) return null;
    return sakla("b" + m, () => { const anahtar = ONEK + "bolum|" + m, p = profil(Math.min(m, TOPLAM_BOLUM)); return tanimYap(agSec(p, anahtar), p, anahtar, { no: m }); });
  }
  function haftaGunuBul(tarih) { const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tarih)); return r ? new Date(Date.UTC(+r[1], +r[2] - 1, +r[3])).getUTCDay() : 1; }
  function gunluk(tarih, haftaGunu) {
    let hg = Math.floor(Number(haftaGunu)); if (!(hg >= 0 && hg <= 6)) hg = haftaGunuBul(tarih);
    return sakla("g" + tarih + "|" + hg, () => {
      const G = GUN_TABLO[hg], duraklar = [];
      for (let d = 0; d < 3; d++) {
        const b = [1, 3, 5][d], B = BOLGE[b], anahtar = ONEK + "gunluk|" + tarih + "|" + d;
        const p = profilUygula({ b, n: G.n[d], capraz: B.capraz, sil: B.sil, D: [3, 4], pay: G.pay[d], gece: false, cesni: "yok", iyiUst: 1, bir: [.25, .90], bot: null, tur: "normal" });
        const tn = tanimYap(agSec(p, anahtar), p, anahtar, { durak: d }); tn.hazine = hazineSec(anahtar, tn.ag.n, 0); duraklar.push(tn);
      }
      return { u: URETIC_SURUM, tarih, haftaGunu: hg, duraklar };
    });
  }
  // yedek (pay) kademeli kalkar: ilk 8 ağda hep, 8-13 arası her 3 ağın 2'sinde, 14-19 arası ağların yarısında; 20'den sonra yok
  const serbestPay = i => i < 8 ? 1 : i < 14 ? (i % 3 === 0 ? 0 : 1) : i < 20 ? (i % 2 === 0 ? 0 : 1) : 0;
  const serbestNo = (i, taban) => Math.min(TOPLAM_BOLUM, Math.floor(taban) + Math.floor(i) * 6);
  function serbestAg(bas, i, taban) {
    const anahtar = ONEK + "serbest|" + bas + "|" + i, no = serbestNo(i, taban), b = Math.floor((no - 1) / 20), ii = (no - 1) % 20, B = BOLGE[b];
    const p = profilUygula({ b, n: duzN(b, ii), capraz: B.capraz, sil: B.sil, D: B.D, iyiUst: B.iyiUst, bir: B.bir, bot: B.bot, pay: serbestPay(i), gece: false, cesni: "yok", tur: "normal" });
    const tn = tanimYap(agSec(p, anahtar), p, anahtar, { no, i }); tn.hazine = hazineSec(anahtar, tn.ag.n, 0); return tn;
  }

  // ---------- tur durumu ----------
  function turYeni(tn) {
    const n = tn.ag.n, coz = tn.coz || cozucu(tn.U, n, tn.izin), TUM = coz.TUM, on = tn.on == null ? -1 : tn.on;
    let aday = TUM; if (on >= 0) aday = coz.sinif(TUM, on).get(tn.U[on][tn.hazine]) >>> 0;
    return { n, hak: tn.hak, D: tn.D, gece: !!tn.gece, hazine: tn.hazine, izin: tn.izin == null ? TUM : tn.izin, on, aday, aday0: aday, acik: [], kalan: tn.hak, durum: "hazir", ipucu: 0, kirik: null, keskin: 0, ag: tn.ag, U: tn.U, coz };
  }
  const acikMaske = T => { let m = T.on >= 0 ? 1 << T.on : 0; T.acik.forEach(a => { m |= 1 << a.v; }); return m >>> 0; };
  const kilitliMi = (T, v) => !(T.izin >> v & 1) && T.aday !== ((1 << v) >>> 0);
  function dokun(T, v) {
    const yok = { gecerli: false, tekrar: false, kilitli: false, d: -1, bulundu: false, bitti: null, elenen: null, adaySayisi: null, yakin: null, keskin: null, kirik: null, gizli: null };
    if (typeof v !== "number" || !Number.isInteger(v)) return yok;   // dize ("3") ve ondalık kabul edilmez
    if (!T || T.durum === "kazandi" || T.durum === "kaybetti" || !(v >= 0 && v < T.n)) return yok;
    if (acikMaske(T) >> v & 1) return Object.assign(yok, { tekrar: true });
    if (kilitliMi(T, v)) return Object.assign(yok, { kilitli: true });
    const once = T.aday, sira = T.acik.length, kPar = T.D - sira, U = T.U, d = U[v][T.hazine], am = acikMaske(T);
    const parK = kPar >= 1 && T.coz.korur(once, v, kPar);
    let kirikBu = false;
    if (!parK && !T.kirik) {
      const oneri = T.coz.enIyiDokunus(once, kPar, T.kalan, am);
      T.kirik = { adim: sira + 1, v, senEnBuyuk: T.coz.enBuyukSinif(once, v), oneri, oneriEnBuyuk: oneri >= 0 ? T.coz.enBuyukSinif(once, oneri) : 0, adayOnce: bitSay(once) };
      kirikBu = true;
    }
    let sonra = 0; for (let h = 0; h < T.n; h++) if ((once >> h & 1) && U[v][h] === d) sonra |= 1 << h;
    sonra >>>= 0;
    const elenen = bitler(once & ~sonra).sort((a, b) => U[v][a] - U[v][b] || a - b);
    T.aday = sonra; T.kalan--; T.acik.push({ v, d, adayOnce: bitSay(once), adaySonra: bitSay(sonra) });
    const bulundu = d === 0; T.durum = bulundu ? "kazandi" : T.kalan <= 0 ? "kaybetti" : "acik";
    const bitti = bulundu ? "kazandi" : T.kalan <= 0 ? "kaybetti" : null, adaySayisi = bitSay(sonra);
    const keskin = d > 0 && bitSay(once) >= 8 && adaySayisi <= 3; if (keskin) T.keskin++;
    const yakin = bitti === "kaybetti" ? (adaySayisi === 2 ? "iki" : adaySayisi === 1 ? "tek" : d === 1 ? "komsu" : null) : null;
    const bilgi = { elenen, adaySayisi, yakin, keskin, kirik: kirikBu };
    const r = { gecerli: true, tekrar: false, kilitli: false, d, bulundu, bitti, elenen: null, adaySayisi: null, yakin: null, keskin: null, kirik: null, gizli: null };
    if (T.gece && !bitti) r.gizli = bilgi; else Object.assign(r, bilgi);
    return r;
  }
  function yeniden(T, dokunuslar) {
    const l = Array.isArray(dokunuslar) ? dokunuslar : [];
    for (let i = 0; i < l.length; i++) { const r = dokun(T, l[i]); if (!r.gecerli) return { tamam: false, adim: i }; }
    return { tamam: true, adim: l.length };
  }
  function ipucu(T) { if (!T || T.durum === "kazandi" || T.durum === "kaybetti") return -1; return T.coz.enIyiDokunus(T.aday, T.D - T.acik.length, T.kalan, acikMaske(T)); }
  const kirilma = T => (T && T.kirik) || null;
  function ilkEnIyi(T) {
    const om = T.on >= 0 ? 1 << T.on : 0, kume = T.coz.enIyiKume(T.aday0, T.D, T.hak, om), dugum = T.coz.enIyiDokunus(T.aday0, T.D, T.hak, om);
    return { dugum, kume, oyuncuIyi: T.acik.length > 0 && !!(kume >> T.acik[0].v & 1) };
  }
  function yildizOnizle(T) { const dk = T.acik.length; if (!T.kirik && !T.ipucu && dk < T.D) return 3; if (dk < T.D) return 2; return 1; }

  // ---------- yıldız, puan ----------
  function yildizHesapla(o) {
    if (!o || !o.kazandi) return 0;
    if (o.dokunus <= o.D) return o.temiz && !o.ipucu ? 3 : 2;
    return 1;
  }
  const durakKazandi = d => !!d && Array.isArray(d.d) && d.d.length > 0 && d.d[d.d.length - 1] === 0;
  function gunYildiz(dr) {
    if (!Array.isArray(dr) || dr.length < 3 || !dr.every(durakKazandi)) return 0;
    const top = dr.reduce((s, d) => s + d.t.length, 0), sD = dr.reduce((s, d) => s + d.D, 0);
    if (top <= sD) return dr.every(d => !d.k) ? 3 : 2;
    return 1;
  }
  const hizPrimi = sn => Math.round(30 * sinirla((20 - (Number(sn) || 0)) / 15, 0, 1));
  const carpan = iz => 1 + Math.min(Math.max(0, iz || 0), 10) * 0.1;
  function puanHesapla(o) { const taban = 100 + 60 * Math.max(0, o.D - o.dokunus) + hizPrimi(o.sn); return Math.round(taban * carpan(o.iz)); }
  function serbestSonuc(kosu, s) {
    const k = Object.assign({}, kosu); let tur, kazanilan = 0;
    if (!s.kazandi) { tur = "kayip"; k.yedek -= 2; k.iz = 0; }
    else {
      if (s.dokunus < s.D) { tur = "hizli"; k.iz += 1; k.yedek = Math.min(5, k.yedek + 1); }
      else if (s.dokunus === s.D) tur = "tam";
      else { tur = "ustu"; k.yedek -= 1; k.iz = 0; }
      kazanilan = puanHesapla({ D: s.D, dokunus: s.dokunus, sn: s.sn, iz: k.iz }); k.puan += kazanilan; k.cozulen += 1;
    }
    k.enIz = Math.max(k.enIz || 0, k.iz); k.i += 1; k.bitti = k.yedek <= 0; k.son = { tur, puan: kazanilan };
    return k;
  }

  // ---------- günlük: doğrulama, paylaşım, seri ----------
  function gunDogrula(kayit, tanim) {
    try {
      if (!kayit || !tanim || kayit.u !== URETIC_SURUM || tanim.u !== URETIC_SURUM || !Array.isArray(kayit.dr) || kayit.dr.length > 3) return false;
      for (let i = 0; i < kayit.dr.length; i++) {
        const d = kayit.dr[i], tn = tanim.duraklar[i];
        if (!d || d.h !== tn.hazine || d.D !== tn.D || d.hak !== tn.hak || !Array.isArray(d.t) || !Array.isArray(d.d) || d.t.length !== d.d.length || d.t.length > tn.hak) return false;
        if (i < kayit.dr.length - 1 && !durakKazandi(d)) return false;
        const T = turYeni(tn), r = yeniden(T, d.t); if (!r.tamam) return false;
        for (let j = 0; j < d.t.length; j++) if (T.acik[j].d !== d.d[j]) return false;
        if (Array.isArray(d.a)) for (let j = 0; j < d.a.length && j < T.acik.length; j++) if (T.acik[j].adaySonra !== d.a[j]) return false;
      }
      return true;
    } catch (e) { return false; }
  }
  const KARE = ["🟩", "🟥", "🟧", "🟨", "🟦"], RAKAM = ["1️⃣", "2️⃣", "3️⃣"];
  function paylasimMetni(kayit, k, ad, seri) {
    const dr = (kayit && Array.isArray(kayit.dr)) ? kayit.dr : [], sat = ["🧭 " + ad + " " + k];
    let top = 0, sD = 0, kayip = false;
    for (let i = 0; i < 3; i++) {
      const d = dr[i];
      if (!d || !Array.isArray(d.d) || !d.d.length) { sat.push(RAKAM[i] + " ⬜"); if (d && typeof d.D === "number") sD += d.D; continue; }
      const kaz = durakKazandi(d), bitmis = kaz || d.d.length >= d.hak;
      let kare = d.d.map(x => KARE[Math.min(4, Math.max(0, x))]).join(""), sayi = d.d.join("-");
      if (!kaz && bitmis) { kare += "⬛"; sayi += "-✗"; kayip = true; }
      const n0 = typeof d.n === "number" && d.n > 0 ? d.n : null, a = Array.isArray(d.a) ? d.a : [];
      const iz = (n0 != null ? [n0] : []).concat(a.slice(0, Math.max(0, d.d.length - 1)));
      sat.push(RAKAM[i] + " " + kare + " " + sayi + (iz.length ? " (" + iz.join("→") + ")" : ""));
      top += d.d.length; sD += d.D;
    }
    const y = kayit ? Math.max(0, Math.min(3, kayit.y | 0)) : 0, bitti = kayit && kayit.s === "k";
    if (!bitti) kayip = kayip || (kayit && kayit.s === "y");
    sat.push("👆" + (kayip ? "✗" : top) + " · 🎯" + sD + " · " + "⭐".repeat(y) + "☆".repeat(3 - y));
    if (seri > 0) sat.push("🔥" + seri);
    return sat.join("\n");
  }
  const iki = n => (n < 10 ? "0" : "") + n;
  function tarihAnahtar(d) { const t = d instanceof Date ? d : new Date(d); if (isNaN(t)) return null; return t.getFullYear() + "-" + iki(t.getMonth() + 1) + "-" + iki(t.getDate()); }
  function gunNo(k) { const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof k === "string" ? k : ""); if (!r) return NaN; const y = +r[1], a = +r[2], g = +r[3]; if (y < 2000 || y > 2999 || a < 1 || a > 12 || g < 1 || g > 31) return NaN; const ms = Date.UTC(y, a - 1, g), dt = new Date(ms); if (dt.getUTCMonth() !== a - 1 || dt.getUTCDate() !== g) return NaN; return Math.round(ms / 86400000); }
  function noGun(n) { const d = new Date(n * 86400000); return d.getUTCFullYear() + "-" + iki(d.getUTCMonth() + 1) + "-" + iki(d.getUTCDate()); }
  function parSerisi(gun, bugun) {   // art arda "toplam ≤ hedef" ile kazanılan gün (bugün oynanmadıysa dünden geriye sayılır)
    const g0 = gunNo(bugun); if (isNaN(g0) || !gun) return 0;
    const iyi = n => { const k = gun[noGun(n)]; return !!k && k.s === "k" && k.y >= 2; };
    let n = g0; if (!iyi(n)) { const b = gun[noGun(n)]; if (b && b.s !== "a") return 0; n--; }
    let s = 0; while (iyi(n)) { s++; n--; }
    return s;
  }

  // ---------- kayıt ----------
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const sayi = (x, a, b, v) => { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" ? Number(x) : NaN); return Number.isFinite(n) ? sinirla(Math.floor(n), a, b) : v; };
  const ikili = (x, v) => (x === 1 || x === true ? 1 : x === 0 || x === false ? 0 : v);
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, ap: {}, dn: {}, altin: 0, bitti120: false, rekor: 0, enAg: 0, enIz: 0, enParSeri: 0, gun: {},
      ist: { tur: 0, bulundu: 0, kayip: 0, dokunus: 0, parAlti: 0, tekAtis: 0, keskin: 0, serbestKosu: 0 }, ay: { ses: 1, tit: 1, onay: 0 }, gorulen: { ogr: 0, balon: {}, kavram: {} } };
  }
  const BILINEN = ["v", "max", "y", "ap", "dn", "altin", "bitti120", "rekor", "enAg", "enIz", "enParSeri", "gun", "ist", "ay", "gorulen"];
  // ileri sürümden gelen bilinmeyen alt alanlar: yalnız ilkel değerler (sayı/kısa dize/boole), güvenli anahtarlar, en çok 40 adet
  function bilinmeyenKopya(kaynak, hedef) {
    if (!nesneMi(kaynak)) return; let n = 0;
    Object.keys(kaynak).forEach(k => {
      if (n >= 40 || !guvenli(k) || !/^[A-Za-z0-9_]{1,24}$/.test(k) || Object.prototype.hasOwnProperty.call(hedef, k)) return;
      const x = kaynak[k];
      if (typeof x === "boolean" || (typeof x === "number" && Number.isFinite(x)) || (typeof x === "string" && x.length <= 200)) { hedef[k] = x; n++; }
    });
  }
  const tamDizi = (l, ust, a, b) => { if (!Array.isArray(l)) return []; const s = []; for (let i = 0; i < l.length && s.length < ust; i++) { const x = l[i]; if (typeof x === "number" && Number.isInteger(x) && x >= a && x <= b) s.push(x); else return s; } return s; };
  function gunTemizle(g, ic) {
    if (!nesneMi(g)) return null;
    const o = { u: sayi(g.u, 0, 999, 0), s: g.s === "k" || g.s === "y" ? g.s : "a", y: sayi(g.y, 0, 3, 0), dr: [] };
    if (g.ss === 1 || g.ss === true) o.ss = 1;
    if (Array.isArray(g.dr)) for (let i = 0; i < g.dr.length && i < 3; i++) {
      const d = g.dr[i]; if (!nesneMi(d)) break;
      const e = { t: tamDizi(d.t, 8, 0, 19), d: tamDizi(d.d, 8, 0, 19), a: tamDizi(d.a, 8, 0, 20), h: sayi(d.h, 0, 19, 0), D: sayi(d.D, 1, 7, 3), hak: sayi(d.hak, 1, 8, 3) };
      const nn = sayi(d.n, 2, 20, 0); if (nn >= 2) e.n = nn;   // n yoksa alan yazılmaz (0 değil)
      if (d.k === 1 || d.k === true) e.k = 1;
      o.dr.push(e);
    }
    bilinmeyenKopya(g, o);
    if (nesneMi(g.onceki) && !ic) {   // yalnız bir düzey: önceki kaydın kendi "onceki"si düşer (sınırsız iç içe büyüme yok)
      const oc = gunTemizle(g.onceki, true); if (oc) o.onceki = oc;
    }
    return o;
  }
  function kayitTemizle(ham) {
    const d = varsayilanKayit();
    try {
      if (!nesneMi(ham)) return d;
      Object.keys(ham).forEach(k => { if (guvenli(k) && BILINEN.indexOf(k) < 0) d[k] = ham[k]; });   // bilinmeyen alanlar korunur (ileri sürüm)
      d.max = sayi(ham.max, 1, TOPLAM_BOLUM, 1);
      const noAl = (kaynak, hedef, a, b) => { if (!nesneMi(kaynak)) return; let n = 0; Object.keys(kaynak).forEach(k => { if (n >= 400 || !guvenli(k) || !/^\d{1,3}$/.test(k)) return; const no = +k; if (no < 1 || no > TOPLAM_BOLUM) return; const v = sayi(kaynak[k], a, b, 0); if (v > 0) { hedef[String(no)] = v; n++; } }); };
      noAl(ham.y, d.y, 0, 3); noAl(ham.ap, d.ap, 0, 1); noAl(ham.dn, d.dn, 0, 9999);
      d.altin = sayi(ham.altin, 0, 1e7, 0); d.bitti120 = ham.bitti120 === true;
      d.rekor = sayi(ham.rekor, 0, 1e9, 0); d.enAg = sayi(ham.enAg, 0, 1e6, 0); d.enIz = sayi(ham.enIz, 0, 1e6, 0); d.enParSeri = sayi(ham.enParSeri, 0, 1e6, 0);
      if (nesneMi(ham.gun)) {
        const ks = Object.keys(ham.gun).filter(k => guvenli(k) && !isNaN(gunNo(k))).sort();
        ks.slice(Math.max(0, ks.length - 400)).forEach(k => { const g = gunTemizle(ham.gun[k]); if (g) d.gun[k] = g; });
      }
      if (nesneMi(ham.ist)) { Object.keys(d.ist).forEach(k => { d.ist[k] = sayi(ham.ist[k], 0, 1e9, 0); }); bilinmeyenKopya(ham.ist, d.ist); }
      if (nesneMi(ham.ay)) { d.ay.ses = ikili(ham.ay.ses, 1); d.ay.tit = ikili(ham.ay.tit, 1); d.ay.onay = ikili(ham.ay.onay, 0); bilinmeyenKopya(ham.ay, d.ay); }
      if (nesneMi(ham.gorulen)) {
        d.gorulen.ogr = ikili(ham.gorulen.ogr, 0);
        ["balon", "kavram"].forEach(a => { const kaynak = ham.gorulen[a]; if (!nesneMi(kaynak)) return; let n = 0; Object.keys(kaynak).forEach(k => { if (n < 40 && guvenli(k) && /^[a-z0-9_]{1,16}$/i.test(k) && kaynak[k]) { d.gorulen[a][k] = 1; n++; } }); });
      }
    } catch (e) { return varsayilanKayit(); }
    return d;
  }
  // depodan okur; yüklerken HİÇ yazmaz. Bozuk: ayrıştırılamayan JSON ya da düz nesne olmayan değer (null, dizi, sayı, dize, boole).
  function kayitOku(depo, anahtar) {
    let ham = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    try { const o = JSON.parse(ham); if (nesneMi(o)) return { kayit: kayitTemizle(o), bozuk: null }; } catch (e) {}
    return { kayit: varsayilanKayit(), bozuk: String(ham).slice(0, 20000) };
  }
  const gunDokunus = g => (g && Array.isArray(g.dr) ? g.dr.reduce((s, d) => s + (Array.isArray(d.t) ? d.t.length : 0), 0) : 0);
  // iki sekme: bellekteki kayıt ile depodaki birleştirilir (saf; hiçbir ilerleme ezilmez)
  function kayitBirlestir(bellek, depodaki) {
    const a = kayitTemizle(bellek), b = kayitTemizle(depodaki);
    Object.keys(b).forEach(k => { if (guvenli(k) && BILINEN.indexOf(k) < 0 && !(k in a)) a[k] = b[k]; });
    ["max", "rekor", "enAg", "enIz", "enParSeri", "altin"].forEach(k => { a[k] = Math.max(a[k], b[k]); });
    a.bitti120 = a.bitti120 || b.bitti120;
    ["y", "dn", "ap"].forEach(al => { Object.keys(b[al]).forEach(k => { a[al][k] = Math.max(a[al][k] || 0, b[al][k]); }); });
    ["balon", "kavram"].forEach(al => { Object.keys(b.gorulen[al]).forEach(k => { a.gorulen[al][k] = 1; }); });
    a.gorulen.ogr = a.gorulen.ogr || b.gorulen.ogr;
    ["ay", "ist"].forEach(al => { Object.keys(b[al]).forEach(k => { if (guvenli(k) && !(k in a[al])) a[al][k] = b[al][k]; }); });
    Object.keys(b.gun).forEach(k => {
      const x = a.gun[k], y = b.gun[k];
      if (!x) { a.gun[k] = y; return; }
      const xb = x.s !== "a", yb = y.s !== "a";
      if (xb) return; if (yb) { a.gun[k] = y; return; }
      if (x.onceki && !y.onceki) return;
      if (gunDokunus(y) > gunDokunus(x)) a.gun[k] = y;
    });
    const ks = Object.keys(a.gun).sort(); ks.slice(0, Math.max(0, ks.length - 400)).forEach(k => { delete a.gun[k]; });
    Object.keys(a.ist).forEach(k => { if (typeof a.ist[k] === "number" && typeof b.ist[k] === "number") a.ist[k] = Math.max(a.ist[k], b.ist[k]); });
    return a;
  }
  function istatistik(S) {
    let yildiz = 0; Object.keys(S.y).forEach(k => { yildiz += S.y[k]; });
    return { bolum: Object.keys(S.y).length, yildiz, pusula: Object.keys(S.ap).length, rekor: S.rekor, enAg: S.enAg, enIz: S.enIz, enParSeri: S.enParSeri };
  }

  const SI = { SURUM, URETIC_SURUM, SUT, TOPLAM_BOLUM, BOLGE_BOY, MAKS_DENEME, HAVUZ, ERKEN_KES, KAYIT_ANAHTAR, BOLGE, GUN_TABLO, N0, CESNI, GECE_N,
    tohumla, rng, satKur, duzN, payDuz, profil, profilUygula, agUret, geometriDenetle, uzakliklar, komsular, cozucu, agSec, yedekAg, hazineSec, bolum, gunluk, gunDogrula,
    serbestAg, serbestNo, serbestPay, serbestSonuc, turYeni, dokun, yeniden, ipucu, kirilma, ilkEnIyi, yildizOnizle, yolBul, halka, acikMaske, kilitliMi, bitSay, bitler, durakKazandi,
    yildizHesapla, gunYildiz, puanHesapla, hizPrimi, carpan, paylasimMetni, parSerisi, tarihAnahtar, gunNo, varsayilanKayit, kayitTemizle, kayitOku, kayitBirlestir, istatistik };
  if (typeof module !== "undefined" && module.exports) module.exports = SI;
  kok.SI = SI;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
