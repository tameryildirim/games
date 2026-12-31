"use strict";
// Yörünge Sekmesi · tuval çizimi. Durumdan kare çizer; oyun kuralı bilmez (geometriyi YS.pencere'den okur).
// YSCiz.olustur(canvas) bağımsız bir çizici verir (oyun, örnek oynama ve öğretici figürleri ayrı çizici kullanır).
// Kurallar: yalnız hedef (i+1) halkası çizilir · shadowBlur yok · gövdeler ve yıldız zemini offscreen önbellekte ·
// tuval yazıları en az 12 px, ölçülüp tuval içine kelepçelenir · hiçbir bilgi yalnız renkle verilmez (kesik çizgi, tarama, biçim).
(function (kok) {
  const YS = kok.YS, TAU = Math.PI * 2;
  const YAZI = 'system-ui, -apple-system, "Segoe UI", "Noto Sans", Arial, sans-serif';
  // bölge paleti: [zemin, zemin2 (yıldız rengi), gezegen çiftleri ×3]
  const BOLGE = [
    { zemin: "#0b0a24", yildiz: "#cdd6ff", g: [["#b9c0d6", "#7d86a3"], ["#8fb7e8", "#4d78b8"], ["#e6d9b0", "#a8935a"]] },
    { zemin: "#1a0a14", yildiz: "#ffd0c0", g: [["#e2725b", "#9b3a2a"], ["#f0a35e", "#b0602a"], ["#c98f8f", "#7c4a4a"]] },
    { zemin: "#0d1226", yildiz: "#ffe9b0", g: [["#e8c97a", "#a8843a"], ["#d9a0e8", "#8a4fa8"], ["#8fd6c8", "#3f8f80"]] },
    { zemin: "#06141f", yildiz: "#d8f4ff", g: [["#bfe9f7", "#6fb3cf"], ["#e8f6fb", "#9cc7d8"], ["#9db8f0", "#5670b8"]] },
    { zemin: "#1c1206", yildiz: "#fff2c8", g: [["#ffcf5c", "#c98a1a"], ["#ff9d5c", "#c0561a"], ["#f2e6b8", "#b0a060"]] },
    { zemin: "#07040f", yildiz: "#e0c8ff", g: [["#b48cf2", "#6a3fb8"], ["#5cd0e8", "#1f8fa8"], ["#f28cc0", "#b03f78"]] }
  ];
  const KORU = { zemin: "#05070f", yildiz: "#ffffff", g: [["#9ec5ff", "#2f6fd0"], ["#ffc266", "#c26a00"], ["#f2f2f2", "#8a8a8a"]] };
  const RENK = { halka: "#7dd3fc", yay: "#fde047", ipek: "#f5d0fe", yildiz: "#ffe9a8", iz: "#93c5fd", kotu: "#fb7185", iyi: "#86efac", yazi: "#ffffff", altin: "#fbbf24" };
  const RENK_KORU = { halka: "#ffffff", yay: "#ffb000", ipek: "#ffffff", yildiz: "#ffffff", iz: "#8ec5ff", kotu: "#ffb000", iyi: "#8ec5ff", yazi: "#ffffff", altin: "#ffb000" };
  const kuyruk = { renk: "", desen: "duz", parca: "nokta" };   // takılı süslerden (game.js susDegisti) gelir

  function govdeCiz(tip, rpx, pal, kalin) {
    const pay = Math.ceil(rpx * .75) + 3, n = Math.ceil((rpx + pay) * 2), cv = document.createElement("canvas"); cv.width = cv.height = n;
    const c = cv.getContext("2d"), m = n / 2, a = pal[0], b = pal[1];
    if (tip === 3) { c.strokeStyle = b; c.lineWidth = Math.max(2, rpx * .16); c.beginPath(); c.ellipse(m, m, rpx * 1.6, rpx * .5, -.35, Math.PI * .95, Math.PI * 2.05); c.stroke(); }
    c.beginPath(); c.arc(m, m, rpx, 0, TAU); c.fillStyle = a; c.fill();
    c.save(); c.clip(); c.strokeStyle = b; c.fillStyle = b; c.lineWidth = Math.max(1.5, rpx * (kalin ? .2 : .12));
    if (tip === 1) for (let y = -rpx; y < rpx; y += rpx * .5) { c.beginPath(); c.moveTo(m - rpx, m + y); c.quadraticCurveTo(m, m + y + rpx * .25, m + rpx, m + y); c.stroke(); }
    else if (tip === 2) [[-.4, -.3, .22], [.3, -.45, .15], [.35, .25, .26], [-.25, .45, .17], [0, 0, .12]].forEach(k => { c.beginPath(); c.arc(m + k[0] * rpx, m + k[1] * rpx, k[2] * rpx, 0, TAU); c.fill(); });
    else if (tip === 4) for (let x = -2 * rpx; x < 2 * rpx; x += rpx * .42) { c.beginPath(); c.moveTo(m + x, m - rpx); c.lineTo(m + x + rpx, m + rpx); c.stroke(); }
    else if (tip === 5) { c.beginPath(); c.arc(m, m + rpx * .9, rpx * 1.1, 0, TAU); c.fill(); }
    else if (tip === 0) [[-.35, -.25, .2], [.3, .1, .28], [-.1, .5, .14]].forEach(k => { c.beginPath(); c.arc(m + k[0] * rpx, m + k[1] * rpx, k[2] * rpx, 0, TAU); c.stroke(); });
    c.globalAlpha = .3; c.fillStyle = "#000"; c.beginPath(); c.arc(m, m, rpx + 1, 0, TAU); c.arc(m - rpx * .3, m - rpx * .3, rpx * 1.02, 0, TAU, true); c.fill("evenodd");
    c.restore();
    c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 2; c.beginPath(); c.arc(m, m, rpx, 0, TAU); c.stroke();
    if (tip === 3) { c.strokeStyle = b; c.lineWidth = Math.max(2, rpx * .16); c.beginPath(); c.ellipse(m, m, rpx * 1.6, rpx * .5, -.35, -.05 * Math.PI, Math.PI * 1.05); c.stroke(); }
    return cv;
  }
  function zeminCiz(pal) {
    const n = 256, cv = document.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d");
    c.fillStyle = pal.zemin; c.fillRect(0, 0, n, n);
    let s = 12345; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    c.fillStyle = pal.yildiz;
    for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, b = r(); c.globalAlpha = .25 + b * .6; const k = b > .86 ? 2 : 1; c.fillRect(x | 0, y | 0, k, k); }
    c.globalAlpha = 1;
    return cv;
  }

  function olustur(cv) {
    let c = null;
    try { c = cv.getContext("2d", { desynchronized: true, alpha: false }); } catch (e) { c = null; }
    if (!c) c = cv.getContext("2d");
    const R = { cv, c, w: cv.width, h: cv.height, dpr: 1, parc: [], etk: [], kuyrukIz: [], onb: {}, kareNo: 0,
      son: { halkalar: [], etiketler: [], parcacik: 0, desen: false, kuyruk: null, olcek: 0, yildizR: 0 } };
    R.boyut = (w, h, dpr) => { R.dpr = dpr || 1; R.w = w; R.h = h; cv.width = Math.round(w * R.dpr); cv.height = Math.round(h * R.dpr); R.onb = {}; };
    R.temizle = () => { R.parc.length = 0; R.etk.length = 0; R.kuyrukIz.length = 0; };
    // dünya koordinatında parçacık patlaması
    R.patlat = (x, y, adet, o) => {
      o = o || {};
      for (let i = 0; i < adet; i++) { const a = Math.random() * TAU, v = (o.hiz || 26) * (.4 + Math.random() * .8); R.parc.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, omur: (o.omur || 520) * (.6 + Math.random() * .6), renk: o.renk || "", b: o.b || 1 }); }
      if (R.parc.length > 160) R.parc.splice(0, R.parc.length - 160);
    };
    // o: { ad, metin, alt, x, y (dünya), omur (ms; 0 = kalıcı), renk, buyuk, sabit }
    R.etiket = o => { if (o.ad) R.etk = R.etk.filter(e => e.ad !== o.ad); R.etk.push(Object.assign({ t: 0, omur: 900 }, o)); if (R.etk.length > 8) R.etk.shift(); };
    R.etiketSil = ad => { R.etk = R.etk.filter(e => e.ad !== ad); };
    R.durum = () => R.son;

    R.ciz = G => {
      const S = G.S, l = S.Z.l, w = R.w, h = R.h, ol = G.olcek, kamY = G.kamY, dt = Math.min(100, Math.max(0, G.dt || 0)), az = !!G.az, koru = !!G.renkKoru;
      const pal = koru ? KORU : BOLGE[(G.bolge | 0) % 6], rk = koru ? RENK_KORU : RENK, fs = Math.max(12, Math.round(13 * (G.ol || 1)));
      const ox = (w - 100 * ol) / 2, X = x => ox + x * ol, Y = y => h - (y - kamY) * ol;
      const A = l[S.i], B = l[S.i + 1], ustY = kamY + h / ol, simdi = G.simdi || 0; let yard = G.yardim || { yay: 0, ok: 0, isik: false };
      R.kareNo++;
      c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.lineCap = "round"; c.lineJoin = "round";
      // --- zemin (önbellekli karo; paralaks az harekette yok) ---
      const zk = "z" + (koru ? "k" : G.bolge | 0); let zc = R.onb[zk]; if (!zc) zc = R.onb[zk] = zeminCiz(pal);
      const kay = az ? 0 : ((kamY * ol * .3) % 256 + 256) % 256;
      for (let yy = kay - 256; yy < h; yy += 256) for (let xx = 0; xx < w; xx += 256) c.drawImage(zc, xx, yy);
      // --- izler ---
      c.lineWidth = 2; c.strokeStyle = rk.iz;
      (G.izler || []).forEach((z, n, d) => { c.globalAlpha = .18 + .22 * (n + 1) / d.length; c.beginPath(); c.moveTo(X(z.x1), Y(z.y1)); c.lineTo(X(z.x2), Y(z.y2)); c.stroke(); });
      c.globalAlpha = 1;
      // --- hayalet iz (önceki denemenin ölümcül uçuşu) ---
      const hy = G.hayalet;
      if (hy && l[hy.i]) {
        const P = l[hy.i]; c.globalAlpha = .38; c.strokeStyle = rk.yazi; c.lineWidth = 1.5; c.setLineDash([5, 6]);
        c.beginPath(); c.moveTo(X(hy.px), Y(hy.py)); c.lineTo(X(hy.px + hy.vx * hy.uz), Y(hy.py + hy.vy * hy.uz)); c.stroke(); c.setLineDash([]);
        isaretCiz(P, hy.thBirak, hy.thKenar, hy.zamanHata, .5);
        c.globalAlpha = 1;
      }
      // --- gezegenler (yalnız görünür indeks penceresi) ---
      for (let j = Math.max(0, S.i - 3); j < l.length; j++) {
        const g = l[j]; if (g.y - g.rg * 2 > ustY) break; if (g.y + g.rg * 2 < kamY) continue;
        const rpx = Math.max(6, Math.round(g.rg * ol)), tip = (g.tip | 0) % 6, key = "g" + tip + "|" + rpx + "|" + (koru ? "k" : G.bolge | 0);
        let gc = R.onb[key]; if (!gc) gc = R.onb[key] = govdeCiz(tip, rpx, pal.g[tip % 3], koru);
        c.globalAlpha = j >= S.i + 2 ? .5 : 1; c.drawImage(gc, Math.round(X(g.x) - gc.width / 2), Math.round(Y(g.y) - gc.height / 2)); c.globalAlpha = 1;
        const ys = YS.ESIKLER.indexOf(j);
        if (ys >= 0 && !G.demo) { c.font = "800 " + (fs + 2) + "px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = rk.altin; c.globalAlpha = j > S.i ? .95 : .4; c.fillText("★".repeat(ys + 1), X(g.x), Y(g.y)); c.globalAlpha = 1; }
        if (j === G.sonOlumI && j >= S.i) { c.font = "800 " + fs + "px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = rk.yazi; c.globalAlpha = .5; c.fillText("✕", X(g.x) + rpx + 9, Y(g.y) - rpx - 2); c.globalAlpha = 1; }
        if (G.rekorI > 0 && j === G.rekorI && j > S.i) {
          c.globalAlpha = .55; c.strokeStyle = rk.altin; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(X(4), Y(g.y)); c.lineTo(X(96), Y(g.y)); c.stroke(); c.setLineDash([]);
          c.font = "800 " + fs + "px " + YAZI; c.textBaseline = "bottom"; c.fillStyle = rk.altin;
          const m = "🚩 " + (G.rekorMetin || ""), mw = c.measureText(m).width, sol = g.x > 50; c.textAlign = "left";
          c.fillText(m, sol ? Math.max(4, X(6)) : Math.min(w - 4 - mw, X(94) - mw), Y(g.y) - 3); c.globalAlpha = 1;
        }
      }
      const halkalar = [];
      const iskada = S.faz === "bitti" && S.neden !== "tamam", canli = S.faz !== "bitti" || iskada;   // ıskada halka ve yay ekranda kalır: hata okunsun
      // --- bulunulan yörünge ---
      if (A && canli) { c.globalAlpha = .22; c.strokeStyle = rk.yazi; c.lineWidth = 1; c.beginPath(); c.arc(X(A.x), Y(A.y), A.ro * ol, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      const P0 = YS.konum(S);
      // --- fırlatma yayı (ana yardım): pencere = kalın yay, ipek uçları taralı, dönüş yönü eşiğinde çentik ---
      let pw = null;
      if (A && B && (S.faz === "yorunge" || S.faz === "otur" || S.faz === "donus" || iskada)) pw = YS.pencere(A, B);
      if (iskada && yard.yay < .6) yard = { yay: .6, ok: 0, isik: false };
      if (pw && yard.yay > 0) {
        const s = S.yon, k = pw.kenar[s], ip = pw.ipek[s], cx = X(A.x), cy = Y(A.y), r = A.ro * ol, parla = S.agirHak || S.agirBekle;
        const nab = az ? 0 : (G.yakitOran < .25 ? .25 * Math.sin(simdi / 60) : .12 * Math.sin(simdi / 220));
        if (parla) { c.globalAlpha = .28 * yard.yay; c.strokeStyle = rk.ipek; c.lineWidth = 15; c.beginPath(); c.arc(cx, cy, r, -k[0], -k[1], s === 1); c.stroke(); }
        c.globalAlpha = Math.max(0, Math.min(1, yard.yay * (.9 + nab))); c.strokeStyle = rk.yay; c.lineWidth = koru ? 8 : 7; c.lineCap = "butt";
        c.beginPath(); c.arc(cx, cy, r, -ip[0], -ip[1], s === 1); c.stroke();
        // ipek uçları: açık renk + çapraz tarama
        c.strokeStyle = rk.ipek; c.beginPath(); c.arc(cx, cy, r, -k[0], -ip[0], s === 1); c.stroke(); c.beginPath(); c.arc(cx, cy, r, -ip[1], -k[1], s === 1); c.stroke();
        c.strokeStyle = "#000"; c.lineWidth = koru ? 2 : 1.5;
        const tara = (a0, a1) => { const n = Math.max(2, Math.round(Math.abs(a1 - a0) * r / 5)); for (let q = 0; q <= n; q++) { const a = a0 + (a1 - a0) * q / n, ca = Math.cos(a), sa = Math.sin(a), e = .09; c.beginPath(); c.moveTo(cx + (r - 4) * Math.cos(a - e), cy - (r - 4) * Math.sin(a - e)); c.lineTo(cx + (r + 4) * Math.cos(a + e), cy - (r + 4) * Math.sin(a + e)); c.stroke(); } };
        tara(k[0], ip[0]); tara(ip[1], k[1]);
        // dönüş yönü çentiği + ok uçları (erken yan: aynı yön, geç yan: ters yön)
        const ac = pw.cevir[s], nx = Math.cos(ac), ny = -Math.sin(ac);
        c.strokeStyle = rk.yazi; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(cx + nx * (r - 8), cy + ny * (r - 8)); c.lineTo(cx + nx * (r + 8), cy + ny * (r + 8)); c.stroke();
        const okUcu = (a, yon) => { const px = cx + (r + 11) * Math.cos(a), py = cy - (r + 11) * Math.sin(a), tx = -yon * Math.sin(a), ty = -yon * Math.cos(a), ux = Math.cos(a), uy = -Math.sin(a); c.beginPath(); c.moveTo(px - tx * 4 + ux * 3.5, py - ty * 4 + uy * 3.5); c.lineTo(px + tx * 4, py + ty * 4); c.lineTo(px - tx * 4 - ux * 3.5, py - ty * 4 - uy * 3.5); c.stroke(); };
        if (r > 26) { okUcu(ac - s * .2, s); okUcu(ac + s * .2, -s); }
        c.globalAlpha = 1;
      }
      // --- hedef halka: YALNIZ i+1 (kesikli + kalın) ---
      if (B && canli) {
        halkalar.push(S.i + 1);
        const dv = az ? 1 : Math.min(1, (simdi - (G.devirT || -1e9)) / 180), rr = B.Rh * ol * (.55 + .45 * dv), cx = X(B.x), cy = Y(B.y);
        const acik = !!(yard.isik && S.faz === "yorunge" && YS.pencerede(S));
        const nab = az ? 0 : (G.yakitOran < .25 ? Math.sin(simdi / 60) : Math.sin(simdi / 260));
        c.globalAlpha = .1; c.fillStyle = rk.halka; c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.arc(cx, cy, rr * (1 - (B.q || .3)), 0, TAU, true); c.fill("evenodd");
        c.globalAlpha = (.8 + .15 * nab) * (.4 + .6 * dv); c.strokeStyle = acik ? rk.iyi : rk.halka; c.lineWidth = acik ? 6 : (koru ? 4 : 3.2); c.setLineDash([9, 7]); c.lineDashOffset = az ? 0 : -(simdi / 60) % 16;
        c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; c.globalAlpha = 1;
        if (acik) { c.font = "800 " + (fs + 6) + "px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = rk.iyi; c.fillText("✓", cx, Math.max(fs, cy - rr - fs)); }
        if (G.kalkanT && simdi - G.kalkanT < 700 && !az) { c.globalAlpha = 1 - (simdi - G.kalkanT) / 700; c.strokeStyle = rk.altin; c.lineWidth = 3; c.beginPath(); c.arc(X(A.x), Y(A.y), (A.ro + 3 + 6 * (simdi - G.kalkanT) / 700) * ol, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      }
      // --- nişan oku (teğet yönü; soluk kesikli) ---
      if (yard.ok > 0 && S.faz === "yorunge" && B) {
        const ax = Math.cos(P0.aci), ay = Math.sin(P0.aci), x1 = X(P0.x), y1 = Y(P0.y), x2 = X(P0.x + ax * yard.ok), y2 = Y(P0.y + ay * yard.ok);
        c.globalAlpha = .5; c.strokeStyle = rk.yazi; c.lineWidth = 1.5; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
        const sx = ax, sy = -ay; c.beginPath(); c.moveTo(x2 - sx * 7 - sy * 4, y2 - sy * 7 + sx * 4); c.lineTo(x2, y2); c.lineTo(x2 - sx * 7 + sy * 4, y2 - sy * 7 - sx * 4); c.stroke(); c.globalAlpha = 1;
      }
      // --- ıska işaretleri: iz + ölçü çizgisi + bıraktığın yer (dolu) / en yakın geçerli an (boş) + yay + ok ucu ---
      function isaretCiz(Pg, thB, thK, zh, alfa) {
        const cx = X(Pg.x), cy = Y(Pg.y), r = Pg.ro * ol;
        c.globalAlpha = alfa; c.strokeStyle = rk.kotu; c.lineWidth = 4; c.lineCap = "butt";
        let fark = thK - thB; while (fark > Math.PI) fark -= TAU; while (fark < -Math.PI) fark += TAU;
        if (Math.abs(fark) > .02) { c.beginPath(); c.arc(cx, cy, r + 6, -thB, -(thB + fark), fark > 0); c.stroke(); }
        c.lineCap = "round";
        const bx = cx + (r + 6) * Math.cos(thB), by = cy - (r + 6) * Math.sin(thB), kx = cx + (r + 6) * Math.cos(thK), ky = cy - (r + 6) * Math.sin(thK);
        c.fillStyle = rk.kotu; c.beginPath(); c.arc(bx, by, 5, 0, TAU); c.fill();
        c.fillStyle = pal.zemin; c.strokeStyle = rk.yazi; c.lineWidth = 2.5; c.beginPath(); c.arc(kx, ky, 5.5, 0, TAU); c.fill(); c.stroke();
        if (Math.abs(fark) > .12) {   // ok ucu: bırakılan yerden geçerli ana doğru (◀ erken bıraktın / ▶ geç bıraktın biçim kanalı)
          const yon = fark > 0 ? 1 : -1, a = thK - yon * Math.min(.22, Math.abs(fark) / 2), px = cx + (r + 6) * Math.cos(a), py = cy - (r + 6) * Math.sin(a), tx = -yon * Math.sin(a), ty = -yon * Math.cos(a), ux = Math.cos(a), uy = -Math.sin(a);
          c.strokeStyle = rk.kotu; c.lineWidth = 3; c.beginPath(); c.moveTo(px - tx * 5 + ux * 5, py - ty * 5 + uy * 5); c.lineTo(px + tx * 5, py + ty * 5); c.lineTo(px - tx * 5 - ux * 5, py - ty * 5 - uy * 5); c.stroke();
        }
        c.globalAlpha = 1;
      }
      const om = G.olum || (G.isaret && G.isaret.veri);
      if (om && l[om.i]) {
        const Pg = l[om.i], Hd = l[om.i + 1], uz = Math.max(om.enYakin + 14, 30);
        c.strokeStyle = rk.yazi; c.globalAlpha = .85; c.lineWidth = 2; c.beginPath(); c.moveTo(X(om.px), Y(om.py)); c.lineTo(X(om.px + om.vx * uz), Y(om.py + om.vy * uz)); c.stroke();
        if (Hd && om.neden !== "carpti" && om.enYakin > 0 && om.bosluk > 0 && om.bosluk < 40) {
          const ex = om.px + om.vx * om.enYakin, ey = om.py + om.vy * om.enYakin, dx = Hd.x - ex, dy = Hd.y - ey, dd = Math.hypot(dx, dy) || 1, fx = ex + dx / dd * om.bosluk, fy = ey + dy / dd * om.bosluk;
          c.strokeStyle = rk.kotu; c.lineWidth = 3; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(ex), Y(ey)); c.lineTo(X(fx), Y(fy)); c.stroke(); c.setLineDash([]);
          const nx = -(dy / dd), ny = dx / dd; c.beginPath(); c.moveTo(X(ex + nx * 1.6), Y(ey + ny * 1.6)); c.lineTo(X(ex - nx * 1.6), Y(ey - ny * 1.6)); c.moveTo(X(fx + nx * 1.6), Y(fy + ny * 1.6)); c.lineTo(X(fx - nx * 1.6), Y(fy - ny * 1.6)); c.stroke();
        }
        if (om.neden === "carpti") { c.strokeStyle = rk.kotu; c.lineWidth = 3; const x = X(om.x), y = Y(om.y); c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x + 7, y + 7); c.moveTo(x + 7, y - 7); c.lineTo(x - 7, y + 7); c.stroke(); }
        c.globalAlpha = 1;
        isaretCiz(Pg, om.thBirak, om.thKenar, om.zamanHata, 1);
      }
      // --- kuyruklu yıldız ---
      const yr = Math.max(4, YS.RK * ol) * (S.Z.mod === "bolum" && S.Z.no <= 3 ? 1.25 : 1), alev = S.ipekSeri >= 5, kRenk = kuyruk.renk && !koru ? kuyruk.renk : rk.yildiz;
      let yx = P0.x, yy = P0.y;
      if (S.faz === "bitti" && S.neden !== "tamam" && S.son && S.ucus && !az) { const sur = Math.min(400, simdi - (G.olumT || simdi)) / 1000 * S.ucus.hiz * .5; yx += S.ucus.vx * sur; yy += S.ucus.vy * sur; }
      const iz = R.kuyrukIz, sonN = iz[iz.length - 1];
      if (sonN && Math.hypot(sonN.x - yx, sonN.y - yy) > 30) iz.length = 0;
      iz.push({ x: yx, y: yy }); const boy = 9 + 2 * Math.min(8, S.akis | 0) + (S.faz === "ucus" ? 5 : 0); while (iz.length > boy) iz.shift();
      if (iz.length > 1) {
        const ciz2 = (renk, kal, alfa) => { c.strokeStyle = renk; for (let q = 1; q < iz.length; q++) { const o = q / iz.length; c.globalAlpha = alfa * o; c.lineWidth = Math.max(1, kal * o); c.beginPath(); c.moveTo(X(iz[q - 1].x), Y(iz[q - 1].y)); c.lineTo(X(iz[q].x), Y(iz[q].y)); c.stroke(); } };
        if (kuyruk.desen === "noktali") { c.fillStyle = kRenk; for (let q = 0; q < iz.length; q += 2) { c.globalAlpha = .9 * q / iz.length; c.beginPath(); c.arc(X(iz[q].x), Y(iz[q].y), Math.max(1.2, yr * .5 * q / iz.length), 0, TAU); c.fill(); } }
        else {
          if (kuyruk.desen === "kesikli") c.setLineDash([5, 5]);
          if (alev) { ciz2(koru ? rk.yay : "#fb923c", yr * 2.6, .9); ciz2(pal.zemin, yr * 1.1, 1); }   // alev: çift çizgili kuyruk
          else ciz2(kRenk, yr * 1.5, .85);
          c.setLineDash([]);
        }
        c.globalAlpha = 1;
      }
      if (S.faz !== "bitti" || S.neden !== "tamam") {
        c.globalAlpha = .3; c.fillStyle = kRenk; c.beginPath(); c.arc(X(yx), Y(yy), yr * 1.9, 0, TAU); c.fill();
        c.globalAlpha = 1; c.fillStyle = "#fff"; c.beginPath(); c.arc(X(yx), Y(yy), yr, 0, TAU); c.fill(); c.strokeStyle = kRenk; c.lineWidth = 2; c.stroke();
        if (S.kalkan > 0) { c.strokeStyle = rk.altin; c.lineWidth = 2; c.setLineDash([3, 3]); c.beginPath(); c.arc(X(yx), Y(yy), yr + 5, 0, TAU); c.stroke(); c.setLineDash([]); }
      }
      // --- parçacıklar (az harekette hiç) ---
      if (az) R.parc.length = 0;
      else {
        for (let q = R.parc.length - 1; q >= 0; q--) {
          const p = R.parc[q]; p.t += dt; if (p.t >= p.omur) { R.parc.splice(q, 1); continue; }
          p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vx *= .985; p.vy *= .985;
          const o = 1 - p.t / p.omur, px = X(p.x), py = Y(p.y), b = 2.4 * p.b * (.5 + o); c.globalAlpha = o; c.fillStyle = p.renk || kRenk;
          if (kuyruk.parca === "elmas") { c.beginPath(); c.moveTo(px, py - b * 1.4); c.lineTo(px + b, py); c.lineTo(px, py + b * 1.4); c.lineTo(px - b, py); c.fill(); }
          else if (kuyruk.parca === "yildiz") { c.beginPath(); for (let u = 0; u < 10; u++) { const a = u * Math.PI / 5 - Math.PI / 2, rr = u % 2 ? b * .7 : b * 1.7; c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } c.fill(); }
          else { c.beginPath(); c.arc(px, py, b, 0, TAU); c.fill(); }
        }
        c.globalAlpha = 1;
      }
      // --- ağır çekim vinyeti ---
      if (G.agir && !az) { c.globalAlpha = .16; c.strokeStyle = rk.ipek; c.lineWidth = 26; c.strokeRect(0, 0, w, h); c.globalAlpha = 1; }
      // --- etiketler: ölç, tuval içine ve sonuç şeridinin üstüne kelepçele ---
      const kutular = [], altSinir = h - (G.seritH || 0) - 4;
      for (let q = R.etk.length - 1; q >= 0; q--) { const e = R.etk[q]; e.t += dt; if (e.omur > 0 && e.t >= e.omur) R.etk.splice(q, 1); }
      R.etk.forEach(e => {
        const f = Math.round(fs * (e.buyuk ? 1.45 : 1.1)), f2 = fs;
        c.font = "800 " + f + "px " + YAZI; let tw = c.measureText(e.metin).width, th = f * 1.25;
        if (e.alt) { c.font = "700 " + f2 + "px " + YAZI; tw = Math.max(tw, c.measureText(e.alt).width); th += f2 * 1.2; }
        tw += 12; th += 6;
        const o = e.omur > 0 ? e.t / e.omur : 0;
        let ex = X(e.x) - tw / 2, ey = Y(e.y) - th - 10 - (az || e.sabit ? 0 : o * 22);
        ex = Math.max(4, Math.min(w - 4 - tw, ex)); ey = Math.max(4, Math.min(altSinir - th, ey));
        // çakışma çözümü: önceki etiketlere ve kaçınılacak dairelere (kuyruklu yıldız, gezegen) binmesin; yukarı/aşağı kaydırarak boş yer ara
        const cak = (yy) => kutular.some(k => ex < k.x + k.w + 2 && ex + tw + 2 > k.x && yy < k.y + k.h + 2 && yy + th + 2 > k.y) ||
          (e.kacin || []).some(d => { const cx = X(d.x), cy = Y(d.y), r = d.r * ol + 3, nx = Math.max(ex, Math.min(cx, ex + tw)), ny = Math.max(yy, Math.min(cy, yy + th)); return (nx - cx) * (nx - cx) + (ny - cy) * (ny - cy) < r * r; });
        if (cak(ey)) {
          const taban = ey;
          for (let k = 1; k <= 8; k++) {
            const yy = Math.max(4, Math.min(altSinir - th, taban + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (th + 4)));
            if (!cak(yy)) { ey = yy; break; }
          }
        }
        c.globalAlpha = e.omur > 0 ? Math.min(1, (1 - o) * 2.5) : 1;
        c.fillStyle = "rgba(4,4,18,.78)"; c.fillRect(ex, ey, tw, th); c.strokeStyle = e.renk || rk.yazi; c.lineWidth = 2; c.strokeRect(ex + 1, ey + 1, tw - 2, th - 2);
        c.textAlign = "center"; c.textBaseline = "top"; c.fillStyle = e.renk || rk.yazi; c.font = "800 " + f + "px " + YAZI; c.fillText(e.metin, ex + tw / 2, ey + 4);
        if (e.alt) { c.font = "700 " + f2 + "px " + YAZI; c.fillStyle = rk.yazi; c.globalAlpha *= .8; c.fillText(e.alt, ex + tw / 2, ey + 4 + f * 1.25); }
        c.globalAlpha = 1;
        kutular.push({ ad: e.ad || "", x: ex, y: ey, w: tw, h: th });
      });
      R.son = { halkalar, etiketler: kutular, parcacik: R.parc.length, desen: koru, kuyruk: { renk: kRenk, desen: alev ? "cift" : kuyruk.desen, parca: kuyruk.parca, alev }, olcek: ol, yildizR: yr };
    };
    return R;
  }
  // menüdeki küçük yıldız önizlemesi (takılı süsle)
  function onizle(cv) {
    const c = cv.getContext("2d"), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h);
    const renk = kuyruk.renk || RENK.yildiz; c.lineCap = "round"; c.strokeStyle = renk;
    if (kuyruk.desen === "kesikli") c.setLineDash([5, 5]);
    for (let q = 0; q < 8; q++) { c.globalAlpha = .2 + q * .1; c.lineWidth = 1 + q * .7; c.beginPath(); c.moveTo(w * (.1 + q * .08), h * (.85 - q * .07)); c.lineTo(w * (.18 + q * .08), h * (.78 - q * .07)); if (kuyruk.desen === "noktali") { c.arc(w * (.14 + q * .08), h * (.82 - q * .07), 1 + q * .3, 0, TAU); } c.stroke(); }
    c.setLineDash([]); c.globalAlpha = 1; c.fillStyle = "#fff"; c.beginPath(); c.arc(w * .78, h * .27, Math.min(w, h) * .12, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke();
  }
  const YSCiz = { olustur, kuyruk, BOLGE, RENK, onizle, ana: null, durum: () => (YSCiz.ana ? YSCiz.ana.durum() : null) };
  kok.YSCiz = YSCiz;
})(window);
