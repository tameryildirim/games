"use strict";
// Kök · çekirdeğe bağlantı (aşama 1: bölge haritası, yıldız sandığı, albüm, rozetler).
// Kurallar (TASARIM-CEKICILIK § 0.5): kok-kayit-v1 yalnız okunur (Kök yalnız bugün yazdığı alanları yazar);
// yeni veriler yalnız çekirdeğin "kok-cekim-v1" anahtarına, çekirdek API'siyle yazılır.
var kokCekim = (() => {   // var: game.js window.kokCekim ile güvenle sorar (TDZ yok)
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null, KZ = typeof KokCizim !== "undefined" ? KokCizim : null;   // Cekicilik "const" ile tanımlı: window üstünde değil
  if (!C || !KZ) return null;
  const KB = window.KokBilgi || null;   // aşama 3 (bilgi.js): bilgi kartları, beceri puanları, ipucu
  const el = id => document.getElementById(id);
  const m = (k, v) => C.metin(k, v);
  const az = () => { try { return C.azHareket(); } catch (e) { return false; } };

  // ------------------------------------------------------------------ toplam yıldız (T) ve yıldız tablosu
  // § 1.6: bitmiş her bölüm (n < seviye) en az 1★; kayit.yildiz ve ormandaki ağacın yıldızının büyüğü. Kayıt değişince yeniden hesaplanır.
  // aşama 3: ilk kez doğru cevaplanan her bilgi kartı +1 ⭐ (bilgi yıldızı; çekirdeğin kart kaydından sayılır, kok-kayit-v1'e yazılmaz)
  let bellek = null, bellekSurum = -1, bellekBilgi = -1;
  function ilerleme() {
    const bs = KB ? KB.surum() : 0;
    if (bellek && bellekSurum === kayitSurum && bellekBilgi === bs) return bellek;
    const sev = Math.max(1, Math.floor(Number(kayit.seviye)) || 1), yz = kayit.yildiz || {}, ormanEn = {};
    (kayit.orman || []).forEach(o => { if (o && o.oz && o.no > 0) ormanEn[o.no] = Math.max(ormanEn[o.no] || 0, Number(o.oz.yildiz) || 0); });
    const tablo = {}; let T = 0;
    for (let n = 1; n < sev; n++) { const y = Math.min(3, Math.max(Number(yz[n]) || 0, ormanEn[n] || 0, 1)); tablo[n] = y; T += y; }
    if (KB) T += KB.bilgiYildizi();
    bellek = { seviye: sev, yildizlar: tablo, toplamYildiz: T }; bellekSurum = kayitSurum; bellekBilgi = bs;
    return bellek;
  }

  // ------------------------------------------------------------------ ödüller
  const YAGMUR_SINIR = 9;
  const TOHUMLAR = ["tohum-altin", "tohum-kiraz", "tohum-kar", "tohum-gokkusagi", "tohum-gece", "tohum-ates"];
  const yagmurOdul = n => ((kayit.yagmur || 0) >= YAGMUR_SINIR ? null : { tur: "yagmur", miktar: n || 1 });
  function siradakiTohum() {
    const d = C.durum(), acik = (d && d.sus && d.sus.acik) || [];
    const id = TOHUMLAR.find(s => !acik.includes(s));
    return id ? { sus: id } : yagmurOdul(1);
  }
  // § 1.2.3 elli bölge tablosu: 🌰 → sıradaki tohum süsü, 💧 → yağmur (çiy damlası yok, § 0.5); hatıra/dost/konuk/manzara albüm parçasıdır
  function bolgeOdulu(i) {
    const r = i + 1;
    if (r > 50 || r === 50 || r <= 8 || r === 10 || r === 12 || r === 14 || r === 16) return null;
    if (r <= 20) return r === 18 || r === 20 ? yagmurOdul(1) : siradakiTohum();
    return r % 2 ? siradakiTohum() : yagmurOdul(1);
  }
  const BOLGE_PARCA = { 1: ["karinca"], 2: ["serce"], 3: ["salyangoz"], 4: ["kelebek"], 5: ["kostebek"], 6: ["sincap"], 7: ["agustos"], 8: ["ari"],
    10: ["kirpi", "golet"], 12: ["tavsan"], 14: ["baykus"], 16: ["geyik"], 20: ["selale"], 30: ["gokkusagi"], 40: ["kuzey"], 50: ["kadim"] };
  const bolgeParcalari = r => ["hatira" + ((r - 1) % 10)].concat(BOLGE_PARCA[r] || []);
  // § 1.3.2 + § 0.5: 38 eşik; 1, 2, 5, 6, 12, 13. sandık tohum süsü; diğerleri yağmur (doluysa yok); her sandık çekirdekten bir eksik parça
  const ESIKLER = [10, 25, 50, 75, 100, 150, 200, 250, 300, 350, 400, 450, 500];
  for (let e = 600; e <= 3000; e += 100) ESIKLER.push(e);
  const SANDIK_TOHUM = { 0: "tohum-altin", 1: "tohum-kiraz", 4: "tohum-kar", 5: "tohum-gokkusagi", 11: "tohum-gece", 12: "tohum-ates" };
  const SANDIK_PARCA = { 2: "ugur", 4: "tirtil" };   // Uğur böceği sandık 3, Tırtıl sandık 5 (kesin yol)
  function sandikOdulu(i) {
    const l = [];
    if (SANDIK_PARCA[i]) { const k = C.albumVer(SANDIK_PARCA[i]); setTimeout(() => duyur(k), 0); }   // sandık penceresi kapanınca bildirilir
    if (SANDIK_TOHUM[i]) l.push({ sus: SANDIK_TOHUM[i] });
    const n = i + 1, iki = n === 9 || (n >= 14 && (n - 14) % 3 === 1);
    if (!SANDIK_TOHUM[i] || n === 2 || n === 13) { const y = yagmurOdul(iki ? 2 : 1); if (y) l.push(y); }
    return l;
  }

  // ------------------------------------------------------------------ albüm (7 set, 53 öğe; § 1.4.2)
  const birimCiz = f => (c, w, h) => KZ.birim(c, w, h, f);
  function tonsuz(f) { const e = tohumTonu; tohumTonu = null; try { f(); } finally { tohumTonu = e; } }
  const nadirMi = oz => oz && oz.mineralTum > 0 && oz.mineral >= oz.mineralTum;
  function agacOgeCiz(ms, nadir) {
    return (c, w, h) => {
      const o = (kayit.orman || []).find(x => x && x.oz && !x.oz.kuru && x.oz.mevsim === ms && (!nadir || nadirMi(x.oz)));
      if (o) {
        try {
          const y = agacYapisi(o.oz), olc = Math.min(w * 0.94 / Math.max(1, y.genislik), h * 0.88 / Math.max(1, y.yukseklik));
          tonsuz(() => agacCiz(c, w / 2, h * 0.96, y, 99, olc)); return;
        } catch (e) {}
      }
      KZ.birim(c, w, h, x => KZ.agacSimge(x, ms, nadir));
    };
  }
  const MEVSIM_EMOJI = ["🌸", "☀️", "🍂", "❄️"];
  const KOK_BICIM = [["kazik", "kazik"], ["sacak", "sacak"], ["yayilan", "yayilan"], ["kivrimKok", "kivrim"], ["tekHamle", "tek"], ["catal", "catal"], ["tutumluKok", "tutumlu"], ["dedektifKok", "dedektif"]];
  const MINERAL = [["potasyum", 3, "#b48cff", "K"], ["fosfor", 15, "#ffb35c", "P"], ["azot", 40, "#7fd36b", "N"], ["kalsiyum", 80, "#f2efe6", "Ca"], ["magnezyum", 150, "#5fd6d0", "Mg"], ["demir", 250, "#d0704a", "Fe"]];
  const DOSTLAR = [["solucan", "🐛", "ip_solucan"], ["mantar", "🍄", "ip_mantar"], ["karinca", "🐜", 1], ["ugur", "🐞", "s3"], ["salyangoz", "🐌", 3], ["tirtil", "🐛", "s5"], ["kostebek", "🐾", 5], ["agustos", "🦗", 7]];
  const KONUKLAR = [["serce", "🐦", 2], ["kelebek", "🦋", 4], ["sincap", "🐿️", 6], ["ari", "🐝", 8], ["kirpi", "🦔", 10], ["tavsan", "🐇", 12], ["baykus", "🦉", 14], ["geyik", "🦌", 16]];
  const MANZARALAR = [["golet", "🐸", 10], ["selale", "🌊", 20], ["gokkusagi", "🌈", 30], ["kuzey", "🌌", 40], ["kadim", "🌳", 50]];
  const ipBolge = r => () => t("ck_ipBolge", { n: r });
  const ipKaynak = k => typeof k === "number" ? ipBolge(k) : k[0] === "s" ? () => t("ck_ipSandik", { n: k.slice(1) }) : () => t(k);
  const SETLER = [
    { id: "A", ad: "ck_setA", simge: "🌳", odul: null, ogeler: [0, 1, 2, 3].map(ms => ({ id: "agac" + ms, ad: "o_agac" + ms, emoji: MEVSIM_EMOJI[ms], ciz: agacOgeCiz(ms, false), ip: () => t("ck_ipMevsim", { m: t("mevsim" + ms) }), bilgi: "ob_agac" }))
      .concat([0, 1, 2, 3].map(ms => ({ id: "nadir" + ms, ad: "o_nadir" + ms, emoji: "✨", ciz: agacOgeCiz(ms, true), ip: () => t("ck_ipNadir", { m: t("mevsim" + ms) }), bilgi: "ob_nadir" }))) },
    { id: "B", ad: "ck_setB", simge: "🌱", odul: null, ogeler: KOK_BICIM.map(([id, k]) => ({ id, ad: "o_" + id, emoji: "🌱", ciz: birimCiz(c => KZ.KOK[k](c)), ip: () => t("ip_" + id), bilgi: "ob_" + id })) },
    { id: "C", ad: "ck_setC", simge: "💎", odul: null, ogeler: MINERAL.map(([id, n, r, s]) => ({ id, ad: "o_" + id, emoji: "💎", ciz: birimCiz(c => KZ.mineralTas(c, r, s)), ip: () => t("ck_ipMineral", { n }), bilgi: "ob_" + id })) },
    { id: "D", ad: "ck_setD", simge: "🐞", odul: null, ogeler: DOSTLAR.map(([id, e, k]) => ({ id, ad: "o_" + id, emoji: e, ciz: birimCiz(c => KZ.DOST[id](c)), ip: ipKaynak(k), bilgi: "ob_" + id })) },
    { id: "E", ad: "ck_setE", simge: "🐦", odul: null, ogeler: KONUKLAR.map(([id, e, r]) => ({ id, ad: "o_" + id, emoji: e, ciz: birimCiz(c => KZ.KONUK[id](c)), ip: ipBolge(r), bilgi: "ob_" + id })) },
    { id: "F", ad: "ck_setF", simge: "🏅", odul: { sus: "kasif" }, ogeler: KZ.HATIRA_EMOJI.map((e, i) => ({ id: "hatira" + i, ad: "o_hatira" + i, emoji: e, ciz: birimCiz(c => KZ.hatira(c, i, KZ.kademeHesapla(i))), ip: ipBolge(i + 1), bilgi: "ob_hatira" + i })) },
    { id: "G", ad: "ck_setG", simge: "🏞️", odul: null, ogeler: MANZARALAR.map(([id, e, r]) => ({ id, ad: "o_" + id, emoji: e, ciz: birimCiz(c => KZ.MANZARA[id](c)), ip: ipBolge(r), bilgi: "ob_" + id })) },
  ];
  const setTamam = id => { try { const s = C.album().setler.find(x => x.id === id); return !!(s && s.tamam); } catch (e) { return false; } };
  const sahip = id => { try { return C.album().setler.some(s => s.sahip.includes(id)); } catch (e) { return false; } };

  // ------------------------------------------------------------------ rozetler (24; § 1.5 + § 0.5 eşlemesi; çekirdeğin varsayılanları kapalı)
  const KART_IDS = KB ? KB.KART_IDS.slice() : [];   // aşama 3: 14 bilgi kartı (bilgi.js)
  // ad: Kök'ün rozet adı; açıklama: çekirdeğin hazır cümlesi ("{n} bölüm bitir" …) varsa o, yoksa Kök'ün cümlesi
  const R = (id, simge, sayac, hedef, cekirdek, n) => ({ id, simge, ad: "ck_r_" + id, aciklama: cekirdek ? () => m(cekirdek, { n: n == null ? hedef : n }) : "ck_rk_" + id, sayac, hedef });
  const ROZETLER = [
    R("ilkFiliz", "🌱", "bolum", 1, "rBolum1"), R("fidan", "🌿", "bolum", 50, "rBolum"), R("gencAgac", "🌳", "seviye", 200, "rBolum"), R("uluAgac", "🌲", "seviye", 500, "rBolum"), R("kadimOrman", "🏞️", "seviye", 1000, "rBolum"),
    R("ucYildiz", "⭐", "ucYildiz", 10, "rUcYildiz"), R("mineralAvcisi", "💎", "mineralTum", 25), R("tutumlu", "💧", "tutumlu", 1), R("cokZor", "⚡", "cokZor", 5),
    R("kendiYolum", "🧭", "ipucusuz", 25, "rIpucusuz"), R("dedektif", "🔍", "dedektif", 1),
    R("ucGun", "🔥", "seri", 3, "rSeri"), R("birHafta", "🔥", "seri", 7, "rSeri"), R("birAy", "🔥", "seri", 30, "rSeri"),
    R("gunaydin", "☀️", "gunluk", 1, "rGunluk1"), R("cumartesi", "🦸", "cumartesi", 1), R("tamHafta", "📅", "tamHafta", 1),
    R("merakli", "📖", "kart", 5, "rKart"),
    { id: "bilgeSolucan", simge: "🎓", ad: "ck_r_bilgeSolucan", aciklama: "ck_rk_bilgeSolucan", kosul: () => { if (!KART_IDS.length) return false; const d = C.durum(); return KART_IDS.every(k => d.kart[k] && d.kart[k].d); } },
    { id: "planlamaci", simge: "🗺️", ad: "ck_r_planlamaci", aciklama: "ck_rk_planlamaci", kosul: d => (d.beceri.planlama || 0) >= 100, ilerleme: d => [Math.min(100, Math.floor(d.beceri.planlama || 0)), 100] },
    R("koleksiyoncu", "📒", "set", 1, "rSet1"), R("isimBabasi", "✏️", "isim", 1), R("kokBuyuteci", "🔎", "buyutec", 1), R("misafir", "👫", "misafir", 1, "rMisafir1"),
  ];

  // ------------------------------------------------------------------ süsler (aşama 1'de yalnız sandık ve set ödülleri; diğerleri aşama 2)
  // aşama 2 (§ 2.5): 10 dükkân süsü + 6 tohum + Kâşif şapkası + Kış atkısı = 18. Orman süsleri ayrı yuvalarda (üçü birlikte takılır).
  const KS = window.KokSus || null;
  const YUVALAR = [{ id: "tohum-rengi", ad: "ck_yuvaTohum", konum: "el" }, { id: "tohum-sapka", ad: "ck_yuvaSapka", konum: "bas" }, { id: "tohum-atki", ad: "c2_yuvaAtki", konum: "bas" },
    { id: "kok-renk", ad: "c2_yuvaKok", konum: "arka" }, { id: "kok-uc", ad: "c2_yuvaUc", konum: "arka" }, { id: "su", ad: "c2_yuvaSu", konum: "arka" }, { id: "gokyuzu", ad: "c2_yuvaGok", konum: "arka" },
    { id: "orman-zemin", ad: "c2_yuvaZemin", konum: "arka" }, { id: "orman-ev", ad: "c2_yuvaEv", konum: "arka" }, { id: "orman-gok", ad: "c2_yuvaOrmanGok", konum: "arka" }];
  const DUKKAN = [["yaprak-sapka", "tohum-sapka", "s_yaprakSapka", "🍃", 15], ["cit-patika", "orman-zemin", "s_citPatika", "🛤️", 30], ["cicek-taci", "tohum-sapka", "s_cicekTaci", "🌼", 50],
    ["altin-kok", "kok-renk", "s_altinKok", "✨", 80], ["kus-evi", "orman-ev", "s_kusEvi", "🏠", 100], ["ates-bocegi", "kok-uc", "s_atesBocegi", "🌟", 130],
    ["kristal-su", "su", "s_kristalSu", "💎", 160], ["gunbatimi", "gokyuzu", "s_gunBatimi", "🌇", 200], ["gece-ormani", "orman-gok", "s_geceOrmani", "🌙", 250], ["gokkusagi-kok", "kok-renk", "s_gokkusagiKok", "🌈", 300]];
  const onizle = id => KS && KS.ONIZLEME[id] ? birimCiz(KS.ONIZLEME[id]) : undefined;
  const SUSLER = DUKKAN.map(([id, yuva, ad, emoji, fiyat]) => ({ id, yuva, ad, emoji, fiyat, ciz: onizle(id) }))
    .concat(["altin", "kiraz", "kar", "gokkusagi", "gece", "ates"].map(k => ({ id: "tohum-" + k, yuva: "tohum-rengi", ad: "s_tohum_" + k, emoji: "🌰", fiyat: 60, ciz: birimCiz(c => KZ.tohumResim(c, k)) })))
    .concat([{ id: "kasif", yuva: "tohum-sapka", ad: "s_kasif", emoji: "🧢", fiyat: 400, ciz: birimCiz(c => KZ.kasifSapka(c)) },
      { id: "kis-atkisi", yuva: "tohum-atki", ad: "s_kisAtkisi", emoji: "🧣", fiyat: 0, ciz: onizle("kis-atkisi") }]);
  // takılı tohum: Ormanım'daki bütün ağaçların ve kazanma ağacının yaprak/çiçek tonu (ağaca kalıcı yazılmaz)
  const TON = {
    altin: { y: () => [46, 86, 54], c: () => [44, 95, 72] },
    kiraz: { y: () => [338, 70, 76], c: () => [350, 80, 92] },
    kar: { y: () => [200, 22, 86], c: () => [205, 70, 96] },
    gokkusagi: { y: null, c: (f, i) => [(i * 57 + zaman * 50) % 360, 85, 62] },
    gece: { y: () => [252, 46, 42], c: () => [285, 85, 72] },
    ates: { y: () => [16, 86, 52], c: () => [44, 100, 62] },
  };
  // çekirdek takılı süsleri nesne olarak verir ({ id, yuva, … }); aşama 1 metin bekliyordu (renkli tohum takılınca hata veriyordu)
  const susId = v => typeof v === "string" ? v : v && v.id ? String(v.id) : null;
  function susUygula(tak) {
    tak = tak || {};
    const tr = susId(tak["tohum-rengi"]), k = tr ? tr.replace("tohum-", "") : null;
    tohumTonu = k && TON[k] ? Object.assign({ tur: k }, TON[k]) : null;
    kasifTakili = susId(tak["tohum-sapka"]) === "kasif";
    if (KS) KS.uygula(tak);
  }

  // ------------------------------------------------------------------ sesler (§ 4.6; çekirdek, ses ayarı açıksa çağırır)
  function sesCal(tur) {
    if (!ses && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // dokunuştan önce ses bağlamı açılmaz (tarayıcı uyarısı olmasın)
    sesBaslat();
    switch (tur) {
      case "dokun": ton(880, 0.04, "sine", 0.03); break;   // aşama 4 (§ 4.6): düğme sesi
      case "sekme": ton(660, 0.035, "triangle", 0.03); ton(880, 0.04, "triangle", 0.03, 0.03); break;   // sekme: 660 → 880
      // aşama 4 (§ 4.6): çekirdek sayfasında sekme 660 → 880 · rozet / doğru cevap yumuşak üç nota akoru + üst nota ·
      // yanlış cevap 392 → 330 yumuşak (cızırtı yok) · sandık: 5 notalık yükselen arpej + 1760 Hz parıltı; sandık ve rozette kısa titreşim (§ 4.7)
      case "tik": ton(660, 0.035, "triangle", 0.03); ton(880, 0.04, "triangle", 0.03, 0.03); break;
      case "ac": [0, 2, 4].forEach((i, k) => ton(PENTA[i + 4], 0.3, "sine", 0.06, k * 0.06)); break;
      case "kazan": [523.3, 659.3, 784].forEach((f, k) => ton(f, 0.55, "sine", 0.055, k * 0.07)); ton(988, 0.5, "sine", 0.04, 0.24); titre(20); break;
      case "hata": ton(392, 0.12, "triangle", 0.045); ton(330, 0.2, "triangle", 0.04, 0.1); break;
      case "sandik": [3, 4, 5, 7, 8].forEach((i, k) => ton(PENTA[i], 0.4, "sine", 0.055, k * 0.07)); ton(1760, 0.45, "sine", 0.035, 0.38); titre([15, 30, 15]); break;
    }
  }

  // ------------------------------------------------------------------ bildirim: çekirdeğin döndürdüğü kazanımlar (otomatikBildir kapalı; geriye dönük toplu özet için)
  function duyur(kaz) { (kaz || []).forEach(g => { if (!g) return; if (g.buyuk) C.kutla(g); else C.bildir(g); }); }

  // ------------------------------------------------------------------ kurulum
  let hazir = false;
  try {
    C.kur({
      oyun: "kok", ad: "Kök", simge: "🌳", anaKayit: "kok-kayit-v1",
      dil: () => DIL, t: (k, v) => t(k, v),
      ilerleme,
      odul: (tur, miktar) => { if (tur !== "yagmur") return; kayit.yagmur = Math.min(YAGMUR_SINIR, (kayit.yagmur || 0) + miktar); kaydet(); yagmurGoster(true); },
      odulTurleri: { yagmur: { simge: "🌧️", ad: "yagmurAd" } },
      bolumAc: (no, s) => bolumAc(no, s || {}),
      gunlukBaslat: b => gunlukBaslat(b),
      toplamBolum: 1000, albumAraligi: 1000, sandikAlbum: true, gunlukBant: [150, 40, 90, 135, 190, 260, 410],
      otomatikBildir: false,
      bolgeler: KZ.TEMA.map((tm, i) => ({ ad: "ck_tema" + i, simge: KZ.HATIRA_EMOJI[i], renk: tm.renk, zemin: KZ.zeminCss(i), sahne: KZ.bolgeSahnesi(i), odul: bolgeOdulu })),
      sandik: { esikler: ESIKLER, odul: sandikOdulu },
      album: { setler: SETLER },
      rozetler: ROZETLER, varsayilanRozetler: false,
      yuvalar: YUVALAR, susler: SUSLER, susDegisti: susUygula,
      maskot: { ad: "maskotAd", ciz: KZ.kivrim },
      sesCal,
      // aşama 3 (§ 3.1–3.2): 14 bilgi kartı, beş beceri ve Kök'ün puan tablosu; erişilebilirlik ayarı değişince canvas hemen yenilenir
      bilgiKartlari: KB ? KB.KARTLAR : [], beceriler: KB ? KB.BECERILER : undefined, beceriPuani: KB ? KB.beceriPuani : undefined,
      ayarDegisti: KB ? KB.ayarDegisti : undefined,
    });
    hazir = true;
    susUygula(C.susTakililar());
  } catch (e) { hazir = false; window.kokCekimHata = String((e && e.stack) || e); }   // tanı için (konsola yazılmaz)
  if (!hazir) return null;

  // ------------------------------------------------------------------ kipler: normal · tekrar · misafir · gunluk (örnek oynanış = demo)
  let bolumBaslangic = 0, bolgeBekliyor = null, sonuc = null, baglantidan = false, gunlukAnahtar = null;
  function bolumAc(no, s) {
    no = Math.floor(Number(no));
    if (!(no >= 1 && no <= 100000)) return;
    let kip = s.tekrar ? "tekrar" : s.misafir ? "misafir" : "normal";
    if (kip === "normal" && no !== kayit.seviye) kip = no < kayit.seviye ? "tekrar" : "misafir";
    if (s.kaynak === "baglanti") { misafirKart(no, kip); return; }   // § 2.4: arkadaşın bağlantısı → önce misafir bölüm kartı
    oyunaGir(no, kip);
  }
  function oyunaGir(no, kip, hazirBolum) {
    if (demo) return;
    oyunKipi = kip;
    if (kip !== "gunluk") gunlukAnahtar = null;
    anaGizle(); goster("orman-arayuz", false); goster("misafir-kart", false); el("sahne").classList.remove("sekmeli"); menuKapat(true); goster("dil-liste", false);
    bolumBaslat(no, hazirBolum);
  }

  // ------------------------------------------------------------------ günün bulmacası (§ 2.1.1): kalıp hafta gününün bandından, yerleşim günlük tohumdan
  // [ilk, son, mekanik süzgeci, z alt, z üst] · 0 Pazar … 6 Cumartesi. Tanıtım bölümleri (tur.zorluk "yeni") aday değildir.
  // z penceresi (§ 2.1.1 "yaklaşık z") günlerin zorluk sırasını korur; pencerede aday yoksa yalnız band ve süzgeç kullanılır.
  const GUN_BANT = [
    [120, 180, () => true, .3, .44],                                      // Pazar: aile bulmacası, süre ×1,5
    [25, 60, tr => !tr.mek.length, 0, .25],                              // Pazartesi: klasik
    [70, 110, tr => tr.sirali, .2, .34],                                  // Salı: sıralı
    [110, 160, tr => tr.dalHakki > 0, .3, .42],                           // Çarşamba: tek çizgi ya da iki dal
    [160, 220, tr => tr.gizli > 0, .38, .5],                              // Perşembe: saklı su
    [220, 300, tr => tr.mek.length >= 2, .45, .58],                        // Cuma: iki mekanik
    [360, 460, tr => tr.gizli > 0 || (tr.sirali && tr.dalHakki > 0), .58, .8],   // Cumartesi: saklı su ya da sıralı + dal ("?" rakamlı tercih)
  ];
  function gunlukKalip(b) {
    const [ilk, son, suz, za, zu] = GUN_BANT[b.haftaGunu], aday = [], tercih = [], genis = [];
    for (let n = ilk; n <= son; n++) {
      let tr; try { tr = bolumTuru(n); } catch (e) { continue; }
      if (tr.zorluk === "yeni" || !suz(tr)) continue;
      genis.push(n); if (tr.z < za || tr.z > zu) continue;
      aday.push(n); if (b.haftaGunu === 6 && tr.ayar && tr.ayar.ipucuSakla > 0) tercih.push(n);
    }
    const l = tercih.length ? tercih : aday.length ? aday : genis.length ? genis : [b.no];
    return l[Math.floor(b.r() * l.length) % l.length];
  }
  // herkes aynı gün aynı bulmacayı alır: çekirdeğin tarih tohumu → kalıp → bolumUret(kalip, tohum). Her çağrıda yeniden kurulur (yeniden deneme aynı bulmaca).
  function gunlukKur(k) {
    const b = C.gunlukBilgi(k); if (!b) return null;
    const kalip = gunlukKalip(b), bl = bolumUret(kalip, b.tohum);
    bl.gunluk = b.anahtar; bl.haftaGunu = b.haftaGunu;
    bl.mevsim = KS ? KS.takvimMevsim() : 3;   // günlük ağacın mevsimi takvimden
    if (b.haftaGunu === 0 && bl.sure) bl.sure = Math.round(bl.sure * 1.5);
    return bl;
  }
  function gunlukBaslat(b) {
    if (demo) return;
    const k = b && b.anahtar ? b.anahtar : C.gunlukBilgi().anahtar, bl = gunlukKur(k);
    if (!bl) return;
    gunlukAnahtar = bl.gunluk; baglantidan = false;
    oyunaGir(bl.no, "gunluk", bl);
  }
  const gunlukYeniden = () => gunlukKur(gunlukAnahtar || (bolum && bolum.gunluk));
  const gunlukEtiket = () => "📅 " + m("gunun");
  function gunAdi(k) {
    try { const s = new Intl.DateTimeFormat(DIL, { weekday: "long", timeZone: "UTC" }).format(new Date(k + "T12:00:00Z")); return s.charAt(0).toLocaleUpperCase(DIL) + s.slice(1); }
    catch (e) { return k; }
  }
  // Mon–Sat aynı haftada çözüldüyse (Tam hafta rozeti)
  function tamHaftaMi(k) {
    const hg = C.gunlukBilgi(k).haftaGunu; if (hg === 0) return false;
    for (let i = 1; i <= 6; i++) if (!C.gunlukSonuc(C.saf.gunEkle(k, i - hg))) return false;
    return true;
  }

  // ------------------------------------------------------------------ arkadaştan gelen bölüm (§ 2.4): misafir kartı, geçersiz bağlantı bildirimi
  let misafirNo = 0, misafirKip = "misafir";
  function misafirKart(no, kip) {
    misafirNo = no; misafirKip = kip;
    el("mk-baslik").textContent = t("c2_misafirBaslik") + " 👫";
    el("mk-bolum").textContent = t("bolum", { n: no });
    el("mk-oyna").textContent = "▶ " + m("oyna");
    el("mk-sonra").textContent = t("c2_simdiDegil");
    goster("misafir-kart", true); sesCal("ac");
    setTimeout(() => el("mk-oyna").focus(), 40);
  }
  try {   // ?bolum= geçersizse çekirdek yok sayar; Kök "Bu bölüm bulunamadı" der ve adresi temizler (çekirdek sorguyu kur'dan sonra okur)
    const ara = location.search, p = new URLSearchParams(ara);
    if (p.has("bolum") && C.saf.baglantiAyristir(ara, C.gunlukBilgi().anahtar).bolum == null) {
      p.delete("bolum"); const q = p.toString();
      history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash);
      setTimeout(() => C.bildir({ simge: "🔍", baslik: t("c2_bolumYok") }), 600);
    }
  } catch (e) {}
  // game.js çağırır
  function bolumBasladi() {
    bolumBaslangic = performance.now(); bolgeBekliyor = null; sonuc = null;
    C.bekle(true);   // mola hatırlatıcısı ve çekirdek pencereleri kök çizilirken çıkmaz (§ 0.5)
    if (KB) KB.bolumBasladi();
  }
  function dostBuldu(id) { if (demo) return; duyur(C.albumVer(id)); }
  function tekrarDeneme() { if (demo) return; if (KB) KB.tekrar(); duyur(C.olay("tekrar")); }
  function kurudu() { if (KB) KB.kurudu(); C.bekle(false); ikincilYaz(null); }
  // kazanma alt sayfasının ikincil düğmeleri: 👫 Gönder (bölümler) · 🏠 Ana ekran (günlük); kurumada ikisi de gizli
  function ikincilYaz(kip) {
    const g = el("b-gonder"), a = el("b-ana");
    g.textContent = "👫 " + t("c2_gonder"); g.setAttribute("aria-label", m("arkadasaGonder")); g.title = m("arkadasaGonder");
    a.textContent = "🏠 " + t("ck_anaEkran");
    goster("b-gonder", !!kip && kip !== "gunluk");
    goster("b-ana", kip === "gunluk");
    if (kip === "gunluk") goster("b-paylas", false);   // günlükte tek paylaşım: sonuç metni (birincil)
  }
  // § 2.3: paylaşma menüsü yoksa ağaç resmi indirilir (game.js), metin panoya kopyalanır, bildirim gösterilir
  async function resimIndi(metin) {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(metin); ok = true; } } catch (e) {}
    if (!ok) {
      try {
        const ta = document.createElement("textarea"); ta.value = metin; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;left:0;opacity:0";
        document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); ta.remove();
      } catch (e) {}
    }
    C.bildir({ simge: "🖼️", baslik: ok ? t("c2_resimIndi") : t("indirildi") });
  }

  // kök biçimleri (Set B): kazanınca kokOzellikleri() ile
  function bicimler(oz, b) {
    const l = [];
    if (oz.derinlik >= 0.85 && oz.dalSayi <= 2) l.push("kazik");
    if (oz.dalSayi >= 5) l.push("sacak");
    if (oz.yayilim >= 0.75) l.push("yayilan");
    if (oz.kivrim >= 0.6) l.push("kivrimKok");
    if (oz.tasarruf >= 0.35) l.push("tutumluKok");
    if (b && b.dalHakki === 1) l.push("tekHamle");
    if (b && b.dalHakki === 2) l.push("catal");
    if (b && b.nem && b.nem.acik && Array.prototype.filter.call(b.nem.acik, Boolean).length <= 6) l.push("dedektifKok");   // saklı su: en çok 6 toprak hücresi açarak
    return l;
  }
  const ormanMineral = () => (kayit.orman || []).reduce((a, o) => a + (o && o.oz ? Number(o.oz.mineral) || 0 : 0), 0);
  function mineralParcalari() { const top = ormanMineral(), l = []; MINERAL.forEach(([id, n]) => { if (top >= n) l.push(id); }); return l; }
  const soruluNem = nem => !!nem && [nem.sutunSay, nem.satirSay].some(a => Array.isArray(a) && a.some(v => v == null));

  // kazanma (game.js buyumeBitti: Kök kendi kaydını yazdıktan sonra çağırır)
  function kazandi(a, yildiz, onceYildiz) {
    if (demo) return null;
    const oz = a.oz, b = bolum, no = b.no, kip = oyunKipi, kaz = [];
    const sure = Math.round((performance.now() - bolumBaslangic) / 1000), hamle = dallar.length;
    // aşama 3 (§ 3.3): bu bölümde alınan ipucu sayısı (Baştan ve kuruma dahil); ipuçlu bölüm "ipucusuz" ve dedektif sayılmaz
    const ipucu = KB ? KB.ipucuSay() : 0, gunlukIlk = kip === "gunluk" && !C.gunlukSonuc(gunlukAnahtar || b.gunluk);
    if (KB) KB.bitti({ oz, kip, gunlukIlk });
    let yeniBolge = null;
    if (kip === "normal") {
      const bolgeI = no / 20 - 1;
      if (no % 20 === 0) { const d = C.durum(); if (!(d.bolgeOdul || []).includes(bolgeI)) yeniBolge = no / 20; }
      kaz.push(...C.olay("bolumBitti", { no, yildiz, ipucu, hamle, sure }));
      if (nadirMi(oz)) kaz.push(...C.olay("mineralTum"));
      if ((b.tur && b.tur.zorluk === "cokZor") || no % 50 === 0) kaz.push(...C.olay("cokZor"));
      if (oz.tasarruf >= 0.5) kaz.push(...C.olay("tutumlu"));
      if (soruluNem(b.nem) && !ipucu) kaz.push(...C.olay("dedektif"));
    } else if (kip === "gunluk") {   // § 2.1.2: seviye, orman ve yağmur değişmez (game.js yazmaz); sonuç çekirdekte (gunluk[tarih]), yıldızlar T'ye eklenmez
      const k = gunlukAnahtar || b.gunluk, ilk = gunlukIlk;
      kaz.push(...C.olay("bolumBitti", { no, yildiz, ipucu, hamle, sure, gunluk: k }));
      if (ilk && C.gunlukSonuc(k)) {   // bugünün ilk çözümü (seriye sayıldı)
        if (nadirMi(oz)) kaz.push(...C.olay("mineralTum"));
        if (b.tur && b.tur.zorluk === "cokZor") kaz.push(...C.olay("cokZor"));
        if (oz.tasarruf >= 0.5) kaz.push(...C.olay("tutumlu"));
        if (soruluNem(b.nem) && !ipucu) kaz.push(...C.olay("dedektif"));
        if (b.haftaGunu === 6) kaz.push(...C.olay("cumartesi"));
        if (tamHaftaMi(k)) kaz.push(...C.olay("tamHafta"));
      }
    } else if (kip === "misafir") kaz.push(...C.olay("bolumBitti", { no, yildiz, ipucu, hamle, sure, misafir: true }));
    else { kaz.push(...C.olay("haritaTekrar")); if (baglantidan) kaz.push(...C.olay("misafir")); }   // rozet 24: bağlantıyla gelen tekrar oyunu da sayılır
    baglantidan = false;
    if (kip !== "misafir") {
      const ver = id => kaz.push(...C.albumVer(id));
      ver("agac" + oz.mevsim); if (nadirMi(oz)) ver("nadir" + oz.mevsim);
      bicimler(oz, b).forEach(ver);
      mineralParcalari().forEach(ver);
      if (yeniBolge) bolgeParcalari(yeniBolge).forEach(ver);
      if (kip === "tekrar") kaz.push(...C.yenile());
    }
    duyur(kaz);
    const sd = C.sandik();
    sonuc = { kip, yeniBolge, sandik: sd.acilmamis.length > 0, yildizArti: Math.max(0, yildiz - (onceYildiz || 0)) };
    // alt sayfa: günlükte başlık + seri alevi + "Sonucu paylaş"/"Ana ekran"; misafirde § 2.4 cümlesi; diğerlerinde "👫 Gönder"
    if (kip === "gunluk") {
      el("kazandi-baslik").textContent = t("c2_gunlukCozuldu");
      const sr = C.seri(); sonuc.cipler = [["🔥 " + m("seri") + ": " + sr.uzunluk, "seri"]];
      if (gunlukIlk && C.gunlukSonuc(gunlukAnahtar || b.gunluk) && window.KokKarakter) KokKarakter.seri(sr.uzunluk);   // aşama 4 (§ 4.2 an 6): seri dönüm noktasında Kıvrım kutlar
    }
    if (kip === "misafir") el("kazandi-alt").textContent = t("c2_misafirSon");
    ikincilYaz(kip);
    if (!yeniBolge) C.bekle(false);   // bölge sonunda bildirimler sahneden sonra çıkar
    else bolgeBekliyor = yeniBolge;
    if (KB) KB.kartPlanla({ oz });   // § 0.5: kazanma alt sayfası açıldıktan sonra en çok bir bilgi kartı (bölge sonunda sahneden sonra açılır)
    return sonuc;
  }
  // kazanma alt sayfasının birincil düğmesi: true dönerse game.js başka bir şey yapmaz
  function sonrakiTik() {
    if (!sonuc) return false;
    if (bolgeBekliyor) { const r = bolgeBekliyor; bolgeBekliyor = null; bolgeSahnesiOynat(r); return true; }
    if (sonuc.kip === "tekrar") { sonuc = null; anaGoster(); C.ac("harita"); return true; }
    if (sonuc.kip === "misafir") { sonuc = null; anaGoster(); return true; }
    if (sonuc.kip === "gunluk") { sesCal("dokun"); C.gunlukPaylas(gunlukAnahtar || C.gunlukBilgi().anahtar); return true; }   // alt sayfa açık kalır
    return false;
  }
  function birincilEtiket() {
    if (!sonuc) return t("btnSonraki");
    if (bolgeBekliyor) return t("ck_bolgeTamamDugme");
    if (sonuc.kip === "tekrar") return t("ck_haritayaDon");
    if (sonuc.kip === "misafir") return t("c2_kendiYolum");
    if (sonuc.kip === "gunluk") return "📤 " + t("c2_sonucPaylas");
    if (sonuc.yeniBolge) return t("btnSonraki") + " ›";
    return t("btnSonraki");
  }

  // ------------------------------------------------------------------ bölge sonu sahnesi (§ 1.2.4 adım 2–4, Kök tuvalinde; en çok 3 sn, "Geç ›")
  let sahneRaf = 0, sahneBitir = null;
  function bolgeSahnesiOynat(r) {
    const kutu = el("bolge-sahne"), tv = el("bs-tuval"), tema = (r - 1) % 10;
    const parca = (BOLGE_PARCA[r] || []).find(id => KZ.KONUK[id] || KZ.DOST[id]);
    const bAd = C.bolgeBilgi(r - 1).ad;
    el("bs-baslik").textContent = "🎉 " + t("ck_bolgeBitti", { ad: bAd });
    el("bs-metin").textContent = parca ? t("ck_konukGeldi", { ad: t("o_" + parca) }) : t("ck_hatiraGeldi", { ad: t("o_hatira" + tema) });
    el("bs-gec").textContent = t("ck_gec");
    goster("kazandi", false); goster("bolge-sahne", true);
    sesCal("ac");
    if (window.KokKarakter) KokKarakter.bolgeSonu(kutu.querySelector(".bs-panel"), el("bs-metin").textContent);   // aşama 4 (§ 4.2 an 5): Kıvrım sahne cümlesini söyler
    const agaclar = (kayit.orman || []).slice(-5).map(o => { try { return agacYapisi(o.oz); } catch (e) { return null; } }).filter(Boolean);
    const bas = performance.now(), sabit = az();
    let bitti = false;
    sahneBitir = () => {
      if (bitti) return; bitti = true; cancelAnimationFrame(sahneRaf); sahneBitir = null;
      goster("bolge-sahne", false); goster("kazandi", true);
      el("b-sonraki").textContent = birincilEtiket();
      C.bekle(false);   // çekirdeğin "Bölge tamamlandı" ödül kartı (6. adım) şimdi açılır
    };
    el("bs-gec").onclick = () => { sesCal("dokun"); sahneBitir && sahneBitir(); };
    const kare = () => {
      const s = sabit ? 2.6 : (performance.now() - bas) / 1000;
      sahneCizim(tv, tema, parca, agaclar, s, r);
      if (!sabit && s < 3.1) sahneRaf = requestAnimationFrame(kare);
      else if (!sabit) setTimeout(() => sahneBitir && sahneBitir(), 250);
    };
    kare();
    if (!sabit) setTimeout(() => sahneBitir && sahneBitir(), 3700);   // kare çizimi durursa (arka plandaki sekme) sahne yine biter
    setTimeout(() => el("bs-gec").focus(), 50);
  }
  function sahneCizim(tv, tema, parca, agaclar, s, r) {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = tv.clientWidth || 360, h = tv.clientHeight || 360;
    if (tv.width !== Math.round(w * d)) { tv.width = Math.round(w * d); tv.height = Math.round(h * d); }
    const c = tv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    const T = KZ.TEMA[tema], zy = h * 0.7, o = Math.min(w, h) / 400;
    // 2. kamera topraktan ormana çıkar: zemin çizgisi aşağıdan yerine kayar
    const kay = Math.max(0, 1 - s / 0.8), kayY = kay * kay * h * 0.5;
    c.save(); c.translate(0, -kayY);
    let g = c.createLinearGradient(0, 0, 0, zy); g.addColorStop(0, "#f2b47a"); g.addColorStop(1, "#f8e0b0"); c.fillStyle = g; c.fillRect(0, -h, w, zy + h);
    c.fillStyle = "rgba(255,244,210,.9)"; c.beginPath(); c.arc(w * 0.78, zy * 0.32, 34 * o, 0, 6.29); c.fill();
    c.fillStyle = "rgba(95,140,80,.5)"; c.beginPath(); c.moveTo(0, zy); for (let x = 0; x <= w; x += 16) c.lineTo(x, zy - 26 * o - Math.sin(x * 0.012 + tema) * 18 * o); c.lineTo(w, zy); c.fill();
    g = c.createLinearGradient(0, zy, 0, h + kayY + h * 0.5); g.addColorStop(0, T.ust); g.addColorStop(1, T.alt); c.fillStyle = g; c.fillRect(0, zy, w, h * 1.5);
    c.fillStyle = T.cim[0]; c.fillRect(0, zy - 4, w, 8); c.fillStyle = T.cim[1]; c.fillRect(0, zy - 5, w, 3);
    KZ.yuzeySus(c, tema, w, zy - 3, 1.3 * o);
    agaclar.forEach((y, i) => {
      const x = w * (0.12 + i * (0.76 / Math.max(1, agaclar.length - 1 || 1))), olc = Math.min(0.5 * o, (zy * 0.6) / Math.max(1, y.yukseklik), (w / 5.5) / Math.max(1, y.genislik));
      if (agaclar.length === 1 && i === 0) return agacCiz(c, w * 0.3, zy, y, 99, olc);
      agacCiz(c, x, zy, y, 99, olc);
    });
    c.restore();
    // 3. hatıra gökten süzülür, ışık halkasıyla albüm simgesine girer
    const ax = w - 36, ay = 40;
    c.font = Math.round(30) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("📔", ax, ay);
    const p1 = Math.min(1, Math.max(0, (s - 0.4) / 1.2)), p2 = Math.min(1, Math.max(0, (s - 1.9) / 0.7));
    const e1 = 1 - Math.pow(1 - p1, 3), hx = w / 2 + (ax - w / 2) * p2 * p2, hy = -60 + (zy * 0.42 + 60) * e1 + (ay - zy * 0.42) * p2 * p2, hr = (56 - 40 * p2) * Math.max(0.7, o);
    if (p2 < 1) {
      const isik = c.createRadialGradient(hx, hy, hr * 0.3, hx, hy, hr * 2); isik.addColorStop(0, "rgba(255,246,200,.85)"); isik.addColorStop(1, "rgba(255,246,200,0)");
      c.fillStyle = isik; c.beginPath(); c.arc(hx, hy, hr * 2, 0, 6.29); c.fill();
      c.save(); c.translate(hx, hy); c.scale(hr, hr); c.lineJoin = "round"; c.lineCap = "round"; KZ.hatira(c, tema, KZ.kademeHesapla(tema)); c.restore();
    } else { c.save(); c.translate(ax, ay); c.scale(1, 1); KZ.piril(c, 12, -10, 7, 0.9); c.restore(); }
    // 4. dost/konuk sahneye gelir ve yerini alır
    if (parca) {
      const p = Math.min(1, Math.max(0, (s - 0.9) / 1.6)), e = 1 - Math.pow(1 - p, 2), ucar = ["serce", "kelebek", "ari", "baykus"].includes(parca);
      const gx = -60 + (w * 0.66 + 60) * e, gy = ucar ? zy - 120 * o - Math.sin(p * Math.PI) * 30 * o + Math.sin(s * 8) * 3 : zy - 26 * o - Math.abs(Math.sin(s * 9)) * 6 * (1 - p), gr = 30 * Math.max(0.8, o);
      c.save(); c.translate(gx, gy); c.scale(gr, gr); c.lineJoin = "round"; c.lineCap = "round";
      (KZ.KONUK[parca] || KZ.DOST[parca])(c); c.restore();
    }
    for (let i = 0; i < 8; i++) { const a = s * 2 + i * 0.8; c.save(); c.translate(w * ((i * 0.137 + 0.05) % 1), h * (0.08 + ((i * 0.29) % 0.4))); KZ.piril(c, 0, 0, 5 + 2 * Math.sin(a), 0.4 + 0.4 * Math.sin(a)); c.restore(); }
  }

  // ------------------------------------------------------------------ Ana ekranı, sekme çubuğu, ☰ menü
  const SEKMELER = [["ana", "🏠"], ["harita", "🗺️"], ["album", "📔"], ["orman", "🌳"]];
  let sekmeAktif = "ana";
  function sekmeKur() {
    const nav = el("sekmeler"); nav.textContent = "";
    nav.setAttribute("role", "tablist");
    SEKMELER.forEach(([id, simge]) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.sekme = id; b.setAttribute("role", "tab");
      b.innerHTML = '<span class="sk-simge" aria-hidden="true"></span><span class="sk-ad"></span><span class="ck-nokta" hidden></span>';
      b.querySelector(".sk-simge").textContent = simge;
      b.addEventListener("click", () => { sesBaslat(); sesCal("sekme"); sekmeSec(id); });
      nav.appendChild(b);
    });
    sekmeYaz();
  }
  function sekmeYaz() {
    const ad = { ana: t("ck_sekAna"), harita: m("harita"), album: m("album"), orman: t("btnOrmanim") };
    el("sekmeler").querySelectorAll("button").forEach(b => {
      const id = b.dataset.sekme; b.querySelector(".sk-ad").textContent = ad[id];
      b.setAttribute("aria-selected", String(id === sekmeAktif));
      const n = id === "harita" ? C.yeniSayisi("harita") : id === "album" ? C.yeniSayisi("album") + C.yeniSayisi("rozetler") : 0, nk = b.querySelector(".ck-nokta");
      nk.hidden = !n; nk.textContent = n > 1 ? (n > 9 ? "9+" : String(n)) : "";
    });
  }
  function sekmeSec(id) {
    if (id === "harita" || id === "album") { if (durum === "orman") anaGoster(); C.ac(id); return; }
    // aşama 4 (§ 4.5): Ana ↔ Ormanım geçişinde sahne yatay kayarak ve solarak gelir (azaltılmış harekette yalnız solma)
    if (id === "ana") { const gec = durum === "orman"; anaGoster(); if (gec && window.KokKarakter) KokKarakter.gecis("sol"); return; }
    if (id === "orman") { const gec = durum !== "orman"; anaGizle(true); ormanAc("giris"); sekmeAktif = "orman"; goster("sekmeler", true); sekmeYaz(); ormanArayuz(); if (gec && window.KokKarakter) KokKarakter.gecis("sag"); }
  }
  let geriYapildi = false;
  function anaGoster() {
    C.bekle(false); oyunKipi = "normal"; sonuc = null; bolgeBekliyor = null;
    if (sahneBitir) { const f = sahneBitir; sahneBitir = null; cancelAnimationFrame(sahneRaf); goster("bolge-sahne", false); }
    menuKapat(true); goster("ust", false); goster("alt", false); goster("kazandi", false); goster("orman-arayuz", false); goster("serit", false); goster("ipucu", false);
    ogreticiKapat(); el("sahne").classList.remove("serit-acik", "sekmeli");
    bolum = bolumUret(kayit.seviye); dallar = []; kullanilan = 0; aktifDal = null; buyume = { t: 0, kamera: 0, agac: null }; parcaciklar = [];
    durum = "giris"; goster("giris", true); goster("sekmeler", true); sekmeAktif = "ana";
    anaYenile(); sekmeYaz();
    if (!geriYapildi) { geriYapildi = true; geriyeDonuk(); }
  }
  function anaGizle(sekmeKalsin) { goster("giris", false); if (!sekmeKalsin) goster("sekmeler", false); }
  function anaYenile() {
    if (durum !== "giris") return;
    const sev = kayit.seviye, ilk = sev === 1 && !(kayit.orman || []).length;
    const bas = el("b-basla"), yazi = ilk ? "▶ " + t("btnBasla") : "▶ " + t("ck_devamEt") + " · " + t("bolum", { n: sev });
    if (bas.textContent !== yazi) bas.textContent = yazi;
    goster("ana-metin", ilk);
    const bi = C.bolgeBilgi(C.bolgeNo(sev)), alt = bi.ad + " · " + ((sev - 1) % 20 + 1) + "/20";
    if (el("ana-bolge").textContent !== alt) el("ana-bolge").textContent = alt;
    const d = C.sandik(), hz = d.acilmamis.length, oran = hz ? 1 : Math.max(0, Math.min(1, (d.toplam - d.sonraki.onceki) / Math.max(1, d.sonraki.esik - d.sonraki.onceki)));
    const s = el("ana-sandik");
    s.classList.toggle("hazir", hz > 0);
    el("ss-yildiz").textContent = hz ? "🎁 " + m("sandikHazir") : "⭐ " + d.toplam + " / " + d.sonraki.esik;
    el("ss-hedef").textContent = hz ? (hz > 1 ? "×" + hz : "") : "🎁";
    el("ss-dolu").style.width = Math.round(oran * 100) + "%";
    s.setAttribute("aria-label", hz ? m("sandikHazir") : m("sonrakiSandik", { n: Math.max(0, d.sonraki.kalan) }) + " · ⭐ " + d.toplam + " / " + d.sonraki.esik);
    el("b-ornek").textContent = t("ck_nasil");
    el("b-ayar").setAttribute("aria-label", m("ayarlar")); el("b-ayar").title = m("ayarlar");
    gunlukKartYaz();
  }
  // § 2.1.4 Ana'daki günün bulmacası kartı (ikincil görünüm; dokununca çekirdeğin günlük sayfası: seri takvimi + Oyna/Paylaş).
  // anaYenile 1,2 sn'de bir çağrılır: gece yarısı geçince kart kendiliğinden yeni güne döner.
  function gunlukKartYaz() {
    const b = C.gunlukBilgi(), s = C.gunlukSonuc(b.anahtar), sr = C.seri(), kart = el("ana-gunluk");
    const yaz = (id, v) => { if (el(id).textContent !== v) el(id).textContent = v; };
    kart.classList.toggle("cozuldu", !!s);
    yaz("gk-simge", s ? "✓" : "📅");
    if (s) {
      const y = C.gunlukBilgi(C.saf.gunEkle(b.anahtar, 1));
      yaz("gk-ust", t("c2_bugunCozuldu"));
      yaz("gk-alt", "⭐".repeat(s.yildiz) + "☆".repeat(3 - s.yildiz) + " · " + t("c2_yarin", { gun: gunAdi(y.anahtar) + " · " + m(y.etiket) }));
      yaz("gk-sag", sr.uzunluk ? "🔥\u00a0" + sr.uzunluk : "📤");
    } else {
      yaz("gk-ust", m("gunun"));
      yaz("gk-alt", gunAdi(b.anahtar) + " · " + m(b.etiket) + " " + "●".repeat(b.nokta) + "○".repeat(5 - b.nokta) + (sr.uzunluk ? " · 🔥\u00a0" + sr.uzunluk : ""));
      yaz("gk-sag", m("oyna"));
    }
    const etiket = el("gk-ust").textContent + " · " + el("gk-alt").textContent;
    if (kart.getAttribute("aria-label") !== etiket) kart.setAttribute("aria-label", etiket);
  }
  function ormanArayuz() {
    const b = el("b-orman-kapat");
    if (ormanDonus === "giris") { const ilk = kayit.seviye === 1 && !(kayit.orman || []).length; b.textContent = ilk ? "▶ " + t("btnBasla") : "▶ " + t("ck_devamEt") + " · " + t("bolum", { n: kayit.seviye }); }
    else b.textContent = t("btnOyunaDon");
    el("sahne").classList.toggle("sekmeli", ormanDonus === "giris");
    const mv = el("b-mevsim");
    goster("b-mevsim", setTamam("A"));
    mv.textContent = ormanMevsim == null ? "🍂" : MEVSIM_EMOJI[ormanMevsim];
    mv.setAttribute("aria-label", t("ck_mevsimDegis")); mv.title = t("ck_mevsimDegis");
  }

  // ☰ menü (oyun içinde; açıkken süre durur)
  let menuOnceOdak = null;
  function menuAc() {
    if (durum !== "oyun" || demo) return;
    sesCal("dokun"); menuYaz(); goster("menu", true); menuOnceOdak = document.activeElement;
    setTimeout(() => el("m-devam").focus(), 30);
  }
  function menuKapat(sessiz) { if (el("menu").classList.contains("gizli")) return; goster("menu", false); if (!sessiz) { sesCal("dokun"); try { el("b-menu").focus(); } catch (e) {} } }
  const menuAcikMi = () => !el("menu").classList.contains("gizli");
  function menuYaz() {
    el("menu-baslik").textContent = t("ck_menu");
    el("m-devam").textContent = "▶ " + t("ck_devamEt");
    el("m-harita").textContent = "🗺️ " + m("harita");
    el("m-orman").textContent = "🌳 " + t("btnOrmanim");
    el("m-ana").textContent = "🏠 " + t("ck_anaEkran");
    el("m-ayar").textContent = "⚙️ " + m("ayarlar");
    el("b-dil-oyun").textContent = "🌐 " + DIL_ADLARI[DIL];
    el("m-nasil").textContent = "❔ " + t("ck_nasil");
    el("m-ogretmen").textContent = "🎓 " + m("ogretmen");
    el("b-menu").setAttribute("aria-label", t("ck_menu")); el("b-menu").title = t("ck_menu");
  }
  function cekirdekKatmaniAcik() { return !!document.querySelector(".ck-kok .ck-perde"); }

  // ------------------------------------------------------------------ geriye dönük (§ 1.6): Ana ilk çizildiğinde bir kez; toplu tek bildirim
  function geriyeDonuk() {
    const kaz = [], ver = id => kaz.push(...C.albumVer(id));
    (kayit.orman || []).forEach(o => {
      const oz = o && o.oz; if (!oz || oz.kuru) return;
      ver("agac" + oz.mevsim); if (nadirMi(oz)) ver("nadir" + oz.mevsim);
      let b = null; try { const tr = bolumTuru(o.no); b = { dalHakki: tr.dalHakki }; } catch (e) {}
      bicimler(oz, b).forEach(ver);
    });
    mineralParcalari().forEach(ver);
    const biten = Math.floor((kayit.seviye - 1) / 20);
    for (let r = 1; r <= Math.min(biten, 50); r++) bolgeParcalari(r).forEach(ver);
    if ((kayit.orman || []).some(o => o && o.ad) && kayit.ormanAd && !((C.durum().sayac || {}).isim)) kaz.push(...C.olay("isim"));
    kaz.push(...C.yenile());
    const parca = kaz.filter(g => g.tur === "oge").length, rozet = kaz.filter(g => g.tur === "rozet").length;
    if (parca || rozet) C.bildir({ tur: "oge", simge: "📔", baslik: t("ck_geriBaslik"), metin: t("ck_geriMetin", { p: parca, r: rozet }) });
    kaz.filter(g => g.tur === "sandik").forEach(g => C.bildir(g));
  }
  function isimDenetle() {
    if ((kayit.orman || []).some(o => o && o.ad) && kayit.ormanAd && !((C.durum().sayac || {}).isim)) duyur(C.olay("isim"));
  }

  // ------------------------------------------------------------------ set ödülleri (görünüm ödülleri Kök'te açılır; § 0.5 Albüm)
  const bilinenSet = new Set();
  try { C.album().setler.forEach(s => { if (s.tamam) bilinenSet.add(s.id); }); } catch (e) {}
  function odulDenetle() {
    let a; try { a = C.album(); } catch (e) { return; }
    a.setler.forEach(s => {
      if (!s.tamam || bilinenSet.has(s.id)) return;
      bilinenSet.add(s.id);
      if (s.id === "F") return;   // Kâşif şapkası çekirdeğin süs ödülüdür; bildirimini çekirdek gösterir
      C.bildir({ tur: "oge", simge: "🎁", baslik: t("ck_odulAcildi"), metin: t("ck_odul_" + s.id.toLowerCase()) });
    });
  }

  // ------------------------------------------------------------------ Ormanım süsleri: manzaralar, konuklar, kristal çiçekler, mevsim düğmesi, orman sesleri
  let ormanMevsim = null, sesZaman = 0;
  function ormanMevsimi() { return setTamam("A") ? ormanMevsim : null; }
  function mevsimDegis() {
    sesCal("dokun");
    ormanMevsim = ormanMevsim == null ? 0 : ormanMevsim === 3 ? null : ormanMevsim + 1;
    ormanArayuz();
  }
  function ormanArka(c, vw, vh, o, zemin) {
    if (KS) KS.ormanArka(c, vw, vh, o, zemin);   // aşama 2: kış / gece ormanı zemini, havai fişek, çit ve patika
    const varmi = id => sahip(id);
    if (varmi("kuzey")) { c.save(); c.globalAlpha = 0.35; [["#5af0aa", 0.14], ["#78c8ff", 0.2], ["#be78ff", 0.26]].forEach(([r, y]) => { c.fillStyle = r; c.beginPath(); c.moveTo(0, vh * y); for (let x = 0; x <= vw; x += 20) c.lineTo(x, vh * y + Math.sin(x * 0.01 + y * 20 + zaman * 0.3) * 18 * o); c.lineTo(vw, vh * (y + 0.07)); c.lineTo(0, vh * (y + 0.07)); c.fill(); }); c.restore(); }
    if (varmi("gokkusagi")) { c.save(); c.globalAlpha = 0.5; ["#ff5a5a", "#ff9f3a", "#ffd84a", "#6fd36b", "#4fa3ff", "#9a6bff"].forEach((r, i) => { c.strokeStyle = r; c.lineWidth = 7 * o; c.beginPath(); c.arc(vw * 0.32, zemin, vw * 0.3 - i * 7 * o, Math.PI, 0); c.stroke(); }); c.restore(); }
    if (varmi("kadim")) { const x = vw * 0.86, y = vh * 0.57; c.fillStyle = "rgba(48,74,40,.75)"; c.fillRect(x - 6 * o, y - 70 * o, 12 * o, 70 * o); [[0, -110, 60], [-40, -84, 42], [40, -84, 42], [0, -140, 40]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * o, y + dy * o, r * o, 0, 6.29); c.fill(); }); }
    if (varmi("selale")) { const x = vw - 30 * o, y = vh * 0.4; c.fillStyle = "#8a8378"; c.fillRect(x - 24 * o, y, 54 * o, zemin - y); c.fillStyle = "rgba(190,232,255,.95)"; c.fillRect(x - 6 * o, y, 14 * o, zemin - y); c.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + (i - 1) * 9 * o, zemin, 7 * o, 0, 6.29); c.fill(); } }
    if (varmi("golet")) { c.fillStyle = "#4fa3d6"; c.beginPath(); c.ellipse(vw * 0.18, zemin + 34 * o, 70 * o, 14 * o, 0, 0, 6.29); c.fill(); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(vw * 0.18 - 10 * o, zemin + 34 * o, 34 * o, 6 * o, 0, 0, 6.29); c.stroke(); }
    const ms = ormanMevsimi();
    if (ms != null && !az()) {   // mevsim düğmesi: düşen yaprak, çiçek yaprağı ya da kar
      const renk = ["rgba(255,170,200,.9)", "rgba(255,240,160,.8)", "rgba(230,130,50,.9)", "rgba(255,255,255,.95)"][ms];
      c.fillStyle = renk;
      for (let i = 0; i < 26; i++) { const x = ((i * 97 + zaman * 18 * (1 + (i % 3))) % (vw + 40)) - 20, y = ((i * 53 + zaman * 30 * (1 + (i % 2))) % (vh + 20)) - 10; c.beginPath(); c.ellipse(x + Math.sin(zaman + i) * 6, y, ms === 3 ? 2.6 : 3.6, ms === 3 ? 2.6 : 2, zaman + i, 0, 6.29); c.fill(); }
    }
  }
  const KONUK_YER = { serce: [0.2, -150, 22, 1], kelebek: [0.55, -110, 18, 1], sincap: [0.38, -14, 22, 0], ari: [0.72, -130, 16, 1], kirpi: [0.62, -10, 20, 0], tavsan: [0.85, -14, 22, 0], baykus: [0.08, -190, 22, 1], geyik: [0.47, -26, 34, 0] };
  function ormanOn(c, vw, vh, o, zemin) {
    if (KS) KS.ormanOn(c, vw, vh, o, zemin);   // aşama 2: kar yağışı, gece ateş böcekleri
    const dolas = setTamam("E") && !az();
    KONUKLAR.forEach(([id], i) => {
      if (!sahip(id)) return;
      const [fx, dy, r, ucar] = KONUK_YER[id];
      let x = vw * fx, y = zemin + dy * o;
      if (dolas) x += Math.sin(zaman * 0.25 + i * 1.7) * 40 * o;
      if (ucar && !az()) y += Math.sin(zaman * 2 + i) * 5 * o;
      // aşama 4 (§ 4.1.6): her konuğun kendi küçük hareketi (azaltılmış harekette durağan poz)
      const tt = zaman + i * 1.3; let rot = 0, sx = 1, sy = 1;
      if (!az()) {
        if (id === "serce") y -= Math.abs(Math.sin(tt * 3)) * 4 * o;                      // serçe seker
        else if (id === "kelebek") sx = 0.55 + 0.45 * Math.abs(Math.cos(tt * 9));          // kelebek kanat çırpar
        else if (id === "sincap") rot = Math.sin(tt * 2.5) * 0.08;                         // sincap kuyruğunu sallar
        else if (id === "ari") { x += Math.sin(tt * 1.6) * 14 * o; y += Math.sin(tt * 3.2) * 6 * o; }   // arı sekiz çizer
        else if (id === "kirpi") { x += Math.sin(tt * 0.5) * 10 * o; y -= Math.abs(Math.sin(tt * 4)) * 1.2 * o; }   // kirpi yürür
        else if (id === "tavsan") sy = 1 + Math.max(0, Math.sin(tt * 2.2)) * 0.07;         // tavşan kulak oynatır
        else if (id === "baykus") sy = tt % 4 < 0.15 ? 0.9 : 1;                            // baykuş göz kırpar
        else if (id === "geyik") rot = Math.sin(tt * 0.9) * 0.05;                          // geyik başını sallar
      }
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(r * o * sx, r * o * sy); if (dolas && Math.cos(zaman * 0.25 + i * 1.7) < 0) c.scale(-1, 1); c.lineJoin = "round"; c.lineCap = "round"; KZ.KONUK[id](c); c.restore();
    });
    // orman sesleri (set E ödülü): ara sıra kuş cıvıltısı, ses ayarına bağlı
    if (setTamam("E") && C.ayar("ses") && ses && zaman > sesZaman) { sesZaman = zaman + 4 + Math.random() * 4; [1568, 1760, 1568].forEach((f, i) => ton(f, 0.07, "sine", 0.018, i * 0.09)); }
  }
  function agacSusle(c, x, y, a, olc) {
    if (KS) { const ilk = typeof ormanYapilar !== "undefined" && a === ormanYapilar[0]; KS.agacSus(c, x, y, a, olc, ilk, ilk && sahip("serce")); }   // kar kümeleri, ışık dizisi, kuş evi
    if (!a.yapi.nadir || !setTamam("C")) return;
    for (let i = 0; i < 4; i++) { const ph = zaman * 1.5 + i * 1.6 + x * 0.01, px = x + Math.cos(i * 1.9) * a.yapi.genislik * 0.3 * olc, py = y - a.yapi.yukseklik * olc * (0.55 + 0.3 * Math.sin(i * 2.3)); c.save(); c.translate(px, py); KZ.piril(c, 0, 0, 3 + 2 * Math.abs(Math.sin(ph)), az() ? 0.8 : 0.4 + 0.5 * Math.abs(Math.sin(ph))); c.restore(); }
  }
  // Canlı toprak (set D ödülü): oyunda arka planda arada bir soluk bir dost geçer (dokunulmaz; azaltılmış harekette kapalı)
  function canliToprak(c, W_, H_) {
    if (!setTamam("D") || az() || durum !== "oyun") return;
    const l = DOSTLAR.map(d => d[0]).filter(id => id !== "mantar"), p = (zaman % 24) / 24, id = l[Math.floor(zaman / 24) % l.length];
    if (p > 0.6) return;
    const x = -30 + (W_ + 60) * (p / 0.6), y = H_ - 26;
    c.save(); c.globalAlpha = 0.22; c.translate(x, y); c.scale(12, 12); KZ.DOST[id](c); c.restore();
  }

  // Kök büyüteci (set B ödülü): Ormanım'da ağaca dokun → o ağacın kökü
  let buyutecIpucu = false;
  function agacaDokun(i) {
    const o = (kayit.orman || [])[i]; if (!o) return;
    if (!setTamam("B")) { if (!buyutecIpucu) { buyutecIpucu = true; C.bildir({ simge: "🔎", baslik: t("ck_buyutecBaslik"), metin: t("ck_buyutecKilit") }); } return; }
    sesCal("ac");
    el("bu-baslik").textContent = "🔎 " + t("ck_buyutecBaslik");
    el("bu-metin").textContent = (o.ad ? "“" + o.ad + "” · " : "") + t("bolum", { n: o.no });
    el("bu-kapat").textContent = m("tamam");
    goster("buyutec", true);
    const tv = el("bu-tuval"), d = Math.min(window.devicePixelRatio || 1, 2), w = tv.clientWidth || 280, h = tv.clientHeight || 240;
    tv.width = Math.round(w * d); tv.height = Math.round(h * d);
    const c = tv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    const T = KZ.TEMA[KZ.temaNo(o.no)], zy = 26;
    let g = c.createLinearGradient(0, 0, 0, zy); g.addColorStop(0, T.gok[0]); g.addColorStop(1, T.gok[1]); c.fillStyle = g; c.fillRect(0, 0, w, zy);
    g = c.createLinearGradient(0, zy, 0, h); g.addColorStop(0, T.ust); g.addColorStop(1, T.alt); c.fillStyle = g; c.fillRect(0, zy, w, h - zy);
    c.fillStyle = T.cim[0]; c.fillRect(0, zy - 4, w, 7);
    const kok = o.oz.kok || [];
    let mx = 1, my = 1; kok.forEach(l => l.forEach(([dx, dy]) => { mx = Math.max(mx, Math.abs(dx)); my = Math.max(my, dy); }));
    const olc = Math.min((w / 2 - 14) / mx, (h - zy - 14) / my, 1.2);
    if (kok.length) KZ.kokMiniCiz(c, kok, w / 2, zy + 2, olc);
    else { c.fillStyle = "#f6ead8"; c.font = "600 15px system-ui"; c.textAlign = "center"; c.fillText("🌱", w / 2, h / 2); }
    c.fillStyle = "#8a5a2b"; c.beginPath(); c.ellipse(w / 2, zy + 2, 6, 8, 0.2, 0, 6.29); c.fill();
    duyur(C.olay("buyutec"));
    setTimeout(() => el("bu-kapat").focus(), 30);
  }

  // albüm öğesine dokununca: ad + bir cümlelik bilgi ya da nasıl kazanılacağı (çekirdeğin albümünde ayrıntı yok; Ek A önerisi)
  document.addEventListener("click", e => {
    const li = e.target && e.target.closest && e.target.closest(".ck-kok .ck-album-izgara .ck-oge");
    if (!li) return;
    const sec = li.closest(".ck-set"); if (!sec || !sec.parentElement) return;
    const si = [...sec.parentElement.children].filter(x => x.classList.contains("ck-set")).indexOf(sec), oi = [...li.parentElement.children].indexOf(li);
    const set = SETLER[si], oge = set && set.ogeler[oi]; if (!oge) return;
    const var_ = !li.classList.contains("ck-golge");
    sesCal("dokun");
    C.bildir(var_ ? { simge: oge.emoji, baslik: t(oge.ad), metin: t(oge.bilgi) } : { simge: "❔", baslik: t("ck_nasilKazanilir"), metin: oge.ip() + " · " + t("ck_yaDaSandik") });
  }, true);

  // ------------------------------------------------------------------ olaylar, dil, döngü
  el("b-basla").onclick = () => { sesBaslat(); sesCal("dokun"); oyunaGir(kayit.seviye, "normal"); };
  el("ana-sandik").onclick = () => { sesBaslat(); sesCal("dokun"); C.ac("harita"); };
  el("b-ayar").onclick = () => { sesBaslat(); sesCal("dokun"); C.ac("ayarlar"); };
  el("b-menu").onclick = () => { sesBaslat(); menuAc(); };
  el("m-devam").onclick = () => menuKapat();
  el("m-harita").onclick = () => { menuKapat(true); anaGoster(); C.ac("harita"); };
  el("m-orman").onclick = () => { menuKapat(true); ormanAc("oyun"); ormanArayuz(); };
  el("m-ana").onclick = () => { menuKapat(true); anaGoster(); };
  el("m-ayar").onclick = () => { sesCal("dokun"); C.ac("ayarlar"); };
  el("b-dil-oyun").addEventListener("click", () => sesCal("dokun"));
  el("m-nasil").onclick = () => { menuKapat(true); goster("ust", false); goster("alt", false); ornekOynanisBaslat(); };
  el("m-ogretmen").onclick = () => { sesCal("dokun"); C.ac("ogretmen"); };
  el("menu").addEventListener("click", e => { if (e.target === el("menu")) menuKapat(); });
  el("b-mevsim").onclick = mevsimDegis;
  const buyutecKapat = () => { goster("buyutec", false); if (KB) KB.buyutecKapandi(); };   // aşama 3: büyüteç ilk kapanışında "Ağaç, kökünün aynası" kartı
  el("bu-kapat").onclick = () => { sesCal("dokun"); buyutecKapat(); };
  el("buyutec").addEventListener("click", e => { if (e.target === el("buyutec")) buyutecKapat(); });
  // aşama 2: günlük kart, Gönder, Ana ekran, misafir kartı
  el("ana-gunluk").onclick = () => { sesBaslat(); sesCal("dokun"); C.ac("gunluk"); };
  el("b-gonder").onclick = () => { sesCal("dokun"); if (bolum && bolum.no > 0) C.bolumPaylas(bolum.no); };
  el("b-ana").onclick = () => { sesCal("dokun"); anaGoster(); };
  el("mk-oyna").onclick = () => { sesBaslat(); sesCal("dokun"); goster("misafir-kart", false); oyunaGir(misafirNo, misafirKip); baglantidan = misafirKip !== "normal"; };
  el("mk-sonra").onclick = () => { sesCal("dokun"); goster("misafir-kart", false); };
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (menuAcikMi()) { e.preventDefault(); menuKapat(); }
    else if (!el("buyutec").classList.contains("gizli")) buyutecKapat();
    else if (!el("misafir-kart").classList.contains("gizli")) goster("misafir-kart", false);
  });
  // örnek oynanış: Ana'yı gizle, bitince Ana'ya dön; kayda yazmaz
  if (typeof window.ornekOynanisBaslat === "function") {
    const eskiBasla = window.ornekOynanisBaslat, eskiKapat = window.ornekOynanisKapat;
    window.ornekOynanisBaslat = function () { anaGizle(); menuKapat(true); C.bekle(true); oyunKipi = "normal"; eskiBasla(); };
    window.ornekOynanisKapat = function () { eskiKapat(); anaGoster(); };
  }
  function dilDegisti() {
    C.dilDegisti(); sekmeYaz(); anaYenile(); menuYaz();
    if (KB) KB.dilDegisti();
    if (durum === "orman") ormanArayuz();
    if (!el("kazandi").classList.contains("gizli") && sonuc) { el("b-sonraki").textContent = birincilEtiket(); ikincilYaz(sonuc.kip); if (sonuc.kip === "gunluk") el("kazandi-baslik").textContent = t("c2_gunlukCozuldu"); }
    if (!el("misafir-kart").classList.contains("gizli")) misafirKart(misafirNo, misafirKip);
  }
  // denetim: çekirdeğin sayfasında (Harita · Albüm · Rozetler · Süsler · Bilgi köşesi) hepsi aynı kaydırma kabını paylaşır; sekme değişince
  // önceki sekmenin kaydırması kalıyordu (ilk kartlar yarım kesik açılıyordu). Harita kendini bölgesine kaydırır, diğer sekmeler başa döner.
  // (Çekirdek cekicilik.js değiştirilmez: sekmeye geçiş aria-selected değişimiyle yakalanır.)
  if (typeof MutationObserver === "function") {
    new MutationObserver(ler => {
      for (const l of ler) {
        const b = l.target;
        if (b.getAttribute("aria-selected") !== "true" || !b.dataset || !b.dataset.sekme || b.dataset.sekme === "harita") continue;
        const g = document.getElementById(b.getAttribute("aria-controls"));
        if (g) g.scrollTop = 0;
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["aria-selected"], subtree: true });
  }
  // denetim: mevsim ve yılbaşı html sınıfları çekirdekte yalnız yüklemede ayarlanıyordu; gece yarısı geçişinde (uzun açık sekme) sayfayı yenilemeden güncellenir
  let mevsimAnahtar = "";
  function mevsimSinifi() {
    try {
      const ms = C.mevsim(), h = document.documentElement, k = ms.ad + (ms.yilbasi ? "+yb" : "");
      if (k === mevsimAnahtar) return;
      const ilk = mevsimAnahtar === ""; mevsimAnahtar = k;
      ["kis", "ilkbahar", "yaz", "sonbahar"].forEach(a => h.classList.toggle("ck-mevsim-" + a, a === ms.ad));
      h.classList.toggle("ck-yilbasi", !!ms.yilbasi);
      if (!ilk) mevsimDenetle();
    } catch (e) {}
  }
  setInterval(() => { mevsimSinifi(); odulDenetle(); if (durum === "giris") anaYenile(); if (!el("sekmeler").classList.contains("gizli")) sekmeYaz(); }, 1200);

  // mevsim (§ 2.6): kışın Kış atkısı (0★) bir kez kendiliğinden takılır, oyuncu çıkarabilir · 1 Ocak'ta Kıvrım'dan bir kez "Mutlu yıllar"
  function mevsimDenetle() {
    if (!KS) return;
    try {
      const d = C.durum(), sayac = d.sayac || {};
      if (KS.mevsim().ad === "kis" && !sayac.kisAtkisiVerildi && !((d.sus && d.sus.acik) || []).includes("kis-atkisi")) { C.susTak("kis-atkisi"); duyur(C.olay("kisAtkisiVerildi")); C.bildir({ simge: "🧣", baslik: t("s_kisAtkisi"), metin: m("takili") }); }
      const g = KS.simdi(), ad = "yeniYil" + g.getFullYear();
      if (g.getMonth() === 0 && g.getDate() === 1 && !sayac[ad]) { duyur(C.olay(ad)); C.bildir({ tur: "seri", simge: "🎆", baslik: t("maskotAd"), metin: t("c2_mutluYillar") }); }
    } catch (e) {}
  }

  sekmeKur(); menuYaz();
  if (KB) KB.kur();   // aşama 3: 💡 İpucu ve 🎓 öğretmen düğmeleri
  anaGoster();
  mevsimDenetle();

  return {
    hazir, ilerleme, bolumBasladi, kazandi, sonrakiTik, birincilEtiket, dostBuldu, tekrarDeneme, kurudu, isimDenetle,
    anaGoster, oyna: () => oyunaGir(kayit.seviye, "normal"), menuAcikMi, cekirdekKatmaniAcik, dilDegisti, ormanArayuz, ormanMevsimi, ormanArka, ormanOn, agacSusle, canliToprak, agacaDokun,
    setTamam, sesCal, SETLER, ROZETLER, ESIKLER, bolgeOdulu, sandikOdulu, bolgeParcalari,
    // aşama 2: günün bulmacası, bağlantı, süs ve mevsim çizimleri (game.js çağırır)
    gunlukBaslat, gunlukKur, gunlukKalip, gunlukYeniden, gunlukEtiket, misafirKart, mevsimDenetle, SUSLER, YUVALAR,
    gokSus: g => KS ? KS.gokSus(g) : null, cimBoyu: () => KS ? KS.cimBoyu() : 1,
    yuzeyMevsim: (c, w, y) => { if (KS) KS.yuzeyMevsim(c, w, y); }, toprakMevsim: (c, w, y, u) => { if (KS) KS.toprakMevsim(c, w, y, u); },
    kokSus: () => KS ? KS.kokSus() : null, ucCiz: (c, u, a, e) => { if (KS) KS.ucCiz(c, u, a, e); }, suSus: (c, s) => !!KS && KS.suSus(c, s),
    tohumSus: c => { if (KS) KS.tohumSus(c); }, kartSusle: (c, w, h, z) => { if (KS) KS.kartSusle(c, w, h, z); },
    resimIndi,
  };
})();
