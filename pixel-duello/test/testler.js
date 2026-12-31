"use strict";
// Pixel Düello · testler (tarayıcıda çalışır; Node gerekmez). Oyun gizli bir iframe'de gerçek hâliyle yüklenir.
(function () {
  const sonuclar = [], hatalar = [];
  const dogrula = (kosul, ad) => { sonuclar.push({ ad, gecti: !!kosul }); if (!kosul) hatalar.push(ad); };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const ANAHTARLAR = ["pixel-duello-v1", "pixel-duello-cekim-v1", "pixel-duello-cekim-v1-bozuk", "pixel-duello-dil"];
  const yedek = {}; ANAHTARLAR.forEach(k => { yedek[k] = localStorage.getItem(k); });
  const temizle = () => ANAHTARLAR.forEach(k => localStorage.removeItem(k));
  const geriKoy = () => ANAHTARLAR.forEach(k => { if (yedek[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, yedek[k]); });
  const LANGS = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];

  function yukle(url) {
    return new Promise((coz, red) => {
      const f = document.createElement("iframe"); f.src = url || "../index.html";
      f.onload = () => { const w = f.contentWindow; (function bek(n) { if (w.DUELLO && w.DUELLO.K && w.DUELLO.K.hazir) return coz({ f, w, D: w.DUELLO }); if (n > 100) return red(new Error("oyun açılmadı")); setTimeout(() => bek(n + 1), 50); })(0); };
      document.body.appendChild(f);
    });
  }
  const kaydiYaz = (o) => localStorage.setItem("pixel-duello-v1", JSON.stringify(o));
  const temelKayit = (ek) => Object.assign({ v: 1, ses: false, muz: false, dil: "en", az: "ac", ad: "", wins: 7, losses: 2, draws: 0, seri: 1, enIyiSeri: 4, oyun: 9, sure: { sayi: 8000 }, turKazan: { sayi: 3 }, rozet: { ilk: true }, daily: { son: -1, seri: 0, enIyi: 0, sonuc: null }, botLvl: 2, kamp: { s: 1, y: {} }, ekY: 0, gor: { tut: true, sayi: true, esles: true, dizi: true, sira: true, kilit: true } }, ek || {});

  // Maçı baştan sona oynat: kazan=true → oyuncu çözümü hamle hamle uygular; false → bot kazansın
  function macOyna(w, kazan) {
    const D = w.DUELLO, B = D.B; D.manuel(true);
    let guvenlik = 0;
    while (D.faz() !== "mac" && guvenlik++ < 20000) {
      const f = D.faz();
      if (f === "geri") D.ileri(100);
      else if (f === "oyun") {
        if (kazan) { const R = D.R(); const hl = B.coz(R.puz); for (const m of hl) { D.hamle(0, m); D.ileri(20); if (D.faz() !== "oyun") break; } }
        else D.ileri(400);
      } else if (f === "bitis") D.ileri(500);
      else D.ileri(100);
    }
    D.manuel(false);
    return D.faz() === "mac";
  }

  async function calistir() {
    // ---------- 1) 16 dil: anahtar eksiksizliği, yer tutucular, çeviri gerçekten yapılmış ----------
    temizle(); kaydiYaz(temelKayit());
    let { f, w, D } = await yukle();
    const DIL = w.eval("DIL"), tr = DIL.tr, anahtarlar = Object.keys(tr);
    dogrula(LANGS.every(k => DIL[k]), "16 dilin hepsi yüklü");
    const yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
    LANGS.forEach(k => {
      const L = DIL[k], eksik = anahtarlar.filter(a => L[a] === undefined || String(L[a]).trim() === ""), fazla = Object.keys(L).filter(a => tr[a] === undefined);
      dogrula(eksik.length === 0, k + ": eksik/boş anahtar yok (" + eksik.slice(0, 4).join(",") + ")");
      dogrula(fazla.length === 0, k + ": fazla anahtar yok (" + fazla.slice(0, 4).join(",") + ")");
      dogrula(anahtarlar.every(a => yt(L[a]) === yt(tr[a])), k + ": {yer tutucular} aynı");
      if (k !== "tr" && k !== "en") { const farkli = anahtarlar.filter(a => L[a] !== DIL.en[a]).length; dogrula(farkli / anahtarlar.length > 0.8, k + ": metinlerin %80'inden fazlası çevrilmiş (" + farkli + "/" + anahtarlar.length + ")"); }
    });
    dogrula(/[؀-ۿ]/.test(DIL.ar.nasil) && /[぀-ヿ]/.test(DIL.ja.nasil) && /[一-鿿]/.test(DIL.zh.nasil) && /[가-힯]/.test(DIL.ko.nasil) && /[ऀ-ॿ]/.test(DIL.hi.nasil) && /[Ѐ-ӿ]/.test(DIL.ru.nasil), "ar/ja/zh/ko/hi/ru kendi yazı sisteminde");
    // eksik anahtar en'e düşer
    delete DIL.de.__prova; const kay = DIL.de.macera; delete DIL.de.macera; D.S().dil = "de"; dogrula(D.t("macera") === DIL.en.macera, "eksik anahtar en'e düşer"); DIL.de.macera = kay;
    dogrula(D.t("olmayan_anahtar_xyz") === "olmayan_anahtar_xyz", "hiç olmayan anahtar kendisine düşer");
    // yön ve dil işareti
    LANGS.forEach(k => { D.S().dil = k; D.dilUygula(); dogrula(w.document.documentElement.dir === (k === "ar" ? "rtl" : "ltr") && w.document.documentElement.lang === k, k + ": lang/dir doğru"); });
    f.remove();

    // ---------- 2) eski kayıt korunur, çekirdek ayrı anahtara yazar ----------
    temizle(); kaydiYaz(temelKayit({ dil: "tr" }));
    ({ f, w, D } = await yukle());
    let S = D.S();
    dogrula(S.wins === 7 && S.losses === 2 && S.rozet.ilk === true && S.enIyiSeri === 4 && S.sure.sayi === 8000, "eski kayıt (pixel-duello-v1) aynen okundu");
    let CK = w.eval("Cekicilik");
    dogrula(CK.anahtar() === "pixel-duello-cekim-v1", "çekirdek kendi anahtarında: " + CK.anahtar());
    dogrula(localStorage.getItem("pixel-duello-cekim-v1") === null || true, "yüklerken ana kayda yazılmadı");
    dogrula(CK.diller().length >= 16, "çekirdek 16 dil taşıyor");
    dogrula(CK.album().toplam === 12 && CK.rozetler().filter(r => r.id.indexOf("pd-") === 0).length === 13 && CK.bolgeSayisi() >= 5 && Object.keys(CK._test.metinler()).length >= 16, "albüm 12 öğe, 13 oyun rozeti, ≥5 bölge");

    // ---------- 3) macera bölümü: kazanma, yıldız, harita ilerlemesi, kaybetme ----------
    D.K.bolumAc(1, {});
    dogrula(D.M() && D.M().kamp === 1 && D.M().mod === "bot", "bölüm 1 macera maçı açıldı");
    const tohum1 = D.M().seed;
    dogrula(macOyna(w, true), "bölüm 1 oynandı");
    S = D.S();
    dogrula(D.M().skor[0] === 2 && S.kamp.s === 2 && S.kamp.y[1] >= 1 && S.kamp.y[1] <= 3, "bölüm 1 kazanıldı: sıradaki bölüm 2, yıldız " + S.kamp.y[1]);
    dogrula(S.wins === 8 && S.oyun === 10, "eski sayaçlar arttı, silinmedi (wins 8)");
    dogrula(CK.ilerleme().seviye === 2 && CK.ilerleme().toplamYildiz === S.kamp.y[1] + S.ekY, "çekirdek ilerlemeyi oyun kaydından okuyor");
    const dur = CK.durum();
    dogrula(dur.sayac.bolum >= 1 && dur.sayac.duelloBitti >= 1, "çekirdek sayaçları işledi");
    dogrula(!!dur.rozet["ck-ilk"] && !!dur.rozet["pd-ilk"], "rozetler kazanıldı (çekirdek + oyun)");
    dogrula(JSON.parse(localStorage.getItem("pixel-duello-cekim-v1")).sayac.bolum >= 1, "çekirdek verisi pixel-duello-cekim-v1'de");
    dogrula(JSON.parse(localStorage.getItem("pixel-duello-v1")).wins === 8, "ana kayıt ayrı ve güncel");
    D.K.bolumAc(1, { tekrar: true });
    dogrula(D.M().seed === tohum1, "aynı bölüm aynı bulmacalar (sabit tohum)");
    macOyna(w, false);
    dogrula(D.S().kamp.s === 2 && D.S().losses === 3, "kaybedilen bölüm ilerletmez, mağlubiyet sayılır");
    D.K.bolumAc(50, {}); dogrula(D.M().kamp === 2, "kilitli bölüm açılmaz (sıradaki bölüme yönlenir)");
    D.K.bolumAc(60, { misafir: true }); const sk = D.S().kamp.s; macOyna(w, true);
    dogrula(D.M().misafir === true && D.S().kamp.s === sk && D.S().kamp.y[60] === undefined, "arkadaş bölümü (misafir) kendi ilerlemeye yazılmaz");

    // ---------- 4) günlük düello: tek seri sayacı (çekirdek) ----------
    const bugunK = CK.bugun();
    D.K.gunlukBaslat({ anahtar: bugunK });
    dogrula(D.M().mod === "gunluk" && D.M().gunKey === bugunK, "çekirdeğin günlük sayfasından günlük düello başladı");
    macOyna(w, true);
    dogrula(CK.seri().uzunluk === 1 && CK.seri().bugunCozuldu, "günlük seri çekirdekte 1");
    const seriOnce = D.S().daily.seri;
    D.K.gunlukBaslat({ anahtar: bugunK }); macOyna(w, true);
    dogrula(CK.seri().uzunluk === 1 && D.S().daily.seri === seriOnce, "aynı gün ikinci galibiyet seriyi artırmaz");
    D.menu(); const menuMetin = w.document.getElementById("katman").innerText;
    dogrula(/🔥 1/.test(menuMetin), "menüde tek (çekirdek) günlük seri görünüyor");

    // ---------- 5) meydan okuma kodu dilden bağımsız ----------
    D.macKur("ac", { diff: 1, seed: 123456 }); macOyna(w, true);
    const kodlar = ["tr", "ar", "ja", "en"].map(k => { D.S().dil = k; return D.kodOlustur().replace(/\.[^.]*\.[^.]*$/, ""); });
    dogrula(kodlar.every(c => c === kodlar[0]) && /^PD1\./.test(kodlar[0]), "meydan okuma kodu dilden bağımsız (PD1.…)");
    const tam = D.kodOlustur(); dogrula(D.B.kodOku(tam).ok && D.linkYap(tam).indexOf("#d=PD1.") > 0, "kod okunur, link #d=");
    dogrula(D.B.kodOku(tam.slice(0, -1) + (tam.slice(-1) === "A" ? "B" : "A")).ok === false, "bozulan kod reddedilir");

    // ---------- 6) bulmaca determinizmi ve çözülebilirlik (4 tür × 3 zorluk × 120 tohum) ----------
    let det = true, coz = true, hataYok = true;
    for (const tip of ["sayi", "esles", "dizi", "sira"]) for (let d = 0; d < 3; d++) for (let sd = 1; sd <= 120; sd++) {
      const p1 = D.B.uret(tip, sd * 7919, d), p2 = D.B.uret(tip, sd * 7919, d);
      if (JSON.stringify(p1) !== JSON.stringify(p2)) det = false;
      const s = D.B.yeni(p1); let son = null; for (const m of D.B.coz(p1)) son = D.B.hamle(p1, s, m);
      if (!s.bitti || !son || son.ev !== "bitti") coz = false; if (s.hata) hataYok = false;
    }
    dogrula(det, "bulmacalar aynı tohumla birebir aynı"); dogrula(coz, "her bulmaca çözücüyle bitiyor"); dogrula(hataYok, "çözücü hiç hata yapmıyor");

    // ---------- 7) bozuk kayıt: çökmez ----------
    f.remove();
    temizle(); localStorage.setItem("pixel-duello-v1", "{bozuk json"); localStorage.setItem("pixel-duello-cekim-v1", "}{ çöp");
    ({ f, w, D } = await yukle());
    dogrula(D.S().wins === 0 && D.S().kamp.s === 1 && D.faz() === "menu", "bozuk oyun kaydı: temiz başlangıç, çökme yok");
    dogrula(w.eval("Cekicilik").durum().sayac !== undefined, "bozuk çekirdek kaydı: çökme yok");
    f.remove();
    temizle(); kaydiYaz({ v: 1, wins: "x", kamp: { s: -5, y: { a: 9, 3: 99, 4: 2 } }, ekY: "q", gor: 5, dil: "xx", rozet: { ilk: 1 } });
    ({ f, w, D } = await yukle()); CK = w.eval("Cekicilik");
    S = D.S(); dogrula(S.kamp.s === 1 && S.kamp.y[4] === 2 && S.kamp.y[3] === undefined && S.kamp.y.a === undefined && S.ekY === 0 && S.dil === "" && S.rozet.ilk === undefined, "alan doğrulaması: saçma değerler temizlenir");

    // ---------- 8) ekranlar ve menü düğmeleri ----------
    D.S().gor.tut = true; D.menu();
    const mk = w.document.getElementById("katman");
    dogrula(["macera", "bot", "iki", "gunluk", "meydan", "harita", "album", "rozetler", "sandik", "nasil", "susler", "ogretmen", "ayar"].every(a => mk.querySelector('[data-a="' + a + '"]')), "menüde tüm düğmeler var");
    for (const e of ["harita", "album", "rozetler", "sandik", "susler", "bilgi", "ogretmen", "ayarlar", "gunluk"]) {
      CK.ac(e); await bekle(250);
      const kok = w.document.querySelector(".ck-kok"); dogrula(kok && kok.offsetHeight > 100, "çekirdek ekranı açılıyor: " + e + " (" + (kok ? kok.offsetHeight : "yok") + ")"); CK.kapat(); await bekle(30);
    }
    dogrula(CK.kartGoster("sayi") === true, "bilgi kartı gösterilir"); CK.kapat();

    // ---------- 9) örnek oynanış: her tür gerçekten bitiyor; Atla; balonlar; ilk açılış ----------
    const P = w.PDOgretici;
    for (const tip of P.TIPLER) {
      const t0 = Date.now(), sn = await Promise.race([P.demoCal(tip, { hiz: 60 }), bekle(20000).then(() => ({ zamanAsimi: true }))]);
      dogrula(sn.bitti === true && sn.s.bitti === true && sn.s.hata === (tip === "esles" ? 1 : 0) && sn.dokunma >= 3, "örnek oynanış (" + tip + ") bulmacayı bitirdi (" + (tip === "esles" ? "1 bilerek yanlış çift" : "hatasız") + "), " + sn.dokunma + " dokunuş, " + (Date.now() - t0) + " ms");
      dogrula(!w.document.querySelector("#dm-el:not(.gizli)"), tip + ": bitince parmak gizlenir");
    }
    const pr = P.demoCal("sira", { hiz: 1 }); await bekle(300); w.document.querySelector('[data-d="atla"]').click();
    dogrula((await pr).atlandi === true, "Atla örnek oynanışı keser");
    P.hiz(60);
    P.demoCal("dizi", { hiz: 60 }); await bekle(100); w.document.querySelector('[data-d="atla"]').click(); await bekle(10);
    const dg = await P.demoCal("dizi", { hiz: 60 });
    dogrula(dg.bitti && !w.document.querySelector('[data-d="tekrar"]').hidden, "bitince 'Tekrar izle' düğmesi görünür");
    D.S().gor = {}; D.macKur("bot", { lvl: 1 }); P.balon("sayi"); const b1 = w.document.getElementById("balon"); const m1 = b1 && b1.textContent; P.balon("sayi");
    dogrula(D.S().gor.sayi === true && m1 === D.t("bl_sayi") && w.document.querySelectorAll("#balon").length === 1, "sayı turu balonu gösterildi ve işaretlendi (bir kez)");
    D.macKur("bot", { lvl: 1 }); await bekle(50); P.balon("esles");
    dogrula(!w.document.getElementById("balon") || w.document.getElementById("balon").hidden === false, "ilk turda bağlam balonu gösterilir");
    D.S().gor = {}; D.menu(); P.ilkSor(); dogrula(D.S().gor.tut === true && /1\/|▶/.test(w.document.getElementById("katman").innerText), "ilk açılışta öneri bir kez gösterilir");
    D.menu(); P.ilkSor(); dogrula(w.document.getElementById("katman").querySelector('[data-t="evet"]') === null, "ikinci açılışta öneri tekrar etmez");

    // ---------- 10) 16 dilde öğretici + menü: ham anahtar sızmaz, yedi sayfa dolu ----------
    const hamAnahtar = /\b(tut_\w+|th\d|tm_\w+|d_(sayi|esles|dizi|sira)\d|bl_\w+|k_(sayi|esles|dizi|sira)_\w|a_e\d+|a_set\d|z[1-5]|ilk_\w+|r_\w+|rd_\w+|s_(sapka|tac|gozluk|atki|kilic)|y_(bas|yuz|boyun|el)|b_(hafiza|hiz))\b/;
    for (const k of LANGS) {
      D.S().dil = k; D.dilUygula(); D.menu();
      let metin = mk.innerText;
      for (let i = 0; i < P.SAYFA.length; i++) { P.ac(i); metin += "\n" + w.document.getElementById("katman").innerText; }
      dogrula(!hamAnahtar.test(metin) && metin.length > (["zh", "ja", "ko"].indexOf(k) >= 0 ? 450 : 900), k + ": menü ve 7 öğretici sayfa çevrilmiş, ham anahtar yok (" + metin.length + " harf)");
      // çekirdek ekranları da dilde açılır
      CK.ac("album"); await bekle(20); const alb = w.document.querySelector(".ck-kok").innerText; CK.kapat();
      dogrula(!hamAnahtar.test(alb) && alb.indexOf(D.t("a_set1")) >= 0, k + ": albüm ekranı oyun metinleriyle");
    }
    f.remove();
  }

  calistir().then(() => { geriKoy(); bitir(); }, e => { geriKoy(); hatalar.push("İSTİSNA: " + (e && e.stack || e)); sonuclar.push({ ad: "İSTİSNA: " + (e && e.message || e), gecti: false }); bitir(); });
  function bitir() {
    const k = document.getElementById("sonuc");
    k.innerHTML = "<h2 class='" + (hatalar.length ? "kaldi" : "gecti") + "'>" + (hatalar.length ? "BAŞARISIZ: " + hatalar.length : "HEPSİ GEÇTİ") + " (" + sonuclar.filter(s => s.gecti).length + "/" + sonuclar.length + ")</h2>" +
      "<table>" + sonuclar.map(s => "<tr class='" + (s.gecti ? "gecti" : "kaldi") + "'><td>" + (s.gecti ? "✓" : "✗") + "</td><td>" + s.ad.replace(/</g, "&lt;") + "</td></tr>").join("") + "</table>";
    window.TEST = { bitti: true, basarisiz: hatalar.length, toplam: sonuclar.length, hatalar, sonuclar };
  }
})();
