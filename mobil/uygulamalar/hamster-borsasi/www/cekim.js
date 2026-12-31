"use strict";
// Hamster Borsası · çekicilik çekirdeği bağlantısı (/cekicilik/cekicilik.js tek kopya, burada DEĞİŞTİRİLMEZ).
// Bölge haritası (pazar yerleri), yıldız sandığı, albüm (mallar · hamsterlar · haberler), rozetler (oyunun 16 rozeti + ünvanlar tek sistemde),
// süsler + maskot, günün pazarı/seri (TEK sayaç: çekirdekte), bilgi kartları + mini sorular + beceri puanı, öğretmen/ebeveyn ekranı, mola/ayarlar.
// KAYIT: yeni veriler yalnız çekirdeğin "hamster-borsasi-cekim-v1" anahtarına yazılır. Oyunun kendi kaydına (hamster-borsasi-v1) yalnız
// bölüm sayacı (cg) ve gün yıldızları (cy) eklenir; mevcut hiçbir alan silinmez/değişmez.
// "Bölüm" = oyuncunun AÇIKKEN bitirdiği pazar günü (çevrimdışı geçen günler sayılmaz). Her pazar yeri 20 gündür.
window.HBCekim = (() => {
  let A = null, K = null;
  const bitenMekanik = {};
  const BOLGE = [   // [simge, çizgi rengi, zemin, ödül süsü]
    ["🌾", "#8fbf5a", "#f3f7e6", "bere"], ["🏘️", "#d6a15a", "#fbf0dc", "fular"], ["🌬️", "#7fb6d6", "#e8f4fb", "silindir"], ["⚓", "#4f86b8", "#e4eef8", "hesap"],
    ["⛰️", "#8a8f9c", "#eceef2", "papyon"], ["❄️", "#9fcbe8", "#f0f8fd", "luppe"], ["🪙", "#d4a017", "#fdf4d2", "kese"], ["🏛️", "#a05a8a", "#f6e6f0", "tac"]
  ];
  const SUS = [   // [id, yuva, emoji, fiyat (yıldız)]
    ["bere", "sapka", "🧢", 8], ["silindir", "sapka", "🎩", 12], ["tac", "sapka", "👑", 60], ["fular", "boyun", "🧣", 10], ["papyon", "boyun", "🎀", 16],
    ["hesap", "el", "🧮", 24], ["luppe", "el", "🔍", 30], ["kese", "el", "👛", 40]
  ];
  const KART = [   // [ad, simge, beceri, doğru seçenek sırası]
    ["dalga", "📈", "oruntu", 0], ["alsat", "🛒", "planlama", 1], ["komisyon", "🧾", "planlama", 2], ["haber", "📰", "oruntu", 0],
    ["baski", "⚖️", "planlama", 1], ["siparis", "📦", "sabir", 2], ["cirak", "🐹", "sabir", 0], ["cesit", "🧺", "mantik", 1]
  ];
  const OYUN_ROZET = [["ilkis", "🤝"], ["kar100", "💰"], ["haber", "📰"], ["siparis", "📦"], ["siparis10", "🚚"], ["peynir", "🧀"], ["altin", "🌟"], ["cirak", "🐹"], ["emir10", "⚙️"], ["defter", "📒"], ["esnaf", "🏪"], ["zengin", "👑"], ["gunluk", "📅"], ["yildiz3", "⭐"]];
  const TOPLAM_BOLUM = 160, SANDIK_ESIK = [6, 14, 24, 36, 50, 66, 84, 104, 126, 150, 176, 204, 234, 266, 300];
  let kukla = null;
  const bosDurum = () => kukla || (kukla = A.H.yeni(1, "pazar"));

  const tanimlar = () => {
    const H = A.H, t = A.t;
    const bolgeler = BOLGE.map((b, i) => ({ ad: "ck.b" + i, simge: b[0], renk: b[1], zemin: b[2], odul: { sus: b[3] } }));
    const mal = [0, 1, 2, 3, 4].map(i => ({ id: "m" + i, ad: "mal" + i, emoji: ["🌰", "🌻", "🧀", "🍇", "🪙"][i],
      ciz: (c, w, h) => { const k = Math.max(1, Math.floor(Math.min(w, h) / 12)); c.imageSmoothingEnabled = false; A.ikon(c, i, Math.round((w - 10 * k) / 2), Math.round((h - 10 * k) / 2), k); } }));
    const ham = [0, 1, 2].map(i => ({ id: "h" + i, ad: "rakip" + i, emoji: "🐹",
      ciz: (c, w, h) => { const k = Math.min(w, h) / 30; c.save(); c.imageSmoothingEnabled = false; c.translate(w / 2, h * .86); c.scale(k, k); A.rakipCiz(c, 0, 0, { rakip: i, gi: [1, 2, 4][i] }, true); c.restore(); } }));
    ham.push({ id: "h3", ad: "cirak", emoji: "🐹" }, { id: "h4", ad: "ustaSkor", emoji: "🎩" });
    const haber = ["kitlik", "bolluk", "festival", "rakipal", "rakipsat"].map((x, i) => ({ id: "n" + i, ad: "hb_" + x, emoji: ["📈", "📉", "🎪", "🕵️", "📦"][i] }));
    const setler = [{ id: "mallar", ad: "ck.s0", simge: "🌰", ogeler: mal }, { id: "hamsterlar", ad: "ck.s1", simge: "🐹", ogeler: ham }, { id: "haberler", ad: "ck.s2", simge: "📰", ogeler: haber }];
    const ctx = () => ({ s: A.G.st || bosDurum(), ist: A.S().ist, S: { gunlukSay: A.S().gunlukSay, yildiz3: A.S().yildiz3, seriEn: 0 } });
    const rozetler = OYUN_ROZET.map(([id, simge]) => { const r = H.ROZETLER.find(x => x.id === id); return { id, simge, ad: "r_" + id, aciklama: "rd_" + id, kosul: () => { try { return !!r.ok(ctx()); } catch (e) { return false; } } }; });
    rozetler.push({ id: "seri3", simge: "🔥", ad: "r_seri3", aciklama: "rd_seri3", sayac: "seri", hedef: 3 }, { id: "seri7", simge: "🏆", ad: "r_seri7", aciklama: "rd_seri7", sayac: "seri", hedef: 7 });
    [1, 2, 3, 4].forEach(i => rozetler.push({ id: "unvan" + i, simge: ["", "🥉", "🥈", "🥇", "🏛️"][i], ad: "unvan" + i, aciklama: () => t("rd_unvan", { n: H.UNVAN[i] }), kosul: () => A.S().ist.maxNet >= H.UNVAN[i],
      ilerleme: () => [Math.min(A.S().ist.maxNet, H.UNVAN[i]), H.UNVAN[i]] }));
    rozetler.push({ id: "gun10", simge: "🗓️", ad: "r_gun10", aciklama: "rd_gun10", sayac: "bolum", hedef: 10 }, { id: "koleksiyon", simge: "📔", ad: "r_koleksiyon", aciklama: "rd_koleksiyon", sayac: "set", hedef: 1 },
      { id: "ogrenci", simge: "🎓", ad: "r_ogrenci", aciklama: "rd_ogrenci", sayac: "kart", hedef: 5 });
    const bilgiKartlari = KART.map(([ad, simge, beceri, dogru]) => { const a = "kt." + ad + ".";
      return { id: "kart-" + ad, mekanik: ad, simge, beceri, baslik: () => t(a + "b"), metin: () => t(a + "m"), soru: { metin: () => t(a + "q"), secenekler: [1, 2, 3].map(n => () => t(a + "a" + n)), dogru } }; });
    return { bolgeler, setler, rozetler, bilgiKartlari };
  };

  function maskotCiz(c, w, h, d) {
    const k = Math.min(w, h) / 50, once = A.G.takili;
    c.save(); c.imageSmoothingEnabled = false; c.translate(w / 2, h * .9); c.scale(k, k);
    A.G.takili = (d && d.susler) || {};
    try { A.hamsterCiz(c, 0, 0, bosDurum()); } finally { A.G.takili = once; }
    c.restore();
  }

  function kur(a) {
    A = a; K = (typeof Cekicilik !== "undefined" ? Cekicilik : null);
    if (!K) return;
    const T = tanimlar(), S = () => A.S();
    const ilerleme = () => { const y = S().cy || {}; let top = 0; for (const k in y) top += y[k] | 0; return { seviye: (S().cg | 0) + 1, yildizlar: y, toplamYildiz: top }; };
    try {
      K.kur({
        oyun: "hamster-borsasi", ad: () => A.t("ad"), simge: "🐹", anaKayit: "hamster-borsasi-v1",
        dil: () => A.dil(), t: (k, v) => A.t(k, v),
        ilerleme, odul: () => {}, odulTurleri: {},
        bolumAc: () => { try { K.kapat(); } catch (e) {} if (A.G.mod === "menu") A.pazarAc(); },
        gunlukBaslat: bilgi => { if (!bilgi || A.G.mod === "ornek") return; try { K.kapat(); } catch (e) {} A.panelKapat(); A.gunlukAc(bilgi.anahtar); },
        toplamBolum: TOPLAM_BOLUM, albumAraligi: 2, sandikAlbum: true, varsayilanRozetler: false, baglanti: true, anaSayfa: false,
        bolgeler: T.bolgeler, sandik: { esikler: SANDIK_ESIK, odul: () => null },
        album: { setler: T.setler }, rozetler: T.rozetler,
        yuvalar: [{ id: "sapka", ad: "ck.y.sapka", konum: "bas" }, { id: "boyun", ad: "ck.y.boyun", konum: "boyun" }, { id: "el", ad: "ck.y.el", konum: "el" }],
        susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, emoji, fiyat, ad: "ck.s." + id })),
        bilgiKartlari: T.bilgiKartlari, beceriler: ["oruntu", "planlama", "sabir", "mantik"],
        beceriPuani: (ad, v) => {
          if (ad === "bolumBitti") return v && !v.misafir ? { oruntu: 1 + (v.yildiz || 0), planlama: 1, sabir: v.yildiz >= 1 ? 1 : 0 } : {};
          if (ad === "kartDogru") return v && v.beceri ? { [v.beceri]: 3 } : {};
          return {};
        },
        maskot: { ad: "Fındık", ciz: maskotCiz },
        sesAyari: { oku: () => S().ses !== false, yaz: b => { S().ses = !!b; A.kaydet(); } },
        sesCal: tur => { const f = { dokun: A.SFX.tik, ac: A.SFX.yuksel, kazan: A.SFX.rozet, hata: A.SFX.hata, sandik: A.SFX.zafer, tik: A.SFX.tik }[tur] || A.SFX.tik; f(); },
        ayarDegisti: () => { try { A.ciz(); } catch (e) {} },
        susDegisti: tak => { A.G.takili = tak || {}; }
      });
      A.G.takili = K.susTakililar ? K.susTakililar() : {};
    } catch (e) { K = null; if (window.console) console.error("cekicilik kurulamadi", e); }
  }

  // ---- oyundan çağrılan köprüler (hepsi çekirdek yoksa sessizce geçer; örnek oynanışta hiçbir şey yazmaz)
  const canli = () => !!K && !!A && A.G.mod !== "ornek";
  function gunBitti(x) {   // aktif oynanan pazar günü bitti: bölüm sayacı + 1–3 yıldız (tamamlayan en az 1 yıldız alır; zarar cezalandırılmaz)
    if (!canli()) return 0;
    const S = A.S(), st = A.G.st, net = st ? A.H.net(st) : 0, bas = Math.max(50, net - x.fark), oran = x.fark / bas;
    const y = x.fark <= 0 ? 1 : oran >= .10 ? 3 : oran >= .03 ? 2 : 1;
    S.cg = Math.min(1e6, (S.cg | 0) + 1); S.cy[S.cg] = y;
    A.kaydet();
    try { K.olay("bolumBitti", { no: S.cg, yildiz: y, ipucu: 1, hamle: 0, sure: 80 }); } catch (e) {}
    return y;
  }
  function gunlukBitti(tarih, y) {
    if (!K || !A || A.G.mod === "ornek") return;
    try { K.olay("bolumBitti", { no: 0, yildiz: y, ipucu: 1, hamle: 0, sure: 180, gunluk: tarih }); } catch (e) {}
  }
  function mekanik(id) { if (!canli() || bitenMekanik[id]) return; bitenMekanik[id] = 1; try { K.olay("mekanik", { id }); } catch (e) {} }
  function yenile() { if (!canli()) return; try { K.yenile(); } catch (e) {} }
  function acikMi() { return !!document.querySelector('.ck-kok [aria-modal="true"], .ck-kok [role="dialog"]'); }
  function dugmeleriDoldur(el) {
    if (!el) return; el.textContent = "";
    if (!K) return;
    ["harita", "album", "rozetler", "susler", "bilgi", "ogretmen"].forEach(e => { try { el.append(K.dugme(e, { etiket: true })); } catch (x) {} });
  }
  return { kur, gunBitti, gunlukBitti, mekanik, yenile, acikMi, dugmeleriDoldur, tanimlar: () => (A ? tanimlar() : null), SUS, KART, BOLGE, SANDIK_ESIK, TOPLAM_BOLUM, OYUN_ROZET };
})();
