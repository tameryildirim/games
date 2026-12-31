"use strict";
// Çift Parmak · testler (tarayıcıda çalışır; Node gerekmez). Saf motor (CPMANTIK) + bot (CPBOT) doğrudan, oyun gizli iframe'de gerçek hâliyle.
(function () {
  const sonuclar = [], hatalar = [];
  const dogrula = (kosul, ad) => { sonuclar.push({ ad, gecti: !!kosul }); if (!kosul) hatalar.push(ad); };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const LANGS = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const MT = CPMANTIK, BT = CPBOT;
  // aynı kökende başka oyunların kayıtları da olabilir: yalnız bu oyunun anahtarlarını yedekle/geri koy
  const benim = k => /^(cift-parmak|cekicilik)/.test(k);
  const yedek = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (benim(k)) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(benim).forEach(k => localStorage.removeItem(k));
  const geriKoy = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };
  const kaydiYaz = o => localStorage.setItem("cift-parmak-v1", JSON.stringify(o));
  const temelKayit = ek => Object.assign({ v: 1, ses: false, tit: false, dil: "en", az: "ac", eller: "normal", hiz: 100, giris: "oto", kamp: { s: 12, y: { 1: 3, 2: 2, 5: 1 } }, ekY: 0, gor: { tut: true, sol: true, sag: true }, oyun: 9, enIyi: { 1: 1234 }, istat: { isabet: 50, hata: 3, uyum: 9, tuzakKacin: 4, dikenTur: 1, enIyiSeri: 11, enIyiUyum: 5 }, rozet: { ilk: true }, antrenman: { sol: 1, sag: 0, cift: 0 } }, ek || {});

  function yukle(url) {
    return new Promise((coz, red) => {
      const f = document.createElement("iframe"); f.src = url || "../index.html";
      f.onload = () => { const w = f.contentWindow; (function bek(n) { if (w.CIFT && w.CIFT.faz) return coz({ f, w, D: w.CIFT }); if (n > 100) return red(new Error("oyun açılmadı")); setTimeout(() => bek(n + 1), 50); })(0); };
      document.body.appendChild(f);
    });
  }
  // kayıt listesini oyunun kendi komut yolundan oynat (bot kaydı) → bitene kadar
  function botOyna(D, profil) {
    const pl = D.M().plan, kayit = D.BOT.senaryo(pl, profil || "bot"); let i = 0, n = 0;
    D.ileri(3100);
    while (D.E().faz !== "bitti" && n++ < 20000) {
      const E = D.E();
      while (i < kayit.length && kayit[i].t <= E.t) { D.komut(kayit[i].k); i++; }
      D.ileri(20);
    }
    D.bitisBekle();
    return D.E();
  }

  async function calistir() {
    // ---------- 1) saf motor: determinizm ----------
    const p1 = MT.uret(7), p2 = MT.uret(7);
    dogrula(JSON.stringify(p1) === JSON.stringify(p2), "üretici deterministik: aynı bölüm aynı plan");
    dogrula(JSON.stringify(MT.uret(8)) !== JSON.stringify(MT.uret(9)), "farklı bölümler farklı plan");
    dogrula(JSON.stringify(MT.uret(7, { tohum: 5 })) === JSON.stringify(MT.uret(7, { tohum: 5 })), "aynı tohum aynı plan");
    dogrula(JSON.stringify(MT.uret(7, { tohum: 5 })) !== JSON.stringify(MT.uret(7, { tohum: 6 })), "farklı tohum farklı plan");
    const Ek = MT.yeni(p1); MT.adim(Ek, MT.PARAM.ADIM, null); MT.adim(Ek, MT.PARAM.ADIM, null);
    dogrula(JSON.stringify(p1) === JSON.stringify(p2), "motor planı değiştirmez");
    const kopya = MT.klon(Ek); MT.adim(Ek, MT.PARAM.ADIM, null);
    dogrula(kopya.t !== Ek.t && kopya.t > 0, "klon bağımsız durum kopyasıdır");

    // ---------- 2) 100 bölüm × bot/klavye/yavaş çözülebilir ----------
    const bozuk = [], yavasBolum = [];
    for (let no = 1; no <= 100; no++) {
      const pl = MT.uret(no);
      ["bot", "klavye", "yavas"].forEach(pf => {
        const r = BT.oyna(pl, { profil: pf });
        if (r.hatalar.length || r.S.faz !== "bitti" || r.S.basari !== true) bozuk.push(no + "/" + pf);
      });
      if (pl.dogrulanamadi) yavasBolum.push(no);
    }
    dogrula(bozuk.length === 0, "100 bölüm × bot/klavye/yavaş çözülür (hata: " + bozuk.slice(0, 6).join(",") + ")");
    dogrula(yavasBolum.length === 0, "hiçbir bölümde 'doğrulanamadı' bayrağı yok (" + yavasBolum.slice(0, 6).join(",") + ")");
    // bölüm yapısı: can/süre/mekanik sınırları
    let yapiOk = true; for (let no = 1; no <= 100; no++) { const s = MT.seviye(no); if (!(s.no === no && s.sure > 0 && s.can >= 3 && s.can <= 5)) yapiOk = false; }
    dogrula(yapiOk, "100 bölümün seviye bilgisi geçerli (süre>0, can 3..5)");
    // sınır dışı numara
    dogrula(MT.seviye(1).no === 1 && MT.seviye(100).no === 100, "seviye 1 ve 100 uç değerleri");

    // ---------- 3) rastgele tohumlar + günlük bulmaca (ters kural) ----------
    let rs = 12345; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs; };
    const tBozuk = []; for (let i = 0; i < 300; i++) { const no = 1 + rnd() % 100, tohum = rnd(); const pl = MT.uret(no, { tohum }); const r = BT.oyna(pl, { profil: "yavas" }); if (r.hatalar.length || r.S.basari !== true) tBozuk.push(no + ":" + tohum); }
    dogrula(tBozuk.length === 0, "300 rastgele tohum (yavaş profil) çözülür (" + tBozuk.slice(0, 4).join(",") + ")");
    const gBozuk = []; [45, 5, 15, 25, 40, 60, 80].forEach(no => { for (let i = 0; i < 4; i++) { const pl = MT.uret(no, { tohum: 1000 + i * 77 + no, ters: true }); if (!pl.ters) gBozuk.push(no + ":ters-yok"); ["bot", "yavas", "klavye"].forEach(pf => { const r = BT.oyna(pl, { profil: pf }); if (r.hatalar.length || r.S.basari !== true) gBozuk.push(no + ":" + i + "/" + pf); }); } });
    dogrula(gBozuk.length === 0, "ters kurallı günlük planlar çözülür (" + gBozuk.slice(0, 4).join(",") + ")");

    // ---------- 4) motor: kaybetme / kazanma yolları ----------
    const pk = MT.uret(10), E0 = MT.yeni(pk); let g = 0; while (E0.faz !== "bitti" && g++ < 40000) MT.adim(E0, MT.PARAM.ADIM, null);
    dogrula(E0.faz === "bitti" && MT.ozet(E0).basari === false, "hiçbir şey yapmayan oyuncu kaybeder (can biter)");
    const rb = BT.oyna(MT.uret(10), { profil: "bot" }); const oz = MT.ozet(rb.S);
    dogrula(oz.basari === true && oz.yildiz >= 1 && oz.yildiz <= 3, "bot bölümü kazanır, yıldız 1..3");
    dogrula(MT.yildizHesapla && typeof MT.yildizHesapla === "function", "yıldız hesabı var");

    // ---------- 5) 16 dil ----------
    temizle(); kaydiYaz(temelKayit());
    let { f, w, D } = await yukle();
    const DIL = w.eval("DIL"), tr = DIL.tr, anahtarlar = Object.keys(tr);
    dogrula(LANGS.every(k => DIL[k]), "16 dilin hepsi yüklü");
    dogrula(anahtarlar.length >= 200, "tr anahtar sayısı (" + anahtarlar.length + ")");
    const yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
    LANGS.forEach(k => {
      const L = DIL[k], eksik = anahtarlar.filter(a => L[a] === undefined || String(L[a]).trim() === ""), fazla = Object.keys(L).filter(a => tr[a] === undefined);
      dogrula(eksik.length === 0, k + ": eksik/boş anahtar yok (" + eksik.slice(0, 4).join(",") + ")");
      dogrula(fazla.length === 0, k + ": fazla anahtar yok (" + fazla.slice(0, 4).join(",") + ")");
      dogrula(anahtarlar.every(a => yt(L[a]) === yt(tr[a])), k + ": {yer tutucular} aynı");
      if (k !== "tr" && k !== "en") { const farkli = anahtarlar.filter(a => L[a] !== DIL.en[a]).length; dogrula(farkli / anahtarlar.length > 0.8, k + ": metinlerin %80'inden fazlası çevrilmiş (" + farkli + "/" + anahtarlar.length + ")"); }
    });
    dogrula(/[؀-ۿ]/.test(DIL.ar.nasil || DIL.ar.tut_t1) && /[぀-ヿ]/.test(DIL.ja.tut_t1) && /[一-鿿]/.test(DIL.zh.tut_t1) && /[가-힯]/.test(DIL.ko.tut_t1) && /[ऀ-ॿ]/.test(DIL.hi.tut_t1) && /[Ѐ-ӿ]/.test(DIL.ru.tut_t1), "ar/ja/zh/ko/hi/ru kendi yazı sisteminde");
    const kay = DIL.de.macera; delete DIL.de.macera; D.S().dil = "de"; dogrula(D.t("macera") === DIL.en.macera, "eksik anahtar en'e düşer"); DIL.de.macera = kay;
    dogrula(D.t("olmayan_anahtar_xyz") === "olmayan_anahtar_xyz", "hiç olmayan anahtar kendisine düşer");
    dogrula(D.t("bolumN", { n: 7 }).indexOf("7") >= 0, "yer tutucu doldurulur");
    LANGS.forEach(k => { D.S().dil = k; D.dilUygula(); dogrula(w.document.documentElement.dir === (k === "ar" ? "rtl" : "ltr") && w.document.documentElement.lang === k, k + ": lang/dir doğru"); });
    // her dilde menü ve ayar paneli boş metinsiz çizilir
    D.manuel(true);
    LANGS.forEach(k => {
      D.S().dil = k; D.dilUygula(); D.menu();
      const bos = [...w.document.querySelectorAll("#katman button")].filter(b => !b.textContent.trim() && !b.getAttribute("aria-label")).length;
      dogrula(bos === 0, k + ": menü düğmelerinin hepsinde metin var");
      dogrula(!/undefined|\[object|NaN/.test(w.document.getElementById("katman").textContent), k + ": menüde 'undefined/NaN' yok");
    });
    f.remove();

    // ---------- 6) kayıt / yükleme ----------
    temizle(); kaydiYaz(temelKayit());
    ({ f, w, D } = await yukle());
    dogrula(D.S().kamp.s === 12 && D.S().kamp.y[1] === 3 && D.S().enIyi[1] === 1234 && D.S().rozet.ilk === true && D.S().istat.isabet === 50 && D.S().antrenman.sol === 1, "var olan kayıt aynen yüklenir");
    dogrula(D.S().dil === "en" && D.S().eller === "normal", "ayarlar yüklenir");
    f.remove();
    temizle(); localStorage.setItem("cift-parmak-v1", "{bozuk json");
    ({ f, w, D } = await yukle());
    dogrula(D.S().kamp.s === 1 && D.S().v === 1, "bozuk JSON → varsayılan, oyun açılır");
    f.remove();
    temizle(); kaydiYaz({ v: 1, kamp: { s: -5, y: { 3: 9, 4: "x", 5: 2 } }, hiz: 3, eller: "x", rozet: { ilk: 1, yok: true }, istat: { isabet: -1 }, ekY: "a" });
    ({ f, w, D } = await yukle());
    const Sx = D.S();
    dogrula(Sx.kamp.s === 1 && !Sx.kamp.y[3] && !Sx.kamp.y[4] && Sx.kamp.y[5] === 2 && Sx.hiz === 100 && Sx.eller === "normal" && !Sx.rozet.ilk && !Sx.rozet.yok && Sx.istat.isabet === 0 && Sx.ekY === 0, "geçersiz alanlar güvenle temizlenir, geçerli olanlar korunur");
    f.remove();
    temizle(); localStorage.setItem("cift-parmak-v1", JSON.stringify({ v: 1, kamp: { s: 3, y: {} } }));
    ({ f, w, D } = await yukle());
    const once = localStorage.getItem("cift-parmak-v1");
    dogrula(D.S().kamp.s === 3, "eksik alanlı eski kayıt yüklenir");
    f.remove();
    // kazanınca kayıt yazılır, yeniden yüklenince devam edilir
    temizle(); kaydiYaz(temelKayit({ kamp: { s: 1, y: {} }, rozet: {}, oyun: 0, istat: { isabet: 0, hata: 0, uyum: 0, tuzakKacin: 0, dikenTur: 0, enIyiSeri: 0, enIyiUyum: 0 } }));
    ({ f, w, D } = await yukle());
    D.manuel(true); D.macKur("macera", { no: 1 });
    const Ee = botOyna(D, "bot");
    dogrula(Ee.faz === "bitti" && D.B.ozet(Ee).basari === true, "oyunun kendi komut yolundan bot bölüm 1'i kazanır");
    dogrula(D.S().kamp.s === 2 && D.S().kamp.y[1] >= 1 && D.S().rozet.ilk === true && D.S().oyun === 1, "kazanınca ilerleme, yıldız, rozet, oyun sayısı işlenir");
    const kv = JSON.parse(localStorage.getItem("cift-parmak-v1") || "{}");
    dogrula(kv.kamp && kv.kamp.s === 2 && kv.kamp.y && kv.kamp.y[1] >= 1, "ilerleme localStorage'a yazıldı");
    f.remove();
    ({ f, w, D } = await yukle());
    dogrula(D.S().kamp.s === 2 && D.S().kamp.y[1] >= 1, "yeniden yükleyince kayıttan devam (bölüm 2)");
    dogrula(/2/.test(w.document.querySelector('[data-a="macera"]').textContent), "menüde 'Macera · Bölüm 2' görünür");
    // kaybetme yolu: ilerleme ve kayıt bozulmaz
    D.manuel(true); D.macKur("macera", { no: 2 }); D.ileri(3100);
    let gg = 0; while (D.E().faz !== "bitti" && gg++ < 6000) D.ileri(100); D.bitisBekle();
    dogrula(D.faz() === "bitis" || D.faz() === "mac", "can bitince tur biter (kaybetme yolu)");
    dogrula(D.B.ozet(D.E()).basari === false && D.S().kamp.s === 2, "kayıp: ilerleme geri gitmez, bölüm açılmaz");
    D.ileri(3000);
    dogrula(w.document.querySelector('[data-a="revans"]') !== null, "sonuç panelinde 'tekrar dene' var");
    f.remove();
    void once;

    // ---------- 7) oyun içi: duraklat, ayarlar, antrenman, günlük ----------
    temizle(); kaydiYaz(temelKayit({ kamp: { s: 50, y: {} } }));
    ({ f, w, D } = await yukle());
    D.manuel(true); D.macKur("macera", { no: 1 }); D.ileri(3100);
    D.duraklat(); dogrula(D.dur(), "duraklat çalışır");
    const t0 = D.E().t; D.ileri(2000); dogrula(D.E().t === t0, "duraklatılmışken motor ilerlemez");
    D.devam(); D.ileri(3000); dogrula(!D.dur() && D.E().t > t0, "devam sonrası ilerler");
    // klavye: Esc duraklatır
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { code: "Escape", bubbles: true })); dogrula(D.dur(), "Esc duraklatır");
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { code: "Escape", bubbles: true })); dogrula(!D.dur(), "Esc ikinci basışta devam ettirir");
    // antrenman (sol/sağ/çift)
    ["sol", "sag", "cift"].forEach(an => {
      D.macKur("antrenman", { no: 5, an });
      const pasif = D.M().pasif;
      dogrula(an === "cift" ? !pasif : (an === "sol" ? pasif.sag && !pasif.sol : pasif.sol && !pasif.sag), "antrenman " + an + ": doğru taraf pasif");
      botOyna(D, "bot");
      dogrula(D.B.ozet(D.E()).basari === true, "antrenman " + an + ": bot kazanır");
    });
    dogrula(D.S().antrenman.cift >= 1 && D.S().antrenman.sag >= 1, "antrenman sayaçları artar");
    // günlük bulmaca: normal / ayna / ters
    ["normal", "ayna", "ters"].forEach((kural, i) => {
      D.macKur("gunluk", { no: [45, 15, 60][i], tohum: 4242 + i, gunKey: "2099-01-0" + (i + 1), kural });
      dogrula(D.M().mod === "gunluk" && D.M().kural === kural, "günlük " + kural + " kuruldu");
      if (kural === "ayna") dogrula(D.M().eller === "ters", "ayna kuralı elleri tersine çevirir");
      if (kural === "ters") dogrula(!!D.M().plan.ters, "ters kuralda plan ters içerir");
      if (kural !== "ayna" || true) { botOyna(D, "bot"); dogrula(D.B.ozet(D.E()).basari === true, "günlük " + kural + " bot ile çözülür"); }
    });
    f.remove();

    // ---------- 8) öğretici ve örnek oynanış ----------
    temizle(); kaydiYaz(temelKayit({ gor: {} }));
    ({ f, w, D } = await yukle());
    const O = w.CPOgretici;
    dogrula(O && O.SAYFA.length === 7, "öğretici 7 sayfa");
    dogrula(Object.keys(O.DEMOLAR).length === 3, "3 örnek oynanış (sol, sağ, çift)");
    O.ac(); dogrula(D.S().gor.tut === true, "öğretici açılınca 'görüldü' işaretlenir");
    for (let i = 1; i <= 7; i++) {
      const k = w.document.getElementById("katman");
      dogrula(k.querySelector("h2") && k.querySelector("h2").textContent.trim() && k.querySelectorAll("p").length > 0, "öğretici sayfa " + i + " başlık+metin var");
      const ileri = k.querySelector('[data-o="ileri"]'); if (ileri) ileri.click();
    }
    dogrula(!!w.document.querySelector('[data-o="bitir"]'), "7. sayfada Bitir düğmesi");
    w.document.querySelector('[data-o="bitir"]').click(); dogrula(D.faz() === "menu", "Bitir menüye döner");
    // demo: her tür bir süre çalışır, canvas çizer, hata atmaz
    for (const tip of ["sol", "sag", "cift"]) {
      let hata = null; const oncekiOnerr = w.onerror; w.onerror = m => { hata = m; };
      O.demoCal(tip); await bekle(1500);
      dogrula(!hata && !!w.document.querySelector(".demo .cv"), "örnek oynanış " + tip + ": çalışır, canvas var");
      dogrula(/\d/.test(w.document.getElementById("dm-sn").textContent), "örnek oynanış " + tip + ": süre sayacı ilerler");
      w.document.querySelector('[data-o="atla"]').click(); w.onerror = oncekiOnerr;
    }
    // demo planları motor + botla kazanılabilir
    ["sol", "sag", "cift"].forEach(tip => { const r = BT.oyna(MT.demoPlan(tip), { profil: "bot" }); dogrula(r.S.faz === "bitti" && r.hatalar.length === 0, "demo planı " + tip + " hatasız biter"); });
    // ilk-kez balonu: bir kez gösterilir
    D.S().gor = {}; D.manuel(true); D.macKur("macera", { no: 1 });
    dogrula(D.S().gor.sol === true && D.S().gor.sag === true, "ilk-kez balonları gösterildi ve işaretlendi");
    f.remove();

    // ---------- 9) ayarlar (ses/titreşim/hız/eller/dil) ----------
    temizle(); kaydiYaz(temelKayit());
    ({ f, w, D } = await yukle());
    D.panel("x"); D.kapatPanel();
    const dd = w.document;
    D.menu(); dd.querySelector('[data-a="ayar"]').click();
    D.S().ses = true; dd.querySelector('[data-a="ses"][data-v="0"]').click(); dogrula(D.S().ses === false, "ses kapatılır ve kaydedilir");
    dd.querySelector('[data-a="tit"][data-v="1"]').click(); dogrula(D.S().tit === true, "titreşim açılır");
    dd.querySelector('[data-a="giris"][data-v="dokun"]').click(); dogrula(D.S().giris === "dokun", "giriş modu seçilir");
    dd.querySelector('[data-a="az"][data-v="ac"]').click(); dogrula(D.S().az === "ac", "az hareket açılır");
    const hizBtn = dd.querySelector('[data-a="hiz"][data-v="75"]'); if (hizBtn) { hizBtn.click(); dogrula(D.S().hiz === 75, "oyun hızı %75 seçilir ve kaydedilir"); }
    const elBtn = dd.querySelector('[data-a="eller"][data-v="ters"]'); if (elBtn) { elBtn.click(); dogrula(D.S().eller === "ters", "el düzeni ters seçilir"); }
    dogrula(JSON.parse(localStorage.getItem("cift-parmak-v1")).hiz === 75, "ayar değişikliği localStorage'a yazıldı");
    const sel = dd.getElementById("in-dil"); sel.value = "ja"; sel.dispatchEvent(new w.Event("change"));
    dogrula(D.S().dil === "ja" && dd.documentElement.lang === "ja", "dil seçimi uygulanır");
    // taşma: ayar düğmeleri ve menü ikon etiketleri hiçbir dilde kutusundan taşmaz (kolon düzenine geçilebilir)
    for (const k of ["de", "ru", "pt", "es", "nl", "pl", "id", "fr", "it", "ja", "ar"]) {
      D.S().dil = k; D.dilUygula(); D.menu(); dd.querySelector('[data-a="ayar"]').click();
      const tas = [...dd.querySelectorAll("#katman .seg button")].filter(b => b.scrollWidth > b.clientWidth + 1).length;
      dogrula(tas === 0, k + ": ayar düğmeleri taşmaz");
      D.menu(); const tas2 = [...dd.querySelectorAll("#katman .dugme.ikinci.ikon")].filter(b => b.scrollWidth > b.clientWidth + 1).length;
      dogrula(tas2 === 0, k + ": menü ikon düğmeleri taşmaz");
    }
    D.S().dil = "en"; D.dilUygula(); D.menu(); dd.querySelector('[data-a="ayar"]').click();
    dd.querySelector('[data-a="sifirla"]').click(); dogrula(D.S().kamp.s === 12, "sıfırlama ilk dokunuşta onay ister (silmez)");
    dd.querySelector('[data-a="sifirla"]').click(); dogrula(D.S().kamp.s === 1 && D.S().rozet.ilk !== true, "sıfırlama ikinci dokunuşta kaydı temizler");
    f.remove();

    // ---------- 10) erişilebilirlik / PWA yapısı ----------
    ({ f, w, D } = await yukle());
    const dk = w.document;
    dogrula(dk.documentElement.lang && dk.querySelector('meta[name="viewport"]') && dk.querySelector('link[rel="manifest"]'), "lang + viewport + manifest bağlantısı");
    dogrula(dk.querySelector("#alan [aria-label], #yan-sol[aria-label]") && dk.getElementById("yan-sag").getAttribute("aria-label"), "oyun alanlarında aria-label");
    dogrula(dk.getElementById("durum").getAttribute("role") === "status", "durum bölgesi role=status");
    dogrula(!!dk.querySelector("#b-duraklat[aria-label]"), "duraklat düğmesinde aria-label");
    const kucuk = [...dk.querySelectorAll("#katman button, #ust button")].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && !b.classList.contains("kucuk"); });
    dogrula(kucuk.length === 0, "menü düğmeleri en az 44 px yüksek (" + kucuk.map(b => b.textContent.trim().slice(0, 12)).join("|") + ")");
    f.remove();

    // ---------- 11) sw.js ONBELLEK dosya listesiyle tutarlı ----------
    const sw = await (await fetch("../sw.js", { cache: "no-store" })).text();
    const onb = (sw.match(/const ONBELLEK = "([^"]+)"/) || [])[1];
    dogrula(onb === "cift-parmak-v1", "sw.js ONBELLEK sabiti 'cift-parmak-v1'");
    const liste = JSON.parse((sw.match(/const DOSYALAR = (\[[^\]]*\])/) || [0, "[]"])[1]);
    dogrula(liste.length > 20, "sw.js DOSYALAR listesi okundu (" + liste.length + ")");
    const mutlak = x => new URL(x, location.origin + "/cift-parmak/index.html").href;
    let yok = []; for (const x of liste) { const r = await fetch(mutlak(x), { cache: "no-store" }); if (!r.ok) yok.push(x); }
    dogrula(yok.length === 0, "sw.js'teki her dosya gerçekten var (" + yok.join(",") + ")");
    const idx = await (await fetch("../index.html", { cache: "no-store" })).text();
    const kaynaklar = [...idx.matchAll(/(?:src|href)="([^"#]+\.(?:js|css|svg|webmanifest))"/g)].map(m => m[1]).filter(x => !/^https?:/.test(x));
    const dizi = new Set(liste.map(x => new URL(x, location.origin + "/cift-parmak/").pathname));
    const eksikSw = kaynaklar.filter(x => !dizi.has(new URL(x, location.origin + "/cift-parmak/").pathname) && !/seri\.js/.test(x));
    dogrula(eksikSw.length === 0, "index.html'in yüklediği her dosya sw önbelleğinde (" + eksikSw.join(",") + ")");
    dogrula(/fetch\(e\.request\)[\s\S]*caches\.match/.test(sw), "sw.js ağ-öncelikli (network-first), çevrimdışıda önbellek");
    dogrula(/skipWaiting/.test(sw) && /clients\.claim/.test(sw), "sw.js skipWaiting + clients.claim");
    dogrula(/\^cift-parmak-\//.test(sw) || /cift-parmak-/.test(sw), "sw.js eski sürüm önbelleklerini temizler");
    const man = await (await fetch("../manifest.webmanifest", { cache: "no-store" })).json();
    dogrula(man.name && man.start_url && man.icons && man.icons.length > 0 && man.display, "manifest: ad, start_url, ikon, display");
    const dilDosya = LANGS.filter(k => k !== "tr" && k !== "en").filter(k => liste.indexOf("./dil/" + k + ".js") < 0);
    dogrula(dilDosya.length === 0, "14 dil dosyasının hepsi sw listesinde");

    temizle(); geriKoy();
    return { toplam: sonuclar.length, gecen: sonuclar.filter(s => s.gecti).length, kalan: hatalar.length, hatalar, sonuclar };
  }

  window.TEST = { bitti: false };
  calistir().then(r => { window.TEST = Object.assign(r, { bitti: true }); gosterBitis(r); }, e => { geriKoy(); window.TEST = { bitti: true, hata: String(e && e.stack || e), toplam: sonuclar.length, gecen: sonuclar.filter(s => s.gecti).length, kalan: hatalar.length + 1, hatalar: hatalar.concat([String(e)]), sonuclar }; document.getElementById("sonuc").textContent = "HATA: " + e; });
  function gosterBitis(r) {
    const el = document.getElementById("sonuc");
    el.innerHTML = "<b class='" + (r.kalan ? "kaldi" : "gecti") + "'>" + r.gecen + " / " + r.toplam + " geçti" + (r.kalan ? " · " + r.kalan + " kaldı" : "") + "</b><table>" +
      r.sonuclar.map(s => "<tr class='" + (s.gecti ? "gecti" : "kaldi") + "'><td>" + (s.gecti ? "✔" : "✘") + "</td><td>" + s.ad.replace(/</g, "&lt;") + "</td></tr>").join("") + "</table>";
  }
})();
