"use strict";
// Eksik Parça · hücre çizimi: SAF dizge üretici (DOM yok; test edilebilir). Çıktı tek bir <svg> metnidir.
// hucre = { renk:0-5, sekil:0-5, boyut:0-2, adet:0-2, doku:0-2 }. 972 farklı hücre = 972 farklı metin.
(function (kok) {
  const PALET = ["#e8453c", "#3b82f6", "#3fbf5a", "#f2c230", "#a45be8", "#ff7a1a"];
  const PALET_KORU = ["#d55e00", "#0072b2", "#009e73", "#f0e442", "#cc79a7", "#56b4e9"];   // Okabe–Ito
  const KONTUR = "#0a0e22";
  const BOYUT_R = [10, 13, 16], ADET_CARPAN = [1, .58, .5];
  const MERKEZ = [[[24, 24]], [[14, 24], [34, 24]], [[24, 14], [14, 32], [34, 32]]];
  const ESC = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tam = (x, a, b) => { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
  const f = x => (Math.round(x * 100) / 100).toString();

  // tek şeklin geometri öğesi (öznitelikler dışarıdan eklenir)
  function sekilEl(s, cx, cy, R, oz) {
    switch (s) {
      case 0: return `<circle cx="${cx}" cy="${cy}" r="${f(R)}" ${oz}/>`;
      case 1: { const a = R * .88; return `<rect x="${f(cx - a)}" y="${f(cy - a)}" width="${f(2 * a)}" height="${f(2 * a)}" ${oz}/>`; }
      case 2: return `<polygon points="${f(cx)},${f(cy - R)} ${f(cx + R * 1.05)},${f(cy + R * .82)} ${f(cx - R * 1.05)},${f(cy + R * .82)}" ${oz}/>`;
      case 3: {
        const p = []; for (let i = 0; i < 10; i++) { const a = (-90 + 36 * i) * Math.PI / 180, r = i % 2 ? R * .45 : R * 1.08; p.push(f(cx + r * Math.cos(a)) + "," + f(cy + r * Math.sin(a))); }
        return `<polygon points="${p.join(" ")}" ${oz}/>`;
      }
      case 4: return `<polygon points="${f(cx)},${f(cy - R * 1.1)} ${f(cx + R)},${f(cy)} ${f(cx)},${f(cy + R * 1.1)} ${f(cx - R)},${f(cy)}" ${oz}/>`;
      default: {   // artı: tek çokgen (boş dokuda da kontur bozulmaz)
        const t = R * .34, a = R * 1.02;
        const p = [[-t, -a], [t, -a], [t, -t], [a, -t], [a, t], [t, t], [t, a], [-t, a], [-t, t], [-a, t], [-a, -t], [-t, -t]].map(q => f(cx + q[0]) + "," + f(cy + q[1]));
        return `<polygon points="${p.join(" ")}" ${oz}/>`;
      }
    }
  }
  // o: { id, etiket, renkKoru, boyutPx }
  function hucreSvg(h, o) {
    o = o || {};
    const id = String(o.id == null ? "h" : o.id).replace(/[^A-Za-z0-9_-]/g, "") || "h";
    const bos = h == null || typeof h !== "object";
    const k = o.renkKoru ? PALET_KORU : PALET;
    const etiket = o.gizle ? " aria-hidden=\"true\"" : (o.etiket != null ? ` role="img" aria-label="${ESC(o.etiket)}"` : " role=\"img\"");
    const ust = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" shape-rendering="crispEdges"${etiket} focusable="false">`;
    if (bos) return ust + `<text x="24" y="33" text-anchor="middle" font-size="30" font-weight="900" fill="#8fb4c8" font-family="Courier New,monospace">?</text></svg>`;
    const renk = tam(h.renk, 0, 5), sekil = tam(h.sekil, 0, 5), boyut = tam(h.boyut, 0, 2), adet = tam(h.adet, 0, 2), doku = tam(h.doku, 0, 2);
    const R = BOYUT_R[boyut] * ADET_CARPAN[adet], c = k[renk];
    let tanim = "", oz;
    if (doku === 0) oz = `fill="${c}" stroke="${KONTUR}" stroke-width="2"`;
    else if (doku === 1) {
      tanim = `<defs><pattern id="${id}p" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.6" height="5" fill="${c}"/></pattern></defs>`;
      oz = `fill="url(#${id}p)" stroke="${KONTUR}" stroke-width="2"`;
    } else oz = `fill="none" stroke="${c}" stroke-width="3"`;
    let govde = "";
    MERKEZ[adet].forEach(m => {
      if (doku === 2) govde += sekilEl(sekil, m[0], m[1], R, `fill="none" stroke="${KONTUR}" stroke-width="5.4"`);   // koyu kenar altta, renkli halka üstte
      govde += sekilEl(sekil, m[0], m[1], R, oz);
    });
    const rakam = o.renkKoru ? `<text x="2" y="10" font-size="10" font-weight="900" fill="#fff" stroke="${KONTUR}" stroke-width="2.4" paint-order="stroke" font-family="Courier New,monospace">${renk + 1}</text>` : "";
    return ust + tanim + govde + rakam + "</svg>";
  }
  // "?" yer tutucu hücre
  const bosSvg = o => hucreSvg(null, o);
  const EPCiz = { PALET, PALET_KORU, KONTUR, hucreSvg, bosSvg, esc: ESC };
  if (typeof module !== "undefined" && module.exports) module.exports = EPCiz;
  kok.EPCiz = EPCiz;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
