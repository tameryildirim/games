"use strict";
// Sorgu Odası · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Kurallar: sorgu-odasi-v1 çekirdekçe ASLA yazılmaz (anaKayit); çekirdek verisi yalnız "sorgu-odasi-cekim-v1" anahtarında.
// Bölge = mahalle (20 dava), albüm = şüpheli portreleri + deliller, süs = dedektif aksesuarları, günlük = günün davası.
// Günlük/seri: oyunun kendi serisi YOKTUR; tek seri sayacı çekirdeğinki (günün davası sekmesi) ve ortak/seri.js (oyunlar arası).
var SorguCekim = (() => {
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  const SAYAC_KURAL = { R2: "kuralR2", R3: "kuralR3", R4: "kuralR4" };
  const KART_DOGRU = { kural: 0, yalanci: 1, ikili: 2, durust: 0, belirsiz: 1 };
  const KART_MEK = { kural: "ilk", yalanci: "yalanci", ikili: "ikili", durust: "durust", belirsiz: "belirsiz" };
  const KART_SIMGE = { kural: "🔎", yalanci: "🤥", ikili: "🔗", durust: "🎭", belirsiz: "❓" };
  const KART_BECERI = { kural: "mantik", yalanci: "mantik", ikili: "oruntu", durust: "mantik", belirsiz: "planlama" };
  const MAHALLE_SIMGE = ["🌃", "🚉", "⚓", "🏛️", "🎭", "🏚️", "🌧️", "🗼", "🎷", "🌉"];
  const MAHALLE_TON = [215, 200, 205, 280, 320, 30, 190, 45, 260, 225];
  const ROL_SIMGE = ["🍸", "🚗", "🎩", "📝", "📰", "🍽️", "🩺", "🎨", "🔦", "⚖️", "🍳", "🎹"];
  const DELIL_SIMGE = ["🔍", "🖐️", "👣", "✉️", "🚬", "🗝️", "⌚", "📒", "📷", "🧤", "🕯️", "🧾"];
  const GUNLUK_BANT = [200, 10, 40, 90, 160, 300, 500];   // Paz, Pzt … Cmt: günün davası numarası tabanı (+0–19)

  function kur(ic) {
    if (!C) return null;
    const t = ic.t;
    const romen = n => { const l = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [d, r] of l) while (n >= d) { s += r; n -= d; } return s; };
    const mahalle = i => dil => t("bolge" + (i % 10)) + " " + romen(Math.floor(i / 10) + 1);

    // ---- bölge sahnesi: mahalleye göre tonlanan gece silueti (çekirdek tuvali verir)
    const sahne = i => (c, w, h, tm) => {
      const hu = MAHALLE_TON[i % 10], r = C.saf.rastgele(C.saf.tohum("sorgu-mahalle" + i));
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "hsl(" + hu + ",45%,9%)"); g.addColorStop(1, "hsl(" + hu + ",40%,24%)");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,240,200,.85)"; c.beginPath(); c.arc(w * (.15 + .7 * r()), h * .26, h * .08, 0, 7); c.fill();
      let x = 0;
      while (x < w) {
        const bw = w * (.07 + .08 * r()), bh = h * (.25 + .42 * r());
        c.fillStyle = "hsl(" + hu + ",35%," + (5 + 4 * r()) + "%)"; c.fillRect(x, h - bh, bw, bh);
        for (let wy = h - bh + 6; wy < h - 8; wy += 9) for (let wx = x + 4; wx < x + bw - 5; wx += 8) if (r() < .32) { c.fillStyle = "#f2c14e"; c.fillRect(wx, wy, 3, 4); }
        x += bw + 1;
      }
      c.fillStyle = "rgba(170,195,235,.3)";
      for (let k = 0; k < 18; k++) { const yy = (r() * h + (tm || 0) * 30) % h; c.fillRect(r() * w, yy, 1, 6); }
    };

    // ---- ilerleme (salt okunur): oynanacak dava = S.max
    const ilerleme = () => {
      const S = ic.S(), y = {}; let T = 0;
      Object.keys(S.yildiz || {}).forEach(n => { const v = Math.max(0, Math.min(3, Number(S.yildiz[n]) || 0)); if (v > 0) { y[n] = v; T += v; } });
      return { seviye: Math.max(1, Math.min(1000, Math.floor(Number(S.max)) || 1)), yildizlar: y, toplamYildiz: T };
    };

    // ---- albüm: 12 şüpheli portresi + 12 delil
    const album = { setler: [
      { id: "supheliler", ad: "setSupheli", simge: "🕵️", ogeler: ROL_SIMGE.map((e, i) => ({ id: "s" + i, ad: () => t("roller")[i], emoji: e })) },
      { id: "deliller", ad: "setDelil", simge: "🧰", ogeler: DELIL_SIMGE.map((e, i) => ({ id: "d" + i, ad: "delil" + i, emoji: e })) },
    ] };

    // ---- rozetler (çekirdeğin 18 varsayılan rozetine ek)
    const R = (id, simge, sayac, hedef) => ({ id, simge, sayac, hedef, ad: "r" + id, aciklama: "r" + id + "A" });
    const rozetler = [R("Tut", "🚔", "tutuklama", 25), R("Defter", "📒", "defter", 50), R("Yalanci", "🤥", "kuralR2", 10), R("Sahtekar", "🎭", "kuralR3", 10), R("Belirsiz", "❓", "kuralR4", 10), R("Ikili", "🔗", "ikili", 10)];

    // ---- süsler: dedektif aksesuarları
    const yuvalar = [{ id: "sapka", ad: "yuvaSapka", konum: "bas" }, { id: "gozluk", ad: "yuvaGozluk", konum: "yuz" }, { id: "atki", ad: "yuvaAtki", konum: "boyun" }, { id: "el", ad: "yuvaEl", konum: "el" }];
    const susler = [["fedora", "sapka", "🎩", 15], ["kasket", "sapka", "🧢", 30], ["monokl", "gozluk", "🧐", 25], ["gozluk", "gozluk", "🕶️", 40], ["atki", "atki", "🧣", 20], ["papyon", "atki", "🎀", 35], ["lup", "el", "🔍", 50], ["semsiye", "el", "☂️", 60]]
      .map(([id, yuva, emoji, fiyat]) => ({ id, yuva, emoji, fiyat, ad: "s_" + id }));

    // ---- bilgi kartları: kural kavramları + mini soru
    const kartlar = Object.keys(KART_DOGRU).map(id => ({
      id: "k-" + id, mekanik: KART_MEK[id], simge: KART_SIMGE[id], baslik: "k_" + id + "_b", metin: "k_" + id + "_m", hayat: "k_" + id + "_h", beceri: KART_BECERI[id],
      soru: { metin: "k_" + id + "_q", secenekler: ["k_" + id + "_o0", "k_" + id + "_o1", "k_" + id + "_o2"], dogru: KART_DOGRU[id] },
    }));

    const bolgeler = Array.from({ length: 50 }, (_, i) => ({ ad: mahalle(i), simge: MAHALLE_SIMGE[i % 10], renk: "hsl(" + MAHALLE_TON[i % 10] + ",55%,55%)", zemin: "linear-gradient(160deg,hsl(" + MAHALLE_TON[i % 10] + ",40%,16%),hsl(" + MAHALLE_TON[i % 10] + ",35%,28%))", sahne: sahne(i) }));

    let hazir = false;
    try {
      C.kur({
        oyun: "sorgu-odasi", ad: () => t("ad"), simge: "🕵️", anaKayit: "sorgu-odasi-v1", anaSayfa: false,
        dil: () => ic.dil(), t: (k, v) => { const s = t(k, v); return s; },
        ilerleme,
        odul: () => {}, bolumAc: (no, s) => ic.bolumAc(no, s || {}),
        gunlukBaslat: b => { const no = Math.min(1000, b.no + Math.floor(b.r() * 20)); ic.basla(no, { mod: "gunluk", gunluk: b.anahtar }); },
        toplamBolum: 1000, albumAraligi: 25, sandikAlbum: true, gunlukBant: GUNLUK_BANT,
        bolgeler, sandik: { esikler: [10, 25, 45, 70, 100, 135] },
        album, rozetler, yuvalar, susler,
        bilgiKartlari: kartlar, beceriler: ["mantik", "planlama", "oruntu", "sabir"], beceriAgirlik: { mantik: 2, planlama: 1, oruntu: 1 },
        maskot: { ad: "maskotAd" },
        sesAyari: { oku: () => !!ic.S().ses, yaz: b => { ic.S().ses = !!b; ic.kaydet(); } },
        sesCal: tur => ic.sesCal(tur),
        ayarDegisti: () => ic.ayarUygula(),
      });
      hazir = true;
    } catch (e) { hazir = false; window.sorguCekimHata = String((e && e.stack) || e); }
    if (!hazir) return null;

    // ---- olaylar (oyun kaydını ÖNCE yazar, sonra buraya bildirir)
    function bolumBitti(L, G, mod, gunluk, yildiz, sureSn) {
      const k = [];
      const gunlukAnahtar = mod === "gunluk" ? gunluk : undefined;
      k.push(...C.olay("bolumBitti", { no: L.n, yildiz, ipucu: G.yanlis, hamle: G.kullanilan, sure: sureSn, gunluk: gunlukAnahtar, misafir: mod === "misafir" }));
      if (mod === "normal" || mod === "tekrar") {
        C.olay("tutuklama");
        if (SAYAC_KURAL[L.kural.t]) C.olay(SAYAC_KURAL[L.kural.t]);
        if (L.st.some(s => s.p.k === "S" || s.p.k === "D")) C.olay("ikili");
      }
      return k;
    }
    // dava sonunda (kazanma ya da kaybetme) kuralın bilgi kartı bir kez gösterilir
    function kartlariTetikle(L) {
      const mek = { R1: "ilk", R2: "yalanci", R3: "durust", R4: "belirsiz" }[L.kural.t];
      if (mek) C.olay("mekanik", { id: mek });
      if (L.st.some(s => s.p.k === "S" || s.p.k === "D")) C.olay("mekanik", { id: "ikili" });
    }
    return {
      C, bolumBitti, kartlariTetikle,
      defterIsareti: () => C.olay("defter"),
      tekrar: () => C.olay("tekrar"),
      bekle: b => C.bekle(!!b),
      dugme: (e, sec) => C.dugme(e, sec),
      paylas: no => C.bolumPaylas(no),
      dilDegisti: () => C.dilDegisti(),
      yeniSayisi: () => C.yeniSayisi(),
    };
  }
  return { kur, GUNLUK_BANT, KART_DOGRU };
})();
