"use strict";
// Yankı · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (6 bölge × 20 bölüm), yıldız sandığı, albüm, rozetler, süsler + maskot, günün parkuru / seri / paylaşım / bağlantı, bilgi kartları + beceri puanları, öğretmen ekranı.
// Kayıt: çekirdek yalnız "yanki-cekim-v1"e yazar. Oyunun kaydı "yanki-v1"e bu dosya HİÇ yazmaz (game.js yazar). Çekirdek yoksa oyun yalın çalışır.
(function () {
  const Y = window.YANKI, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!Y || !CK) return;
  const S = () => Y.S(), K = Y.K, MT = Y.B;
  const BOLGE = [["🏞️", "#38bdf8", "#0b2233", { tur: "yildiz", miktar: 2 }], ["🏜️", "#f59e0b", "#2a1c0a", { sus: "gozluk" }], ["🚇", "#a78bfa", "#1a1433", { tur: "yildiz", miktar: 3 }],
    ["🌫️", "#94a3b8", "#16202b", { sus: "atki" }], ["🌃", "#f472b6", "#2a0f22", { tur: "yildiz", miktar: 4 }], ["🗼", "#ffd166", "#2b2208", { sus: "tac" }]];
  const SES_EMOJI = ["🔔", "🥁", "📯", "🎺", "🎻", "🎹"], YOL_EMOJI = ["🛣️", "🚦", "🚧", "🌉", "⛰️", "🏁"];
  const SUS = [["kulaklik", "bas", "🎧", 8], ["sapka", "bas", "🧢", 14], ["tac", "bas", "👑", 40], ["gozluk", "yuz", "🕶️", 10], ["atki", "boyun", "🧣", 12], ["madalya", "boyun", "🏅", 24]];
  const KART = [["gecikme", "⏳", "planlama"], ["kuyruk", "📥", "planlama"], ["g3", "3️⃣", "bellek"], ["hizlanma", "⏩", "durtu"], ["g4", "4️⃣", "bellek"], ["sis", "🌫️", "bellek"], ["kapali", "🙈", "bellek"], ["gecit", "🚪", "planlama"]];
  const KART_DOGRU = [1, 0, 2, 1, 0, 2, 1, 0];
  const rozet = (id, simge, o) => Object.assign({ id: "yk-" + id, simge, ad: dil => YKDil.t("cek.rozetAd." + id, null, dil), aciklama: dil => YKDil.t("cek.rozetAlt." + id, null, dil) }, o);
  // Koşullu rozetler çekirdeğin özetini değil OYUN kaydını okur.
  const ROZETLER = [
    rozet("son1", "🥇", { sayac: "sonAnda", hedef: 1 }), rozet("temiz10", "🧼", { sayac: "temiz", hedef: 10 }), rozet("temiz50", "💎", { sayac: "temiz", hedef: 50 }),
    rozet("kusursuz10", "🎼", { sayac: "kusursuz", hedef: 10 }), rozet("isik500", "💡", { sayac: "isik", hedef: 500 }), rozet("son50", "⚡", { sayac: "sonAnda", hedef: 50 }),
    rozet("seri5", "🔥", { kosul: () => S().enSeri >= 5 }), rozet("seri15", "🌋", { kosul: () => S().enSeri >= 15 }),
    rozet("g3", "⏳", { kosul: () => !!S().rozet.g3 }), rozet("g4", "⌛", { kosul: () => !!S().rozet.g4 }), rozet("kor", "🌫️", { kosul: () => !!S().rozet.kor }),
    rozet("sonsuz200", "♾️", { kosul: () => S().sonsuz.enUzak >= 200 }), rozet("gunIlk", "🎯", { kosul: () => !!S().rozet.gunIlk })
  ];
  function ilerleme() {
    const s = S(), y = s.kamp.y; let top = s.ekY | 0;
    for (const k in y) top += Math.max(0, Math.min(3, Math.floor(Number(y[k]) || 0)));
    return { seviye: Math.max(1, Math.min(120, s.kamp.s)), yildizlar: y, toplamYildiz: top };
  }
  function beceriPuani(olay, veri) {
    veri = veri || {};
    if (olay === "yankiBitti") { const G = veri.G | 0 || 2; return { planlama: veri.basari ? G : 0, bellek: (veri.sisVar ? 3 : 0) + (veri.kapaliVar ? 4 : 0) + (G - 2), durtu: veri.carpma === 0 && veri.basari ? 2 : 0 }; }
    if (olay === "kartDogru" && veri.beceri) { const o = {}; o[veri.beceri] = 3; return o; }
    if (olay === "tekrar") return { sabir: 1 };
    return {};
  }
  const KUR = {
    oyun: "yanki", ad: "ad", simge: "⏳",
    anaKayit: "yanki-v1", anaSayfa: false,                 // oyunun kendi 🏠 düğmesi var
    dil: () => YKDil.kod(), t: (k, v) => YKDil.t(k, v),
    otomatikBildir: true, zamanlayici: true, baglanti: true, harita: true, varsayilanRozetler: true,
    ilerleme,
    odulTurleri: { yildiz: { simge: "⭐", ad: "cek.yildiz" } },
    odul: (tur, miktar) => { if (tur === "yildiz") { const s = S(); s.ekY = Math.min(100000, (s.ekY | 0) + (Number(miktar) || 0)); Y.kaydet(); } },
    bolumAc: (no, o) => K.bolumAc(no, o),
    gunlukBaslat: b => K.gunlukBaslat(b),
    gunlukBant: [60, 6, 14, 25, 45, 75, 105],
    toplamBolum: 120, albumAraligi: 5,
    bolgeler: BOLGE.map((b, i) => ({ ad: "cek.bolge." + i, simge: b[0], renk: b[1], zemin: b[2], odul: b[3] })),
    sandik: { esikler: [6, 15, 30, 50, 75, 100, 140, 190, 250, 320], odul: i => ({ tur: "yildiz", miktar: 1 + (i % 3) }) },
    album: { setler: [
      { id: "ses", ad: "cek.set.ses", simge: "🔔", odul: { sus: "kulaklik" }, ogeler: SES_EMOJI.map((e, i) => ({ id: "s" + i, ad: "cek.oge.s" + i, emoji: e })) },
      { id: "yol", ad: "cek.set.yol", simge: "🛣️", odul: { tur: "yildiz", miktar: 5 }, ogeler: YOL_EMOJI.map((e, i) => ({ id: "y" + i, ad: "cek.oge.y" + i, emoji: e })) }
    ] },
    rozetler: ROZETLER,
    yuvalar: [{ id: "bas", ad: "cek.yuva.bas", konum: "bas" }, { id: "yuz", ad: "cek.yuva.yuz", konum: "yuz" }, { id: "boyun", ad: "cek.yuva.boyun", konum: "boyun" }],
    susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, ad: "cek.sus." + id, emoji, fiyat })),
    bilgiKartlari: KART.map(([id, simge, beceri], i) => ({
      id, mekanik: id, simge, beceri, baslik: "cek.kart." + i + ".b", metin: "cek.kart." + i + ".m", hayat: "cek.kart." + i + ".h",
      soru: { metin: "cek.kart." + i + ".q", secenekler: [0, 1, 2].map(j => "cek.kart." + i + ".s." + j), dogru: KART_DOGRU[i] }
    })),
    beceriler: ["planlama", { id: "bellek", ad: "cek.beceri.bellek", simge: "🧠" }, { id: "durtu", ad: "cek.beceri.durtu", simge: "✋" }, "sabir"],
    beceriPuani,
    maskot: { ad: "cek.maskot" },
    sesAyari: { oku: () => !!S().ses, yaz: b => Y.sesYaz(!!b) },
    sesCal: tur => Y.sesCal(tur),
    ayarDegisti: (ad, deger) => Y.ayarDegisti(ad, deger),
    susDegisti: tak => Y.susDegisti(tak)
  };
  CK.kur(KUR);
  const ol = (ad, v) => { try { return CK.olay(ad, v); } catch (e) { return []; } };
  Object.assign(K, {
    hazir: true, kurAyar: KUR, ROZETLER, KART, beceriPuani, ilerleme,
    bolumAc(no, o) {
      o = o || {}; no = Math.max(1, Math.min(120, Math.floor(Number(no)) || 1));
      const misafir = !!o.misafir && !o.tekrar;
      if (!misafir && no > S().kamp.s) no = S().kamp.s;
      try { CK.kapat(); } catch (e) {}
      Y.sesAc(); Y.macKur("macera", { no, misafir });
    },
    gunlukBaslat(b) { try { CK.kapat(); } catch (e) {} Y.sesAc(); Y.macKur("gunluk", { no: b.no, tohum: b.tohum >>> 0, gunKey: b.anahtar }); },
    turBasla() { try { CK.bekle(true); } catch (e) {} },
    bekle(b) { try { CK.bekle(!!b); } catch (e) {} },
    // Sıra testle sabit: oyun ÖNCE kendi kaydını yazar (game.js kaydet()), sonra olaylar, sonra CK.yenile().
    turBitti(M, oz) {
      try { CK.bekle(false); } catch (e) {}
      const plan = M.plan, mod = M.mod;
      if (mod === "rehber" || mod === "serbest" || (mod === "macera" && M.misafir)) return;
      const sure = Math.round((M.sure || 0) / 1000), hamle = MT.sira(oz);
      if (mod === "macera") { if (oz.basari) ol("bolumBitti", { no: M.no, yildiz: oz.yildiz, ipucu: 0, hamle, sure, misafir: false }); else ol("tekrar", {}); }
      else if (mod === "gunluk") { if (oz.basari) ol("bolumBitti", { no: 0, yildiz: oz.yildiz, ipucu: 0, hamle, sure, gunluk: M.gunKey }); else ol("tekrar", {}); }
      ol("yankiBitti", { miktar: 1, mod, basari: oz.basari, G: plan.Gson, isik: oz.isik, carpma: oz.carpma, sonAnda: oz.sonAnda, sisVar: plan.sis.length > 0, kapaliVar: plan.kapali.length > 0, komut: oz.komutSayisi });
      if (oz.isik > 0) ol("isik", { miktar: oz.isik });
      if (oz.sonAnda > 0) ol("sonAnda", { miktar: oz.sonAnda });
      if (oz.basari && oz.carpma === 0) ol("temiz", {});
      if (oz.yildiz === 3) ol("kusursuz", {});
      try { CK.yenile(); } catch (e) {}
      // bir turda en çok bir YENİ kart: ilk iki kart ilk iki turdan sonra, ötekiler mekanik planda ilk görüldüğünde
      const s = S(), gor = s.gor.kart | 0, mk = plan.mekanikler || [], aday = [];
      aday.push(0); if (s.istat.parkur >= 2) aday.push(1);
      KART.forEach((k, i) => { if (i >= 2 && (mk.indexOf(k[0]) >= 0 || (k[0] === "gecit" && plan.Gson > plan.G0))) aday.push(i); });
      // Bilgi kartı ödülün önüne geçmesin: ilk 5 bölümde, başarısız turda ve sonsuz/günlük kipte açılmaz (bilgi köşesinden okunur); yıldızlar görüldükten sonra açılır.
      if (!(mod === "macera" && oz.basari && M.no >= 6)) return;
      for (const i of aday) if (!((gor >> i) & 1)) { s.gor.kart = gor | (1 << i); Y.kaydet(); const ac = () => ol("mekanik", { id: KART[i][0] }); if (Y.elle && Y.elle()) ac(); else setTimeout(ac, 1800); break; }
    },
    yenile() { try { return CK.yenile(); } catch (e) { return []; } },
    dilDegisti() { try { CK.dilDegisti(); } catch (e) {} },
    menuEk(kap, maskotYer) {
      if (kap) ["harita", "album", "rozetler", "susler", "bilgi", "ogretmen", "sandik"].forEach(e => { try { kap.appendChild(CK.dugme(e, { etiket: true })); } catch (x) {} });
      if (maskotYer) { try { maskotYer.appendChild(CK.maskot(56, "bekle")); } catch (e) {} }
    }
  });
  Y.kurTest = depo => CK.kur(Object.assign({}, KUR, { depo, baglanti: false, zamanlayici: false }));   // test: bellek deposuyla yeniden kur
  Y.kurGercek = () => CK.kur(Object.assign({}, KUR, { baglanti: false }));
  try { CK.dilDegisti(); } catch (e) {}
})();
