"use strict";
// Hangi Torba · testler. Hem tarayıcıda (test.html) hem Node'da (node test/testler.js) çalışır.
// Sonuç: tarayıcıda #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
(function () {
  const NODE = typeof window === "undefined";
  const HT = NODE ? require("../mantik.js") : window.HT;
  let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; } else { bad++; hatalar.push(ad + (ayrinti !== undefined ? " → " + ayrinti : "")); } };
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---- mantık.js'i HİÇ çağırmayan bağımsız çözücü (BigInt, tam sayı sonsal): hakemlik karşılaştırması ----
  function sonsal(q, n) {
    const w = [];
    for (let b = 0; b < q.torbalar.length; b++) {
      let x = 1n; const kul = new Array(q.R).fill(0);
      for (let i = 0; i < n; i++) { const c = q.dizi[i]; const a = q.iadesiz ? q.torbalar[b][c] - kul[c] : q.torbalar[b][c]; x *= BigInt(Math.max(0, a)); kul[c]++; }
      w.push(x);
    }
    return w;
  }
  function bagimsiz(q) {
    const N = q.dizi.length, g = q.gizli; let nI = 0, iT = -1, tuzak = false, k4 = true, yanlis90 = false;
    for (let n = 1; n <= N; n++) {
      const w = sonsal(q, n), W = w.reduce((a, b) => a + b, 0n);
      for (let b = 0; b < w.length; b++) if (w[b] * 10n >= 9n * W) { if (!nI) { nI = n; iT = b; } if (b !== g) yanlis90 = true; }
      if (!nI) { for (let b = 0; b < w.length; b++) if (b !== g && w[b] * 10n >= 7n * W) tuzak = true; }
      else if (w[g] * 5n < 4n * W) k4 = false;
      if (nI && n >= nI) { let en = 0; for (let b = 1; b < w.length; b++) if (w[b] > w[en]) en = b; if (en !== g) return { hata: "argmax n=" + n }; }
    }
    return { nI, iT, tuzak, k4, yanlis90, hata: null };
  }
  const ozet = [];   // determinizm özeti için akış
  function kontrol(q, etiket, tuzakBeklenen) {
    const d = HT.dogrula(q, { pencere: !q.yedek });
    if (!d.tamam) { T(etiket + " dogrula", false, d.hatalar.join()); return; }
    const r = bagimsiz(q);
    const kusur = r.hata || (r.nI !== q.nIdeal ? "nIdeal " + r.nI + "≠" + q.nIdeal : "") || (r.iT !== q.gizli ? "ideal torba" : "") || (!r.k4 ? "kararlılık" : "") ||
      (r.yanlis90 ? "yanlış torba %90" : "") || (r.tuzak !== q.tuzak ? "tuzak alanı" : "") || (tuzakBeklenen === false && q.tuzak ? "istenmeyen tuzak" : "");
    T(etiket, !kusur, kusur);
    ozet.push(JSON.stringify([q.torbalar, q.gizli, q.dizi, q.nIdeal, q.tuzak, q.ozel, q.iadesiz, q.hazirlik, q.aralik]));
  }
  const FNV = s => HT.tohumla(s);
  const ozetDeger = () => { let h = 0; ozet.forEach(s => { h = HT.karma(h, FNV(s)); }); return h; };
  const kokDeger = (() => { const s = []; return { ekle: x => s.push(x), al: () => s }; })();

  // ---- 1) tüm bölümler × zorluk: çözülebilirlik + bağımsız çözücü ----
  for (let no = 1; no <= 120; no++) for (let dn = 0; dn < 4; dn++) {
    const l = HT.bolumSorulari(no, dn), p = HT.profil(no);
    const ty = HT.tuzakYerleri(HT.tohumla("hangi-torba|bolum|" + no + "|tuzak|" + dn), p.tuzak, p.cesit);
    T("b" + no + "/" + dn + " 8 soru", l.length === HT.SORU_SAYISI, l.length);
    l.forEach((q, i) => {
      kontrol(q, "b" + no + "/" + dn + "/" + i, ty.indexOf(i) >= 0 ? undefined : false);
      if (q.ozel === "final") T("b" + no + " final tuzaksız", !q.tuzak);
      if (q.ozel === "acilis") T("b" + no + " açılış", !q.tuzak && q.nIdeal >= 4);
      T("b" + no + " profil T/R", q.T === p.T && q.R === p.R);
    });
    T("b" + no + " tuzak ≤ profil", l.filter(q => q.tuzak).length <= p.tuzak);
  }
  T("ilk bölümlerde ilk bilyede biten soru yok (1-2)", [1, 2].every(no => [0, 1, 2, 3].every(dn => HT.bolumSorulari(no, dn).every(q => q.nIdeal >= 2))));
  [121, 200, 300].forEach(no => T("bölüm " + no + " → 120'ye kıstırılır", esit(HT.bolumSorulari(no, 0).map(q => q.torbalar), HT.bolumSorulari(120, 0).map(q => q.torbalar))));

  // ---- 2) günlük / sonsuz / antrenman ----
  for (let s = 0; s < 120; s++) {
    const gt = HT.tohumla("hangi-torba|gunluk|2026-" + (1 + s % 12) + "-" + (1 + s % 28) + "#" + s);
    [8, 22, 35, 52, 70, 85, 105].forEach(no => HT.gunlukSorulari(gt, no).forEach((q, i) => kontrol(q, "g" + s + "/" + no + "/" + i)));
  }
  for (let s = 0; s < 20; s++) for (let n = 0; n < 40; n++) { kontrol(HT.sonsuzSoru(s * 7919 + 13, n, 1 + (s * 3) % 100), "s" + s + "/" + n); kontrol(HT.antrenmanSoru(s * 104729, n, 1 + (s * 5) % 120), "a" + s + "/" + n); }
  HT.rehberSorulari().forEach((q, i) => { const d = HT.dogrula(q, { pencere: false }); T("rehber " + i, d.tamam, d.hatalar && d.hatalar.join()); });

  // ---- 3) determinizm ----
  T("aynı tohum aynı bölüm", esit(HT.bolumSorulari(37, 1), HT.bolumSorulari(37, 1)));
  T("günlük tohum deterministik", esit(HT.gunlukSorulari(12345, 22), HT.gunlukSorulari(12345, 22)));
  T("farklı tohum farklı günlük", !esit(HT.gunlukSorulari(12345, 22), HT.gunlukSorulari(54321, 22)));
  T("farklı zorluk farklı bölüm", !esit(HT.bolumSorulari(37, 0), HT.bolumSorulari(37, 2)));
  const OZET_BEKLENEN = "523293986";
  T("üretim akışı sabit özet (üretici değiştiyse bilinçli güncelle)", String(ozetDeger()) === OZET_BEKLENEN, ozetDeger());

  // ---- 4) yedek sorular ----
  [2, 3, 4].forEach(Tn => [2, 3].forEach(R => [0, 1].forEach(ia => [0, 1, 2, 3].forEach(i => {
    const p = Object.assign({}, HT.profil(50), { T: Tn, R });
    const q = HT.yedekSoru(p, i, !!ia);
    const d = HT.dogrula(q, { pencere: false });
    T("yedek T" + Tn + " R" + R + " ia" + ia + " i" + i, d.tamam && q.T === Tn, d.hatalar && d.hatalar.join());
    const r = bagimsiz(q); T("yedek bağımsız T" + Tn + " R" + R + " ia" + ia + " i" + i, !r.hata && r.nI === q.nIdeal && r.iT === q.gizli);
  }))));

  // ---- 5) puan / yüzde / yıldız ----
  T("oran(≤0)=100", HT.oran(0) === 100 && HT.oran(-3) === 100);
  T("oran sırası", HT.oran(1) === 86 && HT.oran(2) === 76 && HT.oran(3) === 66 && HT.oran(7) === 30 && HT.oran(50) === 30);
  T("çarpan", HT.carpan(0, 5) === 1 && HT.carpan(2, 5) === 2 && HT.carpan(9, 5) === 5 && HT.carpan(9, 3) === 3);
  T("puan ideal ilk (seri 1)", HT.puanHesapla({ g: 0, seriSonra: 1, tavan: 5, final: false }) === 100);
  T("puan seri 4 ideal", HT.puanHesapla({ g: 0, seriSonra: 4, tavan: 5 }) === 300);
  T("puan erken doğru ödül", HT.puanHesapla({ g: -1, seriSonra: 1, tavan: 5 }) === 120);
  T("puan erken ödül tavanı", HT.puanHesapla({ g: -9, seriSonra: 1, tavan: 5 }) === 160);
  T("puan final ×2", HT.puanHesapla({ g: 0, seriSonra: 1, tavan: 5, final: true }) === 200);
  T("yüzde örnekleri", HT.yuzdeHesapla(800, 8) === 100 && HT.yuzdeHesapla(0, 8) === 0 && HT.yuzdeHesapla(699, 8) === 87 && HT.yuzdeHesapla(5, 0) === 0);
  T("yıldız", HT.yildizHesapla(95, 0, true) === 3 && HT.yildizHesapla(90, 0, true) === 3 && HT.yildizHesapla(75, 0, true) === 2 && HT.yildizHesapla(10, 0, true) === 1 && HT.yildizHesapla(95, 1, true) === 2 && HT.yildizHesapla(95, 0, false) === 0);
  T("kare kodu", HT.kareKodu(0, true) === "g" && HT.kareKodu(-2, true) === "g" && HT.kareKodu(2, true) === "s" && HT.kareKodu(3, true) === "t" && HT.kareKodu(0, false) === "k");

  // ---- 6) altın örnek: motorla tur oyna ----
  function turOyna(ayar, karar) {
    const K = HT.turYeni(ayar); let guvenlik = 0; const sonuclar = [];
    while (!K.bitti && guvenlik++ < 20000) {
      if (K.faz === "geri") { HT.sonraki(K); continue; }
      HT.ilerlet(K, 50);
      if (K.faz === "cekim" && K.cekilen >= karar.n(K.soru) && K.cekilen >= 1) { const r = HT.kararVer(K, karar.torba(K.soru)); if (r) { sonuclar.push(r); if (!K.bitti) HT.sonraki(K); } }
    }
    return { K, sonuclar };
  }
  [[5, 0], [40, 1], [90, 2]].forEach(([no, dn]) => {
    const o = turOyna({ mod: "bolum", no, dn }, { n: q => q.nIdeal, torba: q => q.gizli });
    T("kusursuz oyuncu bölüm " + no + " biter", o.K.bitti === "tamam", o.K.bitti);
    T("kusursuz oyuncu %100, 3 yıldız, altın bayrak (bölüm " + no + ")", o.K.yuzde === 100 && o.K.yildiz === 3 && o.K.altin, o.K.yuzde + "/" + o.K.yildiz);
    T("kusursuz oyuncu 8 doğru, hata 0, seri 8", o.K.dogruSayisi === 8 && o.K.hata === 0 && o.K.enSeri === 8, o.K.dogruSayisi + "/" + o.K.hata + "/" + o.K.enSeri);
    T("kusursuz oyuncunun puanı ≥ 8×100", o.K.puan >= 800, o.K.puan);
  });
  const kot = turOyna({ mod: "bolum", no: 8, dn: 0 }, { n: q => q.nIdeal, torba: q => (q.gizli + 1) % q.T });
  T("hep yanlış oynayan canı bitirip düşer", kot.K.bitti !== "tamam" && kot.K.can === 0 && kot.K.puan === 0, kot.K.bitti + "/" + kot.K.can);
  const ayni = [0, 1].map(() => turOyna({ mod: "bolum", no: 22, dn: 1 }, { n: q => q.nIdeal, torba: q => q.gizli }).K.puan);
  T("aynı oyun aynı puan (determinizm)", ayni[0] === ayni[1]);

  // ---- 7) kayıt ----
  const depo = v => ({ getItem: () => v, setItem: () => {} });
  const varsayilan = HT.varsayilanKayit();
  ["null", "[]", "5", "\"x\"", "true", "{bozuk", "[1,2]"].forEach(h => {
    const r = HT.kayitOku(depo(h), "x");
    T("bozuk kayıt varsayılana döner: " + h, esit(r.kayit, varsayilan));
    T("bozuk kayıt ham olarak yedeklenmek üzere döner: " + h, r.bozuk === h, r.bozuk);
  });
  T("kayıt yok → varsayılan, bozuk=null", HT.kayitOku(depo(null), "x").bozuk === null && HT.kayitOku(depo(""), "x").bozuk === null);
  T("depo hata verirse varsayılan", esit(HT.kayitOku({ getItem() { throw new Error("x"); } }, "x").kayit, varsayilan));
  // bozuk alanlı ama geçerli JSON nesnesi: düzeltilir AMA ham metin yedeklenmek üzere döner; temiz kayıt yedeklenmez
  T("alanı bozuk kayıt yedeklenir", HT.kayitOku(depo('{"v":1,"max":"abc"}'), "x").bozuk === '{"v":1,"max":"abc"}');
  T("gelecek sürüm kaydı yedeklenir", HT.kayitOku(depo('{"v":99,"max":50}'), "x").bozuk === '{"v":99,"max":50}');
  T("temiz kayıt yedeklenmez", HT.kayitOku(depo(JSON.stringify(varsayilan)), "x").bozuk === null && HT.kayitOku(depo('{"v":1,"max":7,"y":{"3":2}}'), "x").bozuk === null);
  // altın bayrak: en çok bir soruda 1 bilye geç; ipucu varsa yok
  T("altın eşik 97", HT.ALTIN_ESIK === 97);
  { const K = HT.turYeni({ mod: "bolum", no: 5, dn: 0 }); K.toplamOran = 98 * 8; K.ipucu = 0; const k2 = JSON.parse(JSON.stringify(K)); k2.ipucu = 1;
    T("tempo: 8. bilyeden sonra aralık kısalır", HT.cekimAni(K, 9) - HT.cekimAni(K, 8) < HT.cekimAni(K, 8) - HT.cekimAni(K, 7)); }
  // nIdeal ≤ N−3: "bir bilye daha bekle" payı her zaman vardır
  { let kotu = 0; [101, 111, 115, 120].forEach(no => HT.bolumSorulari(no, 0).forEach(q => { if (!q.yedek && q.nIdeal > q.N - 3) kotu++; })); T("üretilen sorularda nIdeal ≤ N−3", kotu === 0, kotu); }
  const buyuk = "{" + "a".repeat(300000);
  T("büyük bozuk kayıt kısmen değil tam büyük parça korunur", HT.kayitOku(depo(buyuk), "x").bozuk.length >= 100000);
  const zehir = HT.kayitTemizle(JSON.parse('{"__proto__":{"x":1},"constructor":{"y":1},"max":9999,"kristal":-5,"y":{"0":3,"121":3,"7":9,"8":2},"v":3,"yeni":"var","ist":{"soru":4,"gelecek":7},"ay":{"ses":0,"yeniAyar":1}}'));
  T("__proto__ sızmaz", ({}).x === undefined && !Object.prototype.hasOwnProperty.call(zehir, "x"));
  T("sınır dışı sayılar kıstırılır", zehir.max === 120 && zehir.kristal === 0);
  T("geçersiz bölüm anahtarı atılır, fazla yıldız kıstırılır", esit(zehir.y, { "7": 3, "8": 2 }), JSON.stringify(zehir.y));
  T("bilinmeyen üst alan korunur", zehir.yeni === "var");
  T("bilinmeyen alt alan korunur (ist, ay)", zehir.ist.gelecek === 7 && zehir.ist.soru === 4 && zehir.ay.yeniAyar === 1 && zehir.ay.ses === 0);
  T("ileri sürüm numarası geri düşmez", zehir.v === 3);
  const gunlu = HT.kayitTemizle({ gun: { "2026-01-02": { y: 50, k: "gg", o: [100], p: 10, m: 0, a: 2, b: 0, d: 1 }, "2026-01-03": { k: "gxk", o: [100, 80, 0] }, "kotu": { k: "g" }, "2026-01-04": 5 } });
  T("günlük girdide geçerli önek korunur (k/o uyuşmazlığı)", gunlu.gun["2026-01-02"].k === "g" && gunlu.gun["2026-01-02"].o.length === 1);
  T("günlükte bozuk karakterden önceki kısım korunur", gunlu.gun["2026-01-03"].k === "g", JSON.stringify(gunlu.gun["2026-01-03"]));
  T("biçimi bozuk gün anahtarı/değeri atılır", !("kotu" in gunlu.gun) && !("2026-01-04" in gunlu.gun));
  const S = HT.varsayilanKayit();
  for (let i = 0; i < HT.GUN_UST + 5; i++) HT.gunEkle(S, (2000 + Math.floor(i / 336)) + "-" + String(1 + Math.floor(i / 28) % 12).padStart(2, "0") + "-" + String(1 + i % 28).padStart(2, "0"));
  T("gün sınırı: en çok GUN_UST", Object.keys(S.gun).length <= HT.GUN_UST);
  T("gunEkle geçersiz anahtarı reddeder", HT.gunEkle(S, "x") === null);
  T("kayıt turu: temizle(temizle(x)) sabit", esit(HT.kayitTemizle(HT.kayitTemizle(JSON.parse(JSON.stringify(zehir)))), HT.kayitTemizle(JSON.parse(JSON.stringify(zehir)))));
  HT.ustaEkle(S, 150); T("usta yüzdesi kıstırılır", S.usta[S.usta.length - 1] === 100);
  for (let i = 0; i < 40; i++) HT.ustaEkle(S, 50); T("usta listesi sınırı", S.usta.length <= HT.USTA_UST);
  T("istatistik boş kayıtla çalışır", HT.istatistik(HT.varsayilanKayit()).bolum === 0 && HT.istatistik(null).bolum === 0);

  // ---- 8) günlüğe devam: seri yeniden kurulur ----
  const gt = HT.tohumla("hangi-torba|gunluk|test"), kayitK = (k, o) => HT.turYeni({ mod: "gunluk", no: 20, gunTohum: gt, gunluk: "2026-05-05", devam: { k, o, p: 0, m: 0 } });
  T("devam: ggg → seri 3", kayitK("ggg", [100, 100, 100]).seri === 3);
  T("devam: ggk → seri 0, en seri 2", (k => k.seri === 0 && k.enSeri === 2)(kayitK("ggk", [100, 100, 0])));
  T("devam: gs t → seri korunur", kayitK("gst", [100, 86, 66]).seri === 1);
  T("devam: kaç soru sayılır", kayitK("ggg", [100, 100, 100]).n === 3);
  T("devam: sekiz soru → tur biter", !!kayitK("gggggggg", [100, 100, 100, 100, 100, 100, 100, 100]).bitti);

  // ---- 9) dil bütünlüğü (yalnız tarayıcıda: sözlükler yüklü) ----
  const DILLER_KODLARI = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  function yapraklar(o, y, d) {
    Object.keys(o).forEach(k => {
      const v = o[k], yy = y ? y + "." + k : k;
      if (v && typeof v === "object") yapraklar(v, yy, d); else d[yy] = v;
    });
    return d;
  }
  const yerTut = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
  if (!NODE && typeof DILLER !== "undefined") {
    const tr = yapraklar(DILLER.tr, "", {}), trAnahtar = Object.keys(tr);
    const en = yapraklar(DILLER.en, "", {});
    T("16 dil var", Object.keys(DILLER).length === 16 && DILLER_KODLARI.every(k => DILLER[k]));
    T("DIL_ADLARI 16 dil", Object.keys(DIL_ADLARI).length === 16 && DILLER_KODLARI.every(k => !!DIL_ADLARI[k]));
    DILLER_KODLARI.forEach(k => {
      const l = yapraklar(DILLER[k], "", {}), la = Object.keys(l);
      const eksik = trAnahtar.filter(a => !(a in l)), fazla = la.filter(a => !(a in tr));
      T("dil " + k + " eksiksiz", eksik.length === 0, eksik.slice(0, 5).join());
      T("dil " + k + " fazla anahtar yok", fazla.length === 0, fazla.slice(0, 5).join());
      const bos = la.filter(a => typeof l[a] !== "string" || !l[a].trim());
      T("dil " + k + " boş/dize olmayan metin yok", bos.length === 0, bos.slice(0, 5).join());
      const yer = trAnahtar.filter(a => a in l && yerTut(l[a]) !== yerTut(tr[a]));
      T("dil " + k + " yer tutucular tr ile aynı", yer.length === 0, yer.slice(0, 4).map(a => a + ":" + yerTut(l[a]) + "≠" + yerTut(tr[a])).join(" | "));
      const kirik = la.filter(a => typeof l[a] === "string" && (/\{[^}\w]|\{\w*$|^\w*\}|undefined|\[object|NaN/.test(l[a]) || /[\u0000-\u0008]/.test(l[a])));
      T("dil " + k + " bozuk yer tutucu/artık metin yok", kirik.length === 0, kirik.slice(0, 4).join());
      const html = la.filter(a => typeof l[a] === "string" && (l[a].match(/<[^>]*>/g) || []).join("") !== (tr[a] && String(tr[a]).match(/<[^>]*>/g) || []).join(""));
      T("dil " + k + " HTML etiketleri tr ile aynı", html.length === 0, html.slice(0, 4).join());
      if (k !== "tr" && k !== "en") {
        // gerçek çeviri: İngilizceyle bire bir aynı uzun metin oranı düşük kalmalı (kısa/simge/ad dışında)
        const uzun = la.filter(a => typeof en[a] === "string" && en[a].replace(/\{\w+\}/g, "").replace(/[^A-Za-z]/g, "").length >= 12);
        const ayni = uzun.filter(a => l[a] === en[a]);
        T("dil " + k + " İngilizce kopya değil (≤%10)", ayni.length <= Math.max(2, uzun.length * 0.1), ayni.length + "/" + uzun.length + " " + ayni.slice(0, 3).join());
      }
    });
    T("dil: eksik anahtar anahtarın kendisini döndürür", HTDil.t("yok.anahtar") === "yok.anahtar");
    T("dil: yer tutucu doldurulur, eksik parametre yerinde kalır", HTDil.t("bolumAd", { n: 7 }, "tr") === "Bölüm 7" && HTDil.t("bolumAd", {}, "tr") === "Bölüm {n}");
    T("dil: bilinmeyen dil koduna ayarla reddedilir", HTDil.ayarla("xx") === false && HTDil.ayarla("__proto__") === false && HTDil.ayarla("constructor") === false);
    T("fr iki nokta öncesi bölünmez boşluk", !/\S :(\s|")/.test(JSON.stringify(DILLER.fr)));
  }

  // ---- 10) sw.js / manifest / index.html tutarlılığı (Node: dosya sistemi, tarayıcı: fetch) ----
  async function swKontrol() {
    const kok = NODE ? require("path").resolve(__dirname, "..") : null, ust = NODE ? require("path").resolve(__dirname, "..", "..") : null;
    const oku = async yol => {
      if (NODE) { try { return require("fs").readFileSync(require("path").join(kok, yol), "utf8"); } catch (e) { return null; } }
      try { const r = await fetch("../" + yol, { cache: "no-store" }); return r.ok ? await r.text() : null; } catch (e) { return null; }
    };
    const var_ = async yol => {
      if (yol.charAt(0) === "/") { if (NODE) return require("fs").existsSync(require("path").join(ust, yol)); try { const r = await fetch(yol, { cache: "no-store" }); return r.ok; } catch (e) { return false; } }
      return (await oku(yol.replace(/^\.\//, "") || "index.html")) !== null;
    };
    const sw = await oku("sw.js"), idx = await oku("index.html"), mf = await oku("manifest.webmanifest");
    T("sw.js okunur", !!sw); T("index.html okunur", !!idx); T("manifest okunur", !!mf);
    if (!sw || !idx) return;
    const ad = (sw.match(/const\s+ONBELLEK\s*=\s*"([^"]+)"/) || [])[1];
    T("sw: ONBELLEK sabiti oyun önekli ve sürümlü", /^hangi-torba-v\d+$/.test(ad || ""), ad);
    const dz = (sw.match(/const\s+DOSYALAR\s*=\s*(\[[^\]]*\])/) || [])[1];
    let liste = []; try { liste = JSON.parse(dz); } catch (e) {}
    T("sw: DOSYALAR ayrıştırıldı", liste.length > 10, dz && dz.slice(0, 40));
    T("sw: tekrarlı kayıt yok", new Set(liste).size === liste.length);
    for (const f of liste) T("sw: listedeki dosya var: " + f, f === "./" || (await var_(f)));
    const norm = f => f.replace(/^\.\//, "");
    const idxVar = [...idx.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => !/^(https?:|data:)/.test(u) && u !== "/");
    idxVar.forEach(u => T("sw: index.html'in kullandığı kaynak önbellekte: " + u, liste.some(f => norm(f) === norm(u) || f === u), u));
    DILLER_KODLARI.forEach(k => T("sw: dil/" + k + ".js listede", liste.indexOf("./dil/" + k + ".js") >= 0));
    ["mantik.js", "ciz.js", "dil.js", "game.js", "cekim.js", "demo.js", "ogretici.js", "style.css", "manifest.webmanifest", "ikon.svg"].forEach(f => T("sw: " + f + " listede", liste.indexOf("./" + f) >= 0));
    T("sw: çekirdek dosyaları listede", ["/cekicilik/cekicilik.css", "/cekicilik/cekicilik.js", "/ortak/seri.js"].every(f => liste.indexOf(f) >= 0));
    T("sw: ağ-önce stratejisi (fetch → catch → caches.match)", /fetch\(e\.request\)[\s\S]*\.catch\([\s\S]*caches\.match/.test(sw));
    T("sw: yalnız kendi önekli eski önbellekleri siler", /hangi-torba-/.test(sw) && /caches\.delete/.test(sw));
    let m = null; try { m = JSON.parse(mf); } catch (e) {}
    T("manifest: geçerli JSON, ad/start_url/ikon", !!m && !!m.name && !!m.start_url && Array.isArray(m.icons) && m.icons.length > 0);
    if (m) for (const ik of m.icons) T("manifest: ikon dosyası var " + ik.src, await var_(ik.src));
    T("index.html: viewport + manifest + lang", /name="viewport"/.test(idx) && /rel="manifest"/.test(idx) && /<html lang=/.test(idx));
    // betik sırası: mantik → dil → çekirdek → game → cekim (HT, HTDil, Cekicilik tanımlı olmadan kullanılmasın)
    const sira = [...idx.matchAll(/<script src="([^"]+)"/g)].map(x => x[1]);
    const ix = a => sira.indexOf(a);
    T("index.html: betik sırası", ix("mantik.js") < ix("dil.js") && ix("dil.js") < ix("dil/tr.js") && ix("/cekicilik/cekicilik.js") < ix("game.js") && ix("game.js") < ix("cekim.js"), sira.join());
  }

  // ---- 11) arayüz akışları: gizli iframe (yalnız tarayıcıda) ----
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  async function kadar(f, ms, ad) { const b = Date.now(); for (;;) { let v; try { v = f(); } catch (e) { v = null; } if (v) return v; if (Date.now() - b > (ms || 6000)) return null; await bekle(40); } }
  const ONEK = "hangi-torba-";
  async function arayuz() {
    // yalnız bu oyunun anahtarlarını yedekle (başka oyunun kayıtlarına dokunma)
    const yedek = {}; const tum = () => { const a = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(ONEK) === 0) a.push(k); } return a; };
    tum().forEach(k => { yedek[k] = localStorage.getItem(k); });
    const temizle = () => tum().forEach(k => localStorage.removeItem(k));
    const kapKaydi = { ogr: 1, balon: { b1: 1, b2: 1, b3: 1, b4: 1, b5: 1, b6: 1, b7: 1, b8: 1 } };
    const kayitYaz = (o, dil) => { temizle(); if (dil) localStorage.setItem("hangi-torba-dil", dil); if (o !== undefined) localStorage.setItem("hangi-torba-v1", typeof o === "string" ? o : JSON.stringify(o)); };
    let fr = null; const hatalar0 = [];
    const ac = async (ek) => {
      if (fr) fr.remove();
      fr = document.createElement("iframe"); fr.style.cssText = "position:fixed;left:-9999px;top:0;width:375px;height:812px;border:0;visibility:hidden";
      fr.src = "../index.html?test=1" + (ek || ""); document.body.appendChild(fr);
      await kadar(() => fr.contentWindow && fr.contentWindow.HTIC && fr.contentWindow.HTIC._test && fr.contentWindow.document.getElementById("katman"), 8000);
      await bekle(250);
      const w = fr.contentWindow; if (w) w.addEventListener("error", e => hatalar0.push(String(e.message)));
      if (w && w.HTIC && w.HTIC._test) w.HTIC._test.saat(false);
      return w;
    };
    const G = n => fr.contentWindow.eval(n);
    const dok = () => fr.contentWindow.document, H = () => fr.contentWindow.HTIC, TT = () => fr.contentWindow.HTIC._test;
    const dugme = (a, v) => dok().querySelector('[data-a="' + a + '"]' + (v ? '[data-v="' + v + '"]' : ""));
    const tikla = el => { if (el) el.click(); return !!el; };
    try {
      // --- menü ---
      let w;
      kayitYaz({ max: 9, gorulen: kapKaydi, yz: { "3": 88 }, pz: { "3": 1200 }, y: { "3": 2 } }, "tr");
      w = await ac();
      T("arayüz: menü açılır (Oyna düğmesi)", !!dugme("oyna"), dok().body.textContent.slice(0, 60));
      T("arayüz: menüde tüm düğmeler", ["oyna", "sonsuz", "antrenman", "nasil", "demo", "ayar"].every(a => !!dugme(a)));
      T("arayüz: menü faz", H().faz() === "menu");
      T("arayüz: Türkçe başlık, <html lang>", dok().documentElement.lang === "tr" || /Türk|tr/.test(dok().documentElement.lang), dok().documentElement.lang);
      T("arayüz: menüde ham anahtar yok", !/\b(menu|oyun|sonuc|ay|duraklat)\.[a-zA-Z]+\b/.test(dok().getElementById("katman").textContent), dok().getElementById("katman").textContent.slice(0, 80));
      T("arayüz: yüklemede kayıt yazılmadı (bozuk değil, olduğu gibi)", JSON.parse(localStorage.getItem("hangi-torba-v1")).max === 9);

      // --- kayıttan devam: Oyna → son açık bölüm ---
      tikla(dugme("oyna")); await kadar(() => H().faz() === "oyun", 4000);
      T("arayüz: kayıttan devam (Oyna → bölüm 9)", TT().K() && TT().K().no === 9 && TT().durum().mod === "bolum", JSON.stringify(TT().durum()));
      T("arayüz: ilk turda 3 can", TT().durum().can === 3);

      // --- tur kazan (gerçek DOM tıklamasıyla karar) ---
      const oyna = async (kararEl) => {
        for (let k = 0; k < 8; k++) {
          const hazir = await kadar(() => H().faz() === "oyun", 6000); if (!hazir) return false;
          const nI = TT().nIdeal();
          for (let g = 0; g < 400; g++) { const d = TT().durum(); if (d.faz !== "oyun") break; if (d.ic === "cekim" && d.cekilen >= nI) break; TT().ilerlet(100); }
          if (TT().durum().faz !== "oyun") return false;
          const i = kararEl(TT());
          const el = dok().querySelector('.torba[data-i="' + i + '"]'); if (!el) return false;
          el.click(); await bekle(80);
          if (H().faz() === "oyun") { const o = dok().getElementById("b-onay"); if (o && !o.classList.contains("gizli")) o.click(); }
          await kadar(() => H().faz() === "geri" || H().faz() === "sonuc", 3000);
          if (H().faz() === "geri") { await bekle(500); tikla(dugme("devam")); await kadar(() => H().faz() === "oyun" || H().faz() === "sonuc", 3000); }
          if (H().faz() === "sonuc") return true;
        }
        return H().faz() === "sonuc";
      };
      TT().saat(false);
      const sonucTamam = await oyna(x => x.gizli());
      T("arayüz: tur kazanılır, sonuç ekranı", sonucTamam && H().faz() === "sonuc", H().faz());
      const d1 = TT().durum();
      T("arayüz: kazanınca bitti=tamam, can 3, puan>0", d1.bitti === "tamam" && d1.can === 3 && d1.puan >= 800, JSON.stringify(d1));
      T("arayüz: kazanınca kayıt ilerler (max 10, yıldız yazılır)", H().S().max === 10 && H().S().y["9"] >= 1, JSON.stringify([H().S().max, H().S().y["9"]]));
      T("arayüz: yazılan kayıt depoda", JSON.parse(localStorage.getItem("hangi-torba-v1")).max === 10);
      T("arayüz: sonuç ekranında Sonraki + Menü düğmeleri", !!dugme("sonraki") && !!dugme("menuyeDon"), dok().getElementById("katman").innerHTML.slice(0, 80));
      tikla(dugme("sonraki")); await kadar(() => H().faz() === "oyun", 3000);
      T("arayüz: Sonraki → bölüm 10", H().faz() === "oyun" && TT().K().no === 10);

      // --- tur kaybet ---
      TT().saat(false);
      const kaybetti = await oyna(x => x.yanlis());
      T("arayüz: yanlışlarla tur kaybedilir", kaybetti && H().faz() === "sonuc", H().faz());
      const d2 = TT().durum();
      T("arayüz: kayıpta can 0, bitti≠tamam", d2.can === 0 && d2.bitti && d2.bitti !== "tamam", JSON.stringify(d2));
      T("arayüz: kayıpta bölüm ilerlemez (max 10)", H().S().max === 10, H().S().max);
      T("arayüz: kayıpta Tekrar düğmesi", !!dugme("tekrarTur"));
      tikla(dugme("tekrarTur")); await kadar(() => H().faz() === "oyun", 3000);
      T("arayüz: Tekrar → aynı bölüm yeniden", H().faz() === "oyun" && TT().K().no === 10 && TT().durum().can === 3 && TT().durum().puan === 0);

      // --- duraklat / devam / menüye çık ---
      tikla(dok().getElementById("b-dur")); await bekle(150);
      T("arayüz: duraklat paneli", H().faz() === "dur" && !!dugme("devamEt") && !!dugme("turMenu"));
      tikla(dugme("devamEt")); await bekle(150);
      T("arayüz: devam et → oyun", H().faz() === "oyun");
      tikla(dok().getElementById("b-dur")); await bekle(150); tikla(dugme("turMenu")); await kadar(() => H().faz() === "menu", 3000);
      T("arayüz: turdan menüye", H().faz() === "menu" && !!dugme("oyna"));

      // --- ayarlar + dil değişimi ---
      tikla(dugme("ayar")); await bekle(200);
      T("arayüz: ayarlar açılır (ses/titreşim/erişim/tema/dil)", !!dugme("ses") && !!dugme("tit") && !!dugme("erisim") && !!dugme("tema", "cam") && !!dok().querySelector('[data-a="dilSec"]'));
      const ses0 = !!H().S().ay.ses; tikla(dugme("ses")); await bekle(100);
      T("arayüz: ses ayarı değişir ve kaydedilir", !!H().S().ay.ses !== ses0 && !!JSON.parse(localStorage.getItem("hangi-torba-v1")).ay.ses !== ses0);
      tikla(dugme("ses")); await bekle(100);
      const tit0 = !!H().S().ay.tit; tikla(dugme("tit")); await bekle(100);
      T("arayüz: titreşim ayarı değişir", !!H().S().ay.tit !== tit0);
      tikla(dugme("tit")); await bekle(100);
      const sakin0 = !!H().S().ay.sakin; tikla(dugme("sakin")); await bekle(100);
      T("arayüz: az hareket ('sakin') ayarı değişir", !!H().S().ay.sakin !== sakin0);
      tikla(dugme("sakin")); await bekle(100);
      for (const k of DILLER_KODLARI) {
        tikla(dugme("dilSec", k)); await bekle(120);
        const kat = dok().getElementById("katman").textContent;
        T("arayüz: dil " + k + " seçilir (HTDil + depo)", G("HTDil").kod() === k && localStorage.getItem("hangi-torba-dil") === k, G("HTDil").kod());
        T("arayüz: dil " + k + " ayar paneli ham anahtar içermez, boş değil", kat.trim().length > 20 && !/\b(ay|menu|oyun|sonuc|duraklat)\.[a-zA-Z]+\b/.test(kat), kat.slice(0, 60));
        T("arayüz: dil " + k + " <html lang>/dir", dok().documentElement.lang === k && dok().documentElement.dir === (k === "ar" ? "rtl" : "ltr"), dok().documentElement.lang + "/" + dok().documentElement.dir);
      }
      tikla(dugme("dilSec", "tr")); await bekle(120);
      tikla(dugme("menuyeDon")); await bekle(200);
      T("arayüz: dil değişimi sonrası menü Türkçe (Bölüm 10)", H().faz() === "menu" && /Bölüm 10/.test(dugme("oyna").textContent), dugme("oyna") && dugme("oyna").textContent);
      T("arayüz: dil değişimi oyun kaydını silmedi", H().S().max === 10);
      // dil seçimi yeniden yüklemede kalır
      kayitYaz(H().S(), "ja"); w = await ac();
      T("arayüz: kayıtlı dil yeniden yüklemede uygulanır (ja)", G("HTDil").kod() === "ja" && H().S().max === 10);

      // --- öğretici ve demo ---
      kayitYaz({ max: 9, gorulen: kapKaydi }, "en"); w = await ac();
      tikla(dugme("nasil")); await bekle(400);
      const ogr = dok().getElementById("katman").textContent;
      T("arayüz: öğretici açılır", ogr.trim().length > 30 && !/\b(ogr|menu|oyun)\.[a-zA-Z]+\b/.test(ogr), ogr.slice(0, 60));
      // ileri/kapat: Esc ile çık
      dok().dispatchEvent(new fr.contentWindow.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await bekle(300);
      if (H().faz() !== "menu") { const k = [...dok().querySelectorAll("button")].filter(b => b.getClientRects().length); const son = k.find(b => /close|skip|×|✕|Menu|Done|OK/i.test(b.textContent)); if (son) son.click(); await bekle(300); }
      tikla(dugme("demo")); await bekle(600);
      T("arayüz: demo başlar (demo fazı)", H().faz() === "demo", H().faz());
      const gor = () => dok().body.innerText + "|" + dok().querySelectorAll("#torbalar .torba, #serit > *").length + "|" + dok().querySelector("#torbalar").innerHTML.length;
      const demoIlk = gor();
      await bekle(3500);
      T("arayüz: demo kendi kendine oynar (ekran ilerler)", H().faz() === "demo" && gor() !== demoIlk);
      T("arayüz: demoda Atla düğmesi var", !!dok().getElementById("demo-atla"));
      dok().dispatchEvent(new fr.contentWindow.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await bekle(400);
      if (H().faz() === "demo") { const k = [...dok().querySelectorAll("button")].filter(b => b.getClientRects().length && /stop|close|skip|exit|menu|×|✕/i.test(b.textContent)); if (k[0]) k[0].click(); await bekle(400); }
      T("arayüz: demo kapanınca menüye dönülür", H().faz() === "menu", H().faz());

      // --- ilk açılış: panel yok, rehberli ilk soru ---
      kayitYaz(undefined, "en"); w = await ac();
      T("arayüz: ilk açılış rehberli ilk soru (oyun fazı, bölüm 1)", H().faz() === "oyun" && TT().K().no === 1 && !!TT().K().rehberli, JSON.stringify(TT().durum()));

      // --- günlük bulmaca + yarım bırak + kayıttan devam ---
      kayitYaz({ max: 30, gorulen: kapKaydi }, "tr"); w = await ac();
      const C = G("Cekicilik");
      T("arayüz: çekirdek yüklü, günlük bilgisi", !!C && typeof C.bugun === "function" && !!C.gunlukBilgi(C.bugun()));
      const bilgi = C.gunlukBilgi(C.bugun());
      H().gunlukBaslat(bilgi); await kadar(() => H().faz() === "oyun", 3000); TT().saat(false);
      T("arayüz: günlük tur başlar", H().faz() === "oyun" && TT().durum().mod === "gunluk", JSON.stringify(TT().durum()));
      const gunKayit = () => JSON.parse(localStorage.getItem("hangi-torba-v1") || "{}").gun || {};
      T("arayüz: günlük girdi oluşturuldu (b=0)", !!gunKayit()[bilgi.anahtar] && gunKayit()[bilgi.anahtar].b === 0, JSON.stringify(gunKayit()));
      // 3 soru doğru oyna, sonra çık
      for (let k = 0; k < 3; k++) {
        const nI = TT().nIdeal();
        for (let g = 0; g < 400; g++) { const d = TT().durum(); if (d.faz !== "oyun" || (d.ic === "cekim" && d.cekilen >= nI)) break; TT().ilerlet(100); }
        const tel = await kadar(() => dok().querySelector('.torba[data-i="' + TT().gizli() + '"]'), 3000); if (tel) tel.click(); await kadar(() => H().faz() === "geri", 3000); await bekle(500); tikla(dugme("devam")); await kadar(() => H().faz() === "oyun", 3000);
      }
      const gk = gunKayit()[bilgi.anahtar];
      T("arayüz: günlük 3 doğru karar kaydedildi", gk && gk.k.indexOf("kk") < 0 && gk.k.length >= 3 && /^g+/.test(gk.k), JSON.stringify(gk));
      w = await ac();   // sayfayı kapat/aç
      T("arayüz: günlük yarım → menüde 'kaldığın yer'", !!dok().querySelector(".gb.dv"), dok().getElementById("katman").textContent.slice(0, 120));
      H().gunlukBaslat(G("Cekicilik").gunlukBilgi(G("Cekicilik").bugun())); await kadar(() => H().faz() === "oyun", 3000); TT().saat(false);
      T("arayüz: günlük kayıttan devam (soru 4'ten, seri korunur)", TT().durum().n >= 3 && TT().durum().seri >= 3, JSON.stringify(TT().durum()));
      T("arayüz: günlük devamda tek girdi, puan korunur", Object.keys(gunKayit()).length === 1 && TT().durum().puan > 0);
      // günlüğü bitir
      await oyna(x => x.gizli());
      T("arayüz: günlük biter, sonuç + kayıt b=1", H().faz() === "sonuc" && gunKayit()[bilgi.anahtar].b === 1, H().faz());
      w = await ac();
      T("arayüz: bitmiş günlük menüde '✓' ve Paylaş", /✓/.test(dok().getElementById("katman").textContent) && !!dugme("gunPaylas"));
      H().gunlukBaslat(G("Cekicilik").gunlukBilgi(G("Cekicilik").bugun())); await bekle(300);
      T("arayüz: bitmiş günlük yeniden = alıştırma (kayıt değişmez)", H().faz() === "oyun" && gunKayit()[bilgi.anahtar].b === 1 && gunKayit()[bilgi.anahtar].y === JSON.parse(localStorage.getItem("hangi-torba-v1")).gun[bilgi.anahtar].y);

      // --- günlük: bilyesi çıkmış ama kararı yazılmamış soru (sayfa kapanmış) yanar ---
      {
        const bg = G("Cekicilik").bugun(), bil = G("Cekicilik").gunlukBilgi(bg);
        const ham = { max: 30, gorulen: kapKaydi, gun: {} }; ham.gun[bg] = { y: 0, k: "gg", o: [100, 100], p: 200, m: 0, a: 3, b: 0, d: 1 };
        kayitYaz(ham, "tr"); w = await ac();
        H().gunlukBaslat(G("Cekicilik").gunlukBilgi(bg)); await kadar(() => H().faz() === "oyun", 3000); TT().saat(false);
        const g3 = JSON.parse(localStorage.getItem("hangi-torba-v1")).gun[bg];
        T("arayüz: yarım kalan soru yanar (k=ggk), sıra 4. soruda", g3.k === "ggk" && g3.o.length === 3 && TT().durum().n === 3, JSON.stringify([g3, TT().durum().n]));
      }

      // --- sonsuz + antrenman başlar ---
      kayitYaz({ max: 5, gorulen: kapKaydi }, "tr"); w = await ac();
      tikla(dugme("sonsuz")); await kadar(() => H().faz() === "oyun", 3000);
      T("arayüz: sonsuz mod başlar", TT().durum().mod === "sonsuz");
      H().menu(); await bekle(200); tikla(dugme("antrenman")); await kadar(() => H().faz() === "oyun", 3000);
      T("arayüz: antrenman modu başlar", TT().durum().mod === "antrenman");

      // --- kayıt güvenliği: bozuk kayıt → varsayılan, ham metin silinmez ---
      kayitYaz("{bozuk json", "tr"); w = await ac();
      T("arayüz: bozuk kayıtla menü açılır (ilk açılış rehberli soru olabilir)", H().faz() === "menu" || H().faz() === "oyun", H().faz());
      T("arayüz: bozuk kayıt hiçbir zaman kaybolmaz (yerinde ya da -bozuk yedeğinde)", localStorage.getItem("hangi-torba-v1") === "{bozuk json" || localStorage.getItem("hangi-torba-v1-bozuk") === "{bozuk json");
      H().kaydet(); await bekle(100);
      T("arayüz: ilk kayıtta bozuk ham metin -bozuk anahtarına saklanır", localStorage.getItem("hangi-torba-v1-bozuk") === "{bozuk json", localStorage.getItem("hangi-torba-v1-bozuk"));
      T("arayüz: ilk kayıttan sonra geçerli kayıt yazılır", (() => { try { return typeof JSON.parse(localStorage.getItem("hangi-torba-v1")).max === "number"; } catch (e) { return false; } })());
      kayitYaz("[1,2,3]", "tr"); w = await ac();
      T("arayüz: dizi kayıt (geçersiz tür) → çökmeden varsayılan", H().S().max === 1 && (H().faz() === "menu" || H().faz() === "oyun"));
      kayitYaz({ max: 500, kristal: -4, y: { "x": 9 }, ay: { ses: "evet" }, gorulen: null }, "tr"); w = await ac();
      T("arayüz: değerleri bozuk kayıt temizlenir (max≤120, kristal≥0)", H().S().max <= 120 && H().S().kristal >= 0 && typeof H().S().gorulen === "object" && H().S().gorulen !== null, JSON.stringify([H().S().max, H().S().kristal]));
      T("arayüz: konsol hatası yok", hatalar0.length === 0, hatalar0.join(" | "));
    } catch (e) {
      T("arayüz: beklenmedik özel durum", false, String(e && e.stack || e));
    } finally {
      if (fr) fr.remove();
      // yedeği geri koy: bu oyunun anahtarlarını sil, yedektekileri yaz
      tum().forEach(k => localStorage.removeItem(k));
      Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k]));
    }
  }

  function bitirOzet() {
    const ozetMetin = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    if (NODE) {
      console.log(ozetMetin); hatalar.slice(0, 40).forEach(h => console.log("  ✗ " + h)); if (bad) process.exitCode = 1;
    } else {
      document.title = ozetMetin;
      const cik = document.getElementById("cikti"); if (cik) cik.textContent = ozetMetin + "\n" + hatalar.map(h => "✗ " + h).join("\n");
      window.TEST = { ok, bad, hatalar };
    }
  }
  swKontrol().catch(e => T("sw kontrolü çöktü", false, String(e)))
    .then(() => (NODE ? null : arayuz()))
    .catch(e => T("arayüz testi çöktü", false, String(e && e.stack || e)))
    .then(bitirOzet);
})();
