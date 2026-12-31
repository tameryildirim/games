"use strict";
// İnatçı Karınca · SAF çizim yardımcıları (DOM yok): hücre glifleri (SVG metni) ve yol geometrisi.
// Renk TEK bilgi taşıyıcı değildir: her nesne ŞEKİLLE ayrılır; ck-renk-koru için ek desen/işaret kanalı vardır.
(function (kok) {
  const PALET = { yol: "#fbbf24", kapsanan: "#84cc16", yakin: "#f59e0b", ret: "#ef4444", kaya: "#57534e", tas: "#e7e5e4", camur: "#78350f", ok: "#38bdf8",
    kirinti: "#f5c26b", seker: "#fb7185", yuva: "#a16207", karinca: "#7c2d12", altin: "#fbbf24", gri: "#a8a29e", kontur: "#1c1917" };
  const PALET_RK = Object.assign({}, PALET, { yol: "#0072b2", kapsanan: "#009e73", yakin: "#e69f00", ret: "#d55e00", ok: "#56b4e9", altin: "#e69f00" });
  const KONT = "#1c1917";
  const sv = (ic, ek) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"' + (ek || "") + ">" + ic + "</svg>";
  const yonSayi = y => { const n = Math.floor(Number(y)); return Number.isFinite(n) ? ((n % 4) + 4) % 4 : 0; };
  const YILDIZ = "24,8 28.8,18.6 40,20 31.8,27.8 33.8,39 24,33.6 14.2,39 16.2,27.8 8,20 19.2,18.6";

  function glif(tur, o) {
    o = o || {};
    const P = o.renkKoru ? PALET_RK : PALET, rk = !!o.renkKoru;
    try {
      switch (tur) {
        case "kaya":
          return sv('<polygon points="7,39 5,20 15,7 33,6 43,17 41,39" fill="' + P.kaya + '" stroke="' + KONT + '" stroke-width="3" stroke-linejoin="round"/>' +
            '<path d="M15 7 L18 20 L5 20 M18 20 L33 6 M18 20 L28 39 M33 6 L30 20 L43 17" fill="none" stroke="#a8a29e" stroke-width="2" stroke-linejoin="round" opacity=".7"/>', ' data-g="kaya"');
        case "tas": {
          const d = o.durum || "normal";
          if (d === "hayalet") return sv('<ellipse cx="24" cy="26" rx="16" ry="14" fill="none" stroke="' + P.tas + '" stroke-width="3" stroke-dasharray="5 4" opacity=".75"/>', ' data-g="tas-hayalet"');
          const g = '<ellipse cx="24" cy="26" rx="16" ry="14" fill="' + P.tas + '" stroke="' + KONT + '" stroke-width="3"/><ellipse cx="19" cy="21" rx="6" ry="3.5" fill="#fafaf9" opacity=".75"/><circle cx="24" cy="28" r="4" fill="#44403c"/>';
          if (d === "uyuyan") return sv('<g opacity=".5">' + g + '</g><text x="25" y="16" font-family="Arial,sans-serif" font-size="14" font-weight="900" fill="#fde68a" stroke="' + KONT + '" stroke-width=".8">Zz</text>', ' data-g="tas-uyuyan"');
          return sv(g, ' data-g="tas"');
        }
        case "camur":
          return sv('<rect x="4" y="8" width="40" height="32" rx="9" fill="' + P.camur + '" stroke="' + KONT + '" stroke-width="3"/>' +
            '<path d="M9 18 q5 -5 10 0 t10 0 t10 0 M9 26 q5 -5 10 0 t10 0 t10 0 M9 34 q5 -5 10 0 t10 0 t10 0" fill="none" stroke="#d6a878" stroke-width="2.5" stroke-linecap="round"/>' +
            (rk ? '<path d="M9 38 L38 10 M7 28 L26 10 M20 38 L40 20" stroke="#fde68a" stroke-width="2" opacity=".85"/>' : ""), ' data-g="camur"');
        case "tekyon":
          return sv('<g transform="rotate(' + yonSayi(o.yon) * 90 + ' 24 24)"><path d="M24 5 L41 24 H30 V43 H18 V24 H7 Z" fill="' + P.ok + '" stroke="#0c4a6e" stroke-width="3" stroke-linejoin="round"/></g>', ' data-g="tekyon"');
        case "kirinti": {
          const d = o.durum || "bos";
          const govde = '<polygon points="24,10 40,37 8,37" fill="' + P.kirinti + '" stroke="' + KONT + '" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="30" r="2" fill="#b45309"/><circle cx="28" cy="31" r="1.6" fill="#b45309"/><circle cx="24" cy="23" r="1.5" fill="#b45309"/>';
          if (d === "yolda") return sv('<circle cx="24" cy="25" r="21" fill="none" stroke="' + P.kapsanan + '" stroke-width="4"/>' + govde + '<circle cx="38" cy="10" r="8" fill="' + P.kapsanan + '" stroke="' + KONT + '" stroke-width="2"/><path d="M33.5 10 l3 3.2 l5.5 -6.4" fill="none" stroke="' + KONT + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>', ' data-g="kirinti-yolda"');
          if (d === "yakin") return sv('<circle cx="24" cy="25" r="21" fill="none" stroke="' + P.yakin + '" stroke-width="3.5" stroke-dasharray="2 3"/>' + govde + '<circle cx="38" cy="10" r="8" fill="' + P.yakin + '" stroke="' + KONT + '" stroke-width="2"/><rect x="36.6" y="5.2" width="2.8" height="6" rx="1.2" fill="' + KONT + '"/><circle cx="38" cy="13.6" r="1.6" fill="' + KONT + '"/>', ' data-g="kirinti-yakin"');
          return sv('<circle cx="24" cy="25" r="21" fill="none" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="6 5"/>' + govde, ' data-g="kirinti-bos"');
        }
        case "yuva": {
          const yolda = o.durum === "yolda";
          return sv('<path d="M5 41 Q24 -4 43 41 Z" fill="' + P.yuva + '" stroke="' + KONT + '" stroke-width="3" stroke-linejoin="round"/><ellipse cx="24" cy="35" rx="8" ry="5" fill="' + KONT + '"/>' +
            (yolda ? '<rect x="2" y="2" width="44" height="44" rx="6" fill="none" stroke="' + P.ret + '" stroke-width="3"/><path d="M12 10 L36 34 M36 10 L12 34" stroke="' + P.ret + '" stroke-width="5" stroke-linecap="round"/>' :
              '<circle cx="37" cy="11" r="7" fill="none" stroke="#fde68a" stroke-width="2.6"/><path d="M32 16 L42 6" stroke="#fde68a" stroke-width="2.6" stroke-linecap="round"/>'), ' data-g="' + (yolda ? "yuva-yolda" : "yuva") + '"');
        }
        case "seker":
          return sv('<polygon points="24,6 41,15 41,33 24,42 7,33 7,15" fill="#fda4af" stroke="' + KONT + '" stroke-width="3" stroke-linejoin="round"/><polygon points="7,15 24,24 24,42 7,33" fill="' + P.seker + '"/><polygon points="41,15 24,24 24,42 41,33" fill="#e11d48"/><polygon points="24,6 41,15 24,24 7,15" fill="#ffe4e6"/>' +
            '<polygon points="24,6 41,15 41,33 24,42 7,33 7,15" fill="none" stroke="' + KONT + '" stroke-width="3" stroke-linejoin="round"/><path d="M24 24 L24 42" stroke="' + KONT + '" stroke-width="2"/>', ' data-g="seker"');
        case "karinca": {
          const ifade = o.ifade || "bekle";
          return sv('<g transform="rotate(' + yonSayi(o.yon) * 90 + ' 24 24)"><g stroke="' + KONT + '" stroke-width="3" stroke-linecap="round" fill="none"><path d="M24 20 L12 14 M24 22 L10 24 M24 24 L12 34"/><path d="M24 20 L36 14 M24 22 L38 24 M24 24 L36 34"/><path d="M21 8 L16 2 M27 8 L32 2"/></g>' +
            '<g stroke="#fed7aa" stroke-width="1.2" stroke-linecap="round" fill="none"><path d="M24 20 L12 14 M24 22 L10 24 M24 24 L12 34 M24 20 L36 14 M24 22 L38 24 M24 24 L36 34 M21 8 L16 2 M27 8 L32 2"/></g>' +
            '<ellipse cx="24" cy="37" rx="6.5" ry="8" fill="' + P.karinca + '" stroke="' + KONT + '" stroke-width="2.5"/><circle cx="24" cy="23" r="5" fill="' + P.karinca + '" stroke="' + KONT + '" stroke-width="2.5"/><circle cx="24" cy="11" r="5.5" fill="' + P.karinca + '" stroke="' + KONT + '" stroke-width="2.5"/>' +
            '<circle cx="21.8" cy="9.8" r="1.5" fill="#fff"/><circle cx="26.2" cy="9.8" r="1.5" fill="#fff"/></g>', ' class="if-' + ifade + '" data-g="karinca"');
        }
        case "pusula":
          return sv('<g fill="currentColor"><circle cx="24" cy="24" r="3"/><polygon points="24,13 28,19 20,19"/><polygon points="35,24 29,28 29,20"/><polygon points="24,35 20,29 28,29"/><polygon points="13,24 19,20 19,28"/></g>' +
            '<g fill="currentColor" font-family="Arial,sans-serif" font-size="12" font-weight="900" text-anchor="middle"><text x="24" y="10.5">1</text><text x="42" y="28.4">2</text><text x="24" y="46">3</text><text x="6" y="28.4">4</text></g>', ' data-g="pusula"');
        case "pul": {
          const altin = o.kademe !== "gri", dolu = o.dolu !== false;
          const renk = altin ? P.altin : P.gri;
          return sv('<circle cx="24" cy="24" r="19" fill="' + (dolu ? renk : "none") + '" stroke="' + (dolu ? KONT : renk) + '" stroke-width="' + (dolu ? 3 : 4) + '"/>' +
            (altin ? '<polygon points="' + YILDIZ + '" fill="' + (dolu ? KONT : renk) + '"/>' : '<circle cx="24" cy="24" r="5.5" fill="' + (dolu ? KONT : renk) + '"/>'), ' data-g="pul-' + (altin ? "altin" : "gri") + (dolu ? "-dolu" : "-bos") + '"');
        }
        case "esitOk":
          return sv('<g transform="rotate(' + yonSayi(o.yon) * 90 + ' 24 24)"><polygon points="24,6 38,34 24,28 10,34" fill="' + P.yol + '" stroke="' + KONT + '" stroke-width="3" stroke-linejoin="round"/></g>', ' data-g="esitok"');
        case "bos": default:
          return sv('<g data-bos="1"/>', ' data-g="bos"');
      }
    } catch (e) { return sv("", ' data-g="hata"'); }
  }

  // yol geometrisi: hücre merkezleri TAM (x + 0,5)·hb (ızgarada gap 0 — hiza kuralı)
  function yolGeometri(yol, w, hb) {
    const d = Array.isArray(yol) ? yol : [], W = Math.max(1, w | 0 || 1), B = Number(hb) || 0;
    const noktalar = d.map(c => { const x = c % W, y = (c - x) / W; return { x: (x + 0.5) * B, y: (y + 0.5) * B }; });
    const uzunluk = Math.max(0, noktalar.length - 1) * B;
    function nokta(t) {
      if (!noktalar.length) return { x: 0, y: 0, aci: 0 };
      if (noktalar.length === 1) return { x: noktalar[0].x, y: noktalar[0].y, aci: 0 };
      const tt = Math.max(0, Math.min(1, Number(t) || 0)), p = tt * (noktalar.length - 1);
      let i = Math.min(noktalar.length - 2, Math.floor(p)); const f = p - i, a = noktalar[i], b = noktalar[i + 1];
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, aci: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    return { noktalar, uzunluk, nokta };
  }
  function yolFarki(eski, yeni) {
    if (!Array.isArray(eski) || !Array.isArray(yeni)) return 0;
    let i = 0; while (i < eski.length && i < yeni.length && eski[i] === yeni[i]) i++;
    return i;
  }

  // a hücresinden komşu b hücresine yön: 0 yukarı, 1 sağ, 2 aşağı, 3 sol
  function adimYon(a, b, w) { const d = b - a; return d === -w ? 0 : d === 1 ? 1 : d === w ? 2 : 3; }
  // küçük tahta (öğretici/demo) için yol katmanı: hücre birimli SVG (w x h), .mb ızgarasının üstüne biner.
  // o: { soluk (silik ikinci yol), kadar (ilk N nokta), esit (eşit-yol hücreleri), t (karınca konumu 0–1), karinca (bool), renkKoru }
  function yolSvg(yol, w, h, o) {
    o = o || {};
    try {
      const d = Array.isArray(yol) ? yol.filter(c => Number.isFinite(c)) : [], W = Math.max(1, w | 0), Hh = Math.max(1, h | 0);
      if (!d.length) return "";
      const P = o.renkKoru ? PALET_RK : PALET, g = yolGeometri(d, W, 1), nk = g.noktalar;
      const n = o.kadar == null ? nk.length : Math.max(1, Math.min(nk.length, Math.floor(Number(o.kadar)) || 1));
      const pts = nk.slice(0, n).map(p => p.x.toFixed(3) + "," + p.y.toFixed(3)).join(" ");
      const renk = o.soluk ? "#d6d3d1" : P.yol;
      let ic = '<polyline points="' + pts + '" fill="none" stroke="' + KONT + '" stroke-width="' + (o.soluk ? 0.2 : 0.3) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (o.soluk ? 0.25 : 0.55) + '"/>' +
        '<polyline points="' + pts + '" fill="none" stroke="' + renk + '" stroke-width="' + (o.soluk ? 0.12 : 0.2) + '" stroke-linecap="round" stroke-linejoin="round"' + (o.soluk ? ' stroke-dasharray="0.25 0.2" opacity=".7"' : "") + "/>";
      (o.esit || []).forEach(c => { const i = d.indexOf(c); if (i < 0 || i >= n) return; const p = nk[i]; ic += '<circle cx="' + p.x + '" cy="' + p.y + '" r="0.3" fill="none" stroke="' + P.ok + '" stroke-width="0.09"/>'; });
      if (o.karinca !== false && !o.soluk) {
        const p = g.nokta(o.t == null ? 0 : o.t), yon = ((Math.round((p.aci + Math.PI / 2) / (Math.PI / 2)) % 4) + 4) % 4;
        ic += glif("karinca", { yon, ifade: "yuru", renkKoru: o.renkKoru }).replace("<svg ", '<svg x="' + (p.x - 0.42).toFixed(3) + '" y="' + (p.y - 0.42).toFixed(3) + '" width="0.84" height="0.84" ');
      }
      return '<svg class="yol-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + Hh + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + ic + "</svg>";
    } catch (e) { return ""; }
  }
  const IKCiz = { PALET, PALET_RK, glif, yolGeometri, yolFarki, adimYon, yolSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = IKCiz;
  kok.IKCiz = IKCiz;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
