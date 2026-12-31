"use strict";
// Üç Saniye · mantık testleri. Tarayıcıda çalışır; sonuç window.SONUC içinde (JSON), özet #c içinde.
(function () {
  const M = window.UC, hatalar = [], sayac = {}; let kontrol = 0;
  function dogru(kosul, ad) { kontrol++; if (!kosul) { hatalar.push(ad); } }
  function esit(a, b, ad) { dogru(JSON.stringify(a) === JSON.stringify(b), ad + " (beklenen " + JSON.stringify(b) + ", gelen " + JSON.stringify(a) + ")"); }
  const BAGIMSIZ = (kur, kutular) => {          // mantik.js'ten bağımsız yazılmış ikinci hesap
    const gecenler = [];
    kutular.forEach((k, i) => {
      let ok = true;
      for (const r of kur) {
        if (r.t === "banRenk" && k.r === r.v) ok = false;
        if (r.t === "banSekil" && k.s === r.v) ok = false;
        if (r.t === "cift" && k.n % 2 === 1) ok = false;
        if (r.t === "tek" && k.n % 2 === 0) ok = false;
      }
      if (ok) gecenler.push(i);
    });
    const buyuk = kur.some(r => r.t === "enBuyuk"), kucuk = kur.some(r => r.t === "enKucuk");
    if (!gecenler.length) return [];
    if (!buyuk && !kucuk) return gecenler;
    let hedef = buyuk ? -1 : 99; for (const i of gecenler) hedef = buyuk ? Math.max(hedef, kutular[i].n) : Math.min(hedef, kutular[i].n);
    return gecenler.filter(i => kutular[i].n === hedef);
  };

  // 1) kural kümeleri
  let toplamKural = 0, enAz = 99, enCok = 0, sirasiHata = 0;
  const ilkTurler = {};
  for (let s = 1; s <= 4000; s++) {
    const kur = M.kuralKumesiUret(s * 7919);
    dogru(M.tutarli(kur), "kural kümesi tutarsız tohum " + s);
    dogru(kur.length >= 7 && kur.length <= 8, "kural sayısı " + kur.length + " tohum " + s);
    toplamKural += kur.length; enAz = Math.min(enAz, kur.length); enCok = Math.max(enCok, kur.length);
    dogru(kur[0].t === "banRenk" || kur[0].t === "banSekil", "ilk kural basit yasak değil tohum " + s);
    ilkTurler[kur[0].t] = 1;
    for (let k = 1; k <= kur.length; k++) dogru(M.tutarli(kur.slice(0, k)), "önek tutarsız " + s + "/" + k);
    esit(M.kuralKumesiUret(s * 7919), kur, "kural kümesi belirlenimci");
    // aynı tohum aynı; ayna ve atla var mı
    if (!kur.some(r => r.t === "ayna")) sirasiHata++;
  }
  dogru(sirasiHata === 0, "ayna kuralı eksik küme sayısı " + sirasiHata);
  dogru(ilkTurler.banRenk && ilkTurler.banSekil, "ilk kural çeşitliliği");

  // 2) her önek kural kümesi için turlar: çözülebilir, tek doğru, bağımsız hesapla aynı
  const t0 = M.istatistik.geriDonus; let turSayisi = 0, atlaTur = 0, sifirGec = 0;
  for (let s = 1; s <= 300; s++) {
    const kur = M.kuralKumesiUret(s * 104729);
    for (let k = 1; k <= kur.length; k++) {
      const alt = kur.slice(0, k);
      for (const n of [4, 6]) for (let rn = 1; rn <= 12; rn++) {
        const t = M.turUret(alt, s, rn * 31 + k, n); turSayisi++;
        dogru(M.dogrula(alt, t, n), "tur doğrulanamadı " + s + "/" + k + "/" + rn);
        const b = BAGIMSIZ(alt, t.kutular);
        if (t.dogru === -1) { atlaTur++; dogru(b.length === 0 && alt.some(r => r.t === "atla"), "atla turu hatalı " + s + "/" + k); }
        else { dogru(b.length === 1 && b[0] === t.dogru, "bağımsız hesap uyuşmadı " + s + "/" + k + "/" + rn + " " + JSON.stringify(b)); }
        dogru(t.kutular.length === n && t.cols === (n === 4 ? 2 : 3), "kutu/sütun sayısı");
        dogru(!(alt.every(r => r.t !== "atla") && t.dogru === -1), "atla kuralsız atla turu");
        // belirlenimci
        esit(M.turUret(alt, s, rn * 31 + k, n), t, "tur belirlenimci");
      }
    }
  }
  dogru(M.istatistik.geriDonus === t0, "yedek tur kullanıldı: " + (M.istatistik.geriDonus - t0) + " kez");
  dogru(atlaTur > 0, "hiç atla turu üretilmedi");
  // seçici kural gerçekten iş görmeli: filtreden geçen kutu sayısı >= 2 olan tur oranı yüksek olmalı
  {
    let secKur = 0, secIsli = 0;
    for (let s = 1; s <= 200; s++) {
      const kur = M.kuralKumesiUret(s * 6151), alt = kur.slice(0, kur.findIndex(r => r.t === "enBuyuk" || r.t === "enKucuk") + 1);
      if (alt.length === 0 || !alt.some(r => r.t === "enBuyuk" || r.t === "enKucuk")) continue;
      for (let rn = 1; rn <= 20; rn++) { const t = M.turUret(alt, s, rn, 4); if (t.dogru === -1) continue; secKur++; if (t.kutular.filter(k => M.gecerli(alt, k)).length >= 2) secIsli++; }
    }
    dogru(secKur > 500 && secIsli / secKur > 0.3, "seçici kural çoğu turda işe yaramıyor: " + secIsli + "/" + secKur);
    sayac.secici = secIsli + "/" + secKur;
  }
  sayac.turSayisi = turSayisi; sayac.atlaTur = atlaTur;

  // 3) ayna eşlemesi: involüsyon ve geçişli
  for (const n of [4, 6]) { const g = new Set(); for (let i = 0; i < n; i++) { const a = M.aynaKonum(i, n); g.add(a); dogru(M.aynaKonum(a, n) === i, "ayna involüsyon " + n + "/" + i); dogru(Math.floor(a / M.sutunSayisi(n)) === Math.floor(i / M.sutunSayisi(n)), "ayna aynı satır"); } dogru(g.size === n, "ayna eşleme birebir"); }
  esit([0, 1, 2, 3].map(i => M.aynaKonum(i, 4)), [1, 0, 3, 2], "2x2 ayna");
  esit([0, 1, 2, 3, 4, 5].map(i => M.aynaKonum(i, 6)), [2, 1, 0, 5, 4, 3], "3x2 ayna");

  // 4) beklenen girdi ve cevaplama
  {
    const kur = [{ t: "banRenk", v: 0 }, { t: "ayna" }];
    const k = M.yeniKosu("serbest", 5); k.kur = kur; k.aktif = kur; k.tur = { kutular: [{ r: 1, s: 0, n: 3 }, { r: 0, s: 1, n: 4 }, { r: 0, s: 2, n: 5 }, { r: 0, s: 3, n: 6 }], dogru: 0, cols: 2 };
    esit(M.beklenen(k), { tip: "kutu", i: 1 }, "ayna ile beklenen konum");
    const o = M.cevapla(k, { tip: "kutu", i: 0 }, 1.5);
    dogru(!o.ok && k.can === 2 && k.seri === 0, "yanlış cevap can götürmeli");
  }
  {
    const k = M.yeniKosu("serbest", 9); let hata = 0;
    while (!k.bitti) { const o = M.cevapla(k, null, 0); dogru(o.zamanAsimi && !o.ok, "zaman aşımı yanlıştır"); if (++hata > 10) break; }
    dogru(k.bitti && k.can === 0 && hata === 3, "3 can sonra bitmeli");
    let atti = false; try { M.cevapla(k, null, 0); } catch (e) { atti = true; } dogru(atti, "biten koşuya cevap reddedilmeli");
  }
  {
    const k = M.yeniKosu("serbest", 11); let beklenenPuan = 0;
    for (let i = 0; i < 12; i++) { const s = k.seri, sure = k.sure, o = M.cevapla(k, M.beklenen(k), sure / 2); dogru(o.ok, "doğru cevap"); beklenenPuan += (10 + Math.round(2.5)) * M.carpan(s); }
    dogru(k.puan === beklenenPuan, "puan toplamı " + k.puan + " ≠ " + beklenenPuan);
    dogru(k.seri === 12 && k.enSeri === 12 && k.can === 3, "seri/can");
  }

  // 5) puan ve tempo uç değerleri
  esit([0, 4, 5, 9, 10, 24, 25, 100, -3].map(M.carpan), [1, 1, 2, 2, 3, 5, 5, 5, 1], "çarpan");
  esit(M.puanHesapla(0, 0, 3), 10, "kalan 0 → 10 puan"); esit(M.puanHesapla(0, 3, 3), 15, "tam hız → 15"); esit(M.puanHesapla(0, 99, 3), 15, "taşan kalan kırpılır"); esit(M.puanHesapla(0, -1, 3), 10, "negatif kalan"); esit(M.puanHesapla(25, 3, 3), 75, "x5 çarpan"); esit(M.puanHesapla(0, 1, 0), 10, "sure 0");
  esit(M.turSuresi(1), 3, "ilk tur 3 sn"); esit(M.turSuresi(10), 3, "10. tur 3 sn"); esit(M.turSuresi(11), 2.95, "11. tur"); esit(M.turSuresi(50), 1, "50. tur 1 sn"); esit(M.turSuresi(5000), 1, "taban 1 sn");
  let eski = 99; for (let rn = 1; rn < 200; rn++) { const s = M.turSuresi(rn); dogru(s <= eski && s >= 1, "süre azalan olmalı"); eski = s; }
  esit([1, 5, 6, 10, 11, 36, 500].map(rn => M.kuralSayisi(rn, 8)), [1, 1, 2, 2, 3, 8, 8], "kural sayısı eğrisi");
  esit([1, 15, 16, 99].map(M.kutuSayisi), [4, 4, 6, 6], "kutu sayısı");

  // 6) tarih ve seri
  esit(M.haftaKodu(new Date(2026, 11, 15)), "2026-W51", "hafta 2026-12-15");
  esit(M.haftaKodu(new Date(2027, 0, 1)), "2026-W53", "hafta 2027-01-01"); esit(M.haftaKodu(new Date(2024, 11, 30)), "2025-W01", "hafta 2024-12-30"); esit(M.haftaKodu(new Date(2026, 0, 1)), "2026-W01", "hafta 2026-01-01");
  esit(M.gunKodu(new Date(2026, 0, 5)), "2026-01-05", "gün kodu");
  esit(M.gunFarki("2026-02-28", "2026-03-01"), 1, "şubat sonu"); esit(M.gunFarki("2028-02-28", "2028-03-01"), 2, "artık yıl"); esit(M.gunFarki("2026-12-31", "2027-01-01"), 1, "yıl sonu"); dogru(Number.isNaN(M.gunFarki("x", "2026-01-01")), "bozuk gün NaN"); dogru(Number.isNaN(M.gunFarki("2026-02-30", "2026-03-01")), "geçersiz tarih");
  esit(M.seriGuncelle({ n: 0, son: "" }, "2026-05-01"), { n: 1, son: "2026-05-01" }, "ilk seri");
  esit(M.seriGuncelle({ n: 3, son: "2026-05-01" }, "2026-05-01"), { n: 3, son: "2026-05-01" }, "aynı gün");
  esit(M.seriGuncelle({ n: 3, son: "2026-05-01" }, "2026-05-02"), { n: 4, son: "2026-05-02" }, "ertesi gün");
  esit(M.seriGuncelle({ n: 3, son: "2026-05-01" }, "2026-05-04"), { n: 1, son: "2026-05-04" }, "kaçırılan gün");
  esit(M.seriGuncelle({ n: 3, son: "2026-05-10" }, "2026-05-01"), { n: 3, son: "2026-05-10" }, "saat geri");
  esit(M.seriGuncelle(null, "2026-05-01"), { n: 1, son: "2026-05-01" }, "null seri");
  dogru(M.gunTohum("2026-12-15") === 20261215 && M.gunTohum("bozuk") === 20000101, "gün tohumu");
  // hafta listesi
  { let h = { id: "", liste: [] }; for (let i = 1; i <= 8; i++) h = M.haftaEkle(h, "2026-W51", { p: i * 10, mod: "serbest", tur: i, g: "2026-12-15" });
    esit(h.liste.map(e => e.p), [80, 70, 60, 50, 40], "hafta ilk 5"); h = M.haftaEkle(h, "2026-W52", { p: 5, mod: "serbest", tur: 1, g: "2026-12-22" }); esit(h.liste.map(e => e.p), [5], "yeni hafta sıfırlar"); h = M.haftaEkle(h, "2026-W52", { p: 0, mod: "serbest", tur: 1, g: "x" }); esit(h.liste.length, 1, "0 puan listeye girmez"); }

  // 7) kayıt dayanıklılığı
  const kotu = [null, undefined, "abc", 42, [], {}, { en: "x" }, { en: NaN, ay: null, ist: [] }, { en: 1e30 }, { en: -5 }, { seri: { n: "9", son: "yarın" } }, { hafta: { id: "2026-W51", liste: "dizi değil" } },
    { hafta: { id: "2026-W51", liste: [null, 5, { p: "9" }, { p: 1e99 }] } }, { rozet: { ilk: 1, sahte: 1, p100: "evet" } }, { ay: { tema: "neon", dil: "fr", az: 9, ses: "x" }, en: 10 },
    JSON.parse('{"__proto__":{"en":999},"en":5}'), { ist: { kosu: -1, toplam: "bin" } }, { enGun: { g: "2026-13-45", p: 7 } }];
  for (let i = 0; i < kotu.length; i++) {
    let v, atti = false; try { v = M.kayitTemizle(kotu[i]); } catch (e) { atti = true; }
    dogru(!atti, "kayıt temizleme hata fırlattı #" + i); if (atti) continue;
    const s = JSON.stringify(v); esit(JSON.stringify(M.kayitTemizle(JSON.parse(s))), s, "temizleme kararlı #" + i);
    dogru(Number.isInteger(v.en) && v.en >= 0 && v.en <= 999999999, "en alanı #" + i);
    dogru(["gece", "neon", "gunbatimi"].includes(v.ay.tema) && [0, 1, 2].includes(v.ay.az) && ["", "tr", "en"].includes(v.ay.dil), "ayar alanları #" + i);
    dogru(Object.keys(v.rozet).every(id => M.ROZETLER.includes(id)), "bilinmeyen rozet #" + i);
    dogru(v.hafta.liste.length <= 5 && v.hafta.liste.every(e => e.p > 0 && e.p <= 999999999), "hafta listesi #" + i);
    dogru(({}).en === undefined, "prototip kirlenmedi #" + i);
  }
  dogru(M.kayitTemizle({ ay: { tema: "neon" }, en: 10 }).ay.tema === "gece", "kilitli tema seçili kalamaz");
  dogru(M.kayitTemizle({ ay: { tema: "neon" }, en: 400 }).ay.tema === "neon", "açılan tema korunur");
  dogru(M.kayitTemizle({ seri: { n: 5, son: "" } }).seri.n === 0, "tarihsiz seri sıfır");
  const atan = { getItem() { throw new Error("erişim yok"); }, setItem() { throw new Error("dolu"); } };
  dogru(M.kayitYukle(atan, "x").en === 0, "depo hata fırlatınca varsayılan"); dogru(M.kayitSakla(atan, "x", {}) === false, "saklama hatası yutulur");
  dogru(M.kayitYukle({ getItem() { return "{bozuk json"; } }, "x").v === 1, "bozuk JSON → varsayılan");
  { const d = {}; const depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; const k0 = M.varsayilanKayit(); k0.en = 123; M.kayitSakla(depo, "a", k0); dogru(M.kayitYukle(depo, "a").en === 123, "kaydet-yükle gidiş dönüş"); }

  // 8) koşu bitişi, rekor, rozet, seri
  {
    let kayit = M.varsayilanKayit();
    const k = M.yeniKosu("gunluk", 20261215); for (let i = 0; i < 16; i++) M.cevapla(k, M.beklenen(k), 1);
    k.can = 0; k.bitti = true;
    const r = M.kosuBitir(kayit, k, "2026-12-15", "2026-W51");
    dogru(r.rekor && r.kayit.en === k.puan, "rekor kaydı"); dogru(r.kayit.seri.n === 1, "günlük seri başladı"); dogru(r.kayit.enGun.p === k.puan && r.kayit.enGun.g === "2026-12-15", "günün rekoru");
    dogru(r.yeniRozet.includes("ilk") && r.yeniRozet.includes("gunluk1") && r.yeniRozet.includes("kusursuz") && r.yeniRozet.includes("tur10"), "rozetler " + r.yeniRozet.join(","));
    dogru(r.kayit.hafta.liste.length === 1 && r.kayit.hafta.id === "2026-W51", "hafta listesi");
    const r2 = M.kosuBitir(r.kayit, k, "2026-12-16", "2026-W51"); dogru(r2.kayit.seri.n === 2 && !r2.rekor && r2.yeniRozet.length === 0 || r2.yeniRozet.every(id => !r.kayit.rozet[id]), "ikinci gün seri 2, rozet tekrar verilmez");
    dogru(r2.kayit.ist.kosu === 2 && r2.kayit.hafta.liste.length === 2, "istatistik toplamı");
    const s = M.kosuBitir(kayit, Object.assign({}, k, { mod: "serbest" }), "2026-12-15", "2026-W51"); dogru(s.kayit.seri.n === 0 && s.kayit.ist.gunlukKosu === 0, "serbest oyun seriyi etkilemez");
    const sifir = Object.assign({}, k, { puan: 0, mod: "serbest" }); dogru(M.kosuBitir(kayit, sifir, "2026-12-15", "2026-W51").rekor === false, "0 puan rekor sayılmaz");
    dogru(JSON.stringify(kayit) === JSON.stringify(M.varsayilanKayit()), "kosuBitir girdiyi değiştirmez");
  }

  // 9) bot: binlerce koşu, zorluk eğrisi
  const beceriler = { acemi: { hiz: 0.9, kural: 0.30, hata: 0.025 }, orta: { hiz: 0.6, kural: 0.20, hata: 0.015 }, usta: { hiz: 0.4, kural: 0.12, hata: 0.006 }, refleks: { hiz: 0.3, kural: 0.08, hata: 0.002 } };
  const egri = {};
  for (const ad of Object.keys(beceriler)) {
    const turlar = [], puanlar = []; let sonlandi = 0;
    for (let i = 1; i <= 1500; i++) {
      const rg = M.rng(M.karma(i, 99)), k = M.botOyna(i % 2 ? "gunluk" : "serbest", i * 3571, beceriler[ad], rg);
      dogru(k.bitti && k.can === 0, "bot koşusu bitmeli " + ad + "/" + i); if (k.bitti) sonlandi++;
      turlar.push(k.cevaplanan); puanlar.push(k.puan);
    }
    turlar.sort((a, b) => a - b); puanlar.sort((a, b) => a - b);
    const q = (d, p) => d[Math.min(d.length - 1, Math.floor(d.length * p))];
    egri[ad] = { kosu: 1500, bitenKosu: sonlandi, turMedyan: q(turlar, .5), tur10: q(turlar, .1), tur90: q(turlar, .9), puanMedyan: q(puanlar, .5), puan90: q(puanlar, .9) };
  }
  dogru(egri.acemi.turMedyan < egri.orta.turMedyan && egri.orta.turMedyan < egri.usta.turMedyan && egri.usta.turMedyan <= egri.refleks.turMedyan, "zorluk eğrisi beceriyle artmalı");
  dogru(egri.acemi.turMedyan >= 5, "acemi bile birkaç tur oynamalı (" + egri.acemi.turMedyan + ")");
  dogru(egri.refleks.turMedyan < 400, "en iyi bot bile sonsuza gitmemeli (" + egri.refleks.turMedyan + ")");

  const sonuc = { kontrol, hataSayisi: hatalar.length, hatalar: hatalar.slice(0, 25), sayac, egri, kuralSayisi: { ortalama: +(toplamKural / 4000).toFixed(2), enAz, enCok }, geriDonus: M.istatistik.geriDonus };
  window.SONUC = JSON.stringify(sonuc);
  document.getElementById("c").textContent = (hatalar.length ? "BAŞARISIZ " : "TEMİZ ") + JSON.stringify(sonuc, null, 1);
})();
