"use strict";
// Bukalemun · saf motor (BKMANTIK). DOM, Math.random, Date, performance YOK: tüm zaman tam sayı ms, tüm rastgelelik tohumlu.
// Şerit üretici (tek geçiş, bir şerit ileriden), motor (adim/komut), yıldız, doğrulayıcı (yapısal + bot), kayıt temizleyici.
// Node altında da yüklenir (module.exports); tarayıcıda global BKMANTIK. zorluk.js bundan ÖNCE yüklenir.
const BKMANTIK = (() => {
  const ZR = typeof ZORLUK !== "undefined" ? ZORLUK : (typeof require === "function" ? require("./zorluk.js") : null);
  const SURUM = 1;
  const RENKLER = ["kirmizi", "sari", "yesil", "mavi", "mor", "turuncu"];
  const DESENLER = ["cizgi", "nokta", "kareli", "duz", "zikzak", "halka"];
  const MEKANIKLER = ["altin", "bes", "ters", "dar", "alti"];
  const DIL_KODLARI = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const PARAM = {
    ADIM: 10, aralik: 220, tepki: 300, gecPay: 60, bagis: 80, gecIska: 150, giris: 1000, girisKisa: 600,
    can: 3, canUst: 3, tomurcuk: 10, altinTomurcuk: 3, tomurcukPuan: 100,
    tabanPuan: 10, seriAdim: 5, carpanUst: 5, altinCarpan: 2, kusursuzBonus: 5,
    tersEk: 500, buyumeEk: 600, nefesEk: 300, bitisSure: 1200, DILIM: 40,
    GUNLUK_UZUNLUK: 70, GUNLUK_ESIK: [20, 40, 60], SONSUZ_ESIK: [50, 100, 200],
    SONSUZ_GORUS: 104, ALAN_REF: 380, UST_ORAN: 0.70, HEDEF_PX: 44
  };
  const P = PARAM, ADIM = P.ADIM;
  const ORAN = P.HEDEF_PX / (P.ALAN_REF * P.UST_ORAN);
  const GUNLUK_BANT = [45, 6, 15, 28, 45, 65, 88];
  // insan temposu (250 ms aralık + 350 ms tepki) için en az boşluk: şerit başına 30·k + 50 ms ek; k ≤ 5 için 200 ms. Usta bölümler ve günlük bu tabanın altına inmez.
  const USTA_EK = [215, 330], GUNLUK_EK_ALT = 215, BOLUM_EK_ALT = 165;
  const mod = (a, n) => ((a % n) + n) % n;
  const yukari10 = x => Math.ceil(x / ADIM - 1e-9) * ADIM;
  const asagi10 = x => Math.floor(x / ADIM + 1e-9) * ADIM;
  const lerp = (z, a, b) => a + (b - a) * z;
  const gerekli = k => k * P.aralik + P.tepki;
  const eksik = (hedef, renk, yon, n) => mod((hedef - renk) * yon, n);

  // ---------- tohum / rastgele (çekirdeğin FNV-1a + mulberry32 dizisiyle birebir) ----------
  function tohum(metin) {
    let x = 0x811c9dc5; const s = String(metin);
    for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return x >>> 0;
  }
  function rsIleri(a) {
    const a2 = ((a >>> 0) + 0x6D2B79F5) >>> 0;
    let x = Math.imul(a2 ^ (a2 >>> 15), 1 | a2); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return [a2, ((x ^ (x >>> 14)) >>> 0) / 4294967296];
  }
  function rastgele(t) { let a = t >>> 0; return () => { const r = rsIleri(a); a = r[0]; return r[1]; }; }

  // ---------- zorluk ----------
  const wkHesap = z => [1, .6 + z, .3 + 1.2 * z, .1 + 1.2 * z, 1.2 * z];
  const darCarpanHesap = (acik, no) => (acik ? Math.max(.65, .85 - .02 * (no - 61)) : 1);
  const sevOnbellek = {};
  function seviye(no) {
    no = Math.max(1, Math.min(100, Math.floor(Number(no)) || 1));
    if (sevOnbellek[no]) return sevOnbellek[no];
    const b = ZR.bilgi(no, MEKANIKLER), z = b.z, z2 = Math.min(1, 2 * z), usta = no % 20 === 0;
    const ac = id => b.acik.indexOf(id) >= 0;
    const n = 4 + (ac("bes") ? 1 : 0) + (ac("alti") ? 1 : 0), darCarpan = darCarpanHesap(ac("dar"), no), L = ZR.ara(z, 20, 70);
    const ekAlt = Math.max(BOLUM_EK_ALT, Math.round(lerp(z2, 450, 0) * darCarpan));
    return (sevOnbellek[no] = {
      no, z, z2, usta, tur: b.tur, yeni: b.yeni, acik: b.acik.slice(), n, kTavan: no === 1 ? 2 : n - 1, L,
      ekMin: usta ? USTA_EK[0] : ekAlt, ekMax: usta ? USTA_EK[1] : Math.max(ekAlt + 100, Math.round(lerp(z2, 800, 150) * darCarpan)), darCarpan,
      hiz: ZR.ara(z, 14, 40), altinOran: ac("altin") ? lerp(z, .08, .16) : 0, tersOran: ac("ters") && b.tur !== "nefes" ? .08 + .15 * z : 0,
      wk: wkHesap(z), sonKosu: Math.ceil(.15 * L), nefesI: Math.floor(L / 2)
    });
  }
  const zSonsuz = m => Math.min(1, .10 + .03 * Math.floor(m / 10));
  const hizSonsuz = m => 20 + 10 * (zSonsuz(m) - .10) / .90;
  const nSonsuz = m => (m < 25 ? 4 : m < 70 ? 5 : 6);

  // şerit j için üretim parametreleri (kipe göre)
  function prm(plan, j) {
    if (plan.kip === "bolum") {
      const s = seviye(plan.no);
      return { n: s.n, kTavan: s.kTavan, ekMin: s.ekMin, ekMax: s.ekMax, altinOran: s.altinOran, tersOran: s.tersOran, wk: s.wk, hiz: s.hiz,
        ozel: j > 2, k2: j <= 2, nefes: j === s.nefesI, son: !s.usta && j > s.L - s.sonKosu ? .7 : 1 };
    }
    if (plan.kip === "gunluk") {
      const b = ZR.bilgi(plan.no, MEKANIKLER), ac = id => b.acik.indexOf(id) >= 0;
      const z = Math.min(1, plan.z + .02 * Math.floor(j / 10)), z2 = Math.min(1, 2 * z), dc = darCarpanHesap(ac("dar"), plan.no);
      const n = 4 + (ac("bes") ? 1 : 0) + (ac("alti") ? 1 : 0);
      const gMin = Math.max(GUNLUK_EK_ALT, Math.round(lerp(z2, 450, 0) * dc));
      return { n, kTavan: n - 1, ekMin: gMin, ekMax: Math.max(gMin + 110, Math.round(lerp(z2, 800, 150) * dc)),
        altinOran: ac("altin") ? lerp(z, .08, .16) : 0, tersOran: ac("ters") ? .08 + .15 * z : 0, wk: wkHesap(z), hiz: plan.hiz,
        ozel: j > 10, k2: j <= 10, nefes: j === 35, son: 1 };
    }
    // sonsuz
    const m = plan.kayma + j, z = zSonsuz(m), n = nSonsuz(m), isinma = j <= (plan.kayma > 0 ? 5 : 10);
    return { n, kTavan: isinma ? 2 : n - 1, ekMin: Math.round(lerp(z, 450, 160)), ekMax: Math.round(lerp(z, 800, 300) * (m >= 60 ? .8 : 1)),
      altinOran: .10, tersOran: m >= 100 ? .10 + .10 * z : 0, wk: wkHesap(z), hiz: hizSonsuz(m),
      ozel: !isinma, k2: j <= 2, nefes: m > 0 && m % 30 === 0, son: 1 };
  }

  // ---------- üretici ----------
  const MOTIF = [["serbest", .40], ["merdiven", .12], ["sarkac", .18], ["ikili", .10], ["uzun", .12], ["nefes", .08]];
  const KALIP_BOY = { "": 0, serbest: 4, merdiven: 4, sarkac: 4, ikili: 4, uzun: 3, nefes: 2 };
  function kalipK(ad, adim, kU) {
    if (ad === "merdiven" || ad === "nefes") return 1;
    if (ad === "ikili") return 2;
    if (ad === "sarkac") return adim % 2 === 0 ? 1 : Math.min(3, kU);
    if (ad === "uzun") return adim === 1 ? kU : 1;
    return 0;
  }
  const seritYeni = (renk, n, yon, k) => ({ renk, n, yon, k, sure: 0, t0: 0, boy: 0, y0: 0, altin: false, ters: false, buyume: false, nefes: false, bekle: false, bitis: false });
  function planBos(kip, o) {
    return { surum: SURUM, kip, no: o.no || 0, tohum: o.tohum >>> 0, z: o.z || 0, tur: o.tur || "normal", hiz: o.hiz || 14, gorus: o.gorus || 60, can: P.can,
      uzunluk: o.uzunluk == null ? null : o.uzunluk, kayma: o.kayma || 0, esik: o.esik || null, mekanikler: o.mekanikler || [], giris: o.giris == null ? P.giris : o.giris,
      serit: [], ur: { a: o.tohum >>> 0, i: 0, bekleyen: null, kSon: [], sonTers: -99, sonAltin: -99, motif: { ad: "", adim: 0 }, zorunlu: null, t: 0, y: 0, yon: 1 }, deneme: 0 };
  }
  function basla(plan) {
    const ur = plan.ur;
    let r = rsIleri(ur.a); ur.a = r[0]; const rBas = r[1];
    r = rsIleri(ur.a); ur.a = r[0]; const rZor = r[1];
    const p1 = prm(plan, 1);
    ur.bekleyen = seritYeni(Math.floor(rBas * p1.n) % p1.n, p1.n, 1, 0); ur.i = 0;
    if (plan.kip === "bolum") {
      const s = seviye(plan.no);
      if (plan.no === 1) ur.zorunlu = { tip: "k3", i: s.L - 4 + Math.floor(rZor * 4), bitti: false };
      else if (s.yeni === "altin" || s.yeni === "ters") ur.zorunlu = { tip: s.yeni, i: 4 + Math.floor(rZor * (s.L - 7)), bitti: false };
    }
  }
  // şerit j = ur.i + 1'i seçer; bekleyen şeridin (j − 1) süresini kesinleştirip plan.serit'e ekler. Tam 5 çekiliş.
  function ilerlet(plan, guvenli) {
    const ur = plan.ur, j = ur.i + 1, L = plan.uzunluk, pr = prm(plan, j), onc = ur.bekleyen;
    const R = [];
    for (let q = 0; q < 5; q++) { const r = rsIleri(ur.a); ur.a = r[0]; R.push(r[1]); }
    const rm = R[0], rk = R[1], re = R[2], ra = R[3], rt = R[4];
    const n = pr.n, buyume = n > onc.n, kU = Math.max(1, Math.min(n - 1, pr.kTavan)), kOnc = onc.k;
    const kisa = buyume || j <= 2 || pr.k2;
    const uygun = k => k >= 1 && k <= kU && k + kOnc <= n + 1 && (!kisa || k <= 2);
    let k = 0, nefes = false, zk3 = false;
    if (guvenli) k = 1;
    else if (pr.nefes) { k = 1; nefes = true; }
    else {
      let mf = ur.motif;
      if (mf.adim >= KALIP_BOY[mf.ad]) {
        let ad = "serbest", top = 0;
        for (const [a, w] of MOTIF) { top += w; if (rm < top) { ad = a; break; } }
        if (ad === "nefes" && pr.son < 1) ad = "serbest";
        mf = ur.motif = { ad, adim: 0 };
      }
      const oner = kalipK(mf.ad, mf.adim, kU);
      if (mf.ad === "nefes" && mf.adim === 0) nefes = true;
      mf.adim++;
      if (oner && uygun(oner)) k = oner;
      else {
        let top = 0; const ag = [];
        for (let q = 1; q <= kU; q++) {
          let w = uygun(q) ? pr.wk[q - 1] : 0;
          if (w > 0 && ur.kSon.filter(x => x === q).length >= 2) w *= .35;
          ag.push(w); top += w;
        }
        k = 1;
        if (top > 0) { let x = rk * top; for (let q = 0; q < ag.length; q++) { if (ag[q] <= 0) continue; k = q + 1; x -= ag[q]; if (x < 0) break; } }
      }
    }
    const zr = ur.zorunlu;
    if (!guvenli && zr && zr.tip === "k3") {   // bölüm 1: ilk 6 şerit tek adım, son 5'te bir zorunlu üç adım
      if (j <= 6) k = 1;
      else if (j === zr.i) { k = 3; zk3 = true; zr.bitti = true; }
      else if (Math.abs(j - zr.i) === 1) k = Math.min(k, 2);
    }
    const renk = mod(onc.renk + ur.yon * k, n);
    // özel şeritler (K5)
    let altin = !guvenli && ra < pr.altinOran, ters = !guvenli && rt < pr.tersOran;
    const tersOlur = pr.ozel && !guvenli && j - ur.sonTers >= 5 && (L == null || j <= L - 3);
    const altinOlur = pr.ozel && !guvenli && ur.sonAltin !== j - 1 && (L == null || j < L);
    if (ters && !tersOlur) ters = false;
    if (altin && !altinOlur) altin = false;
    if (zr && !zr.bitti && zr.tip !== "k3" && j >= zr.i) {
      if (zr.tip === "ters" && tersOlur) { ters = true; altin = false; zr.bitti = true; }
      else if (zr.tip === "altin" && altinOlur) { altin = true; ters = false; zr.bitti = true; }
    }
    if (altin && ters) altin = false;
    // bekleyen şeridin süresi kesinleşir
    let ek = guvenli ? 800 : Math.round(pr.ekMin + re * (pr.ekMax - pr.ekMin));
    if (!guvenli) {
      if (nefes) ek = pr.ekMax + P.nefesEk;
      else if (zk3) ek = pr.ekMax;
      else if (pr.son < 1) ek = Math.round(ek * pr.son);
    }
    const sabit = gerekli(k) + (ur.i === 0 ? plan.giris : 0) + (onc.ters ? P.tersEk : 0) + (buyume ? P.buyumeEk : 0);
    let sure = yukari10(sabit + ek);
    const hiz = pr.hiz;
    if (plan.kip === "sonsuz") {   // K8 ve K9 yapı gereği: görüş sabit (104 birim)
      const oncBoy = plan.serit.length ? plan.serit[plan.serit.length - 1].boy : 0;
      if (oncBoy + sure * hiz / 1000 > P.SONSUZ_GORUS) sure = Math.max(yukari10(sabit), asagi10((P.SONSUZ_GORUS - oncBoy) * 1000 / hiz));
      if (sure * hiz / 1000 < P.SONSUZ_GORUS * ORAN) sure = yukari10(P.SONSUZ_GORUS * ORAN * 1000 / hiz);
    }
    onc.sure = sure; onc.t0 = ur.t; onc.boy = sure * hiz / 1000; onc.y0 = ur.y; onc.buyume = buyume;
    ur.t += sure; ur.y += onc.boy;
    plan.serit.push(onc);
    const s = seritYeni(renk, n, ur.yon, k);
    s.altin = altin; s.ters = ters; s.nefes = nefes;
    if (ters) { ur.yon = -ur.yon; ur.sonTers = j; }
    if (altin) ur.sonAltin = j;
    ur.kSon.push(k); if (ur.kSon.length > 3) ur.kSon.shift();
    ur.i = j; ur.bekleyen = s;
    if (L != null && j === L) {
      s.bitis = true; s.sure = P.bitisSure; s.t0 = ur.t; s.boy = s.sure * hiz / 1000; s.y0 = ur.y;
      ur.t += s.sure; ur.y += s.boy; plan.serit.push(s); ur.bekleyen = null;
    }
  }
  // § 4.2 görüş: tabanlama (K9) + clamp(3,4 × ortalama, K8 alt sınırı, K9 üst sınırı)
  function gorusHesapla(plan) {
    const S = plan.serit, hiz = plan.hiz;
    const yeniden = () => { let t = 0, y = 0; for (const s of S) { s.t0 = t; s.boy = s.sure * hiz / 1000; s.y0 = y; t += s.sure; y += s.boy; } };
    let cm = 0;
    const cift = () => { cm = 0; for (let i = 0; i + 1 < S.length; i++) cm = Math.max(cm, S[i].boy + S[i + 1].boy); };
    cift(); plan.tabanlama = 0;
    for (let tur = 0; tur < 3; tur++) {
      let deg = false;
      for (const s of S) if (!s.bitis && s.boy < ORAN * cm - 1e-9) { s.sure = yukari10(ORAN * cm * 1000 / hiz); deg = true; plan.tabanlama++; }
      if (!deg) break;
      yeniden(); cift();
    }
    let top = 0, enK = Infinity;
    for (const s of S) { top += s.boy; if (!s.bitis) enK = Math.min(enK, s.boy); }
    const alt = Math.ceil(cm - 1e-9), ust = Math.floor(enK / ORAN + 1e-9);
    plan.gorus = Math.max(alt, Math.min(ust, Math.round(3.4 * top / S.length)));
    plan.gorusHata = alt > ust;
  }
  function bolumKur(no, th, guvenli) {
    const s = seviye(no), e1 = Math.ceil(.6 * s.L);
    const plan = planBos("bolum", { no: s.no, tohum: th, z: s.z, tur: s.tur, hiz: s.hiz, uzunluk: s.L, esik: [e1, s.L, s.L], mekanikler: s.acik.slice() });
    if (guvenli) plan.yedek = true;
    basla(plan);
    while (plan.ur.bekleyen) ilerlet(plan, guvenli);
    gorusHesapla(plan);
    return plan;
  }
  function gunlukKur(bilgi, th, guvenli) {
    const no = Math.max(1, Math.min(100, Math.floor(Number(bilgi.no)) || 1)), b = ZR.bilgi(no, MEKANIKLER);
    const z = Math.max(0, Math.min(1, Number(bilgi.z) || 0));
    const plan = planBos("gunluk", { no, tohum: th, z, tur: b.tur, hiz: ZR.ara(z, 14, 40), uzunluk: P.GUNLUK_UZUNLUK, esik: P.GUNLUK_ESIK.slice(), mekanikler: b.acik.slice() });
    if (guvenli) plan.yedek = true;
    basla(plan);
    while (plan.ur.bekleyen) ilerlet(plan, guvenli);
    gorusHesapla(plan);
    return plan;
  }
  function denemeli(kur, th, opt) {
    const zorla = opt && opt.dogrulaZorla ? opt.dogrulaZorla : 0;
    for (let d = 0; d <= 20; d++) {
      const plan = kur((th + d) >>> 0, false);
      if (d >= zorla && dogrula(plan).ok) { plan.deneme = d; return plan; }
    }
    const plan = kur(th >>> 0, true); plan.deneme = 21; return plan;
  }
  function uret(no, opt) {
    no = Math.max(1, Math.min(100, Math.floor(Number(no)) || 1));
    const th = opt && opt.tohum != null ? opt.tohum >>> 0 : tohum("bukalemun|bolum|" + no);
    return denemeli((t, g) => bolumKur(no, t, g), th, opt);
  }
  function uretGunluk(bilgi, opt) {
    bilgi = bilgi || {};
    const th = bilgi.tohum != null ? bilgi.tohum >>> 0 : tohum("bukalemun|gunluk|" + (bilgi.anahtar || ""));
    return denemeli((t, g) => gunlukKur(bilgi, t, g), th, opt);
  }
  function uretSonsuz(th, opt) {
    const kayma = Math.max(0, Math.floor(Number(opt && opt.kayma) || 0));
    const plan = planBos("sonsuz", { tohum: th >>> 0, hiz: 20, gorus: P.SONSUZ_GORUS, kayma, mekanikler: ["altin"].concat(kayma >= 25 ? ["bes"] : [], kayma >= 70 ? ["alti"] : [], kayma >= 60 ? ["dar"] : [], kayma >= 100 ? ["ters"] : []) });
    basla(plan);
    uzatIc(plan, P.DILIM + 1, 0);
    return plan;
  }
  // adet şerit ekler; dilim doğrulanır, başarısızsa ur.a + 1 ile yeniden (en çok 20), sonra güvenli dilim (yalnız k = 1)
  function uzatIc(plan, adet, bas) {
    const yedekUr = JSON.stringify(plan.ur), boy0 = plan.serit.length;
    for (let d = 0; d <= 21; d++) {
      if (d > 0) { plan.serit.length = boy0; plan.ur = JSON.parse(yedekUr); plan.ur.a = (plan.ur.a + d) >>> 0; plan.deneme++; }
      for (let q = 0; q < adet; q++) ilerlet(plan, d === 21);
      if (d === 21 || dogrula(plan, bas, plan.serit.length - 1).ok) break;
    }
    return adet;
  }
  function uzat(plan, adet) {
    if (!plan || plan.uzunluk != null || !plan.ur || !plan.ur.bekleyen) return 0;
    adet = Math.max(1, Math.floor(Number(adet)) || P.DILIM);
    return uzatIc(plan, adet, Math.max(0, plan.serit.length - 1));
  }

  // elle yazılı planlar (öğretici, demo): adimlar = [{ k, ek, altin, bekle }]
  function elPlan(kip, renk0, n, adimlar, o) {
    o = o || {};
    const plan = planBos(kip, { tohum: 0, hiz: o.hiz || 14, uzunluk: adimlar.length, giris: P.girisKisa, mekanikler: adimlar.some(a => a.altin) ? ["altin"] : [] });
    plan.ur = null;
    if (o.canKilit) plan.canKilit = true;
    const S = plan.serit; S.push(seritYeni(mod(renk0, n), n, 1, 0));
    adimlar.forEach((a, q) => {
      const onc = S[q], s = seritYeni(mod(onc.renk + a.k, n), n, 1, a.k);
      onc.sure = yukari10(gerekli(a.k) + (a.ek == null ? 700 : a.ek) + (q === 0 ? plan.giris : 0));
      s.altin = !!a.altin; s.bekle = !!a.bekle; S.push(s);
    });
    const son = S[S.length - 1]; son.bitis = true; son.sure = P.bitisSure;
    let t = 0, y = 0; for (const s of S) { s.t0 = t; s.boy = s.sure * plan.hiz / 1000; s.y0 = y; t += s.sure; y += s.boy; }
    gorusHesapla(plan);
    return plan;
  }
  function egitimPlan(bitisRenk) {
    const c = mod(Math.floor(Number(bitisRenk)) || 0, 4);
    return elPlan("egitim", c + 1, 4, [{ k: 1, ek: 800, bekle: true }, { k: 2, ek: 800, bekle: true }, { k: 3, ek: 800, bekle: true }, { k: 1, ek: 800 }], { canKilit: true });
  }
  const DEMO = {
    temel: { renk: 0, k: [1, 1, 2, 1, 2, 1, 2, 1, 1, 2] },
    ucAdim: { renk: 0, k: [1, 1, 3, 1, 3, 2, 1] },
    hata: { renk: 0, k: [1, 2, 1, 2, 1, 2, 1, 2, 1, 1], hatalar: { 4: "eksik", 7: "fazla" } },
    seri: { renk: 0, k: [1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1], altin: [8], hatalar: { 2: "eksik" } }
  };
  function demoPlan(ad) {
    const d = DEMO[ad] || DEMO.temel;
    const plan = elPlan("demo", d.renk, 4, d.k.map((k, q) => ({ k, ek: 700, altin: !!(d.altin && d.altin.indexOf(q + 1) >= 0) })));
    plan.demo = DEMO[ad] ? ad : "temel"; plan.hatalar = d.hatalar || null;
    return plan;
  }

  // ---------- motor ----------
  const kararAni = (plan, i) => plan.serit[i].t0 + P.gecPay;
  function yeni(plan, opt) {
    opt = opt || {};
    const S = plan.serit, bas = Math.max(0, Math.min(S.length - 2, Math.floor(Number(opt.bas)) || 0));
    return { plan, t: bas > 0 ? kararAni(plan, bas) : 0, i: bas, renk: S[bas].renk, yon: S[bas + 1].yon, n: S[bas + 1].n, can: plan.can, seri: 0, enIyiSeri: 0, carpan: 1,
      tomurcuk: 0, geriGelen: 0, puan: 0, isabet: 0, iska: 0, mesafe: 0, dokunus: 0, pencere: 0, altin: 0, eksik1: 0, fazla1: 0, unutma: 0, kilPayi: 0, yildiz: 0, esikNo: 0,
      faz: "oyun", basari: false, neden: null, sonIska: null, askida: null, yut: 0, yutBitis: 0, bekle: false, iz: [], olaylar: opt.kayit ? [] : null };
  }
  function klon(E) {
    const k = Object.assign({}, E);
    k.sonIska = E.sonIska ? Object.assign({}, E.sonIska) : null; k.askida = E.askida ? Object.assign({}, E.askida) : null;
    k.iz = E.iz.slice(); k.olaylar = E.olaylar ? E.olaylar.slice() : null;
    return k;
  }
  function hataTuru(k, pencere, n) {
    if (pencere < k) return { etiket: "eksik", sayi: k - pencere, unuttun: pencere === 0 };
    return { etiket: "fazla", sayi: mod(pencere - k - 1, n) + 1, unuttun: false };
  }
  function yildizHesapla(plan, mesafe, neden, iska) {
    if (plan.kip === "bolum") {
      if (neden === "bitis") return iska === 0 ? 3 : iska <= 1 ? 2 : 1;
      return plan.esik && mesafe >= plan.esik[0] ? 1 : 0;
    }
    if (plan.kip === "gunluk") { let y = 0; for (const e of plan.esik || []) if (mesafe >= e) y++; return y; }
    return 0;
  }
  function coz(E, isabet, out, kil) {
    const pl = E.plan, S = pl.serit, j = E.i + 1, s = S[j], ka = s.t0 + P.gecPay;
    if (isabet) {
      E.seri++; if (E.seri > E.enIyiSeri) E.enIyiSeri = E.seri;
      const eskiC = E.carpan; E.carpan = Math.min(P.carpanUst, 1 + Math.floor(E.seri / P.seriAdim));
      const kazanc = P.tabanPuan * E.carpan * (s.altin ? P.altinCarpan : 1);
      E.puan += kazanc; E.isabet++; if (s.altin) E.altin++; E.mesafe++; E.iz.push(1);
      const o = { tur: "isabet", i: j, renk: s.renk, altin: !!s.altin, kazanc, carpan: E.carpan, seri: E.seri, k: s.k, tamTur: E.pencere > s.k, kilPayi: !!kil };
      if (kil) o.ms = E.t - ka;
      out.push(o);
      if (E.carpan !== eskiC) out.push({ tur: "carpan", carpan: E.carpan });
      E.tomurcuk += s.altin ? P.altinTomurcuk : 1;
      if (E.tomurcuk >= P.tomurcuk) {
        E.tomurcuk = 0;
        if (E.can < P.canUst) { E.can++; E.geriGelen++; out.push({ tur: "yaprak", can: E.can }); }
        else { E.puan += P.tomurcukPuan; out.push({ tur: "tomurcukPuan", puan: P.tomurcukPuan }); }
      }
    } else {
      const h = hataTuru(s.k, E.pencere, s.n);
      if (!pl.canKilit) E.can--;
      if (E.seri > 0) out.push({ tur: "seriKirildi", seri: E.seri });
      E.seri = 0; E.carpan = 1; E.tomurcuk = 0; E.iska++;
      if (h.unuttun) E.unutma++; else if (h.sayi === 1) { if (h.etiket === "eksik") E.eksik1++; else E.fazla1++; }
      E.sonIska = { t: ka, etiket: h.etiket, sayi: h.sayi };
      if (h.etiket === "eksik") { E.yut = h.sayi; E.yutBitis = ka + P.gecIska; } else E.yut = 0;
      const eski = E.renk; E.renk = s.renk;
      out.push({ tur: "iska", i: j, hedef: s.renk, renk: eski, etiket: h.etiket, sayi: h.sayi, unuttun: h.unuttun, dokunus: E.pencere, can: E.can });
      if (E.can > 0) { E.mesafe++; E.iz.push(0); }
    }
    E.i = j; E.pencere = 0; E.askida = null;
    if (s.ters) { E.yon = -E.yon; out.push({ tur: "ters", yon: E.yon }); }
    if (j + 1 < S.length) { const n2 = S[j + 1].n; if (n2 > E.n) out.push({ tur: "buyume", n: n2 }); E.n = n2; }
    if (E.can > 0 || isabet) {
      if (pl.kip === "sonsuz") {
        const top = E.mesafe + pl.kayma;
        if (P.SONSUZ_ESIK.indexOf(top) >= 0) { E.esikNo++; out.push({ tur: "esik", no: E.esikNo }); }
      } else if (pl.esik) {
        for (let q = 0; q < pl.esik.length; q++) if (pl.esik[q] === E.mesafe && (q === 0 || pl.esik[q - 1] !== pl.esik[q])) out.push({ tur: "esik", no: q + 1 });
      }
    }
    if (E.can <= 0) {
      E.faz = "bitti"; E.neden = "can"; E.yildiz = yildizHesapla(pl, E.mesafe, "can", E.iska); E.basari = pl.kip !== "sonsuz" && E.yildiz >= 1;
    } else if (s.bitis) {
      E.faz = "bitti"; E.neden = "bitis"; E.yildiz = yildizHesapla(pl, E.mesafe, "bitis", E.iska); E.basari = true;
      if (E.iska === 0 && (pl.kip === "bolum" || pl.kip === "gunluk")) E.puan += pl.uzunluk * P.kusursuzBonus;
    }
    if (E.faz === "bitti") out.push({ tur: "bitti", basari: E.basari, neden: E.neden, yildiz: E.yildiz });
  }
  // dtMs ADIM'ın katına aşağı yuvarlanır. Olay atlamalı: karar/askı anına kadarki boş adımlar tek sıçramada geçilir (sonuç adım adım ile aynı).
  function adim(E, dtMs) {
    const out = [], S = E.plan.serit;
    let kalan = Math.floor(dtMs / ADIM + 1e-9);
    while (kalan > 0) {
      if (E.faz !== "oyun" || E.bekle) break;
      const j = E.i + 1;
      const hedef = E.askida ? E.askida.bitis : (j < S.length ? S[j].t0 + P.gecPay - ADIM : Infinity);
      const atla = Math.min(kalan, Math.max(0, Math.ceil((hedef - E.t) / ADIM)));
      if (atla > 0) { E.t += atla * ADIM; kalan -= atla; continue; }
      if (E.askida) coz(E, false, out);
      else {
        const s = S[j], e = eksik(s.renk, E.renk, s.yon, s.n);
        if (e === 0) coz(E, true, out);
        else if (s.bekle) { E.bekle = true; out.push({ tur: "bekle", eksik: e }); break; }
        else if (e === 1 && !E.plan.canKilit) E.askida = { bitis: s.t0 + P.gecPay + P.bagis };
        else coz(E, false, out);
      }
      E.t += ADIM; kalan--;
    }
    if (E.olaylar && out.length) for (const o of out) E.olaylar.push(o);
    return out;
  }
  function komut(E, k) {
    const out = [];
    if (E.faz !== "oyun" || !k || k.t !== "dokun") return out;
    if (E.yut > 0) {
      if (E.t <= E.yutBitis) { E.yut--; E.dokunus++; out.push({ tur: "gec", ms: E.t - E.sonIska.t, yutuldu: true }); if (E.olaylar) E.olaylar.push(out[0]); return out; }
      E.yut = 0;
    }
    const onceki = E.renk;
    E.renk = mod(E.renk + E.yon, E.n); E.dokunus++; E.pencere++;
    out.push({ tur: "dokun", renk: E.renk, onceki, sayi: E.pencere });
    if (E.askida) { E.kilPayi++; coz(E, true, out, true); }
    else if (E.bekle) {
      const s = E.plan.serit[E.i + 1];
      if (E.renk === s.renk) { E.bekle = false; coz(E, true, out); }
      else out.push({ tur: "bekle", eksik: eksik(s.renk, E.renk, s.yon, s.n) });
    }
    if (E.olaylar) for (const o of out) E.olaylar.push(o);
    return out;
  }
  function ozet(E) {
    const pl = E.plan, L = pl.uzunluk, mesafe = E.mesafe + (pl.kayma || 0);
    let kalan = null;
    if (E.faz === "bitti" && pl.kip === "bolum") {
      if (E.yildiz === 2) kalan = { tip: "iska", sayi: 1, yildiz: 3 };
      else if (E.yildiz === 1 && E.neden === "bitis") kalan = { tip: "iska", sayi: E.iska - 1, yildiz: 2 };
      else if (E.yildiz === 1) kalan = { tip: "bitis", sayi: L - E.mesafe, yildiz: 2 };
      else if (E.yildiz === 0) kalan = { tip: "mesafe", sayi: pl.esik[0] - E.mesafe, yildiz: 1 };
    } else if (E.faz === "bitti" && pl.kip === "gunluk") {
      const q = pl.esik.findIndex(e => E.mesafe < e);
      if (q >= 0) kalan = { tip: "mesafe", sayi: pl.esik[q] - E.mesafe, yildiz: q + 1 };
    }
    return { mesafe, puan: E.puan, isabet: E.isabet, iska: E.iska, enIyiSeri: E.enIyiSeri, dokunus: E.dokunus, altin: E.altin, yildiz: E.yildiz, basari: E.basari,
      kusursuz: E.neden === "bitis" && E.iska === 0, neden: E.neden, geriGelen: E.geriGelen, kilPayi: E.kilPayi, unutma: E.unutma, eksik1: E.eksik1, fazla1: E.fazla1, kalan, iz: E.iz.slice() };
  }

  // ---------- doğrulayıcı (iki bağımsız katman) ----------
  function dogrula(plan, bas, son, opt) {
    opt = opt || {};
    const S = plan.serit, hatalar = [], ek = (i, tip) => hatalar.push({ i, tip });
    bas = Math.max(0, Math.floor(Number(bas)) || 0); son = son == null ? S.length - 1 : Math.min(Math.floor(son), S.length - 1);
    const L = plan.uzunluk, eps = 1e-6;
    if (opt.yapisal !== false) {
      if (plan.gorusHata || !(plan.gorus > 0)) ek(-1, "gorus");
      let sonTers = -99;
      for (let q = Math.max(1, bas - 5); q <= bas; q++) if (S[q] && S[q].ters) sonTers = q;
      for (let i = bas; i <= son; i++) {
        const s = S[i];
        if (![s.sure, s.t0, s.boy, s.y0].every(Number.isFinite) || s.sure <= 0) { ek(i, "sonlu"); continue; }
        if (s.sure % ADIM !== 0) ek(i, "K7");
        if (i > 0 && (S[i - 1].t0 + S[i - 1].sure !== s.t0 || Math.abs(S[i - 1].y0 + S[i - 1].boy - s.y0) > eps)) ek(i, "birikim");
        if (i + 1 < S.length && s.boy + S[i + 1].boy > plan.gorus + eps) ek(i, "K8");
        if (!s.bitis && s.boy < plan.gorus * ORAN - eps) ek(i, "K9");
        if (i + 1 < S.length && !!s.buyume !== (S[i + 1].n > s.n)) ek(i, "buyume");
        if (i === 0) { if (S.length > 1 && s.n !== S[1].n) ek(0, "n0"); continue; }
        if (i <= bas) continue;
        const o = S[i - 1];
        if (s.renk === o.renk) ek(i, "K1");
        const k = mod((s.renk - o.renk) * s.yon, s.n);
        if (k !== s.k || s.k < 1) ek(i, "k");
        if (o.sure < gerekli(s.k) + (i - 1 === 0 ? plan.giris : 0) + (o.ters ? P.tersEk : 0) + (o.buyume ? P.buyumeEk : 0)) ek(i, "K2");
        if (s.k > s.n - 1 || ((i <= 2 || s.n > o.n) && s.k > 2)) ek(i, "K3");
        if (s.k + o.k > s.n + 1) ek(i, "K4");
        if (s.altin && s.ters) ek(i, "K5");
        if (s.altin && o.altin) ek(i, "K5");
        if ((s.altin || s.ters) && i <= 2) ek(i, "K5");
        if (s.ters) { if (i - sonTers < 5) ek(i, "K5"); sonTers = i; if (L != null && i > L - 3) ek(i, "K5"); }
        if (s.bitis && s.altin) ek(i, "K5");
        if (s.n < o.n || (L != null && plan.kip !== "sonsuz" && s.n !== o.n)) ek(i, "K6");
        if (s.yon !== (o.ters ? -o.yon : (i === 1 ? 1 : o.yon))) ek(i, "yon");
      }
    }
    const bot = { iska: 0, mesafe: 0, ihlal: [] };
    if (opt.davranis !== false) {
      const B = typeof BKBOT !== "undefined" ? BKBOT : (typeof require === "function" ? require("./bot.js") : null);
      if (B) for (const profil of ["sinir", "gec"]) {
        const r = B.oyna(plan, { profil, bas, son });
        bot.iska += r.E.iska; bot.mesafe = r.E.mesafe;
        r.ihlal.forEach(i => { bot.ihlal.push(i); ek(i, "bot-ihlal"); });
        if (r.E.iska > 0) ek(-1, "bot-iska");
        if (L != null && bas === 0 && son === S.length - 1 && r.E.neden !== "bitis") ek(-1, "bot-bitis");
      }
    }
    return { ok: hatalar.length === 0, hatalar, bot };
  }

  // ---------- sayma ipucu düzeyi (§ 13) ----------
  function ipucuDuzeyi(ayar, kip, no, kampS) {
    if (kip === "egitim" || kip === "demo") return "rakam";
    if (ayar === "ac") return "rakam";
    if (ayar === "kapali") return "yok";
    if (kip === "bolum") return no <= 3 ? "rakam" : no <= 6 ? "boncuk" : no <= 8 ? "boncuk3" : "yok";
    return (Number(kampS) || 1) <= 8 ? "boncuk3" : "yok";
  }

  // ---------- kayıt (saf; hiçbir durumda fırlatmaz) ----------
  const GOR = ["tut", "demo", "altin", "bes", "ters", "dar", "alti", "sonsuz", "seri", "tomurcuk", "usta"];
  const ISTAT = ["isabet", "iska", "dokunus", "altin", "kusursuz", "enIyiSeri", "eksik1", "fazla1", "unutma", "kilPayi", "geriGelen", "mesafe"];
  const YASAK = { __proto__: 1, constructor: 1, prototype: 1 };
  function kayitVarsayilan(dokunmatik) {
    const gor = { cark: 0 }; GOR.forEach(k => { gor[k] = false; });
    const istat = {}; ISTAT.forEach(k => { istat[k] = 0; });
    return { v: 1, ses: true, tit: !!dokunmatik, dil: "", az: "oto", hiz: 100, sayac: "oto", kamp: { s: 1, y: {} }, ekY: 0, enIyi: {},
      sonsuz: { m: 0, p: 0, kosu: 0 }, gun: {}, gor, oyun: 0, istat };
  }
  function kayitTemizle(ham, dokunmatik) {
    const d = kayitVarsayilan(dokunmatik);
    try {
      const o = ham;
      if (!o || typeof o !== "object" || Array.isArray(o) || o.v !== 1) return d;
      const say = (x, ust) => { if (typeof x === "string" && /^\d{1,12}$/.test(x)) x = Number(x); return typeof x === "number" && isFinite(x) && x >= 0 ? Math.min(ust == null ? 1e9 : ust, Math.floor(x)) : 0; };
      const nesne = x => !!x && typeof x === "object" && !Array.isArray(x);
      const anahtarlar = x => Object.keys(x).filter(k => !Object.prototype.hasOwnProperty.call(YASAK, k) && k !== "__proto__");
      d.ses = o.ses !== false; if (typeof o.tit === "boolean") d.tit = o.tit;
      d.dil = typeof o.dil === "string" && DIL_KODLARI.indexOf(o.dil) >= 0 ? o.dil : "";
      d.az = o.az === "ac" || o.az === "kapali" ? o.az : "oto";
      d.hiz = o.hiz === 85 || o.hiz === 70 ? o.hiz : 100;
      d.sayac = o.sayac === "ac" || o.sayac === "kapali" ? o.sayac : "oto";
      if (nesne(o.kamp)) {
        d.kamp.s = Math.max(1, Math.min(101, say(o.kamp.s) || 1));
        if (nesne(o.kamp.y)) anahtarlar(o.kamp.y).slice(0, 400).forEach(k => { const n = Number(k), v = say(o.kamp.y[k]); if (Number.isInteger(n) && n >= 1 && n <= 100 && v >= 1 && v <= 3) d.kamp.y[n] = v; });
      }
      d.ekY = say(o.ekY, 100000); d.oyun = say(o.oyun);
      if (nesne(o.enIyi)) anahtarlar(o.enIyi).slice(0, 400).forEach(k => { const n = Number(k), v = say(o.enIyi[k]); if (Number.isInteger(n) && n >= 1 && n <= 100 && v > 0) d.enIyi[n] = v; });
      if (nesne(o.sonsuz)) { d.sonsuz.m = say(o.sonsuz.m, 5000); d.sonsuz.p = say(o.sonsuz.p, 1e8); d.sonsuz.kosu = say(o.sonsuz.kosu, 1e6); }
      if (nesne(o.gun)) {
        anahtarlar(o.gun).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-400).forEach(k => {
          const g = o.gun[k]; if (!nesne(g)) return;
          d.gun[k] = { m: say(g.m, 1000), p: say(g.p), d: Math.max(1, say(g.d, 1e6)), ilk: say(g.ilk, 1000), y: say(g.y, 3), sy: g.sy ? 1 : 0 };
        });
      }
      if (nesne(o.gor)) { GOR.forEach(k => { d.gor[k] = o.gor[k] === true; }); d.gor.cark = say(o.gor.cark, 3); }
      if (nesne(o.istat)) ISTAT.forEach(k => { d.istat[k] = say(o.istat[k]); });
      // ileri sürüm uyumu: tanınmayan alanlar (üst düzey ve kamp/sonsuz/gor/istat içinde) olduğu gibi korunur
      const koru = (kaynak, hedef) => { for (const k of anahtarlar(kaynak)) if (!Object.prototype.hasOwnProperty.call(hedef, k)) hedef[k] = kaynak[k]; };
      koru(o, d);
      ["kamp", "sonsuz", "gor", "istat"].forEach(k => { if (nesne(o[k])) koru(o[k], d[k]); });
    } catch (e) { return kayitVarsayilan(dokunmatik); }
    return d;
  }

  // ham kayıtta temizleyicinin değiştirdiği ya da attığı bir değer var mı? (true ise özgün metin yedeklenmelidir; eksik alanların varsayılanla dolması değişiklik sayılmaz)
  function kayitDegisti(ham, temiz) {
    const nes = x => !!x && typeof x === "object" && !Array.isArray(x);
    const fark = (a, b) => {
      if (nes(a)) { if (!nes(b)) return true; for (const k of Object.keys(a)) { if (!Object.prototype.hasOwnProperty.call(b, k) || fark(a[k], b[k])) return true; } return false; }
      if (Array.isArray(a)) return JSON.stringify(a) !== JSON.stringify(b);
      return a !== b;
    };
    try { return fark(ham, temiz); } catch (e) { return true; }
  }
  return { SURUM, RENKLER, DESENLER, MEKANIKLER, DIL_KODLARI, PARAM, ORAN, GUNLUK_BANT, gerekli, eksik, mod, lerp, tohum, rsIleri, rastgele, seviye, zSonsuz, hizSonsuz, nSonsuz,
    uret, uretSonsuz, uretGunluk, uzat, dogrula, egitimPlan, demoPlan, DEMO, kararAni, yeni, klon, adim, komut, ozet, yildizHesapla, hataTuru, ipucuDuzeyi,
    kayitVarsayilan, kayitTemizle, kayitDegisti, GOR, ISTAT };
})();
if (typeof module !== "undefined" && module.exports) module.exports = BKMANTIK;
