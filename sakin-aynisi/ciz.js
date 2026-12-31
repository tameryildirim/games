"use strict";
// Sakın Aynısı · taş çizimi: SAF dizge üretici (DOM yok; test edilebilir). Çıktı tek bir <svg> metnidir.
// tas = { r: 0-3 renk, s: 0-3 şekil, d: 0 dolu | 1 boş }. Sol üstteki renk rozeti (r + 1 nokta) her zaman çizilir:
// renk ile şekil bağımsız iki kural özelliğidir, rozet rengi göremeyen oyuncunun ikinci kanalıdır.
(function (kok) {
  const RENK = ["#f59e0b", "#38bdf8", "#f472b6", "#4ade80"];   // turuncu, mavi, pembe, yeşil
  const KONTUR = "#120a24";
  const ESC = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tam = (x, a, b) => { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
  const f = x => (Math.round(x * 100) / 100).toString();
  // yıldız köşeleri (birim çember; önceden hesaplı sabitler: çizim her motorda aynı metni üretir)
  const YILDIZ = [[0, -1], [.2645, -.3641], [.9511, -.309], [.428, .1391], [.5878, .809], [0, .45], [-.5878, .809], [-.428, .1391], [-.9511, -.309], [-.2645, -.3641]];

  function sekilEl(s, cx, cy, R, oz) {
    switch (s) {
      case 0: return `<circle cx="${cx}" cy="${cy}" r="${f(R)}" ${oz}/>`;
      case 1: { const a = R * .86; return `<rect x="${f(cx - a)}" y="${f(cy - a)}" width="${f(2 * a)}" height="${f(2 * a)}" rx="1.5" ${oz}/>`; }
      case 2: return `<polygon points="${f(cx)},${f(cy - R)} ${f(cx + R * 1.05)},${f(cy + R * .8)} ${f(cx - R * 1.05)},${f(cy + R * .8)}" ${oz}/>`;
      default: return `<polygon points="${YILDIZ.map(p => f(cx + p[0] * R * 1.12) + "," + f(cy + p[1] * R * 1.12)).join(" ")}" ${oz}/>`;
    }
  }
  function desen(r) {   // 0 düz · 1 yatay çizgi · 2 nokta · 3 dikey çizgi (çapraz tarama yok: ✕ ve kesik çerçeveyle karışmasın)
    let g = "";
    if (r === 1) for (let y = 12; y <= 44; y += 5) g += `<line x1="4" y1="${y}" x2="44" y2="${y}"/>`;
    else if (r === 3) for (let x = 7; x <= 43; x += 5) g += `<line x1="${x}" y1="8" x2="${x}" y2="46"/>`;
    else if (r === 2) for (let y = 12; y <= 44; y += 5) for (let x = 7 + (y % 2 ? 2.5 : 0); x <= 43; x += 5) g += `<circle cx="${x}" cy="${y}" r="1.2"/>`;
    return g;
  }
  // sec: { id, renkKoru (rozet büyük + dolu şeklin içinde desen), kalin (yüksek karşıtlık: kontur 2 kat), etiket }
  function tasSvg(t, sec) {
    sec = sec || {};
    const id = String(sec.id == null ? "t" : sec.id).replace(/[^A-Za-z0-9_-]/g, "") || "t";
    const r = tam(t && t.r, 0, 3), s = tam(t && t.s, 0, 3), d = tam(t && t.d, 0, 1), c = RENK[r], buyuk = !!sec.renkKoru;
    const cx = 24, cy = 27, R = 13.5;
    const ust = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${sec.etiket != null ? ` role="img" aria-label="${ESC(sec.etiket)}"` : ' aria-hidden="true"'} focusable="false" data-r="${r}" data-s="${s}" data-d="${d}">`;
    let govde;
    if (d === 0) {
      govde = sekilEl(s, cx, cy, R, `class="sk dolu" fill="${c}" stroke="${KONTUR}" stroke-width="${sec.kalin ? 3 : 1.5}" stroke-linejoin="round"`);
      if (buyuk) govde = `<defs><clipPath id="${id}k">${sekilEl(s, cx, cy, R, "")}</clipPath></defs>` + govde +
        `<g class="ds" data-desen="${r}" clip-path="url(#${id}k)" stroke="${KONTUR}" stroke-width="1.7" fill="${KONTUR}" opacity=".78">${desen(r)}</g>`;
    } else {
      const k = sec.kalin ? 6.5 : 5;
      govde = sekilEl(s, cx, cy, R - k / 2 + .5, `class="sk bos" fill="none" stroke="${c}" stroke-width="${k}" stroke-linejoin="round"`);
    }
    let rozet = "";
    const rr = buyuk ? 3.2 : 2, adim = buyuk ? 7.8 : 5, x0 = buyuk ? 5.6 : 4.6, y0 = buyuk ? 5.8 : 4.8;
    for (let i = 0; i <= r; i++) rozet += `<circle class="rz" cx="${f(x0 + i * adim)}" cy="${y0}" r="${rr}" fill="#fff" stroke="${KONTUR}" stroke-width=".9"/>`;
    return ust + govde + `<g class="rozet">${rozet}</g></svg>`;
  }
  const bosSvg = () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"></svg>';
  const SACiz = { RENK, KONTUR, tasSvg, bosSvg, esc: ESC };
  if (typeof module !== "undefined" && module.exports) module.exports = SACiz;
  if (kok) kok.SACiz = SACiz;
})(typeof window !== "undefined" ? window : null);
