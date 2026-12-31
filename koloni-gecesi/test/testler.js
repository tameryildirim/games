"use strict";
// Koloni Gecesi · otomatik testler + bot. Tarayıcıda test/boot.html üzerinden: KT.hepsi(), KT.bot(n)
const KT = (() => {
  const K = KOLONI, sonuc = [];
  const ok = (ad, kosul, ek) => sonuc.push({ ad, ok: !!kosul, ek: ek === undefined ? "" : ek });
  const kolDizi = (n) => { const l = []; for (let i = 0; i < n; i++) l.push(K.kolOlustur(1000 + i * 7919)); return l; };
  const yerDizi = (G, plan, na) => { const y = plan && plan.yer ? plan.yer.slice() : []; while (y.length < na) y.push(-1); return y; };

  function geceler() { // hiçbir gece çözümsüz değil
    let say = 0, kotu = 0, yedek = 0, enUzun = 0;
    kolDizi(6).forEach(kol0 => {
      let kol = JSON.parse(JSON.stringify(kol0));
      for (let n = 1; n <= 24; n++) {
        kol.n = n;
        const t0 = performance.now(), sp = K.geceUret(kol, n), dt = performance.now() - t0; enUzun = Math.max(enUzun, dt);
        const G = K.girdi(kol.ants, sp, sp.lv), s = K.simule(G, sp.plan.muhur, yerDizi(G, sp.plan, kol.ants.length));
        say++; if (s.yildiz < 3) kotu++; if (sp.deneme >= 99) yedek++;
        if (K.maliyet(G, sp.plan.muhur, yerDizi(G, sp.plan, kol.ants.length)) > sp.ap) kotu++;
        const u = K.uygula(kol, sp, s); kol = u.kol;
        if (kol.ants.length < 2) kotu++;
      }
    });
    ok("Gece planı hep 3★ ve bütçe içinde (6 koloni × 24 gece)", kotu === 0, { gece: say, kotu, sonSareYedek: yedek, enUzunMs: Math.round(enUzun) });
  }
  function belirlilik() {
    const kol = K.kolOlustur(4242), a = K.geceUret(kol, 9), b = K.geceUret(kol, 9);
    ok("Aynı tohum → aynı gece", JSON.stringify(a) === JSON.stringify(b));
    const G = K.girdi(kol.ants, a, a.lv), y = yerDizi(G, a.plan, kol.ants.length);
    ok("Aynı plan → aynı sonuç", JSON.stringify(K.simule(G, a.plan.muhur, y)) === JSON.stringify(K.simule(G, a.plan.muhur, y)));
    const A = K.gunlukOlustur("2026-12-15"), B = K.gunlukOlustur("2026-12-15"), C = K.gunlukOlustur("2026-12-16");
    ok("Günlük gece tarihe sabit", JSON.stringify(A) === JSON.stringify(B) && JSON.stringify(A.spec) !== JSON.stringify(C.spec));
    const g = K.girdi(A.kol.ants, A.spec, A.spec.lv);
    ok("Günlük gece çözülebilir (3★ plan var)", K.simule(g, A.spec.plan.muhur, yerDizi(g, A.spec.plan, A.kol.ants.length)).yildiz === 3);
  }
  function uc() { // uç değerler ve bozuk kayıt
    const kotu = [null, undefined, 0, "x", [], {}, { ants: "a" }, { ants: [] }, { ants: [null, 1, "x"] }, { ants: [{ tr: "yok" }] }, { ants: [{ tr: "isci", ad: 5, kisi: -9, zafer: 1e12 }], n: -5, yiyecek: "abc", tohum: NaN }];
    let patla = 0, gecen = 0;
    kotu.forEach(k => { try { const r = K.kolDogrula(k); if (r) { gecen++; if (!(r.n >= 1 && r.ants.length >= 1 && r.ants.length <= 8 && r.yiyecek >= 0 && r.ants.every(a => K.OZELLIK[a.tr]))) patla++; } } catch (e) { patla++; } });
    ok("Bozuk kolonide çökme yok, çıktı sınırlı", patla === 0, { gecenGecerli: gecen });
    const buyuk = { ants: Array.from({ length: 50 }, (_, i) => ({ id: i + 1, ad: "A" + i, tr: "isci", kisi: 0 })), n: 3 };
    ok("Kalabalık kayıt 8 ile sınırlanır", K.kolDogrula(buyuk).ants.length === 8);
    const kol = K.kolOlustur(1); kol.ants = kol.ants.slice(0, 1);
    let hata = null; try { const sp = K.geceUret(kol, 1); K.simule(K.girdi(kol.ants, sp, sp.lv), 0, null); } catch (e) { hata = String(e); }
    ok("Tek karıncalı koloni gece üretir", hata === null, hata);
    const k8 = K.kolOlustur(5); for (let i = 0; i < 5; i++) k8.ants.push(K.yeniKarinca(k8, K.rng(i + 1)));
    let h2 = null; try { for (let n = 1; n <= 24; n += 4) { k8.n = n; const sp = K.geceUret(k8, n); K.simule(K.girdi(k8.ants, sp, sp.lv), sp.plan.muhur, yerDizi(null, sp.plan, k8.ants.length)); } } catch (e) { h2 = String(e); }
    ok("8 karıncalı koloni gece üretir", h2 === null, h2);
    ok("Seri: ardışık gün +1", K.seriTamamla({ son: "2026-12-14", n: 2, en: 2 }, "2026-12-15").n === 3);
    ok("Seri: boşluk sıfırlar, rekor kalır", (() => { const s = K.seriTamamla({ son: "2026-12-10", n: 5, en: 5 }, "2026-12-15"); return s.n === 1 && s.en === 5; })());
    ok("Seri: aynı gün çift sayılmaz", K.seriTamamla({ son: "2026-12-15", n: 2, en: 2 }, "2026-12-15").n === 2);
    ok("Seri gösterimi: eski seri 0", K.seriGoster({ son: "2026-12-01", n: 4, en: 4 }, "2026-12-15") === 0);
  }
  function dilTest() { return fetch("../game.js").then(r => r.text()).then(src => {
    const eksik = [], tr = DIL.tr, en = DIL.en;
    const anah = new Set(); let m; const re = /\bt\("([A-Za-z0-9_]+)"/g; while ((m = re.exec(src))) { if (!/_$/.test(m[1])) anah.add(m[1]); }
    ["oz_", "ozd_"].forEach(p => K.OZELLIKLER.forEach(o => anah.add(p + o)));
    ["bocek", "ayi", "su", "sel"].forEach(k => { anah.add("th_" + k); anah.add("th_" + k + "_ad"); anah.add("th_" + k + "_ic"); });
    ["yenildi", "ikna", "tikandi", "yumurta", "doydu", "durdu"].forEach(s => anah.add("son_" + s));
    K.NODES.forEach(n => anah.add("oda_" + n.ad)); [1, 2, 3, 4].forEach(l => anah.add("yeniOda_" + l));
    const re2 = /olayYaz[\s\S]*?\n  }\n/.exec(src); if (re2) { const r3 = /t\("(o_[A-Za-z]+)"/g; while ((m = r3.exec(re2[0]))) anah.add(m[1]); }
    anah.forEach(k => { if (tr[k] === undefined) eksik.push("tr:" + k); if (en[k] === undefined) eksik.push("en:" + k); });
    ok("Kullanılan her metin anahtarı tr ve en'de var (" + anah.size + " anahtar)", eksik.length === 0, eksik);
    ok("Kişilik sayısı tr=en=" + K.KISI_SAYISI, tr.kisiler.length === K.KISI_SAYISI && en.kisiler.length === K.KISI_SAYISI);
    ok("Rozet metinleri 13 × iki dil", Object.keys(tr.rozetler_).length === 13 && Object.keys(en.rozetler_).length === 13);
    ok("Kişilik anı metinleri {ad} içerir", tr.kisiler.every(k => k.ani.indexOf("{ad}") >= 0) && en.kisiler.every(k => k.ani.indexOf("{ad}") >= 0));
    const sonuclar = new Set(); // simülasyonda çıkabilecek olay tipleri
    return null; }); }

  // ---------- bot: 3 politika, yüzlerce koloni ----------
  function rastgelePlan(G, kol, sp, r) {
    const g = K.graf(sp.lv); let mh = 0, yer = kol.ants.map(() => -1);
    for (let i = 0; i < 12; i++) {
      const c = r();
      if (c < .4 && g.mumkun.length) { const e = g.mumkun[Math.floor(r() * g.mumkun.length)], m2 = mh ^ (1 << e); if (K.maliyet(G, m2, yer) <= sp.ap) mh = m2; }
      else { const a = Math.floor(r() * kol.ants.length), y = g.dugum[Math.floor(r() * g.dugum.length)], y2 = yer.slice(); y2[a] = y === K.HOME ? -1 : y; if (K.maliyet(G, mh, y2) <= sp.ap) yer = y2; }
    }
    return { muhur: mh, yer };
  }
  function bot(KOL, GECE) {
    KOL = KOL || 120; GECE = GECE || 30;
    const pol = { bos: {}, rastgele: {}, oracle: {} }, genel = { ms: [], p: [] };
    Object.keys(pol).forEach(p => { pol[p] = { cokus: 0, gece: new Array(GECE + 1).fill(0), olen: new Array(GECE + 1).fill(0), yil: [0, 0, 0, 0], enUzun: [], boyut: 0, boyutN: 0 }; });
    for (let c = 0; c < KOL; c++) {
      Object.keys(pol).forEach(p => {
        let kol = K.kolOlustur(50000 + c * 104729); const r = K.rng(c * 31 + p.length), P = pol[p];
        for (let n = 1; n <= GECE; n++) {
          kol.n = n;
          const t0 = performance.now(); const sp = K.geceUret(kol, n); if (p === "oracle") genel.ms.push(performance.now() - t0);
          const G = K.girdi(kol.ants, sp, sp.lv);
          let pl; if (p === "bos") pl = { muhur: 0, yer: kol.ants.map(() => -1) }; else if (p === "rastgele") pl = rastgelePlan(G, kol, sp, r); else pl = { muhur: sp.plan.muhur, yer: yerDizi(G, sp.plan, kol.ants.length) };
          const s = K.simule(G, pl.muhur, pl.yer); P.gece[n]++; P.yil[s.yildiz]++; P.olen[n] += s.olu.length; if (p === "oracle") genel.p.push(sp.par);
          if (!s.eggs) { P.cokus++; break; }
          kol = K.uygula(kol, sp, s).kol; P.boyut += kol.ants.length; P.boyutN++;
        }
      });
    }
    const rapor = {};
    Object.keys(pol).forEach(p => { const P = pol[p]; const hayatta = (a, b) => { let k = 0; for (let n = a; n <= b; n++) k += P.gece[n]; return k; };
      rapor[p] = { cokenKolon: P.cokus + "/" + KOL, ucYildizOrani: Math.round(100 * P.yil[3] / (P.yil[0] + P.yil[1] + P.yil[2] + P.yil[3])) + "%", ort3Y_sifir: P.yil, ortKarinca: +(P.boyut / Math.max(1, P.boyutN)).toFixed(1), gece10Ulasan: P.gece[10], gece20Ulasan: P.gece[20], gece30Ulasan: P.gece[GECE] }; });
    genel.ms.sort((a, b) => a - b); const q = x => Math.round(genel.ms[Math.floor(genel.ms.length * x)] || 0);
    const parDag = {}; genel.p.forEach(v => { parDag[v] = (parDag[v] || 0) + 1; });
    return { rapor, uretimMs: { p50: q(.5), p90: q(.9), p99: q(.99), max: Math.round(genel.ms[genel.ms.length - 1]) }, parDagilimi: parDag };
  }
  async function hepsi() { geceler(); belirlilik(); uc(); await dilTest(); return sonuc; }
  return { hepsi, bot, sonuc };
})();
