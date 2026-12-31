"use strict";
// Dedektif Zinciri · ortak çekicilik çekirdeğine bağlantı (/cekicilik/cekicilik.js).
// Kurallar: ana kayıt (dedektif-zinciri-v1) çekirdek tarafından ASLA yazılmaz; çekirdeğin verisi "dedektif-zinciri-cekim-v1" anahtarındadır.
// Oyun kaydı yalnız ilerleme() ile okunur. Seri sayacı tek: oyunun kendi serisi (çekirdeğin günlük/seri ekranı kullanılmaz).
const dzCekim = (() => {
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!C) return null;
  let H = null;   // game.js'in verdiği bağlam: { S, lang, t, kaydet, bolumAc, ses, az }

  // "ck.kart.A.b" gibi yollar DIL[lang] içinde (yoksa en) çözülür; diğer anahtarlar oyunun t'sine gider.
  function yol(k, v) {
    const bul = d => { let a = d; for (const p of k.split(".")) { a = a == null ? a : a[p]; } return a; };
    let s = bul(DIL[H.lang()]); if (s == null) s = bul(DIL.en);
    if (typeof s !== "string") return null;
    if (v) for (const q in v) s = s.split("{" + q + "}").join(v[q]);
    return s;
  }
  const ck = (k, v) => { const s = yol(k, v); return s == null ? k : s; };
  const cTs = (k, v) => (/^ck\./.test(k) ? yol(k, v) : H.t(k, v));

  const MEK = ["liman", "otel", "tiyatro", "muze", "tren", "konak", "hastane", "kabare", "rasat", "gemi", "carsi", "gazete"];
  const MEK_E = { liman: "⚓", otel: "🏨", tiyatro: "🎭", muze: "🏛️", tren: "🚂", konak: "🏰", hastane: "🏥", kabare: "🎷", rasat: "🔭", gemi: "🚢", carsi: "🏮", gazete: "📰" };
  const KAN = ["sigara", "gozluk", "sapka", "atki", "telefon", "saat", "anahtar", "defter"];
  const KAN_E = { sigara: "🚬", gozluk: "👓", sapka: "🎩", atki: "🧣", telefon: "☎️", saat: "⏰", anahtar: "🗝️", defter: "📒" };

  // ---------------- bölge sahneleri (3 sezon)
  const TEMA = [
    { ust: "#0a1426", alt: "#244570", renk: "#6fa8e8", zemin: "#101c33", simge: "🌫️" },
    { ust: "#14081c", alt: "#481e34", renk: "#c06aa8", zemin: "#241028", simge: "🔷" },
    { ust: "#08140f", alt: "#1d3e2e", renk: "#6fd0a0", zemin: "#0e2018", simge: "⚓" }
  ];
  function sahne(i) {
    return (c, w, h, t) => {
      const T = TEMA[i], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, T.ust); g.addColorStop(1, T.alt); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 14; k++) { const x = (k * 53 + i * 17) % w, y = (k * 29 + i * 11) % (h * .5); c.fillRect(x, y, 2, 2); }
      c.fillStyle = "rgba(255,240,200,.85)"; c.beginPath(); c.arc(w * (.2 + .25 * i), h * .22, Math.min(w, h) * .07, 0, 6.3); c.fill();
      c.fillStyle = "rgba(0,0,0,.55)"; for (let k = 0; k < 9; k++) { const bw = w / 9, bh = h * (.18 + ((k * 37 + i * 13) % 30) / 100); c.fillRect(k * bw, h - bh, bw - 2, bh); }
      if (i === 0) { c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(0, h * .62 + Math.sin((t || 0) * .8) * 3, w, h * .1); }
    };
  }

  function kur(ctx) {
    H = ctx;
    const S = () => H.S();
    const ilerleme = () => {
      const s = S(), y = {}; let T = 0;
      for (let no = 1; no <= s.cozulen; no++) { const q = s.hik[no] ? s.hik[no].y : 1; y[no] = q; T += q; }
      Object.keys(s.yan).forEach(k => { T += s.yan[k].y; });
      return { seviye: Math.min(61, s.cozulen + 1), yildizlar: y, toplamYildiz: T };
    };
    const bolgeler = [0, 1, 2].map(i => ({ ad: "ck.tema" + i, simge: TEMA[i].simge, renk: TEMA[i].renk, zemin: TEMA[i].zemin, sahne: sahne(i), odul: { tur: "ipucu", miktar: 2 } }));
    const mozOge = Array.from({ length: 12 }, (_, i) => ({ id: "moz" + (i + 1), emoji: "🧩", ad: () => ck("ck.mozParca", { n: i + 1 }) }));
    const setler = [
      { id: "moz", ad: "ck.setA", simge: "🧩", odul: { tur: "ipucu", miktar: 2 }, ogeler: mozOge },
      { id: "mek", ad: "ck.setB", simge: "🗺️", odul: { tur: "ipucu", miktar: 2 }, ogeler: MEK.map(k => ({ id: "mek-" + k, emoji: MEK_E[k], ad: "ck.mek." + k })) },
      { id: "kan", ad: "ck.setC", simge: "🧰", odul: { tur: "ipucu", miktar: 2 }, ogeler: KAN.map(k => ({ id: "kan-" + k, emoji: KAN_E[k], ad: "ck.kan." + k })) }
    ];
    // oyunun 15 rozeti çekirdek rozet ekranına aktarılır (çift sistem yok); kazanım oyunun kendi kaydından okunur
    const rozetler = DZP.ROZETLER.map(id => ({ id: "dz-" + id, simge: ROZ_E[id] || "🏅", ad: () => DZK.dget(H.lang(), "rozet", id)[0], aciklama: () => DZK.dget(H.lang(), "rozet", id)[1], kosul: () => !!S().rozet[id] }))
      .concat([["bolum10", "🎒", "bolum", 10], ["bolum30", "🏅", "bolum", 30], ["bolge1", "🗺️", "bolge", 1], ["bolge3", "🏰", "bolge", 3], ["sandik1", "🎁", "sandik", 1], ["set1", "📔", "set", 1], ["kart3", "💡", "kart", 3], ["uc10", "⭐", "ucYildiz", 10]].map(a => ({ id: "ck-" + a[0], simge: a[1], sayac: a[2], hedef: a[3] })));
    const kartDef = [["A", "A", "🧠", "mantik"], ["B", "B", "🗂️", "planlama"], ["C", "C", "⏱️", "oruntu"], ["celiski", null, "⚡", "mantik"], ["eleme", null, "✂️", "planlama"], ["defter", null, "📒", "planlama"], ["delil", null, "🔎", "oruntu"], ["kontrol", null, "✅", "mantik"], ["sabir", null, "🐢", "sabir"]];
    const DOGRU = { A: 1, B: 2, C: 0, celiski: 1, eleme: 1, defter: 0, delil: 1, kontrol: 1, sabir: 1 };
    const bilgiKartlari = kartDef.map(k => ({ id: "kart-" + k[0], mekanik: k[1] || undefined, simge: k[2], baslik: "ck.kart." + k[0] + ".b", metin: "ck.kart." + k[0] + ".m", beceri: k[3],
      soru: { metin: "ck.kart." + k[0] + ".q", secenekler: [0, 1, 2].map(i => "ck.kart." + k[0] + ".o." + i), dogru: DOGRU[k[0]] } }));
    const susler = [["fotr", "sapka", "🎩", 6], ["kasket", "sapka", "🧢", 8], ["gozluk", "gozluk", "👓", 10], ["atki", "atki", "🧣", 12], ["buyutec", "el", "🔍", 15], ["defter", "el", "📒", 18]]
      .map(a => ({ id: "s-" + a[0], yuva: a[1], ad: "ck.sus." + a[0], emoji: a[2], fiyat: a[3] }));
    C.kur({
      oyun: "dedektif-zinciri", ad: () => H.t("ad"), simge: "🕵️", dil: () => H.lang(), t: cTs, anaKayit: "dedektif-zinciri-v1",
      ilerleme, toplamBolum: 60, anaSayfa: false, varsayilanRozetler: false, baglanti: true,
      odulTurleri: { ipucu: { simge: "💡", ad: () => H.t("ipucuBtn") } },
      odul: (tur, miktar) => { if (tur === "ipucu") { S().ipB = Math.min(99, (S().ipB || 0) + (miktar || 1)); H.kaydet(); } },
      bolumAc: (no, o) => H.bolumAc(no, o),
      bolgeler, sandik: { esikler: [8, 20, 40, 70, 110, 160], odul: () => ({ tur: "ipucu", miktar: 1 }) },
      album: { setler }, rozetler,
      yuvalar: [{ id: "sapka", ad: "ck.yuvaSapka", konum: "bas" }, { id: "gozluk", ad: "ck.yuvaGozluk", konum: "yuz" }, { id: "atki", ad: "ck.yuvaAtki", konum: "boyun" }, { id: "el", ad: "ck.yuvaEl", konum: "el" }],
      susler, bilgiKartlari, beceriler: ["mantik", "planlama", "oruntu", "sabir"], beceriAgirlik: { mantik: 2, planlama: 1, oruntu: 1 },
      sesAyari: { oku: () => !!S().ses, yaz: b => { S().ses = !!b; H.kaydet(); } },
      sesCal: tur => { if (H.ses) H.ses(tur); },
      ayarDegisti: (ad, d) => { if (ad === "azHareket" && H.az) H.az(d); }
    });
    return true;
  }
  const ROZ_E = { ilk: "🔎", seri3: "🔥", seri7: "🚀", seri14: "⚡", seri30: "👑", temiz: "💎", ipucusuz5: "🧠", hizli: "⏱️", s1: "🌫️", s2: "🔷", s3: "⚓", yan10: "🗂️", arsiv5: "📚", yarim: "🧩", uc: "🎯" };

  // ---------------- olaylar (oyun kaydı yazıldıktan SONRA çağrılır)
  function bitti(o) {
    if (!H) return;
    if (o.tip === "h" && o.res.ilkKez) {
      C.olay("bolumBitti", { no: o.no, yildiz: o.res.y, ipucu: o.ipucu, hamle: o.yanlis, sure: Math.round(o.sure) });
      if (o.no % 5 === 0) C.albumVer("moz" + o.no / 5);
      C.albumVer("mek-" + o.cs.yer);
      kanit(o.cs);
    } else if (o.tip === "y" && o.res.ilkKez) { C.olay("yan", {}); C.albumVer("kan-defter"); kanit(o.cs); }
    else C.olay("tekrar", {});
  }
  function kanit(cs) {
    if (cs.g === "A") cs.ev.forEach(e => C.albumVer("kan-" + KAN[e.a]));
    else if (cs.g === "C") { C.albumVer("kan-telefon"); C.albumVer("kan-saat"); }
    else if (cs.g === "B") C.albumVer("kan-anahtar");
  }
  const mekanik = g => { if (H) C.olay("mekanik", { id: g }); };
  const ipucu = () => { if (H) C.olay("ipucu", {}); };
  const ac = e => { if (H) C.ac(e); };
  const dugme = e => C.dugme(e, { etiket: true });
  const dilDegisti = () => { if (H) C.dilDegisti(); };
  const paylas = no => C.bolumPaylas(no);
  return { kur, bitti, mekanik, ipucu, ac, dugme, dilDegisti, paylas, C };
})();
