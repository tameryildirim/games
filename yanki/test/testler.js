"use strict";
// Yankı · tarayıcı testleri. Saf mantık (mantik.js, bot.js, dil) doğrudan, oyun katmanı (game.js) gizli iframe'de sınanır.
// "yanki*" anahtarları başta yedeklenir, sonda geri yüklenir. Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; satirlar.push("✓ " + ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); satirlar.push("✗ " + ad + (ayrinti ? "  → " + ayrinti : "")); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const MT = YKMANTIK, BOT = YKBOT;
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];

  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("yanki") === 0) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(k => k.indexOf("yanki") === 0).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };

  // iframe içinde oyunu açar (kayıt önceden yazılır); pencereyi döndürür.
  async function oyunAc(kayit, koru) {
    if (!koru) temizle(); else localStorage.removeItem("yanki-v1"); if (kayit != null) localStorage.setItem("yanki-v1", typeof kayit === "string" ? kayit : JSON.stringify(kayit));
    const f = document.createElement("iframe"); f.src = "../index.html"; document.body.appendChild(f);
    await new Promise(r => { f.onload = r; });
    for (let i = 0; i < 40 && !(f.contentWindow.YANKI && f.contentWindow.YANKI.S); i++) await bekle(50);
    await bekle(120); return f;
  }
  const bugunAnahtar = () => { const d = new Date(), p = n => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };

  // ---- mantık: deterministik üretim + çözülebilirlik
  function mantikTestleri() {
    let det = [], dog = [], bot = [], isik = [];
    for (let n = 1; n <= 120; n++) {
      const a = MT.uret(n), b = MT.uret(n);
      if (JSON.stringify(a) !== JSON.stringify(b)) det.push(n);
      if (!MT.dogrula(a).ok) dog.push(n);
      const S = BOT.oyna(a, "usta"); if (!S.basari || S.carpma) bot.push(n);
      if (MT.ozet(BOT.oyna(a, "isikci")).yildiz !== 3) isik.push(n);
    }
    T("uret(n) aynı bölüm için birebir aynı (1-120)", !det.length, det.join(","));
    T("dogrula 120 bölümün hepsinde ok", !dog.length, dog.join(","));
    T("bot 'usta' 120 bölümü çarpmasız bitiriyor", !bot.length, bot.join(","));
    T("bot 'isikci' 120 bölümde 3 yıldız", !isik.length, isik.join(","));
    const g1 = MT.uret(25, { tohum: 12345, gunluk: true }), g2 = MT.uret(25, { tohum: 12345, gunluk: true }), g3 = MT.uret(25, { tohum: 54321, gunluk: true });
    T("günlük: aynı tohum aynı plan, farklı tohum farklı plan", JSON.stringify(g1) === JSON.stringify(g2) && JSON.stringify(g1) !== JSON.stringify(g3));
    let gd = 0; for (let i = 1; i <= 30; i++) { const p = MT.uret(25 + (i % 5), { tohum: i * 7919, gunluk: true }); if (!MT.dogrula(p).ok || !BOT.oyna(p, "usta").basari) gd++; }
    T("günlük planlar çözülebilir (30 tohum)", gd === 0, gd + " hatalı");
    // 'KURTARDIN' ödülü en çok 3 kez (pul + hemen iptal sömürüsü)
    const p = MT.uret(30), cmd = MT.cozumKomutlari(p, "guvenli"), S = MT.yeni(p); let kur = 0, firsat = 0;
    while (S.faz === "oyun" && S.k < p.yol.length - 1) {
      const a = S.k + 1, u = MT.uygulamaSatiri(p, a);
      if (cmd[a]) MT.komut(S, cmd[a], null);
      else for (const y of [-1, 1]) { const L = p.yol[u] + y; if (L >= 0 && L < 3 && MT.engelVar(p, u, L) && (S.kuyruk[u] | 0) === 0) { firsat++; MT.komut(S, y, null); MT.komut(S, -y, null); break; } }
      kur += MT.vurus(S).filter(e => e.tip === "kurtardin").length;
    }
    { const kotu = []; for (let n = 1; n <= 60; n++) { const p = MT.uret(n), ps = MT.oynat(p, null); if (p.taban || ps.carpma + ps.kalkanCarpma < 2) kotu.push(n); } T("hiç dokunmayan oyuncu en az 2 kez çarpar (bölüm 1-60), taban plan yok", !kotu.length, kotu.join(",")); }
    { const g = MT.gecP(400), g2 = MT.gecP(700); T("gecP: hızlı tempoda cömert, yavaşta sınırlı", g >= 160 && g2 <= 260, g + "/" + g2); }
    T("kurtardin sömürüsü sınırlı (fırsat>3, ödül<=3)", firsat > 3 && kur <= 3 && S.sonAnda <= 3, "firsat=" + firsat + " kur=" + kur + " sonAnda=" + S.sonAnda);
  }

  // ---- dil: 16 dil eksiksiz, yer tutucular tutarlı, çoğul doğru
  function ayrik(o, on, out) { for (const k of Object.keys(o)) { const v = o[k], y = on ? on + "." + k : k; if (v && typeof v === "object" && !Array.isArray(v) && !("other" in v) && !("one" in v)) ayrik(v, y, out); else out[y] = v; } return out; }
  const yerTutucu = s => (String(s).match(/\{\w+\}/g) || []).sort().join("");
  function dilTestleri() {
    const tr = ayrik(DILLER.tr, "", {}), anahtar = Object.keys(tr);
    T("16 dil de yüklü", KODLAR.every(k => DILLER[k]));
    for (const k of KODLAR) {
      const d = ayrik(DILLER[k], "", {}), eksik = anahtar.filter(a => !(a in d)), fazla = Object.keys(d).filter(a => !(a in tr)), bos = Object.keys(d).filter(a => d[a] === "" || d[a] == null);
      T("dil " + k + ": anahtar eşitliği", !eksik.length && !fazla.length, "eksik=" + eksik.slice(0, 4) + " fazla=" + fazla.slice(0, 4));
      T("dil " + k + ": boş değer yok", !bos.length, bos.slice(0, 4).join(","));
      if (k !== "tr" && k !== "en") { const ayni = anahtar.filter(a => typeof tr[a] === "string" && tr[a].length > 12 && d[a] === tr[a]); T("dil " + k + ": çevrilmemiş (tr ile aynı) uzun metin yok", ayni.length < 3, ayni.slice(0, 3).join(",")); }
      const yt = anahtar.filter(a => { const x = tr[a], y = d[a]; if (typeof x !== "string" || typeof y !== "string") return false; return yerTutucu(x) !== yerTutucu(y); });
      T("dil " + k + ": yer tutucular tr ile aynı", !yt.length, yt.slice(0, 4).join(","));
    }
    const sayi = (k, n, a) => YKDil.t(a, { n }, k);
    const noktasiz = KODLAR.filter(k => !/[?？؟]$/.test(DILLER[k].suc.tekrar));
    T("suc.tekrar her dilde soru işaretiyle biter (sonuç cümlesi ona eklenir)", !noktasiz.length, noktasiz.join(","));
    T("çoğul en: 1 beat / 2 beats", sayi("en", 1, "suc.once") === "1 beat ago" && sayi("en", 2, "suc.once") === "2 beats ago");
    T("çoğul ru: 1 удар / 2 удара / 5 ударов", sayi("ru", 1, "suc.once") === "1 удар назад" && sayi("ru", 2, "suc.once") === "2 удара назад" && sayi("ru", 5, "suc.once") === "5 ударов назад" && sayi("ru", 21, "suc.once") === "21 удар назад");
    T("çoğul pl: 1 / 2 / 5", /1 takt/.test(sayi("pl", 1, "suc.once")) && /2 takty/.test(sayi("pl", 2, "suc.once")) && /5 taktów/.test(sayi("pl", 5, "suc.once")));
    T("çoğul ar: 1 / 2 / 5 / 11", /واحدة/.test(sayi("ar", 1, "suc.once")) && /نبضتين/.test(sayi("ar", 2, "suc.once")) && /5 نبضات/.test(sayi("ar", 5, "suc.once")) && /11 نبضة/.test(sayi("ar", 11, "suc.once")));
    T("çoğul: n verilmezse bile metin dönüyor", typeof YKDil.t("suc.once", null, "en") === "string" && YKDil.t("suc.once", null, "en").length > 0);
    T("çoğul tr/zh değişmez", sayi("tr", 1, "suc.once") === "1 vuruş önce" && /1/.test(sayi("zh", 1, "suc.once")));
  }

  // ---- sw.js: liste ↔ dosya tutarlılığı, sürüm
  async function swTestleri() {
    let s = ""; try { s = await (await fetch("../sw.js", { cache: "no-store" })).text(); } catch (e) {}
    const m = /DOSYALAR = \[([^\]]*)\]/.exec(s), liste = m ? m[1].split(",").map(x => x.trim().replace(/^"|"$/g, "")) : [];
    T("sw.js DOSYALAR okunuyor", liste.length > 25);
    T("sw.js ONBELLEK sabiti yanki-v<n>", /const ONBELLEK = "yanki-v\d+"/.test(s));
    const yok = []; for (const f of liste) { try { const r = await fetch(f.indexOf("./") === 0 ? "../" + f.slice(2) : f); if (!r.ok) yok.push(f); } catch (e) { yok.push(f); } }
    T("sw.js listesindeki her dosya var", !yok.length, yok.join(","));
    const html = await (await fetch("../index.html")).text(), betikler = (html.match(/<script src="([^"]+)"/g) || []).map(x => /src="([^"]+)"/.exec(x)[1]);
    const lis = betikler.filter(b => liste.indexOf(b.indexOf("/") === 0 ? b : "./" + b) < 0 && b !== "/ortak/seri.js");
    T("index.html'deki her betik sw.js listesinde", !lis.length, lis.join(","));
    const mf = await (await fetch("../manifest.webmanifest")).json();
    T("manifest: yatay kilit yok", mf.orientation !== "portrait" && mf.start_url && mf.icons && mf.icons.length);
  }

  // ---- kayıt: temizle() sağlamlığı + veri silmeme
  async function kayitTestleri() {
    const f = await oyunAc(null), Y = f.contentWindow.YANKI, W = f.contentWindow;
    const vars = Y.varsayilan();
    for (const [ad, girdi] of [["null", null], ["sayı", 5], ["dizi", []], ["metin", "x"], ["{}", {}], ["v:2", { v: 2, kamp: { s: 50 } }], ["v:'1'", { v: "1" }]]) T("temizle(" + ad + ") varsayılana döner", JSON.stringify(Y.temizle(girdi).kamp) === JSON.stringify(vars.kamp) && Y.temizle(girdi).v === 1);
    const t1 = Y.temizle({ v: 1, kamp: { s: 999, y: { 1: 9, 2: 3, 121: 3, abc: 3 } }, ses: "x", hiz: 7, seri: -5, enIyi: { 3: "zz" } });
    T("temizle: sınırlar", t1.kamp.s === 120 && t1.kamp.y[1] === undefined && t1.kamp.y[2] === 3 && Object.keys(t1.kamp.y).length === 1 && t1.hiz === 100 && t1.seri === 0 && !t1.enIyi[3]);
    const kirli = Y.temizle(JSON.parse('{"v":1,"__proto__":{"x":1},"kamp":{"s":3,"y":{"__proto__":2,"constructor":1}},"constructor":{"a":1}}'));
    T("temizle: __proto__/constructor kirletmez", ({}).x === undefined && kirli.x === undefined && Object.keys(kirli.kamp.y).length === 0 && kirli.kamp.s === 3);
    const e = Y.temizle({ v: 1, kamp: { s: 4, y: {} }, gelecek: { a: 1 }, rozet: { g3: 1, yeniRozet: 1 }, istat: { parkur: 2, yeniSayac: 7 } });
    T("temizle: bilinmeyen alanlar _ek altında taşınır", e._ek && e._ek.top.gelecek && e._ek.top.gelecek.a === 1 && e._ek.rozet.yeniRozet === 1 && e._ek.istat.yeniSayac === 7);
    // kaydet() bilinmeyenleri geri yazar
    W.localStorage.setItem("yanki-v1", JSON.stringify({ v: 1, kamp: { s: 6, y: { 1: 2 } }, gelecek: { a: 1 }, rozet: { yeniRozet: 1 } })); Y.yukle(); Y.sesYaz(false);
    const yazilan = JSON.parse(localStorage.getItem("yanki-v1"));
    T("kaydet(): bilinmeyen alan geri yazılıyor, ilerleme korunuyor", yazilan.gelecek && yazilan.gelecek.a === 1 && yazilan.rozet.yeniRozet === 1 && yazilan.kamp.s === 6 && yazilan.ses === false && !("_ek" in yazilan));
    // bozuk kayıt / gelecek sürüm: ham metin yedeklenir, açılış yazmaz
    f.remove(); temizle(); localStorage.setItem("yanki-v1", "{bozuk"); let f2 = await oyunAc("{bozuk");
    T("açılış kayda yazmaz (bozuk kayıt dahil)", localStorage.getItem("yanki-v1") === "{bozuk" && localStorage.getItem("yanki-v1-yedek") == null);
    f2.contentWindow.YANKI.sesYaz(true);
    T("bozuk kayıt ilk yazmadan önce yedeklendi", localStorage.getItem("yanki-v1-yedek") === "{bozuk");
    f2.remove(); const gelecek = JSON.stringify({ v: 2, kamp: { s: 77 } }); const f3 = await oyunAc(gelecek); f3.contentWindow.YANKI.sesYaz(true);
    T("gelecek sürüm (v:2) ham haliyle yedeklendi", localStorage.getItem("yanki-v1-yedek") === gelecek);
    f3.remove();
    // varsayılan açılışta hiçbir yanki anahtarı yazılmaz
    temizle(); const f4 = await oyunAc(null); T("temiz açılış hiçbir yanki* anahtarı yazmaz", Object.keys(localStorage).filter(k => k.indexOf("yanki") === 0).length === 0); f4.remove();
    // başka sekme ilerlemesi geri alınmaz (birleştirme)
    const f5 = await oyunAc({ v: 1, kamp: { s: 3, y: { 1: 3 } } }), Y5 = f5.contentWindow.YANKI;
    f5.contentWindow.localStorage.setItem("yanki-v1", JSON.stringify({ v: 1, kamp: { s: 9, y: { 1: 3, 2: 3, 3: 2 } }, enIyi: { 2: 500 } })); Y5.sesYaz(false);
    const b5 = JSON.parse(localStorage.getItem("yanki-v1"));
    T("kaydet(): diğer sekmenin ilerlemesi max ile korunur", b5.kamp.s === 9 && b5.kamp.y[3] === 2 && b5.enIyi[2] === 500 && b5.ses === false);
    f5.remove();
  }

  // ---- oyun katmanı: sıfırla düğmesi, günlük ilk deneme
  async function oyunTestleri() {
    // KRİTİK: açılıştan hemen sonra tek dokunuş ilerlemeyi silmemeli
    const f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 9, y: { 1: 3, 2: 3 } }, seri: 4 }), W = f.contentWindow, D = W.document, Y = W.YANKI;
    D.getElementById("m-ayar").click(); await bekle(60);
    const sf = () => D.querySelector(".panel.ayar .dugme.tehlike");
    T("sıfırla düğmesi baştan 'emin misin' durumunda değil", sf() && !/^\s*$/.test(sf().textContent) && sf().textContent.indexOf("🗑") === 0, sf() && sf().textContent);
    sf().click(); await bekle(60);
    T("tek dokunuş ilerlemeyi silmez", JSON.parse(localStorage.getItem("yanki-v1") || "{}").kamp ? JSON.parse(localStorage.getItem("yanki-v1")).kamp.s === 9 : Y.S().kamp.s === 9, JSON.stringify(Y.S().kamp));
    T("ikinci dokunuş onay metni gösterir", sf() && sf().textContent.indexOf("🗑") !== 0);
    sf().click(); await bekle(60);
    T("çift dokunuş sıfırlar", Y.S().kamp.s === 1 && Object.keys(Y.S().kamp.y).length === 0);
    f.remove();

    // günlük ilk deneme: çarpmalı yarıda bırakma harcar
    const g = bugunAnahtar(), f2 = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 1, y: {} } }), Y2 = f2.contentWindow.YANKI;
    Y2.manuel(true); Y2.sahneAtla(true); Y2.macKur("gunluk", { no: 25, tohum: 4242, gunKey: g });
    T("günlük: ilk deneme hakkı var", Y2.M().ilk === true && Y2.M().bugun === true);
    for (let i = 0; i < 80 && Y2.E().carpma === 0 && Y2.faz() === "oyun"; i++) Y2.vurusIleri(1);
    T("günlük: dokunmadan çarpma oluştu", Y2.E().carpma > 0, "carpma=" + Y2.E().carpma);
    Y2.yeniden();
    T("günlük: çarpma + yeniden → ilk deneme harcandı", Y2.S().gun.deneme === 1 && Y2.S().gun.ilk.carpma >= 1 && Y2.S().gun.ilk.basari === false && Y2.M().ilk === false, JSON.stringify(Y2.S().gun.ilk));
    Y2.menu(); T("günlük: menüye çıkınca deneme tekrar sayılmaz", Y2.S().gun.deneme === 1);
    f2.remove();

    // öğretici bitmeden günlük sayılmaz ve düğme kilitli
    const f3 = await oyunAc(null), W3 = f3.contentWindow, Y3 = W3.YANKI;
    T("yeni oyuncu: günlük düğmesi kilitli", W3.document.getElementById("m-gunluk").disabled === true);
    const cipler = [...W3.document.querySelectorAll(".ck-satir > button")];
    T("menüde çekirdek günlük çipi yok (tek giriş), diğer çipler var", cipler.length >= 6 && !cipler.some(b => /📅/.test(b.textContent)), cipler.map(b => b.textContent.trim()).join("|"));
    Y3.manuel(true); Y3.sahneAtla(true); Y3.macKur("gunluk", { no: 25, tohum: 4242, gunKey: g });
    T("öğretici bitmeden günlük 'ilk deneme' sayılmaz", Y3.M().bugun !== true && Y3.M().ilk === false);
    f3.remove();

    // hiç dokunmadan biten bölüm 1 yıldız vermez; çarpmayla biten rehber turu yeniden denenir
    const f4 = await oyunAc({ v: 1, gor: { rehber: 1, sahne: 3 }, kamp: { s: 1, y: {} } }), Y4 = f4.contentWindow.YANKI;
    Y4.manuel(true); Y4.sahneAtla(true); Y4.macKur("macera", { no: 1 });
    for (let i = 0; i < 400 && Y4.faz() === "oyun"; i++) Y4.vurusIleri(1);
    Y4.ileri(1500);
    T("dokunmadan biten bölüm 1: yıldız kaydı yok", Y4.M().son && Y4.M().son.oz.basari && Y4.M().son.oz.yildiz === 0 && !Y4.S().kamp.y[1], JSON.stringify(Y4.M().son && Y4.M().son.oz.yildiz));
    f4.remove();
    const f5 = await oyunAc(null), Y5 = f5.contentWindow.YANKI;
    Y5.manuel(true); Y5.sahneAtla(true); Y5.macKur("rehber");
    for (let i = 0; i < 300 && ["oyun", "bekle", "sahne"].indexOf(Y5.faz()) >= 0; i++) { Y5.vurusIleri(1); if (Y5.faz() === "bekle") Y5.komut(Y5.M().rehberAdim === 0 ? 1 : -1); }
    Y5.ileri(1500);
    T("çarpmayla biten rehber turu: öğretici bitmiş sayılmaz, yeniden başlar", !Y5.S().gor.rehber && Y5.M().mod === "rehber" && Y5.faz() === "oyun");
    f5.remove();
  }

  // ---- arayüz akışları: menü, öğretici, demo, tur (kazan/kaybet), günlük, kayıttan devam, dil değişimi
  // çözümü pencerenin ortasında (hoşgörü bölgesinden sonra) uygular: gerçek oyuncu gibi
  const sozle = (Y, no, tip) => { const p = Y.M().plan, c = MT.cozumKomutlari(p, tip || "guvenli"); let g = 0; while (Y.faz() === "oyun" && g++ < 400) { const a = Y.E().k + 1; if (c[a]) { Y.ileri(Math.round(MT.tempoAt(p, Math.min(a, p.yol.length - 1)) * .45)); Y.komut(c[a]); } Y.vurusIleri(1); } Y.ileri(1500); };
  async function akisTestleri() {
    // 1) menü + yeni oyuncu: rehber turu, öğretici bitince kamp 1
    let f = await oyunAc(null), W = f.contentWindow, D = W.document, Y = W.YANKI;
    T("menü: 6 ana düğme var", ["m-oyna", "m-gunluk", "m-sonsuz", "m-serbest", "m-nasil", "m-ayar"].every(id => D.getElementById(id)));
    T("menü: oyna düğmesi görünür ve devre dışı değil", D.getElementById("m-oyna").disabled !== true && D.getElementById("m-oyna").getBoundingClientRect().height >= 44);
    Y.manuel(true); Y.sahneAtla(true); const rc = MT.cozumKomutlari(MT.demoPlan("rehber"), "guvenli");
    D.getElementById("m-oyna").click(); await bekle(40);
    T("yeni oyuncu: oyna → rehber turu", Y.M().mod === "rehber" && Y.faz() === "oyun");
    for (let i = 0; i < 400 && ["oyun", "bekle", "sahne"].indexOf(Y.faz()) >= 0 && Y.M().mod === "rehber"; i++) { if (Y.faz() === "bekle") Y.komut(Y.M().rehberAdim === 0 ? 1 : -1); else { const a = Y.E().k + 1; if (Y.M().rehberAdim >= 2 && rc[a]) Y.komut(rc[a]); Y.vurusIleri(1); } }
    Y.ileri(1500);
    T("rehber turu doğru oynanınca öğretici tamam, bölüm 1 başlar", Y.S().gor.rehber === 1 && Y.M().mod === "macera" && Y.M().no === 1, Y.M().mod + "/" + Y.M().no);
    f.remove();

    // 2) bölüm KAZAN (bölüm 2, güvenli yol) → yıldız, ilerleme, sonuç paneli, sonraki bölüm
    f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 2, y: { 1: 3 } } }); W = f.contentWindow; D = W.document; Y = W.YANKI;
    Y.manuel(true); Y.sahneAtla(true);
    T("kayıttan devam: menü 'devam' bölüm 2'yi gösterir", /2/.test(D.getElementById("m-oyna").textContent));
    D.getElementById("m-oyna").click(); await bekle(40);
    T("kayıttan devam: oyna → macera bölüm 2", Y.M().mod === "macera" && Y.M().no === 2 && Y.faz() === "oyun");
    sozle(Y, 2, "isik");
    T("kazan: sonuç paneli, başarı, yıldız ≥ 2", Y.faz() === "sonuc" && Y.M().son.oz.basari && Y.M().son.oz.yildiz >= 2, Y.faz() + " " + JSON.stringify(Y.M().son && Y.M().son.oz.yildiz));
    T("kazan: ilerleme kaydedildi (y[2], kamp.s=3)", Y.S().kamp.y[2] >= 2 && Y.S().kamp.s === 3 && JSON.parse(localStorage.getItem("yanki-v1")).kamp.s === 3);
    T("kazan: panelde 'sonraki' düğmesi var", !!D.querySelector(".panel.sonuc .dugmeler .dugme.birincil") && D.querySelectorAll(".panel.sonuc .dugmeler .dugme").length >= 3);
    D.querySelector(".panel.sonuc .dugmeler .dugme.birincil").click(); await bekle(40);
    T("kazan: sonraki → bölüm 3", Y.M().no === 3 && Y.faz() === "oyun");
    T("sonuç sonrası yeni turda duraklat düğmesi görünür, gövdeye sahne sınıfı sızmaz", W.getComputedStyle(D.getElementById("b-dur")).visibility === "visible" && !/\b(sonuc|sade|rehber|menu)\b/.test(D.body.className) && D.body.className.indexOf("mod-oyun") >= 0, W.getComputedStyle(D.getElementById("b-dur")).visibility + " / " + D.body.className);
    f.remove();

    // 3) bölüm KAYBET (hiç doğru komut vermeden çarp) → can biter / başarısız, sonuç, yeniden dene, menü
    f = await oyunAc({ v: 1, gor: { rehber: 1, sahne: 3 }, kamp: { s: 5, y: {} } }); W = f.contentWindow; D = W.document; Y = W.YANKI;
    Y.manuel(true); Y.sahneAtla(true); Y.macKur("macera", { no: 5 });
    const p5 = Y.M().plan, c5 = MT.cozumKomutlari(p5, "guvenli");
    let g5 = 0; while (Y.faz() === "oyun" && g5++ < 600) Y.vurusIleri(1);   // hiç dokunmadan: engellere çarpa çarpa can biter
    Y.ileri(1500);
    T("kaybet: sonuç paneli, başarısız", Y.faz() === "sonuc" && Y.M().son.oz.basari === false, Y.faz());
    T("kaybet: kayıtta bölüm 5 yıldızı yok, kamp.s değişmedi", !Y.S().kamp.y[5] && Y.S().kamp.s === 5);
    T("kaybet: suçlu açıklaması (tekrar şeridi) gösteriliyor", !!D.querySelector(".panel.sonuc .suc") && !!D.querySelector(".panel.sonuc canvas.tekrar-serit"));
    const tek = [...D.querySelectorAll(".panel.sonuc .dugme")].find(b => /↻/.test(b.textContent)); tek.click(); await bekle(40);
    T("kaybet: tekrar dene aynı bölümü yeniden başlatır", Y.faz() === "oyun" && Y.M().no === 5 && Y.E().k <= 2);
    Y.menu(); await bekle(40);
    T("kaybet sonrası menüye dönülür", Y.faz() === "menu" && !!D.getElementById("m-oyna"));
    f.remove();

    // 4) öğretici: 6 sayfa, demolar, atla
    f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 1, y: {} } }); W = f.contentWindow; D = W.document; Y = W.YANKI; Y.manuel(true);
    D.getElementById("m-nasil").click(); await bekle(60);
    const OG = W.eval("YKOgretici"); let sayfa = 0, izle = 0;
    T("öğretici açılır: 1. sayfa", !!D.querySelector(".panel.ogr") && /1/.test(D.querySelector(".panel.ogr .adim").textContent));
    for (let i = 0; i < OG.SAYFA.length - 1; i++) { if (D.getElementById("ogr-izle")) izle++; const ileriB = D.querySelector(".panel.ogr .dugmeler .dugme.birincil"); ileriB.click(); await bekle(30); sayfa++; }
    T("öğretici: tüm sayfalara ileri gidilir (" + OG.SAYFA.length + ")", sayfa === OG.SAYFA.length - 1 && !!D.querySelector(".panel.ogr"));
    const bit = D.querySelector(".panel.ogr .dugmeler .dugme.birincil"); bit.click(); await bekle(40);
    T("öğretici 'bitir' menüye döner", Y.faz() === "menu" && !!D.getElementById("m-oyna"));
    // demo: her sayfadaki 'izle' düğmesi kendi kendine oynayan demoyu açar, ilerler, bitirilebilir
    let demoSay = 0, demoBitti = 0;
    for (let i = 0; i < OG.SAYFA.length; i++) {
      OG.ac(i); await bekle(30); const dz = D.getElementById("ogr-izle"); if (!dz) continue;
      dz.click(); await bekle(30); demoSay++;
      const d0 = OG.demo(); if (!d0) continue;
      const r = OG.demoIleri(60000); if (!r || r.bitti) demoBitti++;
      if (D.querySelector(".panel.ogr.demo .dugme[data-odak]") || D.getElementById("demo-atla")) { const k = D.querySelector(".panel.ogr.demo .dugme.birincil") || D.getElementById("demo-atla"); k.click(); await bekle(30); }
    }
    T("demo: izle düğmeli sayfalar var, demolar açıldı", demoSay >= 3, "demoSay=" + demoSay);
    T("demo: kendi kendine oynayıp bitiyor (süre sınırı içinde)", demoBitti === demoSay, demoBitti + "/" + demoSay);
    T("demo kayda yazmaz", JSON.stringify(Y.S().kamp) === JSON.stringify({ s: 1, y: {} }) && JSON.parse(localStorage.getItem("yanki-v1")).kamp.s === 1);
    f.remove();

    // 5) günlük: çekirdek günlük bulmacası açılır / tur oynanır, ilk deneme sayılır, menüde sonuç görünür
    const gk = bugunAnahtar();
    f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 1, y: {} } }); W = f.contentWindow; D = W.document; Y = W.YANKI; Y.manuel(true); Y.sahneAtla(true);
    T("günlük düğmesi açık (öğretici bitmiş)", D.getElementById("m-gunluk").disabled === false);
    D.getElementById("m-gunluk").click(); await bekle(80);
    T("günlük düğmesi çekirdek paneli ya da turu açar", !!D.querySelector(".ck-kok, .ck-panel, [class*=ck-]") || Y.M() != null);
    Y.macKur("gunluk", { gunKey: gk }); sozle(Y, 0, "isik");
    T("günlük: tur bitti, ilk deneme kaydı + sonuç", Y.faz() === "sonuc" && Y.S().gun.deneme === 1 && Y.S().gun.anahtar === gk && !!Y.S().gun.ilk, JSON.stringify(Y.S().gun));
    Y.menu(); await bekle(40);
    T("günlük: menüde bugünün sonucu yazar", /💡|\d+\s*\/\s*\d+|★/.test(D.getElementById("m-gunluk").textContent), D.getElementById("m-gunluk").textContent);
    f.remove();

    // 6) ayarlar: ses/titreşim/az hareket kalıcı; dil değişimi (ar → rtl, ru, ja), yeniden açılışta dil korunur
    f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 4, y: { 1: 3 } } }); W = f.contentWindow; D = W.document; Y = W.YANKI;
    D.getElementById("m-ayar").click(); await bekle(60);
    const seg = D.querySelectorAll(".panel.ayar .seg, .panel.ayar [role=radiogroup]").length;
    T("paneller kaydırılabilir (küçük ekranda son düğmeye ulaşılır)", ["auto", "scroll"].indexOf(W.getComputedStyle(D.querySelector(".panel.ayar")).overflowY) >= 0 && W.getComputedStyle(D.querySelector(".panel.ayar")).touchAction !== "none");
    T("ayarlar paneli açılır, ses/titreşim/hız/hareket/düğme/dil/sıfırla var", !!D.getElementById("dil-sec") && D.querySelectorAll(".panel.ayar button").length >= 14, "button=" + D.querySelectorAll(".panel.ayar button").length + " seg=" + seg);
    Y.sesYaz(false); T("ses kapatma kayda yazılır", JSON.parse(localStorage.getItem("yanki-v1")).ses === false);
    const bas = D.getElementById("dil-sec").value; T("dil seçici: varsayılan dil tr (tarayıcı dili tr/başka olabilir, seçenek 16)", D.getElementById("dil-sec").options.length === 16);
    const baslik = {}; 
    for (const k of ["ar", "ru", "ja", "de", "en", "tr"]) {
      const sl = D.getElementById("dil-sec"); sl.value = k; sl.dispatchEvent(new W.Event("change", { bubbles: true })); await bekle(60);
      baslik[k] = D.querySelector(".panel.ayar h2").textContent;
      T("dil " + k + ": html lang/dir güncellenir, ayar başlığı yerelleşir", D.documentElement.lang === k && D.documentElement.dir === (k === "ar" ? "rtl" : "ltr") && baslik[k].length > 0, D.documentElement.lang + "/" + D.documentElement.dir + "/" + baslik[k]);
      T("dil " + k + ": 'yanki-dil' kaydı", localStorage.getItem("yanki-dil") === k);
    }
    T("dil başlıkları birbirinden farklı (gerçek çeviri)", new Set(Object.values(baslik)).size >= 5, JSON.stringify(baslik));
    Y.menu(); await bekle(30); const trMenu = D.getElementById("m-oyna").textContent;
    const sl2 = D.getElementById("m-ayar"); sl2.click(); await bekle(40); const s3 = D.getElementById("dil-sec"); s3.value = "ja"; s3.dispatchEvent(new W.Event("change", { bubbles: true })); await bekle(60);
    D.querySelector(".panel.ayar .dugme.birincil").click(); await bekle(40);
    T("dil değişince menü yeniden çizilir (ja)", D.getElementById("m-oyna").textContent !== trMenu && /4/.test(D.getElementById("m-oyna").textContent), D.getElementById("m-oyna").textContent);
    f.remove();
    // yeniden açılışta dil ve ilerleme korunur
    f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 4, y: { 1: 3 } } }, true); W = f.contentWindow; D = W.document; Y = W.YANKI;
    T("yeniden açılış: dil korunur, ilerleme sağlam", Y.dilKodu() === "ja" && D.documentElement.lang === "ja" && Y.S().kamp.s === 4, Y.dilKodu());
    f.remove();
    // duraklat / devam
    f = await oyunAc({ v: 1, gor: { rehber: 1 }, kamp: { s: 3, y: {} } }); W = f.contentWindow; D = W.document; Y = W.YANKI; Y.manuel(true); Y.sahneAtla(true);
    Y.macKur("macera", { no: 3 }); Y.vurusIleri(2); Y.duraklat(); await bekle(30);
    T("duraklat: panel açılır, faz dur", Y.faz() === "dur" && !!D.querySelector(".panel.dar"));
    Y.devam(); Y.ileri(1200);
    T("devam: oyun sürer", Y.faz() === "oyun" || Y.faz() === "hazir");
    f.remove();
  }

  (async () => {
    try {
      mantikTestleri(); dilTestleri(); await swTestleri(); await kayitTestleri(); await oyunTestleri(); await akisTestleri();
    } catch (e) { T("test çalıştırıcı hatasız", false, String(e && e.stack || e)); }
    geriYukle();
    cik.textContent = satirlar.join("\n") + "\n\n" + (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad) + (hatalar.length ? "\n" + hatalar.join("\n") : "");
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    window.TEST = { ok, bad, hatalar };
  })();
})();
