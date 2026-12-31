"use strict";
// Uykucu · çekicilik Aşama 2 testleri (test/cekim2.html). Kayda dokunmaz: çekirdek bellek deposuyla kurulur.
(function () {
  const sonuclar = [], ornekler = {};
  const TEST = window.TEST = { bitti: false, gecen: 0, toplam: 0, hatalar: [], ornekler };
  function dene(ad, f) {
    TEST.toplam++;
    let ok = false, not = "";
    try { const r = f(); ok = r === true || (r && r.ok === true); not = r && r.not ? r.not : r === true ? "" : JSON.stringify(r); }
    catch (e) { ok = false; not = "istisna: " + (e && e.message); }
    if (ok) TEST.gecen++; else TEST.hatalar.push(ad + " — " + not);
    sonuclar.push({ ad, ok, not });
  }
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const C = Cekicilik;

  // ------------------------------------------------------------ 1. Ay Rüyası: herkese aynı, zorluk haftanın gününden
  dene("ayRuyasi aynı tarih → aynı sonuç (iki çağrı)", () => esit(ayRuyasi("2026-12-14"), ayRuyasi("2026-12-14")));
  dene("zorluk: Pazartesi kolay (z .15), Cumartesi en zor (z .70), Pazar orta", () => {
    const pzt = ayRuyasi("2026-12-14"), cmt = ayRuyasi("2026-12-19"), paz = ayRuyasi("2026-12-13");
    return { ok: pzt.haftaGunu === 1 && pzt.z === .15 && cmt.haftaGunu === 6 && cmt.z === .70 && paz.haftaGunu === 0 && paz.z === .40, not: JSON.stringify([pzt, cmt, paz]) };
  });
  dene("zorluk haftada tekdüze artar: Pzt < Sal < Çar < Per < Cum < Cmt", () => {
    const z = [14, 15, 16, 17, 18, 19].map(g => ayRuyasi("2026-12-" + g).z);
    return { ok: z.every((v, i) => i === 0 || v > z[i - 1]), not: z.join(",") };
  });
  dene("mekanik 6 günde bir döner (ardışık 6 gün → 6 farklı mekanik, hepsi tanımlı)", () => {
    const l = [8, 9, 10, 11, 12, 13].map(g => ayRuyasi("2026-12-" + String(g).padStart(2, "0")).tur);
    return { ok: new Set(l).size === 6 && l.every(k => RUYALAR[k]), not: l.join(",") };
  });
  dene("yıl geçişi ve artık gün: 2026-12-31 → 2027-01-01 → 2028-02-29 geçerli", () => {
    const l = ["2026-12-31", "2027-01-01", "2028-02-29"].map(ayRuyasi);
    return { ok: l.every(x => RUYALAR[x.tur] && x.z > 0) && l[1].gunNo === l[0].gunNo + 1, not: JSON.stringify(l) };
  });
  // aynı rüya: iki ayrı "cihaz" (iki bağımsız çekirdek kurulumu, ayrı bellek deposu) aynı tohumu ve aynı bulmacayı üretir
  const kurA = () => C.kur({ oyun: "uykucu", ad: "Uykucu", simge: "🌙", anaKayit: "uykucu-v1", depo: C.bellekDepo(), tarih: () => new Date(2026, 11, 19, 10), baglanti: false, zamanlayici: false, otomatikBildir: false, ilerleme: () => ({ seviye: 1, yildizlar: {}, toplamYildiz: 0 }) });
  function bulmacaIzi(tur, tohum, z) {
    const m = RUYALAR[tur].yeni(tohum, z), gor = new WeakSet();
    const s = JSON.stringify(m, (k, v) => { if (typeof v === "function") return undefined; if (v && typeof v === "object") { if (gor.has(v)) return "~"; gor.add(v); } return v; });
    return { enAz: m.enAz, sure: m.sure, iz: s.length + ":" + metinTohum(s) };
  }
  // Not: Şifre rüyası aynı tohumla aynı oturumda İKİNCİ kez açılınca şifreyi bilerek değiştirir (ezber olmasın; ruya/sifre.js
  // "acilis" sayacı). Bu yüzden her günün bulmaca izi sayfanın İLK açılışından alınır; iki ayrı sayfa yüklemesinin izleri
  // (TEST.ornekler.izler) dışarıda karşılaştırılır (iki cihaz). Sayfa içinde tohum ve şifre dışı mekanikler karşılaştırılır.
  ornekler.izler = {};
  dene("iki cihaz: aynı gün aynı tohum, aynı mekanik ve zorluk; şifre dışı bulmacalar birebir aynı (Pzt–Paz, 7 gün)", () => {
    const fark = [];
    for (let g = 14; g <= 20; g++) {
      const k = "2026-12-" + g;
      kurA(); const a = C.gunlukBilgi(k); kurA(); const b = C.gunlukBilgi(k);
      const ra = ayRuyasi(k), rb = ayRuyasi(k), ia = bulmacaIzi(ra.tur, a.tohum, ra.z);
      ornekler.izler[k] = ra.tur + "/" + ia.iz;
      if (a.tohum !== b.tohum || !esit(ra, rb)) fark.push(k + " tohum");
      if (ra.tur !== "sifre" && !esit(ia, bulmacaIzi(rb.tur, b.tohum, rb.z))) fark.push(k + " bulmaca");
      if (g === 14) ornekler.pazartesi = { k, tur: ra.tur, z: ra.z, tohum: a.tohum, nokta: a.nokta, iz: ia.iz };
      if (g === 19) ornekler.cumartesi = { k, tur: ra.tur, z: ra.z, tohum: a.tohum, nokta: a.nokta, iz: ia.iz };
    }
    return { ok: fark.length === 0, not: fark.join(",") };
  });
  dene("farklı gün → farklı tohum", () => { kurA(); return C.gunlukBilgi("2026-12-14").tohum !== C.gunlukBilgi("2026-12-15").tohum; });

  // ------------------------------------------------------------ 2. Seri: tarih enjeksiyonu (çekirdek bellek deposu)
  let SAAT = new Date(2026, 11, 14, 10);
  const kurS = depo => C.kur({ oyun: "uykucu", ad: "Uykucu", simge: "🌙", anaKayit: "uykucu-v1", depo, tarih: () => SAAT, baglanti: false, zamanlayici: false, otomatikBildir: false, ilerleme: () => ({ seviye: 1, yildizlar: {}, toplamYildiz: 0 }) });
  const coz = (k, y) => C.olay("bolumBitti", { gunluk: k, yildiz: y == null ? 3 : y, ipucu: 0, hamle: 9, sure: 74 });
  const depoS = C.bellekDepo();
  const seriIz = [];
  dene("seri: Pzt çöz → 1, Sal çöz → 2 (🔥 bildirimi 'seri')", () => {
    SAAT = new Date(2026, 11, 14, 10); kurS(depoS); coz("2026-12-14");
    const s1 = C.seri().uzunluk;
    SAAT = new Date(2026, 11, 15, 18); kurS(depoS); const kaz = coz("2026-12-15");
    const s2 = C.seri().uzunluk; seriIz.push(["Pzt", s1], ["Sal", s2]);
    return { ok: s1 === 1 && s2 === 2 && kaz.some(k => k.tur === "seri"), not: JSON.stringify({ s1, s2, kaz: kaz.map(k => k.tur) }) };
  });
  dene("seri: aynı gün ikinci çözüm seriyi değiştirmez, deneme sayılır, en iyisi kalır", () => {
    coz("2026-12-15", 2);
    const s = C.gunlukSonuc("2026-12-15");
    return { ok: C.seri().uzunluk === 2 && s.deneme === 2 && s.yildiz === 3, not: JSON.stringify(s) };
  });
  dene("seri: Çarşamba atlandı → Perşembe çözmeden önce 0, çözünce 1; en uzun 2 kalır", () => {
    SAAT = new Date(2026, 11, 17, 9); kurS(depoS);
    const once = C.seri().uzunluk;
    coz("2026-12-17");
    const s = C.seri(); seriIz.push(["Çar (atlandı)", "—"], ["Per önce", once], ["Per", s.uzunluk]);
    return { ok: once === 0 && s.uzunluk === 1 && s.enUzun === 2, not: JSON.stringify({ once, s }) };
  });
  dene("seri: gece 00:30'da biten bulmaca dünün sayılır (Cmt 00:30 → Cuma kaydı, seri 2)", () => {
    SAAT = new Date(2026, 11, 19, 0, 30); kurS(depoS);
    coz("2026-12-18");
    const s = C.seri(); seriIz.push(["Cum (Cmt 00:30'da)", s.uzunluk]);
    return { ok: !!C.gunlukSonuc("2026-12-18") && s.uzunluk === 2, not: JSON.stringify(s) };
  });
  dene("seri: gece 01:30'da dünün bulmacası artık sayılmaz (geçmiş gün)", () => {
    SAAT = new Date(2026, 11, 20, 1, 30); kurS(depoS);
    coz("2026-12-19");
    const d = C.durum();
    return { ok: !C.gunlukSonuc("2026-12-19") && (d.sayac.gecmisGunluk || 0) >= 1, not: JSON.stringify(d.sayac) };
  });
  dene("seri: kayıt yeniden yüklenince (aynı depo) seri ve sonuçlar korunur", () => {
    SAAT = new Date(2026, 11, 20, 12); kurS(depoS);
    const s = C.seri();   // Paz: bugün çözülmedi, dün (Cmt) yok → 0; en uzun 2
    return { ok: s.uzunluk === 0 && s.enUzun === 2 && !!C.gunlukSonuc("2026-12-17"), not: JSON.stringify(s) };
  });
  dene("misafir ve geçmiş gün bulmacası seriyi değiştirmez", () => {
    const d0 = C.durum(); C.olay("bolumBitti", { no: 342, misafir: true, yildiz: 3, ipucu: 0, hamle: 5, sure: 30 });
    const d1 = C.durum();
    return { ok: esit(d0.gunluk, d1.gunluk) && d1.misafir[342] === 3 && (d1.sayac.misafir || 0) === (d0.sayac.misafir || 0) + 1, not: JSON.stringify(d1.misafir) };
  });
  ornekler.seri = seriIz;

  // ------------------------------------------------------------ 3. Paylaşım metni (örnek)
  dene("paylaşım metni: başlık, tarih + zorluk noktası, yıldız/ipucu/hamle/süre, seri, 7 günlük 🟩⬜ (ad yok)", () => {
    SAAT = new Date(2026, 11, 18, 20); kurS(depoS);
    const s = C.paylasimMetni("2026-12-18"); ornekler.paylasim = s;
    const l = s.split("\n");
    return { ok: l.length === 5 && /Uykucu/.test(l[0]) && /●/.test(l[1]) && /⭐⭐⭐/.test(l[2]) && /👣9/.test(l[2]) && /🔥/.test(l[3]) && /^[🟩⬜]+$/u.test(l[4]) && [...l[4]].length === 7, not: s };
  });
  dene("bağlantı üretimi: ?bolum=342 ve ?gun=2026-12-18", () => {
    const a = C.baglantiUret({ bolum: 342 }), b = C.baglantiUret({ gun: "2026-12-18" }); ornekler.baglanti = [a, b];
    return { ok: /\?bolum=342$/.test(a) && /\?gun=2026-12-18$/.test(b), not: a + " " + b };
  });

  // ------------------------------------------------------------ 4. Bağlantı ayrıştırma (?bolum=N, ?gun=)
  const ay = C.saf.baglantiAyristir, BUGUN = "2026-12-10";
  [["?bolum=342", 342], ["?bolum=1", 1], ["?bolum=100000", 100000], ["?bolum=007", 7],
    ["?bolum=0", null], ["?bolum=-1", null], ["?bolum=abc", null], ["?bolum=1e9", null], ["?bolum=342x", null], ["?bolum=100001", null],
    ["?bolum=3.5", null], ["?bolum=", null], ["?bolum=%20", null], ["?bolum=1234567", null], ["", null], ["?bolum=12&bolum=13", 12]]
    .forEach(([q, b]) => dene("ayrıştır " + JSON.stringify(q) + " → bolum " + b, () => { const r = ay(q, BUGUN); return { ok: r.bolum === b, not: JSON.stringify(r) }; }));
  [["?gun=2026-12-10", "2026-12-10"], ["?gun=2026-12-01", "2026-12-01"], ["?gun=2026-12-11", null], ["?gun=2026-02-30", null], ["?gun=2026-13-01", null], ["?gun=dun", null]]
    .forEach(([q, g]) => dene("ayrıştır " + JSON.stringify(q) + " → gun " + g, () => { const r = ay(q, BUGUN); return { ok: r.gun === g, not: JSON.stringify(r) }; }));

  // ------------------------------------------------------------ 5. Kanonik bölüm planı (?bolum=N her cihazda aynı rüya)
  const tarihOf = a => { const [y, m, d] = a.split("-").map(Number); return new Date(y, m - 1, d); };
  function eskiGunPlani(a, oynanan) {   // Aşama 1'deki game.js gunPlani'nin birebir kopyası (karşılaştırma için)
    const r = rastgele(metinTohum("uykucu:" + a));
    const havuz = karistir(RUYA_SIRA.filter(k => RUYALAR[k]), r);
    let tl = havuz.slice(0, 5);
    const mantikMi = k => MANTIK_RUYALAR.includes(k);
    for (const k of havuz.slice(5)) { if (tl.filter(mantikMi).length >= 2) break; if (mantikMi(k)) tl[tl.map(mantikMi).lastIndexOf(false)] = k; }
    tl = karistir(tl, r);
    const hs = [0, 6].includes(tarihOf(a).getDay());
    const b = tl.map((_, i) => ruyaZorlugu(ruyaBolumNo(oynanan, i), i, hs, r));
    return { t: tl, z: b.map(x => x.z), n: b.map(x => x.n), k: b.map(x => x.tur) };
  }
  dene("eski günler değişmez: planUret = Aşama 1 gunPlani (120 tarih × 4 ilerleme)", () => {
    const fark = [];
    for (let i = 0; i < 120; i++) {
      const d = new Date(2026, 5, 1 + i * 3), a = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      [0, 3, 40, 199].forEach(o => {
        const y = planUret(rastgele(metinTohum("uykucu:" + a)), o, [0, 6].includes(d.getDay())), e = eskiGunPlani(a, o);
        if (!esit([y.t, y.z, y.n, y.k], [e.t, e.z, e.n, e.k])) fark.push(a + "/" + o);
      });
    }
    return { ok: fark.length === 0, not: fark.slice(0, 5).join(",") };
  });
  dene("kanonik(N): blokPlani ile aynı mekanik ve zorluk, bölüm tohumu, n = N (N = 1…500)", () => {
    const fark = [];
    for (let n = 1; n <= 500; n++) {
      const k = kanonik(n), d = Math.floor((n - 1) / 5), i = (n - 1) % 5, p = blokPlani(d);
      if (k.tur !== p.t[i] || k.z !== p.z[i] || k.k !== p.k[i] || k.tohum !== bolumTohumu(n) || p.n[i] !== n || !RUYALAR[k.tur]) fark.push(n);
    }
    return { ok: fark.length === 0, not: fark.slice(0, 5).join(",") };
  });
  dene("kanonik(342) iki kez aynı; blokPlani kopya döndürür (önbellek bozulmaz)", () => {
    const a = kanonik(342), p = blokPlani(68); p.t[1] = "X"; p.r[1].y = 3;
    const b = kanonik(342), q = blokPlani(68);
    ornekler.bolum342 = a;
    return { ok: esit(a, b) && q.t[1] !== "X" && q.r[1].y === 0, not: JSON.stringify([a, b]) };
  });
  dene("blok planında her gün en az 2 mantık rüyası ve 5 farklı mekanik (d = 0…199)", () => {
    const kotu = [];
    for (let d = 0; d < 200; d++) { const p = blokPlani(d); if (new Set(p.t).size !== 5 || p.t.filter(k => MANTIK_RUYALAR.includes(k)).length < Math.min(2, MANTIK_RUYALAR.filter(k => RUYALAR[k]).length)) kotu.push(d); }
    return { ok: kotu.length === 0, not: kotu.slice(0, 5).join(",") };
  });
  dene("geçiş günü: TOHUM_GECIS geçerli tarih ve bugünden sonra", () => /^\d{4}-\d\d-\d\d$/.test(TOHUM_GECIS) && TOHUM_GECIS > "2026-12-10");

  // ------------------------------------------------------------ 6. Süs çizimi: her süs, her pozda görünür (piksel farkı)
  const SUSLER = { bas: ["kurdele", "uyku-basligi", "cicek-taci", "yildiz-taci"], yuz: ["uyku-maskesi", "gozluk"], boyun: ["tasma", "atki"] };
  // (gölge kedi — siluet — süsü yalnız dış çizgisinde gösterir; orada yalnız hatasız çizim aranır)
  const POZLAR = [["otur", { goz: true }], ["uyku", { goz: false }], ["yuru", { goz: true }], ["ger", { goz: true, ger: .6 }], ["zipla", { goz: true }], ["yuru", { goz: true, ters: true }]];
  function ciz(poz, o, su) {
    const t = document.createElement("canvas"); t.width = 150; t.height = 150;
    const c = t.getContext("2d", { willReadFrequently: true }); c.fillStyle = "#f5e6d6"; c.fillRect(0, 0, 150, 150);
    const y = o.ters ? 40 : 128;
    kediCiz(c, 70, y, 1.5, poz, Object.assign({ t: 0 }, o, { susler: su || false }));
    return { t, d: c.getImageData(0, 0, 150, 150).data };
  }
  const fark = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) n++; return n; };
  const sayfa = document.getElementById("tuvaller");
  Object.keys(SUSLER).forEach(yuva => SUSLER[yuva].forEach(id => {
    dene("süs görünür: " + yuva + "/" + id + " (6 poz + gölge, hata yok, her pozda ≥ 12 piksel fark)", () => {
      const az = [];
      // kediCiz süs hatasını yutar (oyun durmasın); burada susCiz doğrudan çağrılır: hiçbir pozda istisna atmamalı
      const tc = document.createElement("canvas").getContext("2d");
      POZLAR.concat([["otur", { siluet: "#3b3366" }], ["ger", { goz: false }]]).forEach(([poz, o]) => susCiz(tc, poz, { [yuva]: id }, o, 1.3, !!o.goz));
      POZLAR.forEach(([poz, o], j) => {
        const bos = ciz(poz, o), sus = ciz(poz, o, { [yuva]: id }), n = fark(bos.d, sus.d);
        if (n < 12) az.push(poz + j + ":" + n);
        if (j === 0) { sus.t.title = id; sayfa.appendChild(sus.t); }
      });
      return { ok: az.length === 0, not: az.join(",") };
    });
  }));
  dene("süs yokken (KEDI_SUSLER boş, o.t verilmiş) çizim süssüz çizimle birebir aynı", () => {
    const a = ciz("otur", { goz: true }), t2 = document.createElement("canvas"); t2.width = 150; t2.height = 150;
    const c = t2.getContext("2d", { willReadFrequently: true }); c.fillStyle = "#f5e6d6"; c.fillRect(0, 0, 150, 150); kediCiz(c, 70, 128, 1.5, "otur", { t: 0, goz: true });
    return fark(a.d, c.getImageData(0, 0, 150, 150).data) === 0;
  });
  dene("başka kedi (o.renk) ve albüm pozu (o.t yok) süs almaz", () => {
    KEDI_SUSLER = { bas: "yildiz-taci" };
    try {
      const t2 = document.createElement("canvas"); t2.width = 150; t2.height = 150; const c = t2.getContext("2d", { willReadFrequently: true });
      const al = () => c.getImageData(0, 0, 150, 150).data.slice();
      c.fillStyle = "#f5e6d6"; c.fillRect(0, 0, 150, 150); kediCiz(c, 70, 128, 1.5, "otur", { goz: true }); const albumPoz = al();
      c.fillStyle = "#f5e6d6"; c.fillRect(0, 0, 150, 150); kediCiz(c, 70, 128, 1.5, "otur", { goz: true, t: 0 }); const canli = al();
      c.fillStyle = "#f5e6d6"; c.fillRect(0, 0, 150, 150); kediCiz(c, 70, 128, 1.5, "otur", { goz: true, t: 0, renk: KEDI_RENKLER[3] }); const bulut = al();
      c.fillStyle = "#f5e6d6"; c.fillRect(0, 0, 150, 150); kediCiz(c, 70, 128, 1.5, "otur", { goz: true, t: 0, renk: KEDI_RENKLER[3], susler: false }); const bulut0 = al();
      return { ok: fark(albumPoz, ciz("otur", { goz: true }).d) === 0 && fark(canli, albumPoz) > 12 && fark(bulut, bulut0) === 0, not: "" };
    } finally { KEDI_SUSLER = null; }
  });

  // ------------------------------------------------------------ sonuç
  const el = document.getElementById("sonuc");
  const satir = s => "<div class='" + (s.ok ? "gecti" : "kaldi") + "'>" + (s.ok ? "✓ " : "✗ ") + s.ad.replace(/</g, "&lt;") + (s.ok || !s.not ? "" : " — " + String(s.not).replace(/</g, "&lt;")) + "</div>";
  el.innerHTML = "<h2>" + TEST.gecen + " / " + TEST.toplam + " geçti</h2>" + sonuclar.map(satir).join("") +
    "<h2>Örnek paylaşım metni</h2><pre>" + String(ornekler.paylasim || "").replace(/</g, "&lt;") + "</pre>" +
    "<h2>Örnekler</h2><pre>" + JSON.stringify({ pazartesi: ornekler.pazartesi, cumartesi: ornekler.cumartesi, bolum342: ornekler.bolum342, seri: ornekler.seri, baglanti: ornekler.baglanti }, null, 1).replace(/</g, "&lt;") + "</pre>";
  TEST.bitti = true;
})();
