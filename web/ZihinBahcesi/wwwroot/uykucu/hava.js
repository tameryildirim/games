"use strict";
// Uykucu · pencere ve hava
// Kedinin odasındaki pencere GERÇEK YEREL SAATİ izler: şafak, gündüz, akşam, gece (güneş ve ay saate göre yol alır).
// Konum istenmez; hava, tarihten ve 4 saatlik dilimden türetilen yumuşak bir rastgelelikle seçilir
// (aynı gün aynı saatlerde hep aynı hava). Kar yalnız kış aylarında yağar.

const GOK_DURAK = [   // [saat, üst, alt]
  [0, "#0f1534", "#262a5a"], [4.6, "#141a3f", "#2f3062"], [5.8, "#3f3c7c", "#d98f8c"], [7, "#86a8dc", "#f7cfa6"],
  [9, "#7db5e6", "#d3ebf5"], [16, "#7cb1e2", "#d9edf4"], [18, "#6f78ba", "#f2b088"], [19.3, "#3b3572", "#d47d7c"],
  [20.6, "#1c1e48", "#3d3568"], [24, "#0f1534", "#262a5a"],
];
function saatKesri(d = new Date()) { return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
function renkKaristir(a, b, t) {
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function gokRenk(saat) {
  for (let i = 1; i < GOK_DURAK.length; i++) {
    const [s1, u1, a1] = GOK_DURAK[i - 1], [s2, u2, a2] = GOK_DURAK[i];
    if (saat <= s2) { const t = (saat - s1) / (s2 - s1); return [renkKaristir(u1, u2, t), renkKaristir(a1, a2, t)]; }
  }
  return [GOK_DURAK[0][1], GOK_DURAK[0][2]];
}
// 0 (gece) … 1 (gündüz)
function gunIsigi(saat) {
  if (saat < 5.5 || saat > 20.5) return 0;
  if (saat < 8) return yumusak((saat - 5.5) / 2.5);
  if (saat > 17.5) return 1 - yumusak((saat - 17.5) / 3);
  return 1;
}
function saatIkonu(saat) { return saat < 5.5 || saat >= 20.5 ? "🌙" : saat < 8 ? "🌅" : saat < 17.5 ? "☀️" : "🌇"; }

const HAVA = { tur: "acik", anahtar: "" };
function havaGuncelle(d = new Date()) {
  const a = tarihAnahtar(d) + ":" + Math.floor(d.getHours() / 4);
  if (HAVA.anahtar === a) return HAVA;
  const r = rastgele(metinTohum("hava:" + a)), ay = d.getMonth(), kis = ay === 11 || ay <= 1;
  const x = r();
  // mevsime göre olasılıklar (çekicilik Aşama 2, tasarım § 2.6): kışın kar sık (≈ %24), ilkbahar ve sonbaharda yağmur daha çok;
  // yaz eski kuralla aynı
  if (kis) HAVA.tur = x < .40 ? "acik" : x < .58 ? "bulut" : x < .66 ? "yagmur" : x < .90 ? "kar" : "sis";
  else if (ay >= 2 && ay <= 4) HAVA.tur = x < .40 ? "acik" : x < .62 ? "bulut" : x < .92 ? "yagmur" : "sis";
  else if (ay >= 8 && ay <= 10) HAVA.tur = x < .36 ? "acik" : x < .60 ? "bulut" : x < .90 ? "yagmur" : "sis";
  else HAVA.tur = x < .42 ? "acik" : x < .67 ? "bulut" : x < .82 ? "yagmur" : x < .92 ? "bulut" : "sis";
  HAVA.anahtar = a;
  HAVA.damla = Array.from({ length: HAVA.tur === "kar" ? 46 : HAVA.tur === "yagmur" ? 60 : 0 }, () => ({ x: r(), y: r(), v: .6 + r() * .6, f: r() * 6, r: .8 + r() * 1.4 }));
  HAVA.bulut = Array.from({ length: { acik: 2, bulut: 5, yagmur: 6, kar: 5, sis: 3 }[HAVA.tur] }, () => ({ x: r(), y: .1 + r() * .45, s: .6 + r() * .7, h: .006 + r() * .01 }));
  return HAVA;
}
// Belirli bir hava (albüm çizimi gibi): HAVA'ya ve gerçek saate dokunmaz; tür başına bir kez üretilir
const HAVA_ZORLA = {};
function havaZorla(tur) {
  if (HAVA_ZORLA[tur]) return HAVA_ZORLA[tur];
  const r = rastgele(metinTohum("hava-zorla:" + tur));
  return (HAVA_ZORLA[tur] = { tur, anahtar: "zorla",
    damla: Array.from({ length: tur === "kar" ? 46 : tur === "yagmur" ? 60 : 0 }, () => ({ x: r(), y: r(), v: .6 + r() * .6, f: r() * 6, r: .8 + r() * 1.4 })),
    bulut: Array.from({ length: { acik: 2, bulut: 5, yagmur: 6, kar: 5, sis: 3 }[tur] || 2 }, () => ({ x: r(), y: .1 + r() * .45, s: .6 + r() * .7, h: .006 + r() * .01 })) });
}

// (x,y,w,h) pencere camının dış çerçevesi; zorla = { tur, saat } verilirse gerçek hava ve saat yerine o çizilir
function pencereCiz(c, x, y, w, h, zm, zorla) {
  const saat = zorla && Number.isFinite(zorla.saat) ? zorla.saat : saatKesri(), isik = gunIsigi(saat), [ust, alt] = gokRenk(saat);
  const HV = zorla && zorla.tur ? havaZorla(zorla.tur) : havaGuncelle();
  const ix = x + 9, iy = y + 9, iw = w - 18, ih = h - 18;
  c.save();
  yuvarlakYol(c, ix, iy, iw, ih, 10); c.clip();
  const g = c.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, ust); g.addColorStop(1, alt);
  c.fillStyle = g; c.fillRect(ix, iy, iw, ih);
  const kapali = HV.tur === "yagmur" || HV.tur === "sis" ? .55 : HV.tur === "bulut" || HV.tur === "kar" ? .25 : 0;
  // yıldızlar
  if (isik < .6) {
    const r = rastgele(7);
    for (let i = 0; i < 26; i++) {
      const sx = ix + r() * iw, sy = iy + r() * ih * .7;
      c.fillStyle = `rgba(255,250,225,${(1 - isik / .6) * (1 - kapali) * (.45 + Math.sin(zm * 2 + i) * .3)})`;
      c.beginPath(); c.arc(sx, sy, .7 + r() * 1.1, 0, 6.28); c.fill();
    }
  }
  // güneş (6–19) ve ay (19–6): pencerenin içinde yay çizerek yol alır
  const yay = (u) => ({ x: ix + iw * (.12 + .76 * u), y: iy + ih * (.78 - Math.sin(u * Math.PI) * .58) });
  if (saat >= 6 && saat <= 19.5) {
    const p = yay((saat - 6) / 13.5);
    yumusakDaire(c, p.x, p.y, 34, "255,236,170", .55 * (1 - kapali));
    c.fillStyle = `rgba(255,246,196,${1 - kapali * .7})`; c.beginPath(); c.arc(p.x, p.y, 11, 0, 6.28); c.fill();
  }
  if (saat >= 19 || saat <= 6.5) {
    const u = saat >= 19 ? (saat - 19) / 11.5 : (saat + 5) / 11.5, p = yay(u);
    yumusakDaire(c, p.x, p.y, 26, "230,230,255", .35 * (1 - kapali));
    c.fillStyle = `rgba(255,246,214,${1 - kapali * .6})`; c.beginPath(); c.arc(p.x, p.y, 9, 0, 6.28); c.fill();
    c.fillStyle = ust; c.globalAlpha = .9; c.beginPath(); c.arc(p.x + 4, p.y - 2.5, 7.5, 0, 6.28); c.fill(); c.globalAlpha = 1;
  }
  // bulutlar
  const bRenk = isik > .5 ? (HV.tur === "yagmur" ? "rgba(170,178,192,.92)" : "rgba(255,255,255,.88)") : (HV.tur === "yagmur" ? "rgba(60,64,90,.9)" : "rgba(90,96,140,.75)");
  HV.bulut.forEach(b => {
    const bx = ix + ((b.x + zm * b.h) % 1.3 - .15) * iw, by = iy + b.y * ih, s = b.s * iw / 140;
    c.fillStyle = bRenk; c.beginPath();
    c.ellipse(bx, by, 22 * s, 8 * s, 0, 0, 6.28); c.ellipse(bx + 12 * s, by - 5 * s, 13 * s, 8 * s, 0, 0, 6.28); c.ellipse(bx - 11 * s, by - 2 * s, 10 * s, 6 * s, 0, 0, 6.28); c.fill();
  });
  // mevsim yalnız odanın gerçek penceresinde (albümün "Penceremden" resimleri zorla ile çizilir ve değişmez)
  const ms = !zorla && typeof mevsimDurumu === "function" ? mevsimDurumu() : null, mev = ms ? ms.ad : "", az = !!(ms && ms.az);
  const zp = az ? 0 : zm;   // azaltılmış harekette yağış ve mevsim parçacıkları durur
  // uzak tepeler ve evler
  const tepeGun = mev === "kis" ? "#e3ebf4" : mev === "ilkbahar" ? "#86bd78" : mev === "sonbahar" ? "#c99a62" : "#7aa57e";
  c.fillStyle = isik > .5 ? renkKaristir(tepeGun, "#5d7f8c", HV.tur === "yagmur" ? .6 : 0) : mev === "kis" ? renkKaristir("#3a4272", "#5a628e", isik) : renkKaristir("#22264a", "#3a3e66", isik);
  c.beginPath(); c.moveTo(ix, iy + ih);
  for (let px = 0; px <= iw; px += 6) c.lineTo(ix + px, iy + ih * .8 - Math.sin(px * .05) * 6 - Math.sin(px * .13) * 3);
  c.lineTo(ix + iw, iy + ih); c.fill();
  if (HV.tur === "kar") { c.fillStyle = isik > .5 ? "rgba(255,255,255,.85)" : "rgba(200,210,235,.6)"; c.fillRect(ix, iy + ih * .86, iw, ih * .14); }
  const r2 = rastgele(11);
  for (let i = 0; i < 5; i++) {
    const hx = ix + 8 + i * (iw - 16) / 5 + r2() * 6, hh = 8 + r2() * 9, hw = 9 + r2() * 6, hy = iy + ih * .84 - hh;
    c.fillStyle = isik > .5 ? "#c9a58c" : "#1d1d3a"; c.fillRect(hx, hy, hw, hh + 10);
    if (mev === "kis") { c.fillStyle = isik > .5 ? "rgba(255,255,255,.95)" : "rgba(214,222,245,.8)"; yuvarlakYol(c, hx - 1.5, hy - 2.5, hw + 3, 4, 2); c.fill(); }   // çatıda kar
    if (isik < .7 && r2() < .8) { c.fillStyle = `rgba(255,214,140,${.75 * (1 - isik)})`; c.fillRect(hx + 3, hy + 3, 3, 3); }
  }
  if (mev === "kis" && HV.tur === "kar") kardanAdam(c, ix + iw * .8, iy + ih * .95, isik);
  // yağış
  if (HV.tur === "yagmur") {
    c.strokeStyle = isik > .5 ? "rgba(225,235,250,.6)" : "rgba(170,190,235,.5)"; c.lineWidth = 1; c.beginPath();
    HV.damla.forEach(d => { const yy = (d.y + zp * d.v * .9) % 1, xx = d.x; c.moveTo(ix + xx * iw, iy + yy * ih); c.lineTo(ix + xx * iw - 2, iy + yy * ih + 7); });
    c.stroke();
  } else if (HV.tur === "kar") {
    c.fillStyle = "rgba(255,255,255,.9)";
    HV.damla.forEach(d => { const yy = (d.y + zp * d.v * .12) % 1, xx = (d.x + Math.sin(zp + d.f) * .02 + 1) % 1; c.beginPath(); c.arc(ix + xx * iw, iy + yy * ih, d.r, 0, 6.28); c.fill(); });
  } else if (HV.tur === "sis") {
    const s = c.createLinearGradient(0, iy + ih * .3, 0, iy + ih); s.addColorStop(0, "rgba(220,224,232,0)"); s.addColorStop(1, `rgba(220,224,232,${.4 + isik * .35})`);
    c.fillStyle = s; c.fillRect(ix, iy, iw, ih);
  }
  if (ms && !az) {   // mevsim parçacıkları (azaltılmış harekette yok)
    if (mev === "kis" && HV.tur !== "kar" && HV.tur !== "yagmur") {   // kar yağmayan kış günü de seyrek iri taneler
      c.fillStyle = "rgba(255,255,255,.8)";
      for (let i = 0; i < 12; i++) { const yy = (i * .618 + zm * (.035 + (i % 3) * .012)) % 1, xx = (i * .377 + Math.sin(zm * .6 + i) * .025 + 1) % 1; c.beginPath(); c.arc(ix + xx * iw, iy + yy * ih, 1 + (i % 3) * .45, 0, 6.28); c.fill(); }
    } else if (mev === "sonbahar") {   // düşen yapraklar
      for (let i = 0; i < 6; i++) {
        const yy = (i * .41 + zm * (.06 + (i % 2) * .02)) % 1, xx = (i * .29 + Math.sin(zm * .8 + i * 2) * .05 + 1) % 1;
        c.save(); c.translate(ix + xx * iw, iy + yy * ih); c.rotate(zm * 1.4 + i);
        c.fillStyle = ["#e8894a", "#d9a03a", "#c4553a"][i % 3]; c.beginPath(); c.ellipse(0, 0, 3.2, 1.7, 0, 0, 6.28); c.fill(); c.restore();
      }
    }
  }
  if (ms && ms.gece && !az) havaiFisek(c, ix, iy, iw, ih, zm, az);   // yılbaşı gecesi: sessiz havai fişek (azaltılmış harekette parçacık yok)
  if (mev === "kis") {   // camın köşelerinde kırağı
    [[ix, iy], [ix + iw, iy], [ix, iy + ih], [ix + iw, iy + ih]].forEach(([kx, ky]) => yumusakDaire(c, kx, ky, 26, "240,248,255", isik > .5 ? .55 : .3));
  }
  if (ms && ms.yilbasi) [[.22, .28, 8], [.79, .2, 7], [.66, .7, 6.5]].forEach(([fx, fy, r]) => karTanesi(c, ix + iw * fx, iy + ih * fy, r, "rgba(255,255,255,.95)", 1.7));   // cama yapıştırılmış kâğıt kar taneleri
  // cam yansıması
  c.fillStyle = "rgba(255,255,255,.07)"; c.beginPath(); c.moveTo(ix + iw * .1, iy); c.lineTo(ix + iw * .35, iy); c.lineTo(ix + iw * .05, iy + ih); c.lineTo(ix - iw * .2, iy + ih); c.fill();
  c.restore();
  // çerçeve
  c.strokeStyle = "#f3e3cf"; c.lineWidth = 9; yuvarlakYol(c, x + 4.5, y + 4.5, w - 9, h - 9, 13); c.stroke();
  c.strokeStyle = "rgba(150,110,90,.35)"; c.lineWidth = 1.5; yuvarlakYol(c, x, y, w, h, 15); c.stroke();
  c.strokeStyle = "#f3e3cf"; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, y + 8); c.lineTo(x + w / 2, y + h - 8); c.moveTo(x + 8, y + h * .48); c.lineTo(x + w - 8, y + h * .48); c.stroke();
  // pervaz
  c.fillStyle = "#ead3b8"; yuvarlakYol(c, x - 8, y + h - 4, w + 16, 12, 4); c.fill();
  if (mev === "kis") {   // pervazda kar yığını
    c.fillStyle = "#fbfdff"; c.beginPath(); c.moveTo(x - 6, y + h - 2);
    for (let i = 0; i <= 8; i++) { const px = x - 6 + (w + 12) * i / 8; c.quadraticCurveTo(px - (w + 12) / 16, y + h - 8 - (i % 2) * 2.5, px, y + h - 3.5); }
    c.lineTo(x + w + 6, y + h - 1); c.closePath(); c.fill();
  }
  return isik;
}
// Altı kollu kar tanesi (kâğıt süs, balon kırağısı)
function karTanesi(c, x, y, r, renk, kal) {
  c.save(); c.translate(x, y); c.strokeStyle = renk; c.lineWidth = kal; c.lineCap = "round"; c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.2832, ca = Math.cos(a), sa = Math.sin(a);
    c.moveTo(0, 0); c.lineTo(ca * r, sa * r);
    const bx = ca * r * .55, by = sa * r * .55, d = r * .3;
    c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + .7) * d, by + Math.sin(a + .7) * d);
    c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - .7) * d, by + Math.sin(a - .7) * d);
  }
  c.stroke(); c.restore();
}
function kardanAdam(c, x, y, isik) {
  const ak = isik > .5 ? "#ffffff" : "#d6dcf2";
  c.fillStyle = ak; c.beginPath(); c.arc(x, y - 5, 5.4, 0, 6.28); c.arc(x, y - 13, 3.8, 0, 6.28); c.fill();
  c.fillStyle = "#4b3a5e"; [[-1.3, -13.8], [1.3, -13.8]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, .55, 0, 6.28); c.fill(); });
  c.fillStyle = "#f0a05a"; c.beginPath(); c.moveTo(x, y - 12.8); c.lineTo(x + 3.4, y - 12.3); c.lineTo(x, y - 11.8); c.closePath(); c.fill();
  c.fillStyle = "#e05a5a"; c.fillRect(x - 3.6, y - 10.2, 7.2, 1.6);
}
// Yılbaşı gecesi havai fişekleri (ses yok); azaltılmış harekette iki durağan çiçek
function havaiFisek(c, ix, iy, iw, ih, zm, az) {
  const renk = ["255,214,110", "244,143,177", "143,224,192", "185,167,232"];
  for (let i = 0; i < 3; i++) {
    if (az && i === 2) break;
    const p = az ? .55 : (zm / 2.4 + i / 3) % 1, x = ix + iw * (.25 + i * .25), y = iy + ih * (.25 + (i % 2) * .12);
    if (p < .2) { c.fillStyle = `rgba(${renk[i]},.9)`; c.beginPath(); c.arc(x, y + (1 - p / .2) * ih * .4, 1.2, 0, 6.28); c.fill(); continue; }
    const q = (p - .2) / .8, rr = 4 + q * 14, a = 1 - q;
    for (let k = 0; k < 10; k++) { const an = k / 10 * 6.2832; c.fillStyle = `rgba(${renk[(i + k) % 4]},${a})`; c.beginPath(); c.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr + q * 3, 1.3, 0, 6.28); c.fill(); }
  }
}
