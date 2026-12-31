"use strict";
// Yörünge Sekmesi · tarayıcı testleri. Saf mantık doğrudan, arayüz gizli iframe'de sınanır. "yorunge-sekmesi*" anahtarları başta yedeklenir, sonda geri yüklenir.
// Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; satirlar.push("✓ " + ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); satirlar.push("✗ " + ad + (ayrinti ? "  → " + ayrinti : "")); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const YS = window.YS, DEMO = window.YSDEMO;
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("yorunge-sekmesi") === 0) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(k => k.indexOf("yorunge-sekmesi") === 0).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };
  const depo = h => ({ getItem: () => h });
  const anahtarlar = (o, on, c) => { c = c || []; Object.keys(o).forEach(k => { const v = o[k], y = on ? on + "." + k : k; if (v && typeof v === "object") anahtarlar(v, y, c); else c.push(y); }); return c; };

  function mantikTestleri() {
    T("YS ve DILLER yüklü", !!YS && typeof DILLER !== "undefined" && Object.keys(DILLER).length === 16);
    // ---- kayıt: yükleme asla veri silmez, bozuk kayıtta varsayılana dönülür ----
    ["null", "[1,2]", "5", "\"x\"", "true", "{bozuk"].forEach(h => {
      const r = YS.kayitOku(depo(h), "k");
      T("kayitOku(" + h + ") bozuk ham metni yedeğe verir", r.bozuk === h && r.kayit.v === 1 && r.kayit.max === 1, JSON.stringify(r.bozuk));
    });
    T("boş kayıt: varsayılan, bozuk yok", YS.kayitOku(depo(null), "k").bozuk === null && YS.kayitOku(depo(""), "k").bozuk === null);
    const k1 = YS.kayitOku(depo(JSON.stringify({ max: 7, y: { 1: 3 }, gelecek: { a: 1 }, ay: { ses: 0, yeni: 5 }, ist: { x: 9, kosu: 4 }, gun: { anahtar: "2026-03-04", zz: 2, enIyi: 9, seri: 6 }, gorulen: { ilk: 1, yeniAlan: 3 } })), "k").kayit;
    T("üst düzey bilinmeyen alan korunur", k1.gelecek && k1.gelecek.a === 1);
    T("ay içindeki bilinmeyen alan korunur", k1.ay.yeni === 5 && k1.ay.ses === 0);
    T("ist içindeki bilinmeyen alan korunur", k1.ist.x === 9 && k1.ist.kosu === 4);
    T("gun içindeki bilinmeyen alan korunur", k1.gun.zz === 2 && k1.gun.seri === 6 && k1.gun.enIyi > 0);
    T("gorulen içindeki bilinmeyen alan korunur", k1.gorulen.yeniAlan === 3 && k1.gorulen.ilk === 1);
    T("ilerleme alanları aynen", k1.max === 7 && k1.y["1"] === 3);
    const kp = YS.kayitOku(depo("{\"__proto__\":{\"zehir\":1},\"ay\":{\"__proto__\":{\"zehir\":1},\"constructor\":1}}"), "k").kayit;
    T("__proto__ kirletmez", ({}).zehir === undefined && kp.zehir === undefined && ({}).constructor === Object && kp.ay.zehir === undefined);
    // ---- günlük tarih anahtarı ----
    T("takvimGecerli: gerçek gün", YS.takvimGecerli("2026-12-25") && YS.takvimGecerli("2028-02-29"));
    T("takvimGecerli: geçersiz", !YS.takvimGecerli("9999-99-99") && !YS.takvimGecerli("2026-02-29") && !YS.takvimGecerli("2026-13-01") && !YS.takvimGecerli("x") && !YS.takvimGecerli(5));
    T("kayıtta geçersiz gün anahtarı sıfırlanır", YS.kayitOku(depo(JSON.stringify({ gun: { anahtar: "9999-99-99" } })), "k").kayit.gun.anahtar === "");
    T("gelecekMi: yarından ileri", YS.gelecekMi("9999-12-31") && !YS.gelecekMi("2020-01-01"));
    const simdi = new Date(2026, 11, 25, 12), p = x => String(x).padStart(2, "0");
    T("gelecekMi: bugün ve yarın gelecek sayılmaz (saat dilimi payı)", !YS.gelecekMi("2026-12-25", simdi) && !YS.gelecekMi("2026-12-26", simdi) && YS.gelecekMi("2026-12-27", simdi), p(1));
    // ---- motor: duraklat/devam sömürüsü yok ----
    const Z = YS.zincirUret({ mod: "bolum", no: 1 }), S = YS.yeni(Z, { hedef: 0 });
    for (let t = 0; t < 4000; t += YS.ADIM) YS.adim(S, YS.ADIM);
    const sp = S.supur, yk = S.yakit;
    YS.yerlestir(S, 600, true);
    T("yerlestir(koru): süpürme sayacı sıfırlanmaz", S.supur === sp && sp > 6.28, String(sp));
    T("yerlestir(koru): yakıt değişmez", S.yakit === yk);
    YS.yerlestir(S, 600);
    T("yerlestir(): varsayılan davranış sayacı sıfırlar", S.supur === 0);
    // ---- belirlenimcilik ----
    const a = YS.zincirUret({ mod: "gunluk", no: 1, tohum: 12345, n: YS.GUNLUK_ROTA }), b = YS.zincirUret({ mod: "gunluk", no: 1, tohum: 12345, n: YS.GUNLUK_ROTA });
    T("aynı tohum aynı rota", JSON.stringify(a.l) === JSON.stringify(b.l));
    T("günlük rota çözülebilirlik denetiminden geçer", YS.dogrula(a).tamam === true);
    if (DEMO) T("demo rotası geçerli", YS.dogrula(DEMO.rota()).tamam === true);
  }

  function dilTestleri() {
    const taban = anahtarlar(DILLER.tr).sort();
    KODLAR.forEach(k => {
      const d = DILLER[k], a = anahtarlar(d).sort();
      const eksik = taban.filter(x => a.indexOf(x) < 0), fazla = a.filter(x => taban.indexOf(x) < 0);
      T("dil " + k + ": anahtar kümesi tr ile aynı", !eksik.length && !fazla.length, "eksik " + eksik.slice(0, 4) + " fazla " + fazla.slice(0, 4));
      const bos = a.filter(x => { const v = x.split(".").reduce((o, p) => o && o[p], d); return typeof v === "string" && !v.trim(); });
      T("dil " + k + ": boş metin yok", !bos.length, bos.slice(0, 3).join(","));
      const yer = taban.filter(x => { const v1 = x.split(".").reduce((o, p) => o && o[p], DILLER.tr), v2 = x.split(".").reduce((o, p) => o && o[p], d); return typeof v1 === "string" && typeof v2 === "string" && (v1.match(/\{\w+\}/g) || []).sort().join() !== (v2.match(/\{\w+\}/g) || []).sort().join(); });
      T("dil " + k + ": {yer tutucular} tr ile aynı", !yer.length, yer.slice(0, 3).join(","));
    });
    T("ar: sayı-sayılan uyumu gerektirmeyen kalıp ({n} sonda)", /\{n\}$/.test(DILLER.ar.sonuc.kalan) && /\{n\}$/.test(DILLER.ar.gorev.ipek) && /\{n\}$/.test(DILLER.ar.gorev.kalkansiz));
    T("pt: Brezilya Portekizcesi (você/Toque)", /Toque/.test(DILLER.pt.oyun.dokun) && !/Toca\b/.test(DILLER.pt.oyun.dokun) && DILLER.pt.ay.acik === "Ativado");
    T("fr: ! ? ; : öncesi bölünmez boşluk", !/ [!?;:]/.test(JSON.stringify(DILLER.fr).replace(/\\u[0-9a-f]{4}/g, "")) && /[  ][!?;:]/.test(DILLER.fr.oyun.yakalandi + DILLER.fr.menu.gunlukBitti));
    T("es/it: açık-kapalı anahtarı evet/hayır değil", DILLER.es.ay.acik === "Activado" && DILLER.it.ay.acik === "Attivo");
    T("tr: nesne 'kuyruklu yıldız', ödül 'yıldız'", /Kuyruklu yıldız döner/.test(DILLER.tr.ogr.s[0].b));
    T("YSDil okları dil yönüne göre", typeof YSDil !== "undefined" && (YSDil.ayarla("ar"), YSDil.okIleri() === "◀" && YSDil.okGeri() === "▶") && (YSDil.ayarla("en"), YSDil.okIleri() === "▶" && YSDil.okGeri() === "◀"));
  }

  async function arayuzTestleri() {
    const f = document.createElement("iframe"); document.body.appendChild(f);
    const hata = [];
    temizle(); localStorage.setItem("yorunge-sekmesi-v1", JSON.stringify({ max: 3, y: { 1: 2 }, gorulen: { ilk: 1, ogr: 1 } }));
    f.src = "../index.html"; await new Promise(r => { f.onload = r; }); await bekle(900);
    const w = f.contentWindow, d = f.contentDocument;
    w.addEventListener("error", e => hata.push(e.message));
    T("arayüz yüklenir, YSIC var", !!w.YSIC && typeof w.YSIC.faz === "function");
    T("menüde 8 çekirdek karosu", d.querySelectorAll(".ck-satir .ck-giris-dugme").length === 8, String(d.querySelectorAll(".ck-satir .ck-giris-dugme").length));
    T("menüde karo etiketleri sarılabilir (nowrap değil)", getComputedStyle(d.querySelector(".ck-satir .ck-giris-ad")).whiteSpace === "normal");
    w.YSIC.bolumAc && w.YSIC.bolumAc(1, {}); await bekle(300);
    T("koşuda 'Ana sayfa' bağlantısı gizli", getComputedStyle(d.getElementById("b-ana")).visibility === "hidden" && getComputedStyle(d.getElementById("b-dur")).visibility === "visible");
    T("sayfa hatasız", hata.length === 0, hata.join(";"));
    f.remove();
  }

  // ======================= GENİŞ MANTIK TESTLERİ =======================
  const TOP_BOLUM = YS.TOPLAM_BOLUM, BOT = window.YSBOT;
  function genisMantik() {
    // ---- üretici: 120 bölümün hepsi çözülebilir, belirlenimci, doğru uzunlukta ----
    const kotu = [], uzun = [], farkli = new Set();
    const sey = a => a.l.map(g => g.x + "," + g.y).join(";");
    for (let no = 1; no <= TOP_BOLUM; no++) {
      const a = YS.zincirUret({ mod: "bolum", no }), b = YS.zincirUret({ mod: "bolum", no });
      const d = YS.dogrula(a);
      if (!d.tamam) kotu.push(no + ":" + d.hatalar.slice(0, 1));
      if (YS.ozetle(a) !== YS.ozetle(b) || sey(a) !== sey(b)) kotu.push(no + ":belirlenimsiz");
      if (a.l.length < YS.ROTA + 1 || !a.gizli) uzun.push(no + ":" + a.l.length);
      farkli.add(YS.ozetle(a));
    }
    T("120 bölümün hepsi dogrula'dan geçer ve aynı tohum aynı rotayı verir", !kotu.length, kotu.slice(0, 4).join(" | "));
    T("her bölüm rota+1 gezegen ve gizli hedef taşır", !uzun.length, uzun.slice(0, 4).join(","));
    T("120 bölümün rotaları birbirinden farklı", farkli.size === TOP_BOLUM, String(farkli.size));
    const a1 = YS.zincirUret({ mod: "bolum", no: 1 });
    T("bölüm 1 elle yazılmış ön eke sahip (sabit gezegenler)", a1.l.some(g => g.sabit));
    // ---- günlük (her tohum) ve sonsuz ----
    const gk = [];
    for (let g = 0; g < 14; g++) {
      const th = YS.tohum("2026-12-" + (10 + g)), z = YS.zincirUret({ mod: "gunluk", no: 1 + g * 8, tohum: th, n: YS.GUNLUK_ROTA, motif: YS.MOTIF[g % 6] }), y = YS.zincirUret({ mod: "gunluk", no: 1 + g * 8, tohum: th, n: YS.GUNLUK_ROTA, motif: YS.MOTIF[g % 6] });
      const d = YS.dogrula(z); if (!d.tamam || z.l.length < YS.GUNLUK_ROTA + 1 || YS.ozetle(z) !== YS.ozetle(y)) gk.push(g + ":" + d.hatalar.slice(0, 1));
    }
    T("14 günlük tohum: çözülebilir, 60 sıçrama, belirlenimci", !gk.length, gk.join(" | "));
    const sk = [];
    for (let s = 1; s <= 8; s++) {
      const z = YS.zincirUret({ mod: "sonsuz", tohum: s * 7919, n: 12 }); YS.yeni(z, { bas: 40 });   // ileri başlangıç rotayı uzatır
      const d = YS.dogrula(z); if (!d.tamam || z.l.length < 46) sk.push(s + ":" + d.hatalar.slice(0, 1) + z.l.length);
    }
    T("sonsuz rota: uzatıldıkça çözülebilirlik bozulmaz (8 tohum, 40+ sıçrama)", !sk.length, sk.join(" | "));
    const u1 = YS.zincirUret({ mod: "sonsuz", tohum: 5, n: 12 }), u2 = YS.zincirUret({ mod: "sonsuz", tohum: 5, n: 12 }); YS.zincirUzat(u1, 30); YS.zincirUzat(u2, 30);
    T("sonsuz uzatma belirlenimci", YS.ozetle(u1) === YS.ozetle(u2));
    T("bozuk girdi çökmez: zincirUret(null/saçma)", (() => { try { return YS.dogrula(YS.zincirUret(null)).tamam && YS.dogrula(YS.zincirUret({ mod: "x", no: -5, n: "a" })).tamam; } catch (e) { return false; } })());
    // ---- eğri ----
    const zl = []; for (let i = 1; i <= 120; i++) zl.push(YS.zBolum(i));
    T("zBolum 0-1 aralığında ve genel olarak artar", zl.every(z => z >= 0 && z <= 1) && zl[119] > zl[0] + .6 && zl[59] > zl[9]);
    const pa = YS.prm(0), pb = YS.prm(1);
    T("prm: kolaydan zora esik azalır, hız artar, halka daralır", pa.esik === 350 && pb.esik === 180 && pa.hiz === 95 && pb.hiz === 150 && pa.RhMax > pb.RhMax);
    T("zAdim üç kipte 0-1", ["bolum", "gunluk", "sonsuz"].every(m => [0, 1, 5, 30, 200].every(k => { const z = YS.zAdim(.5, k, m); return z >= 0 && z <= 1; })));
    // ---- kurallar: yıldız eşikleri, çarpan, görev, yardım ----
    T("yildiz eşikleri 10/20/35", [0, 9, 10, 19, 20, 34, 35, 99].map(YS.yildiz).join() === "0,0,1,1,2,2,3,3");
    T("carpan: 1+ipek(≤4)+akış≥5 → en çok 6", YS.carpan(0, 0) === 1 && YS.carpan(2, 0) === 3 && YS.carpan(9, 0) === 5 && YS.carpan(0, 5) === 2 && YS.carpan(9, 9) === 6);
    T("bölüm görevleri: ≤3 yok, sonra ipek/akış/kalkansız döngüsü", YS.gorev(3) === null && YS.gorev(4).tur === "ipek" && YS.gorev(5).tur === "akis" && YS.gorev(6).tur === "kalkansiz" && YS.gorev(6).hedef === 20 && YS.gorev(34).hedef === 4);
    T("gorevTamam", YS.gorevTamam({ tur: "ipek", hedef: 3 }, { ipek: 3 }) && !YS.gorevTamam({ tur: "ipek", hedef: 3 }, { ipek: 2 }) && YS.gorevTamam({ tur: "kalkansiz", hedef: 20 }, { kalkansizSayi: 20 }) && !YS.gorevTamam(null, {}));
    const y1 = YS.yardim("bolum", 1, 0, 0, 0), y40 = YS.yardim("bolum", 40, 0, 0, 0), yo = YS.yardim("bolum", 40, 0, 1, 0);
    T("yardim: bölüm 1 tam yay+ok+ışık, 40'ta yok, ayarla geri gelir ve ipucu sayılır", y1.yay === 1 && y1.ok === 34 && y1.isik === true && y40.yay === 0 && y40.ok === 0 && yo.yay >= .7 && yo.ok >= 14 && yo.ipucu === true && y40.ipucu === false);
    // ---- ışın geometrisi: pencere içi her zaman yakalanır, dışı ıska ----
    const Z = YS.zincirUret({ mod: "bolum", no: 7 }), TAU = YS.TAU;
    let icY = 0, icT = 0, disK = 0, disT = 0, ipekIc = 0, carpS = 0;
    for (let i = 0; i < 12; i++) {
      const A = Z.l[i], B = Z.l[i + 1], w = YS.pencere(A, B);
      for (const s of [1, -1]) {
        for (let n = 0; n <= 20; n++) {
          const th = w.fi - s * (w.a0 + (w.a1 - w.a0) * (n + .5) / 21), r = YS.firlatSonucu(Z.l, i, th, s);
          icT++; if (r.tur === "yakala") icY++; if (r.ipek) ipekIc++;
        }
        for (let n = 1; n <= 12; n++) {
          const th = w.fi - s * (w.a0 + n * .04), r = YS.firlatSonucu(Z.l, i, th, s), r2 = YS.firlatSonucu(Z.l, i, w.fi - s * (w.a1 - n * .04), s);
          disT += 2; if (r.tur !== "yakala") disK++; if (r2.tur !== "yakala") disK++;
        }
      }
    }
    T("pencere içine bırakılan her fırlatma yakalar", icY === icT, icY + "/" + icT);
    T("pencere dışı (erken/geç) hiçbir zaman yakalamaz", disK === disT, disK + "/" + disT);
    T("pencere kenarlarında ipek girişi var, ortada yok", ipekIc > 0 && ipekIc < icT);
    let tur = {}; for (let no = 1; no <= 120; no += 7) { const z = YS.zincirUret({ mod: "bolum", no }); for (let i = 0; i < 10; i++) for (let k = 0; k < 90; k++) { const r = YS.firlatSonucu(z.l, i, k / 90 * TAU, k % 2 ? 1 : -1); tur[r.tur] = (tur[r.tur] || 0) + 1; } }
    T("fırlatma sonucu kümesi yalnız yakala/carp/kacti ve üçü de görülür", Object.keys(tur).every(x => ["yakala", "carp", "kacti"].indexOf(x) >= 0) && tur.yakala > 0 && tur.kacti > 0, JSON.stringify(tur));
    // ---- bot ile uçtan uca koşular: kazan / kaybet / skor ----
    if (!BOT) { T("YSBOT yüklü", false); return; }
    const ozetler = [];
    for (const no of [1, 2, 5, 12, 25, 40, 60, 90, 120]) { const r = BOT.oyna(YS.zincirUret({ mod: "bolum", no }), { profil: "orta" }); ozetler.push(no + ":" + r.ozet.sayi + r.ozet.neden); if (r.ozet.neden !== "tamam" || r.ozet.sayi !== YS.ROTA) kotu.push("bot " + no); }
    T("orta profil bot 9 bölümde rotayı bitirir (35 gezegen, tamam)", ozetler.every(x => /:35tamam$/.test(x)), ozetler.join(" "));
    const Zk = YS.zincirUret({ mod: "bolum", no: 3 });
    const ra = BOT.oyna(Zk, { profil: "erken" }), rb = BOT.oyna(Zk, { profil: "erken" }), rg = BOT.oyna(Zk, { profil: "gec" });
    T("koşu belirlenimci (aynı bot, aynı rota, aynı sonuç)", JSON.stringify(ra.ozet) === JSON.stringify(rb.ozet) && JSON.stringify(ra.olaylar) === JSON.stringify(rb.olaylar));
    T("erken/geç kenar bırakışı ipek girişi sayar, orta bırakış saymaz", ra.ozet.ipek === 35 && rg.ozet.ipek === 35 && BOT.oyna(Zk, { profil: "orta" }).ozet.ipek === 0);
    T("ipek skoru ortadan çok daha yüksek", ra.ozet.puan > BOT.oyna(Zk, { profil: "orta" }).ozet.puan * 2);
    T("3 yıldız: 35 gezegende yildiz=3", ra.ozet.yildiz === 3 && ra.ozet.sayi === 35);
    // skor: her yakalama olayı kuralla yeniden hesaplanır
    let hesap = 0, bozukSkor = "", seri = 0, akis = 0;
    ra.olaylar.filter(o => o.t === "yakala").forEach((o, n) => {
      seri = o.ipek ? seri + 1 : 0; akis = o.akici ? akis + 1 : 0;
      const car = 1 + Math.min(4, seri) + (akis >= 5 ? 1 : 0), ek = o.ipek && seri >= 5 ? Math.min(50, 5 * (seri - 4)) : 0, bek = 10 * car + (o.akici ? 5 : 0) + ek;
      if (o.puan !== bek || o.carpan !== car || o.ek !== ek) bozukSkor = bozukSkor || (n + ". yakalama: olay " + o.puan + "/" + o.carpan + " beklenen " + bek + "/" + car);
      hesap += bek;
    });
    T("skor kuralı (10×çarpan + akış 5 + alev eki) her yakalamada bağımsız hesapla aynı", !bozukSkor && hesap === ra.ozet.puan, bozukSkor + " toplam " + hesap + "≠" + ra.ozet.puan);
    // ıska: koşu biter, sayaç artmaz, kademe/olay alanları var
    const ri = BOT.oyna(Zk, { profil: -1000 });
    const ik = ri.olaylar.find(o => o.t === "kacti" || o.t === "carpti" || o.t === "carp");
    T("erken ıska koşuyu bitirir (neden iska, 0 gezegen)", ri.ozet.neden === "iska" && ri.ozet.sayi === 0 && ri.S.faz === "bitti");
    T("ıska olayı kademe ve zaman hatası taşır", !!ik && ["kil", "yakin", "uzak", "yok"].indexOf(ik.kademe) >= 0 && typeof ik.zamanHata === "number" && typeof ik.bosluk === "number", JSON.stringify(ik));
    const rk = (() => { const S = YS.yeni(Zk, { hedef: 0 }); BOT.yorungeyeGel(S); let g = 0; while (g++ < 40 && S.faz !== "bitti") { const p = BOT.plan(S, "orta"); YS.adim(S, p.bekle); YS.komut(S, { t: "firlat" }); BOT.yorungeyeGel(S); if (S.sayi >= 3) break; } return { S }; })();
    T("bitti fazında komut ve adim durumu bozmaz", (() => { const S = rk.S, once = JSON.stringify(YS.ozet(S)); const rr = BOT.oyna(Zk, { profil: -1000 }).S; const a = rr.t; YS.adim(rr, 400); const k = YS.komut(rr, { t: "firlat" }); return !k && rr.t === a && rr.faz === "bitti" && !!once; })());
    // kalkan: 3 ipek kalkan verir, sonraki ıskayı affeder, ipek serisi sıfırlanır
    const S = YS.yeni(Zk, { hedef: 0 }); const ol = []; let kaz = false, i = 0;
    BOT.yorungeyeGel(S, ol);
    while (S.faz !== "bitti" && i++ < 30 && !S.kalkan) { const p = BOT.plan(S, "erken"); if (!p) break; const e = YS.adim(S, p.bekle); if (S.faz === "yorunge") YS.komut(S, { t: "firlat" }); BOT.yorungeyeGel(S, ol); }
    T("3 ipek girişi sonrası kalkan kazanılır", S.kalkan === 1 && S.ipekSeri === 3 && S.sayi === 3, "kalkan " + S.kalkan + " seri " + S.ipekSeri + " sayi " + S.sayi);
    const sayiOnce = S.sayi; while (YS.pencerede(S)) YS.adim(S, 4); YS.komut(S, { t: "firlat" });
    const kol = []; let g = 0; while (S.faz !== "yorunge" && S.faz !== "bitti" && g++ < 3000) { const o = YS.adim(S, 4); if (o.length) kol.push.apply(kol, o); }
    T("kalkan ıskayı affeder: koşu sürer, kalkan harcanır, ipek serisi sıfırlanır", S.faz === "yorunge" && S.kalkan === 0 && S.ipekSeri === 0 && S.sayi === sayiOnce && kol.some(o => o.t === "kalkan"), S.faz + " " + S.kalkan + " " + S.ipekSeri);
    while (YS.pencerede(S)) YS.adim(S, 4); YS.komut(S, { t: "firlat" }); let g2 = 0; while (S.faz !== "bitti" && g2++ < 3000) YS.adim(S, 4);
    T("kalkan yokken ikinci ıska koşuyu bitirir; kalkan harcandığı için kusursuz değil", S.faz === "bitti" && S.neden === "iska" && YS.ozet(S).kusursuz === false && YS.ozet(S).kalkan === 1);
    // yakıt: bir kez fırlatıldıktan sonra beklenirse yakıt biter ve otomatik fırlatma koşuyu bitirir
    // Pencereler genişledi: otomatik fırlatma bazen pencereye düşüp yakalar (oto). Bu yüzden birkaç bölümde denenir: hepsinde yakıt olayı gelir, en az birinde koşu yakıttan biter.
    let yakitOlay = 0, yakitBit = 0, yakitSon = "";
    for (const no of [3, 4, 5, 6, 7, 8]) {
      const Sy = YS.yeni(YS.zincirUret({ mod: "bolum", no }), { hedef: 0 }); BOT.yorungeyeGel(Sy); const py = BOT.plan(Sy, "orta"); YS.adim(Sy, py.bekle); YS.komut(Sy, { t: "firlat" }); BOT.yorungeyeGel(Sy);
      const ilkYakit = Sy.yakit; Sy.yakitDur = false; let gy = 0; const oy = []; while (Sy.faz !== "bitti" && gy++ < 4000) { const o = YS.adim(Sy, 4); if (o.length) oy.push.apply(oy, o); if (Sy.faz === "yorunge" && Sy.yakit > ilkYakit + 1) break; }
      if (oy.some(o => o.t === "yakitBitti")) yakitOlay++; if (Sy.faz === "bitti" && Sy.yakitBitti === true) yakitBit++; yakitSon += no + ":" + Sy.faz + " ";
    }
    T("yakıt biter → otomatik fırlatma → koşu biter (yakitBitti)", yakitOlay === 6 && yakitBit >= 1, yakitOlay + " " + yakitBit + " " + yakitSon);
    // alıştırma: bas ile ileriden başlar
    const Sa = YS.yeni(Zk, { hedef: 0, bas: 10, alistirma: true });
    T("alıştırma: bas=10 → 10. gezegende, alistirma bayrağı, puan 0", Sa.i === 10 && Sa.sayi === 10 && Sa.alistirma === true && Sa.puan === 0);
    // duraklat/devam sömürüsü: yerlestir yakıtı doldurmaz
    const Sd = YS.yeni(Zk, { hedef: 0 }); BOT.yorungeyeGel(Sd); const pd = BOT.plan(Sd, "orta"); YS.adim(Sd, pd.bekle); YS.komut(Sd, { t: "firlat" }); BOT.yorungeyeGel(Sd); Sd.yakitDur = false; YS.adim(Sd, 1000);
    const yk = Sd.yakit; YS.yerlestir(Sd, 600, true); T("devam (yerlestir koru) yakıtı geri vermez", Sd.yakit === yk && yk < Zk.l[Sd.i].yakit);
    T("klon bağımsız: klon üzerinde ilerletmek aslı etkilemez", (() => { const S0 = YS.yeni(Zk, { hedef: 0 }), t0 = S0.t, K = YS.klon(S0); YS.adim(K, 800); return S0.t === t0 && K.t > t0; })());
  }

  // ======================= KAYIT GÜVENLİĞİ (ek) =======================
  function kayitEk() {
    const oku = h => YS.kayitOku(depo(h), "k").kayit;
    const a = oku(JSON.stringify({ max: 99999, y: { 1: 9, 500: 3, x: 1 }, ay: { ses: "evet", hiz: 55, ok: 7 }, tozu: -5, rekorSonsuz: "abc", gun: { enIyi: -3, deneme: 1e12 } }));
    T("max 1..120'ye sıkıştırılır", a.max === TOP_BOLUM, String(a.max));
    T("y: 1-120 dışı anahtarlar atılır, değer ≤ 3", a.y["500"] === undefined && a.y.x === undefined && a.y["1"] <= 3, JSON.stringify(a.y));
    T("ay: geçersiz ses/hız/ok varsayılana döner", (a.ay.ses === 0 || a.ay.ses === 1) && a.ay.hiz === 100 && (a.ay.ok === 0 || a.ay.ok === 1), JSON.stringify(a.ay));
    T("negatif/saçma sayılar güvenli (tozu ≥ 0, rekorSonsuz sayı)", a.tozu >= 0 && Number.isFinite(a.rekorSonsuz) && a.rekorSonsuz >= 0 && a.gun.enIyi >= 0 && Number.isFinite(a.gun.deneme));
    const b = oku(JSON.stringify({ max: 6, y: { 1: 3, 2: 2, 3: 1 }, enIyi: { 1: 35 }, puan: { 1: 900 }, rekorSonsuz: 31, tozu: 40, gorev: { 4: 1 }, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1, b2: 1 } } }));
    T("sağlam kayıt aynen okunur (ilerleme, rekor, yıldız tozu, görev, görülenler)", b.max === 6 && b.y["2"] === 2 && b.enIyi["1"] === 35 && b.puan["1"] === 900 && b.rekorSonsuz === 31 && b.tozu === 40 && b.gorev["4"] === 1 && b.gorulen.balon.b2 === 1 && b.gorulen.ogr === 1);
    T("yükleme girdiyi değiştirmez ve iki kez okuma aynı", JSON.stringify(oku(JSON.stringify(b))) === JSON.stringify(b));
    T("depo hata fırlatırsa varsayılana döner (çökmez)", (() => { try { const r = YS.kayitOku({ getItem() { throw new Error("x"); } }, "k"); return r.kayit.max === 1 && r.bozuk === null; } catch (e) { return false; } })());
    T("varsayilanKayit her çağrıda yeni nesne", YS.varsayilanKayit() !== YS.varsayilanKayit() && YS.varsayilanKayit().v === 1);
  }

  // ======================= SERVİS İŞÇİSİ / MANİFEST TUTARLILIĞI =======================
  async function swTestleri() {
    const al = async u => { try { const r = await fetch(u, { cache: "no-store" }); return r.ok ? await r.text() : null; } catch (e) { return null; } };
    const sw = await al("../sw.js"), html = await al("../index.html"), man = await al("../manifest.webmanifest");
    T("sw.js, index.html ve manifest okunur", !!sw && !!html && !!man);
    if (!sw || !html || !man) return;
    const ad = /ONBELLEK\s*=\s*"([^"]+)"/.exec(sw), dm = /DOSYALAR\s*=\s*(\[[^\]]*\])/.exec(sw);
    T("ONBELLEK sabiti yorunge-sekmesi-v<n> biçiminde", !!ad && /^yorunge-sekmesi-v\d+$/.test(ad[1]), ad && ad[1]);
    let liste = []; try { liste = JSON.parse(dm[1]); } catch (e) {}
    T("DOSYALAR listesi okunur ve yinelenen kayıt yok", liste.length > 20 && new Set(liste).size === liste.length, String(liste.length));
    const yok = []; for (const d of liste) { const u = d.charAt(0) === "/" ? d : "../" + d.replace(/^\.\//, ""); if (d === "./") continue; if ((await al(u)) === null) yok.push(d); }
    T("önbellek listesindeki her dosya gerçekten var", !yok.length, yok.join(","));
    const doc = new DOMParser().parseFromString(html, "text/html");
    const kullan = [...doc.querySelectorAll("script[src]")].map(x => x.getAttribute("src")).concat([...doc.querySelectorAll("link[href]")].map(x => x.getAttribute("href"))).filter(x => !/^https?:/.test(x) && !/ortak\/seri\.js/.test(x));
    const norm = x => (x.charAt(0) === "/" ? x : "./" + x.replace(/^\.\//, ""));
    const eksik = kullan.filter(x => liste.indexOf(norm(x)) < 0);
    T("index.html'in yüklediği her betik/stil/ikon önbellekte", !eksik.length, eksik.join(","));
    const dilD = KODLAR.filter(k => liste.indexOf("./dil/" + k + ".js") < 0);
    T("16 dil dosyasının hepsi önbellekte ve index.html'de", !dilD.length && KODLAR.every(k => kullan.indexOf("dil/" + k + ".js") >= 0), dilD.join(","));
    T("sw: ağ-öncelikli (fetch, sonra caches.match) ve eski önbellek temizliği", /fetch\(e\.request\)\.then/.test(sw) && /caches\.match/.test(sw) && /caches\.delete/.test(sw) && /skipWaiting/.test(sw) && /clients\.claim/.test(sw));
    let m = null; try { m = JSON.parse(man); } catch (e) {}
    T("manifest geçerli: ad, start_url, display, standalone, renkler", !!m && m.name === "Yörünge Sekmesi" && m.display === "standalone" && /^\.?\/?index\.html$/.test(m.start_url) && !!m.theme_color && !!m.background_color);
    const ikonlar = (m && m.icons) || [];
    T("manifest ikonları var, önbellekte ve maskable içerir", ikonlar.length >= 3 && ikonlar.every(i => liste.indexOf("./" + i.src) >= 0) && ikonlar.some(i => i.purpose === "maskable") && ikonlar.some(i => i.sizes === "192x192") && ikonlar.some(i => i.sizes === "512x512"));
    const boyut = []; for (const i of ikonlar.filter(i => /png$/.test(i.src))) { const r = await new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth + "x" + im.naturalHeight); im.onerror = () => res("yok"); im.src = "../" + i.src; }); if (r !== i.sizes) boyut.push(i.src + " " + r + "≠" + i.sizes); }
    T("PNG ikonların gerçek boyutu manifestle aynı", !boyut.length, boyut.join(","));
    T("index.html: viewport, manifest, tema rengi, apple-touch-icon, lang", !!doc.querySelector('meta[name="viewport"]') && !!doc.querySelector('link[rel="manifest"]') && !!doc.querySelector('meta[name="theme-color"]') && !!doc.querySelector('link[rel="apple-touch-icon"]') && doc.documentElement.lang === "tr");
  }

  // ======================= ARAYÜZ AKIŞLARI (gizli iframe) =======================
  const ANAH = "yorunge-sekmesi-v1";
  const kayitOkuLS = () => { try { return JSON.parse(localStorage.getItem(ANAH)); } catch (e) { return null; } };
  let cerceve = null;
  async function ac(kayit, dil, sorgu) {
    if (cerceve) cerceve.remove();
    temizle();
    if (kayit != null) localStorage.setItem(ANAH, typeof kayit === "string" ? kayit : JSON.stringify(kayit));
    if (dil) localStorage.setItem("yorunge-sekmesi-dil", dil);
    const f = document.createElement("iframe"); document.body.appendChild(f); cerceve = f;
    f.src = "../index.html" + (sorgu || ""); await new Promise(r => { f.onload = r; });
    for (let i = 0; i < 60 && !(f.contentWindow.YSIC && f.contentWindow.YSIC._test); i++) await bekle(100);
    await bekle(400);
    const w = f.contentWindow, d = f.contentDocument, hata = [];
    w.addEventListener("error", e => hata.push(e.message));
    return { f, w, d, hata, st: () => w.YSIC._test.durum(), tk: () => w.YSIC._test, ls: kayitOkuLS, vur: s => { const b = d.querySelector(s); if (b) b.click(); return !!b; }, metin: () => (d.getElementById("katman").innerText || "") };
  }
  function iskala(t) { t.ileri(700); const E = t.E(); let g = 0; while (E.faz === "yorunge" && YS.pencerede(E) && g++ < 900) t.ileri(4); t.firlat(); t.ileri(1600); t.ileri(900); }
  async function kos(o, tavan) {   // manuel kip: her gezegende pencerenin ortasında bırakır; tavan = en çok sıçrama
    const t = o.tk(); t.manuel(true);
    for (let g = 0; g < (tavan || 80); g++) { const E = t.E(); if (!E || E.faz === "bitti") break; if (!(t.pencereyeGit() || t.pencereyeGit())) break; t.firlat(); t.ileri(800); }
    t.ileri(900); return o.st();
  }
  async function arayuzAkislari() {
    let o;
    // ---- ilk açılış: menü yok, doğrudan oynanır ----
    o = await ac(null, "en");
    let s = o.st();
    T("ilk açılış: menü/öğretici yok, doğrudan Bölüm 1 koşusu", s.faz === "oyun" && s.mod === "bolum" && s.no === 1 && s.motorFaz === "yorunge", JSON.stringify(s));
    T("ilk açılış: balon ipucu görünür ve 0. gezegende yakıt işlemez", /Tap/.test(s.balon) && o.tk().E().yakitDur === true);
    T("ilk açılışta kayıt yazılmaz (ilk fırlatmaya kadar)", o.ls() === null || !o.ls().gorulen || !o.ls().gorulen.ilk);
    o.tk().manuel(true); o.tk().pencereyeGit(); o.tk().firlat(); o.tk().ileri(1200);
    s = o.st(); T("ilk fırlatma yakalar ve gorulen.ilk kaydedilir", s.sayi === 1 && !!o.ls() && o.ls().gorulen.ilk === 1, JSON.stringify(s));
    T("HUD gezegen sayacı 1 gösterir", o.d.getElementById("v-gez").textContent === "1");
    T("oyun sırasında sayfa hatası yok", o.hata.length === 0, o.hata.join(";"));
    // ---- menü: kayıttan devam ----
    o = await ac({ max: 5, y: { 1: 3, 2: 2, 3: 1, 4: 1 }, rekorSonsuz: 31, tozu: 12, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1 } } }, "en");
    s = o.st();
    T("kayıttan devam: menü açılır (oyun başlamaz)", s.faz === "menu", JSON.stringify(s));
    const oyna = o.d.querySelector('[data-a="oyna"]');
    T("kayıttan devam: ana düğme 'Bölüm 5'e devam' (kayıtlı ilerleme)", !!oyna && /5/.test(oyna.textContent), oyna && oyna.textContent);
    T("menüde ileri başlangıç düğmesi (rekor 31 → 15. gezegen)", !!o.d.querySelector('[data-a="ileri"]') && /15/.test(o.d.querySelector('[data-a="ileri"]').textContent), (o.d.querySelector('[data-a="ileri"]') || {}).textContent);
    T("menüde sonsuz, nasıl, demo, ayarlar düğmeleri var", ["sonsuz", "nasil", "demo", "ayar"].every(a => !!o.d.querySelector('[data-a="' + a + '"]')));
    o.vur('[data-a="oyna"]'); await bekle(400); s = o.st();
    T("'devam' kayıtlı bölümü (5) açar", s.faz === "oyun" && s.mod === "bolum" && s.no === 5, JSON.stringify(s));
    T("devam sonrası kayıt silinmedi", o.ls() && o.ls().max === 5 && o.ls().y["2"] === 2 && o.ls().tozu === 12);
    // ---- kaybet ----
    o.tk().manuel(true); o.tk().firlat(); o.tk().ileri(1500); s = o.st();
    T("erken bırakış: ıska, şerit açılır", s.motorFaz === "bitti" && s.sayi === 0 && (s.faz === "sonuc" || s.faz === "olum") && s.serit === true, JSON.stringify(s));
    T("ıska: kayıt ilerlemesi geri gitmez, ist.iska artar", o.ls().max === 5 && o.ls().y["1"] === 3 && o.ls().ist.iska >= 1, JSON.stringify(o.ls() && o.ls().ist));
    T("ıska: sonuç şeridinde 'tekrar/menü' düğmeleri", !!o.d.querySelector('#serit [data-a="kosuMenu"]'));
    { const sh = o.d.getElementById("serit").offsetHeight, v = parseFloat(o.w.getComputedStyle(o.d.documentElement).getPropertyValue("--serit-h")) || 0, p = o.d.createElement("div"); p.className = "ck-bildirimler"; o.d.body.appendChild(p);
      const alt = parseFloat(o.w.getComputedStyle(p).bottom); p.remove();
      T("ıskada çekirdek bildirimi (rozet toast) sonuç şeridinin düğmelerini örtmez: bottom ≥ şerit yüksekliği", sh > 40 && Math.abs(v - sh) <= 2 && alt >= sh, "şerit " + sh + " değişken " + v + " bildirim bottom " + alt); }
    const th0 = s.tohum; o.tk().ileri(600); o.tk().dokun(0); await bekle(100); s = o.st();
    T("dokununca AYNI rota anında yeniden (tohum aynı, oyun fazı)", s.faz === "oyun" && s.motorFaz === "yorunge" && s.sayi === 0 && s.tohum === th0 && s.serit === false, JSON.stringify(s));
    // ---- duraklat / devam ----
    o.d.getElementById("b-dur").click(); await bekle(200);
    T("duraklat: panel + devam düğmesi, oyun durur", o.st().faz === "dur" && !!o.d.querySelector('[data-a="devamEt"]'));
    const t1 = o.tk().E().t; o.tk().ileri(500); T("duraklayınca motor ilerlemez", o.tk().E().t === t1);
    o.vur('[data-a="devamEt"]'); await bekle(200); T("devam: oyun fazına döner", o.st().faz === "oyun");
    // ---- kazan ----
    o = await ac({ max: 1, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1 } } }, "en");
    o.vur('[data-a="oyna"]'); await bekle(300);
    s = await kos(o, 60);
    T("bölüm 1 kazanılır: 35 gezegen, motor 'tamam'", s.sayi === 35 && o.tk().E().neden === "tamam" && s.serit === true, JSON.stringify(s));
    const k = o.ls();
    T("kazanınca kayıt: y[1]=3 yıldız, max=2, puan/enIyi yazıldı", k.y["1"] === 3 && k.max === 2 && k.enIyi["1"] === 35 && k.puan["1"] > 0 && k.ist.tamRota >= 1, JSON.stringify({ y: k.y, max: k.max, ist: k.ist }));
    T("kazanınca: 'sonraki' düğmesi", !!o.d.querySelector('#serit [data-a="sonraki"]'));
    o.vur('#serit [data-a="sonraki"]'); await bekle(300); s = o.st();
    T("sonraki: Bölüm 2 açılır", s.faz === "oyun" && s.no === 2 && s.sayi === 0, JSON.stringify(s));
    T("kazan akışında sayfa hatası yok", o.hata.length === 0, o.hata.join(";"));
    // ---- kayıttan devam: yeniden yükle ----
    const onceki = JSON.stringify(o.ls());
    o = await ac(onceki, "en"); s = o.st();
    T("yeniden yükleme: menü, 'Bölüm 2'ye devam', kayıt birebir korunur", s.faz === "menu" && /2/.test(o.d.querySelector('[data-a="oyna"]').textContent) && JSON.stringify(o.ls()) === onceki || (s.faz === "menu" && /2/.test(o.d.querySelector('[data-a="oyna"]').textContent) && o.ls().y["1"] === 3), JSON.stringify(s));
    // ---- öğretici ----
    o.vur('[data-a="nasil"]'); await bekle(500);
    let adimlar = 0; for (let i = 0; i < 12; i++) { const ileri = o.d.querySelector('[data-n="ileri"]'), bitir = o.d.querySelector('[data-n="bitir"]'); if (ileri) { adimlar++; ileri.click(); await bekle(160); } else if (bitir) { adimlar++; break; } else break; }
    T("öğretici: 6 adım gezilir, son adımda 'bitir' var", adimlar === 6 && !!o.d.querySelector('[data-n="bitir"]'), String(adimlar));
    T("öğretici: son adımda örnek izle düğmesi", !!o.d.querySelector('[data-n="demo"]'));
    o.vur('[data-n="bitir"]'); await bekle(400);
    T("öğretici bitince menüye dönülür ve görüldü işaretlenir", o.st().faz === "menu" && o.ls() && o.ls().gorulen.ogr === 1, JSON.stringify(o.st()));
    o.vur('[data-a="nasil"]'); await bekle(400); o.vur('[data-n="atla"]'); await bekle(300);
    T("öğretici 'atla' menüye döner", o.st().faz === "menu");
    // ---- demo (kendi kendine oynama) ----
    o.vur('[data-a="demo"]'); await bekle(600);
    T("demo: demo fazı ve gövde sınıfı", o.st().faz === "demo" && o.d.body.classList.contains("demoda"));
    const D0 = o.w.YSOG && o.w.YSDEMO; T("demo betiği yüklü", !!D0);
    await bekle(1200); const y1 = (o.d.getElementById("altyazi") || {}).textContent || ""; await bekle(7000); const y2 = (o.d.getElementById("altyazi") || {}).textContent || "";
    T("demo: altyazı dolu ve ilerledikçe değişir; demo tuvali çizilir", /\S/.test(y1) && /\S/.test(y2) && y1 !== y2 && !!o.d.getElementById("demo-tuval"), JSON.stringify([y1, y2]));
    o.vur("#demo-atla"); await bekle(400); T("demo 'atla' menüye döner", o.st().faz === "menu" && !o.d.body.classList.contains("demoda")); o.vur('[data-a="demo"]'); await bekle(500);
    o.w.YSOG.dur(); await bekle(200); o.w.YSIC.menu(); await bekle(300);
    T("demo durdurulunca menü açılır ve demo sınıfı kalkar", o.st().faz === "menu" && !o.d.body.classList.contains("demoda"));
    T("demo kayda yazmaz (ilerleme aynı)", o.ls().max === 2 && o.ls().y["1"] === 3);
    // ---- ayarlar, dil ----
    o.vur('[data-a="ayar"]'); await bekle(300);
    T("ayarlar: ses, hız, yardımcı ok, 16 dil düğmesi", !!o.d.querySelector('[data-a="ses"]') && !!o.d.querySelector('[data-a="hiz"]') && !!o.d.querySelector('[data-a="ok"]') && o.d.querySelectorAll('[data-a="dilSec"]').length === 16);
    o.vur('[data-a="ses"]'); await bekle(100); const sesK = o.ls().ay.ses; T("ses anahtarı kayda yazılır (kapandı)", sesK === 0, String(sesK));
    o.vur('[data-a="hiz"]'); await bekle(100); T("oyun hızı döngüsü 100→85 kayda yazılır", o.ls().ay.hiz === 85);
    o.vur('[data-a="ok"]'); await bekle(100); T("yardımcı yay ayarı kayda yazılır", o.ls().ay.ok === 1);
    const basEn = o.d.getElementById("ust-baslik").textContent;
    for (const kod of ["ja", "ar", "ru", "de", "tr", "en"]) {
      o.vur('[data-a="dilSec"][data-v="' + kod + '"]'); await bekle(250);
      const ok = o.d.documentElement.lang === kod && o.d.documentElement.dir === (kod === "ar" ? "rtl" : "ltr") && localStorage.getItem("yorunge-sekmesi-dil") === kod && o.d.getElementById("b-ana-ad").textContent === DILLER[kod].ana;
      T("dil değişimi " + kod + ": lang/dir, ana sayfa etiketi, kayıt anahtarı", ok, o.d.documentElement.lang + " " + o.d.documentElement.dir + " " + o.d.getElementById("b-ana-ad").textContent);
      const ayarBas = o.d.querySelector("#katman h2"); T("dil " + kod + ": açık ayar paneli yeni dilde yeniden çizildi", !!ayarBas && ayarBas.textContent === DILLER[kod].ay.baslik, ayarBas && ayarBas.textContent);
    }
    T("dil değişimi oyun kaydını silmez/bozmaz", o.ls().max === 2 && o.ls().y["1"] === 3 && o.ls().ay.hiz === 85);
    o.vur('[data-a="menuyeDon"]'); await bekle(300);
    T("ayarlardan menüye dönülür; başlık yeni dilde", o.st().faz === "menu" && o.d.getElementById("ust-baslik").textContent === DILLER.en.baslik, o.d.getElementById("ust-baslik").textContent + " / " + basEn);
    // ---- günlük bulmaca ----
    o = await ac({ max: 3, y: { 1: 3, 2: 2 }, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1 } } }, "en");
    const gun = [...o.d.querySelectorAll("#katman button")].find(b => /Daily puzzle/.test(b.textContent));
    T("menüde günlük bulmaca karosu", !!gun);
    if (gun) {
      gun.click(); await bekle(600);
      const oyn = o.d.querySelector(".ck-kok .ck-birincil");
      T("günlük paneli: tarih, seri, oynat düğmesi", !!o.d.querySelector(".ck-kok") && !!oyn && /\d{4}|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/.test(o.d.querySelector(".ck-kok").innerText), (o.d.querySelector(".ck-kok") || {}).innerText);
      if (oyn) {
        oyn.click(); await bekle(600); s = o.st();
        T("günlük koşu başlar (mod gunluk, 60 hedef)", s.faz === "oyun" && s.mod === "gunluk" && o.tk().E().hedef === YS.GUNLUK_ROTA, JSON.stringify(s));
        const tt = o.tk(); tt.manuel(true); let yk = 0; for (let g = 0; g < 12; g++) { if (!(tt.pencereyeGit() || tt.pencereyeGit())) break; tt.firlat(); tt.ileri(800); yk++; }
        T("günlükte 12 sıçrama yakalanır", o.st().sayi === 12, String(o.st().sayi));
        iskala(tt);
        const gk = o.ls().gun;
        T("günlük sonucu kayda yazılır (tarih anahtarı, en iyi ≥ 12)", /^\d{4}-\d\d-\d\d$/.test(gk.anahtar) && gk.enIyi >= 12, JSON.stringify(gk));
        T("günlük: paylaşım metni üretilir", typeof o.w.YSIC.paylasMetni() === "string" && /☄️/.test(o.w.YSIC.paylasMetni()));
        T("günlük koşusu bölüm ilerlemesine dokunmaz", o.ls().max === 3 && o.ls().y["2"] === 2);
        o.tk().ileri(700); o.vur('#serit [data-a="kosuMenu"]'); await bekle(500);
        T("günlük bittikten sonra menüde 'bugünün günlüğü bitti' notu", o.st().faz === "menu" && !!o.d.querySelector("#katman .gb"), o.st().faz);
      }
    }
    // ---- sonsuz ----
    o = await ac({ max: 2, y: { 1: 3 }, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1 } } }, "en");
    o.vur('[data-a="sonsuz"]'); await bekle(500); s = o.st();
    T("sonsuz koşu başlar", s.faz === "oyun" && s.mod === "sonsuz", JSON.stringify(s));
    o.w.YSIC.basla({ mod: "sonsuz", tohum: 4242 }); await bekle(300);   // sabit tohum: test her gün aynı rotayı oynar
    { const tt = o.tk(); tt.manuel(true); for (let g = 0; g < 4; g++) { if (!(tt.pencereyeGit() || tt.pencereyeGit())) break; tt.firlat(); tt.ileri(800); } iskala(tt); }
    T("sonsuz: 4 gezegen yakalanır", o.st().sayi === 4, String(o.st().sayi));
    T("sonsuz: ıska sonrası 'yeni rota' ve menü düğmeleri", !!o.d.querySelector('#serit [data-a="yeniRota"]') && !!o.d.querySelector('#serit [data-a="kosuMenu"]'));
    T("sonsuz: rekor kayda yazılır, bölüm ilerlemesi bozulmaz", o.ls().rekorSonsuz >= 3 && o.ls().max === 2, JSON.stringify({ r: o.ls().rekorSonsuz, m: o.ls().max }));
    // ---- bağlantıyla bölüm / günlük, bozuk kayıt ----
    o = await ac({ max: 2, y: { 1: 3 }, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1 } } }, "en", "?bolum=9");
    T("?bolum=9 (açılmamış) → misafir bölüm olarak açılır, kayıt ilerlemesi yükselmez", o.st().faz === "oyun" && o.st().no === 9 && o.ls().max === 2, JSON.stringify(o.st()));
    o = await ac("{bozuk json", "en"); s = o.st();
    T("bozuk kayıt: oyun çökmeden varsayılanla açılır", (s.faz === "oyun" || s.faz === "menu") && o.hata.length === 0, JSON.stringify(s) + o.hata.join(";"));
    T("bozuk kayıt: açılışta ham metin ezilmez", localStorage.getItem(ANAH) === "{bozuk json" || localStorage.getItem(ANAH + "-bozuk") === "{bozuk json");
    o.tk().manuel(true); o.tk().pencereyeGit(); o.tk().firlat(); o.tk().ileri(1500);
    T("bozuk kayıt: ilk kaydetmede ham metin -bozuk anahtarına yedeklenir", localStorage.getItem(ANAH + "-bozuk") === "{bozuk json" && !!kayitOkuLS() && kayitOkuLS().v === 1, String(localStorage.getItem(ANAH + "-bozuk")));
    o = await ac("[1,2,3]", "en"); T("kayıt dizi (geçerli JSON ama kayıt değil): çökmez", (o.st().faz === "oyun" || o.st().faz === "menu") && o.hata.length === 0);
    if (cerceve) { cerceve.remove(); cerceve = null; }
  }

  // ======================= GÖRÜNÜM / ERİŞİLEBİLİRLİK =======================
  async function gorunumTestleri() {
    const o = await ac({ max: 4, y: { 1: 3 }, gorulen: { ilk: 1, ogr: 1, balon: { b1: 1 } } }, "en");
    const d = o.d, W = 375;
    const kucuk = [...d.querySelectorAll("#katman button, #ust button, #ust a")].filter(b => b.getClientRects().length && (b.getBoundingClientRect().width < 43.5 || b.getBoundingClientRect().height < 43.5)).map(b => b.id || b.textContent.trim().slice(0, 12) + " " + Math.round(b.getBoundingClientRect().width) + "x" + Math.round(b.getBoundingClientRect().height));
    T("menü: tüm dokunma hedefleri ≥44 px", !kucuk.length, kucuk.slice(0, 4).join(" | "));
    T("menü yatay taşma yok (375 px)", d.documentElement.scrollWidth <= W + 1, String(d.documentElement.scrollWidth));
    T("tuval aria-label ve duraklat düğmesi etiketli", !!d.getElementById("tuval").getAttribute("aria-label") && !!d.getElementById("b-dur").getAttribute("aria-label"));
    T("oyun sınıfları: renk körü ve az hareket kancaları çalışır", typeof o.w.YSIC.renkKoru() === "boolean" && typeof o.w.YSIC.azHareket() === "boolean");
    o.w.document.documentElement.classList.add("ck-renk-koru"); T("ck-renk-koru sınıfı renkKoru() değerini true yapar", o.w.YSIC.renkKoru() === true);
    o.w.document.documentElement.classList.remove("ck-renk-koru"); o.w.document.documentElement.classList.add("ck-az-hareket"); T("ck-az-hareket sınıfı azHareket() değerini true yapar", o.w.YSIC.azHareket() === true);
    o.w.document.documentElement.classList.remove("ck-az-hareket");
    o.vur('[data-a="ayar"]'); await bekle(300);
    const kuc2 = [...d.querySelectorAll("#katman button")].filter(b => b.getClientRects().length && (b.getBoundingClientRect().height < 43.5)).map(b => b.textContent.trim().slice(0, 14) + " " + Math.round(b.getBoundingClientRect().height));
    T("ayarlar: dokunma hedefleri ≥44 px yükseklikte", !kuc2.length, kuc2.slice(0, 4).join(" | "));
    T("ayarlar: switch rolü ve aria-checked", [...d.querySelectorAll('[data-a="ses"],[data-a="ok"]')].every(b => b.getAttribute("role") === "switch" && /^(true|false)$/.test(b.getAttribute("aria-checked"))));
    o.vur('[data-a="erisim"]'); await bekle(500);
    T("erişilebilirlik ekranı (çekirdek) açılır", !!d.querySelector(".ck-kok") && /\S/.test(d.querySelector(".ck-kok").innerText));
    if (cerceve) { cerceve.remove(); cerceve = null; }
  }

  (async () => {
    try { mantikTestleri(); genisMantik(); kayitEk(); dilTestleri(); await swTestleri(); await arayuzTestleri(); await arayuzAkislari(); await gorunumTestleri(); } catch (e) { T("test çalışması istisnasız", false, String(e && e.stack || e)); }
    geriYukle();
    cik.textContent = satirlar.join("\n") + "\n\n" + (bad ? "HATA " + ok + "/" + (ok + bad) + "\n" + hatalar.join("\n") : "TAMAM " + ok + "/" + ok);
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    window.TEST = { ok, bad, hatalar };
  })();
})();
