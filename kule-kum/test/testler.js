"use strict";
(function (kok) {
  const K = kok.KULE, Bot = kok.KuleBot;
  let gecen = 0; const hatalar = [];
  function esit(a, b, ad) { if (JSON.stringify(a) !== JSON.stringify(b)) hatalar.push(ad + ": beklenen " + JSON.stringify(b) + " gelen " + JSON.stringify(a)); else gecen++; }
  function dogru(c, ad) { if (!c) hatalar.push(ad); else gecen++; }
  function yakin(a, b, e, ad) { if (!(Math.abs(a - b) <= e)) hatalar.push(ad + ": " + a + " ≉ " + b); else gecen++; }
  function dene(f, ad) { try { f(); } catch (e) { hatalar.push(ad + " İSTİSNA: " + e.message); } }
  const ist = d => { d = d.slice().sort((a, b) => a - b); const o = p => d[Math.min(d.length - 1, Math.floor(p * d.length))]; return { ort: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1), p10: o(.1), med: o(.5), p90: o(.9), maks: d[d.length - 1] }; };

  function calistir() {
    // 1. Belirlilik
    dene(() => {
      const a = Bot.botOyna(12345, { tol: 2 }), b = Bot.botOyna(12345, { tol: 2 });
      esit(a.sonuc, b.sonuc, "aynı tohum aynı sonuç"); esit(a.n, b.n, "aynı kat");
      const c = Bot.botOyna(54321, { tol: 2 }); dogru(JSON.stringify(a.sonuc) !== JSON.stringify(c.sonuc), "farklı tohum farklı sonuç");
      esit(K.blokUret(7, 3, 5), K.blokUret(7, 3, 5), "blokUret belirli");
      dogru(JSON.stringify(K.blokUret(7, 3, 5)) !== JSON.stringify(K.blokUret(7, 4, 5)), "blokUret sıraya bağlı");
    }, "belirlilik");
    // 2. Blok sınırları ve tip açılımı
    dene(() => {
      let hataB = 0, agirErken = 0, zipErken = 0, buzErken = 0, tipler = {};
      for (let s = 1; s <= 400; s++) for (let n = 0; n < 90; n++) {
        const b = K.blokUret(s * 7919, n, n);
        if (b.w < 18 || b.w > 46 || (n < 3 && b.w < 30) || !isFinite(b.off) || Math.abs(b.off) > b.w * .12 + .05 || b.kayma < 2 || b.kayma > 5.1) hataB++;
        if (n < 4 && b.off !== 0) hataB++;
        if (b.tip === "agir" && n < 8) agirErken++; if (b.tip === "ziplayan" && n < 14) zipErken++; if (b.tip === "buz" && n < 20) buzErken++;
        tipler[b.tip] = (tipler[b.tip] || 0) + 1;
      }
      esit([hataB, agirErken, zipErken, buzErken], [0, 0, 0, 0], "blok sınırları ve tip açılımı");
      dogru(tipler.agir > 500 && tipler.ziplayan > 500 && tipler.buz > 500, "her tip yeterince çıkıyor " + JSON.stringify(tipler));
    }, "blok");
    // 3. Fizik birim durumları
    dene(() => {
      const base = { x: 80, w: 64 };
      const mk = (x, w, off, m) => ({ x, w, off, m: m == null ? w : m });
      let an = K.analiz([mk(80, 30, 0)], base); esit(K.denge(an, 0).cokme, -1, "ortalı tek blok dengeli"); dogru(K.denge(an, 0).oran > .99, "ortalı oran ~1");
      an = K.analiz([mk(80 + 40, 30, 0)], base);   // blok tabanın dışına taşıyor: örtüşme 80+32-(120-15)=7 -> kenarda
      dogru(K.denge(an, 0).oran < 0 || K.denge(an, 0).cokme >= 0 || K.denge(an, 0).oran < .3, "taşan blok sınırda/devrilir");
      an = K.analiz([mk(80, 30, 0), mk(80, 30, 20, 30)], base);   // ağırlık merkezi blok dışında (off 20 > half 15)
      esit(K.denge(an, 0).cokme, 1, "AM desteğin dışında üst blok devrilir (seviye 1)");
      an = K.analiz([mk(80, 30, 0), mk(80, 30, 0)], base);
      const d0 = K.denge(an, 0), dL = K.denge(an, 0.05), dR = K.denge(an, -0.05);
      yakin(dL.oran, dR.oran, 1e-9, "eğim simetrisi"); dogru(dL.oran < d0.oran, "eğim oranı düşürür");
      // eşik: seviye 0, hc = 4 (tek blok üstte, kendi merkezi 4px) -> kayma = lean*hc; yarı genişlik 15
      an = K.analiz([mk(80, 30, 0)], base); dogru(K.denge(an, 15 / 4 + .01).cokme === 0, "eğim eşiği aşılınca devrilir"); dogru(K.denge(an, 15 / 4 - .01).cokme === -1, "eşik altında dengede");
      // ağır blok AM'yi aşağı çeker: üstteki hafif bloğun etkisi küçük
      an = K.analiz([mk(80, 30, 0, 90), mk(80 + 12, 20, 0, 20)], base);
      dogru(K.denge(an, 0).cokme === -1, "ağır alt blok üstteki taşmayı taşır");
    }, "fizik");
    // 4. Kenar durumlar / API
    dene(() => {
      let S = K.yeni({ seed: 99 });
      esit(K.banka(S), false, "n=0 iken banka yok"); esit(S.faz, "hazir", "faz hazır");
      esit(K.birak(S), true, "bırakılır"); esit(K.birak(S), false, "düşerken tekrar bırakılmaz");
      for (let i = 0; i < 40; i++) K.adim(S, 1 / 60);
      dogru(S.faz === "hazir" && (S.n === 1 || S.kacan === 1), "düştükten sonra hazır");
      // banka istek inişten sonra uygulanır
      S = K.yeni({ seed: 99 }); S.ph = 0;   // vinç tam ortada -> kesin yerleşir
      K.birak(S); for (let i = 0; i < 40; i++) K.adim(S, 1 / 60); esit(S.n, 1, "ilk blok yerleşti"); S.ph = 0; K.birak(S); esit(K.banka(S), true, "düşerken banka isteği kabul"); dogru(S.faz === "dusuyor", "hala düşüyor");
      for (let i = 0; i < 40; i++) K.adim(S, 1 / 60);
      esit(S.faz, "bitti", "iniş sonrası banka"); esit(S.n, 2, "inen blok sayıldı"); esit(S.sonuc.tur, "banka", "tür banka"); esit(S.sonuc.kazanc, S.pot, "banka %100");
      K.adim(S, 1); K.birak(S); esit(K.banka(S), false, "bitmişte banka yok");
      // ıskalama: vinç ucuna 60 px: taban 64 geniş (x 48..112); vinç max 140 -> blok 20 genişlik: örtüşme yok
      S = K.yeni({ seed: 5 }); S.ph = Math.PI / 2;   // x = 140
      K.birak(S); for (let i = 0; i < 30; i++) K.adim(S, 1 / 60); esit([S.kacan, S.n], [1, 0], "ıskalama sayılır");
      for (let r = 0; r < 2; r++) { S.ph = Math.PI / 2; for (let g = 0; g < 400 && S.faz !== "hazir"; g++) K.adim(S, 1 / 60); S.ph = Math.PI / 2; K.birak(S); for (let i = 0; i < 30; i++) { S.ph = Math.PI / 2; K.adim(S, 1 / 60); } }
      esit(S.faz, "bitti", "3 ıskalama biter"); esit(S.sonuc.tur, "kacirdi", "tür kaçırdı"); esit(S.sonuc.kazanc, 0, "pot 0 -> kazanç 0");
    }, "api");
    // 5. Puanlama
    dene(() => {
      const S = K.yeni({ seed: 3, }); const t = [];
      for (let i = 0; i < 12; i++) {
        S.ph = 0; while (S.faz !== "hazir") K.adim(S, 1 / 60); S.ph = 0; K.birak(S);
        while (S.faz === "dusuyor") { S.ph = 0; K.adim(S, 1 / 60); } t.push(S.olay.filter(e => e.t === "yerlesti")[0]); S.olay.length = 0; if (S.faz === "bitti") break;
      }
      const y = t.filter(Boolean);
      dogru(y.length >= 6, "ortada bırakınca yerleşir (" + y.length + ")");
      esit(y.map(e => e.muk).every(Boolean), true, "ortalı = mükemmel");
      esit(y[0].val, 10, "ilk blok 10"); esit(y[0].bonus, 5, "ilk mükemmel bonus 5*1*1"); esit(y[1].bonus, 10, "kombo 2 bonus 10");
      esit(K.tierN(1), 1, "kat1 çarpan"); esit(K.tierN(5), 1, "kat5 çarpan"); esit(K.tierN(6), 1.5, "kat6 çarpan"); esit(K.tierN(51), 6, "kat51 çarpan");
    }, "puan");
    // 6. Bot kümesi
    const rapor = {}; let ihlal = 0, nanVar = 0, ortusmeIhlal = 0, potAzaldi = 0, ilkErken = 0;
    const beceriler = { usta: { tol: 2, gur: 0 }, iyi: { tol: 4, gur: 2 }, orta: { tol: 8, gur: 5 }, acemi: { tol: 10, gur: 7 }, kotu: { tol: 14, gur: 10 } };
    for (const ad in beceriler) {
      const katlar = [], kaz = [], tur = { banka: 0, devrildi: 0, kacirdi: 0 }, sebepler = {}, ilkCok = {};
      for (let s = 1; s <= 250; s++) {
        const S = Bot.botOyna(s * 104729 + 13, beceriler[ad]);
        katlar.push(S.sonuc.kat); kaz.push(S.sonuc.kazanc); tur[S.sonuc.tur]++;
        if (S.sonuc.tur === "devrildi") sebepler[S.sonuc.sebep] = (sebepler[S.sonuc.sebep] || 0) + 1;
        if (S.sonuc.tur === "devrildi" && S.sonuc.kat < 6 && ad === "usta") ilkErken++;
        if (S.sonuc.kazanc > S.pot || S.sonuc.kazanc < 0 || !isFinite(S.pot)) ihlal++;
        for (let i = 0; i < S.tower.length; i++) { const u = i ? S.tower[i - 1] : S.base; if (K.ortusme(S.tower[i].x, S.tower[i].w, u) < K.MIN_ORT - 1e-6) ortusmeIhlal++; if (!isFinite(S.tower[i].x)) nanVar++; }
      }
      rapor[ad] = { kat: ist(katlar), kazanc: ist(kaz), tur, devirme_sebepleri: sebepler };
    }
    dogru(ilkErken === 0, "usta bot ilk 5 katta asla devrilmez (öğretici kısım güvenli) [" + ilkErken + "]");
    esit([ihlal, nanVar, ortusmeIhlal], [0, 0, 0], "bot invariantları");
    dogru(rapor.usta.kat.med > rapor.iyi.kat.med && rapor.iyi.kat.med >= rapor.orta.kat.med && rapor.orta.kat.med >= rapor.acemi.kat.med && rapor.acemi.kat.med >= rapor.kotu.kat.med, "beceri sıralaması monoton " + JSON.stringify([rapor.usta.kat.med, rapor.iyi.kat.med, rapor.orta.kat.med, rapor.acemi.kat.med, rapor.kotu.kat.med]));
    // 7. Banka stratejisi = riskin karşılığı
    const strat = {};
    for (const bk of [10, 20, 30, 45, 1e9]) {
      const kaz = []; let dev = 0;
      for (let s = 1; s <= 250; s++) { const S = Bot.botOyna(s * 7727 + 5, { tol: 3, gur: 1.5, bankaKat: bk }); kaz.push(S.sonuc.kazanc); if (S.sonuc.tur !== "banka") dev++; }
      strat[bk === 1e9 ? "hic_banka" : "banka_kat" + bk] = { kazanc: ist(kaz), bitmeyen_oran: +(dev / 250).toFixed(2) };
    }
    rapor.strateji_iyi_oyuncu = strat;
    dogru(strat.banka_kat45.kazanc.ort > strat.hic_banka.kazanc.ort, "geç ama zamanında banka, hiç bankalamamaktan iyi"); esit(strat.hic_banka.bitmeyen_oran, 1, "bankalamazsan kule er geç devrilir (risk gerçek)");
    // 8. Fuzz: rastgele girdi, çökme/değişmez ihlali yok
    dene(() => {
      let bad = 0, topleme = 0;
      for (let s = 1; s <= 300; s++) {
        const r = K.rng32(s * 31 + 7), S = K.yeni({ seed: s * 977, up: { temel: Math.floor(r() * 4), vinc: Math.floor(r() * 4), sigorta: Math.floor(r() * 4), ruzgar: Math.floor(r() * 3) } });
        let sonPot = 0;
        for (let i = 0; i < 60 * 600 && S.faz !== "bitti"; i++) {
          const q = r(); if (q < .02) K.birak(S); else if (q < .0215) K.banka(S);
          K.adim(S, 1 / 60); S.olay.length = 0;
          if (S.pot < sonPot) bad++; sonPot = S.pot;
          if (!isFinite(S.t) || !isFinite(S.oran) || !isFinite(S.ph)) bad++;
          if (S.tower.length !== S.n && S.faz !== "bitti") bad++;
        }
        if (S.sonuc && S.sonuc.tur === "devrildi") topleme++;
      }
      esit(bad, 0, "fuzz değişmezleri (pot azalmaz, sonlu sayılar, kat=kule uzunluğu)");
    }, "fuzz");
    // 9. Rüzgâr / deprem sınırları
    dene(() => {
      const S = K.yeni({ seed: 1 }); let mx = 0, drift = 0;
      for (const n of [0, 5, 6, 20, 60, 200]) { S.n = n; for (let t = 0; t < 200; t += .1) { const l = Math.abs(K.ruzgarL(S, t)); if (l > mx) mx = l; S.t = t; drift = Math.max(drift, Math.abs(K.ruzgarDrift(S))); } }
      dogru(mx <= .045 + 1e-9, "rüzgâr eğimi üst sınır (" + mx.toFixed(4) + ")"); dogru(drift <= 5, "sürüklenme <= 5px (" + drift + ")");
      S.n = 5; esit(K.ruzgarL(S, 3.3), 0, "n<6 rüzgâr yok"); S.n = 24; esit(K.depremL(S, S.dpm[0] + 1), 0, "n<25 deprem yok");
      S.n = 40; let dm = 0; for (let t = S.dpm[0]; t < S.dpm[0] + 3; t += .01) dm = Math.max(dm, Math.abs(K.depremL(S, t))); dogru(dm > .02 && dm <= .04 + 1e-9, "deprem eğimi aralıkta " + dm.toFixed(4));
      esit(K.depremDurumu(S, S.dpm[0] - 1).uyari, true, "uyarı penceresi"); esit(K.depremDurumu(S, S.dpm[0] - 5), null, "uyarı öncesi yok");
      dogru(S.dpm.every((v, i) => i === 0 || v - S.dpm[i - 1] >= 22), "depremler >= 22 sn arayla");
    }, "ruzgar");
    // 10. Profil / kayıt dayanıklılığı
    dene(() => {
      const kotu = [null, undefined, 5, "x", [], {}, { kum: -5 }, { kum: "9" }, { kum: NaN }, { kum: Infinity }, { kum: 1e30 }, { up: { temel: 99, vinc: -3 } }, { tas: "yok", gok: 7 }, { sahip: { tas: { altin: 1 } }, tas: "altin" }, { gun: { son: "bozuk", seri: "a" } }, { rozet: { ilk: "evet", bilinmeyen: true } }, { say: { tipler: 3 } }, JSON.parse('{"__proto__":{"x":1},"kum":4}')];
      let ok = true;
      kotu.forEach((x, i) => { const p = K.profilTemizle(x), q = K.profilTemizle(p); if (JSON.stringify(p) !== JSON.stringify(q)) { ok = false; hatalar.push("temizle idempotent değil #" + i); } if (!(p.kum >= 0 && p.kum <= 1e9) || p.up.temel > 3 || p.up.vinc < 0 || !p.sahip.tas[p.tas] || !p.sahip.gok[p.gok]) { ok = false; hatalar.push("geçersiz profil #" + i + " " + JSON.stringify(p).slice(0, 120)); } });
      if (ok) gecen++;
      esit(K.profilTemizle({ kum: 12, sahip: { tas: { altin: 1 } }, tas: "altin" }).tas, "altin", "geçerli kozmetik korunur");
      esit(K.profilTemizle({ tas: "altin" }).tas, "kum", "sahip olunmayan kozmetik reddedilir");
      esit(K.profilTemizle({ rozet: { ilk: "evet" } }).rozet, {}, "rozet yalnız true");
      esit(K.profilTemizle({ gun: { son: "2026-13-1" } }).gun.son, "", "bozuk tarih");
    }, "profil");
    dene(() => {
      const g0 = { son: "", seri: 0, enUzun: 0, enIyi: 0, enIyiGun: "" };
      let r = K.seriGuncelle(g0, "2026-03-01"); esit([r.gun.seri, r.durum], [1, "yeni"], "ilk gün");
      r = K.seriGuncelle(r.gun, "2026-03-01"); esit([r.gun.seri, r.durum], [1, "ayni"], "aynı gün");
      r = K.seriGuncelle(r.gun, "2026-03-02"); esit([r.gun.seri, r.durum], [2, "devam"], "ertesi gün");
      r = K.seriGuncelle(r.gun, "2026-03-05"); esit([r.gun.seri, r.durum, r.onceki], [1, "kirildi", 2], "boşluk seriyi kırar");
      esit(r.gun.enUzun, 2, "en uzun seri korunur");
      esit(K.seriGuncelle({ son: "2026-02-28", seri: 3, enUzun: 3 }, "2026-03-01").gun.seri, 4, "ay sınırı (şubat 28→mart 1, artık değil)");
      esit(K.seriGuncelle({ son: "2028-02-28", seri: 1, enUzun: 1 }, "2028-02-29").gun.seri, 2, "artık gün");
      esit(K.seriGuncelle({ son: "2028-02-28", seri: 1, enUzun: 1 }, "2028-03-01").durum, "yeni", "artık yılda 28→1 mart 2 gün = kırılma");
      esit(K.seriGuncelle({ son: "2026-12-31", seri: 5, enUzun: 5 }, "2027-01-01").gun.seri, 6, "yıl sınırı");
      r = K.seriGuncelle({ son: "2026-03-10", seri: 4, enUzun: 4 }, "2026-03-09"); esit([r.gun.seri, r.gun.son, r.durum], [4, "2026-03-10", "ayni"], "saat/saat dilimi geri giderse seri korunur");
    }, "seri");
    dene(() => {
      let p = K.varsayilanProfil();
      const s1 = { tur: "banka", kazanc: 1200, pot: 1200, kat: 31, mukemmel: 12, maxCombo: 6, deprem: 1, tipler: { agir: 1, ziplayan: 2, buz: 1 } };
      const r = K.bitisIsle(p, s1, false, "2026-05-05");
      esit([r.profil.kum, r.profil.toplam, r.profil.best, r.profil.bestH, r.rekor], [1200, 1200, 1200, 31, true], "bitiş sayaçları");
      ["ilk", "kat10", "kat25", "komb5", "kazan1000", "deprem", "turler", "cesur"].forEach(id => dogru(r.rozet.indexOf(id) >= 0, "rozet " + id));
      dogru(r.rozet.indexOf("kat50") < 0 && r.rozet.indexOf("seri3") < 0, "olmayan rozet verilmez");
      const r2 = K.bitisIsle(r.profil, s1, true, "2026-05-06"); esit([r2.rozet.indexOf("ilk"), r2.profil.gun.seri, r2.profil.gun.enIyi, r2.rekor], [-1, 1, 1200, false], "rozet tekrarı yok, günlük sayaçları");
      let q = r2.profil; for (let g = 7; g <= 8; g++) q = K.bitisIsle(q, s1, true, "2026-05-0" + g).profil; esit(q.gun.seri, 3, "3 gün seri"); dogru(q.rozet.seri3 === true, "seri3 rozeti");
      esit(q.gun.enIyi, 1200, "günlük en iyi");
      const k2 = K.bitisIsle(K.profilTemizle({}), { tur: "devrildi", kazanc: 0, pot: 100, kat: 3, mukemmel: 0, maxCombo: 0, deprem: 0, tipler: { agir: 0, ziplayan: 0, buz: 0 } }, false, "2026-05-05");
      esit([k2.profil.kum, k2.rekor], [0, false], "sıfır kazançta rekor yok");
    }, "bitis");
    dene(() => {
      let p = K.profilTemizle({ kum: 1000 });
      let r = K.satinAl(p, "up", "temel"); esit([r.ok, r.profil.kum, r.profil.up.temel], [true, 700, 1], "yükseltme satın al");
      r = K.satinAl(r.profil, "up", "temel"); esit([r.ok, r.neden], [false, "kum"], "yetersiz kum"); esit(r.profil.kum, 700, "yetersizde kum değişmez");
      r = K.satinAl(K.profilTemizle({ kum: 1e6, up: { temel: 3 } }), "up", "temel"); esit([r.ok, r.neden], [false, "maks"], "azami seviye");
      r = K.satinAl(p, "tas", "tugla"); esit([r.ok, r.profil.kum, r.profil.tas], [true, 800, "tugla"], "taş al ve seç");
      r = K.satinAl(r.profil, "tas", "kum"); esit([r.ok, r.profil.kum, r.profil.tas], [true, 800, "kum"], "sahip olunan ücretsiz seçilir");
      r = K.satinAl(r.profil, "tas", "tugla"); esit([r.ok, r.profil.kum], [true, 800], "tekrar satın alınmaz");
      esit(K.satinAl(p, "tas", "yok").ok, false, "geçersiz kimlik"); esit(K.satinAl(p, "x", "y").ok, false, "geçersiz tür");
      esit(K.satinAl(p, "up", "__proto__").ok, false, "prototip anahtarı");
    }, "satinal");
    // 11. Yükseltmeler dengeyi gerçekten etkiliyor mu?
    dene(() => {
      const kat = up => { const k = []; for (let s = 1; s <= 200; s++) k.push(Bot.botOyna(s * 9973 + 1, { tol: 4, gur: 3, up }).sonuc.kat); return ist(k).ort; };
      const a = kat({}), b = kat({ temel: 3, vinc: 3 });
      rapor.yukseltme_etkisi = { yok_ortKat: a, temel3_vinc3_ortKat: b };
      dogru(b > a, "yükseltmeler (temel+vinç) ortalama katı artırır " + a + " → " + b);
      const sg = up => { const k = []; for (let s = 1; s <= 200; s++) k.push(Bot.botOyna(s * 9973 + 1, { tol: 4, gur: 3, up }).sonuc.kazanc); return ist(k).ort; };
      rapor.sigorta_etkisi = { yok: sg({}), sigorta3: sg({ sigorta: 3 }) };
      dogru(rapor.sigorta_etkisi.sigorta3 >= rapor.sigorta_etkisi.yok, "sigorta kazancı düşürmez");
    }, "yukseltme");
    return { gecen, hatasayisi: hatalar.length, hatalar: hatalar.slice(0, 40), rapor };
  }
  kok.KuleTest = { calistir };
})(window);
