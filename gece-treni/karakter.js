"use strict";
// Gece Treni · çekicilik Aşama 4: çizilmiş yolcu portreleri (12 karakter × 5 ifade × 2 bekleme karesi).
// Her yolcu ortak bir yüz iskeleti (baş, göz, kaş, ağız, yanak) + kişiye özgü saç, giysi ve imza aksesuarıyla TUVALDE çizilir.
// Sprite önbelleği: ilk gerektiğinde çizilir, en çok 12×5×2 = 120 küçük tuval (sınırlı; sızıntı yok). Çizim hata verirse emoji (veri.js `yuz`) yedek olur.
// Canlılık: göz kırpma (tek sayaç, her ~0,7 sn bir iki yolcu), CSS nefesi, konuşurken ağız; az hareket ayarında hepsi durur.
const PORTRE_PX = 144;
const GT_IFADE = ["normal", "mutlu", "saskin", "uzgun", "uykulu"];
const portreOnbellek = new Map();   // "id|ifade|kare" → tuval
const portreUrlOnbellek = new Map();
const PK = "rgba(38,26,48,.62)";    // ortak çizgi rengi

function pEl(c, x, y, rx, ry, dolgu, cizgi, lw, don) {
  c.beginPath(); c.ellipse(x, y, rx, ry, don || 0, 0, 7);
  if (dolgu) { c.fillStyle = dolgu; c.fill(); }
  if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = lw || 1.2; c.stroke(); }
}
function pYol(c, d, dolgu, cizgi, lw) {   // d: SVG yol dizgisi
  const p = new Path2D(d);
  if (dolgu) { c.fillStyle = dolgu; c.fill(p); }
  if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = lw || 1.2; c.stroke(p); }
}
function pCizgi(c, x1, y1, x2, y2, renk, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = renk; c.lineWidth = lw; c.stroke(); }
function pMetin(c, m, x, y, boy, renk) { c.font = "900 " + boy + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = boy * .22; c.strokeStyle = "rgba(30,20,40,.55)"; c.strokeText(m, x, y); c.fillStyle = renk; c.fillText(m, x, y); }

// Kişiye özgü parçalar: ten, kaş rengi, gövde yolu rengi ve aşama aşama çizim işlevleri.
// arka: saç arkası · govde: giysi detayı · ustu: yüz çevresi (sakal gölgesi) · on: saç önü, şapka, gözlük · ek: elde tutulan eşya (kare 1: küçük bekleme hareketi)
const GOVDE = "M10 101 Q12 75 36 70 L64 70 Q88 75 90 101 Z";
const PORTRE = {
  nermin: { ten: "#f0c8a4", kas: "#9a9ca6", govde: "#a98bd6", uykulu: false,
    arka: c => { pEl(c, 50, 13, 10, 9, "#c9ccd6", PK); },
    govdeEk: c => { pYol(c, "M41 70 L50 86 L59 70 Z", "#f7ecd6", PK, 1); [91, 97].forEach(y => pEl(c, 50, y, 1.6, 1.6, "#7a5a98")); },
    on: c => { pYol(c, "M26 43 Q25 17 50 18 Q75 17 74 43 Q66 31 50 31 Q34 31 26 43 Z", "#c9ccd6", PK, 1.2);
      c.strokeStyle = "#7a5a8a"; c.lineWidth = 1.7; [40, 60].forEach(x => { c.beginPath(); c.arc(x, 46, 7.6, 0, 7); c.stroke(); }); pCizgi(c, 47.6, 45, 52.4, 45, "#7a5a8a", 1.5); },
    ek: (c, d) => { pEl(c, 82, 90, 9, 9, "#5fbf7a", PK); pYol(c, "M75 88 Q82 84 89 90 M76 94 Q83 90 90 95", null, "rgba(255,255,255,.55)", 1);
      const a = d.kare ? 8 : 0; pCizgi(c, 66, 101, 88 + a * .3, 76 - a, "#d9b27a", 2.2); pCizgi(c, 76, 101, 94, 78 + a, "#c99a5a", 2.2); } },
  riza: { ten: "#e3ae86", kas: "#f2f2f2", govde: "#3b4f80", uykulu: true,
    govdeEk: c => { pEl(c, 50, 90, 6.4, 6.4, "#e8b84a", PK, 1.1); pEl(c, 50, 90, 4.2, 4.2, "#fff5d0"); pCizgi(c, 50, 90, 52, 86.6, "#d33a3a", 1.4); pCizgi(c, 50, 90, 47.6, 93, "#555", 1.2); },
    on: c => { pYol(c, "M26 35 Q27 12 50 12 Q73 12 74 35 Z", "#1f2f5c", PK, 1.2); pYol(c, "M26 31 L74 31 L74 36 L26 36 Z", "#14204a"); pEl(c, 50, 37.5, 27, 4.2, "#101a3a", PK, 1); pEl(c, 50, 24, 4.2, 4.2, "#e8b84a", PK, .9);
      pEl(c, 44, 54.6, 8.6, 3.8, "#f7f7f7", PK, 1.1, .18); pEl(c, 56, 54.6, 8.6, 3.8, "#f7f7f7", PK, 1.1, -.18); },
    ek: (c, d) => { if (d.ifade === "uykulu" || d.ifade === "normal") { pMetin(c, "z", 82, 26 - (d.kare ? 3 : 0), 11, "#ffe9a8"); if (d.kare) pMetin(c, "z", 90, 15, 8, "#ffe9a8"); } } },
  selim: { ten: "#e8bc98", kas: "#5b3a22", govde: "#4f9460",
    govdeEk: c => { pYol(c, "M40 70 Q50 80 60 70", null, "rgba(255,255,255,.35)", 1.6); },
    on: c => { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * .105); pEl(c, 50 + Math.cos(a) * 25, 42 + Math.sin(a) * 25, 7.4, 7.4, "#5b3a22", PK, 1); }
      [[40, 15], [50, 13], [60, 15]].forEach(([x, y]) => pEl(c, x, y + 3, 8, 7, "#5b3a22", PK, 1)); pEl(c, 50, 27, 24, 9, "#5b3a22");
      c.strokeStyle = "#3a2a22"; c.lineWidth = 1.7; [40, 60].forEach(x => { c.beginPath(); c.arc(x, 46, 7.4, 0, 7); c.stroke(); }); pCizgi(c, 47.4, 45, 52.6, 45, "#3a2a22", 1.5); },
    ek: (c, d) => { c.save(); c.translate(80, 88 + (d.kare ? -2 : 0)); c.rotate(-.7); pYol(c, "M-4 -14 L4 -14 L4 14 L-4 14 Z", "#f7ecd6", PK, 1.1); pEl(c, 0, -14, 4, 2, "#e8dcc0", PK, 1); pCizgi(c, -1.5, -8, 1.5, -8, "#9a8a6a", 1); pCizgi(c, -1.5, -3, 1.5, -3, "#9a8a6a", 1); c.restore(); } },
  defne: { ten: "#f2ccab", kas: "#1d1b24", govde: "#5a6b8f",
    arka: c => { pEl(c, 50, 52, 29, 31, "#1d1b24", PK); },
    govdeEk: c => { pYol(c, "M30 101 L34 76 Q50 72 66 76 L70 101 Z", "#e0d0b0", PK, 1); pEl(c, 40, 88, 3, 3, "#e2554a"); pEl(c, 58, 92, 3, 3, "#3b8fe0"); pEl(c, 48, 97, 2.4, 2.4, "#f1c40f"); },
    on: c => { pYol(c, "M26 41 Q29 26 50 27 Q71 26 74 41 Q62 35 50 37 Q38 35 26 41 Z", "#1d1b24", PK, 1);
      c.save(); c.translate(46, 22); c.rotate(-.16); pEl(c, 0, 0, 29, 11, "#8f2f4b", PK, 1.2); pEl(c, -7, -3, 12, 4, "rgba(255,255,255,.18)"); pEl(c, -3, -11, 2.8, 2.8, "#8f2f4b", PK, 1); c.restore(); },
    ek: (c, d) => { pCizgi(c, 79, 101, 90, 75 + (d.kare ? 3 : 0), "#f0c040", 3.2); pCizgi(c, 90, 75 + (d.kare ? 3 : 0), 91.5, 71.5 + (d.kare ? 3 : 0), "#3a2a22", 2.2); } },
  ayse: { ten: "#f1c4a2", kas: "#6c4326", govde: "#dba935",
    arka: c => { pEl(c, 79, 46, 8, 15, "#6c4326", PK, 1, .45); pEl(c, 73, 36, 3.2, 3.2, "#e0605a"); },
    govdeEk: c => { pYol(c, "M42 70 L50 80 L58 70", null, "rgba(120,80,20,.6)", 1.6); },
    on: c => { pYol(c, "M26 44 Q24 16 50 17 Q76 16 74 44 Q70 30 56 28 Q44 33 26 44 Z", "#6c4326", PK, 1.2); },
    ek: (c, d) => { pEl(c, 21, 91, 15, 11, "#fdf3df", PK, 1.2); pEl(c, 21, 78, 9.4, 9, "#f6d3b6", PK, 1);
      const f = d.ifade, a = (x, y) => { c.beginPath(); c.arc(x, y, 2, 1.15 * Math.PI, 1.85 * Math.PI); c.strokeStyle = "#3a2a30"; c.lineWidth = 1.2; c.stroke(); };
      if (f === "uzgun") { a(17.4, 78.4); a(24.6, 78.4); pEl(c, 21, 83, 2.6, 3.2, "#7a2a3a"); pEl(c, 14.6, 83.4, 1.2, 2, "#7fc4ff"); pEl(c, 27.4, 83.4, 1.2, 2, "#7fc4ff"); }
      else if (f === "saskin") { pEl(c, 17.6, 77.6, 1.5, 1.7, "#3a2a30"); pEl(c, 24.4, 77.6, 1.5, 1.7, "#3a2a30"); pEl(c, 21, 82.6, 1.8, 2, "#7a2a3a"); }
      else if (f === "mutlu") { a(17.4, 77.4); a(24.6, 77.4); c.beginPath(); c.arc(21, 81.2, 2.6, .1 * Math.PI, .9 * Math.PI); c.strokeStyle = "#7a2a3a"; c.lineWidth = 1.2; c.stroke(); }
      else { pCizgi(c, 15.8, 78.4, 19, 78.4, "#3a2a30", 1.2); pCizgi(c, 23, 78.4, 26.2, 78.4, "#3a2a30", 1.2); pCizgi(c, 19.6, 82.4, 22.4, 82.4, "#7a2a3a", 1.1); if (d.kare) pMetin(c, "z", 33, 68, 8, "#cfe6ff"); }
      pEl(c, 16, 81, 2, 1.2, "rgba(255,120,140,.4)"); pEl(c, 26, 81, 2, 1.2, "rgba(255,120,140,.4)"); } },
  murat: { ten: "#e6b693", kas: "#1c1b20", govde: "#7b8497",
    govdeEk: c => { pYol(c, "M40 70 L50 88 L60 70 Z", "#f5f5f5", PK, 1); pYol(c, "M48 76 L52 76 L54 92 L50 97 L46 92 Z", "#d33a3a", PK, 1); },
    on: c => { pYol(c, "M26 42 Q24 16 50 17 Q76 16 74 42 Q70 29 56 29 Q40 28 36 33 Q30 34 26 42 Z", "#1c1b20", PK, 1.2); },
    ek: (c, d) => { c.save(); c.translate(82, 87); c.rotate(d.kare ? .1 : 0); c.beginPath(); c.roundRect(-6.5, -11, 13, 22, 2.6); c.fillStyle = "#26262e"; c.fill(); c.strokeStyle = PK; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.roundRect(-4.6, -8.6, 9.2, 15, 1.4); c.fillStyle = "#8fd0ff"; c.fill(); c.restore();
      if (d.kare) { c.strokeStyle = "#ffe08a"; c.lineWidth = 1.5; [[-1, 1], [1, 1]].forEach(([s]) => { c.beginPath(); c.arc(82 + s * 11, 84, 5, s > 0 ? -.9 : Math.PI - .9 + .6, s > 0 ? .9 : Math.PI + .9 + .6 - .6); c.stroke(); }); } } },
  zeynep: { ten: "#f3ccae", kas: "#5a3a28", govde: "#4a90d9",
    arka: c => { pEl(c, 29, 50, 7, 14, "#5a3a28", PK, 1); pEl(c, 71, 50, 7, 14, "#5a3a28", PK, 1); },
    govdeEk: c => { pYol(c, "M38 70 Q36 90 50 94 Q64 90 62 70", null, "#2b2b35", 2); pEl(c, 50, 94, 3.8, 3.8, "#c9ccd6", PK, 1); pYol(c, "M42 70 L50 80 L58 70", null, "rgba(255,255,255,.55)", 1.6); },
    kafaUstu: c => { pEl(c, 40, 52.6, 5.4, 2, "rgba(112,88,160,.3)"); pEl(c, 60, 52.6, 5.4, 2, "rgba(112,88,160,.3)"); },
    on: c => { pYol(c, "M27 36 Q28 12 50 12 Q72 12 73 36 Q50 27 27 36 Z", "#ffffff", PK, 1.2); pYol(c, "M50 24.6 C46 21 44 18.4 46.8 17 C48.4 16.2 50 17.4 50 18.6 C50 17.4 51.6 16.2 53.2 17 C56 18.4 54 21 50 24.6 Z", "#e0605a"); },
    ek: (c, d) => { if (d.ifade === "uykulu" || d.kare) pMetin(c, "z", 82, 28, 9, "#cfe6ff"); } },
  ozan: { ten: "#ecbb92", kas: "#2b2433", govde: "#f1e6cf",
    arka: c => { pEl(c, 50, 50, 27, 28, "#2b2433", PK); },
    govdeEk: c => { c.save(); c.beginPath(); c.moveTo(10, 101); c.quadraticCurveTo(12, 75, 36, 70); c.lineTo(64, 70); c.quadraticCurveTo(88, 75, 90, 101); c.closePath(); c.clip();
      for (let y = 74; y < 102; y += 8) { c.fillStyle = "#d94c4c"; c.fillRect(0, y, 100, 3.6); } c.restore();
      pYol(c, "M30 70 Q50 94 70 70", null, "#2e2e38", 3.4); [[29, 71], [71, 71]].forEach(([x, y]) => { c.beginPath(); c.roundRect(x - 4, y - 5, 8, 11, 3); c.fillStyle = "#2e2e38"; c.fill(); c.strokeStyle = "#d94c4c"; c.lineWidth = 1.2; c.stroke(); }); },
    on: c => { pYol(c, "M25 44 L22 30 L31 33 L32 18 L41 26 L48 12 L55 25 L65 15 L68 29 L78 26 L75 44 Q68 30 50 29 Q32 30 25 44 Z", "#2b2433", PK, 1.1); },
    ek: (c, d) => { pCizgi(c, 92, 101, 78, 66, "#8a5a2c", 4.2); pEl(c, 88, 98, 11, 8, "#c0803e", PK, 1.1, -.5); pEl(c, 88, 98, 3.2, 3.2, "#3a2a22");
      if (d.kare || d.ifade === "mutlu") pMetin(c, "♪", 84, 54 - (d.kare ? 3 : 0), 11, "#ffd36b"); } },
  kemal: { ten: "#d9a37c", kas: "#3a2a22", govde: "#7d7f86",
    govdeEk: c => { pYol(c, "M10 101 Q12 75 36 70 L42 70 L44 101 Z", "#f07c1c", PK, 1.1); pYol(c, "M90 101 Q88 75 64 70 L58 70 L56 101 Z", "#f07c1c", PK, 1.1);
      c.save(); c.globalAlpha = .9; c.fillStyle = "#f7e9a0"; c.fillRect(13, 88, 30, 3.4); c.fillRect(57, 88, 30, 3.4); c.restore(); },
    kafaUstu: c => { pYol(c, "M28 54 Q30 74 50 74 Q70 74 72 54 Q64 66 50 66 Q36 66 28 54 Z", "rgba(58,40,30,.32)"); },
    on: c => { pYol(c, "M25 37 Q26 11 50 11 Q74 11 75 37 Z", "#f5c518", PK, 1.2); pEl(c, 50, 37, 28, 4.6, "#e5b00d", PK, 1.1); pYol(c, "M46.6 11.4 L53.4 11.4 L53.4 36 L46.6 36 Z", "#ffe27a"); } },
  elif: { ten: "#f4cfb0", kas: "#7a4a28", govde: "#e8678a", buyukGoz: true,
    arka: c => { [[21, 1], [79, -1]].forEach(([x, s]) => { pEl(c, x, 68, 6.4, 15, "#7a4a28", PK, 1, s * .12); pEl(c, x, 82, 3.4, 3.4, "#d83a3a"); }); },
    govdeEk: c => { c.fillStyle = "#3a5a9a"; c.fillRect(33, 72, 5, 29); c.fillRect(62, 72, 5, 29); },
    on: c => { pYol(c, "M26 44 Q26 16 50 17 Q74 16 74 44 Q60 27 50 31 Q40 27 26 44 Z", "#7a4a28", PK, 1.2); [[31, 30], [69, 30]].forEach(([x, y]) => pEl(c, x, y, 3.4, 2.6, "#d83a3a", PK, .8)); } },
  hakan: { ten: "#e5b995", kas: "#8d8d95", govde: "#8a5a3a",
    govdeEk: c => { pYol(c, "M38 70 L50 100 L62 70 Z", "#f5f5f5", PK, 1); [82, 90].forEach(y => pEl(c, 50, y, 1.5, 1.5, "#3a2a22")); },
    on: c => { pYol(c, "M26 40 Q25 16 50 17 Q75 16 74 40 Q70 28 50 28 Q30 28 26 40 Z", "#b4b4ba", PK, 1.2);
      pYol(c, "M27 48 Q29 76 50 78 Q71 76 73 48 Q66 63 50 63 Q34 63 27 48 Z", "#b9b9c0", PK, 1.1);
      c.strokeStyle = "#2b2b33"; c.lineWidth = 2.2; [[31, 40], [52, 40]].forEach(([x, y]) => { c.beginPath(); c.roundRect(x, y, 17, 12, 3); c.stroke(); }); pCizgi(c, 48, 44, 52, 44, "#2b2b33", 1.8); },
    ek: (c, d) => { c.save(); c.translate(0, d.kare ? -2 : 0); pYol(c, "M20 99 L26 84 L74 84 L80 99 Z", "#f4ecd8", PK, 1.2);
      for (let k = 0; k < 4; k++) pCizgi(c, 30 + k * 1, 88 + k * 2.6, 70 - k * 1, 88 + k * 2.6, "rgba(40,30,40,.4)", 1); pEl(c, 50, 90, 6, 2, "rgba(40,30,40,.55)"); c.restore(); } },
  leyla: { ten: "#f2c8a6", kas: "#a3421f", govde: "#3f9a6c",
    arka: c => { pEl(c, 50, 54, 31, 34, "#c4502a", PK); [[22, 80], [78, 80]].forEach(([x, y]) => pEl(c, x, y, 7, 12, "#c4502a", PK, 1)); },
    govdeEk: c => { pYol(c, "M20 90 Q50 80 80 90", null, "rgba(255,255,255,.35)", 1.5); pYol(c, "M16 98 Q50 86 84 98", null, "rgba(255,255,255,.25)", 1.4); },
    on: c => { pYol(c, "M25 46 Q22 16 50 17 Q78 16 75 46 Q72 30 58 27 Q38 38 25 46 Z", "#c4502a", PK, 1.2); },
    ek: (c, d) => { c.save(); c.translate(76, 90); c.rotate(.18); c.beginPath(); c.roundRect(-9, -10, 18, 20, 2.4); c.fillStyle = "#7a52c8"; c.fill(); c.strokeStyle = PK; c.lineWidth = 1.1; c.stroke(); pCizgi(c, -4, -10, -4, 10, "rgba(255,255,255,.35)", 1); c.restore();
      pCizgi(c, 68, 100, 62 + (d.kare ? 2 : 0), 72, "#c9a35a", 2.4); } },
};

function gozCiz(c, ifade, kare, o) {
  const ten = o.ten;
  [40, 60].forEach(x => {
    const y = 46.5, kapali = kare === 1 && (ifade === "normal" || ifade === "saskin" || ifade === "uykulu") || (ifade === "uykulu" && kare === 1);
    c.lineCap = "round";
    if (ifade === "mutlu") { c.beginPath(); c.arc(x, 48.4, 4.2, 1.14 * Math.PI, 1.86 * Math.PI); c.strokeStyle = "#2b2140"; c.lineWidth = 2.3; c.stroke(); return; }
    if (kapali) { c.beginPath(); c.arc(x, 45.6, 4, .12 * Math.PI, .88 * Math.PI); c.strokeStyle = "#2b2140"; c.lineWidth = 2.1; c.stroke(); return; }
    const rx = o.buyukGoz ? 5.8 : 5.2, ry = (ifade === "saskin" ? 7 : o.buyukGoz ? 6.6 : 5.8), ir = ifade === "saskin" ? 2.6 : o.buyukGoz ? 3.7 : 3.3;
    pEl(c, x, y, ifade === "saskin" ? rx + .8 : rx, ry, "#ffffff", PK, 1.1);
    const iy = y + (ifade === "uzgun" ? 1.5 : ifade === "uykulu" ? 1.2 : 0);
    pEl(c, x, iy, ir, ir, "#2b2140"); pEl(c, x + 1.2, iy - 1.3, 1.1, 1.1, "#ffffff");
    if (ifade === "uykulu") { c.fillStyle = ten; c.fillRect(x - 7, y - ry - 1, 14, ry + .6); pCizgi(c, x - 5.2, y - .3, x + 5.2, y - .3, "#2b2140", 1.9); }
    if (ifade === "uzgun") { c.fillStyle = ten; c.beginPath(); c.moveTo(x - 7, y - ry - 1); c.lineTo(x + 7, y - ry - 1); c.lineTo(x + (x < 50 ? 6.6 : -6.6), y - ry + 2.6 + 1.4); c.lineTo(x + (x < 50 ? -6.6 : 6.6), y - ry + 1.4); c.closePath(); c.fill(); }
  });
}
function kasCiz(c, ifade, renk) {
  c.strokeStyle = renk; c.lineWidth = 2.1; c.lineCap = "round";
  const k = (a, b, d, e, y1 = 0) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, Math.min(b, e) - y1, d, e); c.stroke(); };
  if (ifade === "mutlu") { k(34, 37.6, 46, 37.2, 2.4); k(54, 37.2, 66, 37.6, 2.4); }
  else if (ifade === "saskin") { k(34.5, 34.4, 46, 33, 3); k(54, 33, 65.5, 34.4, 3); }
  else if (ifade === "uzgun") { k(34, 40.6, 46, 36.6); k(54, 36.6, 66, 40.6); }
  else if (ifade === "uykulu") { k(35, 41, 46, 41.2); k(54, 41.2, 65, 41); }
  else { k(34.5, 38.8, 46, 38.2, 1); k(54, 38.2, 65.5, 38.8, 1); }
}
function agizCiz(c, ifade) {
  c.lineCap = "round";
  if (ifade === "mutlu") { pYol(c, "M41 55.6 Q50 69.4 59 55.6 Q50 58.6 41 55.6 Z", "#7a2a3a", PK, 1.1); c.save(); c.beginPath(); c.moveTo(41, 55.6); c.quadraticCurveTo(50, 69.4, 59, 55.6); c.clip(); pEl(c, 50, 64.6, 5, 3, "#f08a9a"); c.restore(); }
  else if (ifade === "saskin") pEl(c, 50, 60.4, 3.5, 4.6, "#6a2434", PK, 1.1);
  else if (ifade === "uzgun") { c.beginPath(); c.moveTo(43, 62.6); c.quadraticCurveTo(50, 55.6, 57, 62.6); c.strokeStyle = "#6a2434"; c.lineWidth = 2.1; c.stroke(); }
  else if (ifade === "uykulu") pCizgi(c, 45, 59.4, 55, 59.4, "#6a2434", 2);
  else { c.beginPath(); c.moveTo(43, 57.4); c.quadraticCurveTo(50, 62.8, 57, 57.4); c.strokeStyle = "#6a2434"; c.lineWidth = 2.1; c.stroke(); }
}

// Bir portreyi (0,0)-(s,s) kutusuna çizer. ifade: normal|mutlu|saskin|uzgun|uykulu · kare: 0 | 1 (göz kırpma + küçük bekleme hareketi)
function yolcuCiz(c, s, id, ifade, kare) {
  const o = PORTRE[id]; if (!o) return false;
  ifade = GT_IFADE.includes(ifade) ? ifade : "normal"; kare = kare ? 1 : 0;
  const d = { ifade, kare }, u = s / 100;
  c.save(); c.scale(u, u); c.lineJoin = "round"; c.lineCap = "round";
  c.translate(0, kare ? .9 : 0);   // bekleme: kare 1'de omuzlar hafif iner
  pEl(c, 50, 99, 36, 3, "rgba(0,0,0,.18)");   // gölge
  if (o.arka) o.arka(c, d);
  pYol(c, GOVDE, o.govde, PK, 1.3);
  if (o.govdeEk) o.govdeEk(c, d);
  pYol(c, "M43 62 L57 62 L58 72 Q50 78 42 72 Z", o.ten, PK, 1.1); pYol(c, "M43 66 Q50 71 57 66 L58 72 Q50 78 42 72 Z", "rgba(80,40,30,.16)");
  pEl(c, 26.4, 47, 4.2, 5.4, o.ten, PK, 1.1); pEl(c, 73.6, 47, 4.2, 5.4, o.ten, PK, 1.1);   // kulaklar
  pEl(c, 50, 44, 24, 25.4, o.ten, PK, 1.4);   // baş
  pEl(c, 41, 33, 10, 5, "rgba(255,255,255,.18)", null, 0, -.4);
  if (o.kafaUstu) o.kafaUstu(c, d);
  const mut = ifade === "mutlu";
  [35.4, 64.6].forEach(x => pEl(c, x, 54.6, 4.6, 2.8, mut ? "rgba(255,110,135,.55)" : "rgba(255,120,140,.34)"));   // yanaklar
  gozCiz(c, ifade, kare, o); kasCiz(c, ifade, o.kas);
  c.beginPath(); c.moveTo(48.6, 51.6); c.quadraticCurveTo(50, 53.8, 51.6, 51.8); c.strokeStyle = "rgba(120,60,40,.45)"; c.lineWidth = 1.2; c.stroke();   // burun
  agizCiz(c, ifade);
  if (o.on) o.on(c, d);
  if (o.ek) o.ek(c, d);
  if (ifade === "saskin") pMetin(c, "!", 84, 20, 14, "#ffd36b");
  c.restore();
  return true;
}
function portreCanvas(id, ifade, kare) {
  const a = id + "|" + ifade + "|" + (kare ? 1 : 0);
  let cv = portreOnbellek.get(a);
  if (!cv) {
    cv = document.createElement("canvas"); cv.width = cv.height = PORTRE_PX;
    let ok = false; try { ok = yolcuCiz(cv.getContext("2d"), PORTRE_PX, id, ifade, kare); } catch (e) { ok = false; }
    if (!ok) return null;
    portreOnbellek.set(a, cv);
  }
  return cv;
}
function portreUrl(id, ifade, kare) {
  const a = id + "|" + ifade + "|" + (kare ? 1 : 0);
  let u = portreUrlOnbellek.get(a);
  if (!u) { const cv = portreCanvas(id, ifade, kare); if (!cv) return null; try { u = cv.toDataURL("image/png"); } catch (e) { return null; } portreUrlOnbellek.set(a, u); }
  return u;
}
// DOM: <img class="portre"> (çizim başarısızsa emoji yedeği). Yolcu etiketi (ekran okuyucu) jetonda olduğu için görsel gizlidir.
function portreHtml(id, ifade, ek) {
  const u = portreUrl(id, ifade || "normal", 0);
  if (!u) return KARAKTERLER[id] ? KARAKTERLER[id].yuz : "";
  return `<img class="portre${ek ? " " + ek : ""}" src="${u}" alt="" draggable="false" aria-hidden="true" data-pid="${id}" data-pif="${ifade || "normal"}">`;
}
// Kenar durumlar: 5 ifade × 2 kare önceden çizilmemiş olabilir; kare değişimi ilk gerektiğinde çizer.
const portreAz = () => { try { return azHareketMi(); } catch (e) { return false; } };
function portreKare(img, kare) {
  if (!img || !img.isConnected) return;
  const u = portreUrl(img.dataset.pid, img.dataset.pif, kare); if (u) img.src = u;
}
// Göz kırpma: tek sayaç; her ~0,7 sn'de görünen portrelerden 1–2'si 140 ms göz kırpar. Az harekette, sekme gizliyken ve sürüklerken durur.
let portreSayac = null;
function portreCanliBaslat() {
  if (portreSayac) return;
  portreSayac = setInterval(() => {
    if (document.hidden || portreAz() || (typeof tut !== "undefined" && tut && tut.surukleniyor)) return;
    const l = Array.from(document.querySelectorAll("#vagon img.portre[data-pid], #peron-yolcular img.portre[data-pid]")).filter(i => !i.dataset.sabit);
    if (!l.length) return;
    for (let k = 0; k < Math.min(2, l.length); k++) {
      if (Math.random() < .45) continue;
      const i = l[(Math.random() * l.length) | 0];
      portreKare(i, 1); setTimeout(() => portreKare(i, 0), 140);
    }
  }, 700);
}
// Konuşan yolcu: ağız iki kareyle (normal ↔ mutlu) açılıp kapanır; ms sonra durur.
function portreKonus(img, ms, son) {
  if (!img) return;
  const id = img.dataset.pid; if (portreAz()) { if (son) { const z = portreUrl(id, son, 0); if (z) img.src = z; } return; }
  const a = portreUrl(id, son || "normal", 0), b = portreUrl(id, "mutlu", 0); if (!a || !b) return;
  let k = 0; const bas = performance.now();
  const z = setInterval(() => {
    if (!img.isConnected || performance.now() - bas > ms) { clearInterval(z); if (img.isConnected) img.src = a; return; }
    img.src = (k++ % 2) ? a : b;
  }, 170);
}
// Albüm ve hikâye sayfaları (tuval): yolcu portresini kutuya çizer
function portreTuvale(c, id, x, y, boy, ifade) {
  const cv = portreCanvas(id, ifade || "normal", 0);
  if (cv) { c.drawImage(cv, x - boy / 2, y - boy / 2, boy, boy); return true; }
  return false;
}

// ---------- İstek simgeleri (20 tür): emoji yerine çizgi simgeler (Windows'ta kutu/tofu çıkmaz, her cihazda aynı) ----------
// 16×16 görünüm kutusu, krem çizgi (currentColor), yuvarlak uçlar. Renk tek başına bilgi taşımaz: simge biçimle anlatır.
const IKON_YOL = {
  cam: '<rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M8 2.5v11M2 8h12"/>',
  koridor: '<circle cx="8" cy="3.4" r="1.6"/><path d="M8 5.6v4.4l-2.6 4M8 10l2.6 4M5 7.6l3-1 3 1.6"/>',
  yalniz: '<rect x="2" y="5.5" width="5" height="8" rx="1.5" fill="currentColor" fill-opacity=".35"/><rect x="9" y="5.5" width="5" height="8" rx="1.5" stroke-dasharray="1.6 1.6"/>',
  onde: '<path d="M3 2.5h10M8 14V5.5M4.6 8.6L8 5.2l3.4 3.4"/>',
  arkada: '<path d="M3 13.5h10M8 2v8.5M4.6 7.4L8 10.8l3.4-3.4"/>',
  yaninda: '<circle cx="5" cy="4.8" r="1.8"/><circle cx="11" cy="4.8" r="1.8"/><path d="M2 13c0-3 1.4-4.6 3-4.6S8 10 8 13M8 13c0-3 1.4-4.6 3-4.6S14 10 14 13"/>',
  karsi: '<circle cx="3.2" cy="8" r="1.8"/><circle cx="12.8" cy="8" r="1.8"/><path d="M6 8h4M7.6 6.4L6 8l1.6 1.6M8.4 6.4L10 8 8.4 9.6"/>',
  masa: '<path d="M2 10h12M4 10v4M12 10v4"/><path d="M6 5.2h4v3.2a2 2 0 0 1-2 2 2 2 0 0 1-2-2zM10 6h1.2a1.2 1.2 0 0 1 0 2.4H10"/>',
  sag: '<path d="M2.5 8h11M9.4 4L13.5 8l-4.1 4"/>',
  sol: '<path d="M13.5 8h-11M6.6 4L2.5 8l4.1 4"/>',
  ileri: '<path d="M3.6 9.4L8 5l4.4 4.4M3.6 13.4L8 9l4.4 4.4"/>',
  geri: '<path d="M3.6 2.6L8 7l4.4-4.4M3.6 6.6L8 11l4.4-4.4"/>',
  capraz: '<path d="M3 3l10 10M13 7.6V13H7.6"/>',
  ayniTaraf: '<circle cx="5" cy="5" r="1.8"/><circle cx="5" cy="11" r="1.8"/><path d="M9.6 2.8v10.4M9.6 2.8h3M9.6 13.2h3"/>',
  uzak: '<circle cx="3" cy="8" r="1.8"/><circle cx="13" cy="8" r="1.8"/><path d="M6 8h4" stroke-dasharray="1.2 1.6"/>',
  koridorKarsi: '<rect x="2" y="4" width="4" height="8" rx="1.4"/><rect x="10" y="4" width="4" height="8" rx="1.4"/><path d="M7.2 8h1.6"/>',
  onunde: '<circle cx="8" cy="3.8" r="1.6"/><path d="M4 12.6L8 8.6l4 4"/>',
  arkasinda: '<circle cx="8" cy="12.2" r="1.6"/><path d="M4 3.6l4 4 4-4"/>',
  yanindaDegil: '<circle cx="4.6" cy="5.6" r="1.7"/><circle cx="11.4" cy="5.6" r="1.7"/><path d="M2.2 12.6c0-2.6 1.2-4 2.4-4M13.8 12.6c0-2.6-1.2-4-2.4-4M3 14.2L13 2.4"/>',
  karsiDegil: '<circle cx="3.2" cy="8" r="1.7"/><circle cx="12.8" cy="8" r="1.7"/><path d="M6 8h4M3 14.2L13 2.4"/>',
};
function istekIkon(tur) {
  const y = IKON_YOL[tur];
  if (!y) return (typeof ISTEK !== "undefined" && ISTEK[tur]) ? ISTEK[tur].ikon : "";
  return `<svg class="ik" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${y}</svg>`;
}

// ---------- Giriş maskotu: logodaki emoji yerine canlı Pamuk (nefes, göz kırpma, kuyruk); giriş kapalıyken ve az harekette durur ----------
(function girisPamuk() {
  const kap = document.querySelector("#giris .logo"); if (!kap) return;
  const px = 88, d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement("canvas");
  cv.width = cv.height = Math.round(px * d); cv.style.width = cv.style.height = px + "px"; cv.className = "giris-pamuk"; cv.setAttribute("role", "img");
  kap.textContent = ""; kap.classList.add("pamuk-logo"); kap.appendChild(cv);
  const c = cv.getContext("2d"); let t0 = performance.now(), sonu = "";
  function ciz() {
    if (typeof pamukCiz !== "function") return;
    const az = portreAz(), t = az ? 0 : (performance.now() - t0) / 1000;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, px, px);
    try { pamukCiz(c, px, { ifade: "bekle", t: t + 1, susler: typeof takiliSus !== "undefined" ? takiliSus : {}, mevsim: typeof gtMevsim === "function" ? gtMevsim() : {} }); } catch (e) {}
  }
  setInterval(() => { const g = document.getElementById("giris"); if (document.hidden || !g || g.classList.contains("gizli")) return; ciz(); }, 90);
  setTimeout(ciz, 50);
})();
portreCanliBaslat();
