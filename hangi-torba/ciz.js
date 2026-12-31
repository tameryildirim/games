"use strict";
// Hangi Torba · çizim: SAF dizgi üretici (DOM yok; test edilebilir). Çıktılar SVG/HTML metnidir.
// Renk her zaman biçimle çift kodlanır: 0 = düz daire + parlama noktası, 1 = daire + açık iç HALKA, 2 = daire + koyu iç KARE.
(function (kok) {
  const PALET = ["#e8453c", "#3b82f6", "#f2c230"];
  const PALET_KORU = ["#D55E00", "#0072B2", "#F0E442"];   // Okabe–Ito
  const KONTUR = "#12060d";
  const ESC = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tam = (x, a, b) => { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };

  // o: { renkKoru, soluk }
  function bilyeSvg(renk, o) {
    o = o || {};
    const c = tam(renk, 0, 2), k = o.renkKoru ? PALET_KORU : PALET, kalin = !!o.renkKoru;
    let ic;
    if (c === 0) ic = `<circle class="b-nokta" cx="8.4" cy="8" r="${kalin ? 3.4 : 2.8}" fill="#fff" fill-opacity=".8"/>`;
    else if (c === 1) ic = `<circle class="b-halka" cx="12" cy="12" r="5.6" fill="none" stroke="#f4fbff" stroke-width="${kalin ? 3.6 : 2.6}"/>`;
    else ic = `<rect class="b-kare" x="${kalin ? 6.2 : 6.6}" y="${kalin ? 6.2 : 6.6}" width="${kalin ? 11.6 : 10.8}" height="${kalin ? 11.6 : 10.8}" rx="2.2" fill="#2a1a00"${kalin ? ' stroke="#000" stroke-width="1.2"' : ""}/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bsvg r${c}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="b-dis" cx="12" cy="12" r="10.6" fill="${k[c]}" stroke="${KONTUR}" stroke-width="1.8"/>${ic}</svg>`;
  }
  const bilyeHtml = (renk, o) => `<span class="by${o && o.soluk ? " soluk" : ""}" data-r="${tam(renk, 0, 2)}">${bilyeSvg(renk, o)}</span>`;

  // sayı etiketlerinin dikey yeri (0–10 birim, alttan): katman ortası; çakışmasın diye en az ARA birim ayrılır
  function etiketYerleri(torba) {
    const ARA = 1.5, l = []; let bas = 0;
    torba.forEach((n, c) => { if (n > 0) l.push({ c, n, y: bas + n / 2 }); bas += n; });
    for (let i = 0; i < l.length; i++) l[i].y = Math.max(l[i].y, .75 + i * ARA);
    for (let i = l.length - 1; i >= 0; i--) l[i].y = Math.min(l[i].y, 9.25 - (l.length - 1 - i) * ARA);
    for (let i = 1; i < l.length; i++) if (l[i].y - l[i - 1].y < ARA) l[i].y = l[i - 1].y + ARA;
    return l;
  }
  // aday torba: 2 sütun × 5 satır; bilyeler renk dizinine göre alttan yukarı. o: { etiket, renkKoru, etiketsiz (div olarak çiz) }
  function torbaHtml(torba, i, o) {
    o = o || {};
    const t = Array.isArray(torba) ? torba.map(x => tam(x, 0, 10)) : [];
    let by = "";
    t.forEach((n, c) => { for (let j = 0; j < n; j++) by += bilyeHtml(c, o); });
    const say = etiketYerleri(t).map(e => `<span class="say r${e.c}" style="bottom:${(e.y * 10).toFixed(1)}%">${e.n}</span>`).join("");
    const ic = `<i class="guven" aria-hidden="true"><i class="guven-ic"></i><i class="centik"></i></i><b class="guven-yuzde" aria-hidden="true"></b>` +
      `<span class="agiz" aria-hidden="true"><span class="no">${tam(i, 0, 9) + 1}</span></span>` +
      `<span class="govde" aria-hidden="true"><span class="izgara">${by}</span><span class="sayilar">${say}</span></span>`;
    if (o.etiketsiz) return `<div class="torba mini" data-i="${tam(i, 0, 9)}">${ic}</div>`;
    return `<button type="button" class="torba" data-i="${tam(i, 0, 9)}" aria-label="${ESC(o.etiket)}">${ic}</button>`;
  }
  // 🚩 ideal an (üst satır) ve ▲ oyuncunun anı (alt satır): emoji değil SVG, farklı biçim
  const bayrakSvg = o => `<svg xmlns="http://www.w3.org/2000/svg" class="bayrak-svg${o && o.altin ? " altin" : ""}" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2.6" y="1" width="1.8" height="12.4" rx=".8" fill="#fff"/><polygon class="bz" points="4.4,1.4 12.6,4.4 4.4,7.6" fill="${o && o.altin ? "#ffd166" : "#ff5a4e"}" stroke="#12060d" stroke-width=".8"/></svg>`;
  const isaretSvg = o => `<svg xmlns="http://www.w3.org/2000/svg" class="isaret-svg${o && o.altin ? " altin" : ""}" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><polygon class="iz" points="7,1.6 12.8,12 1.2,12" fill="${o && o.altin ? "#ffd166" : "#7dd3fc"}" stroke="#12060d" stroke-width="1"/></svg>`;

  const HTCiz = { PALET, PALET_KORU, KONTUR, esc: ESC, bilyeSvg, bilyeHtml, torbaHtml, etiketYerleri, bayrakSvg, isaretSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = HTCiz;
  kok.HTCiz = HTCiz;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
