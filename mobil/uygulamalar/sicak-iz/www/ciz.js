"use strict";
// Sıcak İz · SAF çizim yardımcıları (DOM yok): birim ızgara → piksel yerleşimi, yön tuşu komşusu, uzaklık renk/desen tabloları, SVG parçaları.
// game.js ve ogretici.js bunu kullanır; Node'da da koşar (test).
(function (kok) {
  const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
  const PAY = 30, ADIM_NORMAL = 74, ADIM_SIKI = 60, ADIM_UST = 120;
  // 0 altın, 1 kırmızı, 2 turuncu, 3 sarı, 4+ mavi; renk körü paleti (Okabe–Ito) mavi-turuncu eksenindedir
  const UZAKLIK_RENK = ["#fbbf24", "#ef4444", "#f97316", "#fde047", "#60a5fa"];
  const UZAKLIK_RENK_KORU = ["#f0e442", "#d55e00", "#e69f00", "#56b4e9", "#0072b2"];
  const UZAKLIK_YAZI = ["#3b2a00", "#ffffff", "#2b1400", "#3a3000", "#06203f"];
  const UZAKLIK_YAZI_KORU = ["#2b2a00", "#ffffff", "#2b1a00", "#04263a", "#ffffff"];
  const uzaklikSinif = d => "u" + sinirla(Math.floor(Number(d) || 0), 0, 4);

  // ağ (birim koordinat) → piksel. Dikey: 4 sütun × sat satır. Yatay: eksenler yer değiştirir (sat sütun × 4 satır).
  function yerlesim(ag, gen, yuk, sec) {
    const yatay = !!(sec && sec.yatay), pay = sec && sec.pay != null ? sec.pay : PAY, kom = !!(sec && sec.kompakt);   // kompakt: sonuç / bilgi kartı açıkken tahta kaydırmadan sığsın (dokunma hedefi küçülebilir)
    const sut = yatay ? ag.sat : 4, satir = yatay ? 4 : ag.sat;
    let ax = (gen - 2 * pay) / Math.max(1, sut - 1), ay = (yuk - 2 * pay) / Math.max(1, satir - 1);
    ax = Math.min(ADIM_UST, ax); ay = Math.min(ADIM_UST, ay);
    let sigdi = "tam", icYuk = yuk;
    if (Math.min(ax, ay) < ADIM_NORMAL) sigdi = "siki";
    const sikiMin = kom ? 30 : ADIM_SIKI;
    if (ay < sikiMin) { sigdi = "kaydir"; ay = sikiMin; icYuk = 2 * pay + (satir - 1) * ay; }   // yalnız tahta alanı dikey kayar
    if (ax < 20) ax = 20;
    const adim = Math.min(ax, ay), r = kom ? sinirla(adim * .3, 12, 18) : sinirla(adim * .27, 15, 24), vurus = kom ? Math.max(14, r + 3) : Math.max(22, r + 4);
    const hedef = kom ? Math.round(sinirla(adim * .8, 26, 44)) : adim >= ADIM_NORMAL ? 44 : sinirla(adim * .6, 36, 44);
    const x0 = (gen - (sut - 1) * ax) / 2, y0 = (icYuk - (satir - 1) * ay) / 2;
    const dug = ag.dug.map(d => { const ux = yatay ? d.y : d.x, uy = yatay ? d.x : d.y; return { x: Math.round((x0 + ux * ax) * 10) / 10, y: Math.round((y0 + uy * ay) * 10) / 10 }; });
    return { dug, r: Math.round(r * 10) / 10, vurus, hedef: Math.round(hedef), adim, adimX: ax, adimY: ay, sigdi, gen, yuk: icYuk, yatay, kompakt: kom };
  }
  // ok tuşu: o yöndeki en yakın düğüm (ana eksende ileride olanlar içinde; çapraz sapma cezalı)
  function yonKomsu(yer, i, yon) {
    const p = yer.dug[i]; if (!p) return -1;
    let en = -1, es = Infinity;
    for (let j = 0; j < yer.dug.length; j++) {
      if (j === i) continue;
      const q = yer.dug[j], dx = q.x - p.x, dy = q.y - p.y;
      const ana = yon === "sag" ? dx : yon === "sol" ? -dx : yon === "alt" ? dy : -dy, yan = Math.abs(yon === "sag" || yon === "sol" ? dy : dx);
      if (ana <= 1) continue;
      const s = ana + 2.2 * yan;
      if (s < es) { es = s; en = j; }
    }
    return en;
  }
  const en1 = (yer, p) => { let en = -1, eu = Infinity; for (let j = 0; j < yer.dug.length; j++) { const u = Math.hypot(yer.dug[j].x - p.x, yer.dug[j].y - p.y); if (u < eu) { eu = u; en = j; } } return { dugum: en, uzaklik: eu }; };
  const kenarYolu = (yer, a, b) => "M" + yer.dug[a].x + " " + yer.dug[a].y + "L" + yer.dug[b].x + " " + yer.dug[b].y;
  const yolCizgi = (yer, yol) => yol.map((v, i) => (i ? "L" : "M") + yer.dug[v].x + " " + yer.dug[v].y).join("");
  function yolBoy(yer, yol) { let s = 0; for (let i = 1; i < yol.length; i++) s += Math.hypot(yer.dug[yol[i]].x - yer.dug[yol[i - 1]].x, yer.dug[yol[i]].y - yer.dug[yol[i - 1]].y); return s; }
  // renk körü kanalı: rozetin çevresine uzaklık kadar çentik (0 → elmas işareti)
  function desenSvg(d) {
    d = sinirla(Math.floor(Number(d) || 0), 0, 8);
    let ic = "";
    if (d === 0) ic = '<path d="M50 4 L58 12 L50 20 L42 12 Z" fill="currentColor"/>';
    for (let i = 0; i < d; i++) {
      const a = -Math.PI / 2 + (i - (d - 1) / 2) * .42, x1 = 50 + 40 * Math.cos(a), y1 = 50 + 40 * Math.sin(a), x2 = 50 + 49 * Math.cos(a), y2 = 50 + 49 * Math.sin(a);
      ic += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>';
    }
    return '<svg class="desen" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + ic + "</svg>";
  }
  const SICiz = { PAY, ADIM_NORMAL, ADIM_SIKI, ADIM_UST, UZAKLIK_RENK, UZAKLIK_RENK_KORU, UZAKLIK_YAZI, UZAKLIK_YAZI_KORU, uzaklikSinif, yerlesim, yonKomsu, enYakin: en1, kenarYolu, yolCizgi, yolBoy, desenSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = SICiz;
  kok.SICiz = SICiz;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
