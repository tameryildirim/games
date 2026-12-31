"use strict";
// Üç Saniye · saf oyun mantığı (DOM yok, rastgelelik tohumlu). game.js ve test/test.html bunu kullanır.
// Kavramlar:
//   kutu   = {r: renk 0-4, s: şekil 0-3, n: sayı 1-9}
//   kural  = {t: tür, v: değer}  türler: banRenk, banSekil, cift, tek, enBuyuk, enKucuk, ayna, atla
//   tur    = {kutular:[kutu], dogru: doğru kutunun dizini ya da -1 (ATLA), cols}
// Doğru cevap KESİNDİR: filtre kuralları (yasaklar, çift/tek) geçenler arasından seçici kural (en büyük/en küçük) tek kutu bırakır;
// geçen yoksa doğru cevap ATLA'dır (yalnız "atla" kuralı açıkken böyle tur üretilir).
(function (kok) {
  const RENK_SAYISI = 5, SEKIL_SAYISI = 4;
  const KURAL_ARALIK = 5;      // her 5 turda yeni kural
  const CAN = 3;
  const ROZETLER = ["ilk", "p100", "p500", "p1000", "p2500", "kombo10", "kombo25", "tur10", "tur25", "tur40", "kural8", "gunluk1", "seri3", "seri7", "ayna", "atla", "kusursuz"];
  const TEMALAR = ["gece", "neon", "gunbatimi"];
  const YIL_ENCOK = 1000;
  const YILDIZ_ESIK = [0, 200, 500];   // puan eşiği: >=0 → 1 yıldız, >=200 → 2, >=500 → 3
  function yildizHesapla(puan) { return puan >= YILDIZ_ESIK[2] ? 3 : puan >= YILDIZ_ESIK[1] ? 2 : 1; }
  const TEMA_ESIK = { gece: 0, neon: 300, gunbatimi: 800 };   // en iyi puan eşiği: ilerledikçe açılır
  const istatistik = { geriDonus: 0 };                          // testler için: yedek tur kaç kez kullanıldı

  // ---------- tohumlu rastgele ----------
  function karma(a, b) {
    let h = (a ^ 0x9e3779b9) >>> 0;
    h = Math.imul(h ^ (b >>> 0), 0x85ebca6b) >>> 0; h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
    return h >>> 0;
  }
  function rng(tohum) {
    let a = tohum >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- tarih ----------
  const p2 = n => (n < 10 ? "0" : "") + n;
  function gunKodu(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
  function gunAyir(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const y = +s.slice(0, 4), m = +s.slice(5, 7), g = +s.slice(8, 10), t = new Date(Date.UTC(y, m - 1, g));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === g ? t : null;
  }
  function gunFarki(a, b) { const x = gunAyir(a), y = gunAyir(b); return x && y ? Math.round((y - x) / 86400000) : NaN; }
  function gunTohum(kod) { const t = gunAyir(kod); return t ? t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate() : 20000101; }
  function haftaKodu(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    const yil = t.getUTCFullYear(), hf = Math.ceil(((t - Date.UTC(yil, 0, 1)) / 86400000 + 1) / 7);
    return yil + "-W" + p2(hf);
  }

  // ---------- kurallar ----------
  const FILTRE = { banRenk: 1, banSekil: 1, cift: 1, tek: 1 };
  const SECICI = { enBuyuk: 1, enKucuk: 1 };
  const anahtar = k => k.t + ":" + (k.v == null ? "" : k.v);

  function tutarli(kur) {
    const gor = new Set(); let renk = 0, sekil = 0, cift = 0, tek = 0, buyuk = 0, kucuk = 0, ayna = 0, atla = 0;
    for (const k of kur) {
      if (!k || typeof k.t !== "string") return false;
      const a = anahtar(k); if (gor.has(a)) return false; gor.add(a);
      if (k.t === "banRenk") { if (!(k.v >= 0 && k.v < RENK_SAYISI)) return false; renk++; }
      else if (k.t === "banSekil") { if (!(k.v >= 0 && k.v < SEKIL_SAYISI)) return false; sekil++; }
      else if (k.t === "cift") cift++; else if (k.t === "tek") tek++;
      else if (k.t === "enBuyuk") buyuk++; else if (k.t === "enKucuk") kucuk++;
      else if (k.t === "ayna") ayna++; else if (k.t === "atla") atla++;
      else return false;
    }
    return renk <= 2 && sekil <= 2 && cift + tek <= 1 && buyuk + kucuk <= 1 && ayna <= 1 && atla <= 1;
  }

  // Kural dizisi (en çok 8): ilk kuralı hep basit bir yasak; sonrakiler kademeli zorlaşır. Aynı tohum = aynı dizi.
  function kuralKumesiUret(tohum) {
    const rg = rng(karma(tohum, 7001)), ri = m => Math.floor(rg() * m);
    const kur = [];
    const ekle = k => { const aday = kur.concat([k]); if (tutarli(aday)) { kur.push(k); return true; } return false; };
    const banRenk = () => { const kullanilan = kur.filter(k => k.t === "banRenk").map(k => k.v); for (let i = 0; i < 30; i++) { const v = ri(RENK_SAYISI); if (!kullanilan.includes(v)) return ekle({ t: "banRenk", v }); } return false; };
    const banSekil = () => { const kullanilan = kur.filter(k => k.t === "banSekil").map(k => k.v); for (let i = 0; i < 30; i++) { const v = ri(SEKIL_SAYISI); if (!kullanilan.includes(v)) return ekle({ t: "banSekil", v }); } return false; };
    const parite = () => ekle({ t: rg() < .5 ? "cift" : "tek" });
    const secici = () => ekle({ t: rg() < .5 ? "enBuyuk" : "enKucuk" });
    // kademeler: her kademeden sırayla denenir, ilk başarılı olan kuralı verir
    const kademeler = [
      [banRenk, banSekil],
      [banSekil, banRenk],
      [parite, secici],
      [secici, parite],
      [() => ekle({ t: "ayna" })],
      [banRenk, banSekil],
      [() => ekle({ t: "atla" })],
      [banSekil, banRenk]
    ];
    for (const kademe of kademeler) {
      // kademe içi sıra tohuma göre karışır (ilk kademe hariç: ilk kural renk ya da şekil yasağı)
      const sira = kademe.slice(); if (sira.length > 1 && rg() < .5) sira.reverse();
      for (const f of sira) if (f()) break;
    }
    return kur;
  }

  // ---------- doğru cevap hesabı ----------
  function gecerli(kur, k) {
    for (const r of kur) {
      if (r.t === "banRenk" && k.r === r.v) return false;
      if (r.t === "banSekil" && k.s === r.v) return false;
      if (r.t === "cift" && k.n % 2 !== 0) return false;
      if (r.t === "tek" && k.n % 2 !== 1) return false;
    }
    return true;
  }
  function dogruIndeksler(kur, kutular) {
    let idx = [];
    for (let i = 0; i < kutular.length; i++) if (gecerli(kur, kutular[i])) idx.push(i);
    const sec = kur.find(r => SECICI[r.t]);
    if (sec && idx.length) {
      const degerler = idx.map(i => kutular[i].n), m = sec.t === "enBuyuk" ? Math.max.apply(null, degerler) : Math.min.apply(null, degerler);
      idx = idx.filter(i => kutular[i].n === m);
    }
    return idx;
  }
  function sutunSayisi(n) { return n === 4 ? 2 : 3; }
  function aynaKonum(i, n) { const c = sutunSayisi(n), sat = Math.floor(i / c), sut = i % c; return sat * c + (c - 1 - sut); }
  function aktifMi(kur, tur) { return kur.some(k => k.t === tur); }

  // ---------- tur üretimi ----------
  function dogrula(kur, tur, n) {
    if (!tur || !Array.isArray(tur.kutular) || tur.kutular.length !== n) return false;
    for (const k of tur.kutular) if (!(k.r >= 0 && k.r < RENK_SAYISI && k.s >= 0 && k.s < SEKIL_SAYISI && k.n >= 1 && k.n <= 9)) return false;
    const idx = dogruIndeksler(kur, tur.kutular);
    if (tur.dogru === -1) return aktifMi(kur, "atla") && idx.length === 0;
    return idx.length === 1 && idx[0] === tur.dogru;
  }
  function turDene(kur, rg, n) {
    const ri = m => Math.floor(rg() * m);
    const atlaAcik = aktifMi(kur, "atla"), sifir = atlaAcik && rg() < .25, sec = kur.find(r => SECICI[r.t]);
    const rastgele = () => ({ r: ri(RENK_SAYISI), s: ri(SEKIL_SAYISI), n: 1 + ri(9) });
    const al = (gecenMi, ek) => { for (let i = 0; i < 80; i++) { const k = rastgele(); if (gecerli(kur, k) === gecenMi && (!ek || ek(k))) return k; } return null; };
    const kutular = []; let hedef = null;
    if (!sifir) { hedef = al(true); if (!hedef) return null; kutular.push(hedef); }
    while (kutular.length < n) {
      let k = null;
      if (!sifir && sec && rg() < .5) k = al(true, c => (sec.t === "enBuyuk" ? c.n < hedef.n : c.n > hedef.n));   // geçen ama daha "kötü" sayılı kutu
      if (!k) k = al(false);
      if (!k) return null;
      kutular.push(k);
    }
    for (let i = kutular.length - 1; i > 0; i--) { const j = ri(i + 1); const x = kutular[i]; kutular[i] = kutular[j]; kutular[j] = x; }
    return { kutular, dogru: sifir ? -1 : kutular.indexOf(hedef), cols: sutunSayisi(n) };
  }
  function yedekTur(kur, n) {   // yalnızca tutarsız/uç durumlarda: tarama ile geçen ve geçmeyen kutuyu bulur
    istatistik.geriDonus++;
    let gec = null; const gecmez = [];
    for (let r = 0; r < RENK_SAYISI; r++) for (let s = 0; s < SEKIL_SAYISI; s++) for (let v = 1; v <= 9; v++) {
      const k = { r, s, n: v };
      if (gecerli(kur, k)) { if (!gec) gec = k; } else if (gecmez.length < n) gecmez.push(k);
    }
    if (aktifMi(kur, "atla") && gecmez.length >= n) return { kutular: gecmez.slice(0, n), dogru: -1, cols: sutunSayisi(n) };
    if (!gec) throw new Error("kural kümesi çözümsüz");
    const kutular = [gec];
    for (let i = 0; kutular.length < n; i++) kutular.push(gecmez.length ? gecmez[i % gecmez.length] : gec);
    return { kutular, dogru: 0, cols: sutunSayisi(n) };
  }
  function turUret(kur, tohum, rn, n) {
    for (let d = 0; d < 400; d++) {
      const rg = rng(karma(karma(tohum, rn), d + 1)), t = turDene(kur, rg, n);
      if (t && dogrula(kur, t, n)) return t;
    }
    return yedekTur(kur, n);
  }

  // ---------- tempo ----------
  function kuralSayisi(rn, toplam) { return Math.max(1, Math.min(toplam, 1 + Math.floor((rn - 1) / KURAL_ARALIK))); }
  function turSuresi(rn) { return rn <= 10 ? 3 : Math.max(1, Math.round((3 - 0.05 * (rn - 10)) * 100) / 100); }
  function kutuSayisi(rn) { return rn <= 15 ? 4 : 6; }

  // ---------- puan ----------
  function carpan(seri) { return 1 + Math.min(4, Math.floor(Math.max(0, seri) / 5)); }
  function puanHesapla(seri, kalan, sure) {
    const oran = sure > 0 ? Math.max(0, Math.min(1, kalan / sure)) : 0;
    return (10 + Math.round(5 * oran)) * carpan(seri);
  }

  // ---------- koşu (bir oyun) ----------
  function yeniKosu(mod, tohum) {
    const kur = kuralKumesiUret(tohum);
    const k = { mod, tohum, kur, rn: 1, can: CAN, puan: 0, seri: 0, enSeri: 0, dogru: 0, yanlis: 0, cevaplanan: 0, aynaDogru: 0, atlaDogru: 0, bitti: false, tur: null, aktif: [], sure: 3, yeniKural: null, sonuc: null };
    turBaslat(k);
    return k;
  }
  function turBaslat(k) {
    const sayiOnce = k.rn <= 1 ? 0 : kuralSayisi(k.rn - 1, k.kur.length), sayi = kuralSayisi(k.rn, k.kur.length);
    k.aktif = k.kur.slice(0, sayi);
    k.yeniKural = sayi > sayiOnce ? k.kur[sayi - 1] : null;
    k.sure = turSuresi(k.rn);
    k.tur = turUret(k.aktif, k.tohum, k.rn, kutuSayisi(k.rn));
    return k;
  }
  // Oyuncunun basması gereken girdi: {tip:"atla"} ya da {tip:"kutu", i: konum}. Ayna açıkken konum yatay çevrilir.
  function beklenen(k) {
    const t = k.tur;
    if (t.dogru === -1) return { tip: "atla" };
    return { tip: "kutu", i: aktifMi(k.aktif, "ayna") ? aynaKonum(t.dogru, t.kutular.length) : t.dogru };
  }
  // giris: {tip:"kutu", i} | {tip:"atla"} | null (süre bitti)
  function cevapla(k, giris, kalan) {
    if (k.bitti) throw new Error("koşu bitti");
    const b = beklenen(k);
    const ok = !!giris && giris.tip === b.tip && (b.tip === "atla" || giris.i === b.i);
    const olay = { ok, beklenen: b, zamanAsimi: !giris, kazanilan: 0, yeniKural: null, canKaybi: false, dogruKutu: k.tur.dogru };
    k.cevaplanan++;
    if (ok) {
      olay.kazanilan = puanHesapla(k.seri, kalan, k.sure);
      k.puan = Math.min(999999999, k.puan + olay.kazanilan);
      k.seri++; k.dogru++; if (k.seri > k.enSeri) k.enSeri = k.seri;
      if (aktifMi(k.aktif, "ayna") && b.tip === "kutu") k.aynaDogru++;
      if (b.tip === "atla") k.atlaDogru++;
    } else {
      k.seri = 0; k.yanlis++; k.can--; olay.canKaybi = true;
      if (k.can <= 0) k.bitti = true;
    }
    k.sonuc = olay;
    if (!k.bitti) { k.rn++; turBaslat(k); olay.yeniKural = k.yeniKural; }
    return olay;
  }

  // ---------- kayıt ----------
  function varsayilanKayit() {
    return { v: 1, en: 0, enGun: { g: "", p: 0 }, seri: { n: 0, son: "" }, hafta: { id: "", liste: [] }, rozet: {},
      yil: "", ist: { kosu: 0, toplam: 0, enSeri: 0, enTur: 0, dogru: 0, yanlis: 0, gunlukKosu: 0, aynaDogru: 0, atlaDogru: 0, kusursuz: 0 },
      ay: { ses: 1, muz: 1, dil: "", az: 0, desen: 0, tema: "gece" }, gordu: 0 };
  }
  function say(x, min, max, vars) { x = Number(x); return Number.isFinite(x) ? Math.max(min, Math.min(max, Math.floor(x))) : vars; }
  function gunGecerli(s) { return gunAyir(s) ? s : ""; }
  const nesne = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  // Güvenilmeyen girdiden (localStorage) her zaman geçerli kayıt üretir; hiçbir koşulda hata fırlatmaz.
  function kayitTemizle(ham) {
    const v = varsayilanKayit();
    try {
      const x = nesne(ham), D = 999999999;
      v.en = say(x.en, 0, D, 0);
      const eg = nesne(x.enGun); v.enGun = { g: gunGecerli(eg.g), p: say(eg.p, 0, D, 0) }; if (!v.enGun.g) v.enGun.p = 0;
      const sr = nesne(x.seri); v.seri = { n: say(sr.n, 0, 100000, 0), son: gunGecerli(sr.son) }; if (!v.seri.son) v.seri.n = 0;
      const hf = nesne(x.hafta); v.hafta.id = typeof hf.id === "string" && /^\d{4}-W\d{2}$/.test(hf.id) ? hf.id : "";
      if (Array.isArray(hf.liste) && v.hafta.id) {
        v.hafta.liste = hf.liste.slice(0, 5).map(e => { e = nesne(e); return { p: say(e.p, 0, D, 0), mod: e.mod === "gunluk" ? "gunluk" : "serbest", tur: say(e.tur, 0, 100000, 0), g: gunGecerli(e.g) }; })
          .filter(e => e.p > 0).sort((a, b) => b.p - a.p);
      }
      const rz = nesne(x.rozet); for (const id of ROZETLER) if (rz[id] === 1 || rz[id] === true) v.rozet[id] = 1;
      const it = nesne(x.ist); for (const a of Object.keys(v.ist)) v.ist[a] = say(it[a], 0, D, 0);
      const ay = nesne(x.ay);
      v.ay.ses = ay.ses === 0 || ay.ses === false ? 0 : 1; v.ay.muz = ay.muz === 0 || ay.muz === false ? 0 : 1;
      v.ay.dil = ay.dil === "tr" || ay.dil === "en" ? ay.dil : ""; v.ay.az = say(ay.az, 0, 2, 0);
      v.ay.desen = ay.desen === 1 || ay.desen === true ? 1 : 0; v.ay.tema = TEMALAR.includes(ay.tema) ? ay.tema : "gece";
      v.yil = typeof x.yil === "string" ? x.yil.replace(/[^0-3]/g, "").slice(0, YIL_ENCOK) : "";   // her oyun bir "bölüm": 0-3 yıldız (çekicilik katmanı)
      while (v.yil.length < Math.min(v.ist.kosu, YIL_ENCOK)) v.yil += "1";   // eski kayıt: bitmiş oyunlar en az 1 yıldız
      v.gordu = x.gordu === 1 ? 1 : 0;
      if (v.ay.tema !== "gece" && v.en < TEMA_ESIK[v.ay.tema]) v.ay.tema = "gece";   // kilitli tema seçili kalmaz
    } catch (e) { return varsayilanKayit(); }
    return v;
  }
  function kayitYukle(depo, anahtarAdi) {
    try { const s = depo.getItem(anahtarAdi); return kayitTemizle(s ? JSON.parse(s) : null); } catch (e) { return varsayilanKayit(); }
  }
  function kayitSakla(depo, anahtarAdi, kayit) { try { depo.setItem(anahtarAdi, JSON.stringify(kayit)); return true; } catch (e) { return false; } }

  function seriGuncelle(seri, bugun) {
    const s = { n: seri && seri.n | 0, son: seri && seri.son || "" };
    if (!s.son || !s.n) return { n: 1, son: bugun };
    const f = gunFarki(s.son, bugun);
    if (f === 0) return s;
    if (f === 1) return { n: s.n + 1, son: bugun };
    if (f < 0) return { n: s.n, son: s.son };      // saat geri alındı: seriyi bozma, tarihi ilerletme
    return { n: 1, son: bugun };
  }
  function haftaEkle(hafta, haftaId, girdi) {
    const h = { id: haftaId, liste: hafta && hafta.id === haftaId ? hafta.liste.slice() : [] };
    if (girdi.p > 0) h.liste.push(girdi);
    h.liste.sort((a, b) => b.p - a.p); h.liste = h.liste.slice(0, 5);
    return h;
  }
  function rozetKontrol(kayit) {
    const i = kayit.ist, e = [];
    const kosul = {
      ilk: i.kosu >= 1, p100: kayit.en >= 100, p500: kayit.en >= 500, p1000: kayit.en >= 1000, p2500: kayit.en >= 2500,
      kombo10: i.enSeri >= 10, kombo25: i.enSeri >= 25, tur10: i.enTur >= 10, tur25: i.enTur >= 25, tur40: i.enTur >= 40, kural8: i.enTur >= 36,
      gunluk1: i.gunlukKosu >= 1, seri3: kayit.seri.n >= 3, seri7: kayit.seri.n >= 7, ayna: i.aynaDogru >= 10, atla: i.atlaDogru >= 5, kusursuz: i.kusursuz >= 1
    };
    for (const id of ROZETLER) if (kosul[id] && !kayit.rozet[id]) e.push(id);
    return e;
  }
  // Koşu bitince kaydı günceller (kayıt nesnesini değiştirmez, yenisini döndürür).
  function kosuBitir(kayit, k, bugun, haftaId) {
    const y = JSON.parse(JSON.stringify(kayit)), i = y.ist;
    const rekor = k.puan > y.en && k.puan > 0; if (rekor) y.en = k.puan;
    let gunRekor = false;
    if (k.mod === "gunluk") {
      i.gunlukKosu = Math.min(999999999, i.gunlukKosu + 1);
      if (y.enGun.g !== bugun || k.puan > y.enGun.p) { gunRekor = y.enGun.g === bugun && k.puan > 0; y.enGun = { g: bugun, p: k.puan }; }
      y.seri = seriGuncelle(y.seri, bugun);
    }
    i.kosu = Math.min(999999999, i.kosu + 1); if (y.yil.length < YIL_ENCOK) y.yil += yildizHesapla(k.puan); i.toplam = Math.min(999999999, i.toplam + k.puan);
    i.enSeri = Math.max(i.enSeri, k.enSeri); i.enTur = Math.max(i.enTur, k.cevaplanan);
    i.dogru += k.dogru; i.yanlis += k.yanlis; i.aynaDogru += k.aynaDogru; i.atlaDogru += k.atlaDogru;
    if (k.yanlis === 0 && k.dogru >= 15) i.kusursuz++;
    y.hafta = haftaEkle(y.hafta, haftaId, { p: k.puan, mod: k.mod === "gunluk" ? "gunluk" : "serbest", tur: k.cevaplanan, g: bugun });
    const yeni = rozetKontrol(y); for (const id of yeni) y.rozet[id] = 1;
    return { kayit: kayitTemizle(y), rekor, gunRekor, yeniRozet: yeni };
  }

  // ---------- bot (zorluk eğrisi ölçümü için insan benzeri model) ----------
  // beceri: {hiz: temel tepki süresi sn, kural: kural başına ek süre, hata: kural başına hata olasılığı}
  function botOyna(mod, tohum, beceri, rg) {
    const k = yeniKosu(mod, tohum);
    while (!k.bitti && k.rn <= 400) {
      const sayi = k.aktif.length, n = k.tur.kutular.length;
      const dusunme = Math.max(0.2, beceri.hiz + beceri.kural * sayi + 0.04 * n + (rg() - 0.5) * 0.3);
      let giris = null, kalan = 0;
      if (dusunme < k.sure) {
        kalan = k.sure - dusunme;
        const b = beklenen(k);
        if (rg() < Math.min(0.9, beceri.hata * sayi)) giris = rg() < .5 || n < 2 ? { tip: "kutu", i: Math.floor(rg() * n) } : { tip: "atla" };
        else giris = b;
      }
      cevapla(k, giris, kalan);
    }
    return k;
  }

  const API = {
    YIL_ENCOK, yildizHesapla, RENK_SAYISI, SEKIL_SAYISI, KURAL_ARALIK, CAN, ROZETLER, TEMALAR, TEMA_ESIK, istatistik,
    karma, rng, gunKodu, gunAyir, gunFarki, gunTohum, haftaKodu,
    tutarli, kuralKumesiUret, gecerli, dogruIndeksler, sutunSayisi, aynaKonum, aktifMi, dogrula, turUret, yedekTur,
    kuralSayisi, turSuresi, kutuSayisi, carpan, puanHesapla,
    yeniKosu, turBaslat, beklenen, cevapla,
    varsayilanKayit, kayitTemizle, kayitYukle, kayitSakla, seriGuncelle, haftaEkle, rozetKontrol, kosuBitir, botOyna
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else kok.UC = API;
})(typeof window !== "undefined" ? window : this);
