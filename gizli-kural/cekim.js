"use strict";
// Gizli Kural · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı.
// Harita (laboratuvar odaları × deney kademeleri), yıldız sandığı, albüm (deney kartları + makine parçaları), rozetler, süsler + maskot,
// günün bulmacası/seri/paylaşım/bağlantı, bilgi kartları + mini sorular + beceri puanları, öğretmen/veli ekranı, mola/erişilebilirlik ayarları.
// Kayıt: çekirdek yalnız "gizli-kural-cekim-v1"e yazar. Eski kayıt "gizli-kural-v1"e bu dosya hiç yazmaz (oyunun kendi kaydet()'i yazar).
(function () {
  const IC = window.GKIC, CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!IC || !CK) return;   // çekirdek yüklenemediyse oyun çekicilik olmadan da çalışır
  const li = (k, i) => { const a = IC.tx(k); return a && a[i] != null ? a[i] : ((DIL.en[k] || [])[i] || ""); };
  const TEMA_SIMGE = ["🚪", "🎨", "🔷", "🔢", "🧠", "🪞", "⚡", "🗼", "🗄️", "⚛️"];
  const TEMA_RENK = ["#ffc54a", "#ff7a6b", "#5ad1ff", "#7be08a", "#b48cff", "#9fd8e8", "#ffd84a", "#ff9a5a", "#a8b8d8", "#ff6fa8"];
  const SUS_ID = ["kasket", "silindir", "gozluk", "koyu", "fiyonk", "atki", "buyutec", "tup"];
  const SUS_SIMGE = ["🧢", "🎩", "🥽", "🕶️", "🎀", "🧣", "🔍", "🧪"];
  const SUS_YUVA = ["bas", "bas", "yuz", "yuz", "boyun", "boyun", "el", "el"];
  const SUS_FIYAT = [4, 9, 6, 10, 5, 8, 7, 12];
  const YUVA_ID = ["bas", "yuz", "boyun", "el"];
  const PARCA_SIMGE = ["⚙️", "💡", "🕹️", "🔋", "🧲", "🔌"];
  const KART_CIFT = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 0]];

  function ilerleme() {
    const S = IC.S(); let top = 0;
    for (const k in S.yildiz) top += Math.max(0, Math.min(3, Math.floor(Number(S.yildiz[k]) || 0)));
    return { seviye: Math.max(1, Math.min(1000, Number(S.max) || 1)), yildizlar: S.yildiz, toplamYildiz: top };
  }
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no)), S = IC.S();
    if (!Number.isFinite(n) || n < 1 || n > 1000) return;
    CK.kapat(); IC.audio();
    if (n > S.max) { if (o.kaynak === "baglanti") IC.basla(n, { misafir: true }); else IC.basla(Math.min(S.max, 1000)); return; }
    IC.basla(n);
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    CK.kapat(); IC.audio();
    IC.basla(b.no, { tohum: b.tohum, gunluk: b.anahtar });
  }
  const sesTur = { dokun: "tik", tik: "tik", ac: "ac", kazan: "kabul", hata: "yanlis", sandik: "zafer" };
  function sesCal(tur) { try { const f = IC.SFX[sesTur[tur] || "tik"]; if (f) f(); } catch (e) {} }
  const sus = SUS_ID.map((id, i) => ({ id, yuva: SUS_YUVA[i], ad: () => li("c.susler", i), emoji: SUS_SIMGE[i], fiyat: SUS_FIYAT[i] }));
  const kartCiz = (c, w, h, o) => {
    const sc = Math.max(2, Math.floor(Math.min(w, h) / 12)), px = 9 * sc;
    c.imageSmoothingEnabled = false;
    IC.sekilCiz(c, o.s, Math.round((w - px) / 2), Math.round((h - px) / 2), sc, IC.COL[o.c], IC.LIGHT[o.c]);
  };
  const kartSet = { id: "kartlar", ad: () => li("c.setler", 0), simge: "🃏", odul: { sus: SUS_ID[6] },
    ogeler: KART_CIFT.map(([c, s], j) => ({ id: "k" + j, c, s, ad: () => IC.kartAdSade(c, s), ciz: kartCiz })) };
  const parcaSet = { id: "parcalar", ad: () => li("c.setler", 1), simge: "⚙️", odul: { sus: SUS_ID[7] },
    ogeler: PARCA_SIMGE.map((e, j) => ({ id: "p" + j, emoji: e, ad: () => li("c.parcalar", j) })) };
  const bilgiKartlari = ["giris", "cift", "olumsuz", "iliski", "uc"].map((id, j) => {
    const r = j % 3, yanlis = [() => li("c.kartlar", j)[5], () => li("c.kartlar", j)[6]], dogru = () => li("c.kartlar", j)[4];
    const sec = yanlis.slice(); sec.splice(r, 0, dogru);
    return { id, mekanik: id, simge: ["🔎", "🧩", "🚫", "🤝", "🔱"][j], baslik: () => li("c.kartlar", j)[0], metin: () => li("c.kartlar", j)[1], hayat: () => li("c.kartlar", j)[2],
      soru: { metin: () => li("c.kartlar", j)[3], secenekler: sec, dogru: r }, beceri: "mantik" };
  });
  const rozetler = [
    { id: "gk-olumsuz", simge: "🚫", sayac: "olumsuz", hedef: 5, ad: () => li("c.rozetler", 0) },
    { id: "gk-iki", simge: "✌️", sayac: "parca2", hedef: 10, ad: () => li("c.rozetler", 1) },
    { id: "gk-uc", simge: "🔱", sayac: "parca3", hedef: 5, ad: () => li("c.rozetler", 2) },
    { id: "gk-cift", simge: "🤝", sayac: "iliski", hedef: 5, ad: () => li("c.rozetler", 3) },
  ];
  const KUR = {
    oyun: "gizli-kural", ad: "ad", simge: "🔍", anaKayit: "gizli-kural-v1", anaSayfa: false,
    dil: () => IC.dil(), t: (k, v) => IC.t(k, v),
    ilerleme, bolumAc, gunlukBaslat, toplamBolum: 1000, albumAraligi: 5,
    bolgeler: TEMA_SIMGE.map((simge, i) => ({ ad: () => li("c.bolgeler", i), simge, renk: TEMA_RENK[i],
      zemin: "linear-gradient(160deg, " + TEMA_RENK[i] + "33, #0f2444 70%)" })),
    bolgeOdul: i => (i % 2 === 1 && i < 16 ? { sus: SUS_ID[(i - 1) / 2] } : null),
    sandik: {},
    album: { setler: [kartSet, parcaSet] },
    rozetler,
    yuvalar: YUVA_ID.map((id, i) => ({ id, ad: () => li("c.yuvalar", i), konum: id })),
    susler: sus,
    bilgiKartlari,
    beceriAgirlik: { mantik: 3, oruntu: 2, sabir: 1 },
    maskot: { ad: "Volt" },
    sesAyari: { oku: () => !!IC.S().ses, yaz: b => { IC.S().ses = !!b; IC.kaydet(); } },
    sesCal,
  };
  CK.kur(KUR);
  Object.assign(IC, {
    kurAyar: KUR,
    kurTest: depo => CK.kur(Object.assign({}, KUR, { depo, baglanti: false, zamanlayici: false })),   // test: bellek deposuyla yeniden kur
    kurGercek: () => CK.kur(Object.assign({}, KUR, { baglanti: false })),
    ol: (ad, v) => { try { return CK.olay(ad, v); } catch (e) { return []; } },
    yenile: () => { try { return CK.yenile(); } catch (e) { return []; } },
    bekle: b => { try { CK.bekle(b); } catch (e) {} },
    ac: (e, s) => { try { return CK.ac(e, s); } catch (x) { return false; } },
    dilDegisti: () => { try { CK.dilDegisti(); } catch (e) {} },
    metin: (k, v) => CK.metin(k, v),
    sesEsle: () => {},
    menuEk(kap, maskotYer) {
      if (kap) ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ogretmen", "sandik"].forEach(e => kap.appendChild(CK.dugme(e, { etiket: true })));
      if (maskotYer) { try { maskotYer.appendChild(CK.maskot(64, "bekle")); } catch (e) {} }
    },
  });
})();
