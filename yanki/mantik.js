"use strict";
// Yankı · SAF motor. Zaman yok: yalnız vuruş sayılır. DOM, saat ve tohumsuz rastgelelik kullanılmaz.
// Üç şeritli yolda karakter her vuruşta bir satır ilerler; aralık a'da verilen komut u(a) = a + G(a) − 1 satırında uygulanır.
// Oyun, demo, bot ve testler aynı komut/vurus ikilisini kullanır. Üretici iki ayrı doğrulanmış yol kurar: güvenli yol (2★) ve ışık yolu (3★).
const YKMANTIK = (() => {
  const Z = typeof ZORLUK !== "undefined" ? ZORLUK : require("./zorluk.js");
  const SURUM = 1, URETICI = 2, SERIT = 3, CAN = 3, TOPLAM = 120, UST_SATIR = 4000, PARCA = 16;
  const MEKANIKLER = ["sis", "g3", "hizlanma", "kapali", "g4", "gecit"], SECMELI = ["sis", "hizlanma", "kapali", "gecit"];
  const DESEN_ACILIS = { kapi: 3, slalom: 5, capraz: 7, koridor: 9 };
  const DESENLER = ["serpme", "kapi", "slalom", "capraz", "koridor"];
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const ara = (p, a, b) => Math.round(a + (b - a) * sinir(p, 0, 1));

  function tohum(metin) {   // FNV-1a 32 bit (çekirdekle aynı)
    let x = 0x811c9dc5; const s = String(metin);
    for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function rastgele(t) {   // mulberry32
    let a = t >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  const gecP = B => Math.max(160, Math.min(0.45 * B, 260));   // geç tolerans: hızlı tempoda da cömert

  // ---------------------------------------------------------------- plan okuyucular
  function bolutDeger(l, x, alan) { let v = l[0][alan]; for (let i = 1; i < l.length; i++) if (x >= l[i].bas) v = l[i][alan]; return v; }
  const gecikmeAt = (plan, a) => bolutDeger(plan.gecikme, a, "g");
  const uygulamaSatiri = (plan, a) => a + gecikmeAt(plan, a) - 1;
  const tempoAt = (plan, k) => bolutDeger(plan.tempo, k, "ms");
  function aralikOf(plan, r) { for (let g = 2; g <= 4; g++) { const a = r - g + 1; if (a >= 1 && gecikmeAt(plan, a) === g) return a; } return 0; }
  const icinde = (l, r) => { for (let i = 0; i < l.length; i++) if (r >= l[i].bas && r <= l[i].son) return l[i]; return null; };
  function gizliMi(plan, r, tur) { return !!icinde(tur === "kapali" ? plan.kapali : plan.sis, r); }
  function hayaletKipi(plan, r) {
    if (icinde(plan.sis, r) || icinde(plan.kapali, r)) return "yok";
    const h = icinde(plan.hayalet, r);
    return h ? h.kip : plan.varsayilanKip;
  }
  const engelVar = (plan, r, s) => ((plan.engel[r] | 0) >> s) & 1;

  // ---------------------------------------------------------------- zorluk
  function desenKumesi(no) {
    if (no <= 2) return ["serpme"];
    if (no <= 4) return ["serpme", "kapi"];
    if (no === 5) return ["serpme", "slalom"];
    if (no === 6) return ["kapi", "slalom"];
    if (no === 7) return ["serpme", "capraz"];
    if (no === 8) return ["capraz", "slalom"];
    if (no === 9) return ["koridor", "slalom"];
    return DESENLER.slice();
  }
  function seviye(no, opt) {
    opt = opt || {};
    no = sinir(Math.floor(no) || 1, 1, 100000);
    const b = Z.bilgi(no, MEKANIKLER), ac = b.acik;
    let Gt = ac.includes("g4") ? 4 : ac.includes("g3") ? 3 : 2;
    if (b.tur === "nefes") Gt = Math.max(2, Gt - 1);
    const acikSec = ac.filter(m => SECMELI.includes(m));
    let etkin;
    if (opt.gunluk) {
      const rm = rastgele(((opt.tohum >>> 0) ^ 0xA5A5A5A5) >>> 0), l = acikSec.slice();
      for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rm() * (i + 1)); const x = l[i]; l[i] = l[j]; l[j] = x; }
      etkin = l.slice(0, Math.min(2, l.length, 1 + Math.floor(rm() * 2)));
    } else etkin = Z.sec({ acik: acikSec, odak: SECMELI.includes(b.odak) ? b.odak : null, taban: b.taban, tur: b.tur, r: b.r }, 2);
    let G0 = Gt, Gson = Gt;
    if (etkin.includes("gecit")) { Gson = Math.min(4, Gt + 1); G0 = Gson - 1; }
    const final = no % 10 === 0, p = sinir(b.z / 0.45, 0, final ? 0.85 : 1);   // final ile "çok zor" üst üste binmesin
    const ms = Math.max(final ? 440 : 0, ara(p, 640, 400) + (b.tur === "yeni" ? 40 : 0));
    const butce = { varsayilan: no <= 3 ? "tam" : "iz", sonYok: no >= 7 && no <= 10 ? 0.3 : 0, tamIlk: b.yeni === "g3" || b.yeni === "g4" ? 8 : 0 };
    butce.kimlik = butce.varsayilan + "|" + butce.sonYok + "|" + butce.tamIlk;
    let sisYuzde = 0, kapaliYuzde = 0, sisBoy = [6, 12], kapaliBoy = [6, 12], kapaliTek = false;
    if (etkin.includes("sis")) { const h = ara(p, 45, 85), ad = no - 11; sisYuzde = !opt.gunluk && ad >= 0 && ad < 5 ? Math.round(30 + (h - 30) * ad / 5) : h; if (!opt.gunluk && ad >= 0 && ad < 5) sisBoy = [4, 8]; }
    if (etkin.includes("kapali")) { const h = ara(p, 35, 70), ad = no - 61; kapaliYuzde = !opt.gunluk && ad >= 0 && ad < 5 ? Math.round(15 + (h - 15) * ad / 5) : h; if (!opt.gunluk && ad >= 0 && ad < 5) { kapaliBoy = [4, 8]; kapaliTek = ad === 0; } }
    return { no, z: b.z, p, tur: b.tur, acik: ac.slice(), yeni: b.yeni, odak: b.odak, etkin, kalici: ac.filter(m => m === "g3" || m === "g4"), G0, Gson, ms, N: (no === 1 ? 30 : no === 2 ? 26 : ara(p, 36, 60)) + (final ? (b.tur === "cokZor" ? 6 : 10) : 0),
      yog: 0.22 + 0.38 * p, kiv: 0.40 + 0.30 * p, desenler: desenKumesi(no), hayaletButce: butce, sisYuzde, kapaliYuzde, sisBoy, kapaliBoy, kapaliTek, final };
  }
  function ozellikImza(sv) {
    return [sv.desenler.join("+"), sv.G0, sv.Gson, sv.etkin.slice().sort().join("+"), sv.hayaletButce.kimlik, Math.round(sv.sisYuzde / 10) + "/" + Math.round(sv.kapaliYuzde / 10), sv.final ? 1 : 0].join("|");
  }

  // ---------------------------------------------------------------- üretici parçaları (satır aralığı r0..r1 üzerinde çalışır)
  // c: { plan, r0, r1, rnd, desenler, kiv, yog, D(r), bos(r) (işaret satırı: engelsiz), birUst }
  function isikYoluKur(c) {
    const Y = c.plan.isikYol, rnd = c.rnd, bir = c.bir, kor = c.kor;
    let r = c.r0, s = Y[c.r0 - 1], birSay = 0;
    const adim = d => { if (c.D(r)) d = 0; let h = s + d; if (h < 0 || h >= SERIT) h = s - d; s = h; Y[r] = s; r++; };
    const rast = () => (rnd() < c.kiv ? (rnd() < 0.5 ? -1 : 1) : 0);
    const agirlik = c.desenler.map(d => (d === "serpme" ? 3 : 2)), top = agirlik.reduce((a, b) => a + b, 0);
    while (r <= c.r1) {
      let x = rnd() * top, i = 0; while (i < agirlik.length - 1 && x >= agirlik[i]) { x -= agirlik[i]; i++; }
      const tip = c.desenler[i], bas = r, son = Math.min(c.r1, r + 3 + Math.floor(rnd() * 5));
      if (tip === "slalom") { let d = rnd() < 0.5 ? -1 : 1; while (r <= son) { if (s + d < 0 || s + d >= SERIT) d = -d; adim(d); } }
      else if (tip === "capraz") {
        let d = s === 0 ? 1 : s === 2 ? -1 : (rnd() < 0.5 ? -1 : 1);
        if (s === 1 && r <= son) adim(-d);
        for (let j = 0; j < 2 && r <= son; j++) adim(d);
        while (r <= son) adim(rast());
      } else if (tip === "kapi") {
        while (r <= son) { const o = r - bas, kapi = (o === 1 || o === 4) && !c.D(r) && !c.bos(r) && birSay < c.birUst; adim(rast()); if (kapi) { bir.add(r - 1); birSay++; } }
      } else if (tip === "koridor") {
        if (r <= son) adim(rast() || (rnd() < 0.5 ? -1 : 1));
        const boy = 2 + Math.floor(rnd() * 2);
        if (birSay + boy <= c.birUst) for (let j = 0; j < boy && r <= son; j++) { if (c.bos(r)) break; adim(0); bir.add(r - 1); kor.add(r - 1); birSay++; }
        if (r <= son) adim(rnd() < 0.5 ? -1 : 1);
        while (r <= son) adim(rast());
      } else while (r <= son) adim(rast());
      c.plan.desen.push({ bas, son, tip });
    }
  }
  // Onarım: uzun düz koşuları kırar, sonra değişim sayısı hedefe varana dek çentik atar. Reddetme yok; sonlu adımda biter.
  function onar(c) {
    const Y = c.plan.isikYol, bir = c.bir;
    const tasinir = (r, s2) => {
      if (s2 < 0 || s2 >= SERIT || r < c.r0 || r > c.r1 || bir.has(r) || c.D(r) || s2 === Y[r]) return false;
      if (Math.abs(s2 - Y[r - 1]) > 1) return false;
      if (r < c.r1) { if (Math.abs(Y[r + 1] - s2) > 1) return false; if (c.D(r + 1) && Y[r + 1] !== s2) return false; }
      return true;
    };
    const adaylar = r => (Y[r] === 1 ? (r % 2 ? [0, 2] : [2, 0]) : [1]);
    const kosular = () => { const l = []; let bas = -1; for (let r = c.r0; r <= c.r1 + 1; r++) { const dz = r <= c.r1 && Y[r] === Y[r - 1]; if (dz) { if (bas < 0) bas = r; } else if (bas >= 0) { l.push([bas, r - 1]); bas = -1; } } return l; };
    const degisim = () => { let n = 0; for (let r = c.r0; r <= c.r1; r++) if (Y[r] !== Y[r - 1]) n++; return n; };
    const centik = (bas, son, artmali) => {
      const orta = (bas + son) >> 1, once = degisim();
      for (let o = 0; o <= son - bas; o++) for (const r of (o ? [orta - o, orta + o] : [orta])) {
        if (r < bas || r > son) continue;
        for (const s2 of adaylar(r)) if (tasinir(r, s2)) { const eski = Y[r]; Y[r] = s2; if (!artmali || degisim() > once) return true; Y[r] = eski; }
      }
      return false;
    };
    for (let tur = 0; tur < 200; tur++) { const uzun = kosular().filter(k => k[1] - k[0] + 1 > 3); if (!uzun.length) break; let oldu = false; for (const k of uzun) if (centik(k[0], k[1], false)) { oldu = true; break; } if (!oldu) break; }
    const hedef = Math.max(6, Math.ceil(0.35 * (c.r1 - c.r0 + 1))), yasak = new Set();
    for (let tur = 0; tur < 200 && degisim() < hedef; tur++) {
      const l = kosular().filter(k => !yasak.has(k[0] + ":" + k[1])).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]) || a[0] - b[0]);
      if (!l.length) break;
      if (!centik(l[0][0], l[0][1], true)) yasak.add(l[0][0] + ":" + l[0][1]);
    }
  }
  function guvenliYolKur(c) {
    const Y = c.plan.yol, I = c.plan.isikYol, rnd = c.rnd, F = [];
    const izin = r => (c.bir.has(r) ? [I[r]] : [0, 1, 2]);
    F[c.r1] = izin(c.r1);
    for (let r = c.r1 - 1; r >= c.r0; r--) { const adimUst = c.D(r + 1) ? 0 : 1; F[r] = izin(r).filter(s => F[r + 1].some(s2 => Math.abs(s - s2) <= adimUst)); }
    let s = Y[c.r0 - 1];
    for (let r = c.r0; r <= c.r1; r++) {
      const ust = c.D(r) ? 0 : 1, ad = F[r].filter(x => Math.abs(x - s) <= ust);
      if (!ad.length) { for (let q = c.r0; q <= c.r1; q++) Y[q] = I[q]; return; }   // güvence: ışık yolu her zaman uygundur
      const ag = ad.map(x => (x === s ? 3 : 1) * (x !== I[r] ? 3 : 1)); let top = 0; ag.forEach(a => { top += a; });
      let x = rnd() * top, i = 0; while (i < ag.length - 1 && x >= ag[i]) { x -= ag[i]; i++; }
      s = ad[i]; Y[r] = s;
    }
  }
  function engelKur(c) {
    const p = c.plan; let tek = 0;
    for (let r = c.r0; r <= c.r1; r++) {
      let m = 0;
      if (!c.bos(r)) {
        const bir = c.bir.has(r);
        for (let s = 0; s < SERIT; s++) if (s !== p.yol[r] && s !== p.isikYol[r] && (bir || c.rnd() < c.yog)) m |= 1 << s;
        if (!bir) {
          const dolu = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
          if (dolu === 2) { if (tek >= 3) { m &= ~(m & -m); tek = 0; } else tek++; } else tek = 0;
        }
      } else tek = 0;
      p.engel[r] = m;
    }
  }
  // Seçenek oranı: engele değmeden erişilen durumlardan en az iki güvenli devamı olanların payı.
  function secenekOrani(plan, r0, r1, D) {
    let kume = [plan.yol[r0]], iki = 0, hepsi = 0;
    const gor = new Set(); gor.add(plan.yol[r0]);
    for (let r = r0; r <= r1; r++) {
      const sonraki = new Set();
      for (const s of kume) {
        let n = 0;
        for (let d = -1; d <= 1; d++) { const s2 = s + d; if (s2 < 0 || s2 >= SERIT || (D(r + 1) && d !== 0) || engelVar(plan, r + 1, s2)) continue; n++; sonraki.add(s2); }
        if (!D(r + 1)) { hepsi++; if (n >= 2) iki++; }
      }
      kume = [...sonraki];
      if (!kume.length) break;
    }
    return hepsi ? iki / hepsi : 1;
  }
  function seyrelt(c, ust) {
    const p = c.plan, GIRIS = c.r0 - 1, son = Math.max(GIRIS, c.r1 - 1);
    let o = secenekOrani(p, GIRIS, son, c.D);
    for (let adim = 0; adim < ust && o < 0.40; adim++) {
      let en = -1, enN = 0;
      for (let r = c.r0; r <= c.r1; r++) { if (c.bir.has(r)) continue; const m = p.engel[r], n = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); if (n > enN) { enN = n; en = r; } }
      if (en < 0) break;
      p.engel[en] &= ~(p.engel[en] & -p.engel[en]);
      o = secenekOrani(p, GIRIS, son, c.D);
    }
    return o;
  }
  function isikKur(c, satirlar) {
    const p = c.plan, I = p.isikYol, eklenen = [];
    const puan = r => { const s = I[r]; let v = 0; if (s !== p.yol[r]) v += 4; if ((s > 0 && engelVar(p, r, s - 1)) || (s < 2 && engelVar(p, r, s + 1)) || engelVar(p, r + 1, s)) v += 2; if (I[r] !== I[r - 1]) v += 1; return v + c.rnd() * 0.9; };
    for (let i = 0; i < satirlar.length; i += 5) {
      const pen = satirlar.slice(i, i + 5), kota = pen.length === 5 ? 2 : pen.length >= 2 ? 1 : 0;
      const kor = pen.filter(r => c.kor.has(r)), diger = pen.filter(r => !c.kor.has(r)).map(r => [puan(r), r]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      kor.forEach(r => eklenen.push(r));
      for (let j = 0; j < Math.max(0, kota - kor.length) && j < diger.length; j++) eklenen.push(diger[j][1]);
    }
    eklenen.forEach(r => { p.isik[r] = I[r]; });
    return eklenen.length;
  }
  function bolutSerp(rnd, r0, r1, yuzde, boy, tek) {
    const l = [], alan = r1 - r0 + 1, hedef = tek ? 4 : Math.round(alan * yuzde / 100);
    if (hedef <= 0 || alan < 4) return l;
    const adet = tek ? 1 : Math.max(1, Math.round(hedef / ((boy[0] + boy[1]) / 2))), bosluk = Math.max(0, alan - hedef);
    let pos = r0 + Math.floor(rnd() * (bosluk / (adet + 1) + 1)), kalan = hedef;
    for (let i = 0; i < adet + 3 && kalan > 0 && pos <= r1; i++) {
      const uz = Math.min(tek ? 4 : sinir(boy[0] + Math.floor(rnd() * (boy[1] - boy[0] + 1)), 1, 99), kalan < boy[0] ? Math.max(kalan, Math.min(boy[0], r1 - pos + 1)) : kalan, r1 - pos + 1);
      if (uz <= 0) break;
      l.push({ bas: pos, son: pos + uz - 1 }); kalan -= uz;
      pos += uz + 1 + Math.floor(rnd() * (2 * bosluk / (adet + 1) + 1));
    }
    return l;
  }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  function ezgiKur(rnd, n) {
    const motif = []; let x = 2;
    for (let i = 0; i < 8; i++) { x = sinir(x + Math.floor(rnd() * 5) - 2, 0, 7); motif.push(x); }
    const e = [];
    for (let i = 0; i < n; i++) { let v = motif[i % 8]; if (i >= 8 && (i % 8) % 3 === 2) v = sinir(v + ((i >> 3) % 2 ? 1 : -1), 0, 7); e.push(v); }
    if (n) e[n - 1] = n >= 4 && e[n - 2] >= 4 ? 5 : 0;
    return e;
  }
  function kaliteOlc(plan) {
    const GIRIS = plan.G0 + 2, a0 = GIRIS + 1, a1 = plan.N - 2, D = r => aralikOf(plan, r) === 0;
    let ayri = 0, deg = 0, isikN = 0, ayrikI = 0, riskI = 0;
    for (let r = a0; r <= a1; r++) { if (plan.yol[r] !== plan.isikYol[r]) ayri++; if (plan.isikYol[r] !== plan.isikYol[r - 1]) deg++; }
    for (let r = 0; r <= plan.N; r++) if (plan.isik[r] >= 0) {
      isikN++; const s = plan.isik[r];
      if (plan.yol[r] !== s) ayrikI++;
      if ((s > 0 && engelVar(plan, r, s - 1)) || (s < 2 && engelVar(plan, r, s + 1)) || engelVar(plan, r + 1, s)) riskI++;
    }
    const A = Math.max(1, a1 - a0 + 1);
    return { ayrisma: +(ayri / A).toFixed(3), ayrikIsik: +(isikN ? ayrikI / isikN : 0).toFixed(3), riskliIsik: +(isikN ? riskI / isikN : 0).toFixed(3),
      secenek: +secenekOrani(plan, GIRIS, Math.max(GIRIS, plan.N - 3), D).toFixed(3), degisim: deg };
  }
  function bosPlan(sv, t, deneme, mod) {
    const dizi = (n, v) => { const a = []; for (let i = 0; i <= n; i++) a.push(v); return a; };
    return { surum: SURUM, uretici: URETICI, no: sv.no, tohum: t >>> 0, z: sv.z, tur: sv.tur, mod: mod || "macera", N: sv.N, G0: sv.G0, Gson: sv.Gson, final: !!sv.final,
      gecikme: [{ bas: 1, g: sv.G0 }], tempo: [{ bas: 1, ms: Math.max(340, sv.ms) }], yol: dizi(sv.N, 1), isikYol: dizi(sv.N, 1), engel: dizi(sv.N, 0), isik: dizi(sv.N, -1), isikSayisi: 0,
      hayalet: [], varsayilanKip: sv.hayaletButce.varsayilan, sis: [], kapali: [], desen: [], birlesme: [], ezgi: [], mekanikler: (sv.kalici || []).concat(sv.etkin || []), deneme, taban: false,
      kalite: { ayrisma: 0, ayrikIsik: 0, riskliIsik: 0, secenek: 0, degisim: 0 }, sonsuz: false, ofset: 0 };
  }
  function bolutleriKur(plan, sv, rnd) {   // gecikme kapısı + tempo bölütleri; işaret satırlarını döndürür
    const N = sv.N, isaret = new Set();
    if (sv.Gson > sv.G0) { const k0 = Math.round(N * (0.45 + 0.15 * rnd())); plan.gecikme.push({ bas: k0, g: sv.Gson }); isaret.add(k0); isaret.add(k0 + sv.G0 - 1); }
    const hiz = (sv.etkin || []).includes("hizlanma"), B = sv.ms;
    if (hiz) { const k1 = Math.round(N * 0.6); plan.tempo.push({ bas: k1, ms: Math.max(340, Math.round(B * 0.85)) }); isaret.add(k1); }
    else if (sv.final) { const k1 = Math.round(N * 0.75); plan.tempo.push({ bas: k1, ms: Math.max(340, Math.round(B * 0.95)) }); isaret.add(k1); }
    return isaret;
  }
  function planKur(sv, t, deneme, mod) {
    const rnd = rastgele(((t >>> 0) ^ Math.imul(deneme, 0x9e3779b9)) >>> 0);
    const plan = bosPlan(sv, t, deneme, mod), N = sv.N, GIRIS = sv.G0 + 2;
    const isaret = bolutleriKur(plan, sv, rnd);
    const c = { plan, r0: GIRIS + 1, r1: N - 2, rnd, desenler: sv.desenler, kiv: sv.kiv, yog: sv.yog, D: r => aralikOf(plan, r) === 0, bos: r => isaret.has(r), bir: new Set(), kor: new Set() };
    c.birUst = Math.floor(0.35 * (c.r1 - c.r0 + 1));
    isikYoluKur(c); onar(c);
    plan.isikYol[N - 1] = plan.isikYol[N] = plan.isikYol[N - 2];
    guvenliYolKur(c);
    plan.yol[N - 1] = plan.yol[N] = plan.yol[N - 2];
    engelKur(c);
    seyrelt(c, N);
    const b = sv.hayaletButce;
    if (sv.sisYuzde) plan.sis = bolutSerp(rnd, c.r0, c.r1, sv.sisYuzde, sv.sisBoy || [6, 12], false);
    if (sv.kapaliYuzde) plan.kapali = bolutSerp(rnd, c.r0, c.r1, sv.kapaliYuzde, sv.kapaliBoy || [6, 12], !!sv.kapaliTek);
    if (b.tamIlk) plan.hayalet.push({ bas: 0, son: GIRIS + b.tamIlk, kip: "tam" });
    if (b.sonYok) plan.hayalet.push({ bas: Math.round(N * (1 - b.sonYok)), son: N, kip: "yok" });
    const satirlar = []; for (let r = c.r0; r <= c.r1; r++) satirlar.push(r); satirlar.push(N - 1);
    plan.isikSayisi = isikKur(c, satirlar);
    plan.ezgi = ezgiKur(rnd, plan.isikSayisi);
    plan.birlesme = [...c.bir].sort((x, y) => x - y);
    plan.kalite = kaliteOlc(plan);
    return plan;
  }
  function tabanPlan(sv) {
    const plan = bosPlan(sv, 0, 30, "macera"), N = sv.N, GIRIS = sv.G0 + 2;
    bolutleriKur(plan, sv, () => 0.5);
    const Dm = r => aralikOf(plan, r) === 0, ZIG = [2, 1, 0, 1];
    let i = 0, s = 1, kenar = 0, lamba = 0;
    for (let r = GIRIS + 1; r <= N - 2; r++) {
      if (!Dm(r)) { s = ZIG[i % 4]; i++; }
      plan.isikYol[r] = s; plan.yol[r] = 2 - s;
      if (s !== 1) { if (kenar++ % 2 === 0) plan.engel[r] = 2; if (lamba++ % 2 === 0) { plan.isik[r] = s; plan.isikSayisi++; } }
    }
    plan.isikYol[N - 1] = plan.isikYol[N] = plan.isikYol[N - 2]; plan.yol[N - 1] = plan.yol[N] = plan.yol[N - 2];
    plan.tohum = 0; plan.taban = true; plan.desen = [{ bas: GIRIS + 1, son: N - 2, tip: "slalom" }];
    plan.ezgi = ezgiKur(rastgele(7), plan.isikSayisi); plan.kalite = kaliteOlc(plan);
    return plan;
  }
  function uretSv(sv, t, mod) {
    for (let d = 0; d < 30; d++) { const p = planKur(sv, t, d, mod); if (dogrula(p).ok) return p; }
    const p = tabanPlan(sv); p.mod = mod || "macera"; p.no = sv.no; return p;
  }
  function uret(no, opt) {
    opt = opt || {};
    const t = opt.tohum != null ? opt.tohum >>> 0 : tohum("yanki|bolum|" + no);
    return uretSv(seviye(no, { tohum: t, gunluk: !!opt.gunluk }), t, opt.mod || (opt.gunluk ? "gunluk" : "macera"));
  }
  function uretOzel(o) {
    o = o || {};
    const G = sinir(o.G | 0 || 2, 2, 4), kip = o.hayalet === "iz" || o.hayalet === "yok" ? o.hayalet : "tam";
    const sv = { no: 0, z: 0, tur: "ozel", etkin: [].concat(o.sis ? ["sis"] : [], o.kapali ? ["kapali"] : []), kalici: [], G0: G, Gson: G, ms: Math.max(340, Math.round(o.ms || 600)), N: sinir(o.N | 0 || 40, 20, 200),
      yog: o.yog == null ? 0.35 : sinir(o.yog, 0, 0.7), kiv: o.kiv == null ? 0.5 : sinir(o.kiv, 0.1, 0.9), desenler: DESENLER.slice(), hayaletButce: { varsayilan: kip, sonYok: 0, tamIlk: 0, kimlik: kip },
      sisYuzde: o.sis ? 50 : 0, kapaliYuzde: o.kapali ? 40 : 0, sisBoy: [6, 12], kapaliBoy: [6, 12], final: false };
    return uretSv(sv, (o.tohum >>> 0) || 1, "serbest");
  }
  function planElle(o) {
    const N = o.satirlar.length - 1, G = o.G || 2, kip = o.hayalet || "tam";
    const sv = { no: 0, z: 0, tur: "elle", etkin: [], kalici: [], G0: G, Gson: G, ms: o.ms || 700, N, hayaletButce: { varsayilan: kip }, final: false };
    const p = bosPlan(sv, 0, 0, o.mod || "elle");
    p.elle = true;
    const yol = o.yol || o.isikYol, iy = o.isikYol || o.yol;
    for (let r = 0; r <= N; r++) {
      const s = o.satirlar[r]; let m = 0;
      for (let x = 0; x < SERIT; x++) { if (s[x] === "#") m |= 1 << x; else if (s[x] === "*") { p.isik[r] = x; p.isikSayisi++; } }
      p.engel[r] = m; p.yol[r] = yol[r]; p.isikYol[r] = iy[r];
    }
    p.ezgi = []; for (let i = 0; i < p.isikSayisi; i++) p.ezgi.push(i === p.isikSayisi - 1 ? (p.isikSayisi >= 8 ? 5 : 0) : [0, 2, 4, 3, 1, 2, 4, 5][i % 8]);
    p.kalite = kaliteOlc(p);
    return p;
  }
  const DEMO = {
    rehber: { G: 2, ms: 700, satirlar: "... ... ... .#. ..* ... ..# .*. ... .#. *.. ... ... ... ...", yol: [1, 1, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0] },
    gecikme: { G: 2, ms: 900, satirlar: "... ... ... .#. ..* ... ..# .*. ... .#. *.. ... ... ... ...", yol: [1, 1, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0] },
    hata: { G: 2, ms: 900, satirlar: "... ... ... ... .#. ... ... #.. ... ... ...", yol: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2] },
    usta: { G: 3, ms: 620, satirlar: "... ... ... ... ... ... .#. ..* ..# .#. *.. #.. .*. .#. ..* ..# .*. .#. .*. #.. ..* ..# .*. ... ...", yol: [1, 1, 1, 1, 1, 1, 2, 2, 1, 0, 0, 1, 1, 2, 2, 1, 1, 0, 1, 2, 2, 1, 1, 1, 1] }
  };
  function demoPlan(tip) { const d = DEMO[tip] || DEMO.rehber; return planElle({ G: d.G, ms: d.ms, satirlar: d.satirlar.split(" "), yol: d.yol.slice(), mod: "demo" }); }

  // ---------------------------------------------------------------- sonsuz yol
  const parcaG = pn => (pn < 3 ? 2 : pn < 7 ? 3 : 4);
  function sonsuzPlan(t, kapi) {
    const pn0 = kapi === 4 ? 7 : kapi === 3 ? 3 : 0, G = parcaG(pn0);
    const sv = { no: 0, z: 0, tur: "sonsuz", etkin: [], kalici: [], G0: G, Gson: G, ms: Math.max(340, Math.round(600 * Math.pow(0.95, pn0))), N: G + 2, hayaletButce: { varsayilan: "iz" }, final: false };
    const p = bosPlan(sv, t, 0, "sonsuz");
    p.sonsuz = true; p.ofset = pn0 === 7 ? 112 : pn0 === 3 ? 48 : 0; p.parca = pn0; p.pn0 = pn0;
    if (pn0 < 2) p.hayalet.push({ bas: 0, son: G + 2 + PARCA * (2 - pn0), kip: "tam" });
    return uzat(p, 3);
  }
  function uzat(plan, adet) {
    for (let n = 0; n < (adet || 1); n++) {
      const pn = plan.parca, r0 = plan.yol.length, r1 = r0 + PARCA - 1, g = parcaG(pn), ms = Math.max(340, Math.round(600 * Math.pow(0.95, pn)));
      const isaret = new Set();
      if ((pn === 3 || pn === 7) && pn !== plan.pn0) { const eski = gecikmeAt(plan, r0 - 1); if (g > eski) { plan.gecikme.push({ bas: r0, g }); isaret.add(r0); isaret.add(r0 + eski - 1); plan.Gson = g; } }
      if (ms !== tempoAt(plan, r0 - 1)) { plan.tempo.push({ bas: r0, ms }); isaret.add(r0); }
      const yedek = [plan.desen.length];
      let tamam = false;
      for (let d = 0; d < 11 && !tamam; d++) {
        plan.desen.length = yedek[0];
        for (let r = r0; r <= r1; r++) { plan.yol[r] = plan.yol[r0 - 1]; plan.isikYol[r] = plan.isikYol[r0 - 1]; plan.engel[r] = 0; plan.isik[r] = -1; }
        const rnd = rastgele((((plan.tohum ^ Math.imul(pn + 1, 0x85ebca6b)) >>> 0) ^ Math.imul(d, 0x9e3779b9)) >>> 0);
        const c = { plan, r0, r1, rnd, desenler: DESENLER, kiv: 0.5, yog: Math.min(0.60, 0.25 + 0.02 * pn), D: r => aralikOf(plan, r) === 0, bos: r => isaret.has(r), bir: new Set(), kor: new Set(), birUst: 5 };
        if (d < 10) { isikYoluKur(c); onar(c); guvenliYolKur(c); engelKur(c); }
        else { const ZIG = [2, 1, 0, 1]; let i = ZIG.indexOf(plan.isikYol[r0 - 1]) + 1, s = plan.isikYol[r0 - 1]; for (let r = r0; r <= r1; r++) { if (!c.D(r)) { s = ZIG[i % 4]; i++; } plan.isikYol[r] = s; plan.yol[r] = s; } }
        tamam = true;
        for (let r = r0; r <= r1 && tamam; r++) for (const Y of [plan.yol, plan.isikYol]) { const dl = Math.abs(Y[r] - Y[r - 1]); if (dl > 1 || (c.D(r) && dl) || engelVar(plan, r, Y[r])) tamam = false; }
        if (tamam) {
          const satirlar = []; for (let r = r0; r <= r1; r++) satirlar.push(r);
          const eklenen = isikKur(c, satirlar.slice(0, 15));
          const ez = ezgiKur(rnd, eklenen); for (const x of ez) plan.ezgi.push(x);
          plan.isikSayisi += eklenen;
          for (const r of c.bir) plan.birlesme.push(r);
        }
      }
      plan.N = r1; plan.parca = pn + 1;
    }
    return plan;
  }

  // ---------------------------------------------------------------- motor
  function yeni(plan, opt) {
    const bas = sinir((opt && opt.bas) | 0, 0, Math.max(0, plan.N - 1)), iz = [];
    for (let i = 0; i <= bas; i++) iz.push(1);
    return { plan, bas, k: bas, serit: 1, kuyruk: [], sonIsaret: [], iptalYon: [], faz: "oyun", basari: null, carpma: 0, kalkanCarpma: 0, kalkanSon: -1, isik: 0, kacanIsik: 0, zincir: 0, zincirTam: 0,
      puan: 0, akis: 0, enAkis: 0, carpan: 1, sonAnda: 0, kurtSay: 0, komutSayisi: 0, duvar: 0, iz, carpmalar: [], kacanlar: [], kalkanlar: [] };
  }
  const gecerliU = (S, u) => u < S.plan.yol.length && (S.plan.sonsuz || u <= S.plan.N);
  function hedefAralik(S, gec) { return gec && S.k >= 1 && S.k > S.bas ? S.k : S.k + 1; }
  function komut(S, d, o) {
    o = o || {}; d = d < 0 ? -1 : 1;
    const p = S.plan, a = hedefAralik(S, o.gec), u = uygulamaSatiri(p, a);
    if (S.faz !== "oyun" || !gecerliU(S, u)) return { tip: "yok", a, u, deger: 0 };
    const c = S.kuyruk[u] | 0;
    if (c === 0) { S.kuyruk[u] = d; S.sonIsaret[u] = !!(o.gec || o.son); S.iptalYon[u] = 0; S.komutSayisi++; return { tip: "pul", a, u, deger: d }; }
    if (c === -d) { S.kuyruk[u] = 0; S.iptalYon[u] = -d; S.sonIsaret[u] = false; S.komutSayisi++; return { tip: "iptal", a, u, deger: 0 }; }
    const a2 = a + 1, u2 = uygulamaSatiri(p, a2);
    if (gecerliU(S, u2) && (S.kuyruk[u2] | 0) === 0) { S.kuyruk[u2] = d; S.sonIsaret[u2] = false; S.iptalYon[u2] = 0; S.komutSayisi++; return { tip: "onPul", a: a2, u: u2, deger: d }; }
    return { tip: "dolu", a, u, deger: d };
  }
  function vurus(S) {
    const p = S.plan, ev = [];
    if (S.faz !== "oyun") return ev;
    const k = S.k + 1;
    if (k >= p.yol.length) return ev;
    const c = S.kuyruk[k] | 0, eski = S.serit; let degisti = false;
    if (c) { const h = eski + c; if (h >= 0 && h < SERIT) { S.serit = h; degisti = true; ev.push({ tip: "uygula", r: k, d: c }); } else { S.duvar++; ev.push({ tip: "duvar", r: k }); } }
    S.k = k; S.iz[k] = S.serit; S.akis++; if (S.akis > S.enAkis) S.enAkis = S.akis;
    const carpanOnce = S.carpan; S.carpan = 1 + Math.min(4, Math.floor(S.akis / 8));
    S.puan += 10 * S.carpan;
    let olay = false;
    const lamba = p.isik[k] == null ? -1 : p.isik[k];
    if (engelVar(p, k, S.serit)) {
      olay = true; S.akis = 0; S.carpan = 1;
      if (k <= S.kalkanSon) { S.kalkanCarpma++; S.kalkanlar.push(k); ev.push({ tip: "kalkan", r: k }); }
      else {
        const suc = suclu(S, k);
        S.carpma++; S.kalkanSon = uygulamaSatiri(p, k);
        const kayit = { r: k, serit: S.serit, suclu: suc }; S.carpmalar.push(kayit);
        ev.push({ tip: "carpma", r: k, serit: S.serit, suclu: suc });
      }
      if (lamba >= 0) { S.kacanIsik++; S.zincir = 0; S.kacanlar.push(k); ev.push({ tip: "isikKacti", r: k }); }
    } else if (lamba >= 0) {
      if (lamba === S.serit) {
        const nota = p.ezgi.length ? p.ezgi[(S.isik + S.kacanIsik) % p.ezgi.length] : 0;
        S.isik++; S.zincir++; S.puan += 50 * S.carpan;
        const tam = S.zincir % 8 === 0; if (tam) S.zincirTam++;
        ev.push({ tip: "isik", r: k, nota, tam });
      } else { S.kacanIsik++; S.zincir = 0; S.kacanlar.push(k); ev.push({ tip: "isikKacti", r: k }); }
    }
    if (!olay) {
      const y = S.iptalYon[k] | 0;
      if (degisti && engelVar(p, k, eski)) {
        if (S.sonIsaret[k]) { S.sonAnda++; S.puan += 30; ev.push({ tip: "sonAnda", r: k }); } else ev.push({ tip: "siyrik", r: k });
      } else if (c === 0 && y !== 0 && S.serit + y >= 0 && S.serit + y < SERIT && engelVar(p, k, S.serit + y) && S.kurtSay < 3) { S.kurtSay++; S.sonAnda++; S.puan += 30; ev.push({ tip: "kurtardin", r: k }); }
    }
    if (S.carpan !== carpanOnce) ev.push({ tip: "carpan", n: S.carpan });
    if (S.carpma >= CAN) { S.faz = "bitti"; S.basari = false; ev.push({ tip: "bitti", basari: false }); return ev; }
    if ((!p.sonsuz && k === p.N) || (p.sonsuz && k + p.ofset >= UST_SATIR)) {
      if (!p.sonsuz) { S.puan += 200; if (S.carpma === 0) S.puan += 300; if (S.isik === p.isikSayisi) S.puan += 500; }
      S.faz = "bitti"; S.basari = true; ev.push({ tip: "bitti", basari: true }); return ev;
    }
    const g1 = gecikmeAt(p, k + 1); if (g1 !== gecikmeAt(p, k)) ev.push({ tip: "kapi", g: g1 });
    const m1 = tempoAt(p, k + 1); if (m1 !== tempoAt(p, k)) ev.push({ tip: "tempo", ms: m1 });
    return ev;
  }
  function hayalet(S, gec) {
    const p = S.plan, a = hedefAralik(S, gec), ust = p.sonsuz ? p.yol.length - 1 : p.N, r = Math.min(uygulamaSatiri(p, a), ust), yol = [];
    let s = S.serit;
    for (let x = S.k + 1; x <= r; x++) { const c = S.kuyruk[x] | 0, h = s + c; if (c && h >= 0 && h < SERIT) s = h; yol.push({ r: x, serit: s }); }
    return { r, serit: s, yol };
  }
  // Suçlu pul: çarpmayı önleyecek en geç karar. 1) tek komut, 2) erişilebilirlik (DP), 3) zincir.
  function suclu(S, r) {
    const p = S.plan, q = S.kuyruk;
    let alt = S.bas + 1, onceki = null;
    for (const c of S.carpmalar) if (c.r < r) { alt = Math.max(alt, c.r + 1); onceki = c; }
    const aday = j => { const a = aralikOf(p, j); return a >= 1 && a >= S.bas + 1; };
    const kur = (j, duzeltme) => { const a = duzeltme[0].a, v = q[j] | 0; return { aralik: a, satir: j, verilen: v, onerilen: duzeltme[0].d, tur: v !== 0 ? "yanlis" : "eksik", vurusOnce: r - a + 1, duzeltme }; };
    const oyna = (j, v) => { let s = S.iz[j - 1], ilk = -1; for (let x = j; x <= r; x++) { const c = x === j ? v : (q[x] | 0), h = s + c; if (c && h >= 0 && h < SERIT) s = h; if (engelVar(p, x, s)) return -1; if (x === j) ilk = s; } return ilk; };
    for (let j = r; j >= alt; j--) {
      if (!aday(j)) continue;
      const v0 = q[j] | 0; let en = null;
      for (const v of [-1, 0, 1]) { if (v === v0) continue; const s = oyna(j, v); if (s < 0) continue; const uz = Math.abs(s - p.yol[j]); if (!en || uz < en.uz) en = { v, uz }; }
      if (en) return kur(j, [{ a: aralikOf(p, j), d: en.v }]);
    }
    for (let j = r; j >= alt; j--) {
      if (!aday(j)) continue;
      let kat = [null, null, null]; kat[S.iz[j - 1]] = { m: 0, yol: [] };
      for (let x = j; x <= r; x++) {
        const yeniKat = [null, null, null], serbest = aday(x), ver = q[x] | 0;
        for (let s = 0; s < SERIT; s++) { if (!kat[s]) continue;
          for (let d = -1; d <= 1; d++) { const s2 = s + d; if (s2 < 0 || s2 >= SERIT || (!serbest && d !== 0) || engelVar(p, x, s2)) continue;
            const m = kat[s].m + (d !== ver ? 1000 : 0) + Math.abs(s2 - p.yol[x]);
            if (!yeniKat[s2] || m < yeniKat[s2].m) yeniKat[s2] = { m, yol: kat[s].yol.concat(d) }; } }
        kat = yeniKat;
      }
      let en = null; for (let s = 0; s < SERIT; s++) if (kat[s] && (!en || kat[s].m < en.m)) en = kat[s];
      if (!en) continue;
      const dz = []; for (let x = j; x <= r; x++) if (en.yol[x - j] !== (q[x] | 0)) dz.push({ a: aralikOf(p, x), d: en.yol[x - j] });
      if (dz.length) return kur(j, dz);
    }
    const os = onceki && onceki.suclu;
    return { aralik: os ? os.aralik : Math.max(1, aralikOf(p, r)), satir: os ? os.satir : r, verilen: os ? os.verilen : 0, onerilen: os ? os.onerilen : 0, tur: "zincir", vurusOnce: os ? r - os.aralik + 1 : gecikmeAt(p, r), duzeltme: [] };
  }
  function cozumKomutlari(plan, tip) {
    const Y = tip === "isik" ? plan.isikYol : plan.yol, c = [0], ust = plan.yol.length - 1;
    for (let a = 1; ; a++) { const u = uygulamaSatiri(plan, a); if (u > ust) break; c[a] = Y[u] - Y[u - 1]; }
    return c;
  }
  function oynat(plan, komutlar, opt) {
    const S = yeni(plan, opt);
    while (S.faz === "oyun" && S.k < plan.yol.length - 1) { const d = komutlar && komutlar[S.k + 1]; if (d) komut(S, d, null); vurus(S); }
    return S;
  }
  function dogrula(plan, opt) {
    opt = opt || {};
    const ned = [], uyari = [], N = plan.N, elle = !!(opt.elle || plan.elle), GIRIS = plan.G0 + 2, D = r => aralikOf(plan, r) === 0;
    let og = 0;
    for (const b of plan.gecikme) { if (b.g < og || b.g < 2 || b.g > 4) ned.push("gecikme"); og = b.g; }
    for (const b of plan.tempo) if (!(b.ms >= 340)) ned.push("tempo");
    for (const ad of ["yol", "isikYol"]) {
      const Y = plan[ad];
      if (Y[0] !== 1) ned.push(ad + ":bas");
      for (let r = 1; r <= N; r++) {
        const d = Math.abs(Y[r] - Y[r - 1]);
        if (!(Y[r] >= 0 && Y[r] < SERIT) || d > 1) ned.push(ad + ":adim@" + r);
        if (d && D(r)) ned.push(ad + ":duz@" + r);
        if (engelVar(plan, r, Y[r])) ned.push(ad + ":engel@" + r);
      }
    }
    let isikN = 0;
    for (let r = 0; r <= N; r++) { if ((plan.engel[r] | 0) === 7) ned.push("dolu@" + r); if (plan.isik[r] >= 0) { isikN++; if (plan.isik[r] !== plan.isikYol[r]) ned.push("isik@" + r); } }
    if (isikN !== plan.isikSayisi || (!elle && isikN < 1)) ned.push("isikSayisi");   // elle yazılmış "hata" demosunda ışık yoktur
    for (let r = 0; r <= (elle ? plan.G0 : GIRIS) && r <= N; r++) if (plan.engel[r]) ned.push("giris@" + r);
    if (!plan.sonsuz && (plan.engel[N] || plan.engel[N - 1])) ned.push("son");
    if (!ned.length) {
      const g = oynat(plan, cozumKomutlari(plan, "guvenli")), i = oynat(plan, cozumKomutlari(plan, "isik"));
      if (g.carpma || g.kalkanCarpma || g.duvar || (!plan.sonsuz && !g.basari)) ned.push("oynat:guvenli");
      if (i.carpma || i.kalkanCarpma || i.duvar || (!plan.sonsuz && !i.basari) || i.isik !== plan.isikSayisi) ned.push("oynat:isik");
    }
    if (!elle && !plan.sonsuz) {
      const k = kaliteOlc(plan), a0 = GIRIS + 1, a1 = N - 2;
      { const ps = oynat(plan, null); if (ps.carpma + ps.kalkanCarpma < 2) ned.push("pasif"); }   // hiç dokunmayan oyuncu en az 2 kez çarpmalı
      if (k.ayrisma < 0.40) ned.push("ayrisma");
      if (k.ayrikIsik < 0.40) ned.push("ayrikIsik");
      if (plan.isikSayisi < 4) ned.push("isikAz");
      let duz = 0, tek = 0; const bir = new Set(plan.birlesme);
      for (let r = a0; r <= a1; r++) {
        duz = plan.isikYol[r] === plan.isikYol[r - 1] ? duz + 1 : 0; if (duz > 3) { ned.push("duzKosu@" + r); break; }
        if (!bir.has(r)) { const m = plan.engel[r], n = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); tek = n === 2 ? tek + 1 : 0; if (tek > 3) { ned.push("tekBosluk@" + r); break; } }
      }
      if (k.secenek < 0.40) uyari.push("secenek");
      if (k.riskliIsik < 0.30) uyari.push("riskliIsik");
      if (k.degisim < Math.max(6, Math.ceil(0.35 * (a1 - a0 + 1)))) uyari.push("degisim");
    }
    return { ok: !ned.length, nedenler: ned, uyari };
  }

  // ---------------------------------------------------------------- skor
  function yildiz(S) {
    if (!S.basari) return 0;
    const zor = (S.plan.no | 0) >= 60 && S.plan.mod === "macera";   // 60. bölümden sonra 1 çarpma hâlâ 2★ (orta basamak)
    if (S.carpma > (zor ? 1 : 0)) return 1;
    if (S.carpma > 0) return 2;
 return S.isik === S.plan.isikSayisi ? 3 : 2; }
  function ozet(S) {
    return { basari: !!S.basari, yildiz: yildiz(S), puan: S.puan, isik: S.isik, isikSayisi: S.plan.isikSayisi, kacanIsik: S.plan.sonsuz ? S.kacanIsik : (S.basari ? S.plan.isikSayisi - S.isik : S.kacanIsik), carpma: S.carpma, kalkanCarpma: S.kalkanCarpma,
      sonAnda: S.sonAnda, komutSayisi: S.komutSayisi, duvar: S.duvar, enAkis: S.enAkis, zincirTam: S.zincirTam, satir: S.k, N: S.plan.N };
  }
  const sira = o => 1 + (o.kacanIsik | 0) * 100 + (o.carpma | 0) * 10;
  function dilimler(S) {
    const N = S.plan.N, d = [];
    for (let i = 0; i < 10; i++) d.push("t");
    const dl = r => sinir(Math.floor((r - 1) * 10 / N), 0, 9);
    S.kacanlar.forEach(r => { d[dl(r)] = "k"; });
    S.carpmalar.forEach(c => { d[dl(c.r)] = "c"; }); S.kalkanlar.forEach(r => { d[dl(r)] = "c"; });
    if (!S.basari) for (let i = dl(S.k) + 1; i < 10; i++) d[i] = "c";
    return d.join("");
  }
  function klon(S) {
    const o = {};
    for (const k in S) { const v = S[k]; o[k] = k === "plan" ? v : Array.isArray(v) ? (k === "carpmalar" ? JSON.parse(JSON.stringify(v)) : v.slice()) : v; }
    return o;
  }

  return { SURUM, URETICI, SERIT, CAN, TOPLAM, UST_SATIR, PARCA, MEKANIKLER, SECMELI, DESEN_ACILIS, PENTA, tohum, rastgele, gecP, seviye, ozellikImza, uret, uretOzel, planElle, demoPlan, tabanPlan, sonsuzPlan, uzat,
    gecikmeAt, uygulamaSatiri, aralikOf, tempoAt, hayaletKipi, gizliMi, engelVar, yeni, komut, vurus, hayalet, suclu, cozumKomutlari, oynat, dogrula, yildiz, ozet, sira, dilimler, klon, kaliteOlc };
})();
if (typeof module !== "undefined") module.exports = YKMANTIK;
