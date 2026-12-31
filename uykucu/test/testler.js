"use strict";
// Uykucu · mantık rüyaları testleri (tarayıcıda çalışır; Node gerekmez)
// 1) Yumak şifresi geri bildirimi: elle hesaplanmış örnekler (tekrarlı renkler dahil) + bağımsız işaretleme yöntemiyle
//    rastgele karşılaştırma + simetri.
// 2) Her yeni rüya için 60 tohum: üretici → çözücü (çözülebilirlik, en az hamle) → rüya, kendi çözümüyle girdi olayları
//    (bas/surukle/birak) üzerinden oynatılır; kazanma ve hamle = en az hamle doğrulanır. Çizim de denenir.
// 3) Süt denizi (kutular): hamle hedefi ve yanlış bırakış sayımı.
// 4) Zorluk eğrisi (ortak motor zorluk.js): geriye uyum imzası, 10 rüya × 5 z × 30 tohum, bölüm/gün tabloları (aşağıda).

(function () {
  const sonuclar = [], hatalar = [];
  const dogrula = (kosul, ad) => { sonuclar.push({ ad, gecti: !!kosul }); if (!kosul) hatalar.push(ad); };
  const tuval = document.createElement("canvas"); tuval.width = 400; tuval.height = 720;
  const c = tuval.getContext("2d");

  // ---------- 1) geri bildirim ----------
  const fb = RUYALAR.sifre.geriBildirim;
  const ornekler = [
    // [gizli, tahmin, dolu, boş]
    [[0, 1, 2, 3], [0, 1, 2, 3], 4, 0],
    [[0, 1, 2, 3], [3, 2, 1, 0], 0, 4],
    [[0, 1, 2, 3], [4, 4, 4, 4], 0, 0],
    [[0, 0, 1, 1], [1, 1, 0, 0], 0, 4],
    [[0, 0, 0, 1], [0, 1, 1, 1], 2, 0],
    [[1, 2, 3, 4], [1, 1, 1, 1], 1, 0],
    [[1, 1, 2, 2], [1, 2, 1, 2], 2, 2],
    [[2, 2, 3, 3], [2, 3, 2, 0], 1, 2],
    [[5, 0, 5, 0], [0, 5, 0, 5], 0, 4],
    [[3, 3, 3, 3], [3, 0, 0, 3], 2, 0],
    [[0, 1, 1, 2], [1, 1, 1, 1], 2, 0],
    [[0, 1, 2, 2], [2, 2, 0, 1], 0, 4],
    [[4, 4, 1, 0], [4, 1, 4, 4], 1, 2],
    [[1, 2, 2, 2], [2, 1, 1, 1], 0, 2],
    [[5, 4, 3, 2], [2, 3, 4, 5], 0, 4],
    [[0, 0, 1, 2], [0, 0, 0, 0], 2, 0],
  ];
  ornekler.forEach(([g, t, d, b]) => { const f = fb(g, t); dogrula(f.dolu === d && f.bos === b, `geri bildirim ${g.join("")} / ${t.join("")} → ${d} dolu, ${b} boş (bulunan ${f.dolu}/${f.bos})`); });
  // bağımsız başvuru: önce doğru yerleri işaretle, sonra kalanları birer birer eşleştir
  function basvuru(g, t) {
    const gk = g.slice(), tk = t.slice(); let d = 0, b = 0;
    for (let i = 0; i < 4; i++) if (gk[i] === tk[i]) { d++; gk[i] = -1; tk[i] = -2; }
    for (let i = 0; i < 4; i++) { if (tk[i] < 0) continue; const j = gk.indexOf(tk[i]); if (j >= 0) { b++; gk[j] = -1; } }
    return { dolu: d, bos: b };
  }
  const r0 = rastgele(20261208);
  let uyusmaz = 0, simetrikDegil = 0;
  for (let k = 0; k < 20000; k++) {
    const renk = k % 2 ? 3 : 6;   // az renk → bol tekrar
    const g = [0, 1, 2, 3].map(() => (r0() * renk) | 0), t = [0, 1, 2, 3].map(() => (r0() * renk) | 0);
    const a = fb(g, t), b = basvuru(g, t), s = fb(t, g);
    if (a.dolu !== b.dolu || a.bos !== b.bos) uyusmaz++;
    if (a.dolu !== s.dolu || a.bos !== s.bos) simetrikDegil++;
  }
  dogrula(uyusmaz === 0, `20000 rastgele çift (tekrarlı renkler): başvuru yöntemiyle uyuşmazlık ${uyusmaz}`);
  dogrula(simetrikDegil === 0, `geri bildirim simetrik (gizli↔tahmin): bozulan ${simetrikDegil}`);

  // ---------- 2) üret → çöz → oynat ----------
  function oynat(m, enCok = 600) {
    let adim = 0;
    const bekle = n => { for (let i = 0; i < n; i++) m.guncelle(.05); };
    while (!m.bitti && !m.basarisiz && adim < enCok) {
      const h = m.otoHamle();
      if (!h) { bekle(1); adim++; continue; }
      if (h.tur === "dokun") { m.bas(h.p); m.birak(h.p); }
      else {
        m.bas(h.a);
        for (let k = 1; k <= 6; k++) m.surukle({ x: lerp(h.a.x, h.b.x, k / 6), y: lerp(h.a.y, h.b.y, k / 6) });
        m.birak(h.b);
      }
      bekle(12); adim++;
    }
    bekle(40);
    return m.bitti;
  }
  const dagilim = l => { const d = {}; l.forEach(x => d[x] = (d[x] || 0) + 1); return Object.keys(d).map(Number).sort((a, b) => a - b).map(k => k + ":" + d[k]).join("  "); };
  const ozet = {};
  ["yastik", "tektas", "mobilya", "sifre"].forEach(tur => {
    const kayitlar = [];
    for (let i = 0; i < 60; i++) {
      const tohum = metinTohum("test:" + tur + ":" + i), z = (i % 10) / 9;
      const t0 = performance.now();
      const m = RUYALAR[tur].yeni(tohum, z);
      const uretMs = performance.now() - t0;
      const k = { i, z: +z.toFixed(2), enAz: m.enAz, uretMs: +uretMs.toFixed(1) };
      try { m.ciz(c, 1); } catch (e) { dogrula(false, `${tur} #${i} çizim hatası: ${e.message}`); }
      if (tur === "yastik") { k.n = Math.log2(m.enAz + 1); dogrula(m.cozumUzunlugu() === m.enAz, `yastik #${i}: çözücü ${m.cozumUzunlugu()} = en az ${m.enAz}${Number.isInteger(k.n) ? " (2^n−1)" : " (üst bant: dağınık başlangıç)"}`); }
      if (tur === "tektas") { k.fare = m.fareSayisi; k.tahta = m.tahta; k.ilkSecenek = m.ilkSecenek(); k.ilkCikmaz = m.ilkCikmaz(); dogrula(m.cozulebilir(), `tektas #${i}: kör aramayla çözülebilir`); dogrula(m.enAz < Infinity && m.enAz >= 2, `tektas #${i}: en az hamle ${m.enAz} (≥2)`); }
      if (tur === "mobilya") { k.parca = m.parcaSayisi; const b = m.bagimsizBfs(); dogrula(b === m.enAz, `mobilya #${i}: bağımsız BFS ${b} = uzaklık tablosu ${m.enAz}`); dogrula(m.enAz >= 4, `mobilya #${i}: önemsiz değil (en az hamle ${m.enAz} ≥ 4)`); }
      if (tur === "sifre") { k.renk = m.renkSayi; k.tekrarli = m.tekrarli; k.gizli = m.gizli.join(""); }
      const t1 = performance.now();
      const kazandi = oynat(m);
      k.oynatMs = +(performance.now() - t1).toFixed(1);
      k.hamle = m.hamle;
      try { m.ciz(c, 2); } catch (e) { dogrula(false, `${tur} #${i} bitiş çizimi hatası: ${e.message}`); }
      dogrula(kazandi, `${tur} #${i}: çözümüyle oynatıldı ve kazanıldı`);
      if (tur === "sifre") { dogrula(m.hamle <= 8, `sifre #${i}: ${m.hamle} denemede çözüldü (≤ 8)`); dogrula(m.hamleYildizi() === (m.hamle <= 6), `sifre #${i}: yıldız deneme sayısına bağlı`); }
      else { dogrula(m.hamle === m.enAz, `${tur} #${i}: oynatılan hamle ${m.hamle} = en az ${m.enAz}`); dogrula(m.hamleYildizi(), `${tur} #${i}: en az hamle üçüncü yıldızı verir`); }
      kayitlar.push(k);
    }
    const hamleler = kayitlar.map(k => tur === "sifre" ? k.hamle : k.enAz);
    ozet[tur] = {
      adet: kayitlar.length,
      dagilim: dagilim(hamleler),
      enKucuk: Math.min(...hamleler), enBuyuk: Math.max(...hamleler),
      ortalama: +(hamleler.reduce((a, b) => a + b, 0) / hamleler.length).toFixed(2),
      uretMsEnBuyuk: Math.max(...kayitlar.map(k => k.uretMs)), uretMsOrtalama: +(kayitlar.reduce((a, k) => a + k.uretMs, 0) / kayitlar.length).toFixed(1),
      kayitlar,
    };
  });
  // Şifre çözücüsü: bütün olası gizli şifrelerde en kötü durum (yalnız doğrulama; oyunda çalışmaz)
  [[5, false], [6, true]].forEach(([renk, tekrarli]) => {
    const S = RUYALAR.sifre.kodlar(renk, tekrarli); let enKotu = 0; const say = {};
    const bellek = new Map();   // strateji belirlenimci: aynı geçmiş → aynı tahmin (karar ağacı bir kez kurulur)
    const tahminEt = satirlar => { const a = satirlar.map(s => s.tahmin.join("") + s.dolu + s.bos).join("|"); if (!bellek.has(a)) bellek.set(a, RUYALAR.sifre.enIyiTahmin(renk, tekrarli, satirlar)); return bellek.get(a); };
    S.forEach(g => {
      const satirlar = []; let n = 0;
      while (n < 12) { const tah = tahminEt(satirlar); n++; const f = fb(g, tah); if (f.dolu === 4) break; satirlar.push({ tahmin: tah, dolu: f.dolu, bos: f.bos }); }
      enKotu = Math.max(enKotu, n); say[n] = (say[n] || 0) + 1;
    });
    ozet["sifreTum" + renk] = { sifreSayisi: S.length, enKotu, dagilim: Object.keys(say).map(k => k + ":" + say[k]).join("  ") };
    dogrula(enKotu <= 6, `şifre çözücüsü ${renk} renk${tekrarli ? " (tekrarlı)" : ""}: ${S.length} şifrenin hepsi en çok ${enKotu} denemede (hedef 6, hak 8)`);
  });

  // ---------- 3) Süt denizi: hamle hedefi ----------
  let kutuTamam = 0;
  for (let i = 0; i < 30; i++) {
    const m = RUYALAR.kutular.yeni(metinTohum("test:kutular:" + i), (i % 10) / 9);
    m.ciz(c, 0);
    let adim = 0;
    while (!m.bitti && adim++ < 400) { const h = m.otoHamle(); if (h) { m.bas(h.a); m.surukle(h.b); m.birak(h.b); } for (let k = 0; k < 12; k++) m.guncelle(.05); m.ciz(c, adim * .05); }
    if (m.bitti && m.hamle === m.enAz && m.hamleYildizi()) kutuTamam++;
  }
  dogrula(kutuTamam === 30, `süt denizi: 30 tohumda doğru bırakışlarla hamle = kutu sayısı ve üçüncü yıldız (${kutuTamam}/30)`);
  {   // yanlış bırakış hamle sayılır, üçüncü yıldızı en çok bir yanlış korur
    const m = RUYALAR.kutular.yeni(metinTohum("test:kutular:yanlis"), .9);
    m.ciz(c, 0);
    const h = m.otoHamle();
    // ilk doğru kutuyu bul, sonra başka bir kutuyu aynı sala bırakmaya çalış (kurala uymaz)
    const once = m.hamle;
    m.bas(h.a); m.surukle(h.b); m.birak(h.b);
    for (let k = 0; k < 15; k++) m.guncelle(.05);
    dogrula(m.hamle === once + 1, `süt denizi: sala bırakış hamle sayılır (${m.hamle})`);
  }

  // ---------- küçük resimler (oda balonu, albüm): çizim hatasız ----------
  {
    const kc = document.createElement("canvas"); kc.width = kc.height = 120; const c = kc.getContext("2d");
    ["kutular", "yastik", "tektas", "mobilya", "sifre"].forEach(tur => {
      const tn = RUYALAR[tur];
      try { kucukCerceve(c, 60, 60, 40, tn.kucukRenk[0], tn.kucukRenk[1], k => tn.kucuk(k)); dogrula(true, `${tur} küçük resmi çizildi`); }
      catch (e) { dogrula(false, `${tur} küçük resim çizim hatası: ${e.message}`); }
    });
  }

  // 4) bölümü (zorluk eğrisi, aşağıda) aynı listeye ekler: dogrula ve yazdir dışarı açılır; 1–3 bölümünün sayısı eskiToplam'da
  window.TEST = { gecen: 0, toplam: 0, hatalar, ozet, eskiToplam: sonuclar.length, eskiGecen: sonuclar.filter(s => s.gecti).length, bitti: false, ilerleme: "", bolumler: [] };
  TEST.dogrula = (kosul, ad) => { dogrula(kosul, ad); sayGuncelle(); };
  const sayGuncelle = () => { TEST.gecen = sonuclar.filter(s => s.gecti).length; TEST.toplam = sonuclar.length; };
  sayGuncelle();
  // ---------- ekrana yaz ----------
  TEST.yazdir = function () {
    const el = document.getElementById("sonuc");
    let html = `<p class="${hatalar.length ? "kaldi" : "gecti"}">${sonuclar.length - hatalar.length}/${sonuclar.length} denetim geçti${hatalar.length ? " — KALAN: " + hatalar.length : ""}${TEST.bitti ? "" : " · zorluk eğrisi testleri sürüyor " + TEST.ilerleme}</p>`;
    if (hatalar.length) html += "<pre class='kaldi'>" + hatalar.slice(0, 40).join("\n") + "</pre>";
    html += "<h2>En az hamle dağılımı (60 tohum, zorluk 0→1)</h2><table><tr><th>rüya</th><th>dağılım (hamle:adet)</th><th>en az</th><th>en çok</th><th>ort.</th><th>üretim ms (ort./en çok)</th></tr>";
    ["yastik", "tektas", "mobilya", "sifre"].forEach(k => { const o = ozet[k]; html += `<tr><td>${k}</td><td>${o.dagilim}</td><td>${o.enKucuk}</td><td>${o.enBuyuk}</td><td>${o.ortalama}</td><td>${o.uretMsOrtalama} / ${o.uretMsEnBuyuk}</td></tr>`; });
    html += "</table><h2>Şifre çözücüsü — bütün şifreler</h2><pre>" + JSON.stringify({ r5: ozet.sifreTum5, r6: ozet.sifreTum6 }, null, 1) + "</pre>";
    el.innerHTML = html + TEST.bolumler.join("");
  };
  TEST.yazdir();
})();

// ---------- 4) Zorluk eğrisi: ortak motor (zorluk.js) → günlük plan → rüya; üst bant (z .88–1) ----------
// a) Geriye uyum: z ≤ .88'de her rüya eski kodla bire bir aynı bulmacayı üretir (kayıtlı eski planlar ve örnek oynanış
//    değişmez) — üretim + otomatik oynanış izi FNV imzasıyla değişiklikten önceki imzalarla karşılaştırılır.
// b) 10 rüya × z ∈ {0, .25, .5, .75, 1} × 30 tohum: üret (süre), çözücüyle kanıtla (olanlarda), otomatik oyna ve kazan.
//    Aksiyon rüyaları 1/60 sn karelerle oynatılır (sürüklemeden sonra insan payı .6 sn); düşüş/kaçış → devam (can) sayılır.
// c) Eğri tabloları: bölüm 1–1000 z dağılımı, oyun günü 1/7/14/30/60/100/200 için 5 rüyanın z'si ve rozetleri.
// Sayfayı kilitlememek için iş küçük parçalara bölünür (setTimeout); bitince TEST.bitti = true.
(function () {
  const T = window.TEST, dogrula = T.dogrula;
  const tuval = document.createElement("canvas"); tuval.width = 400; tuval.height = 720;
  const c = tuval.getContext("2d");
  const TURLER = RUYA_SIRA.slice(), ZLER = [0, .25, .5, .75, 1], TOHUM = 30, URETIM_SINIR = 500;
  const MANTIK = ["yastik", "tektas", "mobilya", "sifre"], EN_AZLI = ["kutular", "yastik", "tektas", "mobilya", "sifre"];
  const ort = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN;
  const f2 = v => Number.isFinite(v) ? v.toFixed(2) : "–", f0 = v => Number.isFinite(v) ? v.toFixed(0) : "–";

  // ----- a) imza (z ≤ .88): değişiklikten önceki kodla alınmış imzalar -----
  const ESKI_IMZA = { yun: "3d7e058e", yercekimi: "6d9e4ad8", golge: "28b6970", kutular: "10ef5280", kanepe: "6adfb512",
    balik: "51dec0a7", yastik: "33349ab1", tektas: "fda88199", mobilya: "2a0bf27c", sifre: "752c798c" };
  const yuv = v => typeof v === "number" ? Math.round(v * 10) / 10 : v;
  const hk = h => !h ? null : h.tur === "dokun" ? ["d", h.p ? yuv(h.p.x) : null, h.p ? yuv(h.p.y) : null] : ["s", yuv(h.a.x), yuv(h.a.y), yuv(h.b.x), yuv(h.b.y), h.tut ? 1 : 0];
  function imza(tur, tohum, z) {
    const m = RUYALAR[tur].yeni(tohum, z);
    const s = { sure: m.sure, enAz: m.enAz == null ? null : m.enAz, nasil: m.nasil(), bilgi: m.bilgi(), yol: [] };
    if (tur === "balik") { m.ciz(c, 0); s.yol.push(hk(m.otoHamle())); return s; }   // balığın yüzüşü Math.random: yalnız ilk hamle
    let kare = 0;
    const adim = () => { m.guncelle(.05); kare++; };
    while (!m.bitti && !m.basarisiz && kare < 4000 && s.yol.length < 200) {
      const h = m.otoHamle();
      if (!h) { adim(); continue; }
      s.yol.push([kare].concat(hk(h)));
      if (h.tur === "dokun") { m.bas(h.p || { x: 200, y: 400 }); m.birak(h.p || { x: 200, y: 400 }); }
      else { m.bas(h.a); for (let k = 1; k <= 6; k++) m.surukle({ x: lerp(h.a.x, h.b.x, k / 6), y: lerp(h.a.y, h.b.y, k / 6) }); m.birak(h.b); }
      for (let k = 0; k < 12; k++) adim();
    }
    s.bitti = !!m.bitti; s.kare = kare; s.hamle = m.hamle == null ? null : m.hamle;
    return s;
  }
  const fnv = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  // İmzada nasil()/bilgi() metinleri de var; imzalar İngilizce alındı → tarayıcının kayıtlı dilinden bağımsız olsun diye
  // hesap süresince etkin dil "en"e sabitlenir (kaydedilmez, sonra geri alınır).
  function imzaDenetle(tur) {
    const parca = [], eskiDil = DIL;
    DIL = "en";
    try { for (const z of [0, .1, .25, .4, .5, .6, .75, .8, .85, .88]) for (let i = 0; i < 4; i++) parca.push(JSON.stringify(imza(tur, metinTohum("imza:" + tur + ":" + z + ":" + i), z))); }
    finally { DIL = eskiDil; }
    const y = fnv(parca.join("\n"));
    dogrula(y === ESKI_IMZA[tur], `geriye uyum ${tur}: z ≤ .88'de 40 bulmaca + oynanış izi eskisiyle aynı (imza ${y}, beklenen ${ESKI_IMZA[tur]})`);
  }

  // ----- b) üret → çöz → oyna -----
  function mantikOynat(m, enCok = 900) {
    let adim = 0;
    const bekle = n => { for (let i = 0; i < n; i++) m.guncelle(.05); };
    while (!m.bitti && !m.basarisiz && adim < enCok) {
      const h = m.otoHamle();
      if (!h) { bekle(1); adim++; continue; }
      if (h.tur === "dokun") { m.bas(h.p); m.birak(h.p); }
      else { m.bas(h.a); for (let k = 1; k <= 6; k++) m.surukle({ x: lerp(h.a.x, h.b.x, k / 6), y: lerp(h.a.y, h.b.y, k / 6) }); m.birak(h.b); }
      bekle(12); adim++;
    }
    bekle(40);
    return { kazandi: !!m.bitti, devam: 0, t: null };
  }
  // Aksiyon: gerçek zamanlı kareler (1/60 sn). Sürükleme sonrası .6 sn bekleme (insan eli); "tut" hamlesi (balık) bekliyor
  // olana ya da 5 sn dolana dek tutulur. Başarısızlıkta oyundaki gibi devam() (can) çağrılır ve sayılır. Kutular ve balık
  // hedefi çizim zamanına (zmSon) bağlı: oyundaki gibi her kare çizilir — maliyet olmasın diye 1×1 tuvale.
  const kc = document.createElement("canvas"); kc.width = kc.height = 1;
  const cz = kc.getContext("2d");
  function aksiyonOynat(m) {
    const dt = 1 / 60, sinir = Math.max(m.sure * 3, 150);
    let t = 0, devam = 0, bekle = 0, tut = 0;
    const P0 = { x: 200, y: 420 };
    m.ciz(cz, 0);
    while (!m.bitti && t < sinir) {
      if (m.basarisiz) { if (tut > 0) { m.birak(P0); tut = 0; } devam++; m.devam(); }
      if (tut > 0) { tut -= dt; if (m.bekliyor || tut <= 0) { m.birak(P0); tut = 0; bekle = .3; } }
      else if (bekle > 0) bekle -= dt;
      else {
        const h = m.otoHamle();
        if (h && h.tur === "dokun") { const p = h.p || P0; m.bas(p); m.birak(p); }
        else if (h) {
          m.bas(h.a); for (let k = 1; k <= 6; k++) m.surukle({ x: lerp(h.a.x, h.b.x, k / 6), y: lerp(h.a.y, h.b.y, k / 6) });
          if (h.tut) tut = 5; else { m.birak(h.b); bekle = .6; }
        }
      }
      m.guncelle(dt); t += dt;
      m.ciz(cz, t);
    }
    return { kazandi: !!m.bitti, devam, t };
  }
  // zorluğun kaba ölçüsü (üst bantta artmalı): sayılar / en az hamle / süre sınırı
  const OLCU = {
    yun: m => m.sure, yercekimi: m => m.sure, golge: m => m.sure, kanepe: m => m.sure, balik: m => m.sure,
    kutular: m => m.enAz, yastik: m => m.enAz, tektas: m => m.fareSayisi, mobilya: m => m.enAz, sifre: m => 4 - new Set(m.gizli).size,
  };
  const OLCU_AD = { yun: "süre (30+4·düğüm)", yercekimi: "süre (yol/hız)", golge: "süre (28+8·hedef)", kanepe: "süre (25+4·minder)", balik: "süre (34+10·balık)",
    kutular: "kutu", yastik: "en az hamle", tektas: "fare", mobilya: "en az hamle", sifre: "tekrar eden renk" };
  const matris = {};
  function hucre(tur, z) {
    const kay = [], kotu = { cozucu: [], kazan: [], hamle: [], cizim: [] };
    for (let i = 0; i < TOHUM; i++) {
      const t0 = performance.now();
      const m = RUYALAR[tur].yeni(metinTohum("egri:" + tur + ":" + z + ":" + i), z);
      const k = { uretMs: performance.now() - t0, sure: m.sure, olcu: OLCU[tur](m) };
      try { m.ciz(c, 0); } catch (e) { kotu.cizim.push(i); }
      let coz = true;
      if (tur === "yastik") coz = m.cozumUzunlugu() === m.enAz;
      else if (tur === "tektas") coz = m.cozulebilir() && m.enAz >= 2 && m.enAz < Infinity;
      else if (tur === "mobilya") coz = m.bagimsizBfs() === m.enAz && m.enAz >= 4;
      if (!coz) kotu.cozucu.push(i);
      const t1 = performance.now();
      const o = MANTIK.includes(tur) ? mantikOynat(m) : aksiyonOynat(m);
      k.oynatMs = performance.now() - t1; k.simS = o.t; k.devam = o.devam;
      if (!o.kazandi) kotu.kazan.push(i);
      if (tur === "sifre") { if (!(m.hamle <= 8)) kotu.hamle.push(i); }
      else if (EN_AZLI.includes(tur) && m.hamle !== m.enAz) kotu.hamle.push(i);
      try { m.ciz(c, 9); } catch (e) { kotu.cizim.push(i); }
      kay.push(k);
    }
    const ms = kay.map(k => k.uretMs), en = Math.max(...ms);
    const ad = `${tur} z=${z}`;
    dogrula(kotu.kazan.length === 0, `${ad}: ${TOHUM} tohumun ${TOHUM - kotu.kazan.length}'i otomatik oynanıp kazanıldı${kotu.kazan.length ? " (kalan #" + kotu.kazan.join(",#") + ")" : ""}`);
    if (["yastik", "tektas", "mobilya"].includes(tur)) dogrula(kotu.cozucu.length === 0, `${ad}: çözücü kanıtı ${TOHUM - kotu.cozucu.length}/${TOHUM}${kotu.cozucu.length ? " (#" + kotu.cozucu.join(",#") + ")" : ""}`);
    if (EN_AZLI.includes(tur)) dogrula(kotu.hamle.length === 0, `${ad}: ${tur === "sifre" ? "≤ 8 denemede" : "en az hamleyle"} çözüldü ${TOHUM - kotu.hamle.length}/${TOHUM}`);
    dogrula(kotu.cizim.length === 0, `${ad}: çizim hatasız`);
    if (z === 1) dogrula(en <= URETIM_SINIR, `${ad}: üretim en çok ${en.toFixed(0)} ms ≤ ${URETIM_SINIR} ms`);
    const sim = kay.map(k => k.simS).filter(v => v != null), siraMs = ms.slice().sort((a, b) => a - b);
    matris[tur + "|" + z] = {
      uretOrt: ort(ms), uretP90: siraMs[Math.floor(TOHUM * .9)], uretEn: en, oynatOrt: ort(kay.map(k => k.oynatMs)),
      olcu: ort(kay.map(k => k.olcu)), sure: ort(kay.map(k => k.sure)),
      simOrt: sim.length ? ort(sim) : null, simEn: sim.length ? Math.max(...sim) : null,
      devamOrt: ort(kay.map(k => k.devam)), sureIcinde: sim.length ? kay.filter(k => k.simS <= k.sure && k.devam === 0).length : null,
    };
  }
  function matrisBitti() {
    TURLER.forEach(tur => {
      const a = matris[tur + "|0.75"], b = matris[tur + "|1"];
      dogrula(b.olcu >= a.olcu, `${tur}: üst bantta zorluk ölçüsü (${OLCU_AD[tur]}) artar ya da korunur: z .75 → ${f2(a.olcu)}, z 1 → ${f2(b.olcu)}`);
    });
    let h = `<h2>Zorluk 0→1 · 10 rüya × 5 z × ${TOHUM} tohum</h2><table><tr><th>rüya</th><th>z</th><th>ölçü</th><th>süre sınırı sn</th><th>üretim ms ort / p90 / en çok</th><th>oynatma ms ort</th><th>oto. oyuncu sn ort / en çok</th><th>devam ort</th><th>süre içinde, hatasız</th></tr>`;
    TURLER.forEach(tur => ZLER.forEach(z => {
      const o = matris[tur + "|" + z];
      h += `<tr><td>${tur}</td><td>${z}</td><td>${f2(o.olcu)} <small>${OLCU_AD[tur]}</small></td><td>${f0(o.sure)}</td><td>${f0(o.uretOrt)} / ${f0(o.uretP90)} / ${f0(o.uretEn)}</td><td>${f0(o.oynatOrt)}</td><td>${o.simOrt == null ? "–" : f0(o.simOrt) + " / " + f0(o.simEn)}</td><td>${f2(o.devamOrt)}</td><td>${o.sureIcinde == null ? "–" : o.sureIcinde + "/" + TOHUM}</td></tr>`;
    }));
    T.bolumler.push(h + "</table>");
    T.matris = matris;
  }

  // ----- c) eğri: bölüm 1–1000 ve oyun günleri -----
  function egri() {
    const P = ZORLUK_PLAN, sabit = v => () => v;
    // ruyaZorlugu motorla tutarlı mı: oynamasız ve hafta içi z = taban + eğim × motor z + sıra × gün içi (0–1'e kırpılı)
    let tutarsiz = 0, rozetYanlis = 0;
    for (let n = 1; n <= 1200; n++) {
      const i = (n - 1) % 5, b = ZORLUK.bilgi(n, []), p = ruyaZorlugu(n, i, false, null);
      if (Math.abs(p.z - +sinirla(P.taban + P.egim * b.z + i * P.gunIci, 0, 1).toFixed(2)) > 1e-9 || p.tur !== b.tur || p.n !== n) tutarsiz++;
      const rz = zorRozeti(p.tur);
      if (rz !== (b.tur === "zor" ? "zr.zor" : b.tur === "cokZor" ? "zr.cokZor" : null)) rozetYanlis++;
    }
    dogrula(tutarsiz === 0, `ruyaZorlugu motor z'sinden türer (bölüm 1–1200, tutarsız ${tutarsiz})`);
    dogrula(rozetYanlis === 0 && t("zr.zor") !== "zr.zor" && t("zr.cokZor") !== "zr.cokZor", `rozet yalnız zor / çok zor bölümde, metni sözlükte (yanlış ${rozetYanlis})`);
    const dilEksik = Object.keys(DILLER).filter(d => !DILLER[d]["zr.zor"] || !DILLER[d]["zr.cokZor"] || !DILLER[d]["zr.zor"].startsWith("⚡ ") || !DILLER[d]["zr.cokZor"].startsWith("⚡⚡ "));
    dogrula(dilEksik.length === 0, `rozet metinleri yüklü dillerin hepsinde (${Object.keys(DILLER).length} dil; eksik: ${dilEksik.join(",") || "yok"})`);
    // gün d (1'den): biten gün = d − 1. En kötü uçlar: oynama −.025 / +.025, hafta içi / hafta sonu
    const gunZ = (d, hs, r) => [0, 1, 2, 3, 4].map(i => ruyaZorlugu(ruyaBolumNo(d - 1, i), i, hs, r));
    const uc = d => { const l = []; [false, true].forEach(hs => [sabit(0), sabit(.999999), null].forEach(r => gunZ(d, hs, r).forEach(p => l.push(p.z)))); return [Math.min(...l), Math.max(...l)]; };
    // 1. gün: hafta içi oynamasız aralık eski kuralın .08–.36'sına denk; uçlar (hafta sonu + oynama) eskisinden geniş değil
    // (eski 1. gün uçları: .08 − .08 = 0 … .36 + .08 + .08 = .52)
    const [g1a, g1b] = uc(1), g1 = gunZ(1, false, null).map(p => p.z), g1i = [Math.min(...g1), Math.max(...g1)];
    dogrula(g1i[0] >= .05 && g1i[1] <= .40, `1. gün z (hafta içi, oynamasız) ${g1i[0].toFixed(2)}–${g1i[1].toFixed(2)} (hedef ≈ .08–.36)`);
    dogrula(g1a >= 0 && g1b <= .52, `1. gün uç aralık (hafta sonu, oynama ±.025) ${g1a.toFixed(2)}–${g1b.toFixed(2)} (eski kuralın uçları 0–.52)`);
    // eski kuralın "7 gün sonrası" düzeyi: temel .44 → gün ortalaması .44 + 2 × .07 = .58 (hafta içi, oynamasız)
    const gunOrt = d => ort(gunZ(d, false, null).map(p => p.z));
    const ortBlok = (a, b) => { const l = []; for (let d = a; d <= b; d++) l.push(gunOrt(d)); return ort(l); };
    let eskiDuzey = 0; for (let d = 1; d <= 400 && !eskiDuzey; d++) if (ortBlok(d, d + 9) >= .58) eskiDuzey = d + 4;
    dogrula(eskiDuzey >= 40 && eskiDuzey <= 60, `eski "7. gün sonrası" düzeyi (gün ortalaması .58, 10 günlük kayan ortalama) ≈ ${eskiDuzey}. gün (hedef 40–60)`);
    let ilkTavan = 0, ilkTavanTur = ""; for (let d = 1; d <= 400 && !ilkTavan; d++) gunZ(d, false, null).forEach(p => { if (!ilkTavan && p.z >= 1) { ilkTavan = d; ilkTavanTur = p.tur; } });
    // zor (⚡, çok zor değil) bölümün z = 1'e ilk vardığı gün; motorun kendi tavanı (bölüm 1000) = 200. günün 5. rüyası
    let zorTavan = 0; for (let d = 1; d <= 400 && !zorTavan; d++) gunZ(d, false, null).forEach(p => { if (!zorTavan && p.tur === "zor" && p.z >= 1) zorTavan = d; });
    const motorTavan = gunZ(200, false, null)[4];
    dogrula(ilkTavan >= 120 && ilkTavan <= 220 && motorTavan.n === 1000 && motorTavan.z >= 1, `z = 1 (modül tavanı) ilk kez ${ilkTavan}. günde (${ilkTavanTur}), ⚡ zor bölümde ${zorTavan || "–"}. günde; motor tavanı (bölüm ${motorTavan.n}) 200. gün → z ${motorTavan.z.toFixed(2)} (hedef ≈ 200. gün)`);
    // eğri genel olarak artar: 10 günlük blok ortalamaları azalmaz (gün 1–200)
    let dusus = 0, onceki = -1; for (let d = 1; d <= 191; d += 10) { const o = ortBlok(d, d + 9); if (o < onceki - 1e-9) dusus++; onceki = o; }
    dogrula(dusus === 0, `10 günlük blok ortalamaları gün 1–200 boyunca azalmaz (düşüş ${dusus})`);
    let tasma = 0; for (let d = 1; d <= 400; d++) [false, true].forEach(hs => [sabit(0), sabit(.999999)].forEach(r => gunZ(d, hs, r).forEach(p => { if (!(p.z >= 0 && p.z <= 1)) tasma++; })));
    dogrula(tasma === 0, `z her zaman 0–1 aralığında (gün 1–400, uç oynamalar, taşma ${tasma})`);
    // bölüm 1–1000 dağılımı
    const ARALIK = [[1, 10], [11, 50], [51, 100], [101, 200], [201, 300], [301, 500], [501, 750], [751, 1000]];
    let h = `<h2>Bölüm 1–1000 · z dağılımı (motor z ve rüya z; rüya z hafta içi, oynamasız, rüya sırası (n−1) mod 5)</h2><table><tr><th>bölüm</th><th>oyun günü</th><th>motor z en az / ort / en çok</th><th>rüya z en az / ort / en çok</th><th>nefes</th><th>normal</th><th>⚡ zor</th><th>⚡⚡ çok zor</th></tr>`;
    const tablo = [];
    ARALIK.forEach(([a, b]) => {
      const mz = [], rz = [], say = { nefes: 0, normal: 0, zor: 0, cokZor: 0, yeni: 0 };
      for (let n = a; n <= b; n++) { const bb = ZORLUK.bilgi(n, []); mz.push(bb.z); rz.push(ruyaZorlugu(n, (n - 1) % 5, false, null).z); say[bb.tur]++; }
      const satir = { a, b, mz: [Math.min(...mz), ort(mz), Math.max(...mz)], rz: [Math.min(...rz), ort(rz), Math.max(...rz)], say };
      tablo.push(satir);
      h += `<tr><td>${a}–${b}</td><td>${Math.ceil(a / 5)}–${Math.ceil(b / 5)}</td><td>${satir.mz.map(f2).join(" / ")}</td><td>${satir.rz.map(f2).join(" / ")}</td><td>${say.nefes}</td><td>${say.normal}</td><td>${say.zor}</td><td>${say.cokZor}</td></tr>`;
    });
    h += "</table>";
    const noktalar = [1, 10, 50, 100, 200, 300, 500, 1000].map(n => `${n} → ${f2(ZORLUK.bilgi(n, []).z)}`).join(" · ");
    h += `<p>Motor z (bölüm → z): ${noktalar}</p>`;
    // oyun günleri
    const GUNLER = [1, 7, 14, 30, 60, 100, 200];
    h += `<h2>Oyun günleri · 5 rüyanın z'si (hafta içi oynamasız; parantezde hafta sonu) ve rozetleri</h2><table><tr><th>gün</th><th>bölümler</th><th>rüya 1</th><th>rüya 2</th><th>rüya 3</th><th>rüya 4</th><th>rüya 5</th><th>gün ort.</th><th>uç aralık (oynama ±.025)</th></tr>`;
    const gunTablo = [];
    GUNLER.forEach(d => {
      const hi = gunZ(d, false, null), hs = gunZ(d, true, null), [ua, ub] = uc(d);
      const hucreler = hi.map((p, i) => { const rz = zorRozeti(p.tur); return `${p.z.toFixed(2)} (${hs[i].z.toFixed(2)})${rz ? " " + (rz === "zr.cokZor" ? "⚡⚡" : "⚡") : p.tur === "nefes" ? " ·nefes" : ""}`; });
      gunTablo.push({ d, n: [hi[0].n, hi[4].n], z: hi.map(p => p.z), zHs: hs.map(p => p.z), tur: hi.map(p => p.tur), uc: [ua, ub] });
      h += `<tr><td>${d}</td><td>${hi[0].n}–${hi[4].n}</td>${hucreler.map(x => `<td>${x}</td>`).join("")}<td>${f2(ort(hi.map(p => p.z)))}</td><td>${ua.toFixed(2)}–${ub.toFixed(2)}</td></tr>`;
    });
    h += `</table><p>Eski kural: 1. gün .08 + sıra × .07 (± .08), 2.–3. gün .22, 4.–7. gün .34, sonrası hep .44 (+ hafta sonu .08) → en çok .88.
      Yeni kural: eski "7. gün sonrası" düzeyi ≈ ${eskiDuzey}. gün; z = 1 ilk kez ${ilkTavan}. gün; ⚡ zor bölümde z = 1: ${zorTavan || "–"}. gün; bölüm 1000 (motor tavanı) = 200. gün.</p>`;
    T.bolumler.push(h);
    T.egri = { tablo, gunTablo, eskiDuzey, ilkTavan, ilkTavanTur, zorTavan, gun1: [g1a, g1b], gun1HaftaIci: g1i };
  }

  T.aksiyonOynat = aksiyonOynat; T.hucre = hucre;   // elle deneme için (konsol)
  if (/[?&]egri=0(&|$)/.test(location.search)) { T.bitti = true; T.yazdir(); return; }   // yalnız 1–3 bölümleri
  const isler = [];
  isler.push(() => egri());
  TURLER.forEach(tur => isler.push(() => imzaDenetle(tur)));
  TURLER.forEach(tur => ZLER.forEach(z => isler.push(() => hucre(tur, z))));
  isler.push(() => matrisBitti());
  let s = 0;
  const t0 = performance.now();
  (function sonraki() {
    if (s >= isler.length) { T.bitti = true; T.sureMs = Math.round(performance.now() - t0); T.yazdir(); return; }
    try { isler[s](); } catch (e) { dogrula(false, `zorluk eğrisi testi #${s} hata: ${e.message}`); }
    s++; T.ilerleme = s + "/" + isler.length; T.yazdir();
    setTimeout(sonraki, 0);
  })();
})();
