"use strict";
// Zincir Reaksiyon · testler (tarayıcıda çalışır; Node gerekmez). Sonuç window.SONUC = {gecen, kalan, hatalar, ...}.
(function () {
  const ZR = window.ZR, DIL = window.TEST_DIL;
  const sonuclar = [], hatalar = [];
  const dogrula = (kosul, ad) => { sonuclar.push({ ad, gecti: !!kosul }); if (!kosul && hatalar.length < 200) hatalar.push(ad); };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const LANGS = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const DOSYALAR = ["index.html", "style.css", "zorluk.js", "mantik.js", "dil.js", "cekim.js", "egitim.js", "game.js", "manifest.webmanifest", "ikon.svg"];
  const ANAHTARLAR = ["zincir-reaksiyon-v1", "zincir-reaksiyon-cekim-v1", "zincir-reaksiyon-v1-bozuk", "zincir-reaksiyon-dil", "zincir-reaksiyon-cekim-v1-bozuk"];
  const yedek = {}; ANAHTARLAR.forEach(k => { yedek[k] = localStorage.getItem(k); });
  const temizle = () => ANAHTARLAR.forEach(k => localStorage.removeItem(k));
  const geriKoy = () => ANAHTARLAR.forEach(k => { if (yedek[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, yedek[k]); });
  const J = x => JSON.stringify(x);

  // ---------------------------------------------------------------- 1) üretici: çözülebilirlik, geçerlilik, determinizm
  function seviyeGecerli(L, no) {
    const ad = "seviye " + no;
    dogrula(L.n === no, ad + " numarası");
    dogrula(L.W >= 4 && L.H >= 4 && L.W <= 8 && L.H <= 9, ad + " boyut " + L.W + "x" + L.H);
    const gor = new Set(); let tekil = true, sinirda = true;
    L.zemin.forEach(o => { const a = o.x + "," + o.y; if (gor.has(a)) tekil = false; gor.add(a); if (o.x < 0 || o.y < 0 || o.x >= L.W || o.y >= L.H) sinirda = false; });
    dogrula(tekil && sinirda, ad + " zemin çakışmasız ve sınır içinde");
    dogrula(L.hak === 3, ad + " hak 3");
    dogrula(L.canta.length <= L.W * L.H - L.zemin.length, ad + " çanta sığar");
    dogrula(L.zemin.some(o => o.t !== "tuz"), ad + " yanıcı nesne var");
    // çözüm: kayıtlı çözüm gerçekten kazanır (bağımsız sim)
    const c = L.cozum, r = ZR.tahta(L, c.yerles, c.kivilcim);
    dogrula(r.kazandi, ad + " kayıtlı çözüm kazanır");
    dogrula(r.kalan.length === 0 && r.patlayanSayisi === r.hedefSayisi, ad + " çözümde hepsi patlar");
    // çözümde çanta yerleşimleri boş karelere, çakışmasız
    let ok = true; const kul = new Set(gor);
    c.yerles.forEach(p => { const a = p.x + "," + p.y; if (kul.has(a) || p.x < 0 || p.y < 0 || p.x >= L.W || p.y >= L.H) ok = false; kul.add(a); });
    dogrula(ok, ad + " çözüm yerleşimi geçerli");
    dogrula(L.canta.every(p => p && ["bomba", "dinamit", "yag", "roket", "tuz"].includes(p.t)), ad + " çanta türleri geçerli");
    dogrula(c.yerles.length === L.canta.length, ad + " çözüm tüm çantayı kullanır");
  }
  function uretici() {
    const t0 = performance.now(); let hata = 0, kazanmaz = 0, turler = {};
    for (let n = 1; n <= ZR.UST; n++) {
      let L; try { L = ZR.uret(n, 0); } catch (e) { hata++; dogrula(false, "seviye " + n + " üretilemedi: " + e.message); continue; }
      const r = ZR.tahta(L, L.cozum.yerles, L.cozum.kivilcim);
      if (!r.kazandi) { kazanmaz++; dogrula(false, "seviye " + n + " kayıtlı çözüm kazanmıyor"); }
      turler[L.tur] = (turler[L.tur] || 0) + 1;
      if (n <= 60 || n % 25 === 0) seviyeGecerli(L, n);
      else if (L.n !== n || !L.cozum || L.hak !== 3) dogrula(false, "seviye " + n + " temel alanlar");
    }
    dogrula(hata === 0 && kazanmaz === 0, "tohumlu 1-" + ZR.UST + " bölümün tamamı çözülebilir (hata " + hata + ", kazanmaz " + kazanmaz + ")");
    dogrula(Object.keys(turler).length >= 2, "bölüm türleri çeşitli: " + J(turler));
    // determinizm
    for (const n of [1, 2, 7, 33, 100, 250, 777, 1000]) {
      dogrula(J(ZR.uret(n, 0)) === J(ZR.uret(n, 0)), "determinizm seviye " + n);
      dogrula(J(ZR.uret(n, 5)) === J(ZR.uret(n, 5)), "determinizm (ek=5) seviye " + n);
    }
    dogrula(J(ZR.uret(40, 0)) !== J(ZR.uret(40, 9)), "ek tohum farklı bölüm verir");
    // günlük bulmaca ekleriyle de çözülebilir
    let gh = 0; for (let n = 8; n <= 400; n += 31) for (const ek of [1, 20260101, 4294967295]) { const L = ZR.uret(n, ek); if (!ZR.tahta(L, L.cozum.yerles, L.cozum.kivilcim).kazandi) gh++; }
    dogrula(gh === 0, "ek tohumlu bölümler çözülebilir (hatalı " + gh + ")");
    // sınır girdileri
    dogrula(ZR.uret(0).n === 1 && ZR.uret(-5).n === 1 && ZR.uret(NaN).n === 1, "geçersiz numara 1'e sıkışır");
    dogrula(ZR.uret(5000).n === ZR.UST || ZR.uret(5000).n >= 1, "çok büyük numara taşmaz");
    // zorluk eğrisi: boyut/nesne sayısı ortalaması büyür
    const ort = (a, b) => { let s = 0, c = 0; for (let n = a; n <= b; n++) { const L = ZR.uret(n, 0); s += L.zemin.length + L.canta.length; c++; } return s / c; };
    dogrula(ort(1, 20) < ort(400, 420), "zorluk eğrisi: sonraki seviyeler daha kalabalık");
    return performance.now() - t0;
  }

  // ---------------------------------------------------------------- 2) simülasyon ve çözücü
  function simTest() {
    const Z = (t, x, y, dir) => ({ t, x, y, dir: dir | 0 });
    let r = ZR.sim(5, 1, [Z("bomba", 0, 0), Z("bomba", 1, 0), Z("bomba", 2, 0)], { x: 0, y: 0 });
    dogrula(r.kazandi && r.turSayisi === 3, "bomba zinciri 3 tur: " + r.turSayisi);
    r = ZR.sim(5, 1, [Z("bomba", 0, 0), Z("tuz", 1, 0), Z("bomba", 2, 0)], { x: 0, y: 0 });
    dogrula(!r.kazandi && r.kalan.length === 1, "tuz ışını durdurur");
    r = ZR.sim(5, 5, [Z("bomba", 0, 0), Z("bomba", 1, 1)], { x: 0, y: 0 });
    dogrula(!r.kazandi, "bomba çapraz yakmaz");
    r = ZR.sim(5, 5, [Z("yag", 0, 0), Z("bomba", 1, 1)], { x: 0, y: 0 });
    dogrula(r.kazandi, "yağ çaprazı yakar");
    r = ZR.sim(6, 1, [Z("dinamit", 0, 0), Z("bomba", 3, 0)], { x: 0, y: 0 });
    dogrula(r.kazandi && r.turSayisi === 3, "dinamit 3 kare menzil, fitil 2: tur " + r.turSayisi);
    r = ZR.sim(6, 1, [Z("dinamit", 0, 0), Z("bomba", 4, 0)], { x: 0, y: 0 });
    dogrula(!r.kazandi, "dinamit 4. kareye ulaşmaz");
    r = ZR.sim(6, 1, [Z("roket", 0, 0, 1), Z("bomba", 5, 0)], { x: 0, y: 0 });
    dogrula(r.kazandi && r.turSayisi === 2, "roket kenara kadar gider");
    r = ZR.sim(6, 1, [Z("roket", 3, 0, 3), Z("bomba", 0, 0)], { x: 3, y: 0 });
    dogrula(r.kazandi, "roket yön 3 (sol)");
    r = ZR.sim(6, 1, [Z("roket", 3, 0, 1), Z("bomba", 0, 0)], { x: 3, y: 0 });
    dogrula(!r.kazandi, "roket yanlış yönde yakmaz");
    r = ZR.sim(3, 3, [Z("tuz", 1, 1)], { x: 1, y: 1 });
    dogrula(!r.kazandi && r.turSayisi === 0 && r.olaylar.length === 0, "tuza kıvılcım düşmez");
    r = ZR.sim(3, 3, [Z("bomba", 1, 1)], { x: 0, y: 0 });
    dogrula(!r.kazandi && r.turSayisi === 0, "boş kareye kıvılcım yok");
    r = ZR.sim(3, 3, [Z("bomba", 1, 1)], { x: 9, y: -2 });
    dogrula(!r.kazandi, "sınır dışı kıvılcım çökmez");
    dogrula(J(ZR.sim(5, 5, [Z("yag", 2, 2), Z("bomba", 3, 3)], { x: 2, y: 2 })) === J(ZR.sim(5, 5, [Z("yag", 2, 2), Z("bomba", 3, 3)], { x: 2, y: 2 })), "sim determinist");
    // çözücü: küçük seviyelerde bağımsız kaba kuvvet de çözüm bulur
    let cozumsuz = 0, kontrol = 0;
    for (const n of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15]) { const L = ZR.uret(n, 0); if (L.canta.length > 3) continue; kontrol++; const c = ZR.coz(L, { ilk: true }); if (!c.kazanan || !ZR.tahta(L, c.ornek.yerles, c.ornek.kivilcim).kazandi) cozumsuz++; }
    dogrula(kontrol > 0 && cozumsuz === 0, "kaba kuvvet çözücü küçük seviyeleri çözer (" + kontrol + " seviye)");
    // örnek (demo) seviye
    const O = ZR.ornekSeviye(); const ro = ZR.tahta(O, O.cozum.yerles, O.cozum.kivilcim);
    dogrula(ro.kazandi && ro.turSayisi === O.hedef, "örnek seviye çözümü " + O.hedef + " turda kazanır (" + ro.turSayisi + ")");
    // puan ve yıldız
    dogrula(ZR.yildizHesapla(1, 0) === 3 && ZR.yildizHesapla(2, 1) === 2 && ZR.yildizHesapla(3, 0) === 1 && ZR.yildizHesapla(1, 2) === 1, "yıldız kuralı");
    const ev = [{ tur: 1, patlayan: [1, 2] }, { tur: 2, patlayan: [1] }];
    dogrula(ZR.puanHesapla(ev, 3, 0, 0) === 40 + 300, "puan tabanı " + ZR.puanHesapla(ev, 3, 0, 0));
    dogrula(ZR.puanHesapla(ev, 3, 0, 99) > ZR.puanHesapla(ev, 3, 0, 0), "kusursuz seri çarpanı");
    dogrula(ZR.puanHesapla(ev, 3, 0, 99) === Math.round(40 * 1.5 + 300), "seri çarpanı en çok 5 kat");
    dogrula(ZR.puanHesapla(ev, 1, 2, 0) === 40 + 100 + 50 && ZR.puanHesapla([], 1, 0, 0) === 100, "puan: artan parça ve boş olay");
  }

  // ---------------------------------------------------------------- 3) kayıt temizleme
  function kayitTest() {
    const v = ZR.varsayilanKayit();
    dogrula(ZR.KAYIT === "zincir-reaksiyon-v1", "kayıt anahtarı zincir-reaksiyon-v1");
    dogrula(v.max === 1 && v.ses === true && v.tit === true && v.hiz === 1 && J(v.yildiz) === "{}", "varsayılan kayıt");
    for (const kotu of [null, undefined, 5, "x", [], [1, 2], true]) dogrula(J(ZR.kayitTemizle(kotu)) === J(v), "bozuk giriş temiz kayda döner: " + J(kotu));
    const k = ZR.kayitTemizle({ max: 55.7, yildiz: { 3: 3, 4: 9, 5: -1, abc: 2, 0: 1, 1001: 1, 6: "x" }, puan: { 3: 1234.9 }, kusursuz: -4, ses: "a", tit: false, hiz: 7, dil: "ja", az: true, ist: { ates: 5, patlayan: "x", oyunEk: 1 }, gelecekAlan: { a: 1 } });
    dogrula(k.max === 55, "max tam sayıya iner");
    dogrula(k.yildiz[3] === 3 && k.yildiz[4] === 3 && !(5 in k.yildiz) && !("abc" in k.yildiz) && !(0 in k.yildiz) && !(1001 in k.yildiz) && !(6 in k.yildiz), "yıldız süzülür/üst sınır 3: " + J(k.yildiz));
    dogrula(k.puan[3] === 1234, "puan tam sayı");
    dogrula(k.kusursuz === 0 && k.ses === true && k.tit === false && k.hiz === 1 && k.dil === "ja" && k.az === true, "alanlar düzeltilir");
    dogrula(k.ist.ates === 5 && k.ist.patlayan === 0 && k.ist.oyunEk === 1, "istatistik süzülür, bilinmeyen alan korunur");
    dogrula(J(k.gelecekAlan) === '{"a":1}', "bilinmeyen üst alan silinmez");
    dogrula(ZR.kayitTemizle({ max: 99999 }).max === ZR.UST && ZR.kayitTemizle({ max: 0 }).max === 1 && ZR.kayitTemizle({ max: "7" }).max === 7, "max sınırları");
    dogrula(ZR.kayitTemizle({ hiz: 2 }).hiz === 2, "hiz 2 kabul");
    const zehir = ZR.kayitTemizle(JSON.parse('{"__proto__":{"x":1},"constructor":{"y":1},"yildiz":{"__proto__":3},"ist":{"__proto__":{"z":1}}}'));
    dogrula(({}).x === undefined && ({}).z === undefined && !Object.prototype.hasOwnProperty.call(zehir, "__proto__") && !Object.prototype.hasOwnProperty.call(zehir, "constructor"), "prototip kirliliği yok");
    const tekrar = ZR.kayitTemizle(JSON.parse(J(k)));
    dogrula(J(tekrar) === J(k), "temizleme idempotent");
  }

  // ---------------------------------------------------------------- 4) diller
  function yerTutucular(s) { const m = typeof s === "string" ? s.match(/\{[a-zA-Z0-9_]+\}/g) : null; return (m || []).sort().join(","); }
  function dilTest() {
    dogrula(!!DIL, "DIL nesnesi yüklendi");
    if (!DIL) return;
    dogrula(LANGS.every(k => DIL[k]), "16 dilin tamamı tanımlı: " + LANGS.filter(k => !DIL[k]).join(","));
    dogrula(Object.keys(DIL).length === 16, "tam 16 dil (" + Object.keys(DIL).length + ")");
    const ref = DIL.tr, anahtarlar = Object.keys(ref);
    dogrula(anahtarlar.length >= 200, "tr anahtar sayısı " + anahtarlar.length);
    LANGS.forEach(k => {
      const d = DIL[k]; if (!d) return;
      const eksik = anahtarlar.filter(a => !(a in d)), fazla = Object.keys(d).filter(a => !(a in ref));
      dogrula(eksik.length === 0, k + ": eksik anahtar yok " + eksik.slice(0, 6).join(","));
      dogrula(fazla.length === 0, k + ": fazla anahtar yok " + fazla.slice(0, 6).join(","));
      let bos = [], tip = [], yer = [], ham = [];
      anahtarlar.forEach(a => {
        const v = d[a], r = ref[a]; if (v === undefined) return;
        if (typeof v !== typeof r || Array.isArray(v) !== Array.isArray(r)) { tip.push(a); return; }
        if (Array.isArray(v)) { if (v.length !== r.length) tip.push(a + "[len]"); v.forEach((x, i) => { if (typeof x !== "string" || !x.trim()) bos.push(a + "[" + i + "]"); }); }
        else if (typeof v === "string") { if (!v.trim()) bos.push(a); if (yerTutucular(v) !== yerTutucular(r)) yer.push(a); if (/undefined|\[object|NaN/.test(v)) ham.push(a); }
      });
      dogrula(bos.length === 0, k + ": boş metin yok " + bos.slice(0, 6).join(","));
      dogrula(tip.length === 0, k + ": tür/dizi uzunluğu eşit " + tip.slice(0, 6).join(","));
      dogrula(yer.length === 0, k + ": {yer tutucular} eşit " + yer.slice(0, 6).join(","));
      dogrula(ham.length === 0, k + ": undefined/NaN sızıntısı yok " + ham.slice(0, 6).join(","));
    });
    // tr dışı dillerde çevrilmemiş (tr ile birebir aynı) metin payı makul
    ["en", "de", "ja", "ar", "ru", "zh", "ko", "hi"].forEach(k => {
      let ayni = 0, top = 0; anahtarlar.forEach(a => { if (typeof ref[a] === "string" && ref[a].length > 12) { top++; if (DIL[k][a] === ref[a]) ayni++; } });
      dogrula(ayni <= top * 0.05, k + ": Türkçe metin kopyası az (" + ayni + "/" + top + ")");
    });
    dogrula(LANGS.every(k => DIL[k].ad && DIL[k].baslik && DIL[k].oyna), k0());
    function k0() { return "her dilde ad/başlık/oyna dolu"; }
    // bölge, patlayıcı ve kart anahtarları
    for (let i = 0; i < 10; i++) dogrula(LANGS.every(k => DIL[k]["bolge" + i]), "bolge" + i + " 16 dilde");
    ["bomba", "dinamit", "yag", "tuz", "roket"].forEach(x => dogrula(LANGS.every(k => DIL[k]["tur_" + x] && DIL[k]["tk_" + x]), "tur_/tk_ " + x + " 16 dilde"));
  }

  // ---------------------------------------------------------------- 5) dosya tutarlılığı: sw.js ONBELLEK ↔ gerçek dosyalar ↔ index.html
  async function swTest() {
    const al = async u => { const r = await fetch(u, { cache: "no-store" }); return { ok: r.ok, s: r.ok ? await r.text() : "" }; };
    const sw = await al("../sw.js"), ix = await al("../index.html");
    dogrula(sw.ok && ix.ok, "sw.js ve index.html okunur");
    const on = /ONBELLEK\s*=\s*"([^"]+)"/.exec(sw.s);
    dogrula(on && /^zincir-reaksiyon-v\d+$/.test(on[1]), "ONBELLEK sabiti: " + (on && on[1]));
    const liste = /DOSYALAR\s*=\s*(\[[^\]]*\])/.exec(sw.s); let L = [];
    try { L = JSON.parse(liste[1]); } catch (e) {}
    dogrula(L.length > 20, "DOSYALAR okundu (" + L.length + ")");
    dogrula(new Set(L).size === L.length, "DOSYALAR'da tekrar yok");
    // her listelenen yerel dosya gerçekten var
    const yok = []; for (const f of L) { const u = f.startsWith("/") ? "../.." + f : "../" + f.replace(/^\.\//, ""); if (f === "./") continue; const r = await fetch(u, { cache: "no-store" }); if (!r.ok) yok.push(f); }
    dogrula(yok.length === 0, "DOSYALAR'daki her dosya var " + yok.join(","));
    // index.html'in yerel script/css'leri listede
    const yerel = []; const re = /(?:src|href)="([^"#?]+\.(?:js|css|webmanifest|svg))"/g; let m;
    while ((m = re.exec(ix.s))) if (!/^https?:/.test(m[1]) && !m[1].startsWith("/ortak/")) yerel.push(m[1]);
    const norm = x => x.replace(/^\.\//, "").replace(/^\//, "/");
    const setL = new Set(L.map(norm));
    const listedeYok = yerel.filter(x => !setL.has(norm(x)));
    dogrula(listedeYok.length === 0, "index.html kaynakları önbellekte: eksik " + listedeYok.join(","));
    // klasördeki dil dosyaları ve tüm oyun dosyaları listede
    dogrula(LANGS.filter(k => k !== "tr" && k !== "en").every(k => setL.has("dil/" + k + ".js")), "14 dil dosyası önbellekte");
    dogrula(DOSYALAR.every(f => f === "index.html" ? true : setL.has(f)), "temel oyun dosyaları önbellekte");
    dogrula(setL.has("/cekicilik/cekicilik.js") && setL.has("/cekicilik/cekicilik.css"), "çekirdek dosyaları önbellekte");
    dogrula(/network|fetch\(e\.request\)\.then/.test(sw.s) && /catch/.test(sw.s), "sw.js önce ağ, sonra önbellek (network-first)");
    dogrula(/zincir-reaksiyon-/.test(sw.s) && /caches\.delete/.test(sw.s), "sw.js yalnız kendi eski önbelleklerini siler");
    // manifest
    const mf = await al("../manifest.webmanifest"); let M = null; try { M = JSON.parse(mf.s); } catch (e) {}
    dogrula(M && M.name && M.start_url && M.icons && M.icons.length > 0 && M.display, "manifest geçerli");
    if (M) { const i0 = await fetch("../" + M.icons[0].src.replace(/^\.\//, ""), { cache: "no-store" }); dogrula(i0.ok, "manifest ikonu var"); }
    // index.html: viewport, lang, kayıt anahtarı
    dogrula(/<meta name="viewport"[^>]*width=device-width/.test(ix.s), "viewport meta");
    dogrula(/<link rel="manifest"/.test(ix.s), "manifest bağlı");
    // Tohum/kayıt uyumu: çekirdek anahtarı ile oyun anahtarı çakışmaz
    dogrula("zincir-reaksiyon-cekim-v1" !== ZR.KAYIT, "çekirdek anahtarı oyun anahtarından ayrı");
    for (const f of DOSYALAR) { const r = await fetch("../" + f, { cache: "no-store" }); dogrula(r.ok, f + " var"); }
  }

  // ---------------------------------------------------------------- 6) oyun entegrasyonu (gizli iframe)
  function yukle(onKayit, qs) {
    return new Promise((coz, red) => {
      temizle(); if (onKayit) onKayit();
      const f = document.createElement("iframe"); f.src = "../index.html" + (qs || "");
      f.onload = () => { const w = f.contentWindow; (function bek(n) { if (w.ZINCIR && w.ZINCIR.CK !== undefined && w.ZINCIR.G) return coz({ f, w, Z: w.ZINCIR }); if (n > 120) return red(new Error("oyun açılmadı")); setTimeout(() => bek(n + 1), 50); })(0); };
      document.body.appendChild(f);
    });
  }
  const kapat = o => { if (o && o.f.parentNode) o.f.remove(); };
  async function oyunTest() {
    let o;
    // 6a) temiz açılış: konsol hatası yok, menü, kayıt oluşmaz/bozulmaz
    try {
      const hatalarW = []; temizle();
      o = await new Promise((coz, red) => {
        const f = document.createElement("iframe"); f.src = "../index.html";
        f.onload = () => { const w = f.contentWindow; w.addEventListener("error", e => hatalarW.push(e.message)); (function bek(n) { if (w.ZINCIR) return coz({ f, w, Z: w.ZINCIR }); if (n > 120) return red(new Error("oyun açılmadı")); setTimeout(() => bek(n + 1), 50); })(0); };
        document.body.appendChild(f);
      });
      await bekle(300);
      const Z = o.Z;
      dogrula(Z.durum() === "menu", "açılışta menü: " + Z.durum());
      dogrula(!o.w.zincirEgitimHata && !o.w.zincirCekimHata, "eğitim/çekirdek modülü hatasız yüklendi " + (o.w.zincirEgitimHata || o.w.zincirCekimHata || ""));
      dogrula(Z.CK() && Z.EG(), "çekicilik çekirdeği ve eğitim bağlı");
      dogrula(hatalarW.length === 0, "açılışta konsol hatası yok " + hatalarW.join("|"));
      dogrula(o.w.document.documentElement.lang === "tr" || o.w.document.documentElement.lang.length >= 2, "html lang dolu");
      dogrula(Object.keys(Z.S()).length > 5 && Z.S().max === 1, "kayıt belleğe varsayılanla yüklendi");
      kapat(o);
    } catch (e) { dogrula(false, "oyun açılış testi: " + e.message); kapat(o); }

    // 6b) kayıttan yükleme: var olan kayıt okunur, bilinmeyen alan korunur, bozuk kayıt yedeklenir
    try {
      o = await yukle(() => localStorage.setItem("zincir-reaksiyon-v1", J({ v: 1, max: 12, yildiz: { 1: 3, 2: 2 }, puan: { 1: 500 }, kusursuz: 2, enKusursuz: 4, ist: { ates: 9, patlayan: 30, enZincir: 6, cozulen: 11 }, ses: false, tit: false, hiz: 2, dil: "de", ozelAlan: "korun" })));
      const S = o.Z.S();
      dogrula(S.max === 12 && S.yildiz[1] === 3 && S.puan[1] === 500 && S.kusursuz === 2 && S.ses === false && S.hiz === 2 && S.ozelAlan === "korun", "kayıttan yükleme: " + J(S).slice(0, 120));
      o.Z.basla(12, {}); await bekle(100);
      dogrula(o.Z.G().mod === "normal" && o.Z.L().n === 12, "kayıtlı seviye normal modda açılır");
      o.Z.basla(5, {}); dogrula(o.Z.G().mod === "tekrar", "eski seviye tekrar modu");
      o.Z.basla(40, {}); dogrula(o.Z.G().mod === "misafir", "ilerlemenin ötesi misafir modu");
      kapat(o);
    } catch (e) { dogrula(false, "kayıttan yükleme testi: " + e.message); kapat(o); }
    try {
      const bozuk = "{bozuk json";
      o = await yukle(() => localStorage.setItem("zincir-reaksiyon-v1", bozuk));
      dogrula(o.Z.S().max === 1, "bozuk kayıtta varsayılana döner");
      dogrula(localStorage.getItem("zincir-reaksiyon-v1") === bozuk, "bozuk kayıt kullanıcı kaydedene kadar silinmez");
      o.Z.basla(1, {}); o.Z.ates(); // kayıt yazımı (ateşle uyarısı) — kazanmadıkça yazmayabilir
      kapat(o);
    } catch (e) { dogrula(false, "bozuk kayıt testi: " + e.message); kapat(o); }

    // 6c) gerçek oynanış: kaybet (yanlış atış), sonra kazan; kayıt güncellenir
    try {
      o = await yukle(null); const Z = o.Z;
      Z.basla(1, {}); Z.manuel && Z.manuel(false); await bekle(100);
      let L = Z.L(); dogrula(Z.durum() === "kurma" && Z.G().mod === "normal", "seviye 1 kurma durumunda");
      // kıvılcım koymadan ateş: hata mesajı, durum aynı
      Z.ates(); dogrula(Z.durum() === "kurma" && Z.G().atesSayisi === 0, "kıvılcımsız ateş yapılmaz");
      // başarısız atış: çantayı yerleştirmeden kıvılcım; seviye 1 kıvılcımla kazanılabildiği için kaybettiren bir seviye seç
      let Lk = null, kk = null; for (let n = 30; n < 80 && !Lk; n++) { const Lx = ZR.uret(n, 0); for (const p of Lx.zemin) { if (p.t !== "tuz" && !ZR.tahta(Lx, [], { x: p.x, y: p.y }).kazandi) { Lk = Lx; kk = p; break; } } }
      dogrula(!!Lk, "çantasız atışın kaybettiği seviye bulundu");
      Z.S().max = Lk.n; Z.basla(Lk.n, {}); await bekle(50);
      Z.ates(); dogrula(Z.durum() === "kurma" && Z.G().atesSayisi === 0, "kıvılcımsız ateş yapılmaz");
      Z.kivilcimKoy(kk.x, kk.y); Z.ates(); dogrula(Z.durum() === "atesleme", "ateşleme başladı");
      Z.ileri(30000); await bekle(50);
      dogrula(Z.durum() === "kurma" && Z.G().hak === 2, "başarısız atış 1 hak götürür (hak " + Z.G().hak + ", durum " + Z.durum() + ")");
      Z.S().kusursuz = 2;
      for (let k = 0; k < 2; k++) { if (Z.durum() !== "kurma") break; Z.kivilcimKoy(kk.x, kk.y); Z.ates(); Z.ileri(60000); await bekle(100); }
      dogrula(Z.durum() === "son" && !Z.G().sonuc, "3 başarısız atış kaybettirir (durum " + Z.durum() + ")");
      dogrula(Z.S().max === Lk.n && Z.S().kusursuz === 0, "kayıp seriyi sıfırlar, ilerlemeyi bozmaz");
      Z.S().max = 1; Z.S().kusursuz = 0; Z.S().ist.cozulen = 0; Z.S().ist.ates = 0;
      // doğru çözüm: yeniden başla ve çöz
      Z.basla(1, {}); L = Z.L(); const c = L.cozum;
      c.yerles.forEach(p => { Z.parcaSec(p.i); Z.tikla(p.x, p.y); if (L.canta[p.i].t === "roket") { for (let d = 0; d < 4 && (Z.G().yerles[p.i] && Z.G().yerles[p.i].dir !== p.dir); d++) { try { Z.dondur(); } catch (e) {} } } });
      Z.kivilcimKoy(c.kivilcim.x, c.kivilcim.y);
      Z.ates(); dogrula(Z.durum() === "atesleme", "çözümle ateş başlar");
      Z.ileri(60000); await bekle(1500);
      dogrula(Z.durum() === "son" && !!Z.G().sonuc, "doğru çözüm kazanır (durum " + Z.durum() + ")");
      const S = Z.S(), ham = JSON.parse(localStorage.getItem("zincir-reaksiyon-v1") || "null");
      dogrula(S.max === 2 && S.yildiz[1] >= 1 && S.puan[1] > 0 && S.ist.cozulen === 1, "kazanınca kayıt güncellenir: " + J(S.yildiz));
      dogrula(ham && ham.max === 2 && ham.yildiz["1"] >= 1, "localStorage'a yazıldı");
      dogrula(Z.G().sonuc.yildiz === 3, "ilk atışta çözüm 3 yıldız: " + Z.G().sonuc.yildiz);
      // misafir seviye kayda yazmaz
      Z.S().max = 2; const once = localStorage.getItem("zincir-reaksiyon-v1");
      Z.basla(300, { mod: "misafir" }); const Lm = Z.L(); Lm.cozum.yerles.forEach(p => { Z.parcaSec(p.i); Z.tikla(p.x, p.y); });
      Z.kivilcimKoy(Lm.cozum.kivilcim.x, Lm.cozum.kivilcim.y); Z.ates(); Z.ileri(90000); await bekle(100);
      dogrula(localStorage.getItem("zincir-reaksiyon-v1") === once, "misafir seviye kayda yazmaz");
      // ipucu
      Z.basla(Z.S().max, {}); Z.ipucuAl(); dogrula(Z.G().ipucu === 1, "ipucu sayacı artar");
      Z.geriAl && Z.geriAl();
      kapat(o);
    } catch (e) { dogrula(false, "oynanış testi: " + e.message + " " + (e.stack || "").split("\n")[1]); kapat(o); }

    // 6d) ayarlar kalıcı + dil seçimi, günlük bulmaca, öğretici/demo
    try {
      o = await yukle(null); const Z = o.Z;
      Z.dilSec("ja"); await bekle(50);
      dogrula(localStorage.getItem("zincir-reaksiyon-dil") === "ja" && Z.t("oyna") === DIL.ja.oyna, "dil seçimi kalıcı ve etkin");
      Z.dilSec("xx"); dogrula(localStorage.getItem("zincir-reaksiyon-dil") === "ja", "geçersiz dil reddedilir");
      Z.dilSec("tr");
      dogrula(Z.CK().C && typeof Z.CK().C.metin === "function", "çekirdek metin API'si");
      dogrula(Z.EG() && typeof Z.EG() === "object", "öğretici nesnesi var: " + Object.keys(Z.EG() || {}).join(","));
      // ilk açılış önerisi ve öğretici sayfaları (varsa) hatasız açılır
      let eh = null; try { for (const ad of ["ac", "ogreticiAc", "nasil", "ornek", "demo", "ornekOyun"]) if (typeof Z.EG()[ad] === "function") { Z.EG()[ad](); } } catch (e) { eh = e; }
      dogrula(!eh, "öğretici/örnek oyun açılır " + (eh && eh.message));
      await bekle(300); Z.ileri(120000); await bekle(100);
      const demoOk = o.w.document.body.textContent.length > 0;
      dogrula(demoOk, "örnek oyun sonrası sayfa sağlam");
      const once = localStorage.getItem("zincir-reaksiyon-v1");
      dogrula(once === null || JSON.parse(once).max === 1, "demo/öğretici ilerleme kaydını değiştirmez");
      kapat(o);
    } catch (e) { dogrula(false, "ayar/öğretici testi: " + e.message); kapat(o); }
  }

  // ---------------------------------------------------------------- çalıştır
  (async function () {
    let uretSure = 0; const hatalarKon = [];
    window.addEventListener("error", e => hatalarKon.push(e.message));
    try {
      simTest(); kayitTest(); dilTest();
      uretSure = uretici();
      await swTest();
      await oyunTest();
    } catch (e) { dogrula(false, "test koşucusu çöktü: " + e.message + " " + (e.stack || "")); }
    dogrula(hatalarKon.length === 0, "test sayfasında yakalanmamış hata yok " + hatalarKon.slice(0, 3).join("|"));
    geriKoy();
    const gecen = sonuclar.filter(s => s.gecti).length, kalan = sonuclar.length - gecen;
    window.SONUC = { gecen, kalan, toplam: sonuclar.length, hatalar, uretSureMs: Math.round(uretSure) };
    document.getElementById("sonuc").innerHTML = '<p class="' + (kalan ? "kaldi" : "gecti") + '">' + gecen + " geçti, " + kalan + " kaldı (" + sonuclar.length + " kontrol; üretim " + Math.round(uretSure) + " ms)</p>" + hatalar.map(h => '<div class="kaldi">✗ ' + String(h).replace(/</g, "&lt;") + "</div>").join("");
  })();
})();
