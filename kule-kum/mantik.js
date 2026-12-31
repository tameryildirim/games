"use strict";
// Kule Kum · SAF OYUN MANTIĞI (DOM yok, Math.random yok, Date yok): aynı tohum + aynı girdi = aynı kule.
// Hem oyun (game.js) hem de testler/bot (test/) bunu kullanır.
(function (kok) {
  const W = 160, BH = 8, FALL_T = 0.4, MKL = 4, MIN_ORT = 3, MAX_KACAN = 3, DEPREM_N = 25;
  const TIP_DEGER = { normal: 1, agir: 2, ziplayan: 1.5, buz: 1.5 };
  const TIP_KUTLE = { normal: 1, agir: 3, ziplayan: 1, buz: 1 };
  const UP = {
    temel: { maks: 3, maliyet: [300, 900, 2400], deger: [64, 76, 88, 100] },
    vinc: { maks: 3, maliyet: [500, 1500, 4000], deger: [1, .93, .86, .8] },
    sigorta: { maks: 3, maliyet: [800, 2400, 6000], deger: [.2, .3, .4, .5] },
    ruzgar: { maks: 2, maliyet: [400, 1200], deger: [0, 3, 6] }
  };
  const TAS = ["kum", "tugla", "bazalt", "altin", "neon"], TAS_FIYAT = [0, 200, 450, 1000, 1600];
  const GOK = ["gunduz", "gunbatimi", "gece", "col", "aurora"], GOK_FIYAT = [0, 250, 500, 800, 1200];
  const ROZET = ["ilk", "kat10", "kat25", "kat50", "kat75", "komb5", "komb10", "kazan1000", "deprem", "turler", "seri3", "seri7", "kule100", "toplam10k", "cesur"];

  function rng32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash32(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const kenet = (v, a, b) => v < a ? a : v > b ? b : v;
  const yuvarla1 = v => Math.round(v * 10) / 10;

  // ---------- blok üretimi (tohum + sıra + kat ⇒ aynı blok) ----------
  function blokUret(seed, k, n) {
    const r = rng32((seed ^ Math.imul(k + 1, 0x9E3779B1)) >>> 0);
    const wlo = n < 3 ? 30 : Math.max(18, 26 - Math.floor(n / 3)), w = wlo + Math.floor(r() * 17);
    const p = r(), pa = n >= 8 ? .12 : 0, pz = n >= 14 ? .12 : 0, pb = n >= 20 ? .14 : 0;
    const tip = p < pa ? "agir" : p < pa + pz ? "ziplayan" : p < pa + pz + pb ? "buz" : "normal";
    const offMax = n < 4 ? 0 : Math.min(.12, .03 + (n - 4) * .003);
    const sg = r() < .5 ? -1 : 1, off = yuvarla1(sg * r() * offMax * w);
    const yon = r() < .5 ? -1 : 1, kayma = yuvarla1(2 + r() * 3), renk = Math.floor(r() * 4);
    return { w, tip, off, yon, kayma, renk, k };
  }

  // ---------- zorluk eğrileri ----------
  const periyot = n => Math.max(1.9, 4.0 - n * 0.035);                   // vinç salınım süresi (sn)
  const ruzgarGenlik = n => n < 6 ? 0 : Math.min(.045, (n - 5) * .001);   // kule eğimi (px/px)
  const depremGenlik = n => n < DEPREM_N ? 0 : Math.min(.04, .02 + (n - DEPREM_N) * .0005);

  function yeni(o) {
    o = o || {};
    const seed = (o.seed >>> 0) || 1, up = Object.assign({ temel: 0, vinc: 0, sigorta: 0, ruzgar: 0 }, o.up || {});
    for (const k in UP) up[k] = kenet(Math.floor(up[k]) || 0, 0, UP[k].maks);
    const rr = rng32(seed ^ 0xA5A5A5), dpm = [];
    const ph1 = rr() * 6.283, ph2 = rr() * 6.283;
    let dt0 = 18 + rr() * 10; for (let i = 0; i < 80; i++) { dpm.push(dt0); dt0 += 22 + rr() * 14; }
    const S = {
      seed, gunluk: !!o.gunluk, up, t: 0, faz: "hazir", tower: [], base: { x: W / 2, w: UP.temel.deger[up.temel] },
      n: 0, k: 0, kacan: 0, pot: 0, combo: 0, maxCombo: 0, muk: 0, tipler: { agir: 0, ziplayan: 0, buz: 0 },
      ph: 0, dusme: null, olay: [], sonuc: null, depremHayatta: 0, dpm, ph1, ph2, dpmSayac: 0, dpmUyarildi: -1,
      bankIstek: false, enkaz: [], sebep: "", an: [], oran: 1, egim: 0, enYuksek: 0
    };
    S.mevcut = blokUret(seed, 0, 0); S.sonraki = blokUret(seed, 1, 1);
    return S;
  }

  // ---------- vinç ----------
  const vincHizi = S => (2 * Math.PI / periyot(S.n)) / UP.vinc.deger[S.up.vinc];
  const vincX = S => W / 2 + 60 * Math.sin(S.ph);

  // ---------- rüzgâr / deprem ----------
  function ruzgarL(S, t) { const A = ruzgarGenlik(S.n); return A ? A * (.6 * Math.sin(.37 * t + S.ph1) + .4 * Math.sin(.91 * t + S.ph2)) : 0; }
  function depremDurumu(S, t) {
    for (let i = Math.max(0, S.dpmSayac - 1); i < S.dpm.length; i++) {
      const ts = S.dpm[i]; if (t < ts - 2) return null;
      if (t <= ts + 3) return { i, uyari: t < ts, u: kenet((t - ts) / 3, 0, 1) };
    }
    return null;
  }
  function depremL(S, t) {
    const d = depremDurumu(S, t); if (!d || d.uyari) return 0;
    const A = depremGenlik(S.n); return A ? A * Math.sin(Math.PI * d.u) * Math.sin(14 * t) : 0;
  }
  const egim = (S, t) => ruzgarL(S, t) + depremL(S, t);
  const ruzgarDrift = S => Math.round(ruzgarL(S, S.t) * 100);                 // düşen bloğun yana sürüklenmesi (px)
  function ruzgarTahmin(S, saniye, adimN) { const a = []; for (let i = 0; i <= adimN; i++) a.push(ruzgarL(S, S.t + saniye * i / adimN)); return a; }

  // ---------- denge analizi ----------
  function analiz(tower, base) {
    const n = tower.length, out = new Array(n);
    let M = 0, Mx = 0, Mj = 0;
    for (let i = n - 1; i >= 0; i--) {
      const b = tower[i]; M += b.m; Mx += b.m * (b.x + b.off); Mj += b.m * i;
      const alt = i === 0 ? base : tower[i - 1];
      const lo = Math.max(b.x - b.w / 2, alt.x - alt.w / 2), hi = Math.min(b.x + b.w / 2, alt.x + alt.w / 2);
      const cm = Mx / M, hc = (Mj - (i - .5) * M) * BH / M;
      out[i] = { lo, hi, cm, hc };
    }
    return out;
  }
  // lean: px/px eğim. Dönüş: oran (en kötü seviyenin emniyet oranı; <0 = devrilir), cokme = devrilen en alt seviye (yoksa -1)
  function denge(an, lean) {
    let oran = 1, cokme = -1, yon = 0;
    for (let i = 0; i < an.length; i++) {
      const a = an[i], half = (a.hi - a.lo) / 2, sl = a.cm + lean * a.hc - a.lo, sr = a.hi - (a.cm + lean * a.hc);
      const m = Math.min(sl, sr), o = half > 0 ? m / half : -1;
      if (o < oran) oran = o;
      if (m < 0 && cokme < 0) { cokme = i; yon = sr < 0 ? 1 : -1; }
    }
    return { oran, cokme, yon };
  }

  // ---------- yerleşme ----------
  function sonKonum(b, x, ust) {
    const sapma = x - ust.x;
    if (b.tip === "ziplayan") return x + b.yon * b.kayma;
    if (b.tip === "buz" && Math.abs(sapma) > MKL) return x + Math.sign(sapma) * Math.min(5, Math.abs(sapma) * .5);
    return x;
  }
  const ustBlok = S => S.tower.length ? S.tower[S.tower.length - 1] : S.base;
  const tahminX = S => sonKonum(S.mevcut, vincX(S) + ruzgarDrift(S), ustBlok(S));
  const ortusme = (x, w, u) => Math.min(x + w / 2, u.x + u.w / 2) - Math.max(x - w / 2, u.x - u.w / 2);
  const tierN = n => 1 + Math.floor((n - 1) / 5) * .5;

  function birak(S) {
    if (S.faz !== "hazir") return false;
    S.faz = "dusuyor";
    S.dusme = { blok: S.mevcut, x0: vincX(S), xl: vincX(S) + ruzgarDrift(S), t: 0 };
    S.olay.push({ t: "birak", x: S.dusme.x0 });
    return true;
  }
  function banka(S) {
    if (S.faz === "bitti" || S.n < 1) return false;
    if (S.faz === "dusuyor") { S.bankIstek = true; return true; }   // inişten sonra (devrilmediyse) uygulanır
    bitir(S, "banka"); return true;
  }
  function bitir(S, tur) {
    if (S.faz === "bitti") return;
    const keep = tur === "banka" ? 1 : tur === "devrildi" ? UP.sigorta.deger[S.up.sigorta] : .6;
    S.faz = "bitti"; S.dusme = null;
    S.sonuc = { tur, kazanc: Math.floor(S.pot * keep), pot: S.pot, kat: S.n, mukemmel: S.muk, maxCombo: S.maxCombo, deprem: S.depremHayatta, tipler: Object.assign({}, S.tipler), sebep: S.sebep, t: S.t };
    S.olay.push({ t: "bitti", tur });
  }
  function kacti(S, x) {
    S.kacan++; S.combo = 0; S.olay.push({ t: "kacti", x, kacan: S.kacan });
    if (S.kacan >= MAX_KACAN) bitir(S, "kacirdi");
  }
  function sonrakiBlok(S) { S.mevcut = S.sonraki; S.k++; S.sonraki = blokUret(S.seed, S.k + 1, S.n + 1); }

  function yerles(S) {
    const d = S.dusme, b = d.blok; S.dusme = null;
    const ust = ustBlok(S);
    if (ortusme(d.xl, b.w, ust) < MIN_ORT) { S.faz = "hazir"; sonrakiBlok(S); kacti(S, d.xl); return; }
    let x = sonKonum(b, d.xl, ust);
    if (ortusme(x, b.w, ust) < MIN_ORT) { S.faz = "hazir"; sonrakiBlok(S); kacti(S, x); return; }
    const muk = Math.abs(x - ust.x) <= MKL;
    if (muk) x = ust.x;
    const lvl = S.n + 1, tr = tierN(lvl);
    let val = Math.round(10 * tr * TIP_DEGER[b.tip]), bonus = 0;
    if (muk) { S.combo++; S.muk++; if (S.combo > S.maxCombo) S.maxCombo = S.combo; bonus = Math.round(5 * Math.min(S.combo, 10) * tr); } else S.combo = 0;
    S.pot += val + bonus;
    S.tower.push({ x, w: b.w, off: b.off, m: b.w * TIP_KUTLE[b.tip], tip: b.tip, renk: b.renk, lvl, yon: b.yon });
    S.n = lvl; if (S.n > S.enYuksek) S.enYuksek = S.n;
    if (b.tip !== "normal") S.tipler[b.tip]++;
    S.an = analiz(S.tower, S.base);
    S.olay.push({ t: "yerlesti", x, lvl, tip: b.tip, muk, val, bonus, combo: S.combo, tr, pot: S.pot });
    S.faz = "hazir"; sonrakiBlok(S);
    kontrolDenge(S);
    if (S.faz !== "bitti" && S.bankIstek) { S.bankIstek = false; bitir(S, "banka"); }
    S.bankIstek = false;
  }
  function kontrolDenge(S) {
    const l = egim(S, S.t); S.egim = l;
    const d = denge(S.an, l); S.oran = d.oran;
    if (d.cokme >= 0 && S.faz !== "bitti") {
      const sade = denge(S.an, 0).cokme >= 0 ? -1 : 0;   // eğim olmasa da devrilir miydi?
      const dp = depremDurumu(S, S.t);
      S.sebep = sade < 0 ? "denge" : (dp && !dp.uyari && depremGenlik(S.n) && Math.abs(depremL(S, S.t)) > Math.abs(ruzgarL(S, S.t)) ? "deprem" : "ruzgar");
      S.enkaz = S.tower.splice(d.cokme); S.enkazYon = d.yon; S.an = analiz(S.tower, S.base);
      S.olay.push({ t: "devrildi", idx: d.cokme, yon: d.yon, sebep: S.sebep });
      bitir(S, "devrildi");
    }
  }

  function adim(S, dt) {
    if (S.faz === "bitti") return;
    S.t += dt; S.ph += vincHizi(S) * dt;
    if (S.faz === "dusuyor") {
      S.dusme.t += dt;
      if (S.dusme.t >= FALL_T) yerles(S);
    }
    if (S.faz === "bitti") return;
    // deprem uyarısı / atlatma sayacı
    const dp = depremDurumu(S, S.t);
    if (dp && dp.uyari && S.n >= DEPREM_N && S.dpmUyarildi !== dp.i) { S.dpmUyarildi = dp.i; S.olay.push({ t: "depremUyari" }); }
    while (S.dpmSayac < S.dpm.length && S.t > S.dpm[S.dpmSayac] + 3) {
      if (S.n >= DEPREM_N) { S.depremHayatta++; S.olay.push({ t: "depremBitti" }); }
      S.dpmSayac++;
    }
    kontrolDenge(S);
  }

  // ---------- profil (kayıt) ----------
  const varsayilanProfil = () => ({
    v: 1, ses: true, muz: true, az: "auto", dil: "", ogretildi: false, kum: 0, toplam: 0, best: 0, bestH: 0,
    rozet: {}, bol: 0, yld: "", up: { temel: 0, vinc: 0, sigorta: 0, ruzgar: 0 }, tas: "kum", gok: "gunduz",
    sahip: { tas: { kum: 1 }, gok: { gunduz: 1 } },
    gun: { son: "", seri: 0, enUzun: 0, enIyi: 0, enIyiGun: "" },
    say: { kule: 0, mukemmel: 0, maxCombo: 0, deprem: 0, tipler: { agir: 0, ziplayan: 0, buz: 0 } }
  });
  const sayi = (v, d, a, b) => (typeof v === "number" && isFinite(v)) ? kenet(Math.floor(v), a, b) : d;
  const gunStr = v => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? v : "";
  function profilTemizle(x) {
    const p = varsayilanProfil();
    if (!x || typeof x !== "object" || Array.isArray(x)) return p;
    p.ses = x.ses !== false; p.muz = x.muz !== false; p.ogretildi = x.ogretildi === true;
    p.az = (x.az === "on" || x.az === "off") ? x.az : "auto";
    p.dil = (x.dil === "tr" || x.dil === "en") ? x.dil : "";
    p.kum = sayi(x.kum, 0, 0, 1e9); p.toplam = sayi(x.toplam, 0, 0, 1e12); p.best = sayi(x.best, 0, 0, 1e9); p.bestH = sayi(x.bestH, 0, 0, 1e5);
    if (x.rozet && typeof x.rozet === "object") for (const id of ROZET) if (x.rozet[id] === true) p.rozet[id] = true;
    if (x.up && typeof x.up === "object") for (const k in UP) p.up[k] = sayi(x.up[k], 0, 0, UP[k].maks);
    const sh = x.sahip && typeof x.sahip === "object" ? x.sahip : {};
    for (const id of TAS) if (sh.tas && sh.tas[id] === 1) p.sahip.tas[id] = 1;
    for (const id of GOK) if (sh.gok && sh.gok[id] === 1) p.sahip.gok[id] = 1;
    p.sahip.tas.kum = 1; p.sahip.gok.gunduz = 1;
    p.tas = (typeof x.tas === "string" && p.sahip.tas[x.tas]) ? x.tas : "kum";
    p.gok = (typeof x.gok === "string" && p.sahip.gok[x.gok]) ? x.gok : "gunduz";
    if (x.gun && typeof x.gun === "object") {
      p.gun.son = gunStr(x.gun.son); p.gun.seri = sayi(x.gun.seri, 0, 0, 1e5); p.gun.enUzun = Math.max(p.gun.seri, sayi(x.gun.enUzun, 0, 0, 1e5));
      p.gun.enIyi = sayi(x.gun.enIyi, 0, 0, 1e9); p.gun.enIyiGun = gunStr(x.gun.enIyiGun);
    }
    if (x.say && typeof x.say === "object") {
      p.say.kule = sayi(x.say.kule, 0, 0, 1e9); p.say.mukemmel = sayi(x.say.mukemmel, 0, 0, 1e9); p.say.maxCombo = sayi(x.say.maxCombo, 0, 0, 1e5); p.say.deprem = sayi(x.say.deprem, 0, 0, 1e9);
      const t = x.say.tipler || {}; for (const k in p.say.tipler) p.say.tipler[k] = sayi(t[k], 0, 0, 1e9);
    }
    p.bol = x.bol === undefined ? p.say.kule : sayi(x.bol, 0, 0, 1e6);   // eski kayıt: bitmiş her kule bölüm sayılır (geriye dönük)
    p.yld = typeof x.yld === "string" ? x.yld.replace(/[^0-3]/g, "").slice(0, 2000) : "";
    return p;
  }
  // YYYY-MM-DD aritmetiği (saat dilimsiz, takvim günü)
  function gunFark(a, b) { const f = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : NaN; }; return Math.round(f(b) - f(a)); }
  function seriGuncelle(gun, bugun) {
    const g = Object.assign({}, gun), onceki = g.seri; let durum;
    if (g.son === bugun || (g.son && gunFark(g.son, bugun) < 0)) durum = "ayni";   // aynı gün ya da saat/saat dilimi geri gitti: seri korunur
    else if (g.son && gunFark(g.son, bugun) === 1) { g.seri = (g.seri || 0) + 1; durum = "devam"; }
    else { g.seri = 1; durum = g.son && onceki > 1 ? "kirildi" : "yeni"; }
    if (durum !== "ayni") g.son = bugun; if (g.seri > g.enUzun) g.enUzun = g.seri;
    return { gun: g, durum, onceki };
  }
  function rozetKontrol(p, s) {
    const k = [], say = p.say, v = id => p.rozet[id] || k.indexOf(id) >= 0;
    const ekle = id => { if (!v(id)) k.push(id); };
    if (say.kule >= 1) ekle("ilk");
    if (p.bestH >= 10) ekle("kat10"); if (p.bestH >= 25) ekle("kat25"); if (p.bestH >= 50) ekle("kat50"); if (p.bestH >= 75) ekle("kat75");
    if (say.maxCombo >= 5) ekle("komb5"); if (say.maxCombo >= 10) ekle("komb10");
    if (s && s.kazanc >= 1000) ekle("kazan1000");
    if (say.deprem >= 1) ekle("deprem");
    if (say.tipler.agir > 0 && say.tipler.ziplayan > 0 && say.tipler.buz > 0) ekle("turler");
    if (p.gun.seri >= 3) ekle("seri3"); if (p.gun.seri >= 7) ekle("seri7");
    if (say.kule >= 100) ekle("kule100"); if (p.toplam >= 10000) ekle("toplam10k");
    if (s && s.tur === "banka" && s.kat >= 30) ekle("cesur");
    return k;
  }
  // Bir kule bittiğinde profili günceller (saf: yeni profil döndürür).
  const MIN_KAT = 5;
  const yildizKat = n => n >= 40 ? 3 : n >= 20 ? 2 : n >= MIN_KAT ? 1 : 0;
  // kip: "normal" (bölüm sayılır) | "tekrar" | "misafir". Bölüm: günlük olmayan, en az MIN_KAT katlı kule.
  function bitisIsle(p0, s, gunluk, bugun, kip) {
    const p = profilTemizle(JSON.parse(JSON.stringify(p0))), eskiBest = p.best;
    p.kum += s.kazanc; p.toplam += s.kazanc;
    const rekor = s.kazanc > eskiBest; if (rekor) p.best = s.kazanc;
    if (s.kat > p.bestH) p.bestH = s.kat;
    p.say.kule++; p.say.mukemmel += s.mukemmel; if (s.maxCombo > p.say.maxCombo) p.say.maxCombo = s.maxCombo; p.say.deprem += s.deprem;
    for (const k in p.say.tipler) p.say.tipler[k] += (s.tipler[k] || 0);
    let seri = null;
    if (gunluk) {
      seri = seriGuncelle(p.gun, bugun); p.gun = seri.gun;
      if (p.gun.enIyiGun !== bugun || s.kazanc > p.gun.enIyi) { if (p.gun.enIyiGun !== bugun) p.gun.enIyi = 0; if (s.kazanc > p.gun.enIyi) { p.gun.enIyi = s.kazanc; } p.gun.enIyiGun = bugun; }
    }
    const yildiz = yildizKat(s.kat), sayilir = !gunluk && (kip || "normal") === "normal" && yildiz > 0;
    if (sayilir && p.bol < 1e6) { p.bol++; p.yld = (p.yld.length >= p.bol - 1 ? p.yld.slice(0, p.bol - 1) : p.yld + "1".repeat(p.bol - 1 - p.yld.length)) + yildiz; }
    const yeni = rozetKontrol(p, s); yeni.forEach(id => { p.rozet[id] = true; });
    return { profil: p, rozet: yeni, rekor, eskiBest, seri, yildiz, sayilir };
  }
  function satinAl(p0, tur, id) {
    const p = profilTemizle(JSON.parse(JSON.stringify(p0)));
    if (tur === "up") {
      const u = Object.prototype.hasOwnProperty.call(UP, id) ? UP[id] : null; if (!u) return { ok: false, neden: "yok", profil: p };
      const sv = p.up[id]; if (sv >= u.maks) return { ok: false, neden: "maks", profil: p };
      const f = u.maliyet[sv]; if (p.kum < f) return { ok: false, neden: "kum", profil: p };
      p.kum -= f; p.up[id] = sv + 1; return { ok: true, profil: p };
    }
    if (tur === "tas" || tur === "gok") {
      const L = tur === "tas" ? TAS : GOK, F = tur === "tas" ? TAS_FIYAT : GOK_FIYAT, i = L.indexOf(id);
      if (i < 0) return { ok: false, neden: "yok", profil: p };
      if (!p.sahip[tur][id]) { if (p.kum < F[i]) return { ok: false, neden: "kum", profil: p }; p.kum -= F[i]; p.sahip[tur][id] = 1; }
      p[tur] = id; return { ok: true, profil: p };
    }
    return { ok: false, neden: "yok", profil: p };
  }

  kok.KULE = {
    W, BH, FALL_T, MKL, MIN_ORT, MAX_KACAN, DEPREM_N, UP, TAS, TAS_FIYAT, GOK, GOK_FIYAT, ROZET, TIP_DEGER, TIP_KUTLE,
    rng32, hash32, blokUret, periyot, ruzgarGenlik, depremGenlik, yeni, vincX, vincHizi, ruzgarL, depremL, depremDurumu, egim, ruzgarDrift, ruzgarTahmin,
    analiz, denge, sonKonum, ustBlok, tahminX, ortusme, tierN, birak, banka, bitir, adim, kontrolDenge,
    MIN_KAT, yildizKat, varsayilanProfil, profilTemizle, gunFark, seriGuncelle, rozetKontrol, bitisIsle, satinAl
  };
  if (typeof module !== "undefined" && module.exports) module.exports = kok.KULE;
})(typeof window !== "undefined" ? window : globalThis);
