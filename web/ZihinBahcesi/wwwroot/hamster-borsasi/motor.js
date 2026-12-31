"use strict";
// Hamster Borsası · saf ekonomi motoru (DOM yok, rastgelelik yok: her şey tohumdan türer).
// Fiyat = taban × (1 + döngü + mevsim) × (1 + küçük gürültü) × haber çarpanı × (1 + oyuncu baskısı).
// Döngü evresi tohumdan gelir (grafiği okuyarak öğrenilir), mevsim bileşeni sabittir (oyunlar arası öğrenilir), haberler 2 tik önceden ilan edilir.
(function (G) {
  const IMP = .3, TG = 8, TS = 32, TIK_MS = 10000, OFFLINE_MAX = 1440, GECMIS = 30, GUNLUK_TIK = 18;
  const PI2 = Math.PI * 2;
  const MALLAR = [
    { id: "tohum",    taban: 10,  per: 7,  gen: .16, sa: .14, sp: 1.0, vol: .03, d: 40, ac: 0 },
    { id: "aycicegi", taban: 16,  per: 11, gen: .20, sa: .17, sp: 3.6, vol: .04, d: 30, ac: 0 },
    { id: "peynir",   taban: 34,  per: 9,  gen: .18, sa: .15, sp: 5.4, vol: .03, d: 24, ac: 250 },
    { id: "uzum",     taban: 70,  per: 13, gen: .22, sa: .18, sp: 2.2, vol: .05, d: 16, ac: 1200 },
    { id: "altin",    taban: 220, per: 17, gen: .26, sa: .16, sp: 4.4, vol: .06, d: 8,  ac: 6000 }
  ];
  const N = MALLAR.length;
  const UP = {   // sınır, maliyet(n) → n. seviyeye çıkış
    depo:     { max: 10, maliyet: n => Math.round(40 * Math.pow(1.6, n)) },
    tezgah:   { max: 5,  maliyet: n => Math.round(120 * Math.pow(1.9, n)) },
    defter:   { max: 3,  maliyet: n => [180, 900, 4000][n] },
    yardimci: { max: 3,  maliyet: n => [220, 1100, 5500][n] }
  };
  const CIRAK_PAY = .10;   // çırağın yaptığı satıştaki kârdan aldığı pay (zarardan almaz; gün ücreti yok)
  const UNVAN = [0, 1000, 10000, 50000, 250000];

  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function h32(a, b, c) {
    let h = (a | 0) ^ Math.imul((b | 0) + 0x9e3779b9, 0x85ebca6b) ^ Math.imul((c | 0) + 0x7f4a7c15, 0xc2b2ae35);
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) / 4294967296;
  }
  const gunden = t => Math.floor(t / TG);
  const mevsimNo = t => ((Math.floor(t / TG) % 4) + 4) % 4;

  // ───────────── haberler ─────────────
  const TIPLER = [
    { id: "kitlik",  c: [1.32, 1.55], dur: [3, 5], onc: 2, w: 3 },
    { id: "bolluk",  c: [.64, .78],   dur: [3, 5], onc: 2, w: 3 },
    { id: "festival", c: [1.2, 1.32], dur: [3, 4], onc: 2, w: 2 },
    { id: "rakipal", c: [1.1, 1.17],  dur: [2, 2], onc: 1, w: 2 },
    { id: "rakipsat", c: [.84, .9],   dur: [2, 2], onc: 1, w: 2 }
  ];
  const _ol = new Map();
  function olaylar(seed, gun) {
    const k = seed + ":" + gun; if (_ol.has(k)) return _ol.get(k);
    const r = mul((seed | 0) ^ Math.imul(gun + 7, 0x9E3779B1)), n = r() < .55 ? 2 : 1, used = [], out = [];
    const wt = TIPLER.reduce((a, b) => a + b.w, 0);
    for (let i = 0; i < n; i++) {
      let gi; do { gi = Math.floor(r() * N); } while (used.includes(gi)); used.push(gi);
      let x = r() * wt, tip = TIPLER[0]; for (const T of TIPLER) { if (x < T.w) { tip = T; break; } x -= T.w; }
      const bas = 3 + Math.floor(r() * 4), dur = tip.dur[0] + Math.floor(r() * (tip.dur[1] - tip.dur[0] + 1));
      const c = Math.round((tip.c[0] + r() * (tip.c[1] - tip.c[0])) * 100) / 100, st = gun * TG + bas;
      out.push({ gi, tip: tip.id, start: st, son: st + dur, ilan: st - tip.onc, c, rakip: tip.id.startsWith("rakip") ? Math.floor(r() * 3) : -1 });
    }
    if (_ol.size > 400) _ol.clear();
    _ol.set(k, out); return out;
  }
  function olayCarpan(seed, gi, t) {
    let m = 1; const g = gunden(t);
    for (let d = g - 1; d <= g; d++) for (const e of olaylar(seed, d)) if (e.gi === gi && t >= e.start && t < e.son) m *= e.c;
    return Math.max(.5, Math.min(1.8, m));
  }
  function yaklasan(seed, t) {   // şu an ilan edilmiş ya da süren haberler (en yakın başlangıç önce)
    const g = gunden(t), a = [];
    for (let d = g - 1; d <= g + 1; d++) for (const e of olaylar(seed, d)) if (e.ilan <= t && t < e.son) a.push(e);
    return a.sort((x, y) => x.start - y.start);
  }

  // ───────────── fiyat ─────────────
  function dongu(seed, gi, t) { const m = MALLAR[gi]; return m.gen * Math.sin(PI2 * t / m.per + h32(seed, gi, 5) * PI2); }
  function mevsim(gi, t) { const m = MALLAR[gi]; return m.sa * Math.sin(PI2 * t / TS + m.sp); }
  function model(seed, gi, t) { return MALLAR[gi].taban * (1 + dongu(seed, gi, t) + mevsim(gi, t)); }   // haber ve gürültüsüz "adil" eğri
  function tabanF(seed, gi, t) {
    const m = MALLAR[gi], gur = h32(seed, gi * 100003 + t, 17) * 2 - 1;
    return m.taban * (1 + dongu(seed, gi, t) + mevsim(gi, t)) * (1 + m.vol * gur) * olayCarpan(seed, gi, t);
  }
  const tabanFiyat = (seed, gi, t) => Math.max(1, Math.round(tabanF(seed, gi, t)));

  // ───────────── durum ─────────────
  const kapasite = s => s.mod === "gunluk" ? 30 : 20 + 12 * s.up.depo;
  const derinlik = (s, gi) => MALLAR[gi].d * (s.mod === "gunluk" ? 1 : 1 + .35 * s.up.tezgah);
  const komisyon = s => s.mod === "gunluk" ? .05 : Math.max(.02, .06 - .008 * s.up.tezgah);
  const stokTop = s => s.stok.reduce((a, b) => a + b, 0);
  const fiyat = (s, gi, t) => Math.max(1, Math.round(tabanF(s.seed, gi, t == null ? s.tick : t) * (1 + s.bas[gi])));
  const satisFiyat = (s, gi) => Math.floor(fiyat(s, gi) * (1 - komisyon(s)));
  const net = s => Math.round(s.para + s.stok.reduce((a, q, gi) => a + q * satisFiyat(s, gi), 0));

  function yeni(seed, mod, istat) {
    seed = seed | 0;
    const s = {
      v: 1, mod: mod || "pazar", seed, tick: 0, para: mod === "gunluk" ? 200 : 100, stok: new Array(N).fill(0), maliyet: new Array(N).fill(0), bas: new Array(N).fill(0),
      up: { depo: 0, tezgah: 0, defter: 0, yardimci: 0 }, emirler: [], siparis: [], itibar: 0, acik: MALLAR.map(m => mod === "gunluk" || m.ac === 0), enIyi: 0,
      hist: [], rapor: [], gunBas: 0, gunUcret: 0, siparisNo: 0, bitti: false, istat: istat || istatYeni()
    };
    for (let g = 0; g < N; g++) { const a = []; for (let t = -(GECMIS - 1); t <= 0; t++) a.push(tabanFiyat(seed, g, t)); s.hist.push(a); }
    s.enIyi = net(s); s.gunBas = s.enIyi;
    if (s.mod !== "gunluk") siparisYenile(s);
    return s;
  }
  const istatYeni = () => ({ alim: 0, satim: 0, kar: 0, enIyiTek: 0, teslim: 0, olayKar: 0, gun: 0, emirIs: 0, maxNet: 0 });

  // ───────────── işlemler ─────────────
  function al(s, gi, adet) {
    adet = Math.floor(adet);
    if (!(adet >= 1) || gi < 0 || gi >= N) return { ok: false, hata: "adet" };
    if (!s.acik[gi]) return { ok: false, hata: "kilitli" };
    if (s.bitti) return { ok: false, hata: "bitti" };
    const yer = kapasite(s) - stokTop(s); if (yer <= 0) return { ok: false, hata: "depo" };
    adet = Math.min(adet, yer);
    const d = derinlik(s, gi); let tutar = 0, n = 0, b = s.bas[gi], tb = tabanF(s.seed, gi, s.tick);
    for (let i = 0; i < adet; i++) {
      const p = Math.max(1, Math.round(tb * (1 + b)));
      if (tutar + p > s.para) break;
      tutar += p; n++; b = Math.min(.45, b + IMP / d);
    }
    if (n < 1) return { ok: false, hata: "para" };
    s.para -= tutar; s.stok[gi] += n; s.maliyet[gi] += tutar; s.bas[gi] = b; s.istat.alim += n;
    return { ok: true, adet: n, tutar, ort: tutar / n };
  }
  function sat(s, gi, adet, kaynak) {
    adet = Math.floor(adet);
    if (!(adet >= 1) || gi < 0 || gi >= N) return { ok: false, hata: "adet" };
    if (s.bitti) return { ok: false, hata: "bitti" };
    adet = Math.min(adet, s.stok[gi]); if (adet < 1) return { ok: false, hata: "stok" };
    const d = derinlik(s, gi), kom = komisyon(s); let gelir = 0, b = s.bas[gi], tb = tabanF(s.seed, gi, s.tick);
    for (let i = 0; i < adet; i++) { gelir += Math.floor(Math.max(1, Math.round(tb * (1 + b))) * (1 - kom)); b = Math.max(-.45, b - IMP / d); }
    const bazi = s.stok[gi] > 0 ? s.maliyet[gi] * adet / s.stok[gi] : 0, kar = gelir - bazi;
    s.para += gelir; s.stok[gi] -= adet; s.maliyet[gi] = s.stok[gi] > 0 ? Math.max(0, s.maliyet[gi] - bazi) : 0; s.bas[gi] = b;
    s.istat.satim += adet; if (kar > 0) { s.istat.kar += kar; if (kar > s.istat.enIyiTek) s.istat.enIyiTek = Math.round(kar); if (olayCarpan(s.seed, gi, s.tick) >= 1.25) s.istat.olayKar++; }
    return { ok: true, adet, gelir, kar: Math.round(kar) };
  }
  function ortMaliyet(s, gi) { return s.stok[gi] > 0 ? s.maliyet[gi] / s.stok[gi] : 0; }

  function yukselt(s, ad) {
    const u = UP[ad]; if (!u || s.mod === "gunluk") return { ok: false, hata: "yok" };
    const n = s.up[ad]; if (n >= u.max) return { ok: false, hata: "tam" };
    const m = u.maliyet(n); if (s.para < m) return { ok: false, hata: "para", maliyet: m };
    s.para -= m; s.up[ad] = n + 1; return { ok: true, maliyet: m };
  }
  const emirYuva = s => s.up.yardimci;
  function emirKur(s, e) {   // e: {gi, alt, ust, adet}; aynı çırağa yeniden kurulursa eskisi yerine geçer
    const gi = e.gi | 0, alt = Math.floor(e.alt), ust = Math.floor(e.ust), adet = Math.floor(e.adet);
    if (s.mod === "gunluk" || gi < 0 || gi >= N || !s.acik[gi] || !(alt >= 1) || !(ust > alt) || !(adet >= 1)) return { ok: false, hata: "gecersiz" };
    const ex = s.emirler.findIndex(x => x.gi === gi);
    if (ex < 0 && s.emirler.length >= emirYuva(s)) return { ok: false, hata: "yuva" };
    const o = { gi, alt, ust, adet, mod: "al", tut: 0 };
    if (ex >= 0) { o.tut = s.emirler[ex].tut; o.mod = o.tut > 0 ? "sat" : "al"; s.emirler[ex] = o; } else s.emirler.push(o);
    return { ok: true };
  }
  function emirSil(s, gi) { const i = s.emirler.findIndex(x => x.gi === gi); if (i >= 0) s.emirler.splice(i, 1); return i >= 0; }

  function siparisYenile(s) {
    const g = gunden(s.tick);
    s.siparis = s.siparis.filter(o => o.son >= g);
    if (s.siparis.length >= 3 || s.mod === "gunluk") return;
    const r = mul((s.seed | 0) ^ Math.imul(g + 91, 0x85ebca6b)), acik = []; s.acik.forEach((a, i) => { if (a) acik.push(i); });
    while (s.siparis.length < 3) {
      const gi = acik[Math.floor(r() * acik.length)], cap = kapasite(s), adet = Math.max(2, Math.round(cap * (.12 + .22 * r()) / (gi >= 3 ? 2 : 1)));
      let ort = 0; for (let k = 0; k < TG; k++) ort += model(s.seed, gi, g * TG + k); ort /= TG;
      const f = Math.max(2, Math.round(ort * (1.28 + .27 * r())));
      s.siparis.push({ id: ++s.siparisNo, gi, adet, fiyat: f, son: g + 1 + Math.floor(r() * 2) });
    }
  }
  function teslim(s, id) {
    const i = s.siparis.findIndex(o => o.id === id); if (i < 0) return { ok: false, hata: "yok" };
    const o = s.siparis[i]; if (s.stok[o.gi] < o.adet) return { ok: false, hata: "stok" };
    const bazi = s.maliyet[o.gi] * o.adet / s.stok[o.gi], tutar = o.adet * o.fiyat;
    s.stok[o.gi] -= o.adet; s.maliyet[o.gi] = s.stok[o.gi] > 0 ? Math.max(0, s.maliyet[o.gi] - bazi) : 0;
    s.para += tutar; s.itibar++; s.istat.teslim++; s.istat.kar += Math.max(0, tutar - bazi); s.siparis.splice(i, 1);
    return { ok: true, tutar };
  }

  function emirYurut(s, log) {
    for (const e of s.emirler) {
      const p = fiyat(s, e.gi);
      if (e.mod === "al") {
        if (p <= e.alt) {
          const k = Math.min(e.adet, Math.floor(s.para / p), kapasite(s) - stokTop(s)); if (k < 1) continue;
          const r = al(s, e.gi, k); if (r.ok) { e.tut = r.adet; e.mod = "sat"; s.istat.emirIs++; log.push({ k: "emirAl", gi: e.gi, n: r.adet }); }
        }
      } else if (p >= e.ust) {
        const r = sat(s, e.gi, Math.min(e.tut, s.stok[e.gi])); if (r.ok) { const pay = r.kar > 0 ? Math.floor(r.kar * CIRAK_PAY) : 0; s.para -= pay; e.tut = 0; e.mod = "al"; s.istat.emirIs++; log.push({ k: "emirSat", gi: e.gi, n: r.adet, kar: r.kar - pay, ucret: pay }); }
        else { e.tut = 0; e.mod = "al"; }
      }
    }
  }
  function acKontrol(s, log) {
    const n = net(s); if (n > s.enIyi) s.enIyi = n; if (n > s.istat.maxNet) s.istat.maxNet = n;
    MALLAR.forEach((m, gi) => { if (!s.acik[gi] && s.enIyi >= m.ac) { s.acik[gi] = true; log && log.push({ k: "ac", gi }); } });
  }

  function adim(s) {
    const log = [];
    if (s.bitti) return log;
    s.tick++;
    for (let g = 0; g < N; g++) {
      s.bas[g] = Math.abs(s.bas[g]) < .004 ? 0 : s.bas[g] * .65;
      const h = s.hist[g]; h.push(fiyat(s, g)); if (h.length > GECMIS) h.shift();
    }
    if (s.mod !== "gunluk") emirYurut(s, log);
    if (s.tick % TG === 0) {
      const gun = gunden(s.tick), u = 0;
      acKontrol(s, log);
      const nn = net(s);
      s.rapor.unshift({ gun, net: nn, fark: nn - s.gunBas, ucret: u }); if (s.rapor.length > 6) s.rapor.pop();
      log.push({ k: "gunSonu", gun, fark: nn - s.gunBas, ucret: u }); s.gunBas = nn; s.istat.gun++;
      siparisYenile(s);
    }
    acKontrol(s, log);
    if (s.mod === "gunluk" && s.tick >= GUNLUK_TIK) { s.bitti = true; log.push({ k: "bitti" }); }
    return log;
  }

  // Çevrimdışı: yalnız çırakların emirleri ve ücretleri işler (elle işlem yok); üst sınırlı, tik hızı çevrimiçi ile aynı.
  function cevrimdisi(s, ms) {
    ms = +ms; if (!isFinite(ms) || ms < 0) ms = 0;
    const tik = Math.max(0, Math.min(OFFLINE_MAX, Math.floor(ms / TIK_MS))), n0 = net(s), p0 = s.para, hep = [];
    let emir = 0, ucret = 0, kar = 0;
    for (let i = 0; i < tik; i++) {
      const l = adim(s);
      for (const x of l) { if (x.k === "emirAl" || x.k === "emirSat") emir++; if (x.k === "emirSat") { kar += x.kar; ucret += x.ucret; } }
    }
    const t1 = s.tick, g0 = gunden(t1 - tik); const olay = [];
    for (let g = g0; g <= gunden(t1); g++) for (const e of olaylar(s.seed, g)) if (e.start > t1 - tik && e.start <= t1) olay.push(e);
    return { tik, sn: tik * TIK_MS / 1000, net0: n0, net1: net(s), para0: p0, para1: s.para, emir, ucret, kar, olay: olay.slice(-3), kesildi: ms / TIK_MS > OFFLINE_MAX };
  }

  // ───────────── bot (denge testi + "Usta" ölçütü) ─────────────
  function bot(s, o) {
    o = o || {}; const ileri = o.ileri == null ? 8 : o.ileri, esik = o.esik == null ? 1.07 : o.esik;
    const fee = komisyon(s);
    for (let gi = 0; gi < N; gi++) {   // sat: yaklaşan penceredeki tepe şimdiki fiyattan en fazla %2 yüksekse
      if (s.stok[gi] < 1) continue;
      let mx = 0; for (let k = 1; k <= ileri; k++) mx = Math.max(mx, fiyat(s, gi, s.tick + k));
      if (mx <= fiyat(s, gi) * 1.02) sat(s, gi, s.stok[gi]);
    }
    let en = -1, oran = esik;
    for (let gi = 0; gi < N; gi++) {
      if (!s.acik[gi]) continue;
      let mx = 0; for (let k = 1; k <= ileri; k++) mx = Math.max(mx, fiyat(s, gi, s.tick + k));
      const r = mx * (1 - fee) / Math.max(1, fiyat(s, gi) * (1 + IMP * Math.min(kapasite(s) - stokTop(s), Math.floor(s.para / Math.max(1, fiyat(s, gi)))) / derinlik(s, gi) / 2));
      if (r > oran) { oran = r; en = gi; }
    }
    if (en >= 0 && kapasite(s) - stokTop(s) > 0) al(s, en, kapasite(s));
  }
  function botOyna(s, tik, o) { for (let i = 0; i < tik && !s.bitti; i++) { bot(s, o); adim(s); } return net(s); }

  function gunlukYildiz(skor, usta) {   // usta: aynı gün aynı tohumda botun skoru
    const kar = skor - 200, ukar = Math.max(1, usta - 200), oran = kar / ukar;
    return oran >= .6 ? 3 : oran >= .3 ? 2 : kar > 0 ? 1 : 0;
  }
  function gunlukUsta(seed) { const s = yeni(seed, "gunluk"); return botOyna(s, GUNLUK_TIK); }

  // ───────────── tarih / seri ─────────────
  const gunStr = d => { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  function gunTohum(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; }
  function gunFark(a, b) {   // b - a gün
    const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    if (pa.length !== 3 || pb.length !== 3 || pa.concat(pb).some(x => !isFinite(x))) return NaN;
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 864e5);
  }
  function seriGuncelle(seri, bugun) {
    const s = { son: seri && typeof seri.son === "string" ? seri.son : "", sayi: seri && seri.sayi > 0 ? seri.sayi | 0 : 0, en: seri && seri.en > 0 ? seri.en | 0 : 0 };
    const f = s.son ? gunFark(s.son, bugun) : NaN;
    if (f === 0) return s;
    s.sayi = f === 1 ? s.sayi + 1 : 1; s.son = bugun; s.en = Math.max(s.en, s.sayi); return s;
  }
  function seriDurum(seri, bugun) {   // gösterim: bugün yapıldı mı, seri hâlâ canlı mı
    if (!seri || !seri.son) return { sayi: 0, canli: false, yapildi: false };
    const f = gunFark(seri.son, bugun);
    if (!isFinite(f) || f < 0) return { sayi: seri.sayi || 0, canli: true, yapildi: true };
    return { sayi: f <= 1 ? seri.sayi : 0, canli: f <= 1, yapildi: f === 0 };
  }

  // ───────────── rozetler ─────────────
  const ROZETLER = [
    { id: "ilkis",    ok: c => c.ist.alim >= 1 && c.ist.satim >= 1 },
    { id: "kar100",   ok: c => c.ist.kar >= 100 },
    { id: "haber",    ok: c => c.ist.olayKar >= 1 },
    { id: "siparis",  ok: c => c.ist.teslim >= 1 },
    { id: "siparis10", ok: c => c.ist.teslim >= 10 },
    { id: "peynir",   ok: c => c.s.acik[2] },
    { id: "altin",    ok: c => c.s.acik[4] },
    { id: "cirak",    ok: c => c.s.up.yardimci >= 1 },
    { id: "emir10",   ok: c => c.ist.emirIs >= 10 },
    { id: "defter",   ok: c => c.s.up.defter >= 3 },
    { id: "esnaf",    ok: c => c.ist.maxNet >= 1000 },
    { id: "zengin",   ok: c => c.ist.maxNet >= 10000 },
    { id: "gunluk",   ok: c => c.S.gunlukSay >= 1 },
    { id: "yildiz3",  ok: c => c.S.yildiz3 >= 1 },
    { id: "seri3",    ok: c => c.S.seriEn >= 3 },
    { id: "seri7",    ok: c => c.S.seriEn >= 7 }
  ];
  function rozetBak(rozet, ctx) {   // yeni kazanılanların kimliklerini döndürür; rozet nesnesini günceller
    const y = []; for (const r of ROZETLER) if (!rozet[r.id] && r.ok(ctx)) { rozet[r.id] = 1; y.push(r.id); } return y;
  }
  function unvan(maxNet) { let i = 0; UNVAN.forEach((v, k) => { if (maxNet >= v) i = k; }); return i; }

  // ───────────── kayıt temizliği ─────────────
  const sayi = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  function temizle(s) {   // bozuk pazar kaydını güvenli duruma getirir; olmazsa null
    try {
      if (!s || typeof s !== "object" || s.v !== 1 || s.mod !== "pazar") return null;
      const o = yeni(sayi(s.seed, -2147483648, 2147483647, 1), "pazar");
      o.tick = Math.floor(sayi(s.tick, 0, 1e7, 0)); o.para = Math.floor(sayi(s.para, 0, 1e12, 100));
      for (let i = 0; i < N; i++) {
        o.stok[i] = Math.floor(sayi(s.stok && s.stok[i], 0, 1e6, 0)); o.maliyet[i] = sayi(s.maliyet && s.maliyet[i], 0, 1e12, 0);
        o.bas[i] = sayi(s.bas && s.bas[i], -.45, .45, 0); o.acik[i] = MALLAR[i].ac === 0 || !!(s.acik && s.acik[i]);
        const h = s.hist && s.hist[i]; if (Array.isArray(h) && h.length) o.hist[i] = h.slice(-GECMIS).map(x => Math.max(1, Math.round(sayi(x, 1, 1e9, 1))));
        else { const a = []; for (let t = o.tick - GECMIS + 1; t <= o.tick; t++) a.push(tabanFiyat(o.seed, i, t)); o.hist[i] = a; }
      }
      for (const k of Object.keys(UP)) o.up[k] = Math.floor(sayi(s.up && s.up[k], 0, UP[k].max, 0));
      while (stokTop(o) > kapasite(o)) { const i = o.stok.findIndex(x => x > 0); o.stok[i]--; }
      o.emirler = (Array.isArray(s.emirler) ? s.emirler : []).slice(0, o.up.yardimci).map(e => ({ gi: e.gi | 0, alt: Math.max(1, e.alt | 0), ust: Math.max(2, e.ust | 0), adet: Math.max(1, e.adet | 0), mod: e.mod === "sat" ? "sat" : "al", tut: Math.max(0, e.tut | 0) }))
        .filter(e => e.gi >= 0 && e.gi < N && e.ust > e.alt && o.acik[e.gi]).filter((e, i, a) => a.findIndex(x => x.gi === e.gi) === i);
      o.emirler.forEach(e => { e.tut = Math.min(e.tut, o.stok[e.gi]); if (e.mod === "sat" && e.tut < 1) { e.mod = "al"; e.tut = 0; } });
      o.itibar = Math.floor(sayi(s.itibar, 0, 1e6, 0)); o.enIyi = Math.floor(sayi(s.enIyi, 0, 1e12, 0)); o.siparisNo = Math.floor(sayi(s.siparisNo, 0, 1e9, 0));
      o.rapor = (Array.isArray(s.rapor) ? s.rapor : []).slice(0, 6).map(r => ({ gun: r.gun | 0, net: +r.net || 0, fark: +r.fark || 0, ucret: +r.ucret || 0 }));
      o.siparis = (Array.isArray(s.siparis) ? s.siparis : []).slice(0, 4).map(x => ({ id: x.id | 0, gi: x.gi | 0, adet: Math.max(1, x.adet | 0), fiyat: Math.max(1, x.fiyat | 0), son: x.son | 0 })).filter(x => x.gi >= 0 && x.gi < N && o.acik[x.gi]);
      o.gunBas = sayi(s.gunBas, -1e12, 1e12, net(o)); const is = s.istat || {}, d = istatYeni(); for (const k of Object.keys(d)) o.istat[k] = sayi(is[k], 0, 1e12, 0);
      acKontrol(o); siparisYenile(o); return o;
    } catch (e) { return null; }
  }

  G.HB = { TG, TS, TIK_MS, OFFLINE_MAX, GUNLUK_TIK, GECMIS, MALLAR, N, UP, CIRAK_PAY, UNVAN, TIPLER, ROZETLER, mul, h32, gunden, mevsimNo, olaylar, olayCarpan, yaklasan, dongu, mevsim, model, tabanF, tabanFiyat,
    kapasite, derinlik, komisyon, stokTop, fiyat, satisFiyat, net, yeni, istatYeni, al, sat, ortMaliyet, yukselt, emirKur, emirSil, emirYuva, siparisYenile, teslim, adim, cevrimdisi,
    bot, botOyna, gunlukYildiz, gunlukUsta, gunStr, gunTohum, gunFark, seriGuncelle, seriDurum, rozetBak, unvan, temizle };
})(typeof window !== "undefined" ? window : globalThis);
