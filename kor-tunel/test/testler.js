"use strict";
// Kör Tünel · tarayıcı testleri (mantik.js saf; kayıt sahte depoyla sınanır, gerçek localStorage'a DOKUNULMAZ).
// Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
(async function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; satirlar.push("✓ " + ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); satirlar.push("✗ " + ad + (ayrinti ? "  → " + ayrinti : "")); } };
  const KT = window.KT, DEMO = window.KTDEMO, KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const yedek = {};
  const sahte = ham => ({ getItem: () => ham, setItem: () => {} });
  function bitir() {
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    cik.textContent = (bad ? "HATALAR:\n" + hatalar.join("\n") + "\n\n" : "") + satirlar.join("\n") + "\n\n" + document.title;
    window.TEST = { ok, bad, hatalar };
  }
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const sekme = async (kosul, ms) => { const b = performance.now(); while (performance.now() - b < (ms || 5000)) { let v = false; try { v = kosul(); } catch (e) {} if (v) return true; await bekle(40); } return false; };
  function ac(arama, gen) {
    return new Promise(res => {
      const f = document.createElement("iframe"); const hata = [];
      f.style.cssText = "position:absolute;left:-9999px;top:0;border:0;width:" + (gen || 375) + "px;height:700px";
      f.addEventListener("load", () => {
        let h = ""; try { h = f.contentWindow.location.href; } catch (e) {} if (h === "about:blank") return;
        const w = f.contentWindow; w.addEventListener("error", e => hata.push(String(e.message)));
        setTimeout(() => res({ f, w, hata }), 700);
      });
      f.src = "../index.html" + (arama || ""); document.body.appendChild(f);
    });
  }
  const G = (w, ad) => w.eval(ad);
  async function kartGec(w) { for (let i = 0; i < 6 && w.KTIC.faz() === "kart"; i++) { const b = w.document.querySelector('[data-a="anladim"]'); if (!b) break; b.click(); await bekle(120); } }
  const kapat = o => { try { o.f.remove(); } catch (e) {} };
  const OGR = { max: 1, gorulen: { ogr: 1, hud: 1, balon: { b1: 1, b2: 1, b3: 1, b4: 1, yardimBitti: 1 } } };
  const kur = (ek, dil) => { temizle(); localStorage.setItem("kor-tunel-v1", JSON.stringify(Object.assign({}, OGR, ek || {}))); localStorage.setItem("kor-tunel-dil", dil || "tr"); };
  const kayit = () => { try { return JSON.parse(localStorage.getItem("kor-tunel-v1")); } catch (e) { return null; } };
  const tikla = (d, sel) => { const e = d.querySelector(sel); if (e) e.click(); return !!e; };
  // sanal saatle kusursuz ya da kasıtlı hatalı tur: gerçek zamanı beklemeden mantığı + arayüzü sürer
  async function oyna(w, sapma) {
    const I = w.KTIC, X = I._test; X.saat(() => 0);
    for (let g = 0; g < 400 && w.KTIC.faz() === "oyun"; g++) {
      X.okumaGec(); const K = X.K(); if (!K || K.bitti) break;
      const hs = X.hedefZamanlari();
      if (sapma === "kacir") { X.ilerle(Math.max.apply(null, hs.map(h => h.t + h.esik)) + 600); }
      else hs.forEach(h => { X.ilerle(h.t - 60); X.dokunAt(h.t + (typeof sapma === "function" ? sapma(h) : 0)); });
      await bekle(5);
    }
    X.gercekSaat();
  }

  yedekAl();
  try {
    // ---- kayıt: asla veri silmez, bozuk/nesne olmayan ham metin yedeklenir ----
    ["null", "[1,2,3]", "5", "\"x\"", "{bozuk json", "true"].forEach(ham => {
      const r = KT.kayitOku(sahte(ham), "x");
      T("kayıt nesne değil/bozuk → varsayılan + bozuk yedek: " + ham, r.bozuk === ham && r.kayit.max === 1 && r.kayit.v === 1);
    });
    T("kayıt boş → bozuk yok", KT.kayitOku(sahte(null), "x").bozuk === null && KT.kayitOku(sahte(""), "x").bozuk === null);
    let r = KT.kayitOku(sahte(JSON.stringify({ v: 9, max: 7, gelecek: { a: 1 }, ay: { ses: 0 } })), "x");
    T("ileri sürüm v korunur", r.kayit.v === 9 && r.kayit.max === 7 && r.kayit.ay.ses === 0);
    T("bilinmeyen alan korunur", r.kayit.gelecek && r.kayit.gelecek.a === 1);
    r = KT.kayitOku(sahte("{\"__proto__\":{\"x\":1},\"constructor\":1,\"max\":4}"), "x");
    T("__proto__ kirletmez", ({}).x === undefined && r.kayit.max === 4 && !Object.prototype.hasOwnProperty.call(r.kayit, "constructor"));
    r = KT.kayitOku(sahte(JSON.stringify({ max: 3, gelecek: "x".repeat(5e6), kucuk: 1 })), "x");
    T("5 MB bilinmeyen alan atılır, küçük kalır", r.kayit.gelecek === undefined && r.kayit.kucuk === 1 && JSON.stringify(r.kayit).length < 30000);
    r = KT.kayitOku(sahte(JSON.stringify({ max: 99999, y: { "5": 9, "x": 1 }, rozet: { "kt-a": 1, bad: 0 } })), "x");
    T("sınırlar uygulanır, rozet kimliği tire kabul eder", r.kayit.max === 120 && r.kayit.y["5"] === 3 && r.kayit.y.x === undefined && r.kayit.rozet["kt-a"] === 1 && r.kayit.rozet.bad === undefined);
    T("kayitTemizle(undefined) çökmez", KT.kayitTemizle(undefined).max === 1);

    // ---- giriş doğrulama ----
    let K = KT.kosuYeni({ mod: "bolum", no: 3 }); KT.tunelBaslat(K);
    const eski = JSON.stringify([K.sonKabul, K.toplamKatki]);
    T("dokun(NaN) yok sayılır", KT.dokun(K, NaN) === null && KT.dokun(K, undefined) === null && JSON.stringify([K.sonKabul, K.toplamKatki]) === eski && K.hedefSay === 0);
    T("zamanIlerle(NaN) yok sayılır", KT.zamanIlerle(K, NaN).length === 0 && K.hedefSay === 0);

    // ---- üretici: 1–120 deterministik + geçerli + çözülebilir ----
    let kotu = [], farkli = 0, say = 0;
    for (let no = 1; no <= 120; no++) {
      const p = KT.profil(no), a = KT.bolumTunelleri(no), b = KT.bolumTunelleri(no);
      a.forEach((Tn, i) => {
        say++;
        if (KT.imza(Tn) !== KT.imza(b[i])) farkli++;
        const d = KT.dogrula(Tn, KT.profil(Tn.no || no));
        if (!d.ok) kotu.push(no + "/" + i + ":" + d.hatalar);
        else if (!Tn.ozel && KT.kusursuzOyna(Tn).some(x => x.sinif !== "tam")) kotu.push(no + "/" + i + ": kusursuz oyun tam değil");
      });
    }
    T("1–120 bölüm (" + say + " tünel): aynı tohum aynı tünel", farkli === 0, farkli + " fark");
    T("1–120 bölüm: doğrulama + çözülebilirlik", kotu.length === 0, kotu.slice(0, 5).join(" | "));
    const g1 = KT.gunlukTunelleri(12345, 24), g2 = KT.gunlukTunelleri(12345, 24);
    T("günlük: 10 tünel, deterministik", g1.length === KT.GUNLUK_TUNEL && g1.every((x, i) => KT.imza(x) === KT.imza(g2[i])));

    // ---- tolerans şeridi kenarı = topun o ms'deki gerçek konumu ----
    let seritKotu = 0, seritSay = 0;
    [5, 30, 60, 90, 110].forEach(no => KT.bolumTunelleri(no).forEach(Tn => {
      const M = KT.sahneModeli(Tn, 0, { acik: true });
      M.hedefler.forEach((h, i) => { const ho = Tn.hedefler[i];
        [["tam", ho.tam], ["iyi", ho.iyi], ["yakin", ho.esik]].forEach(([k, ms]) => {
          seritSay++; const s = h.serit3[k];
          if (Math.abs(s[0] - KT.topKonum(Tn, ho.top, ho.t - ms)) > 1e-9 || Math.abs(s[1] - KT.topKonum(Tn, ho.top, ho.t + ms)) > 1e-9 || !(s[0] <= ho.x && ho.x <= s[1])) seritKotu++;
        });
      });
    }));
    T("şerit kenarları topKonum(t±ms) ile aynı (" + seritSay + ")", seritKotu === 0, seritKotu + " yanlış");

    // ---- duraklatma: top görünürken bedelsiz ----
    K = KT.kosuYeni({ mod: "bolum", no: 3 }); KT.tunelBaslat(K);
    let rr = KT.tunelIptal(K, -100);
    T("görünürken duraklatma hak harcamaz", rr.tekrar === true && rr.bedelsiz === true && K.iptalHak === 1 && K.iptal === 0 && K.faz === "okuma");
    KT.tunelBaslat(K); const gir = KT.tKonum(K.tunel, 0, 0) + 50;
    rr = KT.tunelIptal(K, gir);
    T("gizliyken duraklatma hak harcar", rr.tekrar === true && K.iptalHak === 0 && K.iptal === 1);
    KT.tunelBaslat(K); rr = KT.tunelIptal(K, gir);
    T("hak bitince kalan hedefler ıska", rr.tekrar === false && rr.sonuclar.length >= 1 && rr.sonuclar.every(x => x.sinif === "iska"));

    // ---- en yakın dokunuş tam sayı ----
    K = KT.kosuYeni({ mod: "bolum", no: 1 }); KT.tunelBaslat(K);
    const h0 = K.tunel.hedefler[0]; KT.dokun(K, h0.t + 12.34567);
    T("enYakin yuvarlanır", Number.isInteger(K.enYakin) && K.enYakin === 12);

    // ---- 16 dil: anahtar ve {yer tutucu} eşitliği ----
    const duz = (o, p, s) => { Object.keys(o).forEach(k => { const v = o[k], y = p ? p + "." + k : k; if (v && typeof v === "object") duz(v, y, s); else s[y] = String(v); }); return s; };
    const ref = duz(DILLER.tr, "", {}), yt = s => (s.match(/\{\w+\}/g) || []).sort().join();
    KODLAR.forEach(k => {
      const d = DILLER[k]; if (!d) { T("dil var: " + k, false); return; }
      const s = duz(d, "", {}), eksik = Object.keys(ref).filter(x => !(x in s) || s[x] === ""), yer = Object.keys(ref).filter(x => x in s && yt(s[x]) !== yt(ref[x]));
      T("dil " + k + ": eksiksiz", eksik.length === 0, eksik.slice(0, 4).join(","));
      T("dil " + k + ": yer tutucular aynı", yer.length === 0, yer.slice(0, 4).join(","));
    });

    // ---- örnek oynama (demo): sanal saatle bitiyor, adım büyüklüğünden bağımsız ----
    const A = DEMO.yeni(), B = DEMO.yeni();
    for (let i = 0; i < 4000 && !A.bitti; i++) DEMO.tik(A, 0.01);
    for (let i = 0; i < 400 && !B.bitti; i++) DEMO.tik(B, 0.1);
    T("demo biter", A.bitti === true && B.bitti === true);
    T("demo adım büyüklüğünden bağımsız", A.adim === B.adim);
    testKurallar();
    testDiller();
    await testDosyalar();
    await testArayuz();
  } catch (e) { T("test çalışırken istisna", false, String(e && e.stack || e)); }
  document.querySelectorAll("iframe").forEach(f => f.remove());
  await bekle(500);
  geriYukle();
  bitir();

  // =========================================================== yedek (yalnız bu oyunun anahtarları)
  function yedekAl() { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("kor-tunel") === 0) yedek[k] = localStorage.getItem(k); } }
  function temizle() { Object.keys(localStorage).filter(k => k.indexOf("kor-tunel") === 0).forEach(k => localStorage.removeItem(k)); }
  function geriYukle() { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); }

  // =========================================================== kurallar, skor, üretici (genişletilmiş)
  function testKurallar() {
    // ---- sınıflandırma sınırları: |s| = tam / iyi / esik tam sınırda ve +1'de ----
    const O = KT.ozelTunel({ on: 30, L: 90, adim: 50, parcalar: [["duz", 0, 90]], hedefler: [[0, 40], [0, 60], [0, 80]] });
    const [h1, h2, h3] = O.hedefler;
    T("özel tünel: 3 hedef, tam < iyi < esik", O.hedefler.length === 3 && O.hedefler.every(h => h.tam < h.iyi && h.iyi < h.esik));
    const bas = () => { const k = KT.kosuYeni({ mod: "alistirma", tuneller: [O] }); KT.tunelBaslat(k); return k; };
    [["tam", h1.tam, "tam"], ["tam+1", h1.tam + 1, "iyi"], ["iyi", h1.iyi, "iyi"], ["iyi+1", h1.iyi + 1, "yakin"], ["esik", h1.esik, "yakin"], ["esik+1", h1.esik + 1, "iska"]].forEach(([ad, s, bek]) => {
      [1, -1].forEach(yon => {
        const k = bas(), r = KT.dokun(k, h1.t + yon * s);
        T("sınıf sınırı " + ad + (yon > 0 ? " geç" : " erken") + " → " + bek, bek === "iska" ? (k.iska === 1 && k.sonuc[0] && k.sonuc[0].sinif === "iska" && k.tamSay === 0) : (r && r.sinif === bek), r && (r.sinif || r.yut));
      });
    });
    // ---- tek hata en çok tek ıska (örnek a–d) ----
    let r, k = bas(); const erken = KT.tKonum(O, 0, 0) + 400; KT.dokun(k, erken);
    T("örnek a: erken dokunuş → hedef 1 ıska", k.iska === 1 && k.bek === 1 && k.sonuc[0].yon === "erken");
    let y = KT.dokun(k, h1.t); T("örnek a: hedef 1'in doğru anındaki dokunuş yutulur", y && y.yut, JSON.stringify(y && y.yut));
    KT.dokun(k, h2.t); KT.dokun(k, h3.t);
    T("örnek a: toplam 1 ıska, tünel bitti", k.iska === 1 && k.tamSay === 2 && k.faz === "acik", k.iska + "/" + k.tamSay);
    k = bas(); y = KT.dokun(k, h1.t + h1.esik + 50);
    T("örnek b: geç dokunuş hedef 1'i kaçırır, dokunuş yutulur, 1 ıska", k.iska === 1 && y && y.yut === "refrakter" && k.sonuc[0].yon === "kacti", k.iska + "/" + (y && y.yut));
    k = bas(); KT.zamanIlerle(k, h1.t + h1.esik + 100); r = KT.dokun(k, h1.t + 20);
    T("örnek c: GECIKME_PAYI içinde damgası pencerede kalan dokunuş kabul edilir (tam)", r && r.sinif === "tam", r && JSON.stringify(r.sinif || r.yut));
    k = bas(); KT.zamanIlerle(k, h1.t + h1.esik + 300); r = KT.dokun(k, h1.t + 20);
    T("örnek d: kesinleşmiş ıskadan sonra eski damga yutulur, 1 ıska", r && r.yut && k.iska === 1, JSON.stringify(r) + " iska=" + k.iska);
    k = bas(); KT.dokun(k, h1.t); y = KT.dokun(k, h1.t + 100);
    T("çift tetik (<150 ms) yutulur", y && y.yut === "cift");
    k = bas(); y = KT.dokun(k, 10);
    T("top tünele girmeden önceki dokunuş ceza vermez (henüz)", y && y.yut === "henuz" && k.iska === 0, JSON.stringify(y));
    k = bas(); KT.dokun(k, h1.t); KT.dokun(k, h2.t); KT.dokun(k, h3.t);
    T("hepsi tam: bitti=tamam, 3 yıldız, ıska 0", k.bitti === "tamam" && k.yildiz === 3 && k.iska === 0 && k.tamSay === 3);
    T("bitmiş koşuda dokun/zamanIlerle null/boş", KT.dokun(k, 99999) === null && KT.zamanIlerle(k, 99999).length === 0);

    // ---- skor ----
    T("puan: tam tam üstünde 150, sınırda 100", KT.puanHesapla("tam", 0, 80) === 150 && KT.puanHesapla("tam", 80, 80) === 100);
    T("puan: iyi 60, yakın 30, ıska 0", KT.puanHesapla("iyi", 50, 80) === 60 && KT.puanHesapla("yakin", 150, 80) === 30 && KT.puanHesapla("iska", 0, 80) === 0);
    T("çarpan 1..5, 4 kombide artar", KT.carpan(0) === 1 && KT.carpan(3) === 1 && KT.carpan(4) === 2 && KT.carpan(8) === 3 && KT.carpan(999) === 5 && KT.carpan(-5) === 1);
    T("yıldız: bitmeyen 0; ıskasız ≥%60 → 3; 1 ıska → 2; ≥2 ıska → 1", KT.yildizHesapla({ bitti: null, iska: 0, tam: 8, iyi: 0, hedef: 8 }) === 0 && KT.yildizHesapla({ bitti: "kayip", iska: 0, tam: 8, iyi: 0, hedef: 8 }) === 0
      && KT.yildizHesapla({ bitti: "tamam", iska: 0, tam: 8, iyi: 0, hedef: 8 }) === 3 && KT.yildizHesapla({ bitti: "tamam", iska: 1, tam: 7, iyi: 0, hedef: 8 }) === 2 && KT.yildizHesapla({ bitti: "tamam", iska: 3, tam: 5, iyi: 0, hedef: 8 }) === 1);
    T("can: 8 hedef → 3, 16 → 4, 24 → 5", [8, 16, 24].map(n => KT.canHesapla([{ hedefler: new Array(n) }])).join() === "3,4,5");
    // can geri kazanma: bölüm 90'da seri 5'te +1 (can üst sınırdayken artmaz)
    const bt = KT.bolumTunelleri(1); k = KT.kosuYeni({ mod: "bolum", no: 1 });
    const canBas = k.can; let gec = false;
    for (let i = 0; i < 99 && !k.bitti; i++) {
      KT.tunelBaslat(k);
      for (const h of k.tunel.hedefler) { const r = KT.dokun(k, h.t + (i === 0 && k === k && !gec ? 3 * h.esik : 0)); if (r && !gec) gec = true; }
      if (k.faz === "acik" && !k.bitti) KT.tunelSonraki(k);
    }
    T("bölüm 1 tam oyun: ilk hedef ıska sonra tam; can geri ≤ üst sınır", k.bitti === "tamam" && k.can <= k.canUst && k.can >= canBas - 1 && k.iska === 1, JSON.stringify({ b: k.bitti, can: k.can, iska: k.iska }));
    k = KT.kosuYeni({ mod: "bolum", no: 1 });
    for (let i = 0; i < 20 && !k.bitti; i++) { KT.tunelBaslat(k); KT.zamanIlerle(k, k.tunel.sureSon + 5000); if (k.faz === "acik" && !k.bitti) KT.tunelSonraki(k); }
    T("hiç dokunmazsan can biter → kayip", k.bitti === "kayip" && k.can === 0 && k.yildiz === 0, k.bitti);

    // ---- doğrulama bilerek bozulmuş tüneli reddeder ----
    const iyi = KT.bolumTunelleri(25)[0], p = KT.profil(25), kopya = () => JSON.parse(JSON.stringify(iyi));
    T("doğrulama: bozulmamış tünel geçer", KT.dogrula(iyi, p).ok === true);
    let b = kopya(); b.hedefler[0].t += 7; T("doğrulama: kaydırılmış hedef zamanı reddedilir", !KT.dogrula(b, p).ok);
    b = kopya(); b.hedefler[0].tam = b.hedefler[0].iyi; T("doğrulama: tam ≥ iyi reddedilir", !KT.dogrula(b, p).ok);
    b = kopya(); b.on = 200; T("doğrulama: şerit taşması reddedilir", !KT.dogrula(b, p).ok);
    b = kopya(); b.parcalar[0].son += 3; T("doğrulama: boşluklu/ölçüsüz parça reddedilir", !KT.dogrula(b, p).ok);
    b = kopya(); b.toplar[0].adim = 7; T("doğrulama: geçersiz adım reddedilir", !KT.dogrula(b, p).ok);
    T("yedek ve alıştırma tünelleri geçerli", KT.dogrula(KT.yedekTunel(), KT.profil(1)).ok && KT.dogrula(KT.alistirmaTuneli(), KT.profil(1)).ok);

    // ---- günlük: 40 gün × bant, bütün tüneller geçerli + deterministik ----
    let gKotu = 0, gFark = 0, gSay = 0;
    for (let g = 0; g < 40; g++) {
      const tohum = KT.tohumla("2026-12-" + g), no = [45, 8, 14, 18, 22, 24, 50][g % 7], a = KT.gunlukTunelleri(tohum, no), c = KT.gunlukTunelleri(tohum, no);
      a.forEach((Tn, i) => { gSay++; if (KT.imza(Tn) !== KT.imza(c[i])) gFark++; const d = KT.dogrula(Tn, KT.profil(no)); if (!d.ok || KT.kusursuzOyna(Tn).some(x => x.sinif !== "tam")) gKotu++; });
    }
    T("günlük 40 gün (" + gSay + " tünel): deterministik", gFark === 0);
    T("günlük 40 gün: geçerli ve çözülebilir", gKotu === 0, gKotu + " kötü");
    const farkliGun = KT.gunlukTunelleri(KT.tohumla("2026-12-01"), 14).map(KT.imza).join() !== KT.gunlukTunelleri(KT.tohumla("2026-12-02"), 14).map(KT.imza).join();
    T("farklı günün tünelleri farklı", farkliGun);
    // ---- sonsuz ----
    let sKotu = 0;
    for (let tohum = 1; tohum <= 20; tohum++) { const kk = KT.kosuYeni({ mod: "sonsuz", bas: tohum, lv0: 1 }); for (let i = 0; i < 40; i++) { const d = KT.dogrula(kk.tunel, KT.profil(Math.max(1, kk.tunel.no))); if (!d.ok) sKotu++; kk.faz = "acik"; KT.tunelSonraki(kk); } }
    T("sonsuz kip 20 tohum × 40 tünel: hepsi geçerli", sKotu === 0, sKotu + " kötü");
    const s1 = KT.kosuYeni({ mod: "sonsuz", bas: 77, lv0: 5 }), s2 = KT.kosuYeni({ mod: "sonsuz", bas: 77, lv0: 5 });
    T("sonsuz: aynı tohum aynı ilk tünel", KT.imza(s1.tunel) === KT.imza(s2.tunel));
    // ---- tohumlama ----
    T("tohumla deterministik, farklı girdiye farklı", KT.tohumla("a") === KT.tohumla("a") && KT.tohumla("a") !== KT.tohumla("b"));
    const r1 = KT.rng(5), r2 = KT.rng(5), d1 = [r1(), r1(), r1()], d2 = [r2(), r2(), r2()];
    T("rng aynı tohum aynı dizi, [0,1)", d1.join() === d2.join() && d1.every(x => x >= 0 && x < 1));
    T("profil: 1..120 dışı sınırlanır", KT.profil(0).no === 1 && KT.profil(999).no === 120 && KT.profil(NaN).no >= 1);
  }

  // =========================================================== diller
  function testDiller() {
    const duz = (o, p, s) => { Object.keys(o).forEach(k => { const v = o[k], y = p ? p + "." + k : k; if (v && typeof v === "object") duz(v, y, s); else s[y] = v; }); return s; };
    const ref = duz(DILLER.en, "", {}), tr = duz(DILLER.tr, "", {}), yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
    T("tr ve en anahtar kümesi aynı", Object.keys(ref).sort().join() === Object.keys(tr).sort().join());
    T("DIL_ADLARI 16 dil", Object.keys(DIL_ADLARI).length === 16 && KODLAR.every(k => DIL_ADLARI[k]));
    KODLAR.forEach(k => {
      const s = duz(DILLER[k] || {}, "", {}), anahtar = Object.keys(s);
      const fazla = anahtar.filter(x => !(x in ref)), bos = anahtar.filter(x => typeof s[x] !== "string" || !s[x].trim()), cop = anahtar.filter(x => /^(TODO|XXX|\?\?\?|undefined|lorem)/i.test(String(s[x]).trim()) || String(s[x]).trim() === "null");
      T("dil " + k + ": fazla anahtar yok", fazla.length === 0, fazla.slice(0, 4).join(","));
      T("dil " + k + ": boş / boşluk-only metin yok", bos.length === 0, bos.slice(0, 4).join(","));
      T("dil " + k + ": yer tutucu çöpü (TODO…) yok", cop.length === 0, cop.slice(0, 4).join(","));
      if (k !== "en" && k !== "tr") {   // gerçek çeviri: İngilizceyle aynı kalan uzun metin oranı düşük
        const uzun = Object.keys(ref).filter(x => typeof ref[x] === "string" && ref[x].replace(/\{\w+\}/g, "").replace(/[^A-Za-z]/g, "").length >= 12);
        const ayni = uzun.filter(x => s[x] === ref[x]);
        T("dil " + k + ": uzun metinlerin ≤%8'i İngilizceyle aynı (gerçek çeviri)", ayni.length <= Math.max(2, uzun.length * 0.08), ayni.length + "/" + uzun.length + " " + ayni.slice(0, 3).join(","));
      }
    });
    // dil seçici: geçersiz kod reddedilir, t() yedeğe düşer
    T("KTDil.gecerli yalnız 16 kod", KODLAR.every(KTDil.gecerli) && !KTDil.gecerli("xx") && !KTDil.gecerli("__proto__") && !KTDil.gecerli(null));
    T("KTDil.t eksik anahtarda anahtarı döndürür, yer tutucu doldurur", KTDil.t("yok.boyle.anahtar") === "yok.boyle.anahtar" && KTDil.t("menu.devam", { n: 7 }, "tr").indexOf("7") >= 0);
  }

  // =========================================================== dosyalar: sw, manifest, index
  async function testDosyalar() {
    const getir = async u => { const r = await fetch(u, { cache: "no-store" }); return { ok: r.ok, durum: r.status, metin: r.ok ? await r.text() : "" }; };
    const sw = await getir("../sw.js"), idx = await getir("../index.html"), mf = await getir("../manifest.webmanifest");
    T("sw.js okunur", sw.ok);
    const onb = /const ONBELLEK = "(kor-tunel-v\d+)"/.exec(sw.metin);
    T("sw ONBELLEK sabiti kor-tunel-vN", !!onb);
    const dz = /const DOSYALAR = (\[[^\]]*\]);/.exec(sw.metin);
    let liste = []; try { liste = JSON.parse(dz[1]); } catch (e) {}
    T("sw DOSYALAR ayrıştırılır, boş değil, tekrarsız", liste.length > 20 && new Set(liste).size === liste.length, liste.length);
    const mut = u => u === "./" ? "/kor-tunel/" : u.indexOf("./") === 0 ? "/kor-tunel/" + u.slice(2) : u;
    const yok = []; for (const u of liste) { const r = await getir(mut(u)); if (!r.ok) yok.push(u + "=" + r.durum); }
    T("sw listesindeki her dosya sunuluyor", yok.length === 0, yok.join(","));
    // index.html'in yüklediği her yerel dosya listede
    const istenen = []; idx.metin.replace(/<script[^>]*\ssrc="([^"]+)"/g, (m, u) => istenen.push(u)); idx.metin.replace(/<link[^>]*\shref="([^"]+)"/g, (m, u) => istenen.push(u));
    const norm = u => u.charAt(0) === "/" ? u : "/kor-tunel/" + u.replace(/^\.\//, "");
    const listeN = new Set(liste.map(mut)), eksik = istenen.filter(u => !listeN.has(norm(u)));
    T("index.html'in her script/stil/manifest dosyası sw listesinde", eksik.length === 0, eksik.join(","));
    const dilDosyalari = KODLAR.filter(k => !listeN.has("/kor-tunel/dil/" + k + ".js"));
    T("16 dil dosyasının hepsi sw listesinde", dilDosyalari.length === 0, dilDosyalari.join(","));
    const fazla = liste.filter(u => u !== "./" && istenen.map(norm).indexOf(mut(u)) < 0 && u !== "./index.html" && u !== "./ikon.svg" && u !== "./manifest.webmanifest");
    T("sw listesinde index'in kullanmadığı dosya yok", fazla.length === 0, fazla.join(","));
    T("sw network-first + yalnız kendi eski önbelleğini siler + yalnız GET/aynı köken", /fetch\(e\.request\)\.then/.test(sw.metin) && /catch\(\(\) => caches\.match/.test(sw.metin) && /x !== ONBELLEK && \/\^kor-tunel-\//.test(sw.metin) && /method !== "GET"/.test(sw.metin));
    T("index.html: lang, viewport, theme-color, manifest, ana sayfa", /<html lang="/.test(idx.metin) && /name="viewport"/.test(idx.metin) && /name="theme-color"/.test(idx.metin) && /rel="manifest"/.test(idx.metin) && /id="b-ana" href="\/"/.test(idx.metin));
    let m = null; try { m = JSON.parse(mf.metin); } catch (e) {}
    T("manifest geçerli: ad, start_url, scope, display, ikon", !!(m && m.name && m.start_url && m.scope && m.display && Array.isArray(m.icons) && m.icons.length > 0));
    if (m) { const ik = await getir("../" + m.icons[0].src); T("manifest ikonu sunuluyor", ik.ok); const bs = await getir(new URL(m.start_url, new URL("../manifest.webmanifest", location.href)).href); T("manifest start_url sunuluyor, scope oyun klasöründe", bs.ok && new URL(m.scope, new URL("../manifest.webmanifest", location.href)).pathname === "/kor-tunel/"); }
    // kayıt anahtarı sabitleri
    T("kayıt anahtarı kor-tunel-v1, dil anahtarı kor-tunel-dil", KT.KAYIT_ANAHTAR === "kor-tunel-v1" && KTDil.ANAHTAR === "kor-tunel-dil");
  }

  // =========================================================== arayüz (gizli iframe)
  async function testArayuz() {
    // --- 1) ilk açılış: kayıt yok → alıştırma tüneli, konsol hatası yok ---
    temizle(); localStorage.setItem("kor-tunel-dil", "tr");
    let o = await ac(""), w = o.w, d = w.document, I = w.KTIC;
    T("UI ilk açılış: KTIC + Cekicilik var, konsol hatası yok", !!I && !!w.eval("typeof Cekicilik !== \"undefined\" ? Cekicilik : null") && o.hata.length === 0, o.hata.join());
    T("UI ilk açılış: doğrudan alıştırma tüneli (öğretici akışı)", I._test.durum().faz === "oyun" && I._test.durum().mod === "alistirma", JSON.stringify(I._test.durum()));
    T("UI ilk açılış: yalnız beklenen kayıt anahtarları", Object.keys(localStorage).filter(k => k.indexOf("kor-tunel") === 0 && ["kor-tunel-v1", "kor-tunel-cekim-v1", "kor-tunel-dil", "kor-tunel-v1-bozuk"].indexOf(k) < 0).length === 0, Object.keys(localStorage).filter(k => k.indexOf("kor-tunel") === 0).join());
    // alıştırma tüneli: önce dokunma = hazırım, sonra tam isabet; ardından bölüm 1
    I._test.saat(() => 0); I._test.okumaGec();
    const hz = I._test.hedefZamanlari(); I._test.ilerle(hz[0].t - 50); I._test.dokunAt(hz[0].t); I._test.gercekSaat();
    await sekme(() => I._test.durum().mod === "bolum", 2500);
    T("UI alıştırma: tam isabet → bölüm 1 başlar, öğretici görüldü işaretlenir", I._test.durum().mod === "bolum" && I._test.durum().no === 1 && kayit() && kayit().gorulen.ogr === 1, JSON.stringify(I._test.durum()));
    kapat(o);

    // --- 2) menü ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    T("UI menü: Oyna, Sonsuz, Nasıl, Demo, Ayarlar düğmeleri", ["oyna", "sonsuz", "nasil", "demo", "ayar"].every(a => d.querySelector('#katman [data-a="' + a + '"]')));
    T("UI menü: çekirdek düğmeleri (günlük/harita/albüm/rozet/süs/bilgi/öğretmen/sandık)", d.querySelectorAll("#ck-yer > *").length >= 8, d.querySelectorAll("#ck-yer > *").length);
    let kutu = [...d.querySelectorAll("#katman button, #katman a")].map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
    T("UI menü: bütün düğmeler ≥44 px yükseklik (375 px)", kutu.length > 4 && kutu.every(r => r.height >= 43.5), JSON.stringify(kutu.filter(r => r.height < 43.5).map(r => [Math.round(r.width), Math.round(r.height)])));
    T("UI menü: yatay taşma yok (375)", d.documentElement.scrollWidth <= w.innerWidth, d.documentElement.scrollWidth + ">" + w.innerWidth);
    T("UI menü: sonsuz kip kilitli (bölüm < 11)", d.querySelector('[data-a="sonsuz"]').getAttribute("aria-disabled") === "true");
    kapat(o);

    // --- 3) tur KAZAN ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    tikla(d, '[data-a="oyna"]'); await bekle(250);
    let du = I._test.durum();
    T("UI Oyna → bölüm 1 turu başladı (faz oyun, mod bolum, 8 tünel, can ≥3)", du.faz === "oyun" && du.mod === "bolum" && du.no === 1 && du.can >= 3 && I._test.K().tuneller.length === 8, JSON.stringify(du));
    T("UI oyun: dokun düğmesi ve tuval görünür, ≥44 px", (() => { const r = d.getElementById("b-dokun").getBoundingClientRect(), c = d.getElementById("tuval").getBoundingClientRect(); return r.height >= 43.5 && c.width > 200 && c.height > 40; })());
    T("UI oyun: yatay taşma yok", d.documentElement.scrollWidth <= w.innerWidth);
    await oyna(w);
    await sekme(() => I.faz() === "sonuc", 4000);
    du = I._test.durum();
    T("UI tur kazanıldı: sonuç paneli, bitti=tamam", I.faz() === "sonuc" && du.bitti === "tamam", JSON.stringify(du));
    let sk = kayit();
    T("UI kazanma kaydı: max=2, 3 yıldız, rekor/istatistik güncel", sk && sk.max === 2 && sk.y["1"] === 3 && sk.ist.bolum >= 1 && sk.ist.tunel >= 8 && sk.enSeri >= 8, JSON.stringify(sk && { max: sk.max, y: sk.y, ist: sk.ist, enSeri: sk.enSeri }));
    T("UI sonuç: Sonraki ▶ düğmesi ve Menü düğmesi var, yatay taşma yok", !!d.querySelector('[data-a="sonraki"]') && !!d.querySelector('[data-a="menuyeDon"]') && d.documentElement.scrollWidth <= w.innerWidth);
    tikla(d, '[data-a="sonraki"]'); await sekme(() => I._test.durum().faz === "oyun" || I.faz() === "kart", 2500);
    T("UI Sonraki → bölüm 2 başladı", I._test.durum().no === 2 && I._test.durum().mod === "bolum" || I.faz() === "kart", JSON.stringify(I._test.durum()));
    kapat(o);

    // --- 4) tur KAYBET ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    tikla(d, '[data-a="oyna"]'); await bekle(250);
    await oyna(w, "kacir");
    await sekme(() => I.faz() === "sonuc", 4000);
    du = I._test.durum(); sk = kayit();
    T("UI tur kaybedildi: sonuç paneli, bitti=kayip, can 0", I.faz() === "sonuc" && du.bitti === "kayip" && du.can === 0, JSON.stringify(du));
    T("UI kayıp kaydı: bölüm ilerlemedi, hata yok", sk && sk.max === 1 && !sk.y["1"] && o.hata.length === 0, JSON.stringify(sk && { max: sk.max, y: sk.y }) + o.hata.join());
    T("UI kayıp: Tekrar düğmesi var, Sonraki yok", !!d.querySelector('[data-a="tekrarKosu"]') && !d.querySelector('[data-a="sonraki"]'));
    tikla(d, '[data-a="tekrarKosu"]'); await sekme(() => I._test.durum().faz === "oyun", 2500);
    T("UI Tekrar → yeni tur (aynı bölüm, can dolu)", I._test.durum().faz === "oyun" && I._test.durum().no === 1 && I._test.durum().can >= 3 && I._test.durum().n === 0, JSON.stringify(I._test.durum()));
    kapat(o);

    // --- 5) günlük bulmaca (çekirdek penceresinden) ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    G(w, "Cekicilik").ac("gunluk"); await bekle(300);
    const oynaDugme = [...d.querySelectorAll("button")].find(b => /^▶/.test(b.textContent.trim()) && b.classList.contains("ck-birincil"));
    T("UI günlük paneli açıldı, ▶ düğmesi var", !!oynaDugme);
    if (oynaDugme) oynaDugme.click(); await sekme(() => I.faz() === "kart" || I._test.durum().mod === "gunluk", 3000);
    const kartVardi = I.faz() === "kart"; await kartGec(w); await sekme(() => I._test.durum().mod === "gunluk", 3000);
    du = I._test.durum();
    T("UI günlük: tur 10 tünelli, can yok (kavram kartı sonrası)", du.mod === "gunluk" && I._test.K().tuneller.length === KT.GUNLUK_TUNEL && !I._test.K().canVar, JSON.stringify(du));
    const gunAnahtar = I._test.K().gunluk;
    await oyna(w); await sekme(() => I.faz() === "sonuc", 4000);
    const gs = G(w, "Cekicilik").gunlukSonuc(gunAnahtar); sk = kayit();
    T("UI günlük bitti: sonuç var, ilk deneme kaydı bitti", I._test.durum().bitti === "tamam" && !!gs && sk.gunIlk[gunAnahtar] && sk.gunIlk[gunAnahtar].d === "bitti", JSON.stringify(sk && sk.gunIlk));
    T("UI günlük sonucu: Paylaş düğmesi var", !!d.querySelector('[data-a="paylas"]'));
    kapat(o);
    // aynı gün ikinci oynayış ilk deneme kaydını değiştirmez
    o = await ac(""); w = o.w; d = w.document; I = w.KTIC; const once = JSON.stringify(kayit().gunIlk);
    I.basla({ mod: "gunluk", no: 14, tohum: G(w, "Cekicilik").gunlukBilgi().tohum, gunluk: gunAnahtar }); await bekle(200);
    await oyna(w, "kacir"); await sekme(() => I.faz() === "sonuc", 4000);
    T("UI günlük: ikinci oynayış ilk denemeyi bozmaz", JSON.stringify(kayit().gunIlk) === once, once + " → " + JSON.stringify(kayit().gunIlk));
    kapat(o);

    // --- 6) kayıttan devam ---
    kur({ max: 7, y: { "1": 3, "2": 2, "3": 3, "4": 1, "5": 3, "6": 2 }, enSeri: 9 }); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    const oy = d.querySelector('[data-a="oyna"]');
    T("UI kayıttan devam: menü düğmesinde 7. bölüm yazar, ilerleme özeti 6/120", oy && /7/.test(oy.textContent) && /6/.test(d.querySelector(".ozet").textContent), oy && oy.textContent);
    tikla(d, '[data-a="oyna"]'); await sekme(() => I._test.durum().faz === "oyun" || I.faz() === "kart", 2500);
    T("UI kayıttan devam: bölüm 7 başlar, kayıt korunur", (I._test.durum().no === 7 || I.faz() === "kart") && kayit().max === 7 && kayit().y["3"] === 3, JSON.stringify(I._test.durum()));
    kapat(o);
    // bozuk kayıt: oyun açılır, ham veri silinmez
    temizle(); localStorage.setItem("kor-tunel-v1", "{bozuk json"); localStorage.setItem("kor-tunel-dil", "tr");
    o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    T("UI bozuk kayıt: oyun yine de açılır, hata yok", !!d.querySelector("#katman button, #b-dokun") && o.hata.length === 0, o.hata.join());
    I.kaydet(); await bekle(100);
    const hamKalan = localStorage.getItem("kor-tunel-v1-bozuk") === "{bozuk json" || localStorage.getItem("kor-tunel-v1") === "{bozuk json";
    T("UI bozuk kayıt: ham metin yedekte, veri silinmedi", hamKalan, localStorage.getItem("kor-tunel-v1-bozuk") + "|" + localStorage.getItem("kor-tunel-v1"));
    kapat(o);
    // ileri sürüm kaydı kaybolmaz
    kur({ v: 9, gelecek: { a: 1 }, max: 5 }); o = await ac(""); w = o.w; I = w.KTIC; I.kaydet(); await bekle(100);
    T("UI ileri sürüm kaydı: bilinmeyen alan korunur", kayit() && kayit().v === 9 && kayit().gelecek && kayit().gelecek.a === 1 && kayit().max === 5, JSON.stringify(kayit()).slice(0, 120));
    kapat(o);

    // --- 7) ayarlar, kalibrasyon ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    tikla(d, '[data-a="ayar"]'); await bekle(150);
    T("UI ayarlar: ses, titreşim, etiket, zamanlama, erişim, dil düğmeleri (16 dil)", ["ses", "tit", "etiket", "kalibrasyon", "erisim", "menuyeDon"].every(a => d.querySelector('[data-a="' + a + '"]')) && d.querySelectorAll('[data-a="dilSec"]').length === 16);
    const ses0 = I.S().ay.ses; tikla(d, '[data-a="ses"]'); await bekle(100);
    T("UI ayar: ses kapatılır, kayda yazılır, panel yenilenir", kayit().ay.ses === (ses0 ? 0 : 1) && d.querySelector('[data-a="ses"]').getAttribute("aria-checked") === (ses0 ? "false" : "true"));
    tikla(d, '[data-a="tit"]'); await bekle(100);
    T("UI ayar: titreşim kapatılır, kayda yazılır", kayit().ay.tit === 0);
    tikla(d, '[data-a="etiket"]'); await bekle(100);
    T("UI ayar: vuruş etiketi açılır", kayit().ay.etiket === 1);
    tikla(d, '[data-a="kalibrasyon"]'); await bekle(250);
    T("UI kalibrasyon açılır (dokun düğmesi + ± düğmeleri)", I.faz() === "kalibrasyon" && !!d.getElementById("kal-dokun"));
    I._test.kalDokun(0); I._test.kalDokun(0); I._test.kalDokun(0);
    tikla(d, '[data-a="kalArtir"]'); tikla(d, '[data-a="kalKaydet"]'); await bekle(250);
    T("UI kalibrasyon kaydı: kaydırma ±120 sınırında tam sayı", Number.isInteger(kayit().ay.kaydirma) && Math.abs(kayit().ay.kaydirma) <= 120 && kayit().ay.kayKaynak === "elle", JSON.stringify(kayit().ay));
    tikla(d, '[data-a="menuyeDon"]'); await bekle(150);
    T("UI ayarlardan menüye dönüş", I.faz() === "menu" && !!d.querySelector('[data-a="oyna"]'));
    kapat(o);
    // ayarlar yeniden açılışta korunur
    o = await ac(""); w = o.w; T("UI ayarlar yeniden açılışta korunur", w.KTIC.S().ay.ses === (ses0 ? 0 : 1) && w.KTIC.S().ay.tit === 0 && w.KTIC.S().ay.etiket === 1); kapat(o);

    // --- 8) duraklat / devam ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    tikla(d, '[data-a="oyna"]'); await bekle(250);
    d.getElementById("b-dur").click(); await bekle(150);
    T("UI duraklat paneli: devam + menü", I.faz() === "dur" && !!d.querySelector('[data-a="devamEt"]') && !!d.querySelector('[data-a="kosuMenu"]'));
    tikla(d, '[data-a="devamEt"]'); await bekle(150);
    T("UI devam: oyuna dönülür", I.faz() === "oyun");
    d.getElementById("b-dur").click(); await bekle(100); tikla(d, '[data-a="kosuMenu"]'); await bekle(200);
    T("UI duraklatıp menüye dön (bölüm 1'de onay yok)", I.faz() === "menu");
    kapat(o);

    // --- 9) öğretici ve demo ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    tikla(d, '[data-a="nasil"]'); await bekle(200);
    let adim = 1, tamam = !!d.querySelector('[data-n="ileri"]');
    while (d.querySelector('[data-n="ileri"]') && adim < 20) { d.querySelector('[data-n="ileri"]').click(); adim++; await bekle(60); }
    T("UI öğretici: 7 adım, son adımda Bitir + Demo", tamam && adim === 7 && !!d.querySelector('[data-n="bitir"]') && !!d.querySelector('[data-n="demo"]'), "adım=" + adim);
    T("UI öğretici: her adımda resim + başlık + metin dolu", (() => { const b = d.getElementById("n-b"); return b && b.textContent.trim().length > 2 && d.querySelector(".ad-metin").textContent.trim().length > 10 && d.getElementById("n-resim").children.length > 0; })());
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); await bekle(60);
    T("UI öğretici: klavye oku geri gider", !d.querySelector('[data-n="bitir"]') && !!d.querySelector('[data-n="ileri"]'));
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await bekle(120);
    T("UI öğretici: Esc kapatır, menü + öğretici görüldü", I.faz() === "menu" && kayit().gorulen.ogr === 1);
    // örnek oynama: sonuna kadar (gerçek zaman ≈ 17 sn) ve atla
    tikla(d, '[data-a="demo"]'); await bekle(300);
    T("UI demo başladı: tuval, altyazı, atla düğmesi", !!d.getElementById("demo-kap") && !!d.getElementById("d-tuval") && !!d.getElementById("demo-atla") && d.body.classList.contains("demoda"));
    d.getElementById("demo-atla").click(); await bekle(200);
    T("UI demo atlanır → menü, demo kapsayıcısı kalkar, oyun kaydı değişmez", I.faz() === "menu" && !d.getElementById("demo-kap") && kayit().max === 1 && Object.keys(kayit().y).length === 0);
    tikla(d, '[data-a="demo"]'); await bekle(300);
    const demoBitti = await sekme(() => d.querySelector('[data-n="dOyna"]'), 30000);
    T("UI demo kendi kendine sonuna kadar oynar (sonuç paneli: Şimdi oyna / Tekrar / Menü)", demoBitti && !!d.querySelector('[data-n="dTekrar"]') && !!d.querySelector('[data-n="dMenu"]'));
    T("UI demo: oyuncunun kaydı/puanı değişmedi", kayit().max === 1 && kayit().ist.tunel === 0);
    tikla(d, '[data-n="dOyna"]'); await sekme(() => I._test.durum().faz === "oyun", 2500);
    T("UI demo → Şimdi oyna: gerçek tur başlar", I._test.durum().faz === "oyun" && I._test.durum().mod === "bolum" && !d.body.classList.contains("demoda"));
    kapat(o);

    // --- 10) dil değişimi (16 dil, menü + ayar + oyun + sonuç) ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.KTIC;
    const anahtarGibi = s => /(^|[\s(])(menu|ay|ogr|sonuc|oyun|duraklat|demo|kal|yeni|balon|cek|zemin|acikla|ilk|birim|rozetAd|rozetAlt)\.[A-Za-z0-9.]{2,}/.test(s);
    tikla(d, '[data-a="ayar"]'); await bekle(150);
    let dilKotu = [];
    for (const k of KODLAR) {
      d.querySelector('[data-a="dilSec"][data-v="' + k + '"]').click(); await bekle(80);
      const rtl = k === "ar", panelMetin = d.getElementById("katman").innerText;
      if (G(w, "KTDil").kod() !== k || localStorage.getItem("kor-tunel-dil") !== k) dilKotu.push(k + ":kod/kayıt");
      if (d.documentElement.lang !== k) dilKotu.push(k + ":html lang=" + d.documentElement.lang);
      if ((d.documentElement.dir === "rtl") !== rtl) dilKotu.push(k + ":dir=" + d.documentElement.dir);
      if (anahtarGibi(panelMetin)) dilKotu.push(k + ":çevrilmemiş anahtar görünüyor");
      const mb = d.querySelector('[data-a="menuyeDon"]'); if (!mb || mb.textContent.trim() !== G(w, "KTDil").t("tamam", null, k)) dilKotu.push(k + ":Tamam düğmesi");
      if (d.documentElement.scrollWidth > w.innerWidth) dilKotu.push(k + ":yatay taşma ayar");
    }
    T("UI dil değişimi: 16 dilin hepsinde kod, kayıt, lang, dir, anahtar sızıntısı, taşma", dilKotu.length === 0, dilKotu.join(" | "));
    // her dilde menü + oyun içi metinler anahtar sızdırmaz; ana sayfa düğmesi çevrilir
    let dilKotu2 = [];
    for (const k of KODLAR) {
      I.dil(k); I.menu(); await bekle(60);
      const m = d.getElementById("katman").innerText + " " + d.getElementById("b-ana-ad").textContent;
      if (anahtarGibi(m)) dilKotu2.push(k + ":menü"); if (d.documentElement.scrollWidth > w.innerWidth) dilKotu2.push(k + ":menü taşma");
      if (d.getElementById("b-ana-ad").textContent.trim() === "") dilKotu2.push(k + ":ana düğme boş");
    }
    T("UI 16 dil menüsü: anahtar sızıntısı ve taşma yok", dilKotu2.length === 0, dilKotu2.join(" | "));
    I.dil("de"); I.basla({ mod: "bolum", no: 1 }); await bekle(250);
    T("UI dil oyun içinde: dokun düğmesi çevrilmiş (de)", d.getElementById("b-dokun").textContent.trim() === G(w, "KTDil").t("oyun.hazir", null, "de"), d.getElementById("b-dokun").textContent);
    I.dil("ja"); await bekle(100);
    T("UI oyun sırasında dil değişimi çökertmez, HUD dolu", o.hata.length === 0 && d.getElementById("l-tunel").textContent.trim().length > 0, o.hata.join());
    kapat(o);
    // dil kalıcı: yeniden açılışta
    o = await ac(""); T("UI dil seçimi yeniden açılışta korunur", G(o.w, "KTDil").kod() === "ja" && o.w.document.documentElement.lang === "ja", G(o.w, "KTDil").kod()); kapat(o);
    // 320 px: menü ve oyun taşmaz
    kur({}, "ru"); o = await ac("", 320); w = o.w; d = w.document; I = w.KTIC;
    kutu = [...d.querySelectorAll("#katman button")].map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
    T("UI 320 px (ru) menü: taşma yok, düğmeler ≥44 px", d.documentElement.scrollWidth <= 320 && kutu.every(r => r.height >= 43.5 && r.right <= 320.5), d.documentElement.scrollWidth + " " + JSON.stringify(kutu.filter(r => r.height < 43.5 || r.right > 320.5).map(r => [Math.round(r.width), Math.round(r.height)])));
    tikla(d, '[data-a="oyna"]'); await bekle(300);
    T("UI 320 px oyun: taşma yok, tuval sığar", d.documentElement.scrollWidth <= 320 && d.getElementById("tuval").getBoundingClientRect().right <= 320.5);
    kapat(o);
    // ?bolum= bağlantısı menüyü açar (kayıtsız oyuncu öğretici akışına zorlanmaz)
    kur(); o = await ac("?bolum=1"); T("UI ?bolum= bağlantısı: çökmez", o.hata.length === 0 && (o.w.KTIC.faz() === "oyun" || o.w.KTIC.faz() === "menu" || o.w.KTIC.faz() === "kart"), o.w.KTIC.faz() + o.hata.join()); kapat(o);
  }
})();
