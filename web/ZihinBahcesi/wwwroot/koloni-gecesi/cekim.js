"use strict";
// Koloni Gecesi · ortak çekicilik çekirdeğinin (/cekicilik/cekicilik.js) bağlantısı.
// Harita (20 gecelik bölgeler), yıldız sandığı, albüm, rozetler, süsler + kraliçe maskotu, bilgi kartları, öğretmen/ebeveyn ekranı, ayarlar, mevsim.
// KAYIT KURALI: çekirdek yalnız "koloni-gecesi-cekim-v1" anahtarına yazar. Oyunun ana kaydına (koloni-gecesi-v1) bu dosya HİÇ yazmaz.
// Toplam yıldız için küçük bir ek kayıt ("koloni-gecesi-yildiz-v1") tutulur; bozuksa sıfırdan başlar, ana kayda dokunmaz.
// GÜNLÜK / SERİ: oyunun kendi "Günün gecesi" ve seri sayacı (S.seri) TEK seridir. Çekirdeğin günlük sekmesi hiç açılmaz (gunlukBaslat verilmez);
//   günün gecesi bitince yalnız çekirdeğin sayacı (öğretmen ekranındaki kutucuk) aynı gün için beslenir.
window.KOLONI_CEKIM = (() => {
  const C = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);
  const YKEY = "koloni-gecesi-yildiz-v1";
  let H = null, hazir = false, yk = null;

  // ---------------------------------------------------------------- yıldız defteri (ek kayıt)
  function ykYukle() {
    const bos = { taban: 0, en: {} };
    try {
      const o = JSON.parse(localStorage.getItem(YKEY));
      if (o && typeof o === "object" && !Array.isArray(o) && o.en && typeof o.en === "object") {
        const en = {};
        Object.keys(o.en).slice(0, 5000).forEach(k => { const n = +k, v = Math.floor(+o.en[k]); if (n >= 1 && n <= 99999 && v >= 1 && v <= 3) en[n] = v; });
        return { taban: Math.max(0, Math.min(99999, Math.floor(+o.taban) || 0)), en };
      }
    } catch (e) { /* bozuk: sıfırdan */ }
    const S = H.S();
    bos.taban = Math.max(0, Math.min(99999, (S.stat && S.stat.enGece) | 0));   // kurulumdan önce atlatılan her gece en az 1 yıldız sayılır
    return bos;
  }
  function ykKaydet() { try { localStorage.setItem(YKEY, JSON.stringify(yk)); } catch (e) { /* dolu/kapalı depolama */ } }
  function yildizHaritasi() {
    const m = {};
    for (let n = 1; n <= yk.taban; n++) m[n] = 1;
    Object.keys(yk.en).forEach(k => { m[k] = Math.max(m[k] || 0, yk.en[k]); });
    return m;
  }
  function toplamYildiz() {
    let top = yk.taban;
    Object.keys(yk.en).forEach(k => { top += (+k <= yk.taban) ? Math.max(0, yk.en[k] - 1) : yk.en[k]; });
    return top;
  }
  function ilerleme() {
    const S = H.S(), kn = S.kol ? S.kol.n : 1;
    return { seviye: Math.max(kn, ((S.stat && S.stat.enGece) | 0) + 1), yildizlar: yildizHaritasi(), toplamYildiz: toplamYildiz() };
  }

  // ---------------------------------------------------------------- tanımlar
  const BOLGE = [["🌿", "#5fae4a", "#e9f6dc"], ["🍄", "#d4423a", "#fbe7e0"], ["💧", "#3f8fd8", "#dcecfa"], ["💎", "#8a6cf0", "#ece6fc"], ["🌳", "#8a6a3a", "#f1e6d0"], ["⭐", "#e0a82c", "#fbf0cf"]];
  const SUS = [["silindir", "sapka", "🎩", 6], ["tac", "sapka", "👑", 14], ["kurdele", "boyun", "🎀", 8], ["gozluk", "yuz", "🕶️", 10], ["atki", "boyun", "🧣", 12], ["cicek", "el", "🌼", 5], ["fener", "el", "🏮", 16], ["kask", "sapka", "⛑️", 9]];
  const SUS_ID = SUS.map(x => "s-" + x[0]);
  const ALBUM = [
    ["karinca", "🐜", [["isci", "🐜"], ["guclu", "💪"], ["cesur", "🦁"], ["tatli", "🍬"], ["kazici", "⛏️"], ["hizli", "⚡"]]],
    ["hazine", "💎", [["kirinti", "🍞"], ["yumurta", "🥚"], ["mantar", "🍄"], ["damla", "💧"], ["kristal", "💎"], ["yildiz", "✨"]]],
    ["konuk", "🌙", [["bocek", "🐞"], ["ayi", "🐻"], ["tirtil", "🐛"], ["kelebek", "🦋"], ["salyangoz", "🐌"], ["cekirge", "🦗"]]]
  ];
  const ROZET = { ilk: "🌙", mukemmel: "🌟", on: "🏕️", yirmibes: "🏰", kalabalik: "🐜", diplomat: "🤝", avci: "🐻", seller: "🌊", gazi: "🎖️", gun3: "📅", gun7: "🗓️", anilar: "📖", kul: "🔥" };
  const KARTLAR = [["tunel", "🧱", "planlama"], ["plan", "🗺️", "planlama"], ["su", "💧", "uzamsal"], ["ayi", "🐻", "mantik"], ["sel", "🌊", "uzamsal"], ["kisilik", "🎭", "oruntu"], ["ani", "📖", "sabir"], ["sabah", "🥚", "oruntu"]];
  const KART_NO = id => KARTLAR.findIndex(k => k[0] === id);

  function sahne(i) {   // harita bölgesi küçük resmi: toprak, tünel ve oda
    const [simge, renk, zemin] = BOLGE[i % BOLGE.length];
    return (c, w, h, t) => {
      c.fillStyle = zemin; c.fillRect(0, 0, w, h);
      c.fillStyle = "#5a3d28"; c.fillRect(0, h * .32, w, h * .68);
      c.fillStyle = renk; c.fillRect(0, h * .28, w, h * .06);
      c.fillStyle = "#2a1a12"; c.fillRect(w * .14, h * .5, w * .72, h * .12); c.fillRect(w * .46, h * .34, w * .08, h * .3);
      c.beginPath(); c.arc(w * .2, h * .56, h * .13, 0, 7); c.arc(w * .8, h * .56, h * .13, 0, 7); c.fill();
      c.font = Math.round(h * .32) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(simge, w * .5, h * .16 + Math.sin((t || 0) * 2) * 1.5);
      c.fillText("🐜", w * .2 + Math.sin((t || 0) * 1.5) * 4, h * .56);
    };
  }
  const susAc = () => { try { return (C().durum().sus || {}).acik || []; } catch (e) { return []; } };
  const odulSus = () => { const a = susAc(), x = SUS_ID.find(id => !a.includes(id)); return x ? { sus: x } : null; };

  // ---------------------------------------------------------------- bildirim (çekirdek otomatikBildir:false ile kurulur)
  function duyur(kaz) { if (!Array.isArray(kaz)) return kaz; kaz.forEach(g => { if (!g) return; try { if (g.buyuk) C().kutla(g); else C().bildir(g); } catch (e) { /* ekran yok */ } }); return kaz; }
  function olay(ad, veri) { if (!hazir) return []; try { return duyur(C().olay(ad, veri)); } catch (e) { return []; } }
  function albumVer(ids) { if (!hazir) return; (Array.isArray(ids) ? ids : [ids]).forEach(id => { try { duyur(C().albumVer(id)); } catch (e) { /* bilinmeyen parça */ } }); }

  // ---------------------------------------------------------------- oyundan gelen olaylar
  const TUR_ALBUM = { isci: "a-isci", guclu: "a-guclu", cesur: "a-cesur", tatli: "a-tatli", kazici: "a-kazici", hizli: "a-hizli" };
  function koloniAlbumu(kol) {
    if (!kol || !Array.isArray(kol.ants)) return [];
    const l = []; kol.ants.forEach(a => { const id = TUR_ALBUM[a.tr]; if (id && l.indexOf(id) < 0) l.push(id); });
    return l;
  }
  // gece kabul edildi (ana kayıt yazıldıktan SONRA): yıldız defteri + çekirdek olayı + albüm parçaları
  function geceBitti(b) {
    if (!hazir) return;
    const no = b.no | 0, y = Math.max(0, Math.min(3, b.yildiz | 0));
    if (no >= 1 && y >= 1 && (yk.en[no] || 0) < y) { yk.en[no] = y; ykKaydet(); }
    const ids = koloniAlbumu(b.kol);
    if (b.sonuc) {
      ids.push("h-yumurta");
      if (b.sonuc.yBocek || b.sonuc.ikna) ids.push("n-bocek");
      if (b.sonuc.yAyi) ids.push("n-ayi");
      if (b.sel) ids.push("h-damla");
      if (y === 3) ids.push("h-yildiz");
      if (b.kol && b.kol.yiyecek >= 6) ids.push("h-kirinti");
      if (no >= 6) ids.push("h-mantar");
      if (no >= 10) ids.push("h-kristal");
    }
    albumVer(ids);
    olay("bolumBitti", { no, yildiz: y, ipucu: b.ipucu | 0, hamle: b.hamle | 0, sure: b.sure | 0 });
  }
  // konuk gecesi (haritadan eski gece ya da arkadaş bağlantısı): ilerleme değişmez
  function misafirBitti(b) { olay("bolumBitti", { no: b.no | 0, yildiz: b.yildiz | 0, ipucu: b.ipucu | 0, hamle: b.hamle | 0, sure: b.sure | 0, misafir: true }); }
  // günün gecesi bitti: çekirdeğin günlük sayacı aynı gün için beslenir (seri gösterimi oyunun S.seri'sinde)
  function gunlukBitti(b) { olay("bolumBitti", { no: b.no | 0, yildiz: b.yildiz | 0, ipucu: b.ipucu | 0, hamle: b.hamle | 0, sure: b.sure | 0, gunluk: b.tarih }); }
  // sabah özeti gösterildi: yaşanan mekaniklerin bilgi kartları (ilk kez)
  function mekanikler(spec, sonuc, mod, muhur) {
    if (!hazir || mod === "demo") return;
    const l = ["plan"];
    if (muhur) l.push("tunel");
    spec.t.forEach(h => { if (h.k === "su") l.push("su"); else if (h.k === "sel") l.push("sel"); else if (h.k === "ayi") l.push("ayi"); });
    if (sonuc.ikna || sonuc.zafer.length) l.push("kisilik");
    if (sonuc.olu.length) l.push("ani");
    if (sonuc.eggs) l.push("sabah");
    l.forEach(id => { try { C().olay("mekanik", { id }); } catch (e) { /* kart yok */ } });
  }
  function yenile() { if (hazir) try { duyur(C().yenile()); } catch (e) { /* yok */ } }
  function sesCal(tur) { const s = H.SFX; if (!s) return; if (tur === "hata") s.hata(); else if (tur === "kazan") s.rozet(); else if (tur === "sandik") s.zafer(); else s.tik(); }

  // ---------------------------------------------------------------- kurulum
  function kur(hooks) {
    H = hooks;
    const c = C(); if (!c || hazir) return false;
    yk = ykYukle(); ykKaydet();
    const t = (k, v) => H.t(k, v), tm = (anahtar, alt) => () => H.t(anahtar)[alt];
    const ogeler = ALBUM.map(([sid, simge, liste]) => ({
      id: "set-" + sid, ad: tm("ck_set", sid), simge, odul: odulSus,
      ogeler: liste.map(([oid, emoji]) => ({ id: ({ karinca: "a", hazine: "h", konuk: "n" })[sid] + "-" + oid, emoji, ad: sid === "karinca" ? () => H.t("oz_" + oid) : sid === "konuk" && (oid === "bocek" || oid === "ayi") ? () => H.t("th_" + oid + "_ad") : tm("ck_o", oid) }))
    }));
    const rozetler = Object.keys(ROZET).map(id => ({ id: "k-" + id, simge: ROZET[id], ad: () => H.t("rozetler_")[id][0], aciklama: () => H.t("rozetler_")[id][1], kosul: () => !!H.S().rozet[id] }))
      .concat([["c-set1", "📔", "set", 1], ["c-sandik1", "🎁", "sandik", 1], ["c-kart3", "💡", "kart", 3], ["c-bolge1", "🗺️", "bolge", 1], ["c-misafir1", "🤝", "misafir", 1]].map(([id, simge, sayac, hedef]) => ({ id, simge, sayac, hedef })));
    const kartlar = KARTLAR.map(([id, simge, beceri]) => ({
      id: "kart-" + id, mekanik: id, simge, beceri, baslik: () => H.t("kartlar")[id].b, metin: () => H.t("kartlar")[id].m, hayat: () => H.t("kartlar")[id].h,
      soru: { metin: () => H.t("kartlar")[id].q, secenekler: [0, 1, 2].map(i => () => H.t("kartlar")[id].a[i]), dogru: 0 }
    }));
    try {
      c.kur({
        oyun: "koloni-gecesi", ad: () => t("ad"), simge: "🐜", anaKayit: "koloni-gecesi-v1", anaSayfa: false,
        dil: () => H.dil(), t: (k, v) => H.t(k, v),
        ilerleme, odul: () => { /* ödüller yalnız süs: oyunun dengesine dokunmaz */ },
        bolumAc: (no, s) => H.bolumAc(no, s || {}),
        toplamBolum: 1000, albumAraligi: 5, otomatikBildir: false, varsayilanRozetler: false, sandikAlbum: true,
        bolgeler: BOLGE.map(([simge, renk, zemin], i) => ({ ad: tm("ck_bolge", i), simge, renk, zemin, sahne: sahne(i), odul: odulSus })),
        sandik: { esikler: [6, 15, 28, 45, 65, 90, 120, 160, 210, 270, 340, 420], odul: () => odulSus() },
        album: { setler: ogeler }, rozetler,
        yuvalar: [["sapka", "bas"], ["yuz", "yuz"], ["boyun", "boyun"], ["el", "el"]].map(([id, konum]) => ({ id, konum, ad: tm("ck_y", id) })),
        susler: SUS.map(([id, yuva, emoji, fiyat]) => ({ id: "s-" + id, yuva, emoji, fiyat, ad: tm("ck_s", id) })),
        bilgiKartlari: kartlar, beceriler: ["mantik", "planlama", "uzamsal", "oruntu", "sabir"], beceriAgirlik: { mantik: 1, planlama: 2, uzamsal: 1, oruntu: 1 },
        maskot: { ad: () => t("ck_maskot") },
        sesAyari: { oku: () => !!H.S().ses, yaz: b => H.sesYaz(!!b) }, sesCal,
        ayarDegisti: (ad) => { if (ad === "azHareket" && H.azDegisti) H.azDegisti(); }
      });
      hazir = true;
      c.bekle(true); try { c.yenile(); } finally { c.bekle(false); }   // eski oyuncunun rozetleri sessizce işlenir; sonraki kazanımlar bildirilir
    } catch (e) { hazir = false; window.koloniCekimHata = String((e && e.stack) || e); }
    return hazir;
  }
  // ana menüye çekirdeğin giriş düğmeleri (yeni-öğe noktalı)
  function menuDugmeleri(kap) {
    if (!hazir) return;
    [["harita", "🗺️"], ["album", "📔"], ["rozetler", "🏅"], ["susler", "🎀"], ["bilgi", "💡"], ["ogretmen", "🎓"]].forEach(([e, s]) => {
      try { const b = C().dugme(e, { etiket: false, simge: s, sinif: "kk-dugme" }); b.addEventListener("click", () => { H.SFX.tik(); }); kap.appendChild(b); } catch (x) { /* ekran yok */ }
    });
  }
  return { kur, hazir: () => hazir, geceBitti, misafirBitti, gunlukBitti, mekanikler, yenile, menuDugmeleri, duyur, olay, ilerleme: () => (hazir ? ilerleme() : null), toplamYildiz: () => (yk ? toplamYildiz() : 0), albumVer, KART_NO };
})();
