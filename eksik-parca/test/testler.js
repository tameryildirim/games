"use strict";
// Eksik Parça · tarayıcı testleri. Saf mantık doğrudan, arayüz gizli iframe'de sınanır. "eksik-parca*" anahtarları başta yedeklenir, sonda geri yüklenir.
// Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const yaz = (s, k) => { satirlar.push((k ? "✗ " : "✓ ") + s); };
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; yaz(ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); yaz(ad + (ayrinti ? "  → " + ayrinti : ""), 1); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const EP = window.EP, Ciz = window.EPCiz, CK = (typeof Cekicilik !== "undefined" ? Cekicilik : null), DEMO = window.EPDEMO;
  const NIT = ["renk", "sekil", "boyut", "adet", "doku"];
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];

  // ---- yedek ----
  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("eksik-parca") === 0) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(k => k.indexOf("eksik-parca") === 0).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };

  // ---- mantik.js'i HİÇ çağırmayan bağımsız çözücü: yalnız eşit/farklı karşılaştırması ----
  const f3 = (a, b, c) => a !== b && a !== c && b !== c;
  const sabitMi = (a, b, c) => a === b && b === c;
  function saglar(g, tur) {
    const sat = i => g[i], sut = i => [g[0][i], g[1][i], g[2][i]];
    const SS = i => sabitMi(...sat(i)), SF = i => f3(...sat(i)), CS = i => sabitMi(...sut(i)), CF = i => f3(...sut(i));
    if (tur === "sabit") return g.every(s => s.every(v => v === g[0][0]));
    if (tur === "satir") return SS(0) && SS(1) && SS(2) && f3(g[0][0], g[1][0], g[2][0]);
    if (tur === "sutun") return CS(0) && CS(1) && CS(2) && f3(g[0][0], g[0][1], g[0][2]);
    if (tur === "latin") return [0, 1, 2].every(i => SF(i) && CF(i));
    if (tur === "setSatir") return [0, 1, 2].every(i => SS(i) || SF(i));
    if (tur === "setSutun") return [0, 1, 2].every(i => CS(i) || CF(i));
    return false;
  }
  const ozGrid = (d, n) => d.grid.map(s => s.map(h => (h ? h[n] : null)));
  const izinOf = d => ["sabit"].concat((d.izin || []).filter(x => x !== "sabit"));
  function gecerliSecenek(d, s) {   // her özellikte, (2,2)'ye konunca izinli türlerden biri sağlanıyor mu
    return NIT.every(n => { const g = ozGrid(d, n); g[2][2] = s[n]; return izinOf(d).some(t => saglar(g, t)); });
  }
  function tamamlamaKume(d, n) {
    const g0 = ozGrid(d, n), gor = []; g0.forEach((s, r) => s.forEach((v, c) => { if (!(r === 2 && c === 2) && gor.indexOf(v) < 0) gor.push(v); }));
    return gor.filter(v => { const g = ozGrid(d, n); g[2][2] = v; return izinOf(d).some(t => saglar(g, t)); });
  }
  const hAnah = h => NIT.map(n => h[n]).join("");
  const farkSay = (a, b) => NIT.filter(n => a[n] !== b[n]).length;
  function desenKontrol(d, ad) {   // bağımsız kapılar; ilk hatayı döndürür ("" = temiz)
    const dv = EP.dogrula(d); if (!dv.tamam) return ad + " dogrula: " + dv.hatalar.join("; ");
    const gec = d.secenek.map((s, i) => gecerliSecenek(d, s) ? i : -1).filter(i => i >= 0);
    if (gec.length !== 1 || gec[0] !== d.dogru) return ad + " bağımsız çözücü geçerli seçenekler=" + JSON.stringify(gec) + " dogru=" + d.dogru;
    for (const n of NIT) {
      const C = tamamlamaKume(d, n); if (C.length !== 1 || C[0] !== d.hedef[n]) return ad + " G2 " + n + " " + JSON.stringify(C);
      if (ozGrid(d, n).flat().indexOf(d.hedef[n]) < 0) return ad + " G1 " + n;
    }
    if (new Set(d.secenek.map(hAnah)).size !== 4) return ad + " seçenekler ayrık değil";
    let dolu = 0; d.grid.forEach((s, r) => s.forEach((h, c) => { if (h) dolu++; else if (!(r === 2 && c === 2)) dolu = -99; }));
    if (dolu !== 8 || d.grid[2][2] !== null) return ad + " ızgara dolu/boş yapısı";
    if (d.k >= 2 && (hAnah(d.grid[2][1]) === hAnah(d.hedef) || hAnah(d.grid[1][2]) === hAnah(d.hedef))) return ad + " G3 komşu kopyası";
    return "";
  }
  const YENI = {
    satir: d => NIT.some(n => d.kural[n].tur === "satir"), sutun: d => NIT.some(n => d.kural[n].tur === "sutun"), latin: d => NIT.some(n => d.kural[n].tur === "latin"),
    iki: d => { const t = NIT.map(n => d.kural[n].tur).filter(x => x !== "sabit"); return t.length === 2 && t[0] !== t[1]; }, doku: d => d.kural.doku.tur !== "sabit",
    set: d => NIT.some(n => d.kural[n].tur === "setSatir"), uc: d => d.k === 3, setSutun: d => NIT.some(n => d.kural[n].tur === "setSutun"), ince: d => d.ince >= 2, dort: d => d.k === 4
  };

  // =========================================================== SAF TESTLER
  function saf() {
    // ---- T1 tohum / rng ----
    let tohumFark = 0;
    for (let i = 0; i < 40; i++) { const s = "eksik-parca|" + i + "|" + "x".repeat(i % 7) + "ğüş"; if (EP.tohumla(s) !== CK.saf.tohum(s)) tohumFark++; }
    T("T1 tohumla 40 dizgide çekirdekle birebir", tohumFark === 0, tohumFark + " fark");
    { const a = EP.rng(12345), b = EP.rng(12345); let tam = true, aralik = true; for (let i = 0; i < 100; i++) { const x = a(), y = b(); if (x !== y) tam = false; if (!(x >= 0 && x < 1)) aralik = false; }
      T("T1 rng belirlenimci ve [0,1)", tam && aralik); T("T1 karma belirlenimci ve argümana duyarlı", EP.karma(3, 4) === EP.karma(3, 4) && EP.karma(3, 4) !== EP.karma(3, 5) && EP.karma(3, 4) !== EP.karma(9, 4)); }
    // ---- T2 profil ----
    const SS = ["satir", "sutun"], SSL = ["satir", "sutun", "latin"], SSLS = ["satir", "sutun", "latin", "setSatir"], H = ["satir", "sutun", "latin", "setSatir", "setSutun"];
    const TABLO = [[1, ["sekil", "renk"], ["satir"], 4, 0], [1, ["renk", "sekil", "boyut"], SS, 3, 0], [1, ["renk", "sekil", "boyut", "adet"], SSL, 3, 0],
      [2, ["renk", "sekil"], SS, 3, 0], [2, ["renk", "sekil", "boyut", "adet"], SSL, 3, 1], [2, NIT, SSL, 2, 1], [2, NIT, SSLS, 2, 1], [3, NIT, SSLS, 2, 1], [3, NIT, H, 2, 2], [3, NIT, H, 1, 2], [4, NIT, H, 2, 2], [4, NIT, H, 1, 3]];
    let p2 = "";
    for (let no = 1; no <= 120; no++) {
      const p = EP.profil(no);
      if (p.no !== no || p.nit.length < 1 || p.k > 5 || p.k < 1 || !p.turler.every(t => EP.TURLER.indexOf(t) > 0) || p.hedefSn !== 6 + 3 * p.k || p.z !== CK.saf.tabanZ(no)) p2 += " geçersiz" + no;
      if (no <= 48) {
        const b = TABLO[Math.floor((no - 1) / 4)];
        if (p.k !== b[0] || !esit(p.nit.slice().sort(), b[1].slice().sort()) || !esit(p.turler, b[2]) || p.minFark !== b[3] || p.ince !== b[4]) p2 += " tablo" + no;
      } else {
        const d = (no - 1) % 10, k0 = no <= 72 ? 3 : no <= 96 ? 4 : 5, k = Math.max(3, Math.min(5, k0 + (d === 9 ? 1 : 0) - (d === 0 ? 1 : 0)));
        if (p.k !== k || p.ince !== (d === 0 ? 1 : d === 9 ? 3 : 2) || p.minFark !== 1 || p.yeni !== null || p.nit.length !== 5 || p.turler.length !== 5) p2 += " formul" + no;
      }
    }
    T("T2 profil 1–120 geçerli + tablo + formül", p2 === "", p2.slice(0, 200));
    const yeniler = []; for (let no = 1; no <= 120; no++) if (EP.profil(no).yeni) yeniler.push(no);
    T("T2 yeni yalnız 10 numarada", esit(yeniler, [1, 5, 9, 13, 21, 25, 29, 33, 37, 41]), JSON.stringify(yeniler));
    T("T2 profil(500)=profil(120), profil(0)/NaN/-5 = 1", esit(EP.profil(500), EP.profil(120)) && EP.profil(0).no === 1 && EP.profil("abc").no === 1 && EP.profil(-5).no === 1);

    // ---- T3 / T4 / T5 / T6 / T7 ----
    const g0 = EP.istatistik.geriDonus, t0 = performance.now();
    let det = 0, c4 = "", c5 = "", c6 = "", n4 = 0, denemeTop = 0, denemeMax = 0, uretilen = 0; const konum = [0, 0, 0, 0], kume = new Set();
    for (let no = 1; no <= 120; no++) {
      const p = EP.profil(no);
      for (let s = 1; s <= 40; s++) {
        const tohum = EP.karma(no * 1009, s), i5 = s % 5, d = EP.desenUret(p, tohum, { i: i5 }), d2 = EP.desenUret(p, tohum, { i: i5 });
        uretilen++; denemeTop += d.deneme; denemeMax = Math.max(denemeMax, d.deneme);
        if (JSON.stringify(d) !== JSON.stringify(d2)) det++;
        const h = desenKontrol(d, "no" + no + "/t" + s); if (h && c4.length < 600) c4 += h + " | "; n4++;
        konum[d.dogru]++;
        const aktif = NIT.filter(n => d.kural[n].tur !== "sabit");
        if (aktif.length !== Math.min(p.k, p.nit.length) || !aktif.every(n => p.nit.indexOf(n) >= 0) || d.k !== aktif.length) c5 += " aktif" + no + "/" + s;
        if (p.k >= 2 && p.turler.length >= 2 && new Set(aktif.map(n => d.kural[n].tur)).size < 2) c5 += " ayniTur" + no + "/" + s;
        const inceN = Math.max(0, Math.min(3, p.ince + (i5 === 4 ? 1 : 0)));
        const yanlis = d.secenek.filter((x, i) => i !== d.dogru), tek = yanlis.filter(y => farkSay(y, d.hedef) === 1);
        if (tek.length < inceN) c6 += " ince" + no + "/" + s + "(" + tek.length + "<" + inceN + ")";
        yanlis.forEach(y => { const f = farkSay(y, d.hedef); if (f < p.minFark && !(f === 1 && d.kural[NIT.find(n => y[n] !== d.hedef[n])].tur !== "sabit")) c6 += " minFark" + no + "/" + s; });
      }
      const bd = EP.bolumDesenleri(no); kume.add(JSON.stringify(bd));
      if (JSON.stringify(bd) !== JSON.stringify(EP.bolumDesenleri(no))) det++;
      if (p.yeni) bd.forEach((d, i) => { if (!YENI[p.yeni](d)) c5 += " yeni(" + p.yeni + ")@" + no + "/" + i; });
      bd.forEach((d, i) => { const h = desenKontrol(d, "bolum" + no + "/" + i); if (h && c4.length < 900) c4 += h + " | "; });
    }
    T("T3 determinizm: 4800 desen + 120 bölüm iki üretimde eşit", det === 0, det + " fark");
    T("T3 120 bölüm = 120 farklı desen kümesi", kume.size === 120, kume.size + "/120");
    T("T4 çözülebilirlik: " + n4 + " desen + 600 bölüm deseni (dogrula + bağımsız çözücü + G1–G3)", c4 === "", c4);
    T("T5 yapı: aktif sayısı, tür çeşitliliği, yeni kavram 5/5", c5 === "", c5.slice(0, 300));
    T("T6 seçenekler: minFark + ince sayısı", c6 === "", c6.slice(0, 300));
    const toplamK = konum.reduce((a, b) => a + b, 0);
    T("T6 doğru konumu her dizinde %20–%30", konum.every(x => x / toplamK >= .2 && x / toplamK <= .3), JSON.stringify(konum));
    // günlük + sonsuz
    let g4 = ""; const gb = {}; const BANT = [75, 12, 28, 45, 62, 85, 105];
    for (let i = 0; i < 400; i++) {
      const k = CK.saf.gunEkle("2026-01-01", i), b = CK.saf.gunlukBilgi("eksik-parca", k, BANT), ds = EP.gunlukDesenleri(b.tohum, b.no);
      if (!esit(ds, EP.gunlukDesenleri(b.tohum, b.no))) g4 += " gun-belirlenimci:" + k;
      ds.forEach((d, j) => { if (i % 4 === 0 || j === 0) { const h = desenKontrol(d, "gun" + k + "/" + j); if (h && g4.length < 400) g4 += h + " | "; } });
      const a = JSON.stringify(ds); gb[a] = (gb[a] || 0) + 1;
    }
    T("T9 günlük: 400 gün belirlenimci + çözülebilir", g4 === "", g4);
    T("T9 günlük: aynı küme oranı < %5", 400 - Object.keys(gb).length < 20, (400 - Object.keys(gb).length) + " tekrar");
    let s4 = "";
    for (let bas = 1; bas <= 4; bas++) for (let n = 0; n < 500; n++) { if (n % 3 === 0 || n > 70) { const h = desenKontrol(EP.sonsuzDesen(bas * 7919, n), "sonsuz" + bas + "/" + n); if (h && s4.length < 400) s4 += h + " | "; } }
    T("T4 sonsuz: ~2700 desen (n<500) çözülebilir", s4 === "", s4);
    T("T9 sonsuz: belirlenimci; n≥80 döngüsü 100–120", esit(EP.sonsuzDesen(5, 10), EP.sonsuzDesen(5, 10)) && !esit(EP.sonsuzDesen(5, 10), EP.sonsuzDesen(5, 11)) && EP.sonsuzDesen(5, 100).no >= 100 && EP.sonsuzDesen(5, 79).no >= 100);
    for (let i = 0; uretilen < 12000; i++) { const d = EP.desenUret(EP.profil(1 + (i * 7) % 120), EP.karma(i, 77), { i: i % 5 }); denemeTop += d.deneme; denemeMax = Math.max(denemeMax, d.deneme); uretilen++; }
    const sure = performance.now() - t0;
    T("T7 geriDonus === 0 (" + uretilen + " desen)", EP.istatistik.geriDonus - g0 === 0, "geriDonus=" + (EP.istatistik.geriDonus - g0));
    T("T7 ortalama deneme < 6, en yüksek < 200", denemeTop / uretilen < 6 && denemeMax < 200, "ort=" + (denemeTop / uretilen).toFixed(2) + " maks=" + denemeMax);
    T("T7 toplam süre < 60 sn", sure < 60000, Math.round(sure) + " ms");
    T("T7 yedekDesen geçerli ve çözülebilir", [1, 30].every(no => { const d = EP.yedekDesen(EP.profil(no)); return EP.dogrula(d).tamam && desenKontrol(d, "yedek") === ""; }));
    T("T7 dogrula bozuk deseni yakalar", (() => {
      const d = JSON.parse(JSON.stringify(EP.bolumDesenleri(30)[0])); d.dogru = (d.dogru + 1) % 4; const x = !EP.dogrula(d).tamam;
      const e = JSON.parse(JSON.stringify(EP.bolumDesenleri(30)[0])); e.secenek[(e.dogru + 1) % 4] = JSON.parse(JSON.stringify(e.hedef));
      return x && !EP.dogrula(e).tamam && !EP.dogrula(null).tamam && !EP.dogrula({}).tamam; })());
    // ---- T8 skor ve durum makinesi ----
    const zt = [0, 1, 2, 3, 5, 6, 8, 9, 11, 12, 30].map(EP.carpan).join();
    T("T8 carpan tablosu", zt === "1,1,1,2,2,3,3,4,4,5,5", zt);
    T("T8 puanHesapla örnekleri", EP.puanHesapla({ k: 1, zincir: 1, sn: 1 }) === 150 && EP.puanHesapla({ k: 3, zincir: 9, sn: 20 }) === 560 && EP.puanHesapla({ k: 1, zincir: 1, sn: 1, ipucu: true }) === 75 && EP.puanHesapla({ k: 1, zincir: 1, sn: 7 }) === 125 && EP.puanHesapla({ k: 1, zincir: 1, sn: 500 }) === 100 && EP.puanHesapla({ k: 1, zincir: 12, sn: 1 }) === 750);
    T("T8 hizBonus sınırları", EP.hizBonus(0) === 50 && EP.hizBonus(2) === 50 && EP.hizBonus(7) === 25 && EP.hizBonus(12) === 0 && EP.hizBonus(99) === 0);
    T("T8 yildizHesapla", EP.yildizHesapla(0, 0) === 3 && EP.yildizHesapla(1, 0) === 2 && EP.yildizHesapla(2, 0) === 1 && EP.yildizHesapla(0, 1) === 2 && EP.yildizHesapla(2, 1) === 1 && EP.yildizHesapla(3, 0) === 0);
    { const K = EP.kosuYeni({ mod: "bolum", no: 1 }); let son; for (let i = 0; i < 5; i++) son = EP.cevapla(K, K.desen.dogru, 1.5);
      T("T8 5 doğru → tamam, yıldız 3, can 3, enZincir 5", K.bitti === "tamam" && K.yildiz === 3 && K.can === 3 && K.enZincir === 5 && son.bitti === "tamam" && K.dogruSayisi === 5, JSON.stringify({ b: K.bitti, y: K.yildiz, c: K.can }));
      T("T8 bitmiş koşuya cevap verilmez", EP.cevapla(K, 0, 1) === null); }
    { const K = EP.kosuYeni({ mod: "bolum", no: 3 }); const yanlisIdx = () => [0, 1, 2, 3].find(i => i !== K.desen.dogru);
      EP.cevapla(K, K.desen.dogru, 1); EP.cevapla(K, K.desen.dogru, 1); EP.cevapla(K, K.desen.dogru, 1); const z = K.zincir;
      const r = EP.cevapla(K, yanlisIdx(), 1);
      T("T8 yanlış: can−1, zincir 0, enZincir korunur, puan 0", z === 3 && r.dogru === false && r.puan === 0 && K.can === 2 && K.zincir === 0 && K.enZincir === 3 && K.hata === 1);
      EP.cevapla(K, yanlisIdx(), 1); T("T8 beşinci desende bölüm biter, 2 hata → 1 yıldız", K.bitti === "tamam" && K.yildiz === 1 && K.can === 1, JSON.stringify({ b: K.bitti, y: K.yildiz, c: K.can })); }
    { const K = EP.kosuYeni({ mod: "bolum", no: 2 }); for (let i = 0; i < 3 && !K.bitti; i++) EP.cevapla(K, [0, 1, 2, 3].find(x => x !== K.desen.dogru), 1);
      T("T8 3 yanlış → kayip", K.bitti === "kayip" && K.can === 0 && K.yildiz === 0, K.bitti); }
    { const K = EP.kosuYeni({ mod: "bolum", no: 4 }); const dg = K.desen.dogru, ok1 = EP.ipucuKullan(K), el = K.elenen.slice(), ok2 = EP.ipucuKullan(K);
      T("T8 ipucu: 2 yanlışı eler, doğruyu asla; ikinci kez yok", ok1 === true && el.length === 2 && el.indexOf(dg) < 0 && ok2 === false && K.ipucu === 1);
      T("T8 elenen seçeneğe cevap verilemez", EP.cevapla(K, el[0], 1) === null && K.can === 3);
      const r = EP.cevapla(K, dg, 1); T("T8 ipuculu doğru: puan yarıya iner; sonraki desende elenen sıfırlanır", r.dogru && r.puan === EP.puanHesapla({ k: EP.profil(4).k, zincir: 1, sn: 1, ipucu: true }) && K.elenen.length === 0);
      const K2 = EP.kosuYeni({ mod: "bolum", no: 4 }); EP.ipucuKullan(K2); for (let i = 0; i < 5; i++) EP.cevapla(K2, K2.desen ? K2.desen.dogru : 0, 1);
      T("T8 ipuculu bölüm yıldızı en çok 2", K2.bitti === "tamam" && K2.yildiz === 2, K2.yildiz); }
    { const K = EP.kosuYeni({ mod: "sonsuz", bas: 42 }); T("T8 sonsuz: ipucu hakkı 2, can 3", K.ipucuHak === 2 && K.can === 3 && !K.bitti);
      for (let i = 0; i < 30; i++) EP.cevapla(K, K.desen.dogru, 1); T("T8 sonsuz: doğrularla bitmez", !K.bitti && K.n === 30);
      for (let i = 0; i < 3; i++) EP.cevapla(K, [0, 1, 2, 3].find(x => x !== K.desen.dogru), 1); T("T8 sonsuz: can 0'da bitti='sonsuz'", K.bitti === "sonsuz"); }
    { const K = EP.kosuYeni({ mod: "gunluk", no: 28, tohum: 123 }); T("T8 günlük koşu: 5 desen", K.desenler.length === 5 && K.mod === "gunluk"); }
    T("T8 geçersiz girdide çökmez", EP.cevapla(null, 0, 1) === null && EP.ipucuKullan(null) === false && EP.cevapla(EP.kosuYeni({}), 9, 1) === null && EP.cevapla(EP.kosuYeni({}), NaN, 1) === null);
    // ---- T10 kayıt ----
    const gecerliKayit = k => k && k.v === 1 && k.max >= 1 && k.max <= 120 && typeof k.y === "object" && k.ay && k.gorulen && k.ist && k.sayac;
    T("T10 kayitTemizle çöp girdi → geçerli varsayılan", [null, undefined, "x", [], {}, 5, true, () => 1].every(x => gecerliKayit(EP.kayitTemizle(x))));
    { const k = EP.kayitTemizle({ max: 9999, y: { "1": 3, "2": 9, "0": 2, "121": 1, "abc": 2, "7": -4, "3": "2" }, rekor: -5, ay: { ses: 7, tit: 0, onay: "x" } });
      T("T10 sınırlar: max≤120, y sınırlı, ay ikili", k.max === 120 && k.y["1"] === 3 && k.y["2"] === 3 && !("0" in k.y) && !("121" in k.y) && !("abc" in k.y) && !("7" in k.y) && k.y["3"] === 2 && k.rekor === 0 && k.ay.ses === 1 && k.ay.tit === 0 && k.ay.onay === 0, JSON.stringify(k)); }
    { const dev = { y: {} }; for (let i = 0; i < 5000; i++) dev.y["k" + i] = 3; for (let i = 0; i < 400; i++) dev.y[String(i)] = 3; dev.rozet = {}; for (let i = 0; i < 500; i++) dev.rozet["r" + i] = 1; dev.x = "a".repeat(5000);
      const k = EP.kayitTemizle(dev); T("T10 dev nesne: y ≤120, rozet ≤60", Object.keys(k.y).length <= 120 && Object.keys(k.rozet).length <= 60); }
    { const k = EP.kayitTemizle(JSON.parse('{"__proto__":{"x":1},"constructor":{"prototype":{"y":2}},"y":{"__proto__":{"z":1}}}'));
      T("T10 prototip kirlenmez", ({}).x === undefined && ({}).y === undefined && ({}).z === undefined && k.x === undefined); }
    { const k = EP.kayitTemizle({ max: 7, y: { "1": 2 }, yeniAlan: { a: 1 } }); T("T10 bilinmeyen alan korunur, ilerleme silinmez", k.yeniAlan && k.yeniAlan.a === 1 && k.max === 7 && k.y["1"] === 2); }
    { const bl = { b1: 1, b2: 1, y_satir: 1, y_setSutun: 1, y_iki: 1 };
      const k = EP.kayitTemizle(JSON.parse(JSON.stringify({ gorulen: { ogr: 1, balon: bl } })));
      T("T10 'Yeni kavram' bayrakları (y_satir, y_setSutun…) kayıttan yüklenince silinmez", k.gorulen.balon.y_satir === 1 && k.gorulen.balon.y_setSutun === 1 && k.gorulen.balon.y_iki === 1 && k.gorulen.balon.b1 === 1, JSON.stringify(k.gorulen.balon));
      const yaz = {}; for (let no = 1; no <= 120; no++) { const y = EP.profil(no).yeni; if (y) yaz["y_" + y] = 1; } ["b1", "b2", "b3", "b4"].forEach(x => { yaz[x] = 1; });
      const k2 = EP.kayitTemizle({ gorulen: { balon: yaz } }); T("T10 oyunun yazdığı tüm balon anahtarları geri yüklenir", Object.keys(yaz).every(x => k2.gorulen.balon[x] === 1), Object.keys(yaz).filter(x => !k2.gorulen.balon[x]).join()); }
    { const k = EP.kayitTemizle({ max: 3 }); T("T10 kısmi/eski kayıt: eksik alanlar varsayılan", k.max === 3 && k.ist.desen === 0 && k.ay.ses === 1 && k.gorulen.ogr === 0); }
    { const depo = { d: {}, getItem(a) { return a in this.d ? this.d[a] : null; }, setItem(a, v) { this.d[a] = String(v); } };
      const a = EP.kayitOku(depo); depo.d["eksik-parca-v1"] = "{bozuk"; const b = EP.kayitOku(depo); depo.d["eksik-parca-v1"] = JSON.stringify({ max: 5 }); const c = EP.kayitOku(depo);
      T("T10 kayitOku: yok→varsayılan, bozuk→bozuk alanı, geçerli→okur, YAZMAZ", a.kayit.max === 1 && a.bozuk === null && b.bozuk === "{bozuk" && b.kayit.max === 1 && c.kayit.max === 5 && Object.keys(depo.d).length === 1); }
    // ---- T11 çizim ----
    { const dp = new DOMParser(); let hatali = 0, karakter = 0, belirsiz = 0; const benzersiz = new Set();
      for (let r = 0; r < 6; r++) for (let s = 0; s < 6; s++) for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) for (let dk = 0; dk < 3; dk++) {
        const h = { renk: r, sekil: s, boyut: b, adet: a, doku: dk }, m = Ciz.hucreSvg(h, { id: "t" }); benzersiz.add(m);
        const dom = dp.parseFromString(m, "image/svg+xml"); if (dom.getElementsByTagName("parsererror").length || dom.documentElement.nodeName !== "svg") hatali++;
        if (Ciz.hucreSvg(h, { renkKoru: true }).indexOf(">" + (r + 1) + "</text>") < 0) karakter++;
        if (Ciz.hucreSvg(h, { id: "t" }) !== m) belirsiz++;
      }
      T("T11 972 hücre SVG'si ayrıştırılır (parsererror yok)", hatali === 0, hatali + " hatalı");
      T("T11 972 farklı hücre = 972 farklı metin", benzersiz.size === 972, benzersiz.size);
      T("T11 renk körü modunda her hücrede renk rakamı var", karakter === 0, karakter + " eksik");
      T("T11 çıktı belirlenimci", belirsiz === 0);
      const x = Ciz.hucreSvg({ renk: 0, sekil: 0, boyut: 0, adet: 0, doku: 1 }, { id: "ab" }), y = Ciz.hucreSvg({ renk: 0, sekil: 0, boyut: 0, adet: 0, doku: 1 }, { id: "cd" });
      T("T11 çizgili dokuda id öneki çakışmaz", /id="abp"/.test(x) && /id="cdp"/.test(y) && x !== y);
      let atti = false; try { [null, undefined, "", NaN, {}, { renk: "x", sekil: NaN, boyut: -4, adet: 99, doku: null }, 5].forEach(v => { const m = Ciz.hucreSvg(v, { id: "<z>" }); if (typeof m !== "string" || m.indexOf("<svg") !== 0) atti = true; }); Ciz.bosSvg(); } catch (e) { atti = true; }
      T("T11 bozuk girdide atmaz, svg döner", !atti);
      T("T11 etiket kaçışlı (enjeksiyon yok)", Ciz.hucreSvg({ renk: 0, sekil: 0, boyut: 0, adet: 0, doku: 0 }, { etiket: '"><script>x</script>' }).indexOf("<script>") < 0);
    }
    // ---- T12 i18n ----
    function yaprak(o, p, out) { for (const k in o) { const v = o[k], y = p ? p + "." + k : k; if (v && typeof v === "object") yaprak(v, y, out); else out[y] = v; } return out; }
    const yer = s => (String(s).match(/\{[a-z]+\}/g) || []).sort().join(",");
    const ref = yaprak(DILLER.tr, "", {});
    T("T12 tr yaprak sayısı ≥ 200", Object.keys(ref).length >= 200, Object.keys(ref).length);
    let eksik = 0, fazla = 0, bosM = 0, yerFark = 0; const ornekler = [];
    KODLAR.forEach(k => {
      if (!DILLER[k]) { T("T12 " + k + " tanımlı", false); return; }
      const y = yaprak(DILLER[k], "", {});
      Object.keys(ref).forEach(a => { if (!(a in y)) { eksik++; ornekler.push(k + " eksik " + a); } else { if (String(y[a]).trim() === "") { bosM++; ornekler.push(k + " boş " + a); } if (yer(y[a]) !== yer(ref[a])) { yerFark++; ornekler.push(k + " yer " + a); } } });
      Object.keys(y).forEach(a => { if (!(a in ref)) { fazla++; ornekler.push(k + " fazla " + a); } });
    });
    T("T12 16 dil: anahtar kümesi tr ile eşit, boş yok, yer tutucu eşit", eksik + fazla + bosM + yerFark === 0, eksik + "/" + fazla + "/" + bosM + "/" + yerFark + " " + ornekler.slice(0, 5).join("; "));
    T("T12 16 dil tanımlı ve adı dolu", KODLAR.every(k => DILLER[k] && DIL_ADLARI[k] && DILLER[k].ad && DILLER[k].ad.trim()) && Object.keys(DIL_ADLARI).length === 16);
    let dizi = "";
    KODLAR.forEach(k => { const d = DILLER[k]; if (!d) return; [["deger.renk", 6], ["deger.sekil", 6], ["deger.boyut", 3], ["deger.adet", 3], ["deger.doku", 3], ["ogr.s", 8], ["cek.bolge", 6], ["cek.kart", 6]].forEach(([a, n]) => { const v = EPDil.yol(d, a); if (!Array.isArray(v) || v.length !== n) dizi += " " + k + ":" + a; });
      ((d.cek && d.cek.kart) || []).forEach((q, i) => { if (!q.s || q.s.length !== 3) dizi += " " + k + ":kart" + i; }); });
    T("T12 dizi uzunlukları (değerler 6/6/3/3/3, ogr.s 8, bölge 6, kart 6×3 seçenek)", dizi === "", dizi);
    let kisa = "";
    KODLAR.forEach(k => { const d = DILLER[k]; if (!d) return;
      Object.keys(d.hud).forEach(a => { if ([...d.hud[a]].length > 9) kisa += " " + k + ":hud." + a; });
      ["oyna", "devam", "sonsuz", "nasil", "demo", "ayarlar"].forEach(a => { if ([...d.menu[a].replace("{n}", "120")].length > 28) kisa += " " + k + ":menu." + a; });
      ["dogru", "yanlis", "onayla", "ipucu", "sonraki"].forEach(a => { if ([...d.oyun[a]].length > 14) kisa += " " + k + ":oyun." + a; }); });
    T("T12 kısa metin sınırları (hud ≤9, menü ≤28, oyun düğmeleri ≤14)", kisa === "", kisa);
    let html = ""; KODLAR.forEach(k => { const y = yaprak(DILLER[k] || {}, "", {}); Object.keys(y).forEach(a => { if (/[<>]/.test(String(y[a]))) html += " " + k + ":" + a; }); });
    T("T12 sözlüklerde < > karakteri yok", html === "", html.slice(0, 200));
    EPDil.ayarla("tr");
    T("T12 EPDil: bilinmeyen anahtar anahtarı döndürür, yer tutucu dolar, geçersiz dil reddedilir", EPDil.t("yok.anahtar") === "yok.anahtar" && EPDil.t("bolumAd", { n: 7 }) === "Bölüm 7" && EPDil.ayarla("xx") === false && EPDil.kod() === "tr");
    { const sakla = DILLER.de.hud; delete DILLER.de.hud; const z = EPDil.t("hud.puan", null, "de"); DILLER.de.hud = sakla; T("T12 eksik anahtar en'e düşer", z === DILLER.en.hud.puan); }
    T("T12 rtl yalnız ar", (EPDil.ayarla("ar"), EPDil.rtl()) && (EPDil.ayarla("tr"), !EPDil.rtl()));
    // ---- T13 demo ----
    { const D = DEMO.yeni(); let adim = 0; const gor = {}; const ilkYazi = [];
      while (!D.bitti && adim < DEMO.SINIR * 60 + 10) { DEMO.tik(D, 1 / 60); adim++; if (gor[D.yazi] == null) { gor[D.yazi] = D.t; ilkYazi.push(D.yazi); } }
      T("T13 demo SINIR'dan önce biter", D.bitti && D.t <= DEMO.SINIR && D.t >= DEMO.BITIS - 0.1, D.t);
      T("T13 altyazı sırası d1…d9", ilkYazi.join() === "d1,d2,d3,d4,d5,d6,d7,d8,d9", ilkYazi.join());
      let sureHata = ""; ilkYazi.forEach((a, i) => { const bit = i + 1 < ilkYazi.length ? gor[ilkYazi[i + 1]] : D.t; if (bit - gor[a] < DEMO.TUTUN && i < 8) sureHata += " " + a + "=" + (bit - gor[a]).toFixed(1); });
      T("T13 her altyazı ≥ TUTUN sn görünür (d9 hariç)", sureHata === "", sureHata);
      T("T13 altyazı metni tr/en/ar'da var", ilkYazi.every(a => ["tr", "en", "ar"].every(k => DILLER[k].demo[a] && DILLER[k].demo[a].length > 3)));
      const D2 = DEMO.yeni(); while (!D2.bitti) DEMO.tik(D2, 1 / 30);
      T("T13 iki koşu olay günlüğü eşit (adım boyu fark etmez)", esit(D.kayit.map(x => x.olay), D2.kayit.map(x => x.olay)) && D.puan === D2.puan, JSON.stringify(D.kayit.map(x => x.olay)) + "/" + JSON.stringify(D2.kayit.map(x => x.olay)));
      const sD = desenKontrol(DEMO.D1, "D1") + desenKontrol(DEMO.D2, "D2");
      T("T13 D1, D2 dogrula + bağımsız çözücü; doğru seçenek 1", EP.dogrula(DEMO.D1).tamam && EP.dogrula(DEMO.D2).tamam && DEMO.D1.dogru === 1 && DEMO.D2.dogru === 1 && sD === "", sD);
      const sp = Storage.prototype.setItem; let yazim = 0; Storage.prototype.setItem = function () { yazim++; return sp.apply(this, arguments); };
      const D3 = DEMO.yeni(); while (!D3.bitti) DEMO.tik(D3, .05); Storage.prototype.setItem = sp;
      T("T13 demo sırasında localStorage yazımı yok", yazim === 0, yazim);
    }
  }

  // =========================================================== AĞ / PAKET
  async function paket() {
    for (const dsy of ["mantik.js", "ciz.js", "demo.js"]) { const s = await (await fetch("../" + dsy, { cache: "no-store" })).text(); T("T1 " + dsy + "'te Math.random yok", s.indexOf("Math.random") < 0); }
    const sw = await (await fetch("../sw.js", { cache: "no-store" })).text();
    const on = /const ONBELLEK = "([^"]+)"/.exec(sw), liste = /const DOSYALAR = \[([^\]]*)\]/.exec(sw);
    T("T16 ONBELLEK /^eksik-parca-v\\d+$/", !!on && /^eksik-parca-v\d+$/.test(on[1]), on && on[1]);
    const dosyalar = liste ? liste[1].split(",").map(s => s.trim().replace(/^"|"$/g, "")).filter(Boolean) : [];
    T("T16 sw DOSYALAR > 20 öğe, yinelenen yok", dosyalar.length > 20 && new Set(dosyalar).size === dosyalar.length, dosyalar.length);
    let kotu = "";
    for (const d of dosyalar) { const url = d.charAt(0) === "/" ? d : "../" + d.replace(/^\.\//, ""); try { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) kotu += " " + d + "=" + r.status; } catch (e) { kotu += " " + d + "=hata"; } }
    T("T16 sw DOSYALAR'daki her dosya 200", kotu === "", kotu);
    const idx = await (await fetch("../index.html", { cache: "no-store" })).text();
    const yollar = []; idx.replace(/(?:src|href)="([^"#]+)"/g, (m, u) => { if (!/^(https?:|\/ortak\/|\/$|data:)/.test(u)) yollar.push(u); return m; });
    const eksikSw = yollar.filter(u => dosyalar.indexOf(u.charAt(0) === "/" ? u : "./" + u) < 0);
    T("T16 index.html'in tüm yerel betik/stil/ikon yolları sw önbelleğinde", eksikSw.length === 0, eksikSw.join());
    let yoksa = ""; for (const u of yollar) { const r = await fetch(u.charAt(0) === "/" ? u : "../" + u); if (!r.ok) yoksa += " " + u; }
    T("T16 index.html yolları var", yoksa === "", yoksa);
    const sD = KODLAR.filter(k => idx.indexOf('src="dil/' + k + '.js"') < 0), swDil = KODLAR.filter(k => dosyalar.indexOf("./dil/" + k + ".js") < 0);
    T("T16 16 dil dosyası hem index.html'de hem sw'de", sD.length === 0 && swDil.length === 0, sD.join() + "/" + swDil.join());
    T("T16 index.html: lang, viewport, theme-color, manifest, ana sayfa href=/", /<html lang="/.test(idx) && /name="viewport"/.test(idx) && /name="theme-color"/.test(idx) && /rel="manifest"/.test(idx) && /id="b-ana" href="\/"/.test(idx));
    const m = await (await fetch("../manifest.webmanifest", { cache: "no-store" })).json();
    T("T16 manifest geçerli: ad, start_url, scope, ikon, display", !!(m.name && m.start_url && m.scope && m.display === "standalone" && Array.isArray(m.icons) && m.icons.length > 0 && (await fetch("../" + m.icons[0].src)).ok));
    T("T16 sw network-first ve yalnız kendi eski önbelleğini siler", /fetch\(e\.request\)\.then/.test(sw) && /x !== ONBELLEK && \/\^eksik-parca-\//.test(sw));
  }

  // =========================================================== İFRAME (arayüz)
  function ac(arama) {
    return new Promise(res => {
      const f = document.createElement("iframe"); const hata = [];
      f.addEventListener("load", () => {
        let h = ""; try { h = f.contentWindow.location.href; } catch (e) {} if (h === "about:blank") return;
        const w = f.contentWindow; w.addEventListener("error", e => hata.push(String(e.message)));
        setTimeout(() => res({ f, w, hata }), 700);
      });
      f.src = "../index.html" + (arama || ""); document.body.appendChild(f);
    });
  }
  const kapat = o => { try { o.f.remove(); } catch (e) {} };
  const ogrGorulmus = { max: 1, gorulen: { ogr: 1, balon: { b1: 1, b2: 1, b3: 1, b4: 1, y_satir: 1 } } };
  const kur = (ek, dil) => { temizle(); localStorage.setItem("eksik-parca-v1", JSON.stringify(Object.assign({}, ogrGorulmus, ek || {}))); localStorage.setItem("eksik-parca-dil", dil || "tr"); };
  const ptr = el => el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "touch" }));
  const tus = (w, k) => w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true }));
  const sekme = async (kosul, ms) => { const b = performance.now(); while (performance.now() - b < (ms || 4000)) { if (kosul()) return true; await bekle(40); } return false; };
  const kayitOku = () => { try { return JSON.parse(localStorage.getItem("eksik-parca-v1")); } catch (e) { return null; } };
  const ckw = w => w.eval("typeof Cekicilik !== \"undefined\" ? Cekicilik : null");
  const secs = d => d.querySelectorAll("#secenekler .secenek");

  async function arayuz() {
    // --- ilk açılış: öğretici kendiliğinden ---
    temizle(); let o = await ac(""), w = o.w, d = w.document, I = w.EPIC;
    T("T14 sayfa yüklendi: EPIC + Cekicilik var, konsol hatası yok", !!I && !!ckw(w) && o.hata.length === 0, o.hata.join());
    T("T14 ilk açılışta nasıl-oynanır paneli açık", d.querySelectorAll("#katman *").length > 5, "faz=" + I.faz());
    T("T14 Cekicilik.durum() nesne", ckw(w).durum() && typeof ckw(w).durum() === "object");
    T("T14 KUR.anaKayit === 'eksik-parca-v1'; yalnız beklenen anahtarlar", I.kurAyar.anaKayit === "eksik-parca-v1" && Object.keys(localStorage).filter(k => k.indexOf("eksik-parca") === 0 && ["eksik-parca-v1", "eksik-parca-cekim-v1", "eksik-parca-dil", "eksik-parca-v1-bozuk"].indexOf(k) < 0).length === 0, Object.keys(localStorage).filter(k => k.indexOf("eksik-parca") === 0).join());
    kapat(o);

    // --- menü + bölüm 1 oynanışı ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    T("T15 menü: Oyna, Sonsuz, Nasıl, Demo, Ayarlar düğmeleri", ["oyna", "sonsuz", "nasil", "demo", "ayar"].every(a => d.querySelector('#katman [data-a="' + a + '"]')));
    T("T15 menü çekirdek düğmeleri (günlük/harita/albüm/rozet/süs/bilgi/öğretmen/sandık)", d.querySelectorAll("#ck-yer > *").length >= 8, d.querySelectorAll("#ck-yer > *").length);
    d.querySelector('[data-a="oyna"]').click(); await bekle(200);
    T("T15 Oyna → tahta: 9 hücre ve 4 seçenek", I.faz() === "oyun" && d.querySelectorAll("#tahta > *").length === 9 && secs(d).length === 4, d.querySelectorAll("#tahta > *").length + "/" + secs(d).length);
    const kutular = [...secs(d)].map(b => b.getBoundingClientRect());
    T("T15 seçenek düğmeleri ≥ 44×44 (375 px)", kutular.every(r => r.width >= 44 && r.height >= 44), JSON.stringify(kutular.map(r => [Math.round(r.width), Math.round(r.height)])));
    const tr = d.querySelector("#tahta").getBoundingClientRect(), hc = [...d.querySelectorAll("#tahta > *")].map(e => e.getBoundingClientRect());
    T("T15 tahta kare, hücreler ≥ 36 px (375'te)", Math.abs(tr.width - tr.height) < 3 && hc.every(r => r.width >= 36 && r.height >= 36), Math.round(tr.width) + "x" + Math.round(tr.height) + " min=" + Math.round(Math.min(...hc.map(r => r.width))));
    T("T15 yatay taşma yok", d.documentElement.scrollWidth <= w.innerWidth, d.documentElement.scrollWidth + ">" + w.innerWidth);
    ptr(secs(d)[I._test.dogruIndex()]); await bekle(100);
    let du = I._test.durum();
    T("T15 doğru seçim: puan>0, zincir 1, faz geri", du.puan > 0 && du.zincir === 1 && I.faz() === "geri", JSON.stringify(du));
    T("T15 HUD puan/zincir güncel; geri bildirim satırı dolu", +d.getElementById("v-puan").textContent === du.puan && d.getElementById("v-zincir").textContent.indexOf("1") >= 0 && d.getElementById("geri-bildirim").textContent.trim().length > 0);
    await sekme(() => I._test.durum().n === 1 && I.faz() === "oyun", 3000);
    T("T15 doğrudan sonra otomatik sonraki desen", I._test.durum().n === 1 && I.faz() === "oyun", JSON.stringify(I._test.durum()));
    ptr(secs(d)[I._test.yanlisIndex()]);
    { const dv = d.querySelector('#geri [data-a="devam"]'); if (dv) dv.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 })); }   // dokunuşun hayalet tıklaması
    await bekle(100);
    T("T15 yanlış cevap sonrası hayalet tıklama 'Devam'ı atlatmaz (panel açık kalır)", I.faz() === "geri" && I._test.durum().n === 2, I.faz() + " n=" + I._test.durum().n);
    du = I._test.durum();
    T("T15 yanlış: can 3→2, zincir 0, kural çipleri + Devam görünür", du.can === 2 && du.zincir === 0 && !!d.querySelector('#geri [data-a="devam"]') && d.getElementById("geri").textContent.trim().length > 5, JSON.stringify(du));
    const gk = d.getElementById("geri").getBoundingClientRect(); T("T15 yanlış paneli ekrana sığar (375×700)", gk.bottom <= w.innerHeight + 1 && d.documentElement.scrollHeight <= w.innerHeight + 2, Math.round(gk.bottom) + "/" + w.innerHeight + " sh=" + d.documentElement.scrollHeight);
    d.querySelector('#geri [data-a="devam"]').click(); await bekle(150);
    T("T15 Devam ile sonraki desen", I._test.durum().n === 2 && I.faz() === "oyun", JSON.stringify(I._test.durum()));
    tus(w, "h"); await bekle(100);
    T("T15 klavye H: ipucu 2 seçeneği söndürür", d.querySelectorAll("#secenekler .secenek:disabled").length === 2 && I._test.K().elenen.length === 2, d.querySelectorAll("#secenekler .secenek:disabled").length);
    tus(w, "p"); await bekle(100);
    T("T15 klavye P: duraklat paneli", I.faz() === "dur" && !!d.querySelector('#katman [data-a="devamEt"]'), I.faz());
    d.querySelector('[data-a="devamEt"]').click(); await bekle(100);
    T("T15 Devam: oyuna döner", I.faz() === "oyun");
    Object.defineProperty(d, "hidden", { configurable: true, get: () => true }); d.dispatchEvent(new w.Event("visibilitychange")); await bekle(100);
    T("T15 visibilitychange duraklatır", I.faz() === "dur", I.faz());
    Object.defineProperty(d, "hidden", { configurable: true, get: () => false }); d.querySelector('[data-a="devamEt"]').click(); await bekle(100);
    tus(w, String(I._test.dogruIndex() + 1)); await bekle(100);
    T("T15 klavye 1–4 ile cevap verilir", I.faz() === "geri" && I._test.durum().zincir >= 1, JSON.stringify(I._test.durum()));
    for (let i = 0; i < 6 && I.faz() !== "sonuc"; i++) { await sekme(() => I.faz() === "oyun" || I.faz() === "sonuc", 3000); if (I.faz() === "oyun") { ptr(secs(d)[I._test.dogruIndex()]); await bekle(80); } }
    await sekme(() => I.faz() === "sonuc", 3000);
    T("T15 5 desen sonunda sonuç ekranı (bölüm tamam)", I.faz() === "sonuc" && I._test.K().bitti === "tamam", I.faz());
    const kk = kayitOku();
    T("T15 kayıt: S.y[1] ≥ 1, max 2, ist yazıldı", kk && kk.y["1"] >= 1 && kk.max === 2 && kk.ist.desen >= 5, JSON.stringify(kk && { y: kk.y, max: kk.max }));
    T("T15 sonuç paneli genişliğe sığar; Sonraki bölüm düğmesi var", (() => { const p = d.querySelector("#katman > *"); return !!p && p.getBoundingClientRect().width <= w.innerWidth + 1; })() && !!d.querySelector('[data-a="sonraki"]'));
    d.querySelector('[data-a="sonraki"]').click(); await bekle(200);
    T("T15 Sonraki bölüm → bölüm 2 başlar", I._test.K() && I._test.K().no === 2 && I.faz() === "oyun", JSON.stringify(I._test.durum()));
    kapat(o);

    // --- 3 yanlış → kayıp ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    I.basla({ mod: "bolum", no: 1 }); await bekle(100);
    for (let i = 0; i < 3; i++) { await sekme(() => I.faz() === "oyun", 6000); if (I.faz() !== "oyun") break; ptr(secs(d)[I._test.yanlisIndex()]); await bekle(80); }
    await sekme(() => I.faz() === "sonuc", 6000);
    T("T15 3 yanlış → Canların bitti (kayip), tekrar dene düğmesi", I._test.K().bitti === "kayip" && I.faz() === "sonuc" && !!d.querySelector('[data-a="tekrarKosu"]'), I.faz() + "/" + (I._test.K() && I._test.K().bitti));
    T("T15 kayıpta bölüm ilerlemesi yok (max 1, y boş)", kayitOku().max === 1 && Object.keys(kayitOku().y).length === 0, JSON.stringify(kayitOku().y));
    d.querySelector('[data-a="tekrarKosu"]').click(); await bekle(150);
    T("T15 Tekrar dene: aynı bölüm, ilk desen, 3 can", I.faz() === "oyun" && I._test.K().no === 1 && I._test.K().n === 0 && I._test.K().can === 3);
    kapat(o);

    // --- onay modu ---
    kur({ ay: { ses: 0, tit: 0, onay: 1 } }); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    I.basla({ mod: "bolum", no: 1 }); await bekle(100);
    ptr(secs(d)[I._test.dogruIndex()]); await bekle(80);
    T("T15 onay açıkken ilk dokunuş cevaplamaz (önizleme + Onayla görünür)", I.faz() === "oyun" && I._test.durum().n === 0 && I._test.durum().secim === I._test.dogruIndex() && !d.getElementById("b-onay").classList.contains("gizli"), JSON.stringify(I._test.durum()));
    d.getElementById("b-onay").click(); await bekle(80);
    T("T15 Onayla düğmesi cevaplar", I.faz() === "geri" && I._test.durum().zincir === 1);
    kapat(o);

    // --- dil ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    const metinTr = d.getElementById("l-puan").textContent;
    d.querySelector('[data-a="ayar"]').click(); await bekle(100);
    d.querySelector('[data-a="dilSec"][data-v="en"]').click(); await bekle(150);
    T("T15 dil tr→en: arayüz metni değişir, eksik-parca-dil yazılır, <html lang>", d.getElementById("l-puan").textContent !== metinTr && localStorage.getItem("eksik-parca-dil") === "en" && d.documentElement.lang === "en", d.getElementById("l-puan").textContent + "/" + d.documentElement.lang);
    d.querySelector('[data-a="dilSec"][data-v="ar"]').click(); await bekle(150);
    I.basla({ mod: "bolum", no: 1 }); await bekle(100);
    T("T15 dil ar: <html dir=rtl>, #tahta ve #secenekler ltr", d.documentElement.dir === "rtl" && d.getElementById("tahta").getAttribute("dir") === "ltr" && d.getElementById("secenekler").getAttribute("dir") === "ltr", d.documentElement.dir);
    T("T15 ar: yatay taşma yok", d.documentElement.scrollWidth <= w.innerWidth);
    kapat(o);

    // --- ayar ses çekirdekle eşit ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    d.querySelector('[data-a="ayar"]').click(); await bekle(100); d.querySelector('[data-a="ses"]').click(); await bekle(100);
    T("T15 ses kapatılınca oyun kaydı ve çekirdek ayarı eşit", I.S().ay.ses === 0 && ckw(w).ayar("ses") === false && kayitOku().ay.ses === 0, I.S().ay.ses + "/" + ckw(w).ayar("ses"));
    d.querySelector('[data-a="ses"]').click(); await bekle(100);
    T("T15 ses tekrar açılır, çekirdekle eşit", I.S().ay.ses === 1 && ckw(w).ayar("ses") === true);
    kapat(o);

    // --- günlük ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    const gb = ckw(w).gunlukBilgi(); I.gunlukBaslat(gb); await bekle(150);
    T("T9 günlük koşu: mod gunluk, 5 desen, günlük anahtar, aynı desenler", I._test.K().mod === "gunluk" && I._test.K().desenler.length === 5 && I._test.K().gunluk === gb.anahtar && esit(I._test.K().desenler, w.EP.gunlukDesenleri(gb.tohum, gb.no)), I._test.K() && I._test.K().mod);
    const bant = I.kurAyar.gunlukBant; T("T9 günlük bant 7 eleman, Pzt<Sal<Çar<Per<Cum<Cmt", bant.length === 7 && [1, 2, 3, 4, 5].every(i => bant[i] < bant[i + 1]), JSON.stringify(bant));
    for (let i = 0; i < 6 && I.faz() !== "sonuc"; i++) { await sekme(() => I.faz() === "oyun" || I.faz() === "sonuc", 3000); if (I.faz() === "oyun") { ptr(secs(d)[I._test.dogruIndex()]); await bekle(80); } }
    await sekme(() => I.faz() === "sonuc", 3000);
    const cv = JSON.parse(localStorage.getItem("eksik-parca-cekim-v1") || "null");
    T("T9 günlük bitince çekirdek sonucu yazdı; bölüm ilerlemesi değişmedi", I.faz() === "sonuc" && !!ckw(w).gunlukSonuc(gb.anahtar) && kayitOku().max === 1 && !!(cv && cv.gunluk && cv.gunluk[gb.anahtar]), I.faz());
    kapat(o);

    // --- misafir bağlantısı ---
    kur(); o = await ac("?bolum=5"); w = o.w; d = w.document; I = w.EPIC;
    T("T14 ?bolum=5 misafir koşusu açılır", !!I._test.K() && I._test.K().no === 5 && I.faz() === "oyun", JSON.stringify(I._test.durum()));
    const onceK = JSON.stringify(kayitOku());
    ptr(secs(d)[I._test.dogruIndex()]); await bekle(100);
    T("T14 misafir cevabı oyun kaydını değiştirmez", JSON.stringify(kayitOku()) === onceK, onceK + " vs " + JSON.stringify(kayitOku()));
    kapat(o);

    // --- sonsuz ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    I.basla({ mod: "sonsuz" }); await bekle(100);
    for (let i = 0; i < 4; i++) { await sekme(() => I.faz() === "oyun", 3000); ptr(secs(d)[I._test.dogruIndex()]); await bekle(80); }
    for (let i = 0; i < 3; i++) { await sekme(() => I.faz() === "oyun" || I.faz() === "sonuc", 6000); if (I.faz() !== "oyun") break; ptr(secs(d)[I._test.yanlisIndex()]); await bekle(80); }
    await sekme(() => I.faz() === "sonuc", 6000);
    const ks = kayitOku();
    T("T15 sonsuz: can 0'da biter; rekor ve enSonsuz yazılır; bölüm ilerlemesine dokunmaz", I._test.K().bitti === "sonsuz" && ks.rekor > 0 && ks.enSonsuz >= 4 && ks.max === 1, JSON.stringify({ b: I._test.K().bitti, r: ks.rekor, e: ks.enSonsuz }));
    kapat(o);

    // --- bozuk kayıt ---
    temizle(); localStorage.setItem("eksik-parca-v1", "{bozuk json"); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    T("T10 bozuk JSON ile açılış çökmez", !!I && o.hata.length === 0 && d.querySelectorAll("#katman *").length > 3, o.hata.join());
    T("T10 yüklemek bozuk kaydı silmez/yazmaz", localStorage.getItem("eksik-parca-v1") === "{bozuk json" && localStorage.getItem("eksik-parca-v1-bozuk") === null);
    I.kaydet();
    T("T10 ilk kaydetmede bozuk ham metin -bozuk anahtarına saklanır", localStorage.getItem("eksik-parca-v1-bozuk") === "{bozuk json" && !!kayitOku() && kayitOku().v === 1);
    kapat(o);
    // --- eski kısmi kayıt + kayıttan devam ---
    kur({ max: 17, y: { "1": 3, "16": 2 }, rekor: 4200, eskiAlan: "kalsın" }); o = await ac(""); w = o.w; d = w.document; I = w.EPIC;
    I.kaydet(); const ek = kayitOku();
    T("T10 eski kayıt: ilerleme ve bilinmeyen alan kaydetmeden sonra da duruyor", ek.max === 17 && ek.y["16"] === 2 && ek.rekor === 4200 && ek.eskiAlan === "kalsın", JSON.stringify(ek).slice(0, 200));
    T("T15 kayıttan devam: menüde 'Bölüm 17'", /17/.test(d.querySelector('[data-a="oyna"]').textContent), d.querySelector('[data-a="oyna"]').textContent);
    d.querySelector('[data-a="oyna"]').click(); await bekle(150);
    T("T15 Oyna kayıtlı bölümü açar (17, 5 desen)", !!I._test.K() && I._test.K().no === 17 && I._test.K().desenler.length === 5);
    kapat(o);

    // --- çekirdek bağı: bellek deposu ---
    kur(); o = await ac(""); w = o.w; I = w.EPIC;
    const depo = { d: {}, getItem(a) { return a in this.d ? this.d[a] : null; }, setItem(a, v) { this.d[a] = String(v); } };
    let atti = ""; try { I.kurTest(depo); I.ol("bolumBitti", { no: 4, yildiz: 3 }); I.ol("bolumBitti", { no: 5, yildiz: 2, gunluk: "2026-12-24" }); I.ol("mekanik", { id: "satir" }); I.ol("sayac", { ad: "dogru", n: 30 }); } catch (e) { atti = String(e); }
    T("T14 kurTest(bellek deposu) + olaylar hatasız; çekirdek durumu bellekte", atti === "" && !!depo.d["eksik-parca-cekim-v1"], atti);
    T("T14 bellek deposunda yalnız çekirdek anahtarı", Object.keys(depo.d).every(k => k === "eksik-parca-cekim-v1"), Object.keys(depo.d).join());
    kapat(o);
  }

  (async function () {
    try { saf(); await paket(); await arayuz(); } catch (e) { T("test koşucusu hata vermemeli", false, ((e && e.stack) || e) + ""); }
    geriYukle();
    const top = ok + bad; document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + top;
    cik.textContent = (bad ? "BAŞARISIZ " : "TEMİZ ") + ok + "/" + top + "\n" + (bad ? "--- hatalar ---\n" + hatalar.join("\n") + "\n" : "") + "\n" + satirlar.join("\n");
    window.TEST = { ok, bad, hatalar, bitti: true };
  })();
})();
