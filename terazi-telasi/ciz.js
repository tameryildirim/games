"use strict";
// Terazi Telaşı · çizim. TTCiz.yerlesim(w, h, sec) SAF yerleşim hesabıdır (DOM/ctx yok); TTCiz.sahne(ctx, g) yalnız o çıktıdan çizer.
// Oyun durumunu değiştirmez. shadowBlur kullanılmaz (parlama = yarı saydam ikinci çizim); dokular bir kez createPattern ile üretilir.
(function (kok) {
  const RENK = { zemin: "#17120a", yuzey: "#2a2010", yuzey2: "#3a2c14", yazi: "#fff6dc", soluk: "#c9b98a", vurgu: "#f0b429", sol: "#4aa8ff", sag: "#ff8a4a", iyi: "#5ad67d", tehlike: "#ff5d5d", koyu: "#0d0a05" };

  // ---------- saf yerleşim ----------
  function sigdir(olc, metin, px, maxW) {
    metin = String(metin == null ? "" : metin); px = Math.max(10, Math.round(px));
    while (px > 10 && olc(metin, px) > maxW) px--;
    if (metin && olc(metin, px) > maxW) { let m = metin; while (m.length > 1 && olc(m + "…", px) > maxW) m = m.slice(0, -1); metin = m + "…"; }
    return { px, metin };
  }
  function yerlesim(w, h, sec) {
    sec = sec || {};
    const olc = sec.olc || ((m, px) => String(m).length * px * 0.62), M = sec.metin || {};
    const siki = h < 320, ol = sec.buyukYazi ? 1.25 : 1, cx = w / 2, P = sec.onizleme === 1 ? 1 : 2;
    const kutu = (x, y, bw, bh, metin, px) => { const s = sigdir(olc, metin, px, bw - 2); return { x, y, w: bw, h: bh, px: s.px, metin: s.metin }; };
    const rafH = siki ? 40 : 56, raf = { x: 6, y: 2, w: w - 12, h: rafH };
    const karoB = siki ? 32 : 36, bosluk = 8, topW = P * karoB + (P - 1) * bosluk, kx0 = Math.round((w - topW) / 2);
    const karolar = [];
    for (let i = 0; i < P; i++) karolar.push({ x: kx0 + i * (karoB + bosluk), y: siki ? 6 : 20, w: karoB, h: karoB });
    const rafEtiket = siki ? kutu(12, 15, Math.max(20, kx0 - 20), 14, M.siradaki, 11 * ol) : kutu(12, 4, w - 24, 14, M.siradaki, 11 * ol);
    const ipucu = kutu(8, rafH + 4, w - 16, 16, M.ipucu || "", 12 * ol);
    const yayH = siki ? 12 : 24, etH = 14, pay = siki ? 18 : 26, panH = siki ? 8 : 10, ip = siki ? 50 : 64;
    const yayK = { x: Math.round(w * .1), y: h - yayH - 3, w: Math.round(w * .8), h: yayH };
    const etY = yayK.y - etH - 2, panY = etY - pay - panH, pivotY = panY - ip;
    const L = Math.round(w * .30), pw = Math.min(Math.round(w * .34), 130);
    const kefeSol = { x: cx - L - pw / 2, y: panY, w: pw, h: panH }, kefeSag = { x: cx + L - pw / 2, y: panY, w: pw, h: panH };
    const kol = { x: cx - L, y: pivotY - 4, w: 2 * L, h: 8 };
    const pwid = Math.min(84, Math.round(w * .26)), plaka = { x: cx - pwid / 2, y: pivotY + 8, w: pwid, h: ip - 4 };
    const farkEtiket = siki ? null : kutu(plaka.x + 2, plaka.y + 3, pwid - 4, 12, M.fark, 10);
    const farkYazi = siki ? { x: plaka.x + 2, y: plaka.y + 3, w: pwid - 4, h: 26, px: Math.min(24, Math.round(20 * ol)), metin: "" }
      : { x: plaka.x + 2, y: plaka.y + 15, w: pwid - 4, h: 28, px: Math.min(26, Math.round(22 * ol)), metin: "" };
    const sinirEtiket = kutu(plaka.x + 2, plaka.y + plaka.h - 15, pwid - 4, 13, M.sinir, 10 * ol);
    const etiketSol = kutu(kefeSol.x, etY, pw, etH, M.sol, 11 * ol), etiketSag = kutu(kefeSag.x, etY, pw, etH, M.sag, 11 * ol);
    const tkY = pivotY - pay - 22;
    const tekerlekSol = sec.tekerlek ? { x: kefeSol.x, y: tkY, w: pw, h: 18, px: Math.round(14 * ol), metin: "" } : null;
    const tekerlekSag = sec.tekerlek ? { x: kefeSag.x, y: tkY, w: pw, h: 18, px: Math.round(14 * ol), metin: "" } : null;
    const sy = ipucu.y + ipucu.h, serit = { x: 0, y: sy, w, h: Math.max(10, panY - sy) };
    const kilit = { x: 0, y: Math.round(serit.y + serit.h * .78) - 1, w, h: 2 };
    return { w, h, siki, ol, raf, rafEtiket, karolar, serit, kilit, kol, kefeSol, kefeSag, plaka, farkEtiket, farkYazi, sinirEtiket,
      yay: sec.yayGorunur === false ? null : yayK, yayYer: yayK, etiketSol, etiketSag, tekerlekSol, tekerlekSag, ipucu,
      pivot: { x: cx, y: pivotY }, L, ip, yigin: siki ? 4 : 6, yukR: siki ? 15 : 18 };
  }

  // ---------- dokular (bir kez) ----------
  const dokuOnbellek = {};
  function doku(ctx, tur, kalin) {
    const an = tur + (kalin ? "k" : "");
    if (dokuOnbellek[an]) return dokuOnbellek[an];
    const c = document.createElement("canvas"); c.width = c.height = 8; const x = c.getContext("2d");
    x.strokeStyle = x.fillStyle = "rgba(0,0,0," + (kalin ? .5 : .28) + ")"; x.lineWidth = kalin ? 2.2 : 1.4;
    if (tur === "nokta") { x.beginPath(); x.arc(2, 2, kalin ? 1.7 : 1.2, 0, 7); x.arc(6, 6, kalin ? 1.7 : 1.2, 0, 7); x.fill(); }
    else if (tur === "cizgi") { x.beginPath(); x.moveTo(-2, 6); x.lineTo(6, -2); x.moveTo(2, 10); x.lineTo(10, 2); x.stroke(); }
    else { x.strokeStyle = "rgba(255,93,93,.55)"; x.lineWidth = 3; x.beginPath(); x.moveTo(-2, 6); x.lineTo(6, -2); x.moveTo(2, 10); x.lineTo(10, 2); x.stroke(); }
    return (dokuOnbellek[an] = ctx.createPattern(c, "repeat"));
  }
  const yuvarlak = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function yazi(c, m, x, y, px, renk, font, hiza) {
    c.font = "800 " + px + "px " + font; c.direction = "ltr"; c.textAlign = hiza || "center"; c.textBaseline = "middle"; c.fillStyle = renk; c.fillText(m, x, y);
  }

  // ---------- yük çizimi (tür biçimle ayrılır: ağırlık = kulplu yamuk, iri = altıgen + "!", balon = daire + ip, ikiz = kapsül) ----------
  // o: { yan: 0|±1 (renk), r, font, ol, renkKoru, soluk, kalin }
  function yukCiz(c, y, x, yy, o) {
    const r = o.r, yan = o.yan || 0, ana = yan > 0 ? RENK.sol : yan < 0 ? RENK.sag : RENK.vurgu, tur = y.tip;
    c.save(); c.translate(x, yy); if (o.aci) c.rotate(o.aci); c.globalAlpha *= o.alfa == null ? 1 : o.alfa;
    c.lineWidth = 2; c.strokeStyle = RENK.koyu; c.fillStyle = ana;
    let metin = "", px = Math.round(r * (o.ol || 1) * .95);
    if (tur === "iri") {
      const R = r * 1.22; c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c[i ? "lineTo" : "moveTo"](Math.cos(a) * R, Math.sin(a) * R); } c.closePath();
      c.fillStyle = yan ? ana : "#e9a23b"; c.fill(); c.lineWidth = 3; c.stroke(); metin = y.e + "!";
    } else if (tur === "balon") {
      c.beginPath(); c.moveTo(0, r * .7); c.quadraticCurveTo(r * .35, r * 1.05, 0, r * 1.35); c.strokeStyle = RENK.yazi; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.ellipse(0, -r * .1, r * .82, r * .92, 0, 0, 7); c.fillStyle = yan ? ana : "#e8598b"; c.fill(); c.strokeStyle = RENK.koyu; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.ellipse(-r * .3, -r * .45, r * .18, r * .28, -.5, 0, 7); c.fillStyle = "rgba(255,255,255,.45)"; c.fill();
      metin = "−" + Math.abs(y.e); yy = -r * .1;
    } else if (tur === "ikiz") {
      const W = r * 2.5, H = r * 1.5; yuvarlak(c, -W / 2, -H / 2, W, H, H / 2); c.fillStyle = yan ? ana : "#2fb8a0"; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, -H / 2); c.lineTo(0, H / 2); c.stroke();
      const sol = yan < 0 ? y.b : y.a, sag = yan < 0 ? y.a : y.b;   // büyük olan dokunulan yana
      yazi(c, String(sol), -W / 4, 1, sol === y.a ? px : Math.round(px * .78), RENK.koyu, o.font);
      yazi(c, String(sag), W / 4, 1, sag === y.a ? px : Math.round(px * .78), RENK.koyu, o.font);
    } else {
      const k = tur === "kucuk" ? .8 : 1, a = r * .98 * k, b = r * .66 * k, hh = r * .78 * k;
      c.beginPath(); c.arc(0, -hh - r * .12 * k, r * .28 * k, Math.PI, 0); c.lineWidth = 3; c.stroke(); c.lineWidth = 2;
      c.beginPath(); c.moveTo(-b, -hh); c.lineTo(b, -hh); c.lineTo(a, hh); c.lineTo(-a, hh); c.closePath(); c.fill(); c.stroke();
      metin = String(Math.abs(y.e)); if (tur === "kucuk") px = Math.round(px * .8);
    }
    if (tur !== "ikiz") {
      if (yan && !o.dokusuz) { c.fillStyle = doku(c, yan > 0 ? "nokta" : "cizgi", o.renkKoru); c.fill(); }
      yazi(c, metin, 0, tur === "balon" ? -r * .08 : 1, px, RENK.koyu, o.font);
    }
    c.restore();
  }

  // ---------- sahne ----------
  // g: game.js'in kurduğu görünüm nesnesi (bkz. game.js gorunumKur)
  function sahne(c, g) {
    const Y = g.Y, w = Y.w, h = Y.h, f = g.font || "sans-serif", t = g.zaman || 0, az = !!g.azHareket, yk = !!g.yuksekKarsitlik;
    c.clearRect(0, 0, w, h);
    c.save();
    if (g.sars && !az) c.translate(Math.sin(t / 18) * g.sars, Math.cos(t / 23) * g.sars * .6);
    const cx = Y.pivot.x, py = Y.pivot.y, S = g.sinir || 6;
    // yarı ipuçları: sol mavi, sağ turuncu ince zemin
    if (!g.ortulu) {
      c.fillStyle = "rgba(74,168,255," + (g.vurguYan > 0 ? .16 : .05) + ")"; c.fillRect(0, Y.serit.y, cx, Y.serit.h + 60);
      c.fillStyle = "rgba(255,138,74," + (g.vurguYan < 0 ? .16 : .05) + ")"; c.fillRect(cx, Y.serit.y, cx, Y.serit.h + 60);
    }
    // önizleme rafı
    yuvarlak(c, Y.raf.x, Y.raf.y, Y.raf.w, Y.raf.h, 10); c.fillStyle = yk ? "#000" : RENK.yuzey; c.fill(); c.strokeStyle = yk ? "#fff" : "rgba(240,180,41,.35)"; c.lineWidth = 1.5; c.stroke();
    if (g.rafVurgu && !az) { c.strokeStyle = "rgba(240,180,41," + (.5 + .5 * Math.sin(t / 160)) + ")"; c.lineWidth = 3; c.stroke(); }
    if (Y.rafEtiket.metin) yazi(c, Y.rafEtiket.metin, Y.siki ? Y.rafEtiket.x : cx, Y.rafEtiket.y + Y.rafEtiket.h / 2, Y.rafEtiket.px, RENK.soluk, f, Y.siki ? "left" : "center");
    if (!g.ortulu) {
      Y.karolar.forEach((k, i) => {
        const o = g.oniz && g.oniz[i];
        yuvarlak(c, k.x, k.y, k.w, k.h, 7); c.fillStyle = RENK.koyu; c.fill(); c.strokeStyle = "rgba(255,246,220,.25)"; c.lineWidth = 1; c.stroke();
        if (!o) return;
        if (o.yuk.tip === "iri") {   // nabız atan kalın çerçeve (az harekette sabit)
          const n = az ? 1 : .55 + .45 * Math.sin(t / 130);
          c.strokeStyle = "rgba(255,93,93," + n + ")"; c.lineWidth = 3.5; yuvarlak(c, k.x - 2, k.y - 2, k.w + 4, k.h + 4, 9); c.stroke();
        }
        const kc = o.sikis && !az ? 1 + .25 * o.sikis : 1;
        yukCiz(c, o.yuk, k.x + k.w / 2, k.y + k.h / 2 + (o.yuk.tip === "balon" ? -2 : 1), { r: k.w * .34 * kc * (o.yuk.tip === "ikiz" ? .8 : 1), font: f, ol: Y.ol, yan: 0 });
        if (o.isaret) yazi(c, "⚠", k.x + k.w - 5, k.y + 7, 13, RENK.tehlike, f);
        if (i === 0 && g.onKarar) { yazi(c, g.onKarar > 0 ? "◀" : "▶", g.onKarar > 0 ? k.x - 10 : k.x + k.w + 10, k.y + k.h / 2, 16, g.onKarar > 0 ? RENK.sol : RENK.sag, f); }
      });
      if (Y.ipucu.metin) yazi(c, Y.ipucu.metin, cx, Y.ipucu.y + Y.ipucu.h / 2, Y.ipucu.px, "#ffb3b3", f);
    }
    // kilit çizgisi (ince kesikli + kilit simgesi)
    if (!g.ortulu && g.kilitGoster !== false) {
      c.save(); c.setLineDash([6, 5]); c.lineWidth = yk ? 3 : 1.5; c.strokeStyle = g.kilitYanik ? RENK.tehlike : "rgba(255,246,220," + (yk ? .95 : .45) + ")";
      c.beginPath(); c.moveTo(22, Y.kilit.y + 1); c.lineTo(Y.plaka.x - 6, Y.kilit.y + 1); c.moveTo(Y.plaka.x + Y.plaka.w + 6, Y.kilit.y + 1); c.lineTo(w - 22, Y.kilit.y + 1); c.stroke(); c.restore();
      yazi(c, "🔒", 11, Y.kilit.y + 1, 11, RENK.yazi, f); yazi(c, "🔒", w - 11, Y.kilit.y + 1, 11, RENK.yazi, f);
    }
    // sınır yayı (−sinir … +sinir çentikli; ibre = d; dış bölgeler taralı)
    if (Y.yay) {
      const q = Y.yay, mid = q.y + q.h / 2, ad = (q.w - 16) / (2 * S);
      yuvarlak(c, q.x, q.y, q.w, q.h, q.h / 2); c.fillStyle = yk ? "#000" : RENK.yuzey; c.fill();
      c.fillStyle = doku(c, "tara"); const tw = Math.max(6, ad * .9);
      yuvarlak(c, q.x, q.y, tw, q.h, q.h / 2); c.fill(); yuvarlak(c, q.x + q.w - tw, q.y, tw, q.h, q.h / 2); c.fill();
      for (let i = -S; i <= S; i++) {
        const x = cx - i * ad, buyuk = i === 0 || Math.abs(i) === S;
        c.strokeStyle = Math.abs(i) === S ? RENK.tehlike : i === 0 ? RENK.iyi : "rgba(255,246,220,.5)"; c.lineWidth = buyuk ? 2.5 : 1.2;
        c.beginPath(); c.moveTo(x, mid - (buyuk ? q.h * .38 : q.h * .22)); c.lineTo(x, mid + (buyuk ? q.h * .38 : q.h * .22)); c.stroke();
      }
      if (!g.farkGizli && !g.ortulu) {
        const x = cx - Math.max(-S - .6, Math.min(S + .6, g.ibre == null ? g.d : g.ibre)) * ad;
        c.fillStyle = Math.abs(g.d) >= S ? RENK.tehlike : g.d === 0 ? RENK.iyi : RENK.vurgu;
        c.beginPath(); c.moveTo(x, q.y + q.h - 2); c.lineTo(x - 6, q.y - 3); c.lineTo(x + 6, q.y - 3); c.closePath(); c.fill(); c.strokeStyle = RENK.koyu; c.lineWidth = 1.5; c.stroke();
      }
    }
    // kefe etiketleri
    const etAlfa = g.renkKoru ? 1 : .6;
    c.globalAlpha = etAlfa;
    yazi(c, "◀ " + Y.etiketSol.metin, Y.etiketSol.x + Y.etiketSol.w / 2, Y.etiketSol.y + Y.etiketSol.h / 2, Y.etiketSol.px, RENK.sol, f);
    yazi(c, Y.etiketSag.metin + " ▶", Y.etiketSag.x + Y.etiketSag.w / 2, Y.etiketSag.y + Y.etiketSag.h / 2, Y.etiketSag.px, RENK.sag, f);
    c.globalAlpha = 1;
    // terazi: direk + kol + kefeler
    const aci = (g.aci || 0) * Math.PI / 180, L = Y.L, ex = Math.cos(aci) * L, ey = Math.sin(aci) * L;
    const uc = [{ x: cx - ex, y: py + ey, yan: 1, K: Y.kefeSol, yuk: g.sol || [], yay: g.kefeYay ? g.kefeYay.sol : 0 }, { x: cx + ex, y: py - ey, yan: -1, K: Y.kefeSag, yuk: g.sag || [], yay: g.kefeYay ? g.kefeYay.sag : 0 }];
    c.strokeStyle = yk ? "#fff" : "#8a6a1c"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx, py); c.lineTo(cx, Y.yayYer.y - 2); c.stroke();
    c.fillStyle = yk ? "#fff" : "#8a6a1c"; c.beginPath(); c.moveTo(cx - 26, Y.yayYer.y - 1); c.lineTo(cx + 26, Y.yayYer.y - 1); c.lineTo(cx + 14, Y.yayYer.y - 9); c.lineTo(cx - 14, Y.yayYer.y - 9); c.closePath(); c.fill();
    const titre = g.titre && !az ? Math.sin(t / 28) * g.titre : 0;
    uc.forEach(u => {
      const panY = u.y + Y.ip + u.yay + titre * u.yan, K = u.K, px = u.x - K.w / 2;
      u.panY = panY;
      c.strokeStyle = "rgba(255,246,220,.55)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(u.x, u.y); c.lineTo(px + 6, panY); c.moveTo(u.x, u.y); c.lineTo(px + K.w - 6, panY); c.stroke();
      c.beginPath(); c.moveTo(px, panY); c.lineTo(px + K.w, panY); c.quadraticCurveTo(u.x, panY + K.h * 2.6, px, panY); c.closePath();
      c.fillStyle = u.yan > 0 ? RENK.sol : RENK.sag; c.fill(); c.fillStyle = doku(c, u.yan > 0 ? "nokta" : "cizgi", g.renkKoru); c.fill();
      c.strokeStyle = RENK.koyu; c.lineWidth = 2; c.stroke();
      if (g.ortulu) return;
      // yığın: en çok Y.yigin yük + "+n"
      const l = u.yuk, ust = Y.yigin, sira = Math.min(3, Math.max(1, Math.floor(K.w / (Y.yukR * 1.7)))), r = Y.yukR * .62;
      const gost = l.length > ust ? l.slice(l.length - (ust - 1)) : l;
      gost.forEach((o, i) => {
        const kol = i % sira, satir = Math.floor(i / sira), adet = Math.min(sira, gost.length - satir * sira);
        const x = u.x + (kol - (adet - 1) / 2) * r * 2.25, y = panY - r - 1 - satir * r * 1.95;
        yukCiz(c, o.yuk, x, y + (o.yuk.tip === "balon" ? -r * 1.2 : 0), { r, font: f, ol: Y.ol, yan: u.yan, renkKoru: g.renkKoru });
        if (g.halka && g.halka.i === o.i && o.yuk.tip !== "kucuk") { c.strokeStyle = RENK.tehlike; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 1.5, 0, 7); c.stroke(); yazi(c, "!", x + r * 1.5, y - r * 1.2, 14, RENK.tehlike, f); }
      });
      if (l.length > ust) yazi(c, "+" + (l.length - (ust - 1)), u.x + K.w / 2 - 10, panY - 8, 11, RENK.yazi, f);
    });
    c.strokeStyle = g.altin ? "#ffe27a" : yk ? "#fff" : RENK.vurgu; c.lineWidth = 7;
    c.beginPath(); c.moveTo(uc[0].x, uc[0].y); c.lineTo(uc[1].x, uc[1].y); c.stroke();
    if (g.altin) { c.strokeStyle = "rgba(255,226,122,.35)"; c.lineWidth = 15; c.stroke(); }
    c.fillStyle = RENK.koyu; c.beginPath(); c.arc(cx, py, 5, 0, 7); c.fill();
    // mil plakası: büyük fark sayısı + ağır yan oku + SINIR
    const p = Y.plaka, teh = g.tehlike || 0;
    yuvarlak(c, p.x, p.y, p.w, p.h, 10); c.fillStyle = yk ? "#000" : teh >= 1 ? "#4a1616" : RENK.yuzey2; c.fill();
    c.strokeStyle = teh > 0 ? RENK.tehlike : g.tamIsik ? RENK.iyi : RENK.vurgu; c.lineWidth = teh > 0 ? 3 : 2; c.stroke();
    if (Y.farkEtiket && Y.farkEtiket.metin) yazi(c, Y.farkEtiket.metin, cx, Y.farkEtiket.y + Y.farkEtiket.h / 2, Y.farkEtiket.px, RENK.soluk, f);
    const fy = Y.farkYazi.y + Y.farkYazi.h / 2;
    if (g.ortulu) yazi(c, "⏸", cx, fy, Y.farkYazi.px, RENK.soluk, f);
    else if (g.farkGizli) yazi(c, g.tamIsik ? "0 ✓" : "?", cx, fy, Y.farkYazi.px, g.tamIsik ? RENK.iyi : RENK.soluk, f);
    else {
      const d = g.d, buy = g.farkZip && !az ? 1 + .35 * g.farkZip : 1;
      yazi(c, d === 0 ? "0" : String(Math.abs(d)), cx, fy, Math.round(Y.farkYazi.px * buy), d === 0 ? RENK.iyi : Math.abs(d) >= S ? RENK.tehlike : RENK.yazi, f);
      if (d === 0) yazi(c, "✓", cx + Y.farkYazi.px * .8, fy, Math.round(Y.farkYazi.px * .6), RENK.iyi, f);
      else yazi(c, d > 0 ? "◀" : "▶", d > 0 ? cx - Y.farkYazi.px * .95 : cx + Y.farkYazi.px * .95, fy, Math.round(Y.farkYazi.px * .55), d > 0 ? RENK.sol : RENK.sag, f);
    }
    if (Y.sinirEtiket.metin) yazi(c, Y.sinirEtiket.metin, cx, Y.sinirEtiket.y + Y.sinirEtiket.h / 2, Y.sinirEtiket.px, teh > 0 ? "#ffb3b3" : RENK.soluk, f);
    // eğitim tekerleği: gittiği kefenin üstünde "→ yeni fark"
    if (g.tekerlek && !g.ortulu) {
      const q = g.tekerlek.yan > 0 ? Y.tekerlekSol : Y.tekerlekSag;
      if (q) yazi(c, g.tekerlek.metin, q.x + q.w / 2, q.y + q.h / 2, q.px, g.tekerlek.tur === "iyi" ? RENK.iyi : g.tekerlek.tur === "kotu" ? RENK.tehlike : "rgba(255,246,220,.75)", f);
    }
    // düşen yük
    if (g.dusen && !g.ortulu) {
      const D = g.dusen, r = Y.yukR * (D.yuk.tip === "iri" ? 1.05 : 1), hedef = D.xo > 0 ? uc[0] : uc[1];
      const pp = D.y / 1000, k = Math.min(1, Math.max(0, (pp - .08) / .62)), kay = k * k * (3 - 2 * k);
      const y0 = Y.serit.y + r + 2, yEnd = (hedef.panY || Y.kefeSol.y) - r;
      const yy = y0 + (yEnd - y0) * pp;
      const x = cx - D.xo * (cx - Y.kefeSol.x - Y.kefeSol.w / 2) * kay + (az || D.kilitli ? 0 : Math.sin(t / 240 + D.i) * 2.5 * (1 - pp));
      if (D.hizli && !az) { c.strokeStyle = "rgba(255,246,220,.35)"; c.lineWidth = r; c.lineCap = "round"; c.beginPath(); c.moveTo(x, yy - r * 2.6); c.lineTo(x, yy - r * .6); c.stroke(); }
      if (D.hayalet) { c.globalAlpha = .4; yazi(c, D.hayalet > 0 ? "◀" : "▶", x + (D.hayalet > 0 ? -r * 1.9 : r * 1.9), yy, 16, RENK.yazi, f); c.globalAlpha = 1; }
      yukCiz(c, D.yuk, x, yy, { r, font: f, ol: Y.ol, yan: D.yan, renkKoru: g.renkKoru });
      yazi(c, D.yan > 0 ? "◀" : "▶", x + (D.yan > 0 ? -r * 1.45 : r * 1.45), yy, 13, D.yan > 0 ? RENK.sol : RENK.sag, f);
      if (D.kilitli) yazi(c, "🔒", x, yy - r * 1.5, 11, RENK.yazi, f);
      if (D.isaret) yazi(c, "⚠", x + r * 1.1, yy - r * 1.1, 15, RENK.tehlike, f);
      if (D.bekle && !az) { c.strokeStyle = "rgba(240,180,41," + (.4 + .4 * Math.sin(t / 150)) + ")"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, yy, r * 1.6 + Math.sin(t / 150) * 2, 0, 7); c.stroke(); }
      g._dusenXY = { x, y: yy };
    }
    // saçılan yükler (devrilme) ve parçacıklar
    if (g.sacilan) for (const s of g.sacilan) yukCiz(c, s.yuk, s.x, s.y, { r: Y.yukR * .62, font: f, ol: Y.ol, yan: s.yan, aci: s.rot, alfa: s.a, renkKoru: g.renkKoru });
    if (g.parca) for (const q of g.parca) { c.globalAlpha = Math.max(0, Math.min(1, q.a)); c.fillStyle = q.renk; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    if (g.dalgaHalka) for (const q of g.dalgaHalka) { c.strokeStyle = "rgba(255,226,122," + Math.max(0, q.a) + ")"; c.lineWidth = 3; c.beginPath(); c.arc(cx, py + 20, q.r, 0, 7); c.stroke(); }
    // sanal parmak (öğretici / demo / eğitim)
    if (g.parmak) for (const q of [].concat(g.parmak)) { c.globalAlpha = q.a == null ? 1 : q.a; yazi(c, "👆", q.x, q.y + (az ? 0 : Math.sin(t / 200) * 4), 30, "#fff", f); c.globalAlpha = 1; }
    c.restore();
    // tehlike: kenar kızarması + taralı "!" çerçeve (yalnız renkle değil)
    if (g.kizar > 0) {
      c.save(); c.globalAlpha = Math.min(1, g.kizar) * (az ? .8 : .6 + .3 * Math.sin(t / 120));
      c.strokeStyle = doku(c, "tara"); c.lineWidth = 12; c.strokeRect(0, 0, w, h); c.strokeStyle = "rgba(255,93,93,.5)"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
      c.globalAlpha = 1; yazi(c, "!", 12, Y.serit.y + 14, 18, RENK.tehlike, f); yazi(c, "!", w - 12, Y.serit.y + 14, 18, RENK.tehlike, f); c.restore();
    }
    if (g.parlak > 0) { c.fillStyle = "rgba(90,214,125," + Math.min(.28, g.parlak * .28) + ")"; c.fillRect(0, 0, w, h); }
    if (g.ortulu) { c.fillStyle = "rgba(13,10,5,.55)"; c.fillRect(0, 0, w, h); if (g.ortuMetin) yazi(c, g.ortuMetin, cx, Y.serit.y + Y.serit.h * .4, 20, RENK.yazi, f); }
  }

  // öğretici mini figürleri: küçük bir tuvale sahne kurar (game.js'ten bağımsız, salt çizim)
  function figur(cv, ad, sec) {
    sec = sec || {};
    const w = cv.clientWidth || 260, hh = cv.clientHeight || 190, dpr = Math.min(2, (typeof devicePixelRatio === "number" && devicePixelRatio) || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
    const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const font = sec.font || "sans-serif", olc = (m, px) => { c.font = "800 " + px + "px " + font; return c.measureText(m).width; };
    const M = sec.metin || {}, t = sec.zaman || 0, dng = (t % 3000) / 3000;
    const Y = yerlesim(w, hh, { onizleme: 2, yayGorunur: ad === "fark" || ad === "yay", tekerlek: ad === "tek1", metin: { siradaki: M.siradaki, sinir: M.sinir, fark: M.fark, sol: M.sol, sag: M.sag, ipucu: "" }, olc });
    const ag = v => ({ tip: "agirlik", e: v, a: 0, b: 0 }), k = (i, y) => ({ i, yuk: y });
    const g = { Y, font, zaman: t, sinir: 6, d: 0, aci: 0, sol: [], sag: [], oniz: [{ yuk: ag(2) }, { yuk: ag(1) }], azHareket: sec.azHareket, renkKoru: sec.renkKoru, kilitGoster: true };
    const dus = (v, yan, y, ek) => Object.assign({ yuk: v, yan, xo: yan, y, i: 0 }, ek || {});
    if (ad === "terazi") { g.sol = [k(0, ag(3))]; g.sag = [k(1, ag(1))]; g.d = 2; g.aci = 4.7; g.dusen = dus(ag(2), -1, 200 + dng * 500); }
    else if (ad === "yon") { const sol = dng < .5; g.d = 0; g.dusen = dus(ag(3), sol ? 1 : -1, 250 + (dng % .5) * 600); g.vurguYan = sol ? 1 : -1; g.parmak = { x: sol ? w * .25 : w * .75, y: Y.serit.y + Y.serit.h * .55 }; }
    else if (ad === "kilit") { const y = 400 + dng * 600; g.d = 2; g.aci = 4.7; g.sol = [k(0, ag(2))]; g.dusen = dus(ag(2), -1, y, { kilitli: y >= 780 }); g.kilitYanik = y >= 780; }
    else if (ad === "fark") { g.sol = [k(0, ag(3)), k(1, ag(2))]; g.sag = [k(2, ag(1))]; g.d = 4; g.aci = 9.3; g.titre = 0; g.tehlike = 0; }
    else if (ad === "tam") { const once = dng < .5; g.sol = once ? [k(0, ag(3))] : []; g.sag = once ? [k(1, ag(1))] : []; g.d = once ? 2 : 0; g.aci = once ? 4.7 : 0; g.dusen = once ? dus(ag(2), -1, 300 + dng * 1400) : null; g.tamIsik = !once; g.parlak = once ? 0 : 1 - (dng - .5) * 2; }
    else if (ad === "zincir") { g.d = 0; g.tamIsik = true; g.altin = true; }
    else if (ad === "raf") { g.rafVurgu = true; g.d = 1; g.aci = 2.3; g.sol = [k(0, ag(1))]; g.dusen = dus(ag(3), 1, 300 + dng * 400); }
    else if (ad === "iri") { g.oniz = [{ yuk: { tip: "iri", e: 8, a: 0, b: 0 } }, { yuk: ag(2) }]; g.sol = [k(0, ag(2))]; g.d = 2; g.aci = 4.7; g.dusen = dus(ag(1), 1, 300 + dng * 400); }
    else if (ad === "balon") { g.sol = [k(0, ag(4))]; g.d = 4; g.aci = 9.3; g.dusen = dus({ tip: "balon", e: -3, a: 0, b: 0 }, 1, 300 + dng * 400); }
    else if (ad === "tek") { g.oniz = [{ yuk: ag(2) }]; Y.karolar.length = 1; g.d = 1; g.aci = 2.3; g.sol = [k(0, ag(1))]; g.dusen = dus(ag(3), -1, 300 + dng * 400); }
    else if (ad === "gizli") { g.farkGizli = true; g.aci = 7; g.d = 3; g.sol = [k(0, ag(3))]; g.dusen = dus(ag(2), -1, 300 + dng * 400); }
    else if (ad === "ikiz") { g.d = 0; g.dusen = dus({ tip: "ikiz", e: 3, a: 8, b: 5 }, dng < .5 ? 1 : -1, 300 + (dng % .5) * 800); }
    sahne(c, g);
    return g;
  }

  const TTCiz = { RENK, yerlesim, sahne, yukCiz, figur, sigdir, _dokuSay: () => Object.keys(dokuOnbellek).length };
  kok.TTCiz = TTCiz;
  if (typeof module !== "undefined" && module.exports) module.exports = TTCiz;
})(typeof window !== "undefined" ? window : globalThis);
