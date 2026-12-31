"use strict";
// Simit Sarayı · Çekicilik (aşama 2): süs ve mevsim çizimleri.
// · Süsler yalnız görünüştür: süre, fiyat ve bahşiş değişmez. Takılı süs çekirdekten okunur (Cekicilik.susTakili).
// · Mevsim çekirdekten gelir (Cekicilik.mevsim). Az harekette mevsim parçacığı çizilmez, ampuller yanıp sönmez.
// · game.js bu işlevleri "varsa" çağırır (typeof denetimi): dosya ya da çekirdek yoksa oyun eskisi gibi çizer.
// Yükleme sırası: … game.js → usta.js → ayarlar.js → cekim-sus.js → cekim.js

(function () {
  const yd = yuvarlakDortgen;
  const ckVar = () => typeof Cekicilik !== "undefined" && ckHazir;
  const azH = () => { try { return typeof Cekicilik !== "undefined" && Cekicilik.azHareket(); } catch (e) { return false; } };

  // ================================================================ MEVSİM
  let msOn = null, msAn = 0;
  function mevsimAl() {
    const simdi = Date.now();
    if (msOn && simdi - msAn < 4000) return msOn;
    let m = null;
    try { if (typeof Cekicilik !== "undefined") m = Cekicilik.mevsim(); } catch (e) {}
    if (!m) {
      const d = new Date(), a = d.getMonth() + 1, g = d.getDate();
      m = { ad: a === 12 || a <= 2 ? "kis" : a <= 5 ? "ilkbahar" : a <= 8 ? "yaz" : "sonbahar", yilbasi: (a === 12 && g >= 15) || (a === 1 && g <= 7) };
    }
    msOn = m; msAn = simdi;
    return m;
  }
  function yeniYilGunu() { try { return typeof Cekicilik !== "undefined" && /-01-01$/.test(Cekicilik.bugun()); } catch (e) { return false; } }
  window.ckMevsim = mevsimAl;
  window.ckMevsimSifirla = () => { msOn = null; };
  window.ckYeniYilGunu = yeniYilGunu;
  window.ckAzH = azH;

  // ================================================================ TAKILI SÜS
  function sus(yuva) { if (!ckVar()) return null; try { const s = Cekicilik.susTakili(yuva); return s ? s.id : null; } catch (e) { return null; } }
  window.ckSus = sus;

  // ================================================================ KÜÇÜK ŞEKİLLER
  function lale(c, x, y, s, renk) {   // lale silüeti: (x, y) çiçeğin ortası, s boyu; kısa sap
    c.strokeStyle = "#3f8a3f"; c.lineWidth = Math.max(1, s * .13); c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y + s * .3); c.lineTo(x, y + s * .75); c.stroke();
    c.fillStyle = renk; c.beginPath();
    c.moveTo(x - s * .38, y - s * .3); c.lineTo(x - s * .19, y - s * .06); c.lineTo(x, y - s * .42); c.lineTo(x + s * .19, y - s * .06); c.lineTo(x + s * .38, y - s * .3);
    c.quadraticCurveTo(x + s * .42, y + s * .36, x, y + s * .38); c.quadraticCurveTo(x - s * .42, y + s * .36, x - s * .38, y - s * .3); c.closePath(); c.fill();
  }
  function hilal(c, x, y, r, renk, zemin) {   // ay: dolu daire, üstüne zemin renginde kayık daire
    c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = zemin; c.beginPath(); c.arc(x + r * .45, y - r * .25, r * .85, 0, TAU); c.fill();
  }
  function yildiz5(c, x, y, r, renk) {
    c.fillStyle = renk; c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fill();
  }
  function camDali(c, x, y, s, yon) {   // çam dalı: kahve sap, iki yana yeşil iğneler
    c.save(); c.translate(x, y); c.scale(yon, 1); c.rotate(-.35); c.lineCap = "round";
    c.strokeStyle = "#5a3a1a"; c.lineWidth = Math.max(1, s * .08); c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.stroke();
    c.strokeStyle = "#2e7d3a"; c.lineWidth = Math.max(1, s * .09);
    for (let k = 0; k < 6; k++) { const px = s * (.1 + k * .15), l = s * (.34 - k * .035); c.beginPath(); c.moveTo(px, 0); c.lineTo(px + l * .55, -l); c.moveTo(px, 0); c.lineTo(px + l * .55, l); c.stroke(); }
    c.fillStyle = "#d62f3a"; c.beginPath(); c.arc(s * .22, s * .12, s * .07, 0, TAU); c.arc(s * .3, s * .02, s * .06, 0, TAU); c.fill();   // kırmızı kozalak meyvesi
    c.restore();
  }
  function fiyonk(c, x, y, s) {   // kırmızı fiyonk: iki ilmek, iki kuyruk, ortada düğüm
    c.save(); c.lineJoin = "round";
    c.fillStyle = "#d62f3a"; c.strokeStyle = "#8f1820"; c.lineWidth = Math.max(.8, s * .07);
    [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + k * s * .42, y + s * .95); c.lineTo(x + k * s * .16, y + s * .82); c.lineTo(x + k * s * .06, y + s * .98); c.closePath(); c.fill(); c.stroke(); });
    [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * s * 1.0, y - s * .75, x + k * s * .9, y + s * .05); c.quadraticCurveTo(x + k * s * .75, y + s * .5, x, y); c.closePath(); c.fill(); c.stroke(); });
    c.fillStyle = "#b8232d"; c.beginPath(); c.arc(x, y, s * .22, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }
  window.ckFiyonk = fiyonk; window.ckCamDali = camDali;

  // ================================================================ TENTE SÜSLERİ (dilim rengi + dilim deseni)
  const GOKKUSAGI = ["#e74c3c", "#f39c12", "#f1c40f", "#2ecc71", "#3498db", "#5b5fc7", "#9b59b6"];
  // Gökkuşağında her rengin kendi deseni var: renk görmeyen de dilimleri ayırır (nokta, çizgi, dalga, zikzak, kare, halka, çarpı)
  function gokDesen(c, k, x0, sw, yuk) {
    c.save(); c.globalAlpha = .4; c.fillStyle = "#ffffff"; c.strokeStyle = "#ffffff"; c.lineWidth = Math.max(1.2, sw * .07); c.lineCap = "round";
    const alt = yuk + sw * .4, adim = Math.max(7, sw * .34);
    if (k === 0) { for (let y = adim * .5; y < alt; y += adim) for (let x = x0 + sw * .25; x < x0 + sw; x += sw * .5) { c.beginPath(); c.arc(x, y, sw * .07, 0, TAU); c.fill(); } }
    else if (k === 1) { [.33, .67].forEach(f => { c.beginPath(); c.moveTo(x0 + sw * f, 0); c.lineTo(x0 + sw * f, alt); c.stroke(); }); }
    else if (k === 2) { for (let y = adim * .5; y < alt; y += adim) { c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + sw * .25, y - adim * .3, x0 + sw * .5, y); c.quadraticCurveTo(x0 + sw * .75, y + adim * .3, x0 + sw, y); c.stroke(); } }
    else if (k === 3) { c.beginPath(); for (let y = 0, s = 0; y < alt + adim; y += adim * .5, s++) { const x = x0 + sw * (s % 2 ? .7 : .3); y ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    else if (k === 4) { const q = sw * .16; for (let y = adim * .5; y < alt; y += adim) c.fillRect(x0 + sw / 2 - q / 2, y - q / 2, q, q); }
    else if (k === 5) { for (let y = adim * .5; y < alt; y += adim) { c.beginPath(); c.arc(x0 + sw / 2, y, sw * .12, 0, TAU); c.stroke(); } }
    else { const q = sw * .1; for (let y = adim * .5; y < alt; y += adim) { const x = x0 + sw / 2; c.beginPath(); c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); c.stroke(); } }
    c.restore();
  }
  const TENTE = {
    "tente-lale": { renk: i => i % 2 ? "#ffd6de" : "#e5486a",
      desen: (c, i, x0, sw, yuk) => lale(c, x0 + sw / 2, yuk - sw * .02, sw * .36, i % 2 ? "#d63a5a" : "#fff4f6") },
    "tente-gece": { renk: i => i % 2 ? "#2a3d78" : "#1d2b57",
      desen: (c, i, x0, sw, yuk) => {
        const zem = i % 2 ? "#2a3d78" : "#1d2b57";
        if (i % 2) yildiz4(c, x0 + sw / 2, yuk - sw * .02, sw * .16, "#ffd45e"); else hilal(c, x0 + sw / 2, yuk - sw * .02, sw * .13, "#ffe08a", zem);
        yildiz4(c, x0 + sw * (.28 + (i * 37 % 5) * .1), yuk * .35, sw * .07, "#f6c453");
      } },
    "tente-gokkusagi": { renk: i => GOKKUSAGI[i % 7], desen: (c, i, x0, sw, yuk) => gokDesen(c, i % 7, x0, sw, yuk) },
  };
  window.ckTenteSus = () => { const id = sus("tente"); return id && TENTE[id] ? TENTE[id] : null; };

  // ================================================================ TENTE: KIŞ KARI, BUZ SARKITLARI, YILBAŞI AMPULLERİ
  const AMPUL = [["#ff4d5e", "daire"], ["#ffd23f", "yildiz"], ["#3ccf6e", "damla"], ["#4aa8ff", "kare"]];
  function ampulBicim(c, x, y, r, bicim) {
    c.beginPath();
    if (bicim === "daire") c.arc(x, y, r, 0, TAU);
    else if (bicim === "kare") c.rect(x - r * .85, y - r * .85, r * 1.7, r * 1.7);
    else if (bicim === "damla") { c.moveTo(x, y - r * 1.3); c.quadraticCurveTo(x + r * 1.25, y + r * .15, x, y + r); c.quadraticCurveTo(x - r * 1.25, y + r * .15, x, y - r * 1.3); }
    else for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .55 : r * 1.3; k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  // game.js tenteCiz çağırır. Dönüş: ampul çizildiyse true (gece lambaları yerine ampuller yanar).
  window.ckTenteMevsim = function (c, w, yuk, n, sw, gece) {
    const ms = mevsimAl();
    if (ms.ad === "kis") {
      const k = sinirla(yuk * .2, 4, 6), tum = (x, yy, r) => { c.beginPath(); c.arc(x, yy, r, 0, Math.PI); c.fill(); };
      c.fillStyle = "rgba(110,145,190,.7)"; c.fillRect(0, 0, w, k + 1.2);
      for (let x = 0, j = 0; x < w + 9; x += 9, j++) tum(x, k + 1.2, 3.1 + (j % 3) * .6);   // tümseklerin mavi gölgesi: kar krem dilimden ayrılsın
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, k);
      for (let x = 0, j = 0; x < w + 9; x += 9, j++) tum(x, k, 3.1 + (j % 3) * .6);
      for (let i = 1; i < n; i++) {   // buz sarkıtları dilim birleşimlerinde
        const x = i * sw, l = 5 + (i * 7 % 4);
        c.fillStyle = "rgba(214,236,255,.96)"; c.beginPath(); c.moveTo(x - 2.4, yuk - 1); c.lineTo(x + 2.4, yuk - 1); c.lineTo(x, yuk + l); c.closePath(); c.fill();
        c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = .8; c.stroke();
      }
    }
    if (!ms.yilbasi) return false;
    const r = Math.max(3, sw * .085), az = azH(), zt = typeof zaman === "number" ? zaman : 0, telY = yuk + sw * .2;
    c.strokeStyle = "#2f5a2f"; c.lineWidth = Math.max(1, r * .3); c.beginPath();
    for (let i = 0; i < n; i++) { const x = (i + .5) * sw; i ? c.quadraticCurveTo(x - sw / 2, telY + sw * .16, x, telY) : c.moveTo(x, telY); }
    c.stroke();
    for (let i = 0; i < n; i++) {
      const [renk, bicim] = AMPUL[i % 4], x = (i + .5) * sw, y = telY + r * 1.45;
      const parla = az ? 1 : .55 + .45 * (.5 + .5 * Math.sin(zt * 3 + i * 1.7));
      if (gece) { const hl = c.createRadialGradient(x, y, 0, x, y, r * 4); hl.addColorStop(0, renk + "99"); hl.addColorStop(1, renk + "00"); c.globalAlpha = parla; c.fillStyle = hl; c.beginPath(); c.arc(x, y, r * 4, 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = "#3b3b3b"; c.fillRect(x - r * .35, telY - r * .1, r * .7, r * .55);   // duy
      c.globalAlpha = .45 + .55 * parla; c.fillStyle = renk; ampulBicim(c, x, y, r, bicim); c.fill();
      c.globalAlpha = 1; c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = Math.max(.8, r * .18); c.stroke();
      c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .25, 0, TAU); c.fill();
    }
    return true;
  };

  // ================================================================ TABELA SÜSLERİ
  function ciniCicek(c, x, y, r) {
    c.fillStyle = "#2f6fd0"; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; elips(c, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .28, a); c.fill(); }
    c.fillStyle = "#f2b134"; c.beginPath(); c.arc(x, y, r * .26, 0, TAU); c.fill();
  }
  const TABELA = {
    "tabela-cini": { yazi: "#1d3f7a", zemin(c, x, y, w, h) {
      c.fillStyle = "#ffffff"; yd(c, x, y, w, h, h * .3); c.fill();
      c.strokeStyle = "#2456a6"; c.lineWidth = Math.max(1.5, h * .11); yd(c, x + c.lineWidth / 2, y + c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth, h * .27); c.stroke();
      c.strokeStyle = "rgba(36,86,166,.45)"; c.lineWidth = Math.max(.8, h * .04); yd(c, x + h * .2, y + h * .2, w - h * .4, h - h * .4, h * .16); c.stroke();
      const r = h * .2; [[x + h * .34, y + h * .34], [x + w - h * .34, y + h * .34], [x + h * .34, y + h - h * .34], [x + w - h * .34, y + h - h * .34]].forEach(([a, b]) => ciniCicek(c, a, b, r));
    } },
    "tabela-pirinc": { yazi: "#3a2216", zemin(c, x, y, w, h) {
      const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#fbe7a1"); g.addColorStop(.45, "#e2bd4f"); g.addColorStop(1, "#a8801a");
      c.fillStyle = g; yd(c, x, y, w, h, h * .22); c.fill();
      c.strokeStyle = "#7a5a12"; c.lineWidth = Math.max(1.2, h * .07); yd(c, x + c.lineWidth / 2, y + c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth, h * .2); c.stroke();
      c.setLineDash([Math.max(2, h * .1), Math.max(1.5, h * .07)]); c.lineWidth = Math.max(.8, h * .04); yd(c, x + h * .16, y + h * .16, w - h * .32, h - h * .32, h * .12); c.stroke(); c.setLineDash([]);
      [x + h * .3, x + w - h * .3].forEach(px => { c.fillStyle = "#7a5a12"; c.beginPath(); c.arc(px, y + h / 2, h * .1, 0, TAU); c.fill(); c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(px - h * .03, y + h / 2 - h * .03, h * .04, 0, TAU); c.fill(); });
    } },
  };
  window.ckTabela = {
    stil: () => { const id = sus("tabela"); return id && TABELA[id] ? TABELA[id] : null; },
    // tente süsü takılıyken mahalle rengi tabelanın altında küçük şerit olarak kalır; yılbaşında köşede çam dalı ve fiyonk
    ek(c, x, y, w, h, mhRenk) {
      if (sus("tente")) {
        c.save(); yd(c, x, y, w, h, h * .3); c.clip();
        const sh = Math.max(3, h * .15); c.fillStyle = mhRenk; c.fillRect(x, y + h - sh, w, sh);
        c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(x, y + h - sh, w, Math.max(.8, sh * .2));
        c.restore();
      }
      if (mevsimAl().yilbasi) { camDali(c, x + w - h * .15, y + h * .2, h * .9, 1); fiyonk(c, x + w - h * .12, y + h * .12, h * .3); }
    },
  };

  // ================================================================ TEZGÂH SÜSLERİ (tahtanın zemini ve kenarı)
  const TEZGAH = {
    "tezgah-cini": { id: "tezgah-cini", tezgah: ["#8a5a36", "#4f321d"], damar: "rgba(40,20,8,.18)", kenar: ["#2b4a8f", "#22355e"],
      cerceve: "#22355e", ic: "#ffffff", hucre: ["#d6f1ee", "#ffffff"], cizgi: "rgba(34,53,94,.22)",
      desen(c, x, y, h) {   // köşelerde çeyrek daire: dört karo buluşunca çini çiçeği olur
        c.fillStyle = "rgba(42,163,163,.38)"; const r = h * .2;
        [[x + 2, y + 2, 0], [x + h - 2, y + 2, .5], [x + h - 2, y + h - 2, 1], [x + 2, y + h - 2, 1.5]].forEach(([a, b, d]) => { c.beginPath(); c.moveTo(a, b); c.arc(a, b, r, d * Math.PI, (d + .5) * Math.PI); c.closePath(); c.fill(); });
        c.fillStyle = "rgba(34,53,94,.28)"; c.beginPath(); c.arc(x + h / 2, y + h / 2, h * .045, 0, TAU); c.fill();
      },
      ek(c, w) { c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(0, 4.5, w, 1); } },
    "tezgah-ceviz": { id: "tezgah-ceviz", tezgah: ["#6b4426", "#2e1a0e"], damar: "rgba(18,8,2,.32)", damarSay: 40, kenar: ["#a8754a", "#6b4426"],
      cerceve: "#2e1a0e", ic: "#ecd9bb", hucre: ["#dfc49e", "#ecd9bb"], cizgi: "rgba(90,52,28,.25)",
      ek(c, w) {   // cilalı parlama çizgisi
        c.fillStyle = "rgba(255,238,205,.6)"; c.fillRect(0, 2, w, 1.6);
        const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(255,240,210,0)"); g.addColorStop(.35, "rgba(255,240,210,.22)"); g.addColorStop(.5, "rgba(255,240,210,0)");
        c.fillStyle = g; c.fillRect(0, 0, w, 10);
      } },
  };
  window.ckTezgah = { stil: () => { const id = sus("tezgah"); return id && TEZGAH[id] ? TEZGAH[id] : null; } };

  // ================================================================ BAŞLIK SÜSÜ (Kaptan'ın başı; s = Kaptan ölçeği, baş ortası 60s,36s)
  window.ckKaptanBaslik = function (c, s, id) {
    c.save(); c.lineJoin = "round";
    if (id === "bere-kirmizi") {
      c.translate(58 * s, 23 * s); c.rotate(-.22);
      c.fillStyle = "#d6453d"; c.beginPath(); c.ellipse(0, -3 * s, 17 * s, 9 * s, 0, Math.PI, 0); c.fill();
      c.fillStyle = "#a8322b"; yd(c, -16.5 * s, -4 * s, 33 * s, 5 * s, 2.5 * s); c.fill();
      c.fillStyle = "#ff8a80"; c.beginPath(); c.arc(1 * s, -13 * s, 3.4 * s, 0, TAU); c.fill();
    } else if (id === "basl-usta") {
      c.translate(59 * s, 23 * s); c.rotate(-.1);
      c.fillStyle = "#ffffff"; c.strokeStyle = "#d9d2c6"; c.lineWidth = 1.2 * s;
      yd(c, -11 * s, -24 * s, 22 * s, 20 * s, 3 * s); c.fill(); c.stroke();
      [[-7, -26, 6.5], [7, -26, 6.5], [0, -30, 7.5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x * s, y * s, r * s, 0, TAU); c.fill(); c.stroke(); });
      c.fillStyle = "#f6c453"; c.strokeStyle = "#b8862e"; yd(c, -12 * s, -8 * s, 24 * s, 6 * s, 2 * s); c.fill(); c.stroke();
      c.strokeStyle = "#a0521d"; c.lineWidth = 2 * s; c.beginPath(); c.arc(0, -16 * s, 3.2 * s, 0, TAU); c.stroke();
    } else {   // basl-asci
      c.translate(59 * s, 23 * s); c.rotate(-.1);
      c.fillStyle = "#ffffff"; c.strokeStyle = "#d9d2c6"; c.lineWidth = 1.2 * s;
      [[-8, -10, 6.5], [8, -10, 6.5], [0, -14, 7.5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x * s, y * s, r * s, 0, TAU); c.fill(); c.stroke(); });
      yd(c, -12 * s, -7 * s, 24 * s, 7 * s, 2 * s); c.fill(); c.stroke();
    }
    c.restore();
  };

  // ================================================================ DÜKKÂN ÖNİZLEMELERİ (44–52 px; çekirdek dpr ile keskinleştirir)
  function onTente(id) {
    return (c, w, h) => {
      const T = TENTE[id], n = 4, x0 = w * .08, sw = w * .84 / n, yuk = h * .36;
      c.fillStyle = "#7a4a2a"; c.fillRect(w * .14, h * .2, w * .05, h * .62); c.fillRect(w * .81, h * .2, w * .05, h * .62);
      c.fillStyle = "#a8743f"; yd(c, w * .06, h * .66, w * .88, h * .2, h * .05); c.fill();
      c.save(); c.translate(x0, h * .1);
      for (let i = 0; i < n; i++) {
        c.save(); c.beginPath(); c.moveTo(i * sw, 0); c.lineTo((i + 1) * sw, 0); c.lineTo((i + 1) * sw, yuk); c.quadraticCurveTo((i + .5) * sw, yuk + sw * .42, i * sw, yuk); c.closePath();
        c.fillStyle = T.renk(i); c.fill(); c.clip(); T.desen(c, i, i * sw, sw, yuk); c.restore();
      }
      c.restore();
    };
  }
  function onTabela(id) {
    return (c, w, h) => {
      const T = TABELA[id], tw = w * .86, th = h * .42, x = (w - tw) / 2, y = h * .3;
      c.strokeStyle = "#6b4a2a"; c.lineWidth = w * .03; c.beginPath(); c.moveTo(w * .3, h * .1); c.lineTo(w * .3, y); c.moveTo(w * .7, h * .1); c.lineTo(w * .7, y); c.stroke();
      T.zemin(c, x, y, tw, th);
      c.save(); c.translate(w / 2, y + th / 2); simitCiz(c, th * .3, rastgele(4)); c.restore();
    };
  }
  function onTezgah(id) {
    return (c, w, h) => {
      const T = TEZGAH[id], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, T.tezgah[0]); g.addColorStop(1, T.tezgah[1]);
      c.fillStyle = g; yd(c, w * .04, h * .04, w * .92, h * .92, w * .16); c.fill();
      const k = w * .2, b = w * .58, x0 = (w - b) / 2, y0 = (h - b) / 2 + h * .03;
      c.fillStyle = T.cerceve; yd(c, x0 - k * .3, y0 - k * .3, b + k * .6, b + k * .6, k * .4); c.fill();
      c.fillStyle = T.ic; yd(c, x0 - 1, y0 - 1, b + 2, b + 2, k * .2); c.fill();
      const hh = b / 3;
      for (let i = 0; i < 9; i++) { const x = x0 + (i % 3) * hh, y = y0 + Math.floor(i / 3) * hh; c.fillStyle = T.hucre[((i % 3) + Math.floor(i / 3)) % 2]; yd(c, x + 1, y + 1, hh - 2, hh - 2, hh * .18); c.fill(); if (T.desen) T.desen(c, x, y, hh); }
      c.save(); c.translate(x0 + hh * 1.5, y0 + hh * 1.5); simitCiz(c, hh * .38, rastgele(8)); c.restore();
    };
  }
  function onBaslik(id) {
    return (c, w, h) => {
      c.fillStyle = "#cfe8f5"; c.beginPath(); c.arc(w / 2, h / 2, w * .46, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(w / 2, h / 2, w * .46, 0, TAU); c.clip();
      const k = w / 100 * 1.5;   // Kaptan’ın başı büyütülür: baş ortası (60, 36) → (w/2, h·0,8)
      c.translate(w / 2 - 60 * k, h * .8 - 36 * k); c.scale(k, k);
      if (typeof kaptanCiz === "function") kaptanCiz(c, 100, 100, { ifade: "mutlu", azHareket: true, susler: { baslik: { id } } });
      c.restore();
    };
  }
  function onBardak(id) { return (c, w, h) => { c.fillStyle = "#f6e2c4"; c.beginPath(); c.arc(w / 2, h / 2, w * .46, 0, TAU); c.fill(); bardakCiz(c, w / 2, h * .48, h * .7, id); }; }
  window.ckSusCiz = {
    "bere-kirmizi": onBaslik("bere-kirmizi"), "basl-asci": onBaslik("basl-asci"), "basl-usta": onBaslik("basl-usta"),
    "bardak-lale": onBardak("bardak-lale"), "bardak-yaldiz": onBardak("bardak-yaldiz"),
    "tente-lale": onTente("tente-lale"), "tente-gece": onTente("tente-gece"), "tente-gokkusagi": onTente("tente-gokkusagi"),
    "tabela-cini": onTabela("tabela-cini"), "tabela-pirinc": onTabela("tabela-pirinc"),
    "tezgah-cini": onTezgah("tezgah-cini"), "tezgah-ceviz": onTezgah("tezgah-ceviz"),
  };

  // ================================================================ MEVSİM SAHNESİ (arka önbelleğe çizilir) ve PARÇACIKLAR
  window.ckMevsimSahne = function (c, w, h) {
    const ms = mevsimAl().ad, R = rastgele(41);
    if (ms === "ilkbahar") {   // kaldırımın iki ucunda lale saksıları
      const s = Math.min(26, h * .09);
      [w * .05, w * .95].forEach((x, j) => {
        const taban = h - 1;
        [["#e5486a", -.45], ["#f6c453", 0], ["#ff8fb1", .45]].forEach(([r, dx], k) => lale(c, x + dx * s, taban - s * (1.25 + (k === 1 ? .25 : 0)), s * .55, j ? r : ["#ff8fb1", "#e5486a", "#f6c453"][k]));
        c.fillStyle = "#c0623a"; c.beginPath(); c.moveTo(x - s * .55, taban - s * .7); c.lineTo(x + s * .55, taban - s * .7); c.lineTo(x + s * .4, taban); c.lineTo(x - s * .4, taban); c.closePath(); c.fill();
        c.fillStyle = "#a34d2a"; c.fillRect(x - s * .6, taban - s * .78, s * 1.2, s * .14);
      });
    } else if (ms === "sonbahar") {   // kaldırımda sarı-turuncu yapraklar
      for (let i = 0; i < 16; i++) {
        const x = R() * w, y = h - 2 - R() * h * .05, a = R() * TAU;
        c.fillStyle = ["#f29b38", "#d9692b", "#f2c14e", "#b4532a"][i % 4]; elips(c, x, y, 4.2, 2.2, a); c.fill();
      }
    }
  };
  const PARCA = { kis: [], ilkbahar: [], yaz: [], sonbahar: [] };
  // game.js yagisCiz çağırır (gökyüzü bölgesine kırpılmış): kışın seyrek kar, ilkbaharda çiçek yaprağı, yazın parıltı, sonbaharda yaprak
  window.ckMevsimParcacik = function (c, w, ust, yuk, durdu, havaTur) {
    if (azH()) return;   // az harekette mevsim parçacığı yok
    const ms = mevsimAl().ad;
    if (ms === "kis" && (havaTur === "kar" || havaTur === "yagmur" || havaTur === "firtina")) return;   // gerçek yağış varken seyrek kar eklenmez
    const l = PARCA[ms], adet = { kis: 16, ilkbahar: 9, yaz: 10, sonbahar: 8 }[ms];
    while (l.length < adet) l.push({ x: Math.random(), y: Math.random(), v: .5 + Math.random() * .5, r: 1.2 + Math.random() * 1.6, a: Math.random() * TAU, f: Math.random() * 6 });
    const zt = typeof zaman === "number" ? zaman : 0;
    l.forEach((p, i) => {
      if (!durdu && ms !== "yaz") {
        p.y += p.v * (ms === "kis" ? .0016 : .0013); p.a += .03; p.x += Math.sin(zt * .8 + p.f) * .0007 + (ms === "sonbahar" ? .0006 : 0);
        if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); } if (p.x > 1.02) p.x -= 1.04; if (p.x < -.02) p.x += 1.04;
      }
      const x = p.x * w, y = ust + p.y * yuk;
      if (ms === "kis") { c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(x, y, p.r, 0, TAU); c.fill(); }
      else if (ms === "ilkbahar") { c.fillStyle = i % 2 ? "rgba(255,183,207,.9)" : "rgba(255,209,224,.9)"; elips(c, x, y, p.r * 1.9, p.r, p.a); c.fill(); }
      else if (ms === "sonbahar") { c.fillStyle = ["#f29b38", "#d9692b", "#f2c14e"][i % 3]; elips(c, x, y, p.r * 2.2, p.r * 1.1, p.a); c.fill(); }
      else { const yy = ust + p.y * yuk * .5, al = .25 + .55 * (.5 + .5 * Math.sin(zt * 2 + p.f)); c.globalAlpha = al; yildiz4(c, x, yy, 2 + p.r, "#fff3a1"); c.globalAlpha = 1; }
    });
  };

  // ================================================================ LOGO: yılbaşında kırmızı fiyonk; 1 Ocak'ta az harekette sabit yıldız
  window.ckLogoSus = function (c, s) {
    const ms = mevsimAl();
    if (ms.yilbasi) fiyonk(c, 0, -s * .37, s * .13);
    if (yeniYilGunu() && azH()) { yildiz5(c, -s * .36, -s * .3, s * .09, "#ffe08a"); yildiz5(c, s * .4, s * .3, s * .06, "#ffd45e"); }
  };
  window.ckYildiz5 = yildiz5;
})();
