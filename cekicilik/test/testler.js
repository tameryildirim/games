"use strict";
// Çekicilik çekirdeği — tarayıcı içi birim testleri ve her arayüz parçasının örnek temalı gösterimi.
// Adres: cekicilik-test/index.html?ekran=harita&tema=koyu&dil=de
//   ekran: giris | gunluk | gunluk-oyna | harita | album | rozetler | susler | bilgi | kart | sandik | kapi | ogretmen | ayarlar | kutla | toast | mola
//   tema: acik | koyu      dil: 16 dilden biri      buyuk=1 (büyük yazı)  karsitlik=1 (yüksek karşıtlık)  tarih=YYYY-AA-GG
// Sonuç: window.TEST = { toplam, gecen, kalan, hatalar[], bitti }   Gösterim hazır olunca window.DEMO = { hazir: true }
(() => {
  const C = Cekicilik, saf = C.saf;
  const P = new URLSearchParams(location.search);
  const sonuc = { toplam: 0, gecen: 0, kalan: 0, hatalar: [], bitti: false, bolumler: {} };
  window.TEST = sonuc;
  let bolum = "genel";
  function dogrula(kosul, ad, ayrinti) {
    sonuc.toplam++;
    const b = sonuc.bolumler[bolum] = sonuc.bolumler[bolum] || [0, 0];
    if (kosul) { sonuc.gecen++; b[0]++; } else { sonuc.kalan++; b[1]++; sonuc.hatalar.push("[" + bolum + "] " + ad + (ayrinti !== undefined ? " → " + JSON.stringify(ayrinti) : "")); }
  }
  const esit = (a, b, ad) => { const ok = JSON.stringify(a) === JSON.stringify(b); dogrula(ok, ad, ok ? undefined : { bulunan: a, beklenen: b }); };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const kare = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const AN = (y, a, g, s = 12, d = 0) => new Date(y, a - 1, g, s, d);
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const KORUNAN = { "fener-adasi-v1": '{"seviye":12,"yildiz":{"1":3}}', "gece-treni-v1": '{"seviye":4,"ses":true}', "kok-kayit-v1": '{"seviye":9,"orman":2}', "simit-sarayi-v1": '{"seviye":30}', "uykucu-v1": '{"seviye":7}' };

  // ------------------------------------------------------------------ test kurulumu (bellek deposu, enjekte saat)
  let saatDeger = AN(2026, 12, 9);
  const yildizlar = (adet, y) => { const o = {}; for (let i = 1; i <= adet; i++) o[i] = typeof y === "function" ? y(i) : y; return o; };
  const TEST_ICERIK = {
    bolgeler: [{ ad: "Çayır", simge: "🌼", odul: { tur: "ipucu", miktar: 3 } }],
    album: { setler: [
      { id: "a", ad: "Kuşlar", simge: "🐦", odul: { tur: "ipucu", miktar: 5 }, ogeler: [{ id: "a1", ad: "Baykuş", emoji: "🦉" }, { id: "a2", ad: "Serçe", emoji: "🐦" }, { id: "a3", ad: "Kuğu", emoji: "🦢" }] },
      { id: "b", ad: "Meyveler", simge: "🍎", odul: { sus: "kep" }, ogeler: [{ id: "b1", ad: "Elma", emoji: "🍎" }, { id: "b2", ad: "Armut", emoji: "🍐" }] }] },
    rozetler: [{ id: "y30", simge: "💯", ad: "30 yıldız", kosul: d => d.toplamYildiz >= 30 }],
    yuvalar: [{ id: "bas", ad: "Şapka", konum: "bas" }, { id: "yuz", ad: "Gözlük", konum: "yuz" }],
    susler: [{ id: "silindir", yuva: "bas", ad: "Silindir", emoji: "🎩", fiyat: 10 }, { id: "tac", yuva: "bas", ad: "Taç", emoji: "👑", fiyat: 40 },
      { id: "kep", yuva: "bas", ad: "Kep", emoji: "🧢", fiyat: 0 }, { id: "gozluk", yuva: "yuz", ad: "Gözlük", emoji: "🕶️", fiyat: 15 }],
    bilgiKartlari: [{ id: "k1", mekanik: "sira", simge: "🔢", baslik: "Sıralama", metin: "Sayıları küçükten büyüğe dizeriz.", hayat: "Boy sırası.", soru: { metin: "Hangisi en küçük?", secenekler: ["5", "2", "9"], dogru: 1 }, beceri: "mantik" }],
    sandik: { odul: { tur: "ipucu", miktar: 1 } },
    odulTurleri: { ipucu: { simge: "💡", ad: { tr: "ipucu", en: "hints" } } },
  };
  function testKur(ek) {
    ek = ek || {};
    C.kapat(); C._test.kuyrukTemizle();
    const kayit = ek.kayit || { seviye: 1, yildiz: {} };
    const depo = ek.depo || C.bellekDepo(KORUNAN);
    const odulLog = [], susLog = [], ayarLog = [];
    const s = Object.assign({
      oyun: "deneme", ad: "Deneme", simge: "🧪", dil: () => "tr", t: () => null,
      ilerleme: () => ({ seviye: kayit.seviye, yildizlar: kayit.yildiz }),
      odul: (tur, miktar, b) => odulLog.push([tur, miktar, b.kaynak, b.i]),
      susDegisti: t => susLog.push(Object.keys(t).map(y => y + ":" + t[y].id).join(",")),
      ayarDegisti: (a, d) => ayarLog.push(a + "=" + d),
      tarih: () => saatDeger, depo, baglanti: false, zamanlayici: false, otomatikBildir: false, yerelPaylasim: false,
    }, TEST_ICERIK, ek.s || {});
    C.kur(s);
    return { kayit, depo, odulLog, susLog, ayarLog, s };
  }
  function anaKayitlarAyni(depo, ad) { esit(Object.keys(KORUNAN).map(k => depo.getItem(k)), Object.values(KORUNAN), ad + ": ana kayıtlar bayt bayt aynı"); }

  // ------------------------------------------------------------------ 1. tarih ve seri
  function testTarih() {
    bolum = "tarih-seri";
    esit(saf.gunFarki("2026-01-31", "2026-02-01"), 1, "ay sonu 31 Oca → 1 Şub = 1 gün");
    esit(saf.gunFarki("2026-12-31", "2027-01-01"), 1, "yıl sonu 31 Ara → 1 Oca = 1 gün");
    esit(saf.gunFarki("2026-02-28", "2026-03-01"), 1, "2026 artık değil: 28 Şub → 1 Mar = 1");
    esit(saf.gunFarki("2028-02-28", "2028-03-01"), 2, "2028 artık yıl: 28 Şub → 1 Mar = 2");
    esit(saf.gunEkle("2026-03-28", 1), "2026-03-29", "AB yaz saati (29 Mar 2026) gün ekleme");
    esit(saf.gunEkle("2026-03-29", 1), "2026-03-30", "yaz saati sonrası gün");
    esit(saf.gunEkle("2026-10-24", 2), "2026-10-26", "kış saati (25 Eki 2026) üzerinden 2 gün");
    esit(saf.gunEkle("2026-03-07", 2), "2026-03-09", "ABD yaz saati (8 Mar 2026)");
    esit(saf.gunEkle("2027-01-01", -1), "2026-12-31", "geri: 1 Oca − 1 = 31 Ara");
    esit(saf.tarihAnahtar(new Date(2026, 2, 29, 0, 30)), "2026-03-29", "yerel gece yarısı sonrası 00:30 doğru gün");
    esit(saf.tarihAnahtar(new Date(2026, 9, 25, 23, 59)), "2026-10-25", "kış saati günü 23:59");
    esit(saf.tarihAnahtar(new Date(2026, 9, 25, 2, 30)), "2026-10-25", "kış saati geçişi 02:30");
    esit([saf.anahtarCoz("2026-02-30"), saf.anahtarCoz("2026-13-01"), saf.anahtarCoz("abc"), saf.anahtarCoz(""), saf.anahtarCoz(null), saf.anahtarCoz("1999-12-31"), saf.anahtarCoz("2026-1-1")], [null, null, null, null, null, null, null], "geçersiz tarih anahtarları → null");
    esit([saf.haftaGunu("2026-12-07"), saf.haftaGunu("2026-12-09"), saf.haftaGunu("2026-12-12"), saf.haftaGunu("2026-12-13")], [1, 3, 6, 0], "hafta günü: Pzt=1 Çar=3 Cmt=6 Paz=0");
    esit([saf.haftaBasi("2026-12-09"), saf.haftaBasi("2026-12-13"), saf.haftaBasi("2027-01-01")], ["2026-12-07", "2026-12-07", "2026-12-28"], "hafta başı Pazartesi (yıl geçişi dahil)");
    const g = (...l) => Object.fromEntries(l.map(k => [k, { yildiz: 3 }]));
    const ay = g("2026-01-30", "2026-01-31", "2026-02-01");
    esit(saf.seriHesapla(ay, "2026-02-01"), { uzunluk: 3, bugunCozuldu: true, enUzun: 3 }, "seri ay sonundan geçer: 3");
    esit(saf.seriHesapla(ay, "2026-02-02").uzunluk, 3, "bugün çözülmedi, dün çözüldü: seri sürer (3)");
    esit(saf.seriHesapla(ay, "2026-02-03"), { uzunluk: 0, bugunCozuldu: false, enUzun: 3 }, "kaçırılan gün seriyi sıfırlar, en uzun 3 kalır");
    esit(saf.seriHesapla(g("2026-12-30", "2026-12-31", "2027-01-01"), "2027-01-01").uzunluk, 3, "yıl sonundan geçen seri: 3");
    esit(saf.seriHesapla(g("2026-03-28", "2026-03-29", "2026-03-30"), "2026-03-30").uzunluk, 3, "yaz saati haftasonu seri: 3");
    esit(saf.seriHesapla(g("2026-10-24", "2026-10-25", "2026-10-26"), "2026-10-26").uzunluk, 3, "kış saati haftasonu seri: 3");
    esit(saf.seriHesapla(g("2026-03-01", "2026-03-02", "2026-03-04"), "2026-03-04"), { uzunluk: 1, bugunCozuldu: true, enUzun: 2 }, "boşluklu seri: 1, en uzun 2");
    esit(saf.seriHesapla({ x: 1, "2026-02-30": 1, "2026-03-04": 1 }, "2026-03-04").uzunluk, 1, "geçersiz anahtarlar yok sayılır");
    esit(saf.seriHesapla("bozuk", "2026-03-04").uzunluk, 0, "bozuk günlük nesnesi → 0");
  }
  function testSeriEntegre() {
    bolum = "tarih-seri";
    saatDeger = AN(2026, 1, 31, 10);
    testKur();
    const bitir = (y, ek) => C.olay("bolumBitti", Object.assign({ no: 0, yildiz: y, ipucu: 0, hamle: 20, sure: 60, gunluk: true }, ek));
    bitir(2);
    esit(C.seri().uzunluk, 1, "31 Oca çözüldü: seri 1");
    saatDeger = AN(2026, 2, 1, 9);
    bitir(2);
    esit(C.seri().uzunluk, 2, "1 Şub (ay geçişi): seri 2");
    bitir(3, { ipucu: 1 });
    esit([C.seri().uzunluk, C.gunlukSonuc().yildiz, C.gunlukSonuc().deneme], [2, 3, 2], "aynı gün ikinci sonuç: seri 2 kalır, daha iyi sonuç (3★) saklanır, deneme 2");
    bitir(1);
    esit([C.seri().uzunluk, C.gunlukSonuc().yildiz, C.gunlukSonuc().deneme], [2, 3, 3], "aynı gün daha kötü sonuç: 3★ korunur, deneme 3");
    esit(C.durum().sayac.gunluk, 2, "günlük sayacı aynı gün iki kez artmaz (2)");
    saatDeger = AN(2026, 2, 3, 9);
    esit(C.seri().uzunluk, 0, "2 Şub kaçırıldı: 3 Şub'da seri 0");
    bitir(3);
    esit([C.seri().uzunluk, C.seri().enUzun], [1, 2], "kaçırma sonrası yeni seri 1, en uzun 2");
    saatDeger = AN(2026, 2, 5, 0, 30);
    bitir(2, { gunluk: "2026-02-04" });
    esit(C.gunlukSonuc("2026-02-04") && C.gunlukSonuc("2026-02-04").yildiz, 2, "gece yarısından sonraki ilk saatte biten dünkü bulmaca sayılır");
    esit(C.seri().uzunluk, 2, "dün + önceki gün: seri 2 (bugün henüz yok)");
    saatDeger = AN(2026, 2, 5, 10);
    bitir(3, { gunluk: "2026-02-01" });
    esit([C.durum().sayac.gecmisGunluk, C.seri().uzunluk], [1, 2], "geçmiş günün bulmacası seriyi değiştirmez, ayrı sayılır");
    bitir(3, { gunluk: true, misafir: true });
    esit(C.gunlukSonuc("2026-02-05"), null, "misafir günlük sonucu seriye yazılmaz");
    saatDeger = AN(2026, 12, 9);
  }

  // ------------------------------------------------------------------ 2. günlük tohum ve zorluk
  function testGunluk() {
    bolum = "gunluk";
    const a = saf.gunlukBilgi("kok", "2026-12-09"), b = saf.gunlukBilgi("kok", "2026-12-09");
    esit(a.tohum, b.tohum, "aynı oyun + aynı gün → aynı tohum");
    esit(Array.from({ length: 5 }, a.r), Array.from({ length: 5 }, b.r), "aynı tohumdan aynı 5 rastgele sayı");
    esit(a.tohum, saf.tohum("kok|gunluk|2026-12-09"), "tohum = FNV-1a(\"kok|gunluk|2026-12-09\")");
    dogrula(a.tohum !== saf.gunlukBilgi("kok", "2026-12-10").tohum, "ertesi gün farklı tohum");
    dogrula(a.tohum !== saf.gunlukBilgi("uykucu", "2026-12-09").tohum, "başka oyun farklı tohum");
    const h = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"].map(k => saf.gunlukBilgi("kok", k));
    esit(h.map(x => x.nokta), [1, 2, 3, 3, 4, 5, 3], "zorluk noktası Pzt..Paz = 1 2 3 3 4 5 3");
    esit(h.map(x => x.etiket), ["kolay", "kolay", "orta", "orta", "zor", "cokZor", "orta"], "etiket: Pzt kolay, Cmt çok zor, Paz orta");
    esit(h.map(x => x.no), [8, 20, 40, 70, 110, 160, 50], "eşdeğer bölüm Pzt 8 … Cmt 160, Paz 50");
    dogrula(h[0].z < h[2].z && h[2].z < h[5].z && h[0].z < h[6].z && h[6].z < h[5].z, "z sırası: Pzt < Çar < Cmt, Pzt < Paz < Cmt", h.map(x => x.z));
    esit([saf.tabanZ(1), saf.tabanZ(1000)], [0.05, 0.9], "z tabanı zorluk.js eğrisiyle aynı: 1 → .05, 1000 → .90");
    esit(saf.gunlukBilgi("kok", "2026-12-07", [5, 1, 2, 3, 4, 6, 9]).no, 1, "oyunun gunlukBant'ı kullanılır");
    esit(saf.gunlukBilgi("kok", "bozuk"), null, "geçersiz gün → null");
    testKur();
    const t = C.paylasimMetni();
    dogrula(t.includes("🧪 Deneme") && t.includes("🔥") && /[⬜🟩]{7}/u.test(t) && !/[{}]/.test(t), "paylaşım metni: ad, seri, 7 günlük kare; yer tutucu kalmaz", t);
    C.olay("bolumBitti", { no: 0, yildiz: 3, ipucu: 1, hamle: 31, sure: 75, gunluk: true });
    const t2 = C.paylasimMetni();
    dogrula(t2.includes("⭐⭐⭐") && t2.includes("💡1") && t2.includes("👣31") && t2.includes("⏱1:15") && t2.endsWith("🟩"), "çözülünce emoji sonuç satırı ve bugün yeşil", t2);
    dogrula(!/deneme-cekim|@|http/.test(t2), "paylaşım metninde kişisel veri / adres yok");
  }

  // ------------------------------------------------------------------ 3. sandık
  function testSandik() {
    bolum = "sandik";
    esit([0, 1, 2, 3, 4, 5].map(i => saf.sandikEsik(i)), [10, 25, 45, 70, 100, 135], "varsayılan eşikler 10 25 45 70 100 135");
    esit([9, 10, 24, 25, 44, 45, 135, 0].map(n => saf.sandikSayisi(n)), [0, 1, 1, 2, 2, 3, 6, 0], "yıldız → hazır sandık sayısı");
    esit([0, 1, 2, 3, 4].map(i => saf.sandikEsik(i, [30, 10, 20])), [10, 20, 30, 40, 50], "oyunun eşikleri sıralanır, son adımla sürer");
    esit(saf.sandikSayisi(35, [10, 20, 30]), 3, "35 yıldız, eşik [10,20,30] → 3 sandık");
    esit(saf.sandikEsik(3, [15]), 60, "tek eşik [15] → 15, 30, 45, 60");
    const k = testKur({ kayit: { seviye: 9, yildiz: yildizlar(8, 3) } });   // 24 yıldız
    let d = C.sandik();
    esit([d.toplam, d.acilmamis, d.sonraki.esik, d.sonraki.kalan], [24, [0], 25, 1], "24 yıldız: 1 açılmamış sandık, sonraki 25'te (1 eksik)");
    k.kayit.yildiz[9] = 2; k.kayit.seviye = 10;   // 26
    const kaz = C.olay("bolumBitti", { no: 9, yildiz: 2, ipucu: 1 });
    dogrula(kaz.some(x => x.tur === "sandik"), "yeni eşik geçilince 'Sandık hazır' kazanımı");
    dogrula(!C.olay("baska").some(x => x.tur === "sandik"), "aynı sandık ikinci kez bildirilmez");
    const r = C.sandikAc();
    esit([r.i, r.odul.length, k.odulLog[0]], [0, 1, ["ipucu", 1, "sandik", 0]], "sandık 0 açılır, oyunun odul(\"ipucu\", 1) çağrılır");
    dogrula(r.ogeler.some(x => x.tur === "oge"), "sandıktan albüm parçası çıkar");
    esit([C.sandikAc(0), C.sandikAc(7)], [null, null], "açılmış / hazır olmayan sandık açılmaz");
    esit(C.sandik().acilmamis, [1], "geriye sandık 1 kalır");
    C.sandikAc(1);
    esit([C.sandik().acilmamis.length, C.durum().sandik], [0, [0, 1]], "iki sandık açıldı, kayıtta [0,1]");
    anaKayitlarAyni(k.depo, "sandık");
  }

  // ------------------------------------------------------------------ 4. albüm
  function testAlbum() {
    bolum = "album";
    const k = testKur();
    esit([C.album().sahip, C.album().toplam], [0, 5], "başlangıç 0/5");
    esit(C.albumVer("a1")[0].tur, "oge", "a1 verilir");
    esit(C.albumVer("a1"), [], "aynı parça ikinci kez verilmez");
    esit(C.albumVer("yok"), [], "olmayan parça → []");
    C.albumVer("a2");
    const son = C.albumVer("a3");
    esit(son.map(x => x.tur), ["oge", "set"], "son parça set tamamlar");
    esit(k.odulLog[0], ["ipucu", 5, "set", 0], "set ödülü oyuna verilir (ipucu 5)");
    esit(C.album().setler[0].tamam, true, "set a tamam");
    C.albumVer("b1"); const b = C.albumVer("b2");
    dogrula(b.some(x => x.tur === "set") && C.durum().sus.acik.includes("kep"), "süs ödüllü set: kep süsü açılır");
    esit(C.durum().setOdul, ["a", "b"], "set ödülleri bir kez: [a,b]");
    C.albumVer("a1");
    esit(k.odulLog.filter(x => x[2] === "set").length, 1, "set ödülü tekrar verilmez");
    esit(C.yeniSayisi("album"), 5, "yeni parça noktası 5");
  }

  // ------------------------------------------------------------------ 5. rozetler, bölge sonu, beceriler, olay sırası
  function testRozet() {
    bolum = "rozet";
    const k = testKur();
    for (let no = 1; no <= 10; no++) {
      k.kayit.yildiz[no] = 3; k.kayit.seviye = no + 1;
      C.olay("bolumBitti", { no, yildiz: 3, ipucu: 0, hamle: 10, sure: 30 });
      if (no === 1) dogrula(!!C.durum().rozet["ck-ilk"], "ilk bölüm → 'ck-ilk' rozeti");
      if (no === 9) esit([!!C.durum().rozet["ck-ipucusuz10"], !!C.durum().rozet["y30"]], [false, false], "9 bölümde (27★) ipucusuz10 ve 30★ rozeti yok");
    }
    esit([!!C.durum().rozet["ck-ipucusuz10"], !!C.durum().rozet["ck-uc10"], !!C.durum().rozet["y30"], !!C.durum().rozet["ck-bolum10"]], [true, true, true, true], "10. bölüm: ipucusuz10, uc10, 30★ (koşul işlevi), bolum10");
    const rl = C.rozetler(), b50 = rl.find(r => r.id === "ck-bolum50");
    esit(b50.ilerleme, [10, 50], "kazanılmamış rozet ilerlemesi 10/50");
    esit(rl.find(r => r.id === "ck-ilk").metin, "İlk bölümünü bitir", "rozet metni (tekil biçim)");
    esit(rl.find(r => r.id === "ck-bolum10").metin, "10 bölüm bitir", "rozet metni {n}");
    const once = Object.keys(C.durum().rozet).length;
    C.olay("bolumBitti", { no: 10, yildiz: 3, ipucu: 0 });
    esit(Object.keys(C.durum().rozet).length >= once, true, "kazanılan rozet geri alınmaz");
    // eski oyuncu: ana kayıtta 50 bölüm bitmiş
    testKur({ kayit: { seviye: 51, yildiz: {} } });
    const kz = C.yenile();
    dogrula(kz.some(x => x.id === "ck-bolum50") && kz.some(x => x.id === "ck-bolge1") && !kz.some(x => x.id === "ck-bolge5"), "eski ilerleme sayılır: bolum50 ve bolge1 (2 bölge), bolge5 değil", kz.map(x => x.id));
    // misafir
    testKur({ kayit: { seviye: 3, yildiz: {} } });
    C.olay("bolumBitti", { no: 300, yildiz: 2, misafir: true });
    esit([C.durum().sayac.misafir, C.durum().sayac.bolum || 0, !!C.durum().rozet["ck-misafir1"]], [1, 0, true], "misafir bölüm: misafir sayacı 1, bölüm sayılmaz, rozet");
  }
  function testBolge() {
    bolum = "bolge";
    const k = testKur({ kayit: { seviye: 21, yildiz: yildizlar(20, 2) } });
    const kz = C.olay("bolumBitti", { no: 20, yildiz: 2, ipucu: 0 });
    const b = kz.find(x => x.tur === "bolge");
    dogrula(b && b.buyuk && b.metin === "Çayır" && b.odul[0].metin.startsWith("+3"), "20. bölüm bölge sonu: kutlama, ad, +3 ödül", b);
    esit(k.odulLog.find(x => x[2] === "bolge"), ["ipucu", 3, "bolge", 0], "bölge ödülü oyuna verilir");
    esit(C.olay("bolumBitti", { no: 20, yildiz: 3 }).filter(x => x.tur === "bolge").length, 0, "bölge ödülü bir kez");
    esit(C.olay("bolumBitti", { no: 40, yildiz: 3, misafir: true }).filter(x => x.tur === "bolge").length, 0, "misafir bölüm bölge sonu sayılmaz");
    esit([C.bolgeNo(1), C.bolgeNo(20), C.bolgeNo(21), C.bolgeNo(1000)], [0, 0, 1, 49], "bölge numarası (20'şer)");
    const bb = C.bolgeBilgi(0);
    esit([bb.ilk, bb.son, bb.biten, bb.yildiz, bb.bitti], [1, 20, 20, 40, true], "bölge 1 bilgisi: 1–20, 20 bitti, 40★");
    esit([C.bolgeBilgi(1).ad, C.bolgeBilgi(2).ad], ["Çayır II", "Çayır III"], "bölge adları döngüde romen rakamıyla");
    esit(C.bolgeSayisi(), 50, "1000 bölüm = 50 bölge");
  }
  function testBeceri() {
    bolum = "beceri";
    testKur();
    C.olay("bolumBitti", { no: 1, yildiz: 3, ipucu: 0, sure: 100 });
    esit(C.beceriler().map(b => [b.id, b.puan]), [["mantik", 4], ["planlama", 4], ["uzamsal", 4], ["oruntu", 4], ["sabir", 7]], "varsayılan: 1+3★ = 4; sabır +2 ipucusuz +1 uzun süre = 7");
    C.olay("tekrar");
    esit(C.beceriler()[4].puan, 8, "tekrar dene: sabır +1");
    testKur({ s: { beceriAgirlik: { mantik: 2, oruntu: 1 } } });
    C.olay("bolumBitti", { no: 1, yildiz: 1, ipucu: 2, sure: 20 });
    esit(C.beceriler().map(b => b.puan), [4, 0, 0, 2, 0], "ağırlıklı: mantık 2×2, örüntü 1×2, ipuçlu kısa bölümde sabır 0");
    testKur({ s: { beceriPuani: (ad, v) => (ad === "bolumBitti" ? { uzamsal: 5, bilinmez: 9 } : {}) } });
    C.olay("bolumBitti", { no: 1, yildiz: 3 });
    esit([C.beceriler()[2].puan, C.durum().beceri.bilinmez], [5, undefined], "oyunun beceriPuani işlevi; tanımsız beceri yok sayılır");
  }
  function testOlaySirasi() {
    bolum = "olay";
    testKur({ kayit: { seviye: 1, yildiz: {} } });   // rozet koşulu tetiklenmesin
    const k = C.olay("ilkHamle");
    esit([k, C.durum().sayac.ilkHamle], [[], 1], "özel olay sayaç olarak sayılır");
    C.olay("ilkHamle", { miktar: 4 });
    esit(C.durum().sayac.ilkHamle, 5, "miktar ile sayaç +4");
  }
  async function testOlaySirasiArayuz() {
    bolum = "olay";
    const t = testKur({ kayit: { seviye: 4, yildiz: yildizlar(3, 3) }, s: { otomatikBildir: true } });
    t.kayit.yildiz[4] = 3; t.kayit.seviye = 5;   // 12 yıldız → ilk sandık
    const kz = C.olay("bolumBitti", { no: 0, yildiz: 3, ipucu: 0, gunluk: true });
    const turler = kz.map(x => x.tur);
    esit(turler.slice(0, 3), ["gunluk", "oge", "sandik"], "kazanım sırası: günlük → albüm parçası → sandık → rozetler");
    dogrula(turler.slice(3).length > 0 && turler.slice(3).every(x => x === "rozet"), "sonra rozetler", turler);
    await kare();
    esit($$(".ck-toast").length, 1, "bildirimler sırayla: aynı anda tek bildirim");
    t.kayit.seviye = 21; t.kayit.yildiz = yildizlar(20, 3);
    C.olay("bolumBitti", { no: 20, yildiz: 3 });
    await kare();
    dogrula(!!$(".ck-kutla .ck-sahne") && C._test.katmanSayisi() === 1, "bölge sonu: sahneli kutlama penceresi açılır");
    C.kapat(); C._test.kuyrukTemizle();
  }

  // ------------------------------------------------------------------ 6. süsler
  function testSus() {
    bolum = "susler";
    const kayit = { seviye: 8, yildiz: Object.assign(yildizlar(6, 3), { 7: 2 }) };   // 20 yıldız
    const anaOnce = JSON.stringify(kayit);
    const k = testKur({ kayit });
    esit(C.harcanabilir(), 20, "harcanabilir yıldız 20");
    esit(C.susAc("tac"), { ok: false, neden: "yetersiz", eksik: 20 }, "taç (40★): yetersiz, 20 eksik");
    esit(C.susAc("silindir"), { ok: true, harcanan: 10, kalan: 10 }, "silindir (10★) açılır, 10 kalır");
    esit(C.susTakili("bas").id, "silindir", "açılan süs hemen takılır");
    esit(C.susAc("gozluk"), { ok: false, neden: "yetersiz", eksik: 5 }, "gözlük (15★): 5 eksik");
    esit([C.susTak("kep"), C.susTakili("bas").id, C.harcanabilir()], [true, "kep", 10], "ücretsiz kep takılır; yuvada tek süs (silindir çıkar)");
    esit([C.susTak("silindir"), C.harcanabilir()], [true, 10], "açık süs yeniden takılınca yıldız harcanmaz");
    esit(C.susTak("tac"), false, "açılmamış süs takılamaz");
    esit([C.susCikar("bas"), C.susTakili("bas"), C.susCikar("bas")], [true, null, false], "çıkar → boş yuva");
    esit(C.susAc("silindir").zatenAcik, true, "açık süs ikinci kez satın alınmaz");
    esit(C.durum().sus.harcanan, 10, "harcanan yıldız çekirdekte: 10");
    esit(JSON.stringify(kayit), anaOnce, "oyunun ana kayıt nesnesi değişmedi");
    dogrula(k.susLog.length >= 4 && k.susLog[0] === "bas:silindir", "susDegisti geri çağrısı", k.susLog);
    esit(C.durum().sus.takili, {}, "takılı süs yok (çıkarıldı)");
    anaKayitlarAyni(k.depo, "süs");
  }

  // ------------------------------------------------------------------ 7. bağlantılar
  function testBaglanti() {
    bolum = "baglanti";
    const A = q => saf.baglantiAyristir(q, "2026-12-09");
    esit(A("?bolum=12"), { bolum: 12, gun: null }, "?bolum=12");
    esit(A("bolum=7"), { bolum: 7, gun: null }, "soru işaretsiz");
    esit(A("?bolum=%207%20"), { bolum: 7, gun: null }, "boşluklu sayı");
    esit(["?bolum=0", "?bolum=-3", "?bolum=abc", "?bolum=12abc", "?bolum=1e3", "?bolum=100001", "?bolum=", "?bolum=1.5", "?bolum=%3Cscript%3E", "?bolum=0x10"].map(q => A(q).bolum), Array(10).fill(null), "geçersiz bölümler → null (0, eksi, harf, 1e3, >100000, boş, ondalık, betik, onaltılı)");
    esit(A("?bolum=100000").bolum, 100000, "üst sınır 100000");
    esit(A("?gun=2026-12-01"), { bolum: null, gun: "2026-12-01" }, "?gun=2026-12-01");
    esit(A("?gun=2026-12-09").gun, "2026-12-09", "bugün geçerli");
    esit(["?gun=2026-12-10", "?gun=2026-02-30", "?gun=2026-1-1", "?gun=%3Cb%3E", "?gun=", "?gun=09-12-2026"].map(q => A(q).gun), Array(6).fill(null), "geçersiz/gelecek gün → null");
    esit(A("?bolum=5&gun=2026-12-08&x=1"), { bolum: 5, gun: "2026-12-08" }, "ikisi birden");
    esit([A(""), A(undefined), A(null), A(42)], Array(4).fill({ bolum: null, gun: null }), "boş/yanlış türde girdi çökmez");
    testKur();
    const taban = location.origin + location.pathname;
    esit([C.baglantiUret({ bolum: 5 }), C.baglantiUret({ gun: "2026-12-08" }), C.baglantiUret({ bolum: "x" }), C.baglantiUret({ gun: "bozuk" }), C.baglantiUret()],
      [taban + "?bolum=5", taban + "?gun=2026-12-08", taban, taban, taban], "bağlantı üretimi origin+pathname tabanlı");
  }
  async function testBaglantiIsle() {
    bolum = "baglanti";
    const asil = location.search;
    let cagri = null;
    history.replaceState(history.state, "", location.pathname + "?bolum=12&x=1");
    testKur({ kayit: { seviye: 5, yildiz: {} }, s: { baglanti: true, bolumAc: (n, o) => { cagri = [n, o]; } } });
    await bekle(30);
    esit(cagri, [12, { misafir: true, kaynak: "baglanti", tekrar: false }], "?bolum=12 (seviye 5): misafir olarak açılır, ilerleme atlanmaz");
    esit(location.search, "?x=1", "işlenen sorgu adresten temizlenir, diğerleri kalır");
    history.replaceState(history.state, "", location.pathname + "?bolum=3");
    testKur({ kayit: { seviye: 5, yildiz: {} }, s: { baglanti: true, bolumAc: (n, o) => { cagri = [n, o]; } } });
    await bekle(30);
    esit(cagri, [3, { misafir: true, kaynak: "baglanti", tekrar: true }], "?bolum=3 (bitmiş): tekrar");
    history.replaceState(history.state, "", location.pathname + "?bolum=5");
    testKur({ kayit: { seviye: 5, yildiz: {} }, s: { baglanti: true, bolumAc: (n, o) => { cagri = [n, o]; } } });
    await bekle(30);
    esit(cagri && cagri[1].misafir, false, "?bolum=5 = kendi bölümü: misafir değil");
    history.replaceState(history.state, "", location.pathname + "?gun=2026-12-08");
    testKur({ s: { baglanti: true } });
    await bekle(30);
    dogrula(!!$(".ck-sayfa-gunluk") && $(".ck-sayfa-gunluk .ck-not") && $(".ck-sayfa-gunluk .ck-not").textContent === "Önceki günün bulmacası", "?gun=2026-12-08 o günün bulmacasını açar");
    history.replaceState(history.state, "", location.pathname + "?gun=2027-05-01&bolum=abc");
    testKur({ s: { baglanti: true, bolumAc: () => { cagri = "yanlis"; } } });
    cagri = null;
    await bekle(30);
    esit([cagri, C._test.katmanSayisi()], [null, 0], "geçersiz bağlantı hiçbir şey açmaz");
    history.replaceState(history.state, "", location.pathname + asil);
    C.kapat();
  }

  // ------------------------------------------------------------------ 8. bozuk kayıt
  function testBozuk() {
    bolum = "bozuk-kayit";
    const AN_ = "deneme-cekim-v1";
    let depo = C.bellekDepo(Object.assign({}, KORUNAN, { [AN_]: "{bozuk" }));
    let ok = true; try { testKur({ depo }); } catch (e) { ok = false; }
    dogrula(ok, "bozuk JSON'da kur() çökmez");
    esit(depo.getItem(AN_), "{bozuk", "yüklerken yazılmaz (ham veri yerinde)");
    esit(C.seri().uzunluk, 0, "bozuk kayıt → boş veri");
    C.olay("bolumBitti", { no: 1, yildiz: 1 });
    esit(depo.getItem(AN_ + "-bozuk"), "{bozuk", "ilk kayıtta bozuk ham metin '-bozuk' anahtarına saklanır");
    dogrula((() => { try { return typeof JSON.parse(depo.getItem(AN_)) === "object"; } catch (e) { return false; } })(), "ana çekim anahtarı geçerli JSON oldu");
    anaKayitlarAyni(depo, "bozuk kayıt");
    depo = C.bellekDepo(Object.assign({}, KORUNAN, { [AN_]: "[1,2,3]" })); testKur({ depo });
    esit(C.durum().sandik, [], "dizi kayıt → varsayılan");
    const yanlis = { v: 0, gunluk: "x", sandik: "y", album: [1], rozet: 5, sayac: { a: "z", b: -1, c: 3, d: "7" }, sus: { acik: "q", takili: [], harcanan: "abc" },
      ayar: { buyukYazi: "evet", mola: 17, ses: false }, kart: { k1: 5 }, sure: { "2026-12-09": "çok", "2026-12-08": 120 }, gelecekAlan: { x: 1 },
      gunluk2: null, misafir: { "12": 9, abc: 2 }, yeni: { oge: [1, "a1"], rozet: "x" }, enUzunSeri: "9" };
    depo = C.bellekDepo(Object.assign({}, KORUNAN, { [AN_]: JSON.stringify(yanlis) })); testKur({ depo });
    const d = C.durum();
    esit([d.gunluk, d.sandik, d.album, d.rozet, d.sayac, d.sus, d.ayar.buyukYazi, d.ayar.mola, d.ayar.ses, d.kart, d.sure, d.misafir, d.yeni, d.enUzunSeri],
      [{}, [], {}, {}, { c: 3, d: 7 }, { acik: [], takili: {}, harcanan: 0 }, false, 0, false, {}, { "2026-12-08": 120 }, { "12": 3 }, { oge: ["a1"], rozet: [] }, 9],
      "yanlış türler onarılır (sayılar sınırlanır, geçersizler atılır)");
    esit(d.gelecekAlan, { x: 1 }, "bilinmeyen (ileri sürüm) alanlar korunur");
    depo = C.bellekDepo(Object.assign({}, KORUNAN, { [AN_]: '{"__proto__":{"kirli":1},"sayac":{"__proto__":{"kirli":2},"x":1},"constructor":{"prototype":{"kirli":3}}}' })); testKur({ depo });
    esit([({}).kirli, C.durum().sayac.x, Object.keys(C.durum()).includes("constructor")], [undefined, 1, false], "__proto__ / constructor ile prototip kirletilemez");
    depo = C.bellekDepo(Object.assign({}, KORUNAN, { [AN_]: JSON.stringify({ v: 0, gunluk: { "2026-12-08": { yildiz: 2 } } }) })); testKur({ depo });
    esit(C.gunlukSonuc("2026-12-08"), { yildiz: 2, ipucu: 0, hamle: 0, sure: 0, deneme: 1 }, "eski sürüm kaydı eksik alanlarla yüklenir");
    depo = C.bellekDepo(Object.assign({}, KORUNAN, { [AN_]: JSON.stringify({ v: 7 }) })); testKur({ depo });
    esit(C.durum().v, 7, "ileri sürüm numarası korunur");
    const atan = { getItem: () => { throw new Error("erişim yok"); }, setItem: () => { throw new Error("kota"); } };
    ok = true; try { testKur({ depo: atan }); C.olay("bolumBitti", { no: 1, yildiz: 2 }); C.ayarla("ses", false); } catch (e) { ok = false; }
    dogrula(ok, "depolama hata atsa da (gizli mod / kota) çökmez");
    let atti = false; try { C.kur({ oyun: "x", anaKayit: "x-cekim-v1", depo: C.bellekDepo(), baglanti: false, zamanlayici: false }); } catch (e) { atti = true; }
    dogrula(atti, "ana kayıt anahtarına yazma girişimi hata verir");
    testKur({ s: { anahtar: "kok-kayit-v1" } });
    esit(C.anahtar(), "deneme-cekim-v1", "'cekim' içermeyen anahtar yok sayılır (ana kayda yazılamaz)");
    esit(saf.temizle(null), saf.bosVeri(), "temizle(null) = boş veri");
  }

  // ------------------------------------------------------------------ 9. ayarlar, mola, süre, mevsim, kapı
  function testAyar() {
    bolum = "ayarlar";
    const kayit = { seviye: 1, yildiz: {}, ses: true };
    const k = testKur({ kayit, s: { sesAyari: { oku: () => kayit.ses, yaz: b => { kayit.ses = b; } } } });
    const html = document.documentElement;
    [["buyukYazi", "ck-buyuk-yazi"], ["yuksekKarsitlik", "ck-yuksek-karsitlik"], ["renkKoru", "ck-renk-koru"], ["azHareket", "ck-az-hareket"]].forEach(([a, s]) => {
      C.ayarla(a, true); const var_ = html.classList.contains(s);
      C.ayarla(a, false); dogrula(var_ && !html.classList.contains(s), a + " → <html>." + s + " açılır/kapanır");
    });
    C.ayarla("azHareket", true);
    esit(C.azHareket(), true, "azHareket() ayara uyar");
    esit([C.ayarla("mola", 20), C.ayar("mola")], [true, 20], "mola 20 dk");
    C.ayarla("mola", 17); esit(C.ayar("mola"), 0, "listede olmayan süre (17) → kapalı");
    C.ayarla("mola", "30"); esit(C.ayar("mola"), 30, "metin '30' → 30");
    esit(C.ayarla("bilinmez", true), false, "bilinmeyen ayar reddedilir");
    C.ayarla("ses", false);
    esit([kayit.ses, C.ayar("ses")], [false, false], "ses ayarı oyunun kaydıyla eşlenir (sesAyari)");
    dogrula(k.ayarLog.includes("ses=false") && k.ayarLog.includes("mola=30"), "ayarDegisti geri çağrısı", k.ayarLog);
    C.ayarla("buyukYazi", true);
    html.classList.remove("ck-buyuk-yazi");
    testKur({ depo: k.depo });
    dogrula(html.classList.contains("ck-buyuk-yazi") && C.ayar("azHareket"), "ayarlar kalıcı; kur() sınıfları yeniden uygular");
    C.ayarla("buyukYazi", false); C.ayarla("azHareket", false);
  }
  async function testMolaSure() {
    bolum = "mola-sure";
    testKur();
    C.ayarla("mola", 15);
    C._test.sureEkle(899);
    esit(C._test.katmanSayisi(), 0, "14:59'da mola yok");
    C._test.sureEkle(2);
    await kare();
    dogrula(C._test.katmanSayisi() === 1 && !!$(".ck-mola"), "15 dk dolunca mola penceresi");
    dogrula($(".ck-mola").getAttribute("role") === "alertdialog", "mola penceresi alertdialog");
    C.kapat();
    esit(C._test.oturum(), 0, "mola sonrası oturum sayacı sıfırlandı");
    testKur();
    saatDeger = AN(2026, 12, 6); C._test.sureEkle(300);    // Pazar (önceki hafta)
    saatDeger = AN(2026, 12, 7); C._test.sureEkle(600);    // Pazartesi
    saatDeger = AN(2026, 12, 9); C._test.sureEkle(120); C._test.sureEkle(0.5);
    const s = C.sure();
    esit([s.bugun, s.hafta, s.son7.length, s.son7[6].sn, s.son7[3].sn, s.son7[3].k], [120.5, 720.5, 7, 120.5, 300, "2026-12-06"], "günlük 120,5 sn, haftalık (Pzt'den) 720,5 sn, son 7 gün");
    esit(C.durum().ayar.mola, 0, "mola varsayılan kapalı");
  }
  function testMevsim() {
    bolum = "mevsim";
    const M = d => { const x = saf.mevsim(d); return x.ad + (x.yilbasi ? "+yb" : ""); };
    esit([M(AN(2026, 12, 14)), M(AN(2026, 12, 15)), M(AN(2027, 1, 7)), M(AN(2027, 1, 8)), M(AN(2026, 2, 28)), M(AN(2026, 3, 1)), M(AN(2026, 5, 31)), M(AN(2026, 6, 1)), M(AN(2026, 8, 31)), M(AN(2026, 9, 1)), M(AN(2026, 11, 30))],
      ["kis", "kis+yb", "kis+yb", "kis", "kis", "ilkbahar", "ilkbahar", "yaz", "yaz", "sonbahar", "sonbahar"], "mevsim sınırları ve yılbaşı (15 Ara–7 Oca)");
    esit(["kis", "ilkbahar", "yaz", "sonbahar"].map(a => saf.mevsim(AN(2026, { kis: 1, ilkbahar: 4, yaz: 7, sonbahar: 10 }[a], 10)).parcacik), ["kar", "cicek", "isik", "yaprak"], "mevsim parçacığı");
    saatDeger = AN(2026, 12, 20); testKur();
    const h = document.documentElement.classList;
    dogrula(h.contains("ck-mevsim-kis") && h.contains("ck-yilbasi") && !h.contains("ck-mevsim-yaz"), "kur() mevsim sınıflarını uygular (20 Ara: kış + yılbaşı)");
    saatDeger = AN(2026, 7, 1); testKur();
    dogrula(h.contains("ck-mevsim-yaz") && !h.contains("ck-yilbasi") && !h.contains("ck-mevsim-kis"), "1 Tem: yaz");
    saatDeger = AN(2026, 12, 9); testKur();
  }
  function testKapiSaf() {
    bolum = "kapi";
    const r = saf.rastgele(42), sorular = Array.from({ length: 200 }, () => saf.kapiSorusu(r));
    dogrula(sorular.every(q => q.a >= 3 && q.a <= 9 && q.b >= 3 && q.b <= 9 && q.cevap === q.a * q.b), "200 soru: çarpanlar 3–9, cevap = a×b");
    esit(new Set(sorular.map(q => q.a + "x" + q.b)).size >= 30, true, "sorular çeşitli (≥30 farklı)");
    const q = { a: 6, b: 7, cevap: 42 };
    esit(["42", " 42 ", "٤٢", "۴۲", "४२", "４２", "41", "", "42a", "4 2", "042x", null].map(x => saf.kapiDenetle(q, x)),
      [true, true, true, true, true, true, false, false, false, false, false, false], "kapı cevabı: Latin/Arapça/Farsça/Hint/tam genişlik rakam kabul; yanlışlar ret");
    esit(saf.kapiDenetle(null, "42"), false, "soru yoksa ret");
  }
  async function testKapiArayuz() {
    bolum = "kapi";
    testKur();
    C.ac("ogretmen");
    await kare();
    const soruAl = () => { const m = /(\d+)\s*×\s*(\d+)/.exec($(".ck-kapi-soru").textContent); return +m[1] * +m[2]; };
    dogrula(!!$(".ck-kapi .ck-girdi") && document.activeElement === $(".ck-kapi .ck-girdi"), "öğretmen ekranı kapıyla açılır, odak cevap kutusunda");
    $(".ck-girdi").value = String(soruAl() + 1);
    $(".ck-kapi").requestSubmit();
    dogrula(!!$(".ck-kapi") && $(".ck-kapi .ck-geri").textContent === "Olmadı. İşte yeni bir soru.", "yanlış cevap: kapı kapalı kalır, yeni soru");
    $(".ck-girdi").value = String(soruAl());
    $(".ck-kapi").requestSubmit();
    await kare();
    dogrula(!$(".ck-kapi") && !!$(".ck-kutucuklar") && !!$(".ck-sutunlar") && $$(".ck-cubuk-satir").length === 5, "doğru cevap: ilerleme, süre, beceri çubukları görünür");
    const yazilar = $$(".ck-sayfa button").map(b => b.textContent + " " + (b.getAttribute("aria-label") || ""));
    dogrula(!yazilar.some(x => /sıfırla|sil|temizle|reset|delete|clear/i.test(x)), "öğretmen ekranında veri sıfırlama düğmesi YOK", yazilar);
    dogrula($$(".ck-sayfa [role=switch]").length === 5 && $$(".ck-sayfa [role=radio]").length === 6, "öğretmen ekranında ayarlar ve mola seçici");
    C.kapat(); C.ac("ogretmen"); await kare();
    dogrula(!!$(".ck-kapi"), "yeniden açınca kapı yine sorulur");
    C.kapat();
  }

  // ------------------------------------------------------------------ 10. erişilebilirlik ve yalıtım
  async function testErisim() {
    bolum = "erisim";
    testKur();
    const acan = document.createElement("button"); acan.textContent = "aç"; document.body.appendChild(acan); acan.focus();
    let oyunTus = 0, oyunTik = 0;
    const tus = () => oyunTus++, tik = () => oyunTik++;
    document.addEventListener("keydown", tus); document.addEventListener("click", tik);
    C.ac("ayarlar");
    await kare();
    const sayfa = $(".ck-sayfa");
    dogrula(sayfa.getAttribute("role") === "dialog" && sayfa.getAttribute("aria-modal") === "true" && !!document.getElementById(sayfa.getAttribute("aria-labelledby")), "sayfa: role=dialog, aria-modal, başlık bağlı");
    dogrula(sayfa.contains(document.activeElement), "açılınca odak sayfanın içinde");
    const odaklar = [...sayfa.querySelectorAll("button")];
    odaklar[odaklar.length - 1].focus();
    odaklar[odaklar.length - 1].dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
    esit(document.activeElement, odaklar[0], "Tab son öğeden ilk öğeye döner (odak tuzağı)");
    document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    odaklar[1].click();
    esit([oyunTus, oyunTik], [0, 0], "sayfa içindeki tuş/tık oyuna ulaşmaz");
    document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    esit([C._test.katmanSayisi(), document.activeElement === acan], [0, true], "Esc kapatır, odak açan düğmeye döner");
    document.removeEventListener("keydown", tus); document.removeEventListener("click", tik); acan.remove();
    C.ayarla("ses", true);
    // sekmeler: ok tuşlarıyla gezinme
    C.ac("harita"); await kare();
    const sek = $$(".ck-sekme");
    dogrula(sek.length === 5 && $(".ck-sekmeler").getAttribute("role") === "tablist" && sek[0].getAttribute("aria-selected") === "true", "5 sekme, tablist, ilk seçili");
    sek[0].focus(); sek[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    dogrula(sek[1].getAttribute("aria-selected") === "true" && document.activeElement === sek[1] && !!$(".ck-govde-album"), "→ ile albüm sekmesi");
    sek[1].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }));
    dogrula(!!$(".ck-govde-bilgi"), "End ile son sekme (bilgi köşesi)");
    C.kapat();
    // Arapça: sağdan sola, ok yönü ters
    testKur({ s: { dil: () => "ar" } });
    C.ac("harita"); await kare();
    const kok = $(".ck-kok"), s2 = $$(".ck-sekme");
    dogrula(kok.getAttribute("dir") === "rtl" && kok.getAttribute("lang") === "ar", "Arapça: dir=rtl, lang=ar");
    s2[0].focus(); s2[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }));
    dogrula(s2[1].getAttribute("aria-selected") === "true", "RTL'de ← sonraki sekme");
    esit(C.metin("kapat"), "إغلاق", "Arapça metin");
    C.kapat();
    testKur({ s: { dil: () => "xx" } }); esit(C.metin("harita"), "Map", "bilinmeyen dil → İngilizce");
    testKur({ s: { dil: () => "pt-BR" } }); esit(C.metin("harita"), "Mapa", "pt-BR → pt");
    testKur({ s: { dil: () => "de" } }); esit([C.metin("rBolum", { n: 1 }), C.metin("rBolum", { n: 5 })], ["Schaffe dein erstes Level", "Schaffe 5 Level"], "tekil/çoğul anahtar seçimi");
  }
  async function testHaritaHiz() {
    bolum = "harita";
    testKur({ kayit: { seviye: 501, yildiz: yildizlar(500, n => 1 + (n % 3)) }, s: { bolumAc: () => {} } });
    const t0 = performance.now();
    C.ac("harita");
    const sure = performance.now() - t0;
    await kare(); await bekle(80);
    const bolgeler = $$(".ck-bolge").length, dugumler = $$(".ck-dugum").length, simdiki = $(".ck-bolge.ck-simdiki");
    dogrula(bolgeler === 50, "1000 bölüm → 50 bölge kabuğu", bolgeler);
    dogrula(dugumler > 0 && dugumler <= 200, "yalnız görünen bölgelerin düğümleri çizilir (≤200 / 1000)", dugumler);
    dogrula(simdiki && simdiki.querySelectorAll(".ck-dugum").length === 20 && !!simdiki.querySelector(".ck-dugum.ck-simdi[aria-current=step]"), "şimdiki bölge (26) dolu ve görünür, şimdiki bölüm işaretli");
    dogrula(sure < 400, "harita açılışı < 400 ms", Math.round(sure));
    sonuc.haritaMs = Math.round(sure); sonuc.haritaDugum = dugumler;
    const dugme = simdiki.querySelector("button.ck-dugum");
    dogrula(!!dugme && dugme.getAttribute("aria-label").includes("Bölüm"), "bölüm düğmesi erişilebilir adlı");
    C.kapat();
  }
  async function testKart() {
    bolum = "bilgi-karti";
    testKur();
    C.olay("mekanik", { id: "sira" });
    await kare();
    dogrula(!!$(".ck-kart") && C._test.katmanSayisi() === 1, "yeni mekanik → bilgi kartı (rehber maskotla)");
    dogrula(!!$(".ck-kart canvas.ck-maskot") && !!$(".ck-kart .ck-balon") && !!$(".ck-kart .ck-hayat"), "kart: maskot, konuşma balonu, hayattan örnek");
    const sec = $$(".ck-secenek");
    sec[0].click();
    dogrula(sec[0].classList.contains("ck-yanlis") && $(".ck-kart .ck-geri").textContent === "Olmadı, bir daha dene!", "yanlış seçenek: nazik geri bildirim");
    sec[1].click();
    dogrula(sec[1].classList.contains("ck-dogru") && C.durum().kart.k1.d === true, "doğru seçenek işaretlenir, kayda geçer");
    esit(C.beceriler()[0].puan, 3, "mini soruyu bilmek mantık +3");
    C.kapat();
    C.olay("mekanik", { id: "sira" }); await kare();
    esit(C._test.katmanSayisi(), 0, "aynı mekanik kartı ikinci kez kendiliğinden açılmaz");
    esit(C.kartGoster("k1"), true, "bilgi köşesinden yeniden açılır");
    C.kapat(); C._test.kuyrukTemizle();
  }

  // ------------------------------------------------------------------ 11. 16 dil
  function testDiller() {
    bolum = "diller";
    const D = C._test.metinler(), beklenen = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
    esit(C.diller(), beklenen, "16 dil: tr en de fr it es pt nl pl ru zh ja ko ar hi id");
    const trK = Object.keys(D.tr).sort(), yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join("");
    const sorun = [];
    beklenen.forEach(d => {
      const k = Object.keys(D[d] || {}).sort();
      if (k.join() !== trK.join()) sorun.push(d + ": anahtar farkı " + trK.filter(x => !k.includes(x)).concat(k.filter(x => !trK.includes(x))).join(","));
      trK.forEach(a => { if (D[d] && D[d][a] != null && yt(D[d][a]) !== yt(D.tr[a])) sorun.push(d + "." + a + " yer tutucu"); if (D[d] && (D[d][a] == null || String(D[d][a]).trim() === "")) sorun.push(d + "." + a + " boş"); });
    });
    esit(sorun, [], "her dilde " + trK.length + " anahtarın hepsi var ve yer tutucular aynı");
    sonuc.anahtarSayisi = trK.length;
  }

  // ------------------------------------------------------------------ çalıştır, sonra gösterim
  async function calistir() {
    const adimlar = [testTarih, testSeriEntegre, testGunluk, testSandik, testAlbum, testRozet, testBolge, testBeceri, testOlaySirasi, testOlaySirasiArayuz, testSus,
      testBaglanti, testBaglantiIsle, testBozuk, testAyar, testMolaSure, testMevsim, testKapiSaf, testKapiArayuz, testErisim, testHaritaHiz, testKart, testDiller];
    for (const f of adimlar) {
      try { await f(); } catch (e) { dogrula(false, f.name + " istisna: " + (e && e.message), String(e && e.stack).split("\n").slice(0, 3).join(" | ")); }
    }
    saatDeger = AN(2026, 12, 9);
    C.kapat(); C._test.kuyrukTemizle();
    const html = document.documentElement;
    [...html.classList].filter(c => c.startsWith("ck-")).forEach(c => html.classList.remove(c));
    sonuc.bitti = true;
    sonucYaz();
    gosterim();
  }
  function sonucYaz() {
    const el = document.getElementById("sonuc");
    el.textContent = "";
    const b = document.createElement("h2");
    b.textContent = (sonuc.kalan ? "✗ " : "✓ ") + sonuc.gecen + "/" + sonuc.toplam + " test geçti" + (sonuc.kalan ? " · " + sonuc.kalan + " başarısız" : "");
    el.append(b);
    sonuc.hatalar.forEach(x => { const p = document.createElement("div"); p.className = "kaldi"; p.textContent = x; el.append(p); });
    const d = document.createElement("details"), s = document.createElement("summary");
    s.textContent = "Bölümler"; d.append(s);
    Object.keys(sonuc.bolumler).forEach(k => { const p = document.createElement("div"); p.textContent = k + ": " + sonuc.bolumler[k][0] + " geçti" + (sonuc.bolumler[k][1] ? ", " + sonuc.bolumler[k][1] + " kaldı" : ""); d.append(p); });
    el.append(d);
  }

  // ------------------------------------------------------------------ GÖSTERİM: örnek oyun, örnek tema, tohumlu veri
  const ML = (tr, en, de, ar, ek) => Object.assign({ tr, en, de, ar }, ek || {});
  function gosterim() {
    const dil = (P.get("dil") || "tr").toLowerCase(), koyu = P.get("tema") === "koyu", ekran = P.get("ekran") || "giris";
    const html = document.documentElement;
    html.classList.toggle("tema-koyu", koyu);
    html.lang = dil; html.dir = dil === "ar" ? "rtl" : "ltr";
    const tarih = saf.anahtarCoz(P.get("tarih") || "") ? (() => { const c = saf.anahtarCoz(P.get("tarih")); return AN(c.y, c.a, c.g); })() : AN(2026, 12, 9);
    const bg = saf.tarihAnahtar(tarih), G = n => saf.gunEkle(bg, n);
    const kayit = { seviye: 47, yildiz: yildizlar(46, n => (n % 7 === 0 ? 2 : n % 11 === 0 ? 1 : 3)), ses: true };
    const gunluk = {};
    [-9, -8, -7, -5, -4, -3, -2, -1].forEach(n => { gunluk[G(n)] = { yildiz: 2 + (n % 2 ? 1 : 0), ipucu: n % 3 ? 0 : 1, hamle: 20 - n, sure: 70 - n * 3, deneme: 1 }; });
    if (ekran !== "gunluk-oyna") gunluk[bg] = { yildiz: 3, ipucu: 0, hamle: 24, sure: 96, deneme: 1 };
    const sure = {}; [1260, 600, 0, 2280, 900, 1500, 720].forEach((sn, i) => { sure[G(i - 6)] = sn; });
    const veri = { v: 1, gunluk, enUzunSeri: 6, sandik: [0, 1, 2, 3], sandikBildirilen: 5,
      album: { kuslar: ["baykus", "serce", "papagan", "kugu"], meyveler: ["elma", "armut"], sekiller: ["daire", "kare", "ucgen", "yildiz", "altigen"] },
      setOdul: ["sekiller"], rozet: { "ck-ilk": G(-60), "ck-bolum10": G(-50), "ck-gunluk1": G(-30), "ck-seri3": G(-1), "ck-sandik1": G(-40), "ck-set1": G(-20), "ck-uc10": G(-45), "ck-kart3": G(-5), "ck-ipucusuz10": G(-35) },
      sayac: { bolum: 46, ipucusuz: 31, ucYildiz: 30, gunluk: 12, oyun: 70 },
      sus: { acik: ["silindir", "gunes", "kurdele"], takili: { bas: "silindir", boyun: "kurdele" }, harcanan: 33 }, bolgeOdul: [0, 1],
      kart: { sira: { g: G(-40), d: true }, renk: { g: G(-12), d: false }, denge: { g: G(-3), d: false } },
      beceri: { mantik: 140, planlama: 96, uzamsal: 120, oruntu: 70, sabir: 160 }, enYuksek: 46,
      yeni: { oge: ["kugu"], rozet: ["ck-seri3"] }, ayar: { buyukYazi: false, yuksekKarsitlik: false, renkKoru: false, azHareket: false, ses: true, mola: 30 }, sure };
    const depo = C.bellekDepo(Object.assign({}, KORUNAN, { "ornek-cekim-v1": JSON.stringify(veri) }));
    const sekilCiz = (c, w, h, o, acik) => {
      c.fillStyle = acik ? { daire: "#ff7a7a", kare: "#5ab0ff", ucgen: "#62c46b", yildiz: "#ffc83d", kalp: "#ff8fc7", altigen: "#a98bff" }[o.id] : "#000";
      c.beginPath();
      const m = w / 2, r = w * .36;
      if (o.id === "daire") c.arc(m, m, r, 0, 7);
      else if (o.id === "kare") c.rect(m - r * .85, m - r * .85, r * 1.7, r * 1.7);
      else if (o.id === "ucgen") { c.moveTo(m, m - r); c.lineTo(m + r, m + r * .8); c.lineTo(m - r, m + r * .8); }
      else if (o.id === "yildiz" || o.id === "kalp") { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(m + Math.cos(a) * rr, m + Math.sin(a) * rr); } }
      else for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); }
      c.closePath(); c.fill();
    };
    C.kur({
      oyun: "ornek", ad: ML("Örnek Oyun", "Sample Game", "Beispielspiel", "لعبة تجريبية"), simge: "🦉",
      dil: () => dil, t: () => null, tarih: () => tarih, depo, baglanti: false, zamanlayici: true, otomatikBildir: false,
      ilerleme: () => ({ seviye: kayit.seviye, yildizlar: kayit.yildiz }),
      odul: () => {}, bolumAc: () => {}, gunlukBaslat: () => {},
      odulTurleri: { ipucu: { simge: "💡", ad: ML("ipucu", "hints", "Tipps", "تلميحات") } },
      sesAyari: { oku: () => kayit.ses, yaz: b => { kayit.ses = b; } },
      bolgeler: [
        { ad: ML("Çiçekli Çayır", "Flower Meadow", "Blumenwiese", "مرج الزهور"), simge: "🌼", renk: "#7cc96b", zemin: "#e3f7c8", odul: { tur: "ipucu", miktar: 3 },
          sahne: (c, w, h, t) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#bfe8ff"); g.addColorStop(1, "#8fd27a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
            for (let i = 0; i < 12; i++) { const x = (i * 53) % w, y = h * .62 + (i % 3) * 14, s = Math.sin(t * 2 + i) * 2; c.fillStyle = ["#ff8fb1", "#fff176", "#ffffff"][i % 3]; c.beginPath(); c.arc(x + 12, y + s, 7, 0, 7); c.fill(); c.fillStyle = "#f6a623"; c.beginPath(); c.arc(x + 12, y + s, 2.5, 0, 7); c.fill(); }
            c.font = "44px 'Segoe UI Emoji'"; c.textAlign = "center"; c.fillText("🦉", w / 2, h * .45 + Math.sin(t * 2) * 3); } },
        { ad: ML("Fısıltı Ormanı", "Whisper Forest", "Flüsterwald", "غابة الهمس"), simge: "🌲", renk: "#3fa36b", zemin: "#cdeedb", odul: { tur: "ipucu", miktar: 3 } },
        { ad: ML("Bulut Dağı", "Cloud Mountain", "Wolkenberg", "جبل الغيوم"), simge: "⛰️", renk: "#8d9be8", zemin: "#e2e6ff", odul: { tur: "ipucu", miktar: 4 } },
        { ad: ML("Mercan Koyu", "Coral Bay", "Korallenbucht", "خليج المرجان"), simge: "🐚", renk: "#ff9a8b", zemin: "#ffe3dc", odul: { tur: "ipucu", miktar: 4 } }],
      sandik: { odul: i => ({ tur: "ipucu", miktar: 1 + (i % 3) }) },
      album: { setler: [
        { id: "kuslar", ad: ML("Kuşlar", "Birds", "Vögel", "الطيور"), simge: "🐦", odul: { tur: "ipucu", miktar: 5 }, ogeler: [
          { id: "baykus", ad: ML("Baykuş", "Owl", "Eule", "بومة"), emoji: "🦉" }, { id: "serce", ad: ML("Serçe", "Sparrow", "Spatz", "عصفور"), emoji: "🐦" },
          { id: "papagan", ad: ML("Papağan", "Parrot", "Papagei", "ببغاء"), emoji: "🦜" }, { id: "kugu", ad: ML("Kuğu", "Swan", "Schwan", "بجعة"), emoji: "🦢" },
          { id: "flamingo", ad: ML("Flamingo", "Flamingo", "Flamingo", "فلامنغو"), emoji: "🦩" }, { id: "penguen", ad: ML("Penguen", "Penguin", "Pinguin", "بطريق"), emoji: "🐧" }] },
        { id: "meyveler", ad: ML("Meyveler", "Fruits", "Obst", "الفواكه"), simge: "🍎", odul: { sus: "cicek" }, ogeler: [
          { id: "elma", ad: ML("Elma", "Apple", "Apfel", "تفاحة"), emoji: "🍎" }, { id: "armut", ad: ML("Armut", "Pear", "Birne", "كمثرى"), emoji: "🍐" },
          { id: "portakal", ad: ML("Portakal", "Orange", "Orange", "برتقالة"), emoji: "🍊" }, { id: "limon", ad: ML("Limon", "Lemon", "Zitrone", "ليمونة"), emoji: "🍋" },
          { id: "karpuz", ad: ML("Karpuz", "Watermelon", "Wassermelone", "بطيخة"), emoji: "🍉" }, { id: "uzum", ad: ML("Üzüm", "Grapes", "Weintrauben", "عنب"), emoji: "🍇" }] },
        { id: "sekiller", ad: ML("Şekiller", "Shapes", "Formen", "الأشكال"), simge: "🔷", odul: { tur: "ipucu", miktar: 2 }, ogeler: [
          { id: "daire", ad: ML("Daire", "Circle", "Kreis", "دائرة"), ciz: sekilCiz }, { id: "kare", ad: ML("Kare", "Square", "Quadrat", "مربع"), ciz: sekilCiz },
          { id: "ucgen", ad: ML("Üçgen", "Triangle", "Dreieck", "مثلث"), ciz: sekilCiz }, { id: "yildiz", ad: ML("Yıldız", "Star", "Stern", "نجمة"), ciz: sekilCiz },
          { id: "altigen", ad: ML("Altıgen", "Hexagon", "Sechseck", "سداسي"), ciz: sekilCiz }] }] },
      rozetler: [{ id: "ornek-yildiz100", simge: "💯", ad: ML("100 yıldız topla", "Collect 100 stars", "Sammle 100 Sterne", "اجمع 100 نجمة"), kosul: d => d.toplamYildiz >= 100, ilerleme: d => [Math.min(100, d.toplamYildiz), 100] }],
      yuvalar: [{ id: "bas", ad: ML("Şapkalar", "Hats", "Hüte", "القبعات"), konum: "bas" }, { id: "yuz", ad: ML("Gözlükler", "Glasses", "Brillen", "النظارات"), konum: "yuz" },
        { id: "boyun", ad: ML("Fular ve kurdeleler", "Scarves and bows", "Halstücher und Schleifen", "الأوشحة والفيونكات"), konum: "boyun" }, { id: "el", ad: ML("Oyuncaklar", "Toys", "Spielzeug", "الألعاب"), konum: "el" }],
      susler: [
        { id: "silindir", yuva: "bas", ad: ML("Silindir şapka", "Top hat", "Zylinder", "قبعة طويلة"), emoji: "🎩", fiyat: 10 },
        { id: "tac", yuva: "bas", ad: ML("Taç", "Crown", "Krone", "تاج"), emoji: "👑", fiyat: 120 },
        { id: "kep", yuva: "bas", ad: ML("Kep", "Cap", "Schirmmütze", "قبعة رياضية"), emoji: "🧢", fiyat: 0 },
        { id: "gunes", yuva: "yuz", ad: ML("Güneş gözlüğü", "Sunglasses", "Sonnenbrille", "نظارة شمسية"), emoji: "🕶️", fiyat: 15 },
        { id: "okuma", yuva: "yuz", ad: ML("Okuma gözlüğü", "Reading glasses", "Lesebrille", "نظارة قراءة"), emoji: "👓", fiyat: 5 },
        { id: "kurdele", yuva: "boyun", ad: ML("Kurdele", "Bow", "Schleife", "فيونكة"), emoji: "🎀", fiyat: 8 },
        { id: "atki", yuva: "boyun", ad: ML("Atkı", "Scarf", "Schal", "وشاح"), emoji: "🧣", fiyat: 12 },
        { id: "balon", yuva: "el", ad: ML("Balon", "Balloon", "Luftballon", "بالون"), emoji: "🎈", fiyat: 6 },
        { id: "cicek", yuva: "el", ad: ML("Ayçiçeği", "Sunflower", "Sonnenblume", "عباد الشمس"), emoji: "🌻", fiyat: 200 }],
      maskot: { ad: ML("Pıtır", "Pitir", "Pitir", "بيتير") },
      bilgiKartlari: [
        { id: "sira", mekanik: "sira", simge: "🔢", beceri: "mantik", baslik: ML("Sıralama", "Ordering", "Reihenfolge", "الترتيب"),
          metin: ML("Sayıları küçükten büyüğe dizmek, neyin önce geldiğini bulmaktır.", "Putting numbers from small to big shows what comes first.", "Wenn wir Zahlen von klein nach groß ordnen, sehen wir, was zuerst kommt.", "ترتيب الأعداد من الصغير إلى الكبير يُظهر ما يأتي أولًا."),
          hayat: ML("Sınıfta boy sırasına girerken sıralama yaparsın.", "You order things when you line up by height.", "Du ordnest, wenn ihr euch nach Größe aufstellt.", "أنت ترتّب عندما تقف في صف حسب الطول."),
          soru: { metin: ML("Hangisi en küçük?", "Which one is the smallest?", "Welche Zahl ist am kleinsten?", "أيّها الأصغر؟"), secenekler: ["7", "2", "5"], dogru: 1 } },
        { id: "renk", mekanik: "renk", simge: "🎨", beceri: "oruntu", baslik: ML("Renk eşleştirme", "Color matching", "Farben zuordnen", "مطابقة الألوان"),
          metin: ML("Aynı renkleri bulmak, gözünü dikkatli kullanmaktır.", "Finding the same colors trains your eyes.", "Gleiche Farben zu finden trainiert deine Augen.", "إيجاد الألوان المتشابهة يدرّب عينيك."),
          hayat: ML("Çoraplarını eşlerken renkleri eşleştirirsin.", "You match colors when you pair your socks.", "Du ordnest Farben zu, wenn du Socken sortierst.", "أنت تطابق الألوان عندما ترتّب جواربك."),
          soru: { metin: ML("Kırmızı ile hangisi aynı renk?", "Which one is red too?", "Was ist auch rot?", "أيّها أحمر أيضًا؟"), secenekler: [ML("Domates", "Tomato", "Tomate", "طماطم"), ML("Muz", "Banana", "Banane", "موز"), ML("Yaprak", "Leaf", "Blatt", "ورقة")], dogru: 0 } },
        { id: "denge", mekanik: "denge", simge: "⚖️", beceri: "planlama", baslik: ML("Denge", "Balance", "Gleichgewicht", "التوازن"),
          metin: ML("Terazinin iki yanı eşit ağırlıktaysa terazi düz durur. Bir yana fazla yük koyarsan o yan aşağı iner.", "If both sides of a scale weigh the same, it stays level. Add more to one side and that side goes down.", "Wenn beide Seiten einer Waage gleich schwer sind, bleibt sie gerade. Legst du auf eine Seite mehr, sinkt diese Seite nach unten.", "إذا كان وزن جانبي الميزان متساويًا يبقى مستويًا. وإذا وضعت حملًا أكبر في جانب نزل ذلك الجانب."),
          hayat: ML("Tahterevallide arkadaşınla dengede kalırsın.", "On a seesaw you balance with a friend.", "Auf der Wippe haltet ihr zusammen das Gleichgewicht.", "على الأرجوحة المتوازنة تتوازن مع صديقك."),
          soru: { metin: ML("Terazinin bir yanında 3 elma, öbür yanında 1 elma var. Hangi yan aşağı iner?", "One side has 3 apples, the other has 1. Which side goes down?", "Auf einer Seite liegen 3 Äpfel, auf der anderen 1 Apfel. Welche Seite sinkt?", "في جانب 3 تفاحات وفي الآخر تفاحة واحدة. أيّ جانب ينزل؟"),
            secenekler: [ML("3 elmalı yan", "The side with 3 apples", "Die Seite mit 3 Äpfeln", "جانب التفاحات الثلاث"), ML("1 elmalı yan", "The side with 1 apple", "Die Seite mit 1 Apfel", "جانب التفاحة الواحدة"), ML("İkisi de düz kalır", "Both stay level", "Beide bleiben gerade", "يبقيان مستويين")], dogru: 0 } },
        { id: "gizli", mekanik: "gizli", simge: "🕵️", beceri: "uzamsal", baslik: ML("Gizli yol", "Hidden path", "Geheimer Weg", "الطريق الخفي"), metin: ML("Görünmeyen yolu ipuçlarıyla buluruz.", "We find a hidden path with clues.", "Einen versteckten Weg finden wir mit Hinweisen.", "نجد الطريق الخفي بالأدلة.") }],
    });
    C.yenile();   // tohumlu veriyle rozetleri tutarlı hale getir
    if (P.get("buyuk") === "1") C.ayarla("buyukYazi", true);
    if (P.get("karsitlik") === "1") C.ayarla("yuksekKarsitlik", true);
    if (P.get("az") === "1") C.ayarla("azHareket", true);
    document.getElementById("oyunAd").textContent = C.oyunMetni(ML("Örnek Oyun", "Sample Game", "Beispielspiel", "لعبة تجريبية"));
    const nav = document.getElementById("dugmeler");
    nav.textContent = "";
    ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ayarlar", "ogretmen"].forEach(e => nav.append(C.dugme(e)));
    const tahta = document.getElementById("tahta");
    if (!tahta.children.length) for (let i = 0; i < 25; i++) tahta.append(document.createElement("i"));
    const ac = {
      giris: () => {}, gunluk: () => C.ac("gunluk"), "gunluk-oyna": () => C.ac("gunluk"), harita: () => C.ac("harita"), album: () => C.ac("album"),
      rozetler: () => C.ac("rozetler"), susler: () => C.ac("susler"), bilgi: () => C.ac("bilgi"), kart: () => C.kartGoster("denge"), sandik: () => C.ac("sandik"),
      kapi: () => C.ac("ogretmen"), ogretmen: () => { C.ac("ogretmen"); C._test.ogretmenAc(); }, ayarlar: () => C.ac("ayarlar"), mola: () => C.ac("mola"),
      kutla: () => C.kutla({ tur: "bolge", buyuk: true, i: 1, simge: "🌲", baslik: C.metin("bolgeTamam"), metin: C.bolgeBilgi(1).ad, odul: [{ simge: "💡", metin: "+3 " + C.oyunMetni(ML("ipucu", "hints", "Tipps", "تلميحات")) }] }),
      toast: () => C.bildir({ tur: "rozet", simge: "🔥", baslik: C.metin("yeniRozet"), metin: C.metin("rSeri", { n: 7 }) }),
    };
    (ac[ekran] || ac.giris)();
    if (koyu) setTimeout(() => dogrulaKoyu(), 50);
    window.DEMO = { hazir: true, ekran, dil, koyu };
  }
  function dogrulaKoyu() { const k = document.querySelector(".ck-kok"); if (k) window.DEMO.koyuAlgi = k.classList.contains("ck-koyu"); }

  calistir();
})();
