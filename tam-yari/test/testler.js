"use strict";
// Tam Yarı · testler (tarayıcıda çalışır; Node gerekmez). Saf motor (TY) doğrudan, oyun gizli iframe'de gerçek hâliyle.
(function () {
  const sonuclar = [], hatalar = [];
  const dogrula = (kosul, ad) => { sonuclar.push({ ad, gecti: !!kosul }); if (!kosul) hatalar.push(ad); };
  const ara = () => new Promise(r => setTimeout(r, 0));
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const F16 = {}; Object.keys(DIL_ADLARI).forEach(k => { F16[k] = DILLER[k]; });
  const benim = k => /^(tam-yari|cekicilik)/.test(k);
  const yedek = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (benim(k)) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(benim).forEach(k => localStorage.removeItem(k));
  const geriKoy = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };

  // spec §3.2 altın vektör: ilk uygulamada üretilip sabitlendi; yalnız URETIM_SURUM artışıyla değişebilir
  const ALTIN = [[1, 577886657], [21, 1240094667], [61, 413449600], [95, 3676374147], [120, 3550108211]];
  const ALTIN_GUN = [[45, 123456789, 1325994023], [14, 987654321, 1872364963]];

  // ---- T8b: insan botu (spec §3.6) ----
  const BOT = { acemi: { st: 60, sp: .035, kac: .03 }, orta: { st: 50, sp: .025, kac: .015 }, iyi: { st: 40, sp: .015, kac: .005 } };
  function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  function tBul(s, hF) { let lo = s.hareket.TG, hi = s.hareket.T; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (TY.oranKayan(s, m) < hF) lo = m; else hi = m; } return (lo + hi) / 2; }
  function botTur(plan, bot, r) {
    const K = TY.turYeni(plan, { kip: "bolum" }), b = BOT[bot];
    while (!K.bitti) {
      const s = TY.sekilAl(K);
      if (r() < b.kac) { TY.kacir(K); continue; }
      if (s.kip === "kayan") { const pp = Math.min(.95, Math.max(.05, s.hedef.p + b.sp * gauss(r))); let t = tBul(s, pp) + b.st * gauss(r); if (t < s.hareket.TG) t = s.hareket.TG; TY.kesKayan(K, t); }
      else {
        const ang = r() * Math.PI, nx = Math.cos(ang), ny = Math.sin(ang), d = TY.idealSerbest(s, nx, ny), tx = -ny, ty = nx, L = 45, pxe = .66;
        const res = TY.kesSerbest(K, nx * d + tx * L + gauss(r) * pxe + 50, ny * d + ty * L + gauss(r) * pxe + 56, nx * d - tx * L + gauss(r) * pxe + 50, ny * d - ty * L + gauss(r) * pxe + 56);
        if (res && res.iptal) TY.kacir(K);
      }
    }
    return K;
  }

  // sahte depo (sayfa localStorage'ına dokunmadan kayıt testi)
  const depo = ham => { const d = {}; if (ham !== undefined) d.k = ham; return { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); }, d }; };

  function yukle() {
    return new Promise((coz, red) => {
      const f = document.createElement("iframe"); f.src = "../index.html";
      f.onload = () => { const w = f.contentWindow; (function bek(n) { if (w.TYIC && w.TYIC._test && w.TYIC.faz) return coz({ f, w, I: w.TYIC }); if (n > 120) return red(new Error("oyun açılmadı")); setTimeout(() => bek(n + 1), 50); })(0); };
      document.body.appendChild(f);
    });
  }


  // ---------- 16 dil: anahtar/yer tutucu eşitliği, boş metin yok, gerçek çeviri ----------
  function duz(o, p, c) { Object.keys(o).forEach(k => { const v = o[k], kk = p ? p + "." + k : k; if (v && typeof v === "object") duz(v, kk, c); else c[kk] = v; }); return c; }
  const yerTut = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
  function dilTesti() {
    const KODLAR = Object.keys(DIL_ADLARI);
    dogrula(KODLAR.length === 16 && ["tr","en","de","fr","it","es","pt","nl","pl","ru","zh","ja","ko","ar","hi","id"].every(k => KODLAR.indexOf(k) >= 0), "16 dilin hepsi tanımlı");
    const F = {}; KODLAR.forEach(k => { F[k] = DILLER[k] ? duz(DILLER[k], "", {}) : null; });
    dogrula(KODLAR.every(k => F[k]), "her dilin sözlüğü yüklü");
    const ref = Object.keys(F.en), SCRIPT = { ru: /[\u0400-\u04FF]/, zh: /[\u4E00-\u9FFF]/, ja: /[\u3040-\u30FF\u4E00-\u9FFF]/, ko: /[\uAC00-\uD7AF]/, ar: /[\u0600-\u06FF]/, hi: /[\u0900-\u097F]/ };
    dogrula(ref.length > 200, "en sözlüğü yeterince geniş (" + ref.length + " anahtar)");
    KODLAR.forEach(k => {
      if (!F[k]) return; const ks = Object.keys(F[k]);
      const eksik = ref.filter(x => !(x in F[k])), fazla = ks.filter(x => !(x in F.en)), bos = ks.filter(x => typeof F[k][x] !== "string" || !F[k][x].trim());
      const ph = ref.filter(x => x in F[k] && yerTut(F[k][x]) !== yerTut(F.en[x]));
      dogrula(!eksik.length, k + ": eksik anahtar yok " + eksik.slice(0, 3));
      dogrula(!fazla.length, k + ": fazla anahtar yok " + fazla.slice(0, 3));
      dogrula(!bos.length, k + ": boş/yazı olmayan metin yok " + bos.slice(0, 3));
      dogrula(!ph.length, k + ": yer tutucular en ile aynı " + ph.slice(0, 3));
      if (k !== "en") { const ayni = ref.filter(x => F[k][x] === F.en[x] && /[A-Za-z]{4}/.test(F.en[x])).length; dogrula(ayni <= 20, k + ": çeviri gerçek (en ile aynı metin " + ayni + " ≤ 20)"); }
      if (SCRIPT[k]) { const sayi = ks.filter(x => SCRIPT[k].test(F[k][x])).length; dogrula(sayi > ks.length * .8, k + ": metinlerin çoğu kendi yazısında (" + sayi + "/" + ks.length + ")"); }
      dogrula(TYDil.t("baslik", null, k) === F[k].baslik && TYDil.t("bolumAd", { n: 7 }, k).indexOf("7") >= 0, k + ": TYDil.t anahtar ve yer tutucuyu çözer");
    });
    dogrula(TYDil.t("yok.boyle.anahtar", null, "de") === "yok.boyle.anahtar", "bilinmeyen anahtar kendisine düşer");
    dogrula(!TYDil.gecerli("xx") && !TYDil.gecerli("__proto__") && TYDil.gecerli("ar"), "geçersiz dil kodu reddedilir");
  }

  // ---------- sw.js / manifest / index tutarlılığı ----------
  async function swTesti() {
    const sw = await (await fetch("../sw.js", { cache: "no-store" })).text();
    const ob = (sw.match(/const ONBELLEK = "([^"]+)"/) || [])[1];
    dogrula(/^tam-yari-v\d+$/.test(ob || ""), "sw ONBELLEK sabiti tam-yari-vN biçiminde: " + ob);
    const dizi = (sw.match(/DOSYALAR = \[([^\]]+)\]/) || [, ""])[1].match(/"([^"]+)"/g) || [], L = dizi.map(s => s.slice(1, -1));
    dogrula(L.length > 20, "sw dosya listesi okundu (" + L.length + ")");
    dogrula(new Set(L).size === L.length, "sw dosya listesinde yinelenen yok");
    dogrula(/fetch\(e\.request\)\.then/.test(sw) && /caches\.match/.test(sw), "sw önce ağ, sonra önbellek (network-first)");
    dogrula(/skipWaiting/.test(sw) && /clients\.claim/.test(sw), "sw skipWaiting + clients.claim");
    let yok = [];
    for (const d of L) { if (d === "./") continue; const u = d.charAt(0) === "/" ? d : "../" + d.replace(/^\.\//, ""); try { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) yok.push(d + " " + r.status); } catch (e) { yok.push(d + " ağ"); } }
    dogrula(!yok.length, "sw listesindeki her dosya var " + yok.slice(0, 3));
    const idx = await (await fetch("../index.html", { cache: "no-store" })).text();
    const yerel = [...idx.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)].map(m => m[1]);
    const listede = x => L.indexOf(x) >= 0 || L.indexOf("./" + x) >= 0;
    const eksik = yerel.filter(x => !listede(x));
    dogrula(yerel.length > 20 && !eksik.length, "index.html'deki her betik/stil sw listesinde " + eksik.join(","));
    const dilDosya = Object.keys(DIL_ADLARI).filter(k => !listede("dil/" + k + ".js"));
    dogrula(!dilDosya.length, "16 dil dosyasının hepsi sw listesinde " + dilDosya.join(","));
    ["./index.html", "./manifest.webmanifest", "./ikon.svg"].forEach(x => dogrula(L.indexOf(x) >= 0, "sw listesinde " + x));
    const mf = await (await fetch("../manifest.webmanifest", { cache: "no-store" })).json();
    dogrula(mf.name && mf.start_url && mf.display === "standalone" && mf.icons && mf.icons.length > 0 && L.indexOf("./" + mf.icons[0].src) >= 0, "manifest alanları + simge sw listesinde");
    dogrula(/rel="manifest"/.test(idx) && /name="viewport"/.test(idx) && /serviceWorker/.test(idx), "index: manifest, viewport, sw kaydı");
  }

  // ---------- arayüz akışları (gizli iframe, sahte saat) ----------
  const ac = (w, sel) => { const e = w.document.querySelector(sel); if (e) e.click(); return !!e; };
  const katmanMetin = w => w.document.getElementById("katman").textContent;
  async function yukleKayit(onKayit, oncesi) {
    temizle(); if (onKayit) Object.keys(onKayit).forEach(k => localStorage.setItem(k, onKayit[k]));
    const o = await yukle(); await bekle(150); return o;
  }
  function saatKur(I) { const st = { T: performance.now() + 1000 }; I._test.saat(() => st.T); return st; }
  async function ilerle(I, st, ms) { st.T += ms; I._test.kare(); await bekle(5); }
  // ideal kesimle bitir (ideal=true) ya da hepsini kaçır
  async function turOyna(I, st, mod) {
    for (let g = 0; g < 60; g++) {
      const d = I._test.durum(); if (d.faz === "sonuc") return;
      if (d.faz === "kayma") {
        if (mod === "kacir") I._test.kacir();
        else { const s = TY.sekilAl(I._test.K()); I._test.kes(d.tBas + tBul(s, s.hedef.p)); }
      } else if (d.faz === "serbest") {
        if (mod === "kacir") I._test.kacir();
        else { const s = TY.sekilAl(I._test.K()), a = .6, nx = Math.cos(a), ny = Math.sin(a), dd = TY.idealSerbest(s, nx, ny), tx = -ny, ty = nx; I._test.serbestKes(nx * dd + tx * 45 + 50, ny * dd + ty * 45 + 56, nx * dd - tx * 45 + 50, ny * dd - ty * 45 + 56); }
      }
      await ilerle(I, st, 1600);
    }
  }
  async function arayuzTesti() {
    // -- menü + öğretici + demo + ayarlar (ilk açılış oynanabilir ilk şekil, sonra menü)
    let { f, w, I } = await yukleKayit(null);
    dogrula(I.faz() === "kayma" && I._test.meta().ilkAcilis, "ilk açılışta oynanabilir ilk şekil (menü değil)");
    I.menu(); await bekle(80);
    const MENU = ["oyna", "sonsuz", "antrenman", "nasil", "demo", "gelisim", "ayar"];
    dogrula(I.faz() === "menu" && MENU.every(a => w.document.querySelector('#katman [data-a="' + a + '"]')), "menüde tüm düğmeler var");
    dogrula(w.document.querySelectorAll("#katman [data-a]").length >= 7 && [...w.document.querySelectorAll("#katman button")].every(b => b.textContent.trim()), "menü düğmelerinde boş yazı yok");
    ac(w, '[data-a="nasil"]'); await bekle(300);
    dogrula(!!w.document.querySelector("[data-og=ileri]") || /1\s*\/\s*7/.test(katmanMetin(w)), "öğretici açılır");
    let adim = 0; for (let i = 0; i < 8 && ac(w, "[data-og=ileri]"); i++) { adim++; await bekle(120); }
    dogrula(adim >= 6, "öğretici adım adım ilerler (" + adim + " ileri)");
    w.TYOG.dur(); I.menu(); await bekle(80);
    ac(w, '[data-a="demo"]'); await bekle(1500);
    dogrula(I.faz() === "demo" && w.document.body.classList.contains("demoda"), "örnek oynama başlar (faz=demo)");
    const kayitDemo = localStorage.getItem("tam-yari-v1");
    w.TYOG.dur(); I.menu(); await bekle(80);
    dogrula(I.faz() === "menu" && localStorage.getItem("tam-yari-v1") === kayitDemo, "demo kayda yazmaz, durdurunca menüye döner");
    ac(w, '[data-a="ayar"]'); await bekle(80);
    const dugmeSay = w.document.querySelectorAll('#katman [data-a="dilSec"]').length;
    dogrula(dugmeSay === 16, "ayarlarda 16 dil düğmesi");
    ac(w, '[data-a="ses"]'); await bekle(40);
    let kay = JSON.parse(localStorage.getItem("tam-yari-v1") || "{}");
    dogrula(kay.ay && kay.ay.ses === 0, "ses ayarı kapanır ve kaydedilir");
    ac(w, '[data-a="ses"]'); await bekle(40);
    ac(w, '[data-a="hiz"]'); await bekle(40); kay = JSON.parse(localStorage.getItem("tam-yari-v1")); dogrula(kay.ay.hiz === 75, "hız ayarı 100 → 75");
    ac(w, '[data-a="hiz"]'); ac(w, '[data-a="hiz"]'); await bekle(40);
    // -- dil değişimi (16 dil)
    let dilKotu = [];
    for (const k of Object.keys(DIL_ADLARI)) {
      ac(w, '[data-a="dilSec"][data-v="' + k + '"]'); await bekle(40);
      const doc = w.document, beklenen = F16[k];
      if (doc.documentElement.lang !== k || doc.documentElement.dir !== (k === "ar" ? "rtl" : "ltr") || localStorage.getItem("tam-yari-dil") !== k || doc.getElementById("l-havuz").textContent !== beklenen.hud.havuz || doc.title !== beklenen.ad || !doc.querySelector("#katman h2") || doc.querySelector("#katman h2").textContent !== beklenen.ay.baslik) dilKotu.push(k);
    }
    dogrula(!dilKotu.length, "dil değişimi: lang/dir/kayıt/HUD/başlık/ayar paneli 16 dilde güncellenir " + dilKotu.join(","));
    ac(w, '[data-a="dilSec"][data-v="tr"]'); await bekle(40); ac(w, '[data-a="menuyeDon"]'); await bekle(40);
    dogrula(I.faz() === "menu" && w.document.querySelector('#katman [data-a="oyna"]').textContent.indexOf(F16.tr.menu.oyna) >= 0, "dil değişiminden sonra menü seçili dilde");
    f.remove();

    // -- büyüteç: uzak kesimde de iki doğru da pencerede görünür (düz sarı kutu olmaz)
    { const s0 = TY.sekilAl(TY.turYeni(TY.turUret({ mod: "bolum", no: 3 }), { kip: "bolum" })); let kotuBv = 0;
      [8, 14.5, 25, 40].forEach(dc => { const bv = I.buyutecVeri(s0, { kip: "kayan", cKes: dc, ideal: { c: 0 }, aci: 0 }); if (!(26 / bv.m >= dc * 1.2) && bv.m > .41) kotuBv++; });
      dogrula(kotuBv === 0, "büyüteç penceresi kesik ile ideal doğruyu birlikte gösterir"); }

    // -- tur KAZAN: bölüm 1 ideal kesimlerle; ilerleme kaydı, sonuç paneli, sonraki bölüm
    ({ f, w, I } = await yukleKayit(null)); let st = saatKur(I);
    I.basla({ mod: "bolum", no: 1 }); await bekle(80); await turOyna(I, st, "ideal");
    let d = I._test.durum();
    dogrula(d.faz === "sonuc" && d.bitti === "tamam", "bölüm 1 ideal kesimlerle kazanılır (faz " + d.faz + ", bitti " + d.bitti + ")");
    kay = JSON.parse(localStorage.getItem("tam-yari-v1") || "{}");
    dogrula(kay.max === 2 && kay.y && kay.y["1"] >= 1 && kay.eniyi && kay.eniyi["1"] <= 60, "kazanınca max=2, yıldız ve en iyi kaydedilir " + JSON.stringify([kay.max, kay.y, kay.eniyi]));
    dogrula(!!w.document.querySelector('#katman [data-a="sonraki"]') && !!w.document.querySelector("#katman .yildizlar") && /▶/.test(katmanMetin(w)), "sonuç paneli: yıldızlar + sonraki düğmesi");
    ac(w, '[data-a="sonraki"]'); await bekle(80);
    dogrula(I.faz() === "kayma" && I._test.meta().no === 2, "sonraki → bölüm 2 başlar");
    f.remove();

    // -- tur KAYBET: tüm şekiller kaçırılır
    ({ f, w, I } = await yukleKayit(null)); st = saatKur(I);
    I.basla({ mod: "bolum", no: 5 }); await bekle(80); await turOyna(I, st, "kacir");
    d = I._test.durum();
    dogrula(d.faz === "sonuc" && d.bitti && d.bitti !== "tamam", "hepsi kaçırılınca tur kaybedilir (bitti: " + d.bitti + ")");
    kay = JSON.parse(localStorage.getItem("tam-yari-v1") || "{}");
    dogrula(kay.max === 1 && !(kay.y && kay.y["5"]), "kaybedince ilerleme (max/yıldız) artmaz");
    dogrula(!!w.document.querySelector('#katman [data-a="tekrar"]') && !w.document.querySelector('#katman [data-a="sonraki"]'), "kayıp panelinde tekrar var, sonraki yok");
    ac(w, '[data-a="tekrar"]'); await bekle(80);
    dogrula(I.faz() === "kayma" && I._test.meta().no === 5, "tekrar → aynı bölüm yeniden başlar");
    f.remove();

    // -- GÜNLÜK bulmaca + kayıttan devam
    const GUN = "2026-05-04", gB = { anahtar: GUN, no: 45, tohum: 123456789 };
    ({ f, w, I } = await yukleKayit(null)); st = saatKur(I); I._test.tarih(() => new Date(2026, 4, 4, 12, 0, 0));
    I.gunlukBaslat(gB); await bekle(80);
    dogrula(I._test.meta().mod === "gunluk" && I._test.meta().resmi === true, "günlük bulmaca resmi tur olarak başlar");
    for (let i = 0; i < 3; i++) { const dd = I._test.durum(), s = TY.sekilAl(I._test.K()); if (dd.faz === "kayma") I._test.kes(dd.tBas + tBul(s, s.hedef.p)); else { const a = .6, nx = Math.cos(a), ny = Math.sin(a), q = TY.idealSerbest(s, nx, ny), tx = -ny, ty = nx; I._test.serbestKes(nx * q + tx * 45 + 50, ny * q + ty * 45 + 56, nx * q - tx * 45 + 50, ny * q - ty * 45 + 56); } await ilerle(I, st, 1600); }
    const i3 = I._test.durum().i; kay = JSON.parse(localStorage.getItem("tam-yari-v1"));
    dogrula(i3 === 3 && kay.gunAcik && kay.gunAcik.a === GUN && kay.gunAcik.k.length === 3, "yarım günlük kaydı tutulur (kesim " + i3 + ")");
    f.remove();
    ({ f, w, I } = await yukle()); await bekle(150); I._test.tarih(() => new Date(2026, 4, 4, 13, 0, 0)); st = saatKur(I);
    I.gunlukBaslat(gB); await bekle(80);
    dogrula(I._test.durum().i === 4 && I._test.K().kesimler.length === 4 && I._test.K().kesimler[3].sinif === "kacti" && /5/.test(w.document.getElementById("bant").textContent) && I._test.meta().resmi, "yeniden açılışta günlük kayıttan devam eder: 3 kesim korunur, yarım kalan şekil kaçmış sayılır (şekil " + (I._test.durum().i + 1) + ")");
    await turOyna(I, st, "ideal"); d = I._test.durum(); kay = JSON.parse(localStorage.getItem("tam-yari-v1"));
    dogrula(d.faz === "sonuc" && kay.gun && kay.gun[GUN] && kay.gun[GUN].k.length === 10 && !kay.gunAcik, "günlük bitince sonuç kaydedilir, yarım kayıt kapanır");
    dogrula(!!w.document.querySelector('#katman [data-a="gunPaylas"]') && !!w.document.querySelector('#katman [data-a="gunRovans"]'), "günlük sonuç paneli: paylaş + rövanş");
    const gk = JSON.stringify(kay.gun); I.gunlukBaslat(gB); await bekle(80);
    dogrula(I._test.meta().resmi === false && JSON.stringify(JSON.parse(localStorage.getItem("tam-yari-v1")).gun) === gk, "aynı gün ikinci deneme antrenman sayılır, kayıt değişmez");
    f.remove();

    // -- bozuk kayıt: oyun açılır, ham metin yedeklenir
    ({ f, w, I } = await yukleKayit({ "tam-yari-v1": "{bozuk" })); await bekle(100);
    dogrula(I.kayit().max === 1 && localStorage.getItem("tam-yari-v1") === "{bozuk", "bozuk kayıtta varsayılana döner, kayıt yüklemede silinmez");
    I.basla({ mod: "bolum", no: 2 }); st = saatKur(I); await turOyna(I, st, "kacir");
    dogrula(localStorage.getItem("tam-yari-v1-bozuk") === "{bozuk", "bozuk ham metin ilk kayıtta -bozuk anahtarına yedeklenir");
    f.remove();
  }

  async function calistir() {
    dilTesti(); await swTesti();
    // ---------- altın vektör + determinizm ----------
    dogrula(JSON.stringify(TY.turUret({ mod: "bolum", no: 7 })) === JSON.stringify(TY.turUret({ mod: "bolum", no: 7 })), "üretici deterministik: aynı bölüm aynı plan");
    ALTIN.forEach(([no, v]) => dogrula(TY.planOzeti(TY.turUret({ mod: "bolum", no })) === v, "altın vektör bölüm " + no));
    ALTIN_GUN.forEach(([no, tohum, v]) => dogrula(TY.planOzeti(TY.turUret({ mod: "gunluk", no, tohum })) === v, "altın vektör günlük no=" + no));

    // ---------- 1-120 çözülebilirlik taraması ----------
    let kotu = 0, yedekSay = 0, deterKotu = 0; const planlar = {};
    for (let no = 1; no <= 120; no++) {
      const p = planlar[no] = TY.turUret({ mod: "bolum", no }), v = TY.dogrula(p);
      if (!v.tamam) kotu++;
      p.sekiller.forEach(s => { if (s.yedek) yedekSay++; });
      if (no % 20 === 0) { if (JSON.stringify(TY.turUret({ mod: "bolum", no })) !== JSON.stringify(p)) deterKotu++; await ara(); }
    }
    dogrula(kotu === 0, "120 bölümün hepsi dogrula'dan geçer (kötü: " + kotu + ")");
    dogrula(yedekSay === 0, "120 bölümde yedek şekil yok (" + yedekSay + ")");
    dogrula(deterKotu === 0, "bölüm planları yeniden üretimde aynı");

    // ---------- T8b: bot dengesi ----------
    const oran = {}, R = 200, nolar = [1, 4, 10, 20, 35, 50, 60, 75, 90, 100, 110, 120];
    for (const no of nolar) {
      for (const bot of Object.keys(BOT)) {
        const r = TY.rng(TY.karma(no, bot.length, 12345)); let ok = 0;
        for (let k = 0; k < R; k++) if (botTur(planlar[no], bot, r).bitti === "tamam") ok++;
        oran[bot + no] = 100 * ok / R;
      }
      await ara();
    }
    [1, 4, 10].forEach(n => dogrula(oran["acemi" + n] >= (n === 1 ? 100 : 88), "bot acemi bölüm " + n + ": %" + oran["acemi" + n]));
    dogrula(oran.acemi60 >= 50 && oran.acemi60 <= 88, "bot acemi bölüm 60 %50-88: %" + oran.acemi60);
    nolar.filter(n => n <= 20).forEach(n => dogrula(oran["orta" + n] >= 93, "bot orta bölüm " + n + " ≥ %93: %" + oran["orta" + n]));
    nolar.forEach(n => dogrula(oran["orta" + n] >= 60, "bot orta bölüm " + n + " ≥ %60: %" + oran["orta" + n]));
    dogrula(oran.iyi120 >= 90, "bot iyi bölüm 120 ≥ %90: %" + oran.iyi120);

    // ---------- kayıt: bozuk / nesne olmayan / bilinmeyen alan ----------
    let d = depo("{bozuk json"); let o = TY.kayitOku(d, "k");
    dogrula(o.bozuk === "{bozuk json" && o.kayit.max === 1 && d.d.k === "{bozuk json", "bozuk JSON: varsayılan kayıt, anahtar değişmez, ham metin geri verilir");
    ["null", "5", "\"abc\"", "[1,2]", "true"].forEach(h => { const x = TY.kayitOku(depo(h), "k"); dogrula(x.bozuk === h && x.kayit.max === 1, "nesne olmayan kayıt bozuk sayılır: " + h); });
    dogrula(TY.kayitOku(depo(), "k").bozuk === null, "kayıt yoksa bozuk değil");
    { const ham = JSON.stringify({ v: 1, max: "abc", y: { 1: 3, 2: 2, 3: 3 }, kivilcim: "NaN", ay: null }), x = TY.kayitOku(depo(ham), "k");
      dogrula(x.bozuk === ham, "alan alan düzeltilen kayıtta özgün metin yedeklenir"); dogrula(x.kayit.max === 4, "max bozuksa ilerleme y alanından türetilir: " + x.kayit.max);
      const temiz = JSON.stringify(TY.kayitOku(depo(), "k").kayit); dogrula(TY.kayitOku(depo(temiz), "k").bozuk === null, "temiz kayıtta yedek ham metin yok"); }
    dogrula(/dir="ltr"[^>]*>‹</.test(TYDil.ok("geri")) && /▶/.test(TYDil.ok("ileri", true)), "yön oku: LTR'de geri ‹, ileri ▶");
    const uzun = "{" + "x".repeat(30000); dogrula(TY.kayitOku(depo(uzun), "k").bozuk === uzun, "uzun bozuk ham metin kırpılmaz");
    const zengin = { v: 2, max: 7, eskiAlan: { a: 1 }, rekor: { sonsuzKesim: 3, yeni: 9 }, ist: { kesim: 4, ekstra: 1 }, ay: { ses: 0, yeniAyar: "x" }, gorulen: { ilk: 1, yeniG: 2 },
      gun: { "2026-05-04": { s: 100, k: [1, 2], h: 100, ekstra: 5 }, "2026-02-31": { s: 1, k: [], h: 100 } }, ort: { "2026-02-30": [5, 1], "2026-05-04": [5, 1] } };
    const k2 = TY.kayitOku(depo(JSON.stringify(zengin)), "k").kayit;
    dogrula(k2.max === 7 && k2.eskiAlan && k2.eskiAlan.a === 1, "üst düzey bilinmeyen alan korunur");
    dogrula(k2.rekor.yeni === 9 && k2.ist.ekstra === 1 && k2.ay.yeniAyar === "x" && k2.gorulen.yeniG === 2 && k2.gun["2026-05-04"].ekstra === 5, "iç nesnelerde bilinmeyen alan korunur");
    dogrula(k2.v === 2, "daha yeni sürümün v'si geri yazılırken düşürülmez");
    dogrula(!k2.gun["2026-02-31"] && !k2.ort["2026-02-30"] && k2.gun["2026-05-04"] && k2.ort["2026-05-04"], "imkânsız takvim günü anahtarı reddedilir");
    const pr = TY.kayitTemizle(JSON.parse('{"__proto__":{"zehir":1},"constructor":{"x":1},"max":3,"ay":{"__proto__":{"z2":1}}}'));
    dogrula(({}).zehir === undefined && ({}).z2 === undefined && pr.max === 3, "__proto__ kirliliği yok");
    const aralik = TY.kayitTemizle({ max: 9999, ay: { ses: 7, tit: "x", hiz: 33 }, ist: { kesim: -5 }, y: { "1": 9, "500": 2 } });
    dogrula(aralik.max === 120 && aralik.ay.ses === 1 && aralik.ay.hiz === 100 && aralik.ist.kesim === 0 && aralik.y["1"] === 3 && !aralik.y["500"], "aralık dışı değerler alan bazında varsayılana döner");

    // ---------- savunma: kesKayan sayı olmayan zaman ----------
    const K0 = TY.turYeni(planlar[1], { kip: "bolum" });
    [NaN, undefined, "abc", null].forEach(x => dogrula(TY.kesKayan(K0, x).yoksay === "erken" && K0.kesimler.length === 0, "kesKayan sayı olmayan zamanı yok sayar: " + String(x)));

    // ---------- biçim: paylaşım karesi, göz ayarı ----------
    dogrula(TY.kareler([0, 12, 25, 40, 70, 250, 0, 0, 0, 12]) === "🟩🟨🟨🟧🟥⬛🟩🟩🟩🟩", "kareler: 10. şekil (serbest) 1,0-1,4 sapmada 🟩; diğerlerinde 🟨");
    dogrula(TY.kareler([12]) === "🟨", "kareler: kayan şekilde 1,2 sapma 🟨");
    dogrula(TY.gozAyari([0]).ortOnda === null && TY.gozAyari([5, 5, 5]).unvan === 0, "az örnekte göz ayarı unvan vermez");
    const yirmi = TY.gozAyari(new Array(TY.GOZ_EN_AZ).fill(12));
    dogrula(yirmi.ortOnda === 12 && yirmi.unvan === 7 && yirmi.sonrakiOnda === null, "yeterli örnekte unvan hesaplanır");
    dogrula(TY.gozAyari(new Array(TY.GOZ_EN_AZ).fill(60)).unvan === 0, "yeterli örnekte kötü ortalama en alt unvan");
    dogrula(TY.gunSayilir("2026-05-03", "2026-05-04", 0.5) && !TY.gunSayilir("2026-05-03", "2026-05-04", 1), "gunSayilir gece yarısı kuralı");
    dogrula(TY.gunEkle("2026-02-31", 1) === null && TY.gunEkle("2026-02-28", 1) === "2026-03-01", "gunEkle imkânsız tarihte null");

    // ---------- oyun (iframe): otomatik duraklatma ceza saymaz, bozuk kayıt yedeği ----------
    temizle(); localStorage.setItem("tam-yari-v1", "[1,2]");
    const { f, w, I } = await yukle(); await bekle(300);
    I._test.saat && 0;
    I.basla({ mod: "bolum", no: 8 }); await bekle(500);
    for (let i = 0; i < 80; i++) { const dm = I._test.durum(); if (dm.faz === "kayma" && dm.tk > 400) break; await bekle(50); }
    const h0 = I._test.durum().havuz;
    for (let n = 0; n < 3; n++) { w.dispatchEvent(new w.Event("blur")); await bekle(80); I._test.devamEt(); await bekle(80); }
    const dm = I._test.durum();
    dogrula(dm.havuz === h0 && dm.i === 0, "odak kaybı ile otomatik duraklatma şekli kaçırmaz (havuz " + h0 + " → " + dm.havuz + ")");
    dogrula(localStorage.getItem("tam-yari-v1") === "[1,2]" || localStorage.getItem("tam-yari-v1-bozuk") === "[1,2]", "nesne olmayan kayıt yüklemede silinmez");
    I._test.duraklat(); await bekle(60); I._test.devamEt(); await bekle(60); I._test.duraklat();
    dogrula(I._test.durum().i === 1 || I._test.durum().havuz < h0, "düğmeyle ikinci duraklatma şekli kaçırır");
    f.remove();
    await arayuzTesti();
    geriKoy();
  }

  calistir().then(() => {}, e => { dogrula(false, "test çökmedi: " + (e && e.message)); }).then(() => {
    try { geriKoy(); } catch (e) {}
    const ok = sonuclar.filter(s => s.gecti).length, bad = hatalar.length;
    window.TEST = { ok, bad, hatalar, bitti: true, sonuclar };
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + sonuclar.length;
    document.getElementById("cikti").innerHTML = "<h2 class=\"" + (bad ? "kaldi" : "gecti") + "\">" + document.title + "</h2>" + sonuclar.map(s => "<div class=\"" + (s.gecti ? "gecti" : "kaldi") + "\">" + (s.gecti ? "✓ " : "✗ ") + s.ad + "</div>").join("");
  });
})();
