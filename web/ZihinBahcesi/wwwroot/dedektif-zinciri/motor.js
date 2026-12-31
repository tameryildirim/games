"use strict";
// Dedektif Zinciri · saf mantık (DOM yok). Vaka üretimi + çözücüler.
// Üç tür bulmaca, üçünde de gizli durum "katil" ve her vaka KESİN TEK KATİLE çıkacak biçimde çözücüyle doğrulanır:
//   A  Yalancı  : her şüpheli bir ifade verir; yalancı kümesi kurala bağlı (R1–R4) + nesne delilleri (katilin özellikleri).
//   B  Alibi    : n şüpheli × 3 zaman dilimi × n oda (Latin dikdörtgeni); delillerle çıkan odadan katil bulunur.
//   C  Zaman    : olayların (ziyaretler, telefon, ölüm) sıralaması; telefon ile ölüm arasında gelen TEK kişi katildir.
// Kural (B ve C): katil dışında herkesin ifadesi doğrudur; katilin ifadesi yanlıştır.
const DZM = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function rng(x) { let a = x >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let y = Math.imul(a ^ (a >>> 15), 1 | a); y ^= y + Math.imul(y ^ (y >>> 7), 61 | y); return ((y ^ (y >>> 14)) >>> 0) / 4294967296; }; }
  const popc = x => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wpick = (r, list, w) => { let top = 0; const ws = list.map(x => { const v = w(x); top += v; return v; }); let x = r() * top; for (let i = 0; i < list.length; i++) { x -= ws[i]; if (x <= 0) return list[i]; } return list[list.length - 1]; };
  const hash = (a, b) => (Math.imul(a + 1, 2654435761) ^ Math.imul(b + 7, 0x9E3779B1) ^ 0x5bd1e995) >>> 0;

  const ATTR_N = 4; // 0 sigara · 1 gözlük · 2 şapka · 3 atkı

  // ===================== A · Yalancı =====================
  function hipA(kt, n, k) {
    const o = [];
    for (let m = 1; m < (1 << n); m++) {
      const pc = popc(m);
      for (let c = 0; c < n; c++) {
        const b = (m >> c) & 1;
        if (kt === "R1") { if (m === (1 << c)) o.push({ c, m }); }
        else if (kt === "R2") { if (pc === k && b) o.push({ c, m }); }
        else if (kt === "R3") { if (pc === k && !b) o.push({ c, m }); }
        else if (kt === "R4") { if (b && pc < n) o.push({ c, m }); }
      }
    }
    return o;
  }
  function degA(p, h) {
    const li = i => (h.m >> i) & 1;
    switch (p.k) {
      case "A": return h.c === p.a;
      case "N": return h.c !== p.a;
      case "L": return !!li(p.a);
      case "H": return !li(p.a);
      case "E": return h.c === p.a || h.c === p.b;
      case "S": return li(p.a) === li(p.b);
      case "D": return li(p.a) !== li(p.b);
    }
    return false;
  }
  function etkin(cs, o) {
    const top = cs.st.length + cs.ev.length, on = new Array(top).fill(true);
    if (o && o.sadece) { on.fill(false); o.sadece.forEach(i => { on[i] = true; }); }
    if (o && o.haric) o.haric.forEach(i => { on[i] = false; });
    return on;
  }
  function cozA(cs, o) {
    const on = etkin(cs, o), n = cs.n, ns = cs.st.length, su = new Set();
    hipA(cs.kural.t, n, cs.kural.k).forEach(h => {
      for (let j = 0; j < cs.ev.length; j++) {
        if (!on[ns + j]) continue; const e = cs.ev[j], has = (cs.sup[h.c].at >> e.a) & 1;
        if (e.k === "T" ? !has : !!has) return;
      }
      for (let i = 0; i < ns; i++) {
        if (!on[i]) continue; const st = cs.st[i], honest = !((h.m >> st.sp) & 1);
        if (degA(st.p, h) !== honest) return;
      }
      su.add(h.c);
    });
    return [...su].sort((a, b) => a - b);
  }
  function propHavuzu(n, sp, ikili) {
    const o = [];
    for (let a = 0; a < n; a++) { if (a !== sp) o.push({ k: "A", a }); o.push({ k: "N", a }); if (a !== sp) o.push({ k: "L", a }, { k: "H", a }); }
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if (a !== sp && b !== sp) o.push({ k: "E", a, b }); if (ikili && a !== sp && b !== sp) o.push({ k: "S", a, b }, { k: "D", a, b }); }
    return o;
  }
  function uretA(spec, r, sup) {
    const n = spec.n, kural = spec.kural, hs = hipA(kural.t, n, kural.k).filter(h => h.c === spec.k);
    if (!hs.length) return null;
    const ikili = spec.ikili !== false && (spec.id > 8 || n >= 5);
    const kolay = spec.id <= 3;
    for (let dn = 0; dn < 900; dn++) {
      const h = pick(r, hs), c = h.c;
      // nesne delilleri
      const ev = [], adet = kolay ? 0 : 1 + (r() < .5 ? 1 : 0) + (dn > 300 ? 1 : 0);
      const ozl = shuffle(r, [0, 1, 2, 3]);
      for (let a of ozl) {
        if (ev.length >= adet) break;
        const var_ = (sup[c].at >> a) & 1, kimde = sup.filter(s => ((s.at >> a) & 1) === var_).length;
        if (kimde === n) continue; // herkeste aynı: bilgi vermez
        ev.push({ k: var_ ? "T" : "F", a, v: Math.floor(r() * 3) });
      }
      const st = [];
      for (let sp = 0; sp < n; sp++) {
        const honest = !((h.m >> sp) & 1), havuz = propHavuzu(n, sp, ikili).filter(p => degA(p, h) === honest);
        if (!havuz.length) { st.length = 0; break; }
        const p = wpick(r, havuz, q => (q.k === "S" || q.k === "D") ? 1.2 : (q.k === "A" && q.a === sp) ? .7 : 1);
        st.push({ sp, p, v: Math.floor(r() * 3) });
      }
      if (st.length !== n) continue;
      const cs = { g: "A", n, kural, sup, st, ev };
      const su = cozA(cs);
      if (su.length !== 1 || su[0] !== c) continue;
      if (spec.id > 3) { let tek = false; for (let i = 0; i < n + ev.length && !tek; i++) if (cozA(cs, { sadece: [i] }).length === 1) tek = true; if (tek) continue; }
      return { st, ev };
    }
    return null;
  }

  // ===================== B · Alibi (Latin dikdörtgeni) =====================
  const TS = 3, RECT = {};
  function permler(n) { const o = [], a = Array.from({ length: n }, (_, i) => i); (function f(k) { if (k === n) { o.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; f(k + 1); [a[k], a[i]] = [a[i], a[k]]; } })(0); return o; }
  function rects(n) {
    if (RECT[n]) return RECT[n];
    const P = permler(n), out = [];
    for (const p0 of P) for (const p1 of P) { let ok = true; for (let i = 0; i < n; i++) if (p1[i] === p0[i]) { ok = false; break; } if (!ok) continue;
      for (const p2 of P) { ok = true; for (let i = 0; i < n; i++) if (p2[i] === p0[i] || p2[i] === p1[i]) { ok = false; break; } if (!ok) continue; for (let i = 0; i < n; i++) out.push(p0[i]); for (let i = 0; i < n; i++) out.push(p1[i]); for (let i = 0; i < n; i++) out.push(p2[i]); } }
    return (RECT[n] = { n, say: out.length / (TS * n), a: Int8Array.from(out) });
  }
  const evOkB = (R, g, e) => { const n = R.n, b = g * TS * n; if (e.k === "P") return R.a[b + e.t * n + e.i] === e.r; if (e.k === "X") return R.a[b + e.t * n + e.i] !== e.r; return Math.abs(R.a[b + e.t * n + e.i] - R.a[b + e.t * n + e.j]) === 1; };
  function cozB(cs, o) {
    const on = etkin(cs, o), n = cs.n, ns = cs.st.length, R = rects(n), su = new Set(), max2 = o && o.max2;
    let cand = []; for (let g = 0; g < R.say; g++) cand.push(g);
    for (let j = 0; j < cs.ev.length; j++) { if (!on[ns + j]) continue; const e = cs.ev[j]; cand = cand.filter(g => evOkB(R, g, e)); }
    for (const g of cand) {
      const b = g * TS * n; let c = -1; for (let i = 0; i < n; i++) if (R.a[b + cs.ts * n + i] === cs.rs) { c = i; break; }
      let ok = true;
      for (let i = 0; i < ns && ok; i++) { if (!on[i]) continue; const st = cs.st[i], dogru = R.a[b + st.t * n + st.sp] === st.r; if (dogru !== (st.sp !== c)) ok = false; }
      if (ok) { su.add(c); if (max2 && su.size >= 2) break; }
    }
    return [...su].sort((a, b) => a - b);
  }
  function uretB(spec, r) {
    const n = spec.n, R = rects(n);
    for (let dn = 0; dn < 60; dn++) {
      const g = Math.floor(r() * R.say), b = g * TS * n, room = (t, i) => R.a[b + t * n + i];
      const ts = Math.floor(r() * TS), c = spec.k, rs = room(ts, c);
      // ifadeler: katil dışındakiler doğru, katil yanlış
      const st = [];
      for (let sp = 0; sp < n; sp++) {
        if (sp !== c) { const t = Math.floor(r() * TS); st.push({ sp, t, r: room(t, sp), v: Math.floor(r() * 3) }); }
        else {
          const olas = []; for (let t = 0; t < TS; t++) for (let q = 0; q < n; q++) if (q !== room(t, c)) olas.push({ t, r: q, w: t === ts ? 3 : 1 });
          const p = wpick(r, olas, x => x.w); st.push({ sp, t: p.t, r: p.r, v: Math.floor(r() * 3) });
        }
      }
      // delil havuzu
      const havuz = [];
      for (let i = 0; i < n; i++) for (let t = 0; t < TS; t++) {
        havuz.push({ k: "P", i, t, r: room(t, i), v: Math.floor(r() * 3) });
        for (let q = 0; q < n; q++) if (q !== room(t, i)) havuz.push({ k: "X", i, t, r: q, v: Math.floor(r() * 3) });
        for (let j = 0; j < n; j++) if (j !== i && Math.abs(room(t, i) - room(t, j)) === 1 && i < j) havuz.push({ k: "J", i, j, t, v: Math.floor(r() * 3) });
      }
      const kar = shuffle(r, havuz), ev = [];
      const cs = { g: "B", n, ts, rs, st, ev };
      const wk = e => e.k === "P" ? 1 : e.k === "J" ? 2.2 : 1.6;
      let bulundu = false;
      for (let it = 0; it < 14 && !bulundu; it++) {
        const e = wpick(r, kar, wk); kar.splice(kar.indexOf(e), 1); ev.push(e);
        if (ev.length >= 3) { const su = cozB(cs, { max2: true }); if (su.length === 1 && su[0] === c) bulundu = true; }
      }
      if (!bulundu) continue;
      // fazlalıkları ayıkla (en az 3 delil kalsın)
      for (let j = ev.length - 1; j >= 0 && ev.length > 3; j--) { const kopya = ev.slice(); kopya.splice(j, 1); const su = cozB({ g: "B", n, ts, rs, st, ev: kopya }, { max2: true }); if (su.length === 1 && su[0] === c) { ev.splice(j, 1); } }
      return { st, ev, ts, rs, truth: { grid: Array.from({ length: TS }, (_, t) => Array.from({ length: n }, (_, i) => room(t, i))) } };
    }
    return null;
  }

  // ===================== C · Zaman sıralaması =====================
  const WC = {};
  function dunyalarC(n) {
    if (WC[n]) return WC[n];
    const m = n + 2, out = [], P = permler(m); // P[k] = sıra (pozisyon → olay)
    for (const sira of P) {
      const pos = new Array(m); sira.forEach((e, k) => { pos[e] = k; });
      if (pos[n] >= pos[n + 1]) continue; let c = -1, say = 0;
      for (let i = 0; i < n; i++) if (pos[i] > pos[n] && pos[i] < pos[n + 1]) { c = i; say++; }
      if (say !== 1) continue; out.push({ pos, c });
    }
    return (WC[n] = out);
  }
  const evC = (pos, e) => e.k === "B" ? pos[e.a] < pos[e.b] : pos[e.b] === pos[e.a] + 1;
  function cozC(cs, o) {
    const on = etkin(cs, o), ns = cs.st.length, su = new Set(), max2 = o && o.max2;
    for (const w of dunyalarC(cs.n)) {
      let ok = true;
      for (let j = 0; j < cs.ev.length && ok; j++) if (on[ns + j] && !evC(w.pos, cs.ev[j])) ok = false;
      for (let i = 0; i < ns && ok; i++) if (on[i] && evC(w.pos, cs.st[i].p) !== (cs.st[i].sp !== w.c)) ok = false;
      if (ok) { su.add(w.c); if (max2 && su.size >= 2) break; }
    }
    return [...su].sort((a, b) => a - b);
  }
  function uretC(spec, r) {
    const n = spec.n, m = n + 2, W = dunyalarC(n).filter(w => w.c === spec.k);
    if (!W.length) return null;
    for (let dn = 0; dn < 80; dn++) {
      const w = pick(r, W), pos = w.pos, c = spec.k;
      const tum = []; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if (a !== b && !(a >= n && b >= n)) { tum.push({ k: "B", a, b }); tum.push({ k: "Z", a, b }); }
      const st = [];
      for (let sp = 0; sp < n; sp++) {
        const dogru = sp !== c, havuz = tum.filter(p => (p.a === sp || p.b === sp) && evC(pos, p) === dogru && !(p.k === "Z" && !dogru && r() < .6));
        if (!havuz.length) { st.length = 0; break; }
        const p = wpick(r, havuz, q => q.k === "Z" ? 1.4 : 1); st.push({ sp, p: { k: p.k, a: p.a, b: p.b }, v: Math.floor(r() * 3) });
      }
      if (st.length !== n) continue;
      const hav = tum.filter(p => evC(pos, p)), ev = [], kar = shuffle(r, hav);
      const cs = { g: "C", n, st, ev };
      let bulundu = false;
      for (let it = 0; it < 12 && !bulundu; it++) {
        const e = wpick(r, kar, q => q.k === "Z" ? 2.4 : (q.a >= n || q.b >= n) ? 1.6 : 1); kar.splice(kar.indexOf(e), 1); ev.push({ k: e.k, a: e.a, b: e.b, v: Math.floor(r() * 3) });
        if (ev.length >= 2) { const su = cozC(cs, { max2: true }); if (su.length === 1 && su[0] === c) bulundu = true; }
      }
      if (!bulundu) continue;
      for (let j = ev.length - 1; j >= 0 && ev.length > 2; j--) { const kopya = ev.slice(); kopya.splice(j, 1); const su = cozC({ g: "C", n, st, ev: kopya }, { max2: true }); if (su.length === 1 && su[0] === c) ev.splice(j, 1); }
      const sira = []; pos.forEach((k, e) => { sira[k] = e; });
      return { st, ev, truth: { sira } };
    }
    return null;
  }

  // ===================== vaka =====================
  const GOMLEK = ["#4a5a7a", "#7a3a3a", "#3a6a52", "#8a7a3a", "#6a3a7a", "#4a4a56", "#2f6f86", "#8a5a2a"];
  const TEN = ["#f1c6a0", "#dba982", "#b07a52", "#7a4b2e"];
  const SAC = ["#2a1a10", "#6b3a1a", "#c9a24a", "#8b8b90", "#a03020", "#111114"];
  const KRAVAT = ["#a02a2a", "#2a4a9a", "#2a8a4a", "#c9a24a"];
  function gorunum(r, n, isimler) {
    const gom = shuffle(r, GOMLEK), sup = [];
    for (let i = 0; i < n; i++) {
      const s = { ad: isimler[i], gomlek: gom[i % gom.length], ten: pick(r, TEN), sac: pick(r, SAC), sapka: Math.floor(r() * 6), gozluk: r() < .35, biyik: r() < .25, sigara: r() < .4, atki: r() < .3, kravat: pick(r, KRAVAT) };
      s.at = (s.sigara ? 1 : 0) | (s.gozluk ? 2 : 0) | (s.sapka >= 1 && s.sapka <= 3 ? 4 : 0) | (s.atki ? 8 : 0);
      sup.push(s);
    }
    return sup;
  }
  const SAATLER = [["20:30", "21:00", "21:30"], ["21:00", "21:30", "22:00"], ["22:00", "22:30", "23:00"], ["19:30", "20:00", "20:30"], ["23:00", "23:30", "00:00"]];
  function uret(spec) {
    const r0 = rng(hash(spec.id, spec.tohum || 1));
    const sup = gorunum(r0, spec.n, spec.isimler);
    for (let dn = 0; dn < 40; dn++) {
      const r = rng(hash(spec.id, (spec.tohum || 1) * 31 + dn)), cs = { id: spec.id, g: spec.g, n: spec.n, c: spec.k, yer: spec.yer, kural: spec.kural, sup, tohum: spec.tohum || 1 };
      let u = null;
      if (spec.g === "A") u = uretA(spec, r, sup); else if (spec.g === "B") u = uretB(spec, r); else u = uretC(spec, r);
      if (!u) continue;
      Object.assign(cs, u);
      if (spec.g === "B") { cs.saat = SAATLER[Math.floor(r() * SAATLER.length)]; cs.kural = { t: "B", k: 0 }; }
      if (spec.g === "C") cs.kural = { t: "C", k: 0 };
      cs.sayi = { st: cs.st.length, ev: cs.ev.length };
      return cs;
    }
    throw new Error("vaka üretilemedi: " + spec.id + " " + spec.g + spec.n);
  }
  function coz(cs, o) { return cs.g === "A" ? cozA(cs, o) : cs.g === "B" ? cozB(cs, o) : cozC(cs, o); }
  // ipucu çekirdeği: çözümü tek başına yetecek en küçük (açgözlü) ipucu kümesi; her üyesi küme içinde gereklidir.
  function gerekli(cs) {
    const top = cs.st.length + cs.ev.length, r = rng(hash(cs.id, 91)), sira = shuffle(r, Array.from({ length: top }, (_, i) => i)), dis = [];
    for (const i of sira) { const su = coz(cs, { haric: dis.concat([i]), max2: true }); if (su.length === 1) dis.push(i); }
    return sira.filter(i => !dis.includes(i)).sort((a, b) => a - b);
  }
  // masum bir şüpheli seç (ipucu 2): henüz elenmemiş masumlardan, rastgele ama deterministik
  function masumSec(cs, elenen, adim) {
    const kal = []; for (let i = 0; i < cs.n; i++) if (i !== cs.c && !elenen.includes(i)) kal.push(i);
    if (kal.length <= 1) return -1; // en az iki kişi (katil + 1) kalsın
    return kal[(hash(cs.id, adim) >>> 3) % kal.length];
  }
  return { rng, hash, pick, shuffle, popc, hipA, degA, cozA, cozB, cozC, coz, rects, dunyalarC, uret, gerekli, masumSec, gorunum, ATTR_N, TS, evC, evOkB, SAATLER };
})();
if (typeof module !== "undefined") module.exports = DZM;
