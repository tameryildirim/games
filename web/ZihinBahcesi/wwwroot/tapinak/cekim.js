"use strict";
// Taş Tapınağı · ortak çekicilik çekirdeğine (/cekicilik/cekicilik.js) bağlantı:
// bölge haritası, yıldız sandığı, albüm (kristaller, eşyalar, sakinler), rozetler, süsler + Kâşif maskotu,
// günün bulmacası/seri, arkadaşa bağlantı, bilgi kartları + mini sorular + beceriler, öğretmen ekranı, mola/erişilebilirlik.
// Kayıt kuralı: çekirdek YALNIZ "tapinak-cekim-v1"e yazar; oyunun ana kaydı ("tapinak-v1") çekirdeğe verilmez, ilerleme salt okunur geçer.
const TP_CK = (() => {
  let hazir = false;
  const IC = () => window.TP_IC;
  const tt = (k, v) => dilT(k, v);
  const BECERI = ["mantik", "planlama", "uzamsal", "oruntu", "sabir"];

  // ---------------------------------------------------------------- bölge sahneleri (10 tema; çekirdek 50 bölgeye döndürür)
  const TEMA = [
    { g: ["#7fc4e8", "#f6e3a8"], tas: "#8a7b5a", vur: "#e8c36a", o: "sutun" },
    { g: ["#3c6a4a", "#a9d08a"], tas: "#5a6e4a", vur: "#8fd45a", o: "yosun" },
    { g: ["#1a1840", "#3a5a8c"], tas: "#2a3050", vur: "#52e0e8", o: "kristal" },
    { g: ["#5a3a10", "#e8b84a"], tas: "#9a7420", vur: "#ffe08a", o: "kemer" },
    { g: ["#3a2a30", "#8a5a50"], tas: "#4a3a3a", vur: "#e8edf5", o: "diken" },
    { g: ["#1c0f12", "#6a2a18"], tas: "#3a2420", vur: "#ffb02e", o: "mesale" },
    { g: ["#2a2250", "#6a4a8c"], tas: "#4a3a6a", vur: "#ffd56a", o: "hazine" },
    { g: ["#5aa6e8", "#d8f0ff"], tas: "#7a8aa0", vur: "#ffffff", o: "yuzen" },
    { g: ["#2a3a5a", "#d88a5a"], tas: "#4a4a5a", vur: "#ffd56a", o: "kule" },
    { g: ["#e85a2a", "#ffd56a"], tas: "#6a4a1a", vur: "#fff3d6", o: "gunes" },
  ];
  function tapinakSahne(i) {
    const T = TEMA[i % 10];
    return (c, w, h, t) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, T.g[0]); g.addColorStop(1, T.g[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const y0 = h * .78, k = w / 300, tas = T.tas;
      const sut = (x, hh, ww) => { c.fillStyle = tas; c.fillRect(x, y0 - hh, ww, hh); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x, y0 - hh, ww * .25, hh); c.fillRect(x - ww * .15, y0 - hh - 4 * k, ww * 1.3, 4 * k); };
      const yildiz = (n, a) => { for (let q = 0; q < n; q++) { const x = (q * 97 % 100) / 100 * w, y = (q * 53 % 50) / 100 * h; c.fillStyle = `rgba(255,255,230,${a + .3 * Math.sin(t * 2 + q)})`; c.fillRect(x, y, 2 * k + 1, 2 * k + 1); } };
      switch (T.o) {
        case "sutun": for (let q = 0; q < 5; q++) sut(w * (.08 + q * .2), h * (.3 + (q % 2) * .1), 16 * k); break;
        case "yosun": for (let q = 0; q < 4; q++) { sut(w * (.12 + q * .25), h * .34, 18 * k); c.fillStyle = T.vur; c.fillRect(w * (.12 + q * .25), y0 - h * .34, 18 * k, 5 * k); for (let v = 0; v < 3; v++) c.fillRect(w * (.12 + q * .25) + v * 6 * k, y0 - h * .34, 2 * k, (10 + v * 6) * k); } break;
        case "kristal": yildiz(18, .5); for (let q = 0; q < 6; q++) { const x = w * (.08 + q * .16), hh = h * (.16 + (q * 37 % 20) / 100), s = Math.sin(t * 2 + q) * .15 + .85; c.fillStyle = T.vur; c.globalAlpha = .55 * s; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 8 * k, y0 - hh); c.lineTo(x + 16 * k, y0); c.fill(); c.globalAlpha = 1; } break;
        case "kemer": for (let q = 0; q < 3; q++) { const x = w * (.1 + q * .3); c.fillStyle = tas; c.fillRect(x, y0 - h * .34, 14 * k, h * .34); c.fillRect(x + 62 * k, y0 - h * .34, 14 * k, h * .34); c.beginPath(); c.arc(x + 38 * k, y0 - h * .34, 38 * k, Math.PI, 0); c.lineTo(x + 62 * k, y0 - h * .34); c.arc(x + 38 * k, y0 - h * .34, 24 * k, 0, Math.PI, true); c.fill(); } break;
        case "diken": for (let q = 0; q < 14; q++) { const x = q * w / 13; c.fillStyle = T.vur; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 7 * k, y0 - (22 + (q % 3) * 8) * k); c.lineTo(x + 14 * k, y0); c.fill(); } sut(w * .1, h * .3, 16 * k); sut(w * .84, h * .3, 16 * k); break;
        case "mesale": for (let q = 0; q < 3; q++) { const x = w * (.2 + q * .3); sut(x, h * .26, 12 * k); const f = Math.sin(t * 9 + q * 2) * 2 * k; c.fillStyle = "rgba(255,176,46,.35)"; c.beginPath(); c.arc(x + 6 * k, y0 - h * .3, 22 * k, 0, 7); c.fill(); c.fillStyle = T.vur; c.fillRect(x + 2 * k, y0 - h * .3 - 12 * k + f, 8 * k, 12 * k); c.fillStyle = "#fff0a0"; c.fillRect(x + 4 * k, y0 - h * .3 - 7 * k + f, 4 * k, 7 * k); } break;
        case "hazine": yildiz(12, .4); for (let q = 0; q < 6; q++) { const x = w * (.1 + q * .15), y = y0 - (q % 3) * 8 * k; c.fillStyle = "#8a5a1a"; c.fillRect(x, y - 14 * k, 22 * k, 14 * k); c.fillStyle = T.vur; c.fillRect(x, y - 14 * k, 22 * k, 3 * k); c.fillRect(x + 9 * k, y - 10 * k, 4 * k, 5 * k); } break;
        case "yuzen": for (let q = 0; q < 5; q++) { const x = w * (.05 + q * .2) + Math.sin(t + q) * 6 * k, y = h * (.25 + (q * 29 % 40) / 100) + Math.cos(t * 1.3 + q) * 4 * k; c.fillStyle = tas; c.fillRect(x, y, 34 * k, 8 * k); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x, y, 34 * k, 2 * k); } break;
        case "kule": yildiz(10, .35); c.fillStyle = tas; c.fillRect(w * .42, y0 - h * .55, 40 * k, h * .55); c.fillRect(w * .4, y0 - h * .58, 44 * k, 7 * k); for (let q = 0; q < 3; q++) { c.fillStyle = T.vur; c.fillRect(w * .5, y0 - h * (.15 + q * .14), 6 * k, 10 * k); } break;
        default: { const r = 26 * k + Math.sin(t) * 2 * k; c.fillStyle = "rgba(255,243,214,.35)"; c.beginPath(); c.arc(w * .5, y0 - h * .22, r * 1.8, 0, 7); c.fill(); c.fillStyle = T.vur; c.beginPath(); c.arc(w * .5, y0 - h * .22, r, 0, 7); c.fill(); sut(w * .12, h * .3, 18 * k); sut(w * .8, h * .3, 18 * k); }
      }
      c.fillStyle = tas; c.fillRect(0, y0, w, h - y0); c.fillStyle = "rgba(0,0,0,.25)"; for (let q = 0; q < 8; q++) c.fillRect(q * w / 7, y0 + 2, 2 * k, h - y0);
    };
  }

  // ---------------------------------------------------------------- Kâşif maskotu
  function kasifCiz(c, w, h, d) {
    const s = Math.min(w, h), x0 = (w - s) / 2, y0 = (h - s) / 2, u = s / 20, ifade = d && d.ifade, t = (d && d.t) || 0;
    const r = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x0 + x * u, y0 + y * u, a * u, b * u); };
    const z = ifade === "mutlu" || ifade === "kutla" ? Math.abs(Math.sin(t * 6)) * .6 : Math.sin(t * 2) * .25;
    c.save(); c.translate(0, -z * u);
    r(6, 11, 8, 7, "#6a9f3b"); r(6, 11, 8, 1, "#8bc15a"); r(6, 14, 8, 1, "#5a3a1a"); r(5, 12, 1, 4, "#f2c08a"); r(14, 12, 1, 4, "#f2c08a"); r(7, 18, 2, 2, "#5a3a1a"); r(11, 18, 2, 2, "#5a3a1a");
    r(6, 5, 8, 6, "#f2c08a"); r(5, 3, 10, 4, "#e8a02a"); r(5, 3, 10, 1, "#ffd56a"); r(6, 7, 8, 1, "#b87a1a");
    r(7, 8, 3, 2, "#9fe8ff"); r(10, 8, 3, 2, "#9fe8ff"); r(7, 8, 1, 1, "#fff"); r(10, 8, 1, 1, "#fff");
    if (ifade === "mutlu" || ifade === "kutla") r(8, 10, 4, 1, "#a8402a"); else r(9, 10, 2, 1, "#a8402a");
    const sus = d && d.susler;
    if (sus && sus.sapka === "s2") { r(6, 2, 8, 2, "#ffd56a"); r(6, 0, 1, 2, "#ffd56a"); r(9, 0, 2, 2, "#ffd56a"); r(13, 0, 1, 2, "#ffd56a"); }
    if (sus && sus.boyun === "s3") r(6, 11, 8, 1, "#d8344a");
    c.restore();
  }

  // ---------------------------------------------------------------- albüm: emoji öğeler
  const set = (id, simge, adK, ilk) => ({ id, ad: () => tt(adK), simge, ogeler: Array.from({ length: 6 }, (_, i) => ({ id: id + (i + 1), ad: () => tt("o" + (ilk + i)), emoji: ({ kristal: ["🔴", "🔵", "🟢", "🟣", "🟠", "⚪"], esya: ["🏺", "🔥", "🗺️", "🗝️", "🧭", "📜"], yaratik: ["🪲", "🦇", "🐍", "🦂", "🦉", "🦎"] })[id][i] })) });

  // ---------------------------------------------------------------- bilgi kartları
  const KART = [["kr", "kristal", "💎", "uzamsal", 1], ["ko", "kol", "🕹️", "mantik", 0], ["hr", "hareketli", "🛗", "planlama", 2], ["di", "diken", "🔺", "sabir", 1], ["de", "devriye", "🪲", "oruntu", 0], ["bl", "blok", "🧱", "uzamsal", 1]];
  const kartlar = () => KART.map(([p, mek, simge, beceri, dogru]) => ({
    id: p, mekanik: mek, simge, beceri,
    baslik: () => tt(p + ".b"), metin: () => tt(p + ".m"), hayat: () => tt(p + ".h"),
    soru: { metin: () => tt(p + ".q"), secenekler: [() => tt(p + ".s1"), () => tt(p + ".s2"), () => tt(p + ".s3")], dogru },
  }));

  // ---------------------------------------------------------------- olaylar
  function bitti(kazandi, L, kip, bilgi, E, ekKaydet) {
    if (!hazir) return;
    const sayac = (ad, n) => { if (n > 0) try { Cekicilik.olay(ad, { miktar: n }); } catch (e) {} };
    sayac("kristal", L.topKr || 0); sayac("ez", L.ezSay || 0); sayac("kol", L.kolSay || 0);
    if (!kazandi) { try { Cekicilik.olay("tekrar", {}); } catch (e) {} return; }
    const veri = { no: L.n, yildiz: L.yildiz || 1, ipucu: 0, hamle: 0, sure: Math.round(L.sure) };
    if (kip === "gunluk" && bilgi && bilgi.anahtar) veri.gunluk = bilgi.anahtar;
    if (kip === "misafir") veri.misafir = true;
    try { Cekicilik.olay("bolumBitti", veri); } catch (e) {}
    if (kip === "normal" || kip === "tekrar") {
      const l = ["kristal"]; for (const m of ["kol", "hareketli", "diken", "devriye", "blok"]) if (L.mek.has(m) && L.b.acik.includes(m)) l.push(m);
      l.forEach(id => { try { Cekicilik.olay("mekanik", { id }); } catch (e) {} });
    }
  }

  function kur() {
    const ic = IC();
    if (!ic || typeof Cekicilik === "undefined") return;
    Cekicilik.kur({
      oyun: "tapinak", ad: "ad", simge: "💎", anaKayit: "tapinak-v1", anaSayfa: false,
      dil: () => DIL_KOD, t: (k, v) => dilT(k, v),
      ilerleme: () => { const S = ic.S(), ym = {}; let top = 0; for (const k of Object.keys(S.yildiz)) { ym[k] = S.yildiz[k]; top += S.yildiz[k]; } return { seviye: Math.min(S.max, 1000), yildizlar: ym, toplamYildiz: top }; },
      bolumAc: (no, o) => { o = o || {}; try { Cekicilik.kapat(); } catch (e) {} ic.oyna(no, o.misafir ? "misafir" : "normal"); },
      gunlukBaslat: b => { if (!b || !b.anahtar) return; try { Cekicilik.kapat(); } catch (e) {} ic.oyna(b.no, "gunluk", b); },
      toplamBolum: 1000,
      bolgeler: Array.from({ length: 10 }, (_, i) => ({ ad: () => tt("tema" + (i + 1)), simge: ["🏛️", "🌿", "💎", "🟡", "🔺", "🔥", "💰", "☁️", "🗼", "☀️"][i], renk: TEMA[i].vur, zemin: "linear-gradient(180deg," + TEMA[i].g.join(",") + ")", sahne: tapinakSahne(i) })),
      album: { setler: [set("kristal", "💎", "setKristal", 1), set("esya", "🏺", "setEsya", 7), set("yaratik", "🪲", "setYaratik", 13)] },
      rozetler: [
        { id: "kristal", simge: "💎", ad: () => tt("rzKristal"), aciklama: () => tt("rzKristalA", { n: 100 }), sayac: "kristal", hedef: 100 },
        { id: "ez", simge: "🪲", ad: () => tt("rzEz"), aciklama: () => tt("rzEzA", { n: 25 }), sayac: "ez", hedef: 25 },
        { id: "kol", simge: "🕹️", ad: () => tt("rzKol"), aciklama: () => tt("rzKolA", { n: 20 }), sayac: "kol", hedef: 20 },
      ],
      yuvalar: [{ id: "sapka", ad: () => tt("yvSapka"), konum: "bas" }, { id: "boyun", ad: () => tt("yvBoyun"), konum: "boyun" }, { id: "el", ad: () => tt("yvEl"), konum: "el" }],
      susler: [
        { id: "s1", yuva: "sapka", ad: () => tt("s1"), emoji: "🤠", fiyat: 6 }, { id: "s2", yuva: "sapka", ad: () => tt("s2"), emoji: "👑", fiyat: 30 },
        { id: "s3", yuva: "boyun", ad: () => tt("s3"), emoji: "🧣", fiyat: 10 }, { id: "s4", yuva: "boyun", ad: () => tt("s4"), emoji: "📿", fiyat: 20 },
        { id: "s5", yuva: "el", ad: () => tt("s5"), emoji: "🔥", fiyat: 8 }, { id: "s6", yuva: "el", ad: () => tt("s6"), emoji: "🔮", fiyat: 25 },
      ],
      susDegisti: o => ic.susAyarla(o),
      bilgiKartlari: kartlar(), beceriler: BECERI, beceriAgirlik: { uzamsal: 2, planlama: 1, sabir: 1 },
      maskot: { ad: () => tt("kasif"), ciz: kasifCiz },
      sesAyari: { oku: () => ic.S().ses !== false, yaz: b => { ic.S().ses = !!b; try { localStorage.setItem("tapinak-v1", JSON.stringify(ic.S())); } catch (e) {} } },
    });
    hazir = true;
    try { ic.susAyarla(Cekicilik.susTakililar()); } catch (e) {}
  }

  function menuDugmeleri(kap) {
    if (!hazir || !kap) return;
    ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ogretmen"].forEach(e => { try { kap.appendChild(Cekicilik.dugme(e, { etiket: true, sinif: "ck-tp-dugme" })); } catch (x) {} });
  }
  function dilDegisti() { try { if (hazir) Cekicilik.dilDegisti(); } catch (e) {} }

  return { kur, bitti, menuDugmeleri, dilDegisti, kasifCiz, get hazir() { return hazir; } };
})();
window.TP_CK = TP_CK;
