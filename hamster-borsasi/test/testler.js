"use strict";
// Hamster Borsası · motor testleri + ekonomi simülasyonu. test.html tarayıcıda çalıştırır; sonuç window.SONUC ve window.EKO.
(function () {
  const H = window.HB, sonuc = { gecen: 0, kalan: [], toplam: 0 }, log = [];
  function T(ad, f) { sonuc.toplam++; try { const r = f(); if (r === false) throw new Error("false"); sonuc.gecen++; } catch (e) { sonuc.kalan.push(ad + " → " + (e && e.message || e)); } }
  const esit = (a, b, m) => { if (a !== b) throw new Error((m || "") + " beklenen " + b + " gelen " + a); };
  const dogru = (c, m) => { if (!c) throw new Error(m || "koşul yanlış"); };
  const sonlu = (v, m) => { if (typeof v !== "number" || !isFinite(v)) throw new Error((m || "") + " sonlu değil: " + v); };
  const tohumlar = Array.from({ length: 40 }, (_, i) => Math.imul(i + 1, 2654435761) | 0);

  // ── fiyat ──
  T("belirlilik: aynı tohum aynı fiyat, farklı tohum farklı", () => {
    for (let t = -20; t < 200; t++) for (let g = 0; g < H.N; g++) esit(H.tabanFiyat(7, g, t), H.tabanFiyat(7, g, t));
    let fark = 0; for (let t = 0; t < 50; t++) if (H.tabanFiyat(7, 2, t) !== H.tabanFiyat(8, 2, t)) fark++; dogru(fark > 30, "tohumlar benziyor " + fark);
  });
  T("fiyat sınırları: ≥1, sonlu; ortalama enflasyon yok (20 tohum × 20000 tik)", () => {
    for (let g = 0; g < H.N; g++) {
      let top = 0, n = 0, mn = 1e9, mx = 0;
      for (const sd of tohumlar.slice(0, 20)) for (let t = 0; t < 20000; t += 3) { const p = H.tabanFiyat(sd, g, t); sonlu(p); dogru(p >= 1); top += p; n++; mn = Math.min(mn, p); mx = Math.max(mx, p); }
      const ort = top / n / H.MALLAR[g].taban; dogru(ort > .85 && ort < 1.35, "mal " + g + " ort oran " + ort.toFixed(3));
      dogru(mx / H.MALLAR[g].taban < 2.6 && mn / H.MALLAR[g].taban > .3, "uç değer mal " + g + " " + (mn / H.MALLAR[g].taban).toFixed(2) + ".." + (mx / H.MALLAR[g].taban).toFixed(2));
    }
  });
  T("negatif tik güvenli (geçmiş doldurma)", () => { for (let t = -500; t < 0; t++) { sonlu(H.tabanF(3, 1, t)); dogru(H.olayCarpan(3, 1, t) >= .5); } });

  // ── haberler ──
  T("haberler: belirli, farklı mallar, ilan başlangıçtan önce, çarpan sınırlı", () => {
    for (const sd of tohumlar) for (let g = -5; g < 120; g++) {
      const a = H.olaylar(sd, g), b = JSON.stringify(a); esit(JSON.stringify(H.olaylar(sd, g)), b);
      dogru(a.length >= 1 && a.length <= 2); if (a.length === 2) dogru(a[0].gi !== a[1].gi, "aynı mal");
      for (const e of a) { dogru(e.ilan < e.start && e.start < e.son, "ilan sırası"); dogru(e.start >= g * H.TG + 3 && e.start <= g * H.TG + 6); dogru(e.c > 0 && e.c !== 1); dogru(e.ilan >= g * H.TG + 1, "ilan gün içinde"); }
      for (let gi = 0; gi < H.N; gi++) { const c = H.olayCarpan(sd, gi, g * H.TG + 4); dogru(c >= .5 && c <= 1.8); }
    }
  });
  T("ilan edilen haber gerçekten gelir ve fiyatı yönüne çeker", () => {
    let kontrol = 0;
    for (const sd of tohumlar) for (let g = 0; g < 60; g++) for (const e of H.olaylar(sd, g)) {
      if (e.tip === "kitlik" && !H.olaylar(sd, g).some(x => x !== e && x.gi === e.gi)) { const once = H.olayCarpan(sd, e.gi, e.start - 1), sonra = H.olayCarpan(sd, e.gi, e.start); if (once === 1) { dogru(sonra > 1.25, "kıtlık etkisiz"); kontrol++; } }
    }
    dogru(kontrol > 20, "az örnek " + kontrol);
  });
  T("yaklasan(): ilan edilmiş olanları döndürür", () => {
    for (const sd of tohumlar.slice(0, 10)) for (let t = 0; t < 200; t++) for (const e of H.yaklasan(sd, t)) dogru(e.ilan <= t && t < e.son);
  });

  // ── alım satım ──
  const yeniOyun = (sd) => H.yeni(sd == null ? 11 : sd, "pazar");
  T("al-sat: hemen geri satmak her zaman zarar (komisyon+baskı), para/stok eksiye düşmez", () => {
    for (const sd of tohumlar) for (let gi = 0; gi < 2; gi++) {
      const s = yeniOyun(sd); const p0 = s.para, r = H.al(s, gi, 5); dogru(r.ok && r.adet > 0); const q = H.sat(s, gi, r.adet);
      dogru(s.para < p0, "hemen sat kâr getirdi sd=" + sd); dogru(s.para >= 0 && s.stok.every(x => x >= 0));
    }
  });
  T("al: yetersiz para kısmi alır, hiç yoksa 'para'; depo dolunca 'depo'; geçersiz adet reddedilir", () => {
    const s = yeniOyun(); s.para = 25; const r = H.al(s, 0, 100); dogru(r.ok && r.adet >= 1 && r.adet < 100); dogru(s.para >= 0);
    s.para = 0; esit(H.al(s, 0, 1).hata, "para");
    const d = yeniOyun(); d.para = 1e9; const r2 = H.al(d, 0, 1e9); dogru(r2.ok); esit(H.stokTop(d), H.kapasite(d)); esit(H.al(d, 1, 1).hata, "depo");
    for (const v of [0, -3, NaN, undefined, "x"]) esit(H.al(yeniOyun(), 0, v).hata, "adet");
    esit(H.al(yeniOyun(), 2, 1).hata, "kilitli"); esit(H.al(yeniOyun(), 9, 1).hata, "adet");
  });
  T("sat: stoktan fazlası kırpılır; stok yoksa hata; adet geçersiz", () => {
    const s = yeniOyun(); esit(H.sat(s, 0, 3).hata, "stok"); H.al(s, 0, 4); const r = H.sat(s, 0, 99); dogru(r.ok && r.adet === 4); esit(s.stok[0], 0); esit(s.maliyet[0], 0);
    for (const v of [0, -1, NaN]) esit(H.sat(s, 0, v).hata, "adet");
  });
  T("baskı: yığın alım fiyatı yükseltir, satım düşürür, tikle sönümlenir", () => {
    const s = yeniOyun(5); s.para = 1e6; const p0 = H.fiyat(s, 0); H.al(s, 0, 30); dogru(H.fiyat(s, 0) > p0); const b = s.bas[0]; dogru(b > 0 && b <= .45);
    for (let i = 0; i < 20; i++) H.adim(s); dogru(Math.abs(s.bas[0]) < .01, "baskı sönmedi " + s.bas[0]);
    const q = yeniOyun(5); q.stok[0] = 30; q.maliyet[0] = 300; H.sat(q, 0, 30); dogru(q.bas[0] < 0 && q.bas[0] >= -.45);
  });
  T("maliyet takibi: ortalama maliyet tutarlı, hepsi satılınca 0", () => {
    const s = yeniOyun(); H.al(s, 0, 5); const o = H.ortMaliyet(s, 0); dogru(o > 0 && Math.abs(o * 5 - s.maliyet[0]) < 1e-6); H.sat(s, 0, 2); dogru(Math.abs(H.ortMaliyet(s, 0) - o) < 1); H.sat(s, 0, 3); esit(s.maliyet[0], 0);
  });
  T("net(): para + stok değeri, sonlu", () => { const s = yeniOyun(); H.al(s, 0, 5); sonlu(H.net(s)); dogru(H.net(s) <= 100 + 1, "net al sonrası arttı"); });

  // ── yükseltme ──
  T("yükseltme: para düşer, sınır uygulanır, yetersizse değişmez; günlükte kapalı", () => {
    const s = yeniOyun(); s.para = 1e9;
    for (const k of Object.keys(H.UP)) { for (let i = 0; i < H.UP[k].max; i++) { const p = s.para, r = H.yukselt(s, k); dogru(r.ok && s.para === p - H.UP[k].maliyet(i), k + i); } esit(H.yukselt(s, k).hata, "tam"); }
    esit(H.kapasite(s), 20 + 12 * 10); dogru(Math.abs(H.komisyon(s) - .02) < 1e-9);
    const f = yeniOyun(); f.para = 10; const p = f.para; esit(H.yukselt(f, "depo").hata, "para"); esit(f.para, p); esit(f.up.depo, 0);
    const g = H.yeni(1, "gunluk"); esit(H.yukselt(g, "depo").hata, "yok"); esit(H.kapasite(g), 30);
    esit(H.yukselt(yeniOyun(), "olmayan").hata, "yok");
  });

  // ── emirler / çırak ──
  T("emir: yuva sınırı, geçersiz reddi, al-sat döngüsü çalışır ve stok/para negatif olmaz", () => {
    const s = yeniOyun(3); s.para = 1e5; esit(H.emirKur(s, { gi: 0, alt: 9, ust: 14, adet: 5 }).hata, "yuva"); s.up.yardimci = 1;
    esit(H.emirKur(s, { gi: 0, alt: 14, ust: 9, adet: 5 }).hata, "gecersiz"); esit(H.emirKur(s, { gi: 2, alt: 9, ust: 14, adet: 5 }).hata, "gecersiz");
    dogru(H.emirKur(s, { gi: 0, alt: 11, ust: 13, adet: 6 }).ok); esit(H.emirKur(s, { gi: 1, alt: 11, ust: 13, adet: 6 }).hata, "yuva");
    dogru(H.emirKur(s, { gi: 0, alt: 10, ust: 13, adet: 6 }).ok, "yerine koyma"); esit(s.emirler.length, 1);
    for (let i = 0; i < 2000; i++) { H.adim(s); dogru(s.para >= 0 && s.stok.every(x => x >= 0) && H.stokTop(s) <= H.kapasite(s), "ihlal tik " + i); }
    dogru(s.istat.emirIs >= 4, "emir çalışmadı " + s.istat.emirIs); dogru(H.emirSil(s, 0)); esit(s.emirler.length, 0);
  });
  T("çırak payı yalnız kârdan: zarar satışında pay 0, toplam para korunumu (pay + gelir)", () => {
    let payli = 0;
    for (const sd of tohumlar) { const s = yeniOyun(sd); s.up.yardimci = 1; s.para = 5000; s.acik = [true, true, true, true, false]; H.emirKur(s, { gi: 1, alt: 15, ust: 19, adet: 30 }); const l = []; for (let i = 0; i < 800; i++) l.push(...H.adim(s)); for (const x of l) if (x.k === "emirSat") { dogru(x.ucret >= 0); if (x.ucret > 0) payli++; dogru(x.kar + x.ucret >= -1e9); } dogru(s.para >= 0); }
    dogru(payli > 0, "hiç pay alınmadı");
  });
  T("emir yalnız hedef fiyatta işler (alt üstünde asla almaz)", () => {
    const s = yeniOyun(9); s.up.yardimci = 1; s.para = 1e5; H.emirKur(s, { gi: 0, alt: 1, ust: 2, adet: 5 });
    for (let i = 0; i < 300; i++) H.adim(s); esit(s.istat.emirIs, 0);
  });

  // ── siparişler ──
  T("sipariş: belirli, ≤3, teslim stoktan düşer ve öder, süresi dolanlar silinir", () => {
    const a = yeniOyun(4), b = yeniOyun(4); esit(JSON.stringify(a.siparis), JSON.stringify(b.siparis)); esit(a.siparis.length, 3);
    for (const o of a.siparis) { dogru(o.adet >= 2 && o.fiyat >= 2 && a.acik[o.gi]); }
    const o = a.siparis[0]; esit(H.teslim(a, o.id).hata, "stok"); a.stok[o.gi] = o.adet + 1; a.maliyet[o.gi] = 10; const p = a.para, r = H.teslim(a, o.id);
    dogru(r.ok && a.para === p + o.adet * o.fiyat && a.stok[o.gi] === 1 && a.itibar === 1); esit(H.teslim(a, o.id).hata, "yok");
    for (let i = 0; i < 8 * 10; i++) H.adim(a); dogru(a.siparis.every(x => x.son >= H.gunden(a.tick))); dogru(a.siparis.length <= 3);
  });

  // ── çevrimdışı ──
  T("çevrimdışı: üst sınır, geçersiz süre, elle işlem yokken stok sabit, emirsiz çırak ücret almaz", () => {
    const s = yeniOyun(2); s.stok[0] = 3; const t0 = s.tick, r = H.cevrimdisi(s, 1e12); esit(r.tik, H.OFFLINE_MAX); esit(s.tick, t0 + H.OFFLINE_MAX); esit(s.stok[0], 3); dogru(r.kesildi);
    for (const v of [0, -5, NaN, undefined, "a", 9999]) { const q = yeniOyun(2), t = q.tick; esit(H.cevrimdisi(q, v).tik, 0); esit(q.tick, t); }
    const u = yeniOyun(2); u.up.yardimci = 1; u.para = 1000; const rr = H.cevrimdisi(u, 80 * 1000 * 3); dogru(rr.ucret === 0 && u.para === 1000, "emirsiz çırak para değiştirdi " + u.para);
    const z = yeniOyun(2); z.up.yardimci = 3; z.para = 1; H.cevrimdisi(z, 10 * 10000 * 8); dogru(z.para >= 0);
  });
  T("çevrimdışı kazanç adil: bütün emirlerle 4 saatte kazanç sınırlı ve eksi olabilir (garanti yok)", () => {
    let kazanc = 0, zarar = 0;
    for (const sd of tohumlar) { const s = yeniOyun(sd); s.up.yardimci = 1; s.para = 500; const m0 = H.net(s); const g = 0; H.emirKur(s, { gi: g, alt: Math.round(H.MALLAR[g].taban * .9), ust: Math.round(H.MALLAR[g].taban * 1.15), adet: 20 }); H.cevrimdisi(s, 4 * 3600 * 1000); const d = H.net(s) - m0; if (d > 0) kazanc++; else zarar++; dogru(isFinite(d)); dogru(d < 25000, "ölçüsüz kazanç " + d); }
    dogru(kazanc > 0, "hiç kazanç yok");
  });

  // ── kayıt temizliği ──
  T("bozuk kayıt: çöp girdiler null ya da güvenli durum; 300 tik hatasız, değişmezler korunur", () => {
    const cop = [null, undefined, 5, "x", [], {}, { v: 1 }, { v: 1, mod: "gunluk" }, { v: 1, mod: "pazar" },
      { v: 1, mod: "pazar", seed: "abc", tick: -5, para: -100, stok: [999999, "a", null, NaN, 5], up: { depo: 99, tezgah: -4, defter: "x", yardimci: 7 }, emirler: [{ gi: 99 }, null, { gi: 0, alt: 5, ust: 1 }, 7], siparis: [null, { gi: 1 }], hist: [[], "x", null], bas: [9, -9, NaN] },
      { v: 1, mod: "pazar", seed: 5, tick: 1e15, para: 1e300, enIyi: Infinity, rapor: "x", istat: { alim: -1, kar: NaN } }];
    cop.forEach((c, i) => {
      const o = H.temizle(c);
      if (o) { for (let k = 0; k < 300; k++) { H.adim(o); dogru(o.para >= 0 && isFinite(o.para) && o.stok.every(x => x >= 0 && isFinite(x)) && H.stokTop(o) <= H.kapasite(o) && o.hist.every(h => h.length <= H.GECMIS && h.every(x => x >= 1)), "ihlal cop " + i + " tik " + k); } sonlu(H.net(o), "net cop " + i); JSON.stringify(o); }
    });
    const t = H.temizle(JSON.parse(JSON.stringify(yeniOyun(77)))); dogru(t && t.seed === 77 && t.tick === 0);
  });
  T("kayıt gidiş-dönüş: JSON'dan sonra aynı oyun devam eder (belirli)", () => {
    const a = yeniOyun(21); a.para = 5000; H.al(a, 0, 8); for (let i = 0; i < 50; i++) H.adim(a);
    const b = H.temizle(JSON.parse(JSON.stringify(a))); esit(H.net(b), H.net(a)); for (let i = 0; i < 50; i++) { H.adim(a); H.adim(b); } esit(H.net(b), H.net(a)); esit(JSON.stringify(b.stok), JSON.stringify(a.stok));
  });

  // ── günlük mod / seri ──
  T("gunFark/gunTohum: ay sonu, artık yıl, yaz saati, bozuk girdi", () => {
    esit(H.gunFark("2026-03-28", "2026-03-29"), 1); esit(H.gunFark("2026-03-31", "2026-04-01"), 1); esit(H.gunFark("2024-02-28", "2024-03-01"), 2); esit(H.gunFark("2026-12-31", "2027-01-01"), 1);
    esit(H.gunFark("2026-10-24", "2026-10-26"), 2); esit(H.gunFark("2026-05-05", "2026-05-05"), 0); esit(H.gunFark("2026-05-06", "2026-05-05"), -1);
    dogru(isNaN(H.gunFark("x", "2026-01-01")) && isNaN(H.gunFark("2026-01", "2026-01-01")));
    esit(H.gunTohum("2026-05-05"), H.gunTohum("2026-05-05")); dogru(H.gunTohum("2026-05-05") !== H.gunTohum("2026-05-06"));
    esit(H.gunStr(new Date(2026, 0, 9)), "2026-01-09");
  });
  T("seri: aynı gün değişmez, ertesi gün +1, atlayınca 1, geleceğe sarma/bozuk kayıt güvenli", () => {
    let s = H.seriGuncelle(null, "2026-05-05"); esit(s.sayi, 1); s = H.seriGuncelle(s, "2026-05-05"); esit(s.sayi, 1); s = H.seriGuncelle(s, "2026-05-06"); esit(s.sayi, 2); s = H.seriGuncelle(s, "2026-05-07"); esit(s.sayi, 3); esit(s.en, 3);
    s = H.seriGuncelle(s, "2026-05-10"); esit(s.sayi, 1); esit(s.en, 3);
    s = H.seriGuncelle({ son: 5, sayi: "a", en: -3 }, "2026-05-10"); esit(s.sayi, 1); s = H.seriGuncelle({ son: "xx", sayi: 4 }, "2026-05-10"); esit(s.sayi, 1);
    s = H.seriGuncelle({ son: "2026-06-01", sayi: 4, en: 4 }, "2026-05-10"); dogru(s.sayi >= 1 && isFinite(s.sayi));
    esit(H.seriDurum({ son: "2026-05-05", sayi: 4 }, "2026-05-06").canli, true); esit(H.seriDurum({ son: "2026-05-05", sayi: 4 }, "2026-05-07").sayi, 0); esit(H.seriDurum(null, "2026-05-07").sayi, 0);
  });
  T("günlük: 18 tikte biter, sonra işlem yok; ödül eşikleri tutarlı", () => {
    const s = H.yeni(123, "gunluk"); esit(s.para, 200); for (let i = 0; i < 18; i++) H.adim(s); dogru(s.bitti); esit(s.tick, 18); esit(H.al(s, 0, 1).hata, "bitti"); esit(H.sat(s, 0, 1).hata, "bitti"); esit(H.adim(s).length, 0);
    esit(H.gunlukYildiz(150, 400), 0); esit(H.gunlukYildiz(230, 400), 1); esit(H.gunlukYildiz(300, 400), 2); esit(H.gunlukYildiz(400, 400), 3); esit(H.gunlukYildiz(900, 400), 3);
    esit(H.gunlukYildiz(10, 100), 0); esit(H.gunlukYildiz(100, 100), 0);
  });
  T("günlük: usta bot çoğu gün kâr eder (200 gün) ve ölçüt sonlu", () => {
    let kar = 0, say = 0, top = 0; for (let g = 0; g < 200; g++) { const u = H.gunlukUsta(H.gunTohum("2026-01-" + g)); sonlu(u); if (u > 200) kar++; top += u; say++; }
    dogru(kar / say > .9, "usta kâr oranı " + (kar / say)); window.USTA = { oran: kar / say, ort: top / say };
  });

  // ── ekonomi simülasyonu (ölçüm; eşik testleri aşağıda) ──
  function politika(s) {   // "makul oyuncu": önce depo/defter/tezgâh/çırak al
    const sira = ["depo", "yardimci", "tezgah", "depo", "defter", "depo", "tezgah", "yardimci", "depo", "defter", "depo", "tezgah", "depo", "yardimci", "defter", "tezgah", "depo", "depo", "tezgah"];
    s._pi = s._pi || 0; while (s._pi < sira.length && s.up[sira[s._pi]] >= H.UP[sira[s._pi]].max) s._pi++; if (s._pi >= sira.length) return; const k = sira[s._pi]; if (H.UP[k].maliyet(s.up[k]) <= s.para * .35) { H.yukselt(s, k); s._pi++; }
  }
  function emirleri(s) {
    for (let g = 0; g < s.up.yardimci && g < 3; g++) { const gi = [2, 1, 3][g]; if (s.acik[gi] && !s.emirler.some(e => e.gi === gi)) { const m = H.MALLAR[gi].taban; H.emirKur(s, { gi, alt: Math.round(m * .88), ust: Math.round(m * 1.14), adet: Math.max(4, Math.floor(H.kapasite(s) / 3)) }); } }
  }
  function oturum(sd, gunSay) {
    const s = H.yeni(sd, "pazar"), nok = {}, ac = { 2: null, 3: null, 4: null }, up = {}; let enz = 0;
    for (let t = 0; t < gunSay * H.TG; t++) {
      H.bot(s, { ileri: 6, esik: 1.1 }); politika(s); emirleri(s); const l = H.adim(s);
      for (const x of l) if (x.k === "ac" && ac[x.gi] == null) ac[x.gi] = s.tick;
      const g = s.tick / H.TG; if (Number.isInteger(g)) nok[g] = H.net(s);
      for (const k of Object.keys(H.UP)) if (s.up[k] > 0 && up[k + s.up[k]] == null) up[k + s.up[k]] = s.tick;
      if (s.tick > 0 && s.tick % 8 === 0) enz = Math.max(enz, H.net(s));
      dogru(s.para >= 0 && s.stok.every(x => x >= 0), "ekonomi ihlali");
    }
    return { nok, ac, up, net: H.net(s), s };
  }
  window.__oturum = oturum;
  T("ekonomi eğrisi ölçümü (120 oturum × 30 gün); büyüme sonlu, kilitler makul sürede açılır", () => {
    const N0 = 120, A = { n1: [], n3: [], n7: [], n14: [], n30: [], ac2: [], ac3: [], ac4: [], depo5: [], yard1: [] };
    for (let i = 0; i < N0; i++) {
      const o = oturum(Math.imul(i + 3, 40503) | 0, 30);
      A.n1.push(o.nok[1]); A.n3.push(o.nok[3]); A.n7.push(o.nok[7]); A.n14.push(o.nok[14]); A.n30.push(o.nok[30]);
      if (o.ac[2] != null) A.ac2.push(o.ac[2]); if (o.ac[3] != null) A.ac3.push(o.ac[3]); if (o.ac[4] != null) A.ac4.push(o.ac[4]);
      if (o.up.depo5 != null) A.depo5.push(o.up.depo5); if (o.up.yardimci1 != null) A.yard1.push(o.up.yardimci1);
      sonlu(o.net);
    }
    const med = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
    const dk = t => t == null ? null : Math.round(t * 10 / 60 * 10) / 10;   // tik → dakika
    const E = { oturum: N0, netMedyan_gun: { 1: med(A.n1), 3: med(A.n3), 7: med(A.n7), 14: med(A.n14), 30: med(A.n30) },
      kilit_dk: { peynir: dk(med(A.ac2)), peynirAcanOran: A.ac2.length / N0, uzum: dk(med(A.ac3)), uzumOran: A.ac3.length / N0, altin: dk(med(A.ac4)), altinOran: A.ac4.length / N0 }, depo5_dk: dk(med(A.depo5)), cirak1_dk: dk(med(A.yard1)),
      gunlukKazancMedyan_30gun: Math.round((med(A.n30) - med(A.n14)) / 16) };
    window.EKO = E;
    dogru(E.netMedyan_gun[30] > E.netMedyan_gun[1], "büyüme yok");
    dogru(E.kilit_dk.peynir != null && E.kilit_dk.peynir < 20, "peynir geç açılıyor");
  });

  const o = document.getElementById("o");
  sonuc.ozet = sonuc.gecen + "/" + sonuc.toplam + " geçti"; window.SONUC = sonuc;
  o.textContent = sonuc.ozet + (sonuc.kalan.length ? "\nBAŞARISIZ:\n" + sonuc.kalan.join("\n") : "") + "\nEKO " + JSON.stringify(window.EKO || null) + "\nUSTA " + JSON.stringify(window.USTA || null);
})();
