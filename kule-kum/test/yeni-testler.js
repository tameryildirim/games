"use strict";
// Kule Kum · çekicilik / çok dil / örnek oynanış / bölüm ilerlemesi testleri (tarayıcıda çalışır: test/tam.html).
// Saf mantık: dil sözlükleri, bozuk/eski kayıt, ödül-rozet-yıldız mantığı, çekirdek bağlantısı (bellek deposuyla), örnek oynanışın BİTMESİ, ilerleme botu.
(function (kok) {
  const K = kok.KULE, Bot = kok.KuleBot, DEMO = kok.KULEDEMO;
  let gecen = 0; const hatalar = [], rapor = {};
  const esit = (a, b, ad) => { if (JSON.stringify(a) !== JSON.stringify(b)) hatalar.push(ad + ": beklenen " + JSON.stringify(b) + " gelen " + JSON.stringify(a)); else gecen++; };
  const dogru = (c, ad) => { if (!c) hatalar.push(ad); else gecen++; };
  const dene = (f, ad) => { try { f(); } catch (e) { hatalar.push(ad + " İSTİSNA: " + e.message + " " + String(e.stack || "").split("\n")[1]); } };
  const yer = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
  const bugun = new Date(2026, 5, 10, 12), dk = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

  function kurIc(profil, ham) {
    const depo = Cekicilik.bellekDepo(ham || {});
    let P = K.profilTemizle(profil || {}), kayit = 0;
    const ic = { P: () => P, kaydet: () => { kayit++; }, oyna() {}, depo, tarih: () => bugun, ayarDegisti() {} };
    const ok = KK_CK.kur(ic);
    try { Cekicilik.kapat(); } catch (e) {}
    return { ic, depo, P: () => P, ok, kayit: () => kayit };
  }

  function calistir() {
    const SIRA = DIL_SIRA, tr = DILLER.tr, en = DILLER.en, anahtarlar = Object.keys(tr);
    // ---- 1. 16 dil: tam, boşluksuz, yer tutucular aynı
    dene(() => {
      esit(SIRA.length, 16, "16 dil listede"); SIRA.forEach(k => dogru(DILLER[k], "dil dosyası yüklü: " + k));
      dogru(anahtarlar.length > 220, "yeterince anahtar " + anahtarlar.length);
      const eksik = {}, fazla = {}, bos = {}, yerFark = {}, uzun = {};
      SIRA.forEach(k => {
        const d = DILLER[k]; if (!d) return;
        const ks = Object.keys(d);
        eksik[k] = anahtarlar.filter(a => !(a in d)); fazla[k] = ks.filter(a => !(a in tr));
        bos[k] = ks.filter(a => typeof d[a] !== "string" || d[a].trim() === "");
        yerFark[k] = anahtarlar.filter(a => a in d && yer(d[a]) !== yer(tr[a]));
        uzun[k] = ks.filter(a => String(d[a]).length > 420);
      });
      SIRA.forEach(k => { esit(eksik[k], [], k + ": eksik anahtar yok"); esit(fazla[k], [], k + ": fazla anahtar yok"); esit(bos[k], [], k + ": boş değer yok"); esit(yerFark[k], [], k + ": {yer tutucu} tr ile aynı"); esit(uzun[k], [], k + ": çok uzun değer yok"); });
      // çevrilmemiş (en ile birebir aynı) metin sayısı: yalnız kısa/sayısal/özel ad olabilir
      const cevrilmemis = {};
      SIRA.forEach(k => { if (k === "en") return; const l = anahtarlar.filter(a => DILLER[k][a] === en[a] && !/^\{[\w]+\}( \/ \{\w+\})?$/.test(en[a]) && en[a].length > 12); cevrilmemis[k] = l.length; });
      rapor.cevrilmemis_en_ile_ayni = cevrilmemis;
      SIRA.forEach(k => { if (k !== "en" && k !== "id" && k !== "nl" && k !== "it" && k !== "pt") dogru(cevrilmemis[k] <= 3, k + ": çevrilmemiş metin " + cevrilmemis[k]); });
    }, "dil sözlükleri");
    // ---- 2. t(): yedek zinciri, yer tutucu, dir
    dene(() => {
      const eski = localStorage.getItem("kule-kum-dil");
      DILLER.zz = { ad: "ZZ" }; dilAyarla("zz");
      esit(t("ad"), "ZZ", "kendi dilindeki anahtar"); esit(t("oyna"), en.oyna, "eksik anahtar en'e düşer"); esit(t("yok-anahtar-x"), "yok-anahtar-x", "bilinmeyen anahtar adı döner");
      esit(t("rekoreKaldi", { n: 5 }), en.rekoreKaldi.replace("{n}", "5"), "yer tutucu değişir"); esit(t("rekoreKaldi"), en.rekoreKaldi, "değişken verilmezse yer tutucu kalır");
      delete DILLER.zz;
      dilAyarla("ar"); esit([document.documentElement.dir, document.documentElement.lang], ["rtl", "ar"], "ar → dir=rtl");
      dilAyarla("tr"); esit([document.documentElement.dir, localStorage.getItem("kule-kum-dil")], ["ltr", "tr"], "tr → ltr ve kule-kum-dil yazılır");
      esit(dilAyarla("yok"), false, "bilinmeyen dil reddedilir");
      if (eski === null) localStorage.removeItem("kule-kum-dil"); else localStorage.setItem("kule-kum-dil", eski);
      dilAyarla("en");
    }, "t()");
    // ---- 3. oyun içi metinler: her dilde tüm kullanılan anahtarlar var (h/x/d/k/a/s/bg/r)
    dene(() => {
      const gerek = []; for (let i = 1; i <= 10; i++) { gerek.push("h" + i, "x" + i, "d" + i); } for (let i = 1; i <= 6; i++) gerek.push("ogr" + i);
      ["denge", "taban", "agir", "buz", "ruzgar", "deprem", "risk", "hiza"].forEach(id => ["t", "m", "h", "q", "0", "1", "2"].forEach(s => gerek.push("k_" + id + "_" + s)));
      for (let i = 0; i < 10; i++) gerek.push("bg" + i);
      KK_CK.SET.forEach(([id, , o]) => { gerek.push("s_" + id); o.forEach(([x]) => gerek.push("a_" + x)); });
      KK_CK.OZEL_ROZET.forEach(([id]) => gerek.push("r_" + id, "r_" + id + "_a"));
      K.TAS.forEach(id => gerek.push("tas_" + id)); K.GOK.forEach(id => gerek.push("gok_" + id)); Object.keys(K.UP).forEach(id => gerek.push("up_" + id, "up_" + id + "_a"));
      ["baret", "gozluk", "atki", "silindir"].forEach(id => gerek.push("s_" + id)); ["tas", "gok", "bas", "yuz", "boyun"].forEach(id => gerek.push("y_" + id));
      SIRA.forEach(k => { const yok = gerek.filter(a => !(a in DILLER[k])); esit(yok, [], k + ": oyunun kullandığı anahtarlar tam"); });
      // 16 dilde nasıl oynanır 10 adım ve örnek altyazılar farklı metinler
      SIRA.forEach(k => { const hs = new Set(); for (let i = 1; i <= 10; i++) { hs.add(DILLER[k]["x" + i]); } esit(hs.size, 10, k + ": 10 adımın metni birbirinden farklı"); });
    }, "kullanılan anahtarlar");
    // ---- 4. bozuk / eski kayıt (kule-kum-v1)
    dene(() => {
      [null, undefined, "x", 5, [], [1, 2], { bol: "a" }, { bol: -5, yld: 12 }, { bol: 1e12, yld: "99x" }, { say: { kule: "7" } }, { rozet: "evet", up: 3, sahip: 9, gun: "x" }, JSON.parse("{\"__proto__\":{\"bol\":9}}")].forEach((x, i) => {
        const p = K.profilTemizle(x);
        dogru(Number.isInteger(p.bol) && p.bol >= 0 && p.bol <= 1e6, "bozuk kayıt #" + i + " bol sınırlı"); dogru(typeof p.yld === "string" && /^[0-3]*$/.test(p.yld) && p.yld.length <= 2000, "bozuk kayıt #" + i + " yld temiz");
        dogru(p.kum >= 0 && p.sahip.tas.kum === 1 && p.sahip.gok.gunduz === 1 && p.tas && p.gok, "bozuk kayıt #" + i + " varsayılanlar");
      });
      esit(K.profilTemizle({ say: { kule: 12 } }).bol, 12, "eski kayıt: bol yoksa bitmiş kule sayısı");
      esit(K.profilTemizle({ say: { kule: 12 }, bol: 3 }).bol, 3, "yeni kayıt: bol korunur");
      esit(K.profilTemizle({ yld: "1a2b9" }).yld, "12", "yld yalnız 0-3");
      esit(K.profilTemizle({}).bol, 0, "boş kayıt bol=0");
      // eski kayıtta taş/gökyüzü sahipliği ve seçimi korunur (silinmez)
      const eski = K.profilTemizle({ kum: 777, sahip: { tas: { tugla: 1, neon: 1 }, gok: { gece: 1 } }, tas: "neon", gok: "gece", toplam: 99, best: 500 });
      esit([eski.kum, eski.tas, eski.gok, eski.sahip.tas.tugla, eski.sahip.tas.neon, eski.sahip.gok.gece, eski.best], [777, "neon", "gece", 1, 1, 1, 500], "eski kayıt değerleri korunur");
    }, "bozuk kayıt");
    // ---- 5. bölüm / yıldız mantığı
    dene(() => {
      esit([0, 4, 5, 19, 20, 39, 40, 99].map(K.yildizKat), [0, 0, 1, 1, 2, 2, 3, 3], "yıldız eşikleri (kat → ★)");
      const sonuc = kat => ({ tur: "banka", kazanc: kat * 10, pot: kat * 10, kat, mukemmel: 0, maxCombo: 0, deprem: 0, tipler: { agir: 0, ziplayan: 0, buz: 0 } });
      let r = K.bitisIsle(K.varsayilanProfil(), sonuc(4), false, "2026-05-05", "normal"); esit([r.profil.bol, r.yildiz, r.sayilir], [0, 0, false], "4 kat bölüm sayılmaz");
      r = K.bitisIsle(r.profil, sonuc(5), false, "2026-05-05", "normal"); esit([r.profil.bol, r.profil.yld, r.yildiz, r.sayilir], [1, "1", 1, true], "5 kat = 1 bölüm 1★");
      r = K.bitisIsle(r.profil, sonuc(25), false, "2026-05-05", "normal"); r = K.bitisIsle(r.profil, sonuc(45), false, "2026-05-05", "normal"); esit([r.profil.bol, r.profil.yld], [3, "123"], "yıldız dizgesi sırayla");
      r = K.bitisIsle(r.profil, sonuc(45), true, "2026-05-05", "normal"); esit(r.profil.bol, 3, "günlük kule bölüm sayılmaz");
      r = K.bitisIsle(r.profil, sonuc(45), false, "2026-05-06", "tekrar"); esit(r.profil.bol, 3, "tekrar kipi bölüm ilerletmez");
      r = K.bitisIsle(r.profil, sonuc(45), false, "2026-05-06", "misafir"); esit(r.profil.bol, 3, "misafir (bağlantı) kipi bölüm ilerletmez");
      r = K.bitisIsle(r.profil, sonuc(7), false, "2026-05-06"); esit(r.profil.bol, 4, "kip verilmezse normal");
      // eski profilde (yld kısa) yıldız dizgesi eksik rakamı 1★ sayar
      let p = K.profilTemizle({ say: { kule: 4 } }); r = K.bitisIsle(p, sonuc(45), false, "2026-05-06", "normal"); esit([r.profil.bol, r.profil.yld], [5, "11113"], "eski profil devamı: eksik rakamlar 1★");
    }, "bölüm/yıldız");
    // ---- 6. çekirdek bağlantısı (bellek deposuyla)
    dene(() => {
      const x = kurIc({ say: { kule: 3 } });
      dogru(x.ok && KK_CK.hazir, "çekirdek kuruldu");
      const il = KK_CK.ilerleme(); esit([il.seviye, il.toplamYildiz, Object.keys(il.yildizlar).length], [4, 3, 3], "ilerleme(): seviye = bol+1, yıldız toplamı");
      // 12 bölüm bitir: bölge/sandık/albüm akışı
      const P = x.P();
      for (let i = 0; i < 12; i++) { const r = K.bitisIsle(x.P(), { tur: "banka", kazanc: 300, pot: 300, kat: 22, mukemmel: 3, maxCombo: 3, deprem: 0, tipler: { agir: 0, ziplayan: 0, buz: 0 } }, false, "2026-06-10", "normal"); Object.assign(P, r.profil); KK_CK.bitti({ kip: "normal", no: P.bol, yildiz: r.yildiz, kat: 22, sure: 30 }); Cekicilik.kapat(); }
      const d = Cekicilik.durum(); esit(d.sayac.bolum, 12, "çekirdek bölüm sayacı"); dogru(Cekicilik.ilerleme().toplamYildiz >= 12 * 2, "toplam yıldız oyun kaydından okunur");
      dogru(Cekicilik.sandik().acilmamis.length >= 1, "12 bölümde (≥24 ★) en az 1 sandık hazır: " + JSON.stringify(Cekicilik.sandik().sonraki));
      // 'bolumBitti' bölüm no'su geçersiz değil; 4 katlık kule 'tekrar' sayılır, bölüm olmaz
      const once = Cekicilik.durum().sayac.bolum; KK_CK.bitti({ kip: "normal", no: P.bol + 1, yildiz: 0, kat: 4, sure: 5 }); esit(Cekicilik.durum().sayac.bolum, once, "yıldızsız kule bölüm sayılmaz");
      // rozet: oyunun kendi koşulu (P.rozet) çekirdek rozetine yansır
      P.rozet.kat10 = true; KK_CK.bitti({ kip: "normal", no: P.bol, yildiz: 2, kat: 22, sure: 5 }); Cekicilik.kapat();
      const rz = Cekicilik.rozetler().find(r => r.id === "kat10"); dogru(rz && rz.kazanildi, "oyun rozeti (kosul) çekirdeğe yansıdı");
      esit(Cekicilik.rozetler().some(r => r.id === "seri3") && Cekicilik.rozetler().length >= 20, true, "rozet listesi: 13 oyun + çekirdek tarzı");
      // ödül: bölge/sandık ödülü kum olarak oyun kaydına yazılır
      const kum0 = x.P().kum; try { Cekicilik.sandikAc(0); } catch (e) {}
      Cekicilik.kapat(); dogru(x.P().kum >= kum0, "sandık ödülü kum olarak eklenir (azalmaz)");
    }, "çekirdek bağlantısı");
    // ---- 7. süs birleştirme: eski taş/gökyüzü sahipliği kaybolmaz, yıldızla yenisi açılır, kule-kum-v1 uyumlu
    dene(() => {
      const x = kurIc({ kum: 500, sahip: { tas: { tugla: 1, altin: 1 }, gok: { gece: 1, aurora: 1 } }, tas: "altin", gok: "aurora" });
      const d = Cekicilik.durum();
      ["tas-kum", "tas-tugla", "tas-altin", "gok-gunduz", "gok-gece", "gok-aurora"].forEach(id => dogru(d.sus.acik.includes(id), "eski sahiplik açık: " + id));
      esit([d.sus.takili.tas, d.sus.takili.gok, d.sus.harcanan], ["tas-altin", "gok-aurora", 0], "seçim korunur, yıldız harcanmaz");
      esit([x.P().tas, x.P().gok, x.P().kum], ["altin", "aurora", 500], "oyun kaydı (kule-kum-v1) aynı kalır, kum azalmaz");
      dogru(!d.sus.acik.includes("tas-neon") && !d.sus.acik.includes("gok-col"), "sahip olunmayan açılmaz");
      const r = Cekicilik.susAc("tas-neon"); esit([r.ok, r.neden], [false, "yetersiz"], "yıldızsız yeni süs alınamaz");
      esit(Cekicilik.susTak("tas-neon"), false, "ücretli süs bedava takılamaz");
      Cekicilik.susCikar("tas"); esit(x.P().tas, "kum", "taş çıkarılınca varsayılan (kum)");
      Cekicilik.susTak("tas-tugla"); esit(x.P().tas, "tugla", "takınca oyun kaydı yansır"); esit(x.P().sahip.tas.tugla, 1, "P.sahip aynalanır");
      // yeni oyuncu: yalnız varsayılanlar
      const y = kurIc({}); const d2 = Cekicilik.durum(); esit([d2.sus.takili.tas, d2.sus.takili.gok], ["tas-kum", "gok-gunduz"], "yeni oyuncu varsayılan taş/gök"); esit(y.P().tas, "kum", "yeni oyuncu P.tas");
      esit(KK_CK.susListesi().length, 14, "14 süs: 5 taş + 5 gök + 4 maskot");
    }, "süs birleştirme");
    // ---- 8. tek seri sayacı ve eski seriyi aktarma
    dene(() => {
      const bu = dk(bugun), dun = dk(new Date(2026, 5, 9, 12));
      const x = kurIc({ gun: { son: bu, seri: 3, enUzun: 5, enIyi: 100, enIyiGun: bu } });
      esit(Cekicilik.seri().uzunluk, 3, "eski seri (3 gün) çekirdeğe aktarıldı");
      const y = kurIc({ gun: { son: dun, seri: 2, enUzun: 2 } }); esit(Cekicilik.seri().uzunluk, 2, "dünkü seri hâlâ canlı");
      const z = kurIc({ gun: { son: "2020-01-01", seri: 9, enUzun: 9 } }); esit(Cekicilik.seri().uzunluk, 0, "eski (kopmuş) seri canlı sayılmaz");
      // çekirdek verisi varsa üzerine yazılmaz
      const ham = JSON.stringify({ v: 1, gunluk: {} }); const w = kurIc({ gun: { son: bu, seri: 7, enUzun: 7 } }, { "kule-kum-cekim-v1": ham }); esit(Cekicilik.seri().uzunluk, 0, "var olan çekirdek kaydı ezilmez");
      // günlük kule bitince tek sayaç artar
      const v = kurIc({}); KK_CK.bitti({ kip: "gunluk", no: 1, yildiz: 1, kat: 12, sure: 20, anahtar: bu }); Cekicilik.kapat(); esit(Cekicilik.seri().uzunluk, 1, "günlük kule seriyi başlatır");
      dogru(Cekicilik.gunlukSonuc(bu) && Cekicilik.gunlukSonuc(bu).yildiz >= 1, "günlük sonuç kaydı");
    }, "seri");
    // ---- 9. az hareket tek ayar, eski P.az bir kez taşınır
    dene(() => {
      const x = kurIc({ az: "on" }); esit(Cekicilik.durum().ayar.azHareket, true, "eski P.az=on çekirdek ayarına taşındı");
      Cekicilik.ayarla("azHareket", false); KK_CK.migrasyon(); esit(Cekicilik.durum().ayar.azHareket, false, "taşıma yalnız bir kez (kullanıcı kapatınca geri açılmaz)");
      const y = kurIc({ az: "off" }); esit(Cekicilik.durum().ayar.azHareket, false, "az=off taşınmaz");
    }, "az hareket");
    // ---- 10. bozuk çekirdek kaydı: çökmez, ham metin yedeklenir
    dene(() => {
      const x = kurIc({}, { "kule-kum-cekim-v1": "{bozuk json" }); dogru(x.ok, "bozuk çekirdek kaydıyla kurulur");
      KK_CK.bitti({ kip: "normal", no: 1, yildiz: 1, kat: 9, sure: 3 }); Cekicilik.kapat();
      esit(x.depo.getItem("kule-kum-cekim-v1-bozuk"), "{bozuk json", "bozuk ham metin -bozuk anahtarına yedeklendi");
      dogru(JSON.parse(x.depo.getItem("kule-kum-cekim-v1")).v >= 1, "sonra geçerli kayıt yazılır");
      kurIc({}, { "kule-kum-cekim-v1": JSON.stringify({ v: 1, sus: { acik: [5, {}], takili: { tas: 4 } }, album: { yapi: "x" }, sayac: { bolum: "z" } }) }); dogru(true, "tür bozuk çekirdek kaydı çökertmez");
      // oyun kaydı kule-kum-v1'e çekirdek yazmaz (ayrı anahtar)
      const y = kurIc({}, { "kule-kum-v1": "ESKI-KAYIT" }); KK_CK.bitti({ kip: "normal", no: 1, yildiz: 2, kat: 25, sure: 3 }); Cekicilik.kapat(); esit(y.depo.getItem("kule-kum-v1"), "ESKI-KAYIT", "kule-kum-v1 çekirdek tarafından değiştirilmez");
    }, "bozuk çekirdek kaydı");
    // ---- 11. örnek oynanış gerçekten BİTİYOR
    dene(() => {
      const D = DEMO.yeni(), goz = []; let adim = 0, bank = false;
      while (!D.bitti && adim < 60 * 200) { DEMO.tik(D); adim++; D.S.olay.length = 0; if (!goz.length || goz[goz.length - 1] !== D.yazi) goz.push(D.yazi); }
      dogru(D.bitti, "örnek oynanış bitti (" + (adim / 60).toFixed(1) + " sn)"); esit(D.zorla, false, "güvenlik zorlaması devreye girmedi");
      dogru(D.t < DEMO.SINIR * .6, "makul süre: " + D.t.toFixed(1) + " sn"); esit(D.S.sonuc && D.S.sonuc.tur, "banka", "örnek bankalayarak biter (devrilmez)");
      dogru(D.S.n >= DEMO.HEDEF_KAT - 1 && D.birakilan >= 5, "en az 6 blok diziliyor: n=" + D.S.n + " bırakılan=" + D.birakilan);
      esit(goz, ["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9"], "altyazılar sırayla: " + goz.join(","));
      rapor.ornek_oynanis = { sure_sn: +D.t.toFixed(1), kat: D.S.n, havuz: D.S.sonuc.pot, kazanc: D.S.sonuc.kazanc, birakilan: D.birakilan, altyazi: goz.length };
      // belirli: aynı senaryo aynı sonuç; kullanıcı profilinden bağımsız (yükseltme yok)
      const D2 = DEMO.yeni(); while (!D2.bitti && D2.t < 200) { DEMO.tik(D2); D2.S.olay.length = 0; } esit([D2.S.n, D2.S.sonuc.kazanc, D2.t.toFixed(2)], [D.S.n, D.S.sonuc.kazanc, D.t.toFixed(2)], "örnek oynanış belirli (her izlemede aynı)");
      esit(JSON.stringify(D.S.up), JSON.stringify({ temel: 0, vinc: 0, sigorta: 0, ruzgar: 0 }), "örnek, oyuncunun yükseltmelerinden bağımsız");
      // hiçbir dilde altyazı eksik/boş
      SIRA.forEach(k => goz.forEach(y => dogru(DILLER[k][y] && DILLER[k][y].length > 5, k + ": altyazı " + y)));
    }, "örnek oynanış");
    // ---- 12. ilerleme botu: 150 bölüm, çekirdek akışı
    dene(() => {
      const x = kurIc({}); const P = x.P(); let yildiz = 0, tek = 0;
      for (let no = 1; no <= 150; no++) {
        const S = Bot.botOyna(K.hash32("kule-kum-bolum:" + no), { tol: 3, gur: 2, bankaKat: 8 + (no % 40) });
        const r = K.bitisIsle(x.P(), S.sonuc, false, "2026-06-10", "normal"); Object.assign(P, r.profil);
        KK_CK.bitti({ kip: "normal", no: r.sayilir ? P.bol : no, yildiz: r.yildiz, kat: S.sonuc.kat, sure: Math.round(S.t) }); Cekicilik.kapat();
        if (r.sayilir) { yildiz += r.yildiz; tek++; }
      }
      const il = KK_CK.ilerleme(), c = Cekicilik.durum();
      esit([il.seviye, il.toplamYildiz], [P.bol + 1, yildiz], "ilerleme toplamları oyun kaydıyla tutarlı"); dogru(P.bol >= 100, "bot en az 100 bölüm bitirdi: " + P.bol);
      esit(c.sayac.bolum, P.bol, "çekirdek bölüm sayacı = P.bol");
      dogru(Cekicilik.bolgeNo(P.bol) >= 6 && c.bolgeOdul.length >= 5, "bölgeler ilerledi: " + Cekicilik.bolgeNo(P.bol) + " / ödül " + c.bolgeOdul.length);
      const al = Cekicilik.album(); dogru(al.sahip > 5, "albüm parçaları kazanıldı: " + al.sahip + "/" + al.toplam); dogru(Cekicilik.sandik().acilmamis.length + c.sandik.length >= 3, "sandıklar kazanıldı: hazır " + Cekicilik.sandik().acilmamis.length + " + açık " + c.sandik.length);
      dogru(Object.keys(c.rozet).length >= 3, "rozetler kazanıldı: " + Object.keys(c.rozet).join(",")); dogru(P.kum > 0, "bölge/sandık ödülü kum verdi: " + P.kum);
      rapor.ilerleme_botu = { bolum: P.bol, yildiz: il.toplamYildiz, bolge: Cekicilik.bolgeNo(P.bol), sandik: Cekicilik.sandik().acilmamis.length + c.sandik.length, album: al.sahip + "/" + al.toplam, rozet: Object.keys(c.rozet).length, kum: P.kum, enYuksekKat: c.enYuksek };
    }, "ilerleme botu");
    // ---- 13. çekirdek kimliği ve yapı
    dene(() => {
      esit(typeof Cekicilik.kur, "function", "çekirdek yüklü"); esit(Cekicilik.BOLGE_BOY, 20, "bölge = 20 bölüm");
      esit(KK_CK.BOLGE.length, 10, "10 bölge"); esit(KK_CK.SET.map(s => s[2].length), [5, 5, 5], "3 set × 5 öğe"); esit(Object.keys(KK_CK.KART).length, 8, "8 bilgi kartı");
      Object.keys(KK_CK.KART).forEach(id => dogru(KK_CK.KART[id][1] >= 0 && KK_CK.KART[id][1] <= 2, "kart doğru seçenek aralıkta " + id));
    }, "yapı");
    return { gecen, hatasayisi: hatalar.length, hatalar: hatalar.slice(0, 60), rapor };
  }
  kok.KuleTest2 = { calistir };
})(window);
