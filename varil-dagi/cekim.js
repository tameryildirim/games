"use strict";
// Varil Dağı · çekicilik çekirdeği bağlaması (/cekicilik/cekicilik.js). Ortak çekirdek; burada yalnız bu oyunun içeriği tanımlanır.
// Kayıt kuralı: çekirdek yalnız "varil-dagi-cekim-v1" anahtarına yazar; ana kayıt "varil-dagi-v1" çekirdeğe asla açılmaz (anaKayit).
// 100 ekran = 10 dünya; çekirdeğin bölge boyu 20 olduğundan 5 bölge, her biri iki dünyayı kapsar.
// Metinler dil/<kod>.js içinde (16 dil); buradaki işlevler etkin dile göre her çağrıda okur.
function VDCekim(api) {
  const CK = typeof Cekicilik !== "undefined" ? Cekicilik : window.Cekicilik;
  if (!CK) return null;
  const { t, ta, TEMA } = api;
  const dz = (i) => ta("dunya")[i] || "";

  // ---- bölgeler (2 dünya) ----
  const BOLGE_SIMGE = ["🏗️", "⚙️", "🛢️", "🪜", "🏔️"];
  function bolgeSahnesi(i) {   // harita kartının canlı küçük sahnesi: gökyüzü, iki kiriş, yuvarlanan varil
    const T = TEMA[2 * i + 1];
    return (c, w, h, tm) => {
      const g = c.createLinearGradient(0, 0, 0, h); T.gok.forEach((k, j) => g.addColorStop(j / (T.gok.length - 1), k));
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = T.bina; const s = h / 60;
      for (let k = 0; k < 6; k++) { const bw = (7 + (k * 5) % 7) * s, bh = (14 + (k * 11) % 20) * s; c.fillRect(k * w / 6 + 2 * s, h - bh, bw, bh); }
      c.fillStyle = T.pencere; for (let k = 0; k < 6; k++) c.fillRect(k * w / 6 + 4 * s, h - (10 + (k * 7) % 12) * s, 1.5 * s, 1.5 * s);
      const kiris = (y, a) => { c.fillStyle = T.kiris[0]; c.fillRect(0, y + a, w, 2.5 * s); c.fillStyle = T.kiris[2]; c.fillRect(0, y + a + 2.5 * s, w, 1.5 * s); };
      kiris(h * .42, 0); kiris(h * .8, 0);
      c.save(); c.scale(s, s);
      const x = ((tm || 0) * 26 + i * 40) % (w / s + 20) - 10;
      api.varilCiz(c, { x, y: h * .42 / s, rot: (tm || 0) * 7, dir: 1, f: 0 });
      api.varilCiz(c, { x: (w / s) - x, y: h * .8 / s, rot: -(tm || 0) * 7, dir: -1, f: 0 });
      c.restore();
    };
  }
  const BOLGE_ODUL = ["vd-atki-k", "vd-gozluk", "vd-silindir", "vd-atki-m", "vd-tac"];
  const bolgeler = Array.from({ length: 5 }, (_, i) => ({
    ad: () => dz(2 * i) + " · " + dz(2 * i + 1), simge: BOLGE_SIMGE[i], renk: TEMA[2 * i + 1].merd[0],
    zemin: "linear-gradient(180deg, " + TEMA[2 * i + 1].gok.join(", ") + ")", sahne: bolgeSahnesi(i), odul: { sus: BOLGE_ODUL[i] },
  }));

  // ---- albüm: 3 set × 6 parça ----
  const SET_SIMGE = ["🛢️", "🔨", "🐱"];
  const OGE_EMOJI = ["🪵", "⚙️", "🥇", "🧊", "🔥", "🌸", "🔨", "⛑️", "🪜", "🪛", "🏗️", "🧱", "🐱", "🐻", "🐦", "⭐", "☁️", "🏔️"];
  const SET_ODUL = ["vd-gozluk", "vd-atki-m", "vd-tac"];
  const setler = [0, 1, 2].map(s => ({
    id: "vd-set" + s, ad: () => ta("setAd")[s], simge: SET_SIMGE[s], odul: { sus: SET_ODUL[s] },
    ogeler: [0, 1, 2, 3, 4, 5].map(j => ({ id: "vd-o" + (s * 6 + j), emoji: OGE_EMOJI[s * 6 + j], ad: () => ta("oge")[s * 6 + j] })),
  }));

  // ---- süsler (yıldızla açılır; para yok) ----
  const yuvalar = [{ id: "bas", ad: () => ta("yuva")[0], konum: "bas" }, { id: "yuz", ad: () => ta("yuva")[1], konum: "yuz" }, { id: "boyun", ad: () => ta("yuva")[2], konum: "boyun" }];
  const SUS = [["vd-tac", "bas", "👑", 12], ["vd-silindir", "bas", "🎩", 6], ["vd-kask", "bas", "⛑️", 3], ["vd-gozluk", "yuz", "🕶️", 4], ["vd-koruma", "yuz", "🥽", 8], ["vd-atki-k", "boyun", "🧣", 2], ["vd-atki-m", "boyun", "🧣", 5], ["vd-atki-y", "boyun", "🧣", 9]];
  const SUS_AD = { "vd-tac": 0, "vd-silindir": 1, "vd-kask": 2, "vd-gozluk": 3, "vd-koruma": 4, "vd-atki-k": 5, "vd-atki-m": 6, "vd-atki-y": 7 };
  const susler = SUS.map(([id, yuva, emoji, fiyat]) => ({ id, yuva, emoji, fiyat, ad: () => ta("sus")[SUS_AD[id]] }));
  const SANDIK_ODUL = ["vd-kask", "vd-koruma", "vd-atki-y"];

  // ---- rozetler (varsayılan 18 + oyuna özgü 7) ----
  const R = (id, simge, sayac, hedef, anahtar) => ({ id: "vd-" + id, simge, sayac, hedef, ad: () => t(anahtar, { n: hedef }) });
  const rozetler = [
    R("as100", "🛢️", "varilAsildi", 100, "rAs"), R("as1000", "🎖️", "varilAsildi", 1000, "rAs"),
    R("kir25", "🔨", "cekicKirildi", 25, "rKir"), R("kir200", "💥", "cekicKirildi", 200, "rKir"),
    R("kusur5", "🛡️", "kusursuz", 5, "rKusur"), R("kusur50", "🏅", "kusursuz", 50, "rKusur"),
    R("zirve", "🏔️", "zirve", 1, "rZirve"),
  ];

  // ---- bilgi kartları: 8 kart, ilk kez karşılaşılan mekanikte açılır; her cevap sırası dile bağlı değil ----
  const KART = [["temel", "🪂", "uzamsal", [0, 1, 2]], ["varil", "🛢️", "oruntu", [1, 0, 2]], ["merdiven", "🪜", "planlama", [2, 0, 1]], ["cekic", "⛑️", "planlama", [1, 2, 0]],
    ["ates", "🔥", "sabir", [0, 2, 1]], ["konveyor", "⚙️", "oruntu", [2, 1, 0]], ["buz", "🧊", "uzamsal", [1, 0, 2]], ["bosluk", "📏", "uzamsal", [2, 0, 1]]];
  const bilgiKartlari = KART.map(([mekanik, simge, beceri, sira], i) => ({
    id: "vd-k-" + mekanik, mekanik, simge, beceri,
    baslik: () => ta("kart")[i][0], metin: () => ta("kart")[i][1], hayat: () => ta("kart")[i][2],
    soru: { metin: () => ta("kart")[i][3], secenekler: sira.map(o => () => ta("kart")[i][4][o]), dogru: sira.indexOf(0) },
  }));

  // ---- maskot: kahraman "Baret" (oyundaki piksel kahraman, takılı süslerle) ----
  const maskot = {
    ad: () => t("maskotAd"),
    ciz: (c, w, h, d) => {
      d = d || {}; const ifade = d.ifade || "bekle", s = Math.min(w, h) / 34;
      c.save(); c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(w / 2, h * .9, w * .22, h * .04, 0, 0, 7); c.fill();
      c.translate(w / 2, h * .88); c.scale(s, s);
      const tt = d.t || 0, P = { x: 0, y: 0, face: ifade === "uzgun" ? -1 : 1, step: tt * 2, climb: null, hammer: ifade === "kutla" ? 1 : 0, dead: false, dt: 0, inv: 0, f: ifade === "saskin" ? -1 : 0, vx: 0, vy: 0 };
      api.gecici(null, P, tt, () => api.kahramanCiz(c));
      c.restore();
    },
  };

  const odulTurleri = {};
  const sesCal = tur => { try { api.sfx(tur); } catch (e) {} };

  CK.kur({
    oyun: "varil-dagi", ad: "ad", simge: "🛢️", anaKayit: "varil-dagi-v1", anaSayfa: false,   // oyunun kendi 🏠 düğmesi var
    dil: () => api.dilKodu(), t: (k, v) => t(k, v),
    ilerleme: () => ({ seviye: Math.min(api.S().max, 100), yildizlar: api.S().yildiz, toplamYildiz: api.toplamYildiz() }),
    odul: () => {}, odulTurleri,
    bolumAc: api.bolumAc, gunlukBaslat: api.gunlukBaslat,
    toplamBolum: 100, albumAraligi: 5,
    bolgeler, sandik: { odul: i => (SANDIK_ODUL[i] ? { sus: SANDIK_ODUL[i] } : null) },
    album: { setler }, rozetler, varsayilanRozetler: true,
    yuvalar, susler, susDegisti: tak => api.setSus({ bas: tak.bas && tak.bas.id, yuz: tak.yuz && tak.yuz.id, boyun: tak.boyun && tak.boyun.id }),
    bilgiKartlari,
    beceriler: ["uzamsal", "planlama", "oruntu", "sabir", { id: "refleks", ad: () => t("refleks"), simge: "⚡" }],
    beceriPuani: (ad, v) => {
      if (ad === "bolumBitti") { const y = v.yildiz; return { refleks: 1 + 1.5 * y, uzamsal: 1 + .5 * y, planlama: y >= 2 ? 1 + y : 1, oruntu: .5 + .5 * y }; }
      if (ad === "tekrar") return { sabir: 1 };
      if (ad === "kartDogru") return v.beceri ? { [v.beceri]: 3 } : {};
      if (ad === "varilAsildi") return { refleks: Math.min(6, (v.miktar || 1) * .05) };
      return {};
    },
    maskot, sesAyari: api.ses, sesCal,
  });
  api.setSus(Object.fromEntries(Object.entries(CK.susTakililar()).map(([k, s]) => [k, s.id])));   // açılışta takılı süsler (yalnız görünüm)
  return CK;
}
