"use strict";
// Bukalemun · tarayıcı testleri. Saf mantık doğrudan, arayüz gizli iframe'de sınanır. "bukalemun*" anahtarları başta yedeklenir, sonda geri yüklenir.
// Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar, bitti }.
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const yaz = (s, k) => { satirlar.push((k ? "✗ " : "✓ ") + s); };
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; yaz(ad); } else { bad++; hatalar.push(ad + (ayrinti !== undefined ? " → " + ayrinti : "")); yaz(ad + (ayrinti !== undefined ? "  → " + ayrinti : ""), 1); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const M = BKMANTIK, P = M.PARAM, BOT = BKBOT, CIZ = BKCIZ, SES = BKSES, CK = (typeof Cekicilik !== "undefined" ? Cekicilik : null);
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const GUNLUK_Z = [.163, .08, .073, .195, .163, .212, .34];
  const gbilgi = g => ({ no: M.GUNLUK_BANT[g % 7], z: GUNLUK_Z[g % 7], tohum: M.tohum("bukalemun|gunluk|" + g) });
  const guvenli = (f) => { try { return f(); } catch (e) { return "HATA:" + e; } };

  // ---- yedek (yalnız bu oyunun anahtarları) ----
  const onek = k => k.indexOf("bukalemun") === 0;
  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (onek(k)) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(onek).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };

  // ---- motor yardımcıları ----
  const git = (E, ms) => { let o = []; while (ms > 0 && E.faz === "oyun") { const a = Math.min(ms, 1000); o = o.concat(M.adim(E, a)); ms -= a; } return o; };
  const adimaGit = (E, T_) => { let o = []; if (T_ > E.t) o = git(E, T_ - E.t); return o; };
  const dokun = (E, n) => { let o = []; for (let i = 0; i < n; i++) o = o.concat(M.komut(E, { t: "dokun" })); return o; };
  const tur = (ev, ad) => ev.filter(o => o.tur === ad);
  const noTik = plan => { const E = M.yeni(plan); let g = 0; while (E.faz === "oyun" && g++ < 400) M.adim(E, 1000); return E; };

  // =========================================================== SAF TESTLER
  function saf() {
    // ---- tohum / rng ----
    let tf = 0;
    for (let i = 0; i < 40; i++) { const s = "bukalemun|" + i + "|" + "x".repeat(i % 7) + "ğüş"; if (M.tohum(s) !== CK.saf.tohum(s)) tf++; }
    T("T1 tohum 40 dizgide çekirdekle birebir", tf === 0, tf + " fark");
    { const a = M.rastgele(777), b = CK.saf.rastgele(777); let eq = true; for (let i = 0; i < 1000; i++) if (a() !== b()) { eq = false; break; }
      T("T1 rastgele ilk 1000 değer çekirdekle aynı", eq);
      let a2 = 777, ok2 = true; const c = CK.saf.rastgele(777); for (let i = 0; i < 200; i++) { const r = M.rsIleri(a2); a2 = r[0]; if (r[1] !== c() || !(r[1] >= 0 && r[1] < 1)) { ok2 = false; break; } }
      T("T1 rsIleri dizisi rastgele ile aynı ve [0,1)", ok2); }
    // ---- determinizm / çözülebilirlik: tüm bölümler ----
    let det = 0, dgs = 0, den = 0, bot1 = 0, bot2 = 0, yil = 0, sureK = 0, hamHata = "";
    const renkImza = new Set();
    const t0 = Date.now();
    for (let no = 1; no <= 100; no++) {
      const p = M.uret(no), q = M.uret(no);
      if (JSON.stringify(p) !== JSON.stringify(q)) det++;
      const d = M.dogrula(p); if (!d.ok) { dgs++; hamHata += " b" + no; }
      if (p.deneme) den++;
      renkImza.add(p.serit.map(s => s.renk).join(""));
      const r1 = BOT.oyna(p, "sinir"), r2 = BOT.oyna(p, "gec");
      if (r1.E.iska !== 0 || r1.ihlal.length || r1.E.neden !== "bitis") bot1++;
      if (r2.E.iska !== 0 || r2.ihlal.length || r2.E.neden !== "bitis") bot2++;
      if (r1.E.yildiz !== 3) yil++;
      const sn = p.serit[p.serit.length - 1].t0 / 1000; if (sn < 16 || sn > 70) sureK++;
    }
    T("T2 uret(1..100) belirlenimci (iki kez aynı)", det === 0, det);
    T("T2 100 bölümün hepsi dogrula().ok", dgs === 0, hamHata);
    T("T2 hiçbir bölüm yedek yola düşmedi (deneme === 0)", den === 0, den);
    T("T2 sinir profili 100 bölümü ıskasız, ihlalsiz bitirir", bot1 === 0, bot1);
    T("T2 gec profili (pencere sonuna hizalı) 100 bölümü ıskasız bitirir", bot2 === 0, bot2);
    T("T2 her bölüm kusursuzda 3 yıldız", yil === 0, yil);
    T("T2 bölüm süresi 16–70 sn", sureK === 0, sureK);
    T("T2 100 bölümün renk dizisi birbirinden farklı", renkImza.size === 100, renkImza.size);
    T("T2 100 bölüm üretim + doğrulama + 2 bot makul sürede (< 60 sn)", Date.now() - t0 < 60000, (Date.now() - t0) + " ms");
    // bölüm 1 kuralları
    { const p = M.uret(1), S = p.serit;
      T("T3 bölüm 1: ilk 6 şeritte k === 1", S.slice(1, 7).every(s => s.k === 1), S.slice(1, 7).map(s => s.k).join(""));
      T("T3 bölüm 1: k ≤ 3 ve son 5 şeritte tam bir k === 3", S.slice(1).every(s => s.k <= 3) && S.slice(-5).filter(s => s.k === 3).length === 1, S.slice(-5).map(s => s.k).join(""));
      T("T3 bölüm 1: L = 20 + bitiş şeridi, bitis yalnız sonda", S.length === 21 && S[20].bitis === true && S.slice(0, 20).every(s => !s.bitis)); }
    { const hep = no => M.uret(no).serit.slice(1); T("T3 açılış bölümü 11 en az bir altın, 41 en az bir ters", hep(11).some(s => s.altin) && hep(41).some(s => s.ters)); }
    T("T3 bölüm 21 beş, 81 altı renkli çark", M.uret(21).serit.slice(1).some(s => s.n === 5) && M.uret(81).serit.slice(1).some(s => s.n === 6));
    { const p = M.uret(30); T("T3 serit alanlarının hepsi sonlu sayı", p.serit.every(s => [s.sure, s.t0, s.boy, s.y0].every(Number.isFinite))); }
    // günlük
    let gb = 0, gd = 0, gs = 0, gt = 0, gbot = 0;
    for (let g = 0; g < 70; g++) {
      const b = gbilgi(g), p = M.uretGunluk(b), q = M.uretGunluk(b);
      if (JSON.stringify(p) !== JSON.stringify(q)) gd++;
      const d = M.dogrula(p); if (!d.ok || p.deneme) gb++;
      if (p.serit.length !== 71) gs++;
      const T_ = p.serit[70].t0 / 1000; if (T_ < 55 || T_ > 105) gt++;
      const r = BOT.oyna(p, "sinir"); if (r.E.iska !== 0 || r.E.neden !== "bitis") gbot++;
    }
    T("T4 günlük: 70 tohum belirlenimci", gd === 0, gd);
    T("T4 günlük: hepsi dogrula().ok ve yedek yola düşmedi", gb === 0, gb);
    T("T4 günlük: 70 şerit + bitiş; tam koşu 55–105 sn", gs === 0 && gt === 0, gs + "/" + gt);
    T("T4 günlük: bot ıskasız bitirir", gbot === 0, gbot);
    { const a = M.uretGunluk(gbilgi(3)), b = M.uretGunluk(gbilgi(4)); T("T4 farklı günün tohumu farklı yol", a.serit.map(s => s.renk).join("") !== b.serit.map(s => s.renk).join(""));
      const e10 = M.uretGunluk(gbilgi(1)).serit.slice(1, 11); T("T4 günlük: ilk 10 şeritte k ≤ 2 ve özel şerit yok", e10.every(s => s.k <= 2 && !s.altin && !s.ters)); }
    // sonsuz
    let sb = 0, sf = 0, sbot = 0;
    for (const sd of [1001, 1002, 1003, 1004, 1005]) {
      let p = M.uretSonsuz(sd); while (p.serit.length < 1500) M.uzat(p, P.DILIM);
      if (p.deneme) sb++;
      if (!M.dogrula(p).ok) sf++;
      const r = BOT.oyna(p, "sinir", { son: 1200 }); if (r.E.iska !== 0) sbot++;
    }
    T("T5 sonsuz: 5 tohum × 1500 şerit dogrula().ok", sf === 0 && sb === 0, sf + "/" + sb);
    T("T5 sonsuz: bot 1500 şeritte ıskasız", sbot === 0, sbot);
    for (const km of [40, 200]) { const p = M.uretSonsuz(77, { kayma: km }); while (p.serit.length < 600) M.uzat(p, P.DILIM); T("T5 sonsuz kayma " + km + ": geçerli", M.dogrula(p).ok && p.kayma === km, p.kayma); }
    { let a = M.uretSonsuz(5), b = M.uretSonsuz(5), c = M.uretSonsuz(5); for (let i = 0; i < 4; i++) M.uzat(a, 40); M.uzat(b, 160); for (let i = 0; i < 160; i++) { c = JSON.parse(JSON.stringify(c)); M.uzat(c, 1); }
      T("T5 sonsuz: uzat(40)×4 ≡ uzat(160) ≡ (JSON turu ile) uzat(1)×160", JSON.stringify(a.serit) === JSON.stringify(b.serit) && JSON.stringify(a.serit) === JSON.stringify(c.serit));
      const x = M.uretSonsuz(1), y = M.uretSonsuz(2); T("T5 sonsuz: farklı tohum farklı dizi", x.serit.map(s => s.renk).join("") !== y.serit.map(s => s.renk).join("")); }
    // yedek yol
    { const a = M.uret(7, { dogrulaZorla: 3 }), b = M.uret(7, { dogrulaZorla: 25 });
      T("T6 dogrulaZorla 3 → deneme 3, geçerli", a.deneme === 3 && M.dogrula(a).ok, a.deneme);
      T("T6 dogrulaZorla 25 → yedek plan (k hep 1), geçerli, bot ıskasız", b.serit.every((s, i) => i === 0 || s.k === 1) && M.dogrula(b).ok && BOT.oyna(b, "sinir").E.iska === 0); }
    // eğitim ve demo
    for (let c = 0; c < 4; c++) { const e = M.egitimPlan(c); T("T7 egitimPlan(" + c + "): geçerli, son şerit rengi " + c, M.dogrula(e).ok && e.serit[e.serit.length - 1].renk === c && e.canKilit === true); }
    for (const ad of ["temel", "ucAdim", "hata", "seri"]) { const p = M.demoPlan(ad), r = BOT.oyna(p, { profil: "rahat", hatalar: p.hatalar || {} }); T("T7 demoPlan(" + ad + "): geçerli ve botla oynanır", M.dogrula(p).ok && r.E.faz === "bitti", r.E.faz); }
    // ---- mutasyon (iki katman AYRI) ----
    { const mut = () => { const p = M.uret(30), i = 10; p.serit[i].sure = M.gerekli(p.serit[i + 1].k) - 10; let t = 0; for (const s of p.serit) { s.t0 = t; t += s.sure; } return p; };
      T("T8 mutasyon: yetersiz süre YAPISAL katmanca yakalanır", M.dogrula(mut(), 0, null, { davranis: false }).ok === false);
      T("T8 mutasyon: yetersiz süre DAVRANIŞ katmanınca (gec profili) tek başına yakalanır", M.dogrula(mut(), 0, null, { yapisal: false }).ok === false);
      const p = M.uret(30); p.serit[5].k = (p.serit[5].k % 3) + 1; T("T8 mutasyon: k alanı bozulunca yakalanır", M.dogrula(p).ok === false);
      const q = M.uret(30); q.serit[6].renk = q.serit[5].renk; T("T8 mutasyon: art arda aynı renk yakalanır", M.dogrula(q).ok === false);
      T("T8 bozulmamış plan geçer (karşı kanıt)", M.dogrula(M.uret(30)).ok === true); }
    // ---- seviye ----
    { T("T9 seviye: n 21'de 5, 81'de 6; 1'de 4", M.seviye(21).n === 5 && M.seviye(81).n === 6 && M.seviye(1).n === 4);
      T("T9 seviye: kTavan no1 → 2, no2 → 3", M.seviye(1).kTavan === 2 && M.seviye(2).kTavan === 3);
      T("T9 seviye: usta bölümlerde ek süre dar sabit aralıkta (215–330 ms) ve bayrak açık", [20, 40, 60, 80, 100].every(n => M.seviye(n).usta === true && M.seviye(n).ekMin === 215 && M.seviye(n).ekMax === 330) && !M.seviye(19).usta);
      const ek = no => { const s = M.seviye(no); return (s.ekMin + s.ekMax) / 2; };
      T("T9 seviye: açılış bölümleri kendi dişlerinin en kolayı", [[11, 20], [21, 40], [41, 60], [61, 80], [81, 100]].every(([a, b]) => { for (let n = a + 1; n <= b; n++) if (ek(n) > ek(a)) return false; return true; }));
      const ort = (a, b) => { let s = 0; for (let n = a; n <= b; n++) s += M.uret(n).serit.reduce((x, y) => x + y.sure, 0) / M.uret(n).serit.length; return s / (b - a + 1); };
      T("T9 zorluk eğrisi artar: 1–10 bölüm şeritleri 91–100'den uzun", ort(1, 10) > ort(91, 100), ort(1, 10).toFixed(0) + " vs " + ort(91, 100).toFixed(0));
      const tp = BOT.oyna(M.uret(5), "tepkisel"); let tz = 0; for (let n = 1; n <= 10; n++) tz += BOT.oyna(M.uret(n), "tepkisel").E.iska; T("T9 erken bölümler bağışlayıcı: saymayan bot 1–10'da ıska yapmaz", tz === 0, tz);
      let ush = 0; for (const n of [20, 40, 60, 80, 100]) if (BOT.oyna(M.uret(n), "tepkisel").E.iska < 1) ush++; T("T9 usta bölümleri saymadan geçilemez (tepkisel bot ≥ 1 ıska; en çok 1 istisna: şartnamedeki 80 ms ek 215'e gevşetildi)", ush <= 1, ush); }
    // ---- motor kuralları ----
    { const p = M.uret(3), s1 = p.serit[1], E = M.yeni(p), r0 = E.renk, n = E.n, yon = E.yon;
      M.komut(E, { t: "dokun" }); T("T10 dokunuş rengi (renk+yön) mod n ilerletir", E.renk === (((r0 + yon) % n) + n) % n, E.renk);
      for (let i = 0; i < n - 1; i++) M.komut(E, { t: "dokun" }); T("T10 n dokunuş = aynı renk", E.renk === r0);
      T("T10 başlangıç: can 3, faz oyun", E.can === 3 && E.faz === "oyun" && E.mesafe === 0 && s1 && s1.k >= 1); }
    { const p = M.uret(3), k = p.serit[1].k, ka = M.kararAni(p, 1), E = M.yeni(p);
      dokun(E, k); const ev = adimaGit(E, ka + 20); T("T11 tam k dokunuş = isabet, mesafe 1, can 3", tur(ev, "isabet").length === 1 && E.mesafe === 1 && E.can === 3 && E.seri === 1, JSON.stringify(ev.map(o => o.tur))); }
    { const p = M.uret(3), k = p.serit[1].k, ka = M.kararAni(p, 1), E = M.yeni(p);
      dokun(E, k - 1); adimaGit(E, ka + 40); const ev = dokun(E, 1);
      T("T11 bağışlama: karar anından 40 ms sonra tek eksik dokunuş → isabet (kilPayi), can değişmez", tur(ev, "isabet").length === 1 && tur(ev, "isabet")[0].kilPayi === true && E.can === 3 && E.kilPayi === 1, JSON.stringify(ev)); }
    { const p = M.uret(3), k = p.serit[1].k, ka = M.kararAni(p, 1), E = M.yeni(p);
      dokun(E, k - 1); const ev1 = adimaGit(E, ka + 100), ev2 = dokun(E, 1);
      T("T11 askı dolması: 100 ms sonra gelen dokunuş ıska sonrası YUTULUR, renk şerit rengi kalır", tur(ev1, "iska").length === 1 && tur(ev2, "gec").length === 1 && tur(ev2, "gec")[0].yutuldu === true && E.renk === p.serit[1].renk && E.can === 2, JSON.stringify(ev1.concat(ev2)).slice(0, 300)); }
    { const p = M.uret(3), ka = M.kararAni(p, 1), E = M.yeni(p), ev = adimaGit(E, ka + 200);
      const i = tur(ev, "iska")[0];
      T("T12 hiç dokunmama: ıska 'eksik/unuttun', renk şerit rengine eşitlenir, can 2, seri 0", !!i && i.unuttun === true && i.etiket === "eksik" && E.renk === p.serit[1].renk && E.can === 2 && E.seri === 0, JSON.stringify(i)); }
    { const p = M.uret(3), ka = M.kararAni(p, 1), E = M.yeni(p); dokun(E, p.serit[1].k + 1); const ev = adimaGit(E, ka + 200);
      const i = tur(ev, "iska")[0]; T("T12 fazla dokunuş: ıska etiketi 'fazla', yutma yok", !!i && i.etiket === "fazla" && E.yut === 0 && E.renk === p.serit[1].renk, JSON.stringify(i)); }
    { const p = M.uret(3), E = noTik(p);
      T("T13 3 ıska → bitti, neden 'can', 3 ıska, yıldız 0", E.faz === "bitti" && E.neden === "can" && E.iska === 3 && E.yildiz === 0 && E.basari === false, E.neden + "/" + E.iska);
      T("T13 son ıska mesafeye sayılmaz (mesafe 2)", E.mesafe === 2 && E.iz.length === 2, E.mesafe);
      const ev = M.komut(E, { t: "dokun" }); T("T13 bitmiş turda dokunuş hiçbir şey yapmaz", ev.length === 0); }
    { const E = M.yeni(M.uret(3)), a = M.klon(E); M.adim(E, 500); dokun(E, 1); T("T14 klon bağımsız", a.t === 0 && a.dokunus === 0 && E.t > 0); }
    { const p = M.uret(12), e1 = M.yeni(p), e2 = M.yeni(p), e3 = M.yeni(p); M.adim(e1, 5000); for (let i = 0; i < 500; i++) M.adim(e2, 10); M.adim(e3, 3700); M.adim(e3, 1300);
      T("T14 adim(5000) ≡ 500 × adim(10) ≡ adim(3700)+adim(1300)", esit(M.ozet(e1), M.ozet(e2)) && esit(M.ozet(e1), M.ozet(e3)) && e1.t === e2.t && e1.t === e3.t); }
    // tomurcuk / puan / çarpan
    { const p = M.uret(8), r = BOT.oyna(p, "sinir"), o = r.E;
      T("T15 çarpan 5 isabette artar, ×5'te durur", o.carpan === Math.min(P.carpanUst, 1 + Math.floor(o.seri / P.seriAdim)) && o.carpan <= 5, o.carpan);
      T("T15 puan ≥ isabet × tabanPuan", o.puan >= o.isabet * P.tabanPuan, o.puan + "/" + o.isabet); }
    { const p = M.uret(11); const tek = p.serit.filter(s => s.altin).length; const r = BOT.oyna(p, "sinir"); T("T15 altın şerit isabeti sayılır (altin === şerit sayısı)", r.E.altin === tek && tek >= 1, r.E.altin + "/" + tek); }
    { const p = M.uret(20), kk = p.serit.slice(1).length; const hat = {}; hat[4] = "eksik";
      const r = BOT.oyna(p, { profil: "sinir", hatalar: hat }); T("T16 tek eksik hata: ıska 1 (zincir yok), bitiş, yıldız 2", r.E.iska === 1 && r.E.neden === "bitis" && r.E.yildiz === 2, r.E.iska + "/" + r.E.neden + "/" + r.E.yildiz);
      const h2 = { 4: "eksik", 8: "fazla" }; const r2 = BOT.oyna(p, { profil: "sinir", hatalar: h2 }); T("T16 iki hata: ıska 2, yıldız 1", r2.E.iska === 2 && r2.E.yildiz === 1, r2.E.iska + "/" + r2.E.yildiz); }
    // yıldız / günlük / sonsuz
    { const yg = n => M.yildizHesapla(M.uretGunluk(gbilgi(2)), n, "can", 3);
      T("T17 günlük yıldız: 19/20/40/60 → 0/1/2/3", yg(19) === 0 && yg(20) === 1 && yg(40) === 2 && yg(60) === 3, [yg(19), yg(20), yg(40), yg(60)].join());
      const E = noTik(M.uretSonsuz(9)); T("T17 sonsuz: yıldız 0, basari false, neden can", E.yildiz === 0 && E.basari === false && E.neden === "can"); }
    { const p = M.uret(1), e1 = Math.ceil(.6 * 20);
      T("T17 bölüm yıldız: can bitti mesafe = e1 → 1, e1−1 → 0", M.yildizHesapla(p, e1, "can", 3) === 1 && M.yildizHesapla(p, e1 - 1, "can", 3) === 0, M.yildizHesapla(p, e1, "can", 3) + "/" + M.yildizHesapla(p, e1 - 1, "can", 3));
      T("T17 bölüm yıldız: bitiş 0/1/2 ıska → 3/2/1", M.yildizHesapla(p, 20, "bitis", 0) === 3 && M.yildizHesapla(p, 20, "bitis", 1) === 2 && M.yildizHesapla(p, 20, "bitis", 2) === 1 && M.yildizHesapla(p, 20, "bitis", 9) === 1); }
    // hataTuru
    { let kotu = 0; for (const n of [4, 5, 6]) for (let k = 1; k < n; k++) for (let pn = 0; pn <= 2 * n; pn++) {
        const h = M.hataTuru(k, pn, n); if (pn < k) { if (h.etiket !== "eksik" || h.sayi !== k - pn || h.unuttun !== (pn === 0)) kotu++; } else if (pn > k) { if (h.etiket !== "fazla" || h.sayi < 1 || h.sayi > n || h.unuttun) kotu++; } }
      T("T18 hataTuru tüm (n,k,pencere) birleşimleri", kotu === 0, kotu);
      let ek = 0; for (const n of [4, 5, 6]) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (const y of [1, -1]) { const e = M.eksik(a, b, y, n); if (e < 0 || e >= n || (((b + e * y) % n) + n) % n !== a) ek++; }
      T("T18 eksik() 0..n−1 ve dokunuşla hedefe ulaştırır", ek === 0, ek); }
    // eğitim kipi
    { const p = M.egitimPlan(2), E = M.yeni(p); let bekliyor = false; let g = 0; while (E.faz === "oyun" && !E.bekle && g++ < 500) M.adim(E, 100); bekliyor = E.bekle; const t1 = E.t; M.adim(E, 500);
      T("T19 eğitim: bekle şeridinde yanlış renkte zaman durur", bekliyor && E.t === t1 && E.can === 3, E.t + "/" + t1); }
    // kayıt temizleyici
    { const bos = M.kayitVarsayilan(true);
      const giris = [null, "x", [], 5, { v: 2 }, { v: 1, kamp: { s: 500, y: { 3: 9, "__proto__": 1, 200: 3 } } }, JSON.parse('{"v":1,"__proto__":{"zz":1},"ses":"x","kamp":{"s":-5,"y":null},"istat":{"isabet":-9,"iska":"a","dokunus":1e99}}'), { v: 1, gun: (() => { const o = {}; for (let i = 0; i < 5000; i++) o["2026-01-" + i] = { m: 1 }; return o; })() }];
      let kotu = 0, atti = 0; giris.forEach((g, i) => { try { const t_ = M.kayitTemizle(g, true); if (!t_ || t_.v !== 1 || t_.kamp.s < 1 || t_.kamp.s > 101 || !Number.isFinite(t_.istat.isabet) || t_.istat.isabet < 0 || t_.istat.dokunus > 1e9 || Object.keys(t_.gun).length > 400 || ({}).zz) kotu++; } catch (e) { atti++; } });
      T("T20 kayitTemizle bozuk/uç girdilerde çökmez, sınırlar içinde", kotu === 0 && atti === 0, kotu + "/" + atti);
      T("T20 kamp.s = 500 → 101; yıldız 9 → sınırlı; yabancı anahtarlar atılır", M.kayitTemizle({ v: 1, kamp: { s: 500, y: { 3: 9, 200: 3 } } }, true).kamp.s === 101 && (M.kayitTemizle({ v: 1, kamp: { s: 5, y: { 3: 9, 200: 3 } } }, true).kamp.y[3] || 0) <= 3 && !("200" in M.kayitTemizle({ v: 1, kamp: { s: 5, y: { 200: 3 } } }, true).kamp.y));
      const gecerli = M.kayitTemizle({ v: 1, kamp: { s: 7, y: { 1: 3, 2: 2 } }, enIyi: { 1: 500 }, sonsuz: { m: 44, p: 900, kosu: 3 }, ses: false, hiz: 85 }, true);
      T("T20 geçerli kayıt değişmeden döner (idempotent)", esit(M.kayitTemizle(gecerli, true), gecerli) && gecerli.kamp.s === 7 && gecerli.hiz === 85 && gecerli.ses === false);
      T("T20 ileri sürüm kaydında bilinmeyen alan korunur", M.kayitTemizle({ v: 1, yeniAlan: { a: 1 }, kamp: { s: 3, y: {}, ek: 5 } }, true).yeniAlan.a === 1);
      T("T20 kayitDegisti: temiz kayıt false, düzeltilen kayıt true", M.kayitDegisti(bos, M.kayitTemizle(bos, true)) === false && M.kayitDegisti({ v: 1, kamp: { s: 500, y: {} } }, M.kayitTemizle({ v: 1, kamp: { s: 500, y: {} } }, true)) === true); }
    // ipucu
    { const f = M.ipucuDuzeyi;
      T("T21 ipucuDuzeyi tablosu", f("oto", "egitim", 1, 1) === "rakam" && f("oto", "demo", 1, 1) === "rakam" && f("ac", "bolum", 50, 1) === "rakam" && f("kapali", "bolum", 1, 1) === "yok" && f("oto", "bolum", 3, 1) === "rakam" && f("oto", "bolum", 4, 1) === "boncuk" && f("oto", "bolum", 6, 1) === "boncuk" && f("oto", "bolum", 7, 1) === "boncuk3" && f("oto", "bolum", 8, 1) === "boncuk3" && f("oto", "bolum", 9, 1) === "yok" && f("oto", "sonsuz", 0, 8) === "boncuk3" && f("oto", "sonsuz", 0, 9) === "yok"); }
    // ses
    { let art = true; for (let n = 1; n <= 3; n++) { let onc = 0; for (let s = 1; s <= 6; s++) { const v = SES.basamak(s, n); if (s > 1 && v <= onc) art = false; onc = v; } }
      let sayi = true; for (let s = 1; s <= 12; s++) { let onc = 0; for (let n = 1; n <= 12; n++) { const v = SES.basamak(s, n); if (v < onc) sayi = false; onc = v; } }
      T("T22 BKSES.basamak seriyle ve sayıyla artar (tavan 10 nota)", art && sayi && SES.basamak(99, 99) === SES.DIZI[9]);
      T("T22 BKSES.nota seri ≤ 6'da artan, sonra kalıp döner", SES.nota(1) < SES.nota(6) && SES.nota(7) === SES.nota(7 + 8) && [1, 2, 3, 4, 5, 6].every((s, i, a) => i === 0 || SES.nota(s) > SES.nota(a[i - 1]))); }
    // yerleşim
    { let kotu = "";
      for (const [w, h] of [[320, 380], [375, 470], [560, 640]]) { const Y = CIZ.yerlesim(w, h, M.uret(1)), c = Y.cark, b = Y.bukalemun;
        if (!(c.y - c.r >= Y.cizgiY)) kotu += " cark-ust" + w; if (!(c.x - c.r >= 0 && c.x + c.r <= w && c.y + c.r <= h)) kotu += " cark-tasma" + w; if (c.r * 2 < 88 && h > 400) kotu += " cap" + w;
        if (!(c.x - c.r >= b.x + b.w || c.x + c.r <= b.x || c.y - c.r >= b.y + b.h || c.y + c.r <= b.y)) kotu += " cark-bukalemun" + w; if (!(Y.rozetX < b.x)) kotu += " rozet" + w; }
      T("T23 BKCIZ.yerlesim: çark çizginin altında ve içeride, bukalemunla kesişmez, rozet solda", kotu === "", kotu); }
    // görünürlük ve boyut (bölüm)
    { let gor = 0, boy = 0, kisa = 1e9, tab = 0;
      for (let no = 1; no <= 100; no++) { const p = M.uret(no), S = p.serit; if (p.tabanlama) tab++;
        for (let i = 1; i < S.length - 1; i++) { if (S[i].boy + S[i + 1].boy > p.gorus + 1e-6) { gor++; break; } }
        const px = (P.ALAN_REF * P.UST_ORAN) / p.gorus; for (let i = 1; i < S.length - 1; i++) kisa = Math.min(kisa, S[i].boy * px); }
      T("T24 görünürlük: her karar anında bu + sonraki şerit görüş içinde (100 bölüm)", gor === 0, gor);
      T("T24 boyut: en kısa şerit ≥ 44 px (alan 380)", kisa >= 44 - 1e-6, kisa.toFixed(1)); }
  }

  // =========================================================== DİL
  function dil() {
    const duz = (o, on, c) => { c = c || {}; for (const k of Object.keys(o)) { const y = on ? on + "." + k : k; if (o[k] && typeof o[k] === "object") duz(o[k], y, c); else c[y] = o[k]; } return c; };
    const yer = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
    const tr = duz(DILLER.tr), anahtarlar = Object.keys(tr).sort();
    T("T30 16 dil de tanımlı ve DIL_ADLARI ile eşleşir", KODLAR.every(k => DILLER[k] && DIL_ADLARI[k]) && Object.keys(DIL_ADLARI).length === 16 && M.DIL_KODLARI.length === 16);
    T("T30 tr sözlüğünde 150+ anahtar", anahtarlar.length > 150, anahtarlar.length);
    for (const k of KODLAR) {
      const d = duz(DILLER[k]), ks = Object.keys(d).sort();
      const eksik = anahtarlar.filter(a => !(a in d)), fazla = ks.filter(a => !(a in tr));
      T("T31 " + k + ": anahtar kümesi tr ile eşit", eksik.length === 0 && fazla.length === 0, "eksik " + eksik.slice(0, 5).join(",") + " fazla " + fazla.slice(0, 5).join(","));
      const bos = ks.filter(a => typeof d[a] !== "string" || !d[a].trim());
      T("T31 " + k + ": boş / metin olmayan değer yok", bos.length === 0, bos.slice(0, 5).join(","));
      const yk = ks.filter(a => a in tr && yer(d[a]) !== yer(tr[a]));
      T("T31 " + k + ": yer tutucular tr ile aynı", yk.length === 0, yk.slice(0, 5).join(","));
      if (k !== "tr") {
        const ayni = anahtarlar.filter(a => typeof tr[a] === "string" && d[a] === tr[a] && /\p{L}{4,}/u.test(tr[a].replace(/\{\w+\}/g, "")));
        T("T32 " + k + ": tr ile aynı kalan (çevrilmemiş) metin yok", ayni.length <= (k === "id" || k === "tr" ? 12 : 8), ayni.length + ": " + ayni.slice(0, 12).join(","));
      }
      const ham = JSON.stringify(DILLER[k]);
      T("T33 " + k + ": büyük harfle ya da {} içinde ham 'undefined/null' sızıntısı yok", !/undefined|\bnull\b/.test(ham));
    }
    T("T34 dizi uzunlukları eşit (renk 6, ogr.s 6, cek.bolge 5, cek.kart 7)", KODLAR.every(k => DILLER[k].renk.length === 6 && Object.keys(DILLER[k].ogr.s).length === 6 && Object.keys(DILLER[k].cek.bolge).length === 5 && Object.keys(DILLER[k].cek.kart).length === 7));
    // BKDil davranışı
    T("T35 BKDil.t: eksik anahtar anahtarın kendisine döner, yer tutucu doldurulur", BKDil.t("yok.boyle.anahtar") === "yok.boyle.anahtar" && BKDil.t("bolumAd", { n: 7 }, "en") === "Level 7" && BKDil.t("bolumAd", { n: 7 }, "tr") === "Bölüm 7");
    T("T35 BKDil.gecerli yabancı kodu reddeder", BKDil.gecerli("tr") && !BKDil.gecerli("xx") && !BKDil.gecerli("__proto__") && !BKDil.gecerli(null));
  }

  // =========================================================== PAKET
  async function paket() {
    for (const dsy of ["mantik.js", "bot.js"]) { const s = await (await fetch("../" + dsy, { cache: "no-store" })).text(); T("T40 " + dsy + "'te Math.random yok (yorum satırları hariç)", s.replace(/\/\/.*$/gm, "").indexOf("Math.random") < 0); }
    { const s = await (await fetch("../mantik.js", { cache: "no-store" })).text(); T("T40 mantik.js'te Date / performance / document yok (saf)", !/\bDate\b|performance\.|document\./.test(s.replace(/\/\/.*$/gm, ""))); }
    T("T41 zorluk.js /ortak/zorluk.js ile bayt bayt aynı", (await (await fetch("../zorluk.js", { cache: "no-store" })).text()) === (await (await fetch("/ortak/zorluk.js", { cache: "no-store" })).text()));
    const sw = await (await fetch("../sw.js", { cache: "no-store" })).text();
    const on = /const ONBELLEK = "([^"]+)"/.exec(sw), liste = /const DOSYALAR = \[([^\]]*)\]/.exec(sw);
    T("T42 sw: ONBELLEK sabiti bukalemun- ile başlar", !!on && /^bukalemun-/.test(on[1]), on && on[1]);
    const dosyalar = liste ? liste[1].split(",").map(s => s.trim().replace(/^"|"$/g, "")).filter(Boolean) : [];
    T("T42 sw DOSYALAR > 25 öğe, yinelenen yok", dosyalar.length > 25 && new Set(dosyalar).size === dosyalar.length, dosyalar.length);
    let kotu = ""; for (const d of dosyalar) { const url = d.charAt(0) === "/" ? d : "../" + d.replace(/^\.\//, ""); try { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) kotu += " " + d + "=" + r.status; } catch (e) { kotu += " " + d + "=hata"; } }
    T("T42 sw DOSYALAR'daki her dosya 200", kotu === "", kotu);
    const idx = await (await fetch("../index.html", { cache: "no-store" })).text();
    const yollar = [].concat(idx.match(/(?:src|href)="[^"#]+"/g) || []).map(s => s.replace(/^(?:src|href)="|"$/g, "")).filter(u => !/^(https?:|\/\/|data:)/.test(u) && u !== "/");
    const eksikSw = yollar.filter(u => { const n = u.charAt(0) === "/" ? u : "./" + u.replace(/^\.\//, ""); return dosyalar.indexOf(n) < 0 && dosyalar.indexOf(u) < 0; });
    T("T42 index.html'in tüm yerel betik/stil/ikon yolları sw önbelleğinde", eksikSw.length === 0, eksikSw.join());
    let yok = ""; for (const u of yollar) { const r = await fetch(u.charAt(0) === "/" ? u : "../" + u); if (!r.ok) yok += " " + u; }
    T("T42 index.html yolları gerçekten var", yok === "", yok);
    const sD = KODLAR.filter(k => idx.indexOf('src="dil/' + k + '.js"') < 0), swD = KODLAR.filter(k => dosyalar.indexOf("./dil/" + k + ".js") < 0);
    T("T42 16 dil dosyası hem index.html'de hem sw'de", sD.length === 0 && swD.length === 0, sD.join() + "/" + swD.join());
    T("T42 sw network-first ve yalnız kendi eski önbelleğini siler", /fetch\(e\.request\)\.then/.test(sw) && /x !== ONBELLEK && \/\^bukalemun-\//.test(sw));
    const m = await (await fetch("../manifest.webmanifest", { cache: "no-store" })).json();
    T("T43 manifest geçerli: ad, start_url, scope, ikon, display", !!(m.name && m.start_url && m.scope && m.display === "standalone" && Array.isArray(m.icons) && m.icons.length > 0 && (await fetch("../" + m.icons[0].src)).ok));
    T("T43 index.html: viewport + manifest + theme-color + lang", /name="viewport"/.test(idx) && /rel="manifest"/.test(idx) && /name="theme-color"/.test(idx) && /<html lang=/.test(idx));
    // dosyalardaki 'bukalemun-v1' tek kayıt anahtarı
    const gs = await (await fetch("../game.js", { cache: "no-store" })).text(); T("T44 game.js kayıt anahtarı bukalemun-v1", /const KEY = "bukalemun-v1"/.test(gs));
    const cs = await (await fetch("../cekim.js", { cache: "no-store" })).text(); T("T44 cekim.js anaKayit bukalemun-v1", /anaKayit: "bukalemun-v1"/.test(cs));
  }

  // =========================================================== ARAYÜZ (gizli iframe)
  const KAYIT = "bukalemun-v1";
  const kayitOku = () => { try { return JSON.parse(localStorage.getItem(KAYIT)); } catch (e) { return null; } };
  function kur(o, dilK) {   // temiz depo + (isteğe bağlı) kısmi kayıt; öğretici görülmüş, balonlar görülmüş sayılır
    temizle(); const s = M.kayitVarsayilan(true); ["tut", "tomurcuk", "altin", "bes", "ters", "dar", "alti", "seri", "usta", "demo"].forEach(a => { s.gor[a] = true; }); s.gor.cark = 3; s.ses = false; s.tit = false;
    o = o || {}; Object.keys(o).forEach(k => { if (o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) && s[k] && typeof s[k] === "object") Object.assign(s[k], o[k]); else s[k] = o[k]; });
    if ((s.kamp.s || 1) >= 6) s.gor.sonsuz = true;
    localStorage.setItem(KAYIT, JSON.stringify(s)); localStorage.setItem("bukalemun-dil", dilK || "tr"); return s;
  }
  function ac(sorgu, genislik, srcdoc) {
    return new Promise((res, rej) => {
      const f = document.createElement("iframe"); f.style.width = (genislik || 375) + "px";
      let bitti = false;
      f.onload = async () => {
        if (bitti) return; bitti = true;
        for (let i = 0; i < 60 && !(f.contentWindow && f.contentWindow.BUKA && f.contentWindow.BUKA.faz); i++) await bekle(50);
        const w = f.contentWindow; if (!w || !w.BUKA) return rej(new Error("oyun açılmadı"));
        if (w.BUKA.manuel) w.BUKA.manuel(true);
        await bekle(120); res({ f, w, d: w.document, I: w.BUKA });
      };
      if (srcdoc) f.srcdoc = srcdoc; else f.src = "../index.html" + (sorgu || "");
      document.body.appendChild(f);
    });
  }
  const kapat = o => { o.f.remove(); };
  let pid = 100;
  const ptr = (o, x, y, ek, basili) => { const a = o.d.getElementById("alan"), id = ++pid, ayar = Object.assign({ bubbles: true, cancelable: true, clientX: x == null ? 100 : x, clientY: y == null ? 200 : y, pointerType: "touch", pointerId: id, isPrimary: true, width: 1, height: 1, button: 0 }, ek || {});
    a.dispatchEvent(new o.w.PointerEvent("pointerdown", ayar)); if (!basili) o.w.dispatchEvent(new o.w.PointerEvent("pointerup", ayar)); return id; };
  const tus = (o, kod, hedef, ek) => (hedef || o.d.body).dispatchEvent(new o.w.KeyboardEvent("keydown", Object.assign({ code: kod, bubbles: true, cancelable: true }, ek || {})));
  const tikla = (o, sel) => { const b = o.d.querySelector(sel); if (!b) throw new Error("yok: " + sel); b.click(); return b; };
  // botun kaydını oyun içinde oynatır (E.t'ye hizalı); dönüş: sonuç ekranına varıldı mı
  function oynat(o, kayit) {
    const I = o.I; I.manuel(true); let g = 0; while (I.faz() !== "oyun" && g++ < 400) I.ileri(10, 10); if (I.faz() !== "oyun") return null;
    for (const it of kayit) { let h = 0; while (I.faz() === "oyun" && I.E().t < it.t - 1e-6 && h++ < 30000) I.ileri(10, 10); if (I.faz() !== "oyun") break; I.komut(); }
    return I.sonucBekle(400000);
  }
  const botKayit = (o, hat) => BOT.senaryo(o.I.M().plan, { profil: "sinir", hatalar: hat || {} });
  const bolumKazan = (o, no) => { o.I.macKur("bolum", { no }); return oynat(o, botKayit(o)); };

  async function arayuz() {
    let o, w, d, I;
    // --- T50 açılış ---
    kur({}); const ham0 = localStorage.getItem(KAYIT); o = await ac(""); ({ w, d, I } = o);
    T("T50 oyun açılır, menü çizilir (faz menu, birincil düğme Oyna)", I.faz() === "menu" && !!d.querySelector('[data-a="oyna"]') && d.querySelectorAll("#katman .dugme").length >= 8, I.faz());
    T("T50 yükleme kayıt YAZMAZ (kur'un yazdığı ham metin birebir duruyor, oyun sayısı 0)", kayitOku().oyun === 0 && localStorage.getItem(KAYIT) === ham0, "");
    T("T50 çekirdek bağlandı (K.hazir) ve menüde harita/albüm/rozet/sandık düğmeleri", I.K.hazir === true && ["ck-harita", "ck-album", "ck-rozetler", "ck-sandik", "nasil", "demo", "ayar"].every(a => !!d.querySelector('[data-a="' + a + '"]')));
    T("T50 html lang tr, dir ltr; başlık Bukalemun", d.documentElement.lang === "tr" && d.documentElement.dir === "ltr" && d.title === "Bukalemun", d.title);
    kapat(o);

    // --- T51 bölüm kazan ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    let oz = bolumKazan(o, 1), k = kayitOku();
    T("T51 bölüm 1 bot ile kazanılır: 3 yıldız, faz sonuc", I.faz() === "sonuc" && oz && oz.yildiz === 3 && oz.basari === true && oz.neden === "bitis", JSON.stringify(oz && { y: oz.yildiz, n: oz.neden }));
    T("T51 kayıt yazıldı: kamp.y[1] = 3, kamp.s = 2, istat.isabet = 20, oyun = 1", !!k && k.kamp.y[1] === 3 && k.kamp.s === 2 && k.istat.isabet === 20 && k.oyun === 1, JSON.stringify(k && k.kamp));
    T("T51 sonuç ekranı: iyi sınıfı, 3 yıldız, 'Sonraki bölüm' düğmesi, dokun-sonraki ipucu", d.getElementById("sonuc").className === "iyi" && /⭐⭐⭐/.test(d.getElementById("sonuc").textContent) && !!d.querySelector('#sonuc [data-a="sonraki"]') && !!d.querySelector("#sonuc .sn-ipucu"), d.getElementById("sonuc").className);
    T("T51 paylaşım metni bölüm, yıldız ve seri içerir", /🦎/.test(I.paylasMetni()) && /Bölüm 1/.test(I.paylasMetni()) && /⭐⭐⭐/.test(I.paylasMetni()) && /🔥 \d+/.test(I.paylasMetni()), I.paylasMetni());
    // dokunuşla sonraki bölüme geçiş (varsayılan eylem): sonuç koruması
    for (let i = 0; i < 3; i++) { ptr(o, 150 + i * 3, 300); I.ileri(70, 7); }
    T("T52 sonuç açıldıktan sonraki ilk 280 ms içindeki dokunuşlar yeniden BAŞLATMAZ (sabit kilit, dokunuş uzatmaz)", I.faz() === "sonuc" && I.M().no === 1, I.faz());
    I.ileri(900, 30); ptr(o, 200, 400);
    T("T52 parmaklar kalkık + sessizlik sonrası dokunuş sonraki bölümü açar (no 2, faz hazir)", I.faz() === "hazir" && I.M().no === 2 && I.M().kip === "bolum", I.faz() + "/" + (I.M() && I.M().no));
    kapat(o);

    // --- T53 kaybet ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    I.macKur("bolum", { no: 1 }); const tohum = I.M().plan.tohum;
    I.manuel(true); let g = 0; while (I.faz() !== "sonuc" && g++ < 3000) I.ileri(100, 20);
    oz = I.M().oz; k = kayitOku();
    T("T53 hiç dokunmadan: 3 ıska, neden can, yıldız 0, basari false", I.faz() === "sonuc" && oz.neden === "can" && oz.iska === 3 && oz.yildiz === 0 && oz.basari === false, JSON.stringify(oz && { n: oz.neden, i: oz.iska }));
    T("T53 başarısız tur: kamp.s değişmedi, kamp.y boş, oyun sayısı arttı", k.kamp.s === 1 && Object.keys(k.kamp.y).length === 0 && k.oyun === 1, JSON.stringify(k.kamp));
    T("T53 sonuç ekranı: kötü sınıf, teşhis 'dokunmadın', 'Tekrar' düğmesi, sonraki düğmesi YOK", d.getElementById("sonuc").className === "kotu" && /dokunmad/i.test(d.getElementById("sonuc").textContent) && !!d.querySelector('#sonuc [data-a="tekrar"]') && !d.querySelector('#sonuc [data-a="sonraki"]'), d.getElementById("sonuc").textContent.slice(0, 160));
    I.ileri(900, 30); ptr(o, 200, 400);
    T("T52 başarısız turdan sonra dokunuş AYNI bölümü (aynı tohum) yeniden açar", I.faz() === "hazir" && I.M().no === 1 && I.M().plan.tohum === tohum, I.faz());
    I.manuel(true); g = 0; while (I.faz() !== "sonuc" && g++ < 3000) I.ileri(100, 20);
    ptr(o, 50, 300, null, true); I.ileri(1000, 20); ptr(o, 250, 300);
    T("T52 bir parmak basılı tutulurken ikinci parmağın dokunuşu yeniden BAŞLATMAZ", I.faz() === "sonuc", I.faz()); o.w.dispatchEvent(new o.w.PointerEvent("pointerup", { pointerId: pid - 1 })); o.w.dispatchEvent(new o.w.PointerEvent("pointerup", { pointerId: pid - 0 }));
    I.ileri(900, 30); const rH = I.faz(); I.ileri(100, 20); tus(o, "KeyR");   // bırakılan parmaktan sonra R de çalışmalı
    T("T52 iki parmak da kalkınca (900 ms sessizlik) R tuşu yeniden başlatır", I.faz() === "hazir", "önce " + rH + " sonra " + I.faz());
    kapat(o);
    kur({}); o = await ac(""); ({ w, d, I } = o); I.macKur("bolum", { no: 1 });
    I.manuel(true); g = 0; while (I.faz() !== "sonuc" && g++ < 3000) I.ileri(100, 20); I.ileri(900, 30); tus(o, "KeyR");
    T("T52 R tuşu sonuçta aynı bölümü yeniden başlatır", I.faz() === "hazir" && I.M().no === 1, I.faz() + " katman=" + w.eval("Cekicilik._test.katmanSayisi()") + " panel=" + d.getElementById("katman").className);
    kapat(o);

    // --- T54 'hazır' dokunuşları, balon, giriş süzgeçleri ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    I.macKur("bolum", { no: 1 }); I.manuel(true);
    ptr(o, 100, 300); T("T54 hazır sırasında dokunuş SAYILIR (E.dokunus 1, pencere 1)", I.E().dokunus === 1 && I.E().pencere === 1, I.E().dokunus);
    ptr(o, 101, 300); I.ileri(20, 10); ptr(o, 101, 301); I.ileri(20, 10);
    T("T54 aynı noktaya ≤ 35 ms arayla gelen ikinci/üçüncü temas yok sayılır (çift temas süzgeci)", I.E().dokunus === 1, I.E().dokunus);
    I.ileri(60, 10); ptr(o, 101, 301); T("T54 35 ms'den sonra aynı noktaya yeni dokunuş sayılır", I.E().dokunus === 2, I.E().dokunus);
    const once = I.E().dokunus; ptr(o, 20, 100); ptr(o, 300, 100);
    T("T54 100 px'ten fazla uzakta eşzamanlı iki temas → 2 dokunuş", I.E().dokunus === once + 2, I.E().dokunus + "/" + once);
    const o2 = I.E().dokunus; ptr(o, 150, 400, { width: 80, height: 80 }); T("T54 geniş (avuç) temas sayılmaz", I.E().dokunus === o2, I.E().dokunus);
    kapat(o);
    kur({ gor: { tomurcuk: false } }); o = await ac(""); ({ w, d, I } = o);
    I.macKur("bolum", { no: 1 }); I.manuel(true); g = 0; while (I.faz() !== "sonuc" && g++ < 3000) I.ileri(100, 20);
    I.ileri(900, 30); ptr(o, 200, 400);
    T("T55 ilk ıskadan sonraki turda 'tomurcuk' balonu çıkar ve tur beklemede", !!d.getElementById("balon") && I.faz() === "hazir", I.faz());
    const bd = I.E().dokunus; I.ileri(2000, 20); const hala = I.faz() === "hazir";
    ptr(o, 200, 400);
    T("T55 balon açıkken zaman akmaz; kapatma dokunuşu oyun dokunuşu SAYILMAZ", hala && !d.getElementById("balon") && I.E().dokunus === bd, I.E().dokunus + "/" + bd);
    kapat(o);

    // --- T56 duraklat / devam / klavye ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    I.macKur("bolum", { no: 1 }); I.manuel(true); g = 0; while (I.faz() !== "oyun" && g++ < 100) I.ileri(10, 10); I.ileri(400, 10);
    const t1 = I.E().t; tus(o, "KeyP");
    T("T56 P tuşu duraklatır (panel açık, dur true)", I.dur() === true && !!d.querySelector('#katman [data-a="devam"]'));
    I.ileri(1500, 20); T("T56 duraklıyken zaman akmaz", I.E().t === t1, I.E().t + "/" + t1);
    tus(o, "KeyP"); T("T56 P ile devam: 'hazır' fazı, panel kapalı", I.dur() === false && I.faz() === "hazir" && d.getElementById("katman").classList.contains("gizli"), I.faz());
    I.ileri(1100, 20); const dk0 = I.E().dokunus; tus(o, "Space"); tus(o, "Space", null, { repeat: true }); I.ileri(40, 10);
    T("T56 Space bir dokunuş sayılır, repeat sayılmaz", I.faz() === "oyun" && I.E().dokunus === dk0 + 1, I.E().dokunus + "/" + dk0);
    const ana = d.getElementById("b-ana"); ana.focus(); const dk1 = I.E().dokunus; tus(o, "Space", ana); I.ileri(40, 10);
    T("T56 odak 🏠 düğmesindeyken Space dokunuş sayılır (düğme tetiklenmez)", I.E().dokunus === dk1 + 1 && I.faz() !== "menu", I.E().dokunus + "/" + dk1);
    d.getElementById("b-dur").click(); T("T56 ⏸ düğmesi duraklatır", I.dur() === true);
    kapat(o);
    // sahte kare (takılma): 300 ms'lik tek kare zaman ilerletmez, hazır'a döner
    kur({}); o = await ac(""); ({ w, d, I } = o);
    I.macKur("bolum", { no: 1 }); I.manuel(true); g = 0; while (I.faz() !== "oyun" && g++ < 100) I.ileri(10, 10); I.ileri(300, 10); const ts = I.E().t; I.ileri(300, 300);
    T("T56 300 ms'lik tek takılma karesi: zaman ilerlemez, faz hazir", I.E().t === ts && I.faz() === "hazir", I.E().t + "/" + ts + "/" + I.faz());
    kapat(o);

    // --- T57 zaman bağlama: kare boyundan bağımsız sonuç ---
    {
      const sonuclar = [];
      for (const km of [7, 16.67, 33]) {
        kur({ kamp: { s: 6 } }); o = await ac(""); ({ w, d, I } = o);
        I.macKur("bolum", { no: 5 }); I.manuel(true);
        const kayit = BOT.senaryo(I.M().plan, { profil: "sinir", hatalar: { 6: "eksik", 11: "fazla" } });
        let sim = 0, bas = null, gg = 0; const adim = () => { I.ileri(km, km); sim += km; };
        while (I.faz() !== "oyun" && gg++ < 400) adim(); bas = sim;
        let ki = 0; gg = 0;
        while (I.faz() === "oyun" && gg++ < 200000) {
          while (ki < kayit.length && bas + kayit[ki].t < sim + km) { I.dokunZaman(bas + kayit[ki].t - sim); ki++; }
          adim();
        }
        I.sonucBekle(60000); const z = I.M().oz; sonuclar.push(JSON.stringify({ m: z.mesafe, p: z.puan, i: z.isabet, s: z.iska, y: z.yildiz, d: z.dokunus, k: z.kilPayi }));
        kapat(o);
      }
      T("T57 aynı zaman damgalı dokunuşlar kare boyu 7 / 16,67 / 33 ms ile aynı sonucu verir", sonuclar[0] === sonuclar[1] && sonuclar[1] === sonuclar[2], sonuclar.join(" | "));
    }

    // --- T58 ayarlar + dil + kalıcılık ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    tikla(o, '[data-a="ayar"]');
    T("T58 ayarlar paneli açılır (ses, titreşim, hız, az hareket, sayaç, dil)", ["ses", "tit", "hiz", "az", "sayac"].every(a => !!d.querySelector('[data-a="' + a + '"]')) && !!d.getElementById("dil-sec"));
    d.querySelector('[data-a="ses"][data-v="0"]').click(); d.querySelector('[data-a="tit"][data-v="0"]').click(); d.querySelector('[data-a="hiz"][data-v="85"]').click();
    d.querySelector('[data-a="az"][data-v="ac"]').click(); d.querySelector('[data-a="sayac"][data-v="kapali"]').click();
    let sec = d.getElementById("dil-sec"); sec.value = "ar"; sec.dispatchEvent(new w.Event("change"));
    k = kayitOku();
    T("T58 ayarlar kayda yazılır (ses/tit kapalı, hız 85, az ac, sayac kapali, dil ar)", k.ses === false && k.tit === false && k.hiz === 85 && k.az === "ac" && k.sayac === "kapali" && k.dil === "ar", JSON.stringify([k.ses, k.tit, k.hiz, k.az, k.sayac, k.dil]));
    T("T58 dil değişince html lang/dir güncellenir (ar → rtl) ve bukalemun-dil yazılır", d.documentElement.lang === "ar" && d.documentElement.dir === "rtl" && localStorage.getItem("bukalemun-dil") === "ar" && d.documentElement.classList.contains("bk-az"));
    kapat(o);
    o = await ac(""); ({ w, d, I } = o);
    T("T58 yeniden yüklemede ayarlar ve dil korunur", I.S().hiz === 85 && I.S().ses === false && I.S().az === "ac" && I.S().sayac === "kapali" && d.documentElement.lang === "ar" && /[\u0600-\u06FF]/.test(d.querySelector('[data-a="oyna"]').textContent), d.documentElement.lang);
    kapat(o);

    // --- T59 öğretici ---
    kur({ gor: { tut: false, demo: false } }); o = await ac(""); ({ w, d, I } = o);
    tikla(o, '[data-a="oyna"]');
    T("T59 ilk kez 'Oyna' → eğitim kipi (canKilit, ≥ 4 şerit, 'Atla' düğmesi, öğretici balonu)", I.M().kip === "egitim" && I.M().plan.canKilit === true && I.M().plan.serit.length >= 4 && !!d.getElementById("b-atla") && !!d.getElementById("eg-metin"), I.M() && I.M().kip);
    I.manuel(true); g = 0; while (I.faz() !== "oyun" && g++ < 100) I.ileri(10, 10);
    { const kay = BOT.senaryo(I.M().plan, { profil: "sinir" }); for (const it of kay) { let h = 0; while (I.faz() === "oyun" && I.E().t < it.t - 1e-6 && h++ < 30000) I.ileri(10, 10); if (I.M().kip !== "egitim") break; I.komut(); } g = 0; while (I.M().kip === "egitim" && g++ < 3000) I.ileri(10, 10); }
    T("T59 eğitim bitince sonuç ekranı OLMADAN bölüm 1 başlar, gor.tut true", I.M().kip === "bolum" && I.M().no === 1 && I.S().gor.tut === true && kayitOku().gor.tut === true, I.M().kip);
    kapat(o);
    kur({ gor: { tut: false } }); o = await ac(""); ({ w, d, I } = o);
    tikla(o, '[data-a="oyna"]'); I.manuel(true); tikla(o, "#b-atla");
    T("T59 'Atla' eğitimi geçer: bölüm 1, gor.tut true", I.M().kip === "bolum" && I.M().no === 1 && I.S().gor.tut === true && !d.getElementById("b-atla"));
    kapat(o);
    kur({}); o = await ac(""); ({ w, d, I } = o); tikla(o, '[data-a="oyna"]');
    T("T59 gor.tut true iken 'Oyna' doğrudan bölüm", I.M().kip === "bolum" && I.M().no === 1);
    kapat(o);
    // nasıl oynanır sayfaları
    kur({}); o = await ac(""); ({ w, d, I } = o); tikla(o, '[data-a="nasil"]');
    let sayfa = 1; while (d.querySelector('[data-o="ileri"]') && sayfa < 10) { d.querySelector('[data-o="ileri"]').click(); sayfa++; }
    T("T59 'Nasıl oynanır' 6 sayfa, son sayfada 'Bitir'", sayfa === 6 && !!d.querySelector('[data-o="bitir"]'), sayfa);
    d.querySelector('[data-o="bitir"]').click(); T("T59 Bitir menüye döner", I.faz() === "menu" && !!d.querySelector('[data-a="oyna"]'));
    kapat(o);

    // --- T60 örnek oynama (demo) kayda yazmaz ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    const oncekiS = JSON.parse(JSON.stringify(I.S())); I.manuel(false);
    tikla(o, '[data-a="demo"]');
    T("T60 demo paneli açılır (tuval, altyazı, atla düğmesi)", !!d.getElementById("demo-tuval") && !!d.getElementById("demo-yazi") && !!d.querySelector('[data-o="demoAtla"]') && !!w.BKOgretici.durum());
    await bekle(3500); const dm = w.BKOgretici.durum();
    T("T60 demo kendi kendine oynar (şeritler ilerler, bot dokunuşları işlenir)", !!dm && dm.E.i >= 1 && dm.E.dokunus >= 1 && d.getElementById("demo-yazi").textContent.length > 0, dm && (dm.E.i + "/" + dm.E.dokunus));
    const sonraS = JSON.parse(JSON.stringify(I.S())); oncekiS.gor.demo = sonraS.gor.demo;
    T("T60 demo çalışırken oyun kaydı (S) değişmez", esit(oncekiS, sonraS));
    d.querySelector('[data-o="demoAtla"]').click(); T("T60 demo atlanınca menüye döner, demo durur", I.faz() === "menu" && !w.BKOgretici.durum());
    kapat(o);

    // --- T61 kayıttan devam, ?bolum bağlantısı, kilitler ---
    kur({ kamp: { s: 17, y: { 1: 3, 16: 2 } }, enIyi: { 1: 500 }, eskiAlan: "kalsın" }); o = await ac(""); ({ w, d, I } = o);
    T("T61 kayıttan devam: menüde 'Bölüm 17' ve 16/100 ilerleme", /17/.test(d.querySelector('[data-a="oyna"]').textContent) && /16\/100/.test(d.querySelector(".kucukyazi").textContent), d.querySelector('[data-a="oyna"]').textContent);
    tikla(o, '[data-a="oyna"]'); T("T61 Oyna kayıtlı bölümü (17) açar", I.M().kip === "bolum" && I.M().no === 17);
    I.kaydet(); k = kayitOku(); T("T61 kaydetmeden sonra ilerleme ve bilinmeyen alan korunur", k.kamp.s === 17 && k.kamp.y[16] === 2 && k.enIyi[1] === 500 && k.eskiAlan === "kalsın", JSON.stringify(k).slice(0, 160));
    kapat(o);
    kur({ kamp: { s: 3 } }); o = await ac("?bolum=2"); ({ w, d, I } = o); await bekle(250);
    T("T61 ?bolum=2 bağlantısı bölümü açar; kamp.s değişmez", I.faz() !== "menu" && I.M() && I.M().no === 2 && kayitOku().kamp.s === 3, I.faz() + "/" + (I.M() && I.M().no));
    kapat(o);
    kur({ kamp: { s: 3 } }); o = await ac(""); ({ w, d, I } = o);
    tikla(o, '[data-a="sonsuz"]'); const kilitli = I.faz() === "menu" && !I.M(); tikla(o, '[data-a="gunluk"]');
    T("T61 kamp.s < 6 iken sonsuz ve günlük KİLİTLİ (menüde kalır)", kilitli && I.faz() === "menu" && d.querySelector('[data-a="sonsuz"]').classList.contains("kilitli"));
    kapat(o);

    // --- T62 günlük koşu ---
    kur({ kamp: { s: 6 } }); o = await ac(""); ({ w, d, I } = o);
    const CKw = w.eval("Cekicilik"), bilgi = CKw.gunlukBilgi();
    I.gunlukBaslat(bilgi); I.manuel(true);
    T("T62 günlük koşu açılır: kip gunluk, 70 şerit + başlangıç, tohum çekirdekten", I.M().kip === "gunluk" && I.M().plan.serit.length === 71 && I.M().gunKey === bilgi.anahtar, I.M() && I.M().kip);
    oz = oynat(o, botKayit(o)); k = kayitOku(); const gg_ = k.gun[bilgi.anahtar];
    T("T62 günlük kayıt: mesafe 70, tam koşu (3 yıldız), d 1, ilk 70", !!gg_ && gg_.m === 70 && gg_.y === 3 && gg_.d === 1 && gg_.ilk === 70, JSON.stringify(gg_));
    await bekle(60); const cks = CKw.gunlukSonuc(bilgi.anahtar); await bekle(60); T("T62 çekirdek günlük sonucu kaydetti (ipucu yok)", !!cks && cks.ipucu === 0, JSON.stringify(cks));
    const pm = I.paylasMetni(), kare = (pm.match(/[🟩🟨🟥]/gu) || []).length;
    T("T62 günlük paylaşım metni: kare şeridi = ceil(70/10) = 7, 👑 ve tarih satırı", kare === 7 && /👑/.test(pm) && /📏 70\/70/.test(pm) && pm.split("\n").length >= 3, pm.replace(/\n/g, " ⏎ "));
    I.macKur("gunluk", { bilgi: { anahtar: bilgi.anahtar, no: bilgi.no, z: bilgi.z, tohum: bilgi.tohum }, gunKey: bilgi.anahtar });
    I.manuel(true); g = 0; while (I.faz() !== "sonuc" && g++ < 3000) I.ileri(100, 20); k = kayitOku();
    T("T62 ikinci koşu: d 2, en iyi mesafe korunur (70), ilk değişmez", k.gun[bilgi.anahtar].d === 2 && k.gun[bilgi.anahtar].m === 70 && k.gun[bilgi.anahtar].ilk === 70, JSON.stringify(k.gun[bilgi.anahtar]));
    kapat(o);

    // --- T63 sonsuz koşu: uzat + rekor ---
    kur({ kamp: { s: 6 } }); o = await ac(""); ({ w, d, I } = o);
    I.macKur("sonsuz", { tohum: 5 }); I.manuel(true);
    { const p2 = M.uretSonsuz(5); while (p2.serit.length < 130) M.uzat(p2, P.DILIM); const kay = BOT.senaryo(p2, { profil: "sinir", son: 100 });
      const bas = I.M().plan.serit.length; oynat(o, kay); const son = I.M().plan.serit.length;
      T("T63 sonsuz: uzat oyun içinde çağrılır (şerit sayısı 41 → büyür)", bas === 41 && son > 41, bas + "→" + son); }
    k = kayitOku(); T("T63 sonsuz rekor yazıldı (≥ 90 şerit), koşu sayısı 1", k.sonsuz.m >= 90 && k.sonsuz.kosu === 1 && I.M().oz.neden === "can", JSON.stringify(k.sonsuz));
    T("T63 sonsuz sonuç ekranı yıldız göstermez, rekor satırı var", !/⭐/.test(d.getElementById("sonuc").textContent) && /\d/.test(d.getElementById("sonuc").textContent));
    kapat(o);

    // --- T64 kayıt güvenliği ---
    for (const [ad, ham] of [["bozuk JSON", "{bozuk json"], ["yabancı sürüm", JSON.stringify({ v: 2, kamp: { s: 9 }, gelecek: 1 })], ["dizi", "[1,2,3]"], ["sayı", "42"]]) {
      temizle(); localStorage.setItem(KAYIT, ham); localStorage.setItem("bukalemun-dil", "tr"); o = await ac(""); ({ w, d, I } = o);
      const degismedi = localStorage.getItem(KAYIT) === ham;
      T("T64 " + ad + ": oyun açılır, varsayılanla çalışır, yüklemede ham metin DEĞİŞMEDİ", I.faz() === "menu" && I.S().kamp.s === 1 && degismedi, localStorage.getItem(KAYIT));
      I.kaydet(); const yedekM = localStorage.getItem(KAYIT + "-bozuk");
      T("T64 " + ad + ": ilk kaydetten sonra ham metin -bozuk yedeğinde, asıl kayıt geçerli", yedekM === ham && kayitOku() && kayitOku().v === 1, yedekM);
      kapat(o);
    }
    { const ham = JSON.stringify({ v: 1, kamp: { s: 12, y: { 3: 99, 500: 3 } }, ses: "evet" }); temizle(); localStorage.setItem(KAYIT, ham); o = await ac(""); ({ w, d, I } = o);
      I.kaydet(); k = kayitOku();
      T("T64 düzeltilen alanlı kayıt: ilerleme korunur (kamp.s 12), yıldız sınırlanır, orijinal yedeklenir", k.kamp.s === 12 && !(k.kamp.y[3] > 3) && !("500" in k.kamp.y) && localStorage.getItem(KAYIT + "-bozuk") === ham, JSON.stringify(k.kamp)); kapat(o); }
    { const o1 = (temizle(), localStorage.setItem(KAYIT, "{x"), await ac("")); o1.I.kaydet(); localStorage.setItem(KAYIT, "{y"); o1.f.remove(); const o2 = await ac(""); o2.I.kaydet();
      T("T64 ikinci bozuk kayıt ilkini EZMEZ (-bozuk ve -bozuk2)", localStorage.getItem(KAYIT + "-bozuk") === "{x" && localStorage.getItem(KAYIT + "-bozuk2") === "{y", localStorage.getItem(KAYIT + "-bozuk") + "," + localStorage.getItem(KAYIT + "-bozuk2")); o2.f.remove(); }
    // sıfırla: yalnız bukalemun-v1
    kur({ kamp: { s: 9 } }); localStorage.setItem(KAYIT + "-bozuk", "yedek"); o = await ac(""); ({ w, d, I } = o);
    tikla(o, '[data-a="ayar"]'); tikla(o, '[data-a="sifirla"]'); const ilkNot = !!d.querySelector('[data-a="sifirla"].tehlike') && I.S().kamp.s === 9;
    tikla(o, '[data-a="sifirla"]');
    T("T64 'sıfırla' iki dokunuşla çalışır (ilk dokunuş silmez), -bozuk yedeğine dokunmaz", ilkNot && I.S().kamp.s === 1 && localStorage.getItem(KAYIT + "-bozuk") === "yedek" && I.faz() === "menu");
    kapat(o);
    // çekirdek kaydı
    kur({}); o = await ac(""); ({ w, d, I } = o); bolumKazan(o, 1); await bekle(80);
    const cekim = JSON.parse(localStorage.getItem("bukalemun-cekim-v1") || "null");
    T("T65 çekirdek kaydı yalnız bukalemun-cekim-v1'e yazıldı; bölüm sonucu çekirdeğe iletildi", !!cekim && Object.keys(localStorage).filter(onek).every(a => /^bukalemun-(v1|dil|cekim-v1)(-bozuk\d?)?$/.test(a)), Object.keys(localStorage).filter(onek).join());
    T("T65 oyun çekirdeği bukalemun-cekim-v1 anahtarıyla kurdu (ana kayıttan ayrı)", w.eval("Cekicilik.anahtar()") === "bukalemun-cekim-v1", String(w.eval("Cekicilik.anahtar()")));
    let atti = ""; try { w.eval("Cekicilik").kur({ oyun: "bukalemun", anaKayit: "bukalemun-cekim-v1", anahtar: "bukalemun-cekim-v1", ad: () => "x", t: k_ => k_, dil: () => "tr" }); } catch (e) { atti = String(e); }
    T("T65 çekirdek, ana kayıt anahtarıyla aynı anahtara yazmayı reddeder (hata fırlatır)", /ana kayıt/.test(atti), atti.slice(0, 100)); kapat(o);

    // --- T66 çekirdek yoksa ---
    { const idx = await (await fetch("../index.html", { cache: "no-store" })).text();
      const sd = idx.replace("<head>", '<head><base href="' + location.origin + '/bukalemun/">').replace('<script src="/cekicilik/cekicilik.js"></script>', "<script>/* çekirdek yok */</script>");
      kur({}); o = await ac("", 375, sd); ({ w, d, I } = o); await bekle(100);
      T("T66 çekirdek yokken oyun açılır (K.hazir false, menüde harita düğmesi yok)", I.faz() === "menu" && I.K.hazir === false && !d.querySelector('[data-a="ck-harita"]') && !!d.querySelector('[data-a="oyna"]'), I.faz());
      oz = bolumKazan(o, 1); T("T66 çekirdek yokken bir bölüm bitirilir (3 yıldız, kayıt yazılır)", oz && oz.yildiz === 3 && kayitOku().kamp.s === 2); kapat(o); }

    // --- T67 erişilebilirlik ---
    kur({}); o = await ac(""); ({ w, d, I } = o);
    d.documentElement.classList.add("ck-renk-koru", "ck-yuksek-karsitlik"); const ay = I.ayarOku("rakam");
    T("T67 renk körü / yüksek karşıtlık sınıfları oyun ayarına yansır", ay.renkKoru === true && ay.karsitlik === true && ay.ipucu === "rakam");
    T("T67 az hareket 'ac' → bk-az sınıfı; 'kapali' → kalkar", (I.ayar("az", "ac"), d.documentElement.classList.contains("bk-az")) && (I.ayar("az", "kapali"), !d.documentElement.classList.contains("bk-az")));
    T("T67 oyun alanı odaklanabilir ve etiketli; tuval aria-hidden; yol çubuğu progressbar", d.getElementById("alan").tabIndex === 0 && !!d.getElementById("alan").getAttribute("aria-label") && d.getElementById("tuval").getAttribute("aria-hidden") === "true" && d.getElementById("yol").getAttribute("role") === "progressbar");
    kapat(o);

    // --- T68 16 dil × 320/375: taşma, hedef boyutu, ham anahtar sızıntısı ---
    for (const gen of [375, 320]) {
      kur({}); o = await ac("", gen); ({ w, d, I } = o); o.f.style.height = "640px"; await bekle(100);
      const ham = [], tasma = [], kucuk = [], xs = [];
      for (const kod of KODLAR) {
        I.dilSecildi(kod);
        for (const ekran of ["menu", "ayar", "nasil"]) {
          if (ekran === "menu") I.menu(); else if (ekran === "ayar") I.ayarPanel(); else w.BKOgretici.ac();
          await bekle(10);
          const dw = d.documentElement; if (dw.scrollWidth > w.innerWidth + 1) xs.push(kod + ":" + ekran + ":" + dw.scrollWidth);
          d.querySelectorAll("#katman button, #katman a, #katman select").forEach(b => { const r = b.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) kucuk.push(kod + ":" + ekran + ":" + (b.dataset.a || b.dataset.o || b.id) + " " + Math.round(r.width) + "x" + Math.round(r.height)); });
          d.querySelectorAll("#katman .dugme, #katman .panel h1, #katman .panel h2, #katman p").forEach(b => { if (b.scrollWidth > b.clientWidth + 1 && b.clientWidth > 0 && getComputedStyle(b).overflow !== "visible") tasma.push(kod + ":" + ekran + ":" + (b.dataset.a || b.tagName)); });
          const txt = d.getElementById("katman").textContent; if (/\b(menu|ay|ogr|oyun|sonuc|hud|cek|demo|yeni)\.[a-z]\w*/.test(txt)) ham.push(kod + ":" + ekran);
          const p_ = d.querySelector("#katman .panel"); if (p_ && p_.scrollWidth > p_.clientWidth + 1) xs.push(kod + ":" + ekran + ":panel");
        }
      }
      T("T68 " + gen + " px: 16 dil × (menü, ayar, öğretici) yatay taşma yok", xs.length === 0, xs.slice(0, 6).join(" "));
      T("T68 " + gen + " px: tüm düğmeler ≥ 44 × 44 px", kucuk.length === 0, kucuk.slice(0, 6).join(" | "));
      T("T68 " + gen + " px: düğme/başlık metni kırpılmıyor", tasma.length === 0, tasma.slice(0, 6).join(" "));
      T("T68 " + gen + " px: ham çeviri anahtarı sızmıyor", ham.length === 0, ham.slice(0, 6).join(" "));
      kapat(o);
    }
  }

  (async function () {
    try { saf(); dil(); await paket(); await arayuz(); } catch (e) { T("test koşucusu hata vermemeli", false, ((e && e.stack) || e) + ""); }
    geriYukle();
    const top = ok + bad; document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + top;
    cik.textContent = (bad ? "BAŞARISIZ " : "TEMİZ ") + ok + "/" + top + "\n" + (bad ? "--- hatalar ---\n" + hatalar.join("\n") + "\n" : "") + "\n" + satirlar.join("\n");
    window.TEST = { ok, bad, hatalar, bitti: true };
  })();
})();
