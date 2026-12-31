"use strict";
// Rüya · Yastık kulesi (Hanoi kuleleri)
// Üç yığın yeri var: halı, puf ve kedinin yatağı. Yastık kulesini kedinin yatağına taşı.
// Kural: bir seferde yalnız en üstteki yastık taşınır; büyük yastık küçüğün üstüne konamaz.
// Dokun-seç-dokun-bırak ya da sürükle-bırak. En az hamle 2^n − 1; çözücü her durumdan en kısa yolu bulur
// (ipucu ve örnek oynanış bunu kullanır). Üçüncü yıldız hamle sayısına bağlıdır.

(function () {
  const X = [78, 200, 322], TABAN = 528, KAT = 27, KALK = 262;
  const RENK = [["#f7c3d0", "#e397ab"], ["#bfe0f5", "#8fbfe0"], ["#f9dc9a", "#e3b65f"], ["#cbbdf2", "#a38fdc"], ["#b9e6cf", "#83c7a5"], ["#f8c6a7", "#e39b73"]];
  const DESEN = ["nokta", "cizgi", "yildiz", "kalp", "nokta", "cizgi"];

  // Çözücü: yer[d] = d yastığının bulunduğu yığın (0 en küçük). Hepsini 'hedef' yığına taşıyan en kısa hamle dizisi.
  // (Bilinen sonuç: en büyük yastık hedefte değilse küçükler üçüncü yığına, büyük hedefe, küçükler hedefe.)
  function cozum(yer, hedef) {
    const y = yer.slice(), l = [];
    (function tasi(k, h) {
      if (k < 0) return;
      if (y[k] === h) { tasi(k - 1, h); return; }
      const ara = 3 - y[k] - h;
      tasi(k - 1, ara);
      l.push([y[k], h]); y[k] = h;
      tasi(k - 1, h);
    })(y.length - 1, hedef);
    return l;
  }

  function yastikCiz(c, x, y, w, h, renk, desen, vurgu, zm) {
    const [a, b] = renk;
    c.save();
    c.fillStyle = "rgba(80,40,80,.16)"; c.beginPath(); c.ellipse(x + 2, y + h / 2 + 2, w / 2, 4, 0, 0, 6.28); c.fill();
    const yol = () => {
      c.beginPath();
      c.moveTo(x - w / 2, y - h / 2 + 4);
      c.quadraticCurveTo(x, y - h / 2 - 5, x + w / 2, y - h / 2 + 4);
      c.quadraticCurveTo(x + w / 2 + 5, y, x + w / 2, y + h / 2 - 4);
      c.quadraticCurveTo(x, y + h / 2 + 4, x - w / 2, y + h / 2 - 4);
      c.quadraticCurveTo(x - w / 2 - 5, y, x - w / 2, y - h / 2 + 4);
      c.closePath();
    };
    if (vurgu) { c.shadowColor = vurgu; c.shadowBlur = 16 + Math.sin(zm * 6) * 5; }
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, a); g.addColorStop(1, b);
    yol(); c.fillStyle = g; c.fill(); c.shadowBlur = 0;
    c.strokeStyle = vurgu || "rgba(110,70,100,.45)"; c.lineWidth = vurgu ? 3 : 1.5; c.stroke();
    // desen (renk ayrımı zor olanlar için)
    c.save(); yol(); c.clip();
    c.fillStyle = "rgba(255,255,255,.45)"; c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 2;
    if (desen === "nokta") { for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(x + i * w / 7, y - 2 + (i % 2) * 5, 2, 0, 6.28); c.fill(); } }
    else if (desen === "cizgi") { for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w / 7, y - h / 2); c.lineTo(x + i * w / 7 + 4, y + h / 2); c.stroke(); } }
    else if (desen === "yildiz") { [-1, 1].forEach(i => { yildizYol(c, x + i * w / 4, y, 4.5, 2); c.fill(); }); }
    else { [-1, 1].forEach(i => { const kx = x + i * w / 4; c.beginPath(); c.moveTo(kx, y + 4); c.bezierCurveTo(kx - 7, y - 2, kx - 3, y - 7, kx, y - 3); c.bezierCurveTo(kx + 3, y - 7, kx + 7, y - 2, kx, y + 4); c.fill(); }); }
    c.restore();
    // parlaklık, düğme, püsküller
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(x - w * .12, y - h * .22, w * .3, 2.6, 0, 0, 6.28); c.fill();
    c.fillStyle = b; c.beginPath(); c.arc(x, y + 1, 2.6, 0, 6.28); c.fill();
    c.strokeStyle = b; c.lineWidth = 1.2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const px = x + sx * (w / 2 - 1), py = y + sy * (h / 2 - 4); c.beginPath(); c.moveTo(px, py); c.lineTo(px + sx * 4, py + sy * 3); c.stroke(); });
    c.restore();
  }

  function tabanCiz(c, tur, x, zm, parla) {
    const y = TABAN;
    if (parla) yumusakDaire(c, x, y + 6, 78, "255,226,150", .38 + Math.sin(zm * 2.4) * .08);
    if (tur === "yatak") {   // kedinin yuvarlak yatağı
      c.fillStyle = "rgba(80,40,80,.2)"; c.beginPath(); c.ellipse(x, y + 22, 62, 9, 0, 0, 6.28); c.fill();
      const g = c.createLinearGradient(0, y - 6, 0, y + 22); g.addColorStop(0, "#f9c9d8"); g.addColorStop(1, "#d98fae");
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y + 8, 60, 16, 0, 0, 6.28); c.fill();
      c.fillStyle = "#fde3ec"; c.beginPath(); c.ellipse(x, y + 3, 46, 9, 0, 0, 6.28); c.fill();
      c.strokeStyle = "rgba(180,90,130,.5)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y + 8, 60, 16, 0, 0, 6.28); c.stroke();
      c.fillStyle = "#e48aa4"; c.font = "700 12px " + YAZI; c.textAlign = "center"; c.fillText("♥", x, y + 21);
    } else if (tur === "puf") {
      c.fillStyle = "rgba(80,40,80,.2)"; c.beginPath(); c.ellipse(x, y + 30, 54, 7, 0, 0, 6.28); c.fill();
      const g = c.createLinearGradient(0, y, 0, y + 30); g.addColorStop(0, "#a9dccf"); g.addColorStop(1, "#78b9a8");
      c.fillStyle = g; yuvarlakYol(c, x - 50, y, 100, 28, 12); c.fill();
      c.fillStyle = "#c4ece1"; c.beginPath(); c.ellipse(x, y + 2, 49, 6, 0, 0, 6.28); c.fill();
      c.strokeStyle = "rgba(60,120,105,.4)"; c.lineWidth = 1.4; [-25, 0, 25].forEach(dx => { c.beginPath(); c.moveTo(x + dx, y + 8); c.lineTo(x + dx, y + 26); c.stroke(); });
    } else {   // halı
      c.fillStyle = "rgba(80,40,80,.16)"; c.beginPath(); c.ellipse(x, y + 10, 62, 9, 0, 0, 6.28); c.fill();
      c.fillStyle = "#c9b2e8"; c.beginPath(); c.ellipse(x, y + 5, 58, 11, 0, 0, 6.28); c.fill();
      c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(x, y + 5, 48, 7, 0, 0, 6.28); c.stroke(); c.setLineDash([]);
      c.strokeStyle = "#a88fd0"; c.lineWidth = 1.2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x + i * 10, y + 15); c.lineTo(x + i * 10, y + 19); c.stroke(); }
    }
  }

  function okCiz(c, x0, y0, x1, y1, zm) {
    const a = .65 + Math.sin(zm * 5) * .25;
    c.save(); c.strokeStyle = `rgba(255,226,120,${a})`; c.fillStyle = `rgba(255,226,120,${a})`; c.lineWidth = 4; c.lineCap = "round"; c.setLineDash([8, 7]);
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 70;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); c.setLineDash([]);
    const t = Math.atan2(y1 - my, x1 - mx);
    c.beginPath(); c.moveTo(x1 + Math.cos(t) * 6, y1 + Math.sin(t) * 6); c.lineTo(x1 + Math.cos(t + 2.5) * 14, y1 + Math.sin(t + 2.5) * 14); c.lineTo(x1 + Math.cos(t - 2.5) * 14, y1 + Math.sin(t - 2.5) * 14); c.closePath(); c.fill();
    c.restore();
  }

  ruyaKaydet("yastik", {
    ikon: "🛏️",
    kucukRenk: ["#e7ddfa", "#fde2ea"],
    kucuk(c) {
      c.fillStyle = "#c9b2e8"; c.beginPath(); c.ellipse(-30, 34, 18, 5, 0, 0, 6.28); c.fill();
      c.fillStyle = "#f4b3c8"; c.beginPath(); c.ellipse(28, 36, 22, 7, 0, 0, 6.28); c.fill();
      [[52, 0], [40, 1], [28, 2]].forEach(([w, i], k) => yastikCiz(c, -26, 26 - k * 13, w * .7, 12, RENK[i], null, null, 0));
      yastikCiz(c, 28, 26, 30, 12, RENK[3], null, null, 0);
      kediCiz(c, 28, 20, .32, "uyku", { goz: false });
    },
    yeni(tohum, z) {
      const r = rastgele(tohum);
      // üst bant (z ≥ .95): 6 yastık, dağınık başlangıç — yastıklar üç yığına karışık dağılmış, en büyüğü yatakta değil;
      // en az hamle 40–56 (5 yastıklı kulenin 31'inden biraz uzun, 6 yastıklı tam kulenin 63'ünden kısa)
      const n = sinirla(3 + Math.round(z * 2), 3, 5) + (z >= .95 ? 1 : 0);
      const bas = (r() * 3) | 0, hedef = (bas + 1 + ((r() * 2) | 0)) % 3;
      const tur = [0, 1, 2].map(s => s === hedef ? "yatak" : null);
      tur[tur.indexOf(null)] = "hali"; tur[tur.indexOf(null)] = "puf";
      let yer0 = new Array(n).fill(bas);
      if (n > 5) {
        let yedek = null;
        for (let deneme = 0; deneme < 300; deneme++) {
          const y = Array.from({ length: n }, () => (r() * 3) | 0);
          if (y[n - 1] === hedef) continue;
          const u = cozum(y, hedef).length;
          if (u >= 40 && u <= 56) { yedek = y; break; }
          if (!yedek || Math.abs(cozum(yedek, hedef).length - 48) > Math.abs(u - 48)) yedek = y;
        }
        yer0 = yedek;
      }
      const enAz = cozum(yer0, hedef).length;   // tam kulede 2^n − 1
      const yigin = [[], [], []];
      const yastik = Array.from({ length: n }, (_, d) => ({ d, w: 50 + d * (56 / (n - 1)), x: 0, y: 0, anim: null, sars: 0 }));
      for (let d = n - 1; d >= 0; d--) yigin[yer0[d]].push(d);
      const yerler = () => { const y = new Array(n); yigin.forEach((l, s) => l.forEach(d => y[d] = s)); return y; };
      const konum = (s, j) => ({ x: X[s], y: TABAN - KAT * (j + .5) - 2 });
      yastik.forEach(p => { const s = yer0[p.d], j = yigin[s].indexOf(p.d), k = konum(s, j); p.x = k.x; p.y = k.y; });
      const lekeler = lekeUret(rastgele(tohum + 11), ["230,200,255", "255,206,220", "200,225,255"], 5);
      const yildizlar = Array.from({ length: 24 }, () => ({ x: r() * 400, y: 100 + r() * 180, r: .6 + r() * 1.4, f: r() * 6 }));
      const parc = [];
      let secili = -1, tut = null, ipucuHamle = null, kediZip = 0;

      const ust = s => yigin[s].length ? yigin[s][yigin[s].length - 1] : -1;
      const sutun = p => (p.y < 120 || p.y > 640) ? -1 : p.x < 139 ? 0 : p.x < 261 ? 1 : 2;
      const animVar = () => yastik.some(p => p.anim);
      function hedefKonum(p) {
        const s = yerler()[p.d], j = yigin[s].indexOf(p.d), k = konum(s, j);
        if (secili === s && j === yigin[s].length - 1 && !(tut && tut.surukle)) k.y = KALK + Math.sin(zmSon * 3) * 4;
        return k;
      }
      let zmSon = 0;
      function tasi(a, b) {   // a yığınının üstündeki yastığı b'ye taşımayı dener
        const d = ust(a); if (d < 0 || a === b) return false;
        const p = yastik[d];
        if (ust(b) >= 0 && ust(b) < d) {   // büyük küçüğün üstüne konamaz
          p.sars = .45; ton(220, .14, "triangle", .04); titre([20, 30, 20]);
          if (typeof ipucuGoster === "function") ipucuGoster(t("r.yastik.yanlis"), 1.8);
          return false;
        }
        yigin[a].pop(); yigin[b].push(d); ru.hamle++; ipucuHamle = null;
        const k = konum(b, yigin[b].length - 1);
        p.anim = { t: 0, x0: p.x, y0: p.y, x1: k.x, y1: k.y };
        ton(520 + (n - d) * 60, .12, "sine", .05); titre(8);
        return true;
      }

      const ru = {
        sure: Math.round(50 + enAz * 3.5),
        bitti: false, basarisiz: null, hamle: 0, enAz,
        nasil: () => t("r.yastik.nasil") + "\n" + t("ui.hedefHamle", { h: enAz }),
        bilgi: () => t("ui.hamleBilgi", { n: ru.hamle, h: enAz }),
        hamleYildizi: () => ru.hamle <= enAz + hamlePayi(enAz),
        yildizEtiket: "ui.yildizHamle",
        ogreticiMetin: () => t("r.yastik.ogretici"),
        guncelle(dt) {
          parcacikIlerle(parc, dt, 60);
          yastik.forEach(p => {
            p.sars = Math.max(0, p.sars - dt);
            if (p.anim) {
              const a = p.anim; a.t += dt / .36; const e = yumusak(a.t);
              const mx = (a.x0 + a.x1) / 2, my = Math.min(a.y0, a.y1, KALK) - 50, u = 1 - e;
              p.x = u * u * a.x0 + 2 * u * e * mx + e * e * a.x1; p.y = u * u * a.y0 + 2 * u * e * my + e * e * a.y1;
              if (a.t >= 1) { p.anim = null; p.x = a.x1; p.y = a.y1; parcacikEkle(parc, p.x, p.y + 8, "255,240,210", 5, 40, .5); }
              return;
            }
            if (tut && tut.surukle && tut.d === p.d) return;
            const k = hedefKonum(p); p.x += (k.x - p.x) * Math.min(1, dt * 14); p.y += (k.y - p.y) * Math.min(1, dt * 14);
          });
          if (!ru.bitti && yigin[hedef].length === n && !animVar()) {
            ru.bitti = true; secili = -1; kediZip = .001;
            parcacikEkle(parc, X[hedef], TABAN - n * KAT - 20, "255,220,140", 22, 120, 1.2, "yildiz");
          }
          if (kediZip > 0) kediZip = Math.min(1, kediZip + dt * 2);
        },
        ciz(c, zm) {
          zmSon = zm;
          suluboyaArka(c, "#2f2c6b", "#e9c7dc", lekeler, zm);
          yildizlar.forEach(s => { c.fillStyle = `rgba(255,250,230,${.35 + Math.sin(zm * 2 + s.f) * .3})`; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.28); c.fill(); });
          yumusakDaire(c, 330, 150, 60, "255,248,220", .5); c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(330, 150, 24, 0, 6.28); c.fill();
          c.fillStyle = "#2f2c6b"; c.globalAlpha = .55; c.beginPath(); c.arc(342, 142, 20, 0, 6.28); c.fill(); c.globalAlpha = 1;
          // zemin
          const zg = c.createLinearGradient(0, 470, 0, GORUNUR.y1); zg.addColorStop(0, "rgba(255,236,226,.0)"); zg.addColorStop(.25, "rgba(255,230,220,.55)"); zg.addColorStop(1, "rgba(240,206,214,.8)");
          c.fillStyle = zg; c.fillRect(GORUNUR.x0, 470, GORUNUR.x1 - GORUNUR.x0, GORUNUR.y1 - 470);
          kagitUstu(c, .4);
          [0, 1, 2].forEach(s => tabanCiz(c, tur[s], X[s], zm, s === hedef && !ru.bitti));
          // seçili yığın işareti
          if (secili >= 0) { c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(X[secili], KALK + 20); c.lineTo(X[secili], TABAN - yigin[secili].length * KAT + 8); c.stroke(); c.setLineDash([]); }
          // yastıklar: önce yığındakiler, en son tutulan/hareket eden
          const sira = yastik.slice().sort((a, b) => (a.anim || (tut && tut.d === a.d) || (secili >= 0 && ust(secili) === a.d) ? 1 : 0) - (b.anim || (tut && tut.d === b.d) || (secili >= 0 && ust(secili) === b.d) ? 1 : 0));
          const ipucuD = ipucuHamle ? ust(ipucuHamle[0]) : -1;
          sira.forEach(p => {
            const sx = p.sars > 0 ? Math.sin(p.sars * 40) * 5 : 0;
            yastikCiz(c, p.x + sx, p.y, p.w, KAT - 3, RENK[p.d % RENK.length], DESEN[p.d % DESEN.length], p.d === ipucuD ? "#ffe27a" : null, zm);
          });
          if (ipucuHamle && !ru.bitti) { const p = yastik[ipucuD]; if (p) okCiz(c, p.x, p.y - 18, X[ipucuHamle[1]], TABAN - yigin[ipucuHamle[1]].length * KAT - 26, zm); }
          // kedi: yatağın önünde bekler; kule tamamlanınca tepesine kıvrılır
          if (kediZip > 0) {
            const e = yumusak(kediZip), ty = TABAN - n * KAT - 4;
            kediCiz(c, X[hedef] - 4, lerp(612, ty, e) - Math.sin(e * Math.PI) * 60, .5 + e * .05, e < 1 ? "zipla" : "uyku", { t: zm, goz: e < 1 });
          } else {
            const kx = sinirla(X[hedef] + (hedef === 2 ? -6 : 6), 40, 360);
            kediCiz(c, kx, 612, .6, "otur", { t: zm, goz: true, golge: true, yon: hedef === 2 ? -1 : 1 });
          }
          if (ru.bitti) for (let i = 0; i < 3; i++) { const u = (zm * .35 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${Math.sin(u * Math.PI) * .85})`; c.font = `800 ${11 + u * 10}px ${YAZI}`; c.textAlign = "center"; c.fillText("z", X[hedef] + 30 + u * 20, TABAN - n * KAT - 30 - u * 50); }
          parcacikCiz(c, parc);
        },
        bas(p) {
          if (ru.bitti) return;
          const s = sutun(p); if (s < 0) return;
          if (secili < 0) {
            if (ust(s) < 0) return;
            secili = s; tut = { d: ust(s), p0: { x: p.x, y: p.y }, surukle: false, yeni: true };
            ton(480, .06, "triangle", .035);
          } else if (s === secili) {
            tut = { d: ust(s), p0: { x: p.x, y: p.y }, surukle: false, yeni: false };
          } else {   // ikinci dokunuş: bırakılacak yer
            tasi(secili, s); secili = -1; tut = null;
          }
        },
        surukle(p) {
          if (!tut) return;
          if (!tut.surukle && Math.hypot(p.x - tut.p0.x, p.y - tut.p0.y) > 12) tut.surukle = true;
          if (tut.surukle) { const y = yastik[tut.d]; y.x = sinirla(p.x, 30, 370); y.y = sinirla(p.y - 10, 140, 600); }
        },
        birak(p) {
          if (!tut) return;
          const tt = tut; tut = null;
          if (tt.surukle) {
            const s = sutun(p);
            if (s >= 0 && s !== secili) tasi(secili, s);
            secili = -1;
          } else if (!tt.yeni) secili = -1;   // seçili yığına yeniden dokunmak seçimi bırakır
        },
        // klavye (erişilebilirlik): 1–3 yığını seçer / hedef yığına taşır
        tus(k) { const i = Number(k) - 1; if (!(i >= 0 && i < 3)) return false; const p = { x: X[i], y: 400 }; ru.bas(p); ru.birak(p); return true; },
        ipucu() {
          if (ru.bitti) return false;
          const l = cozum(yerler(), hedef); if (!l.length) return false;
          ipucuHamle = l[0]; secili = -1; return true;
        },
        devam() { ru.basarisiz = null; },
        ogretici() {
          const [a, b] = cozum(yerler(), hedef)[0];
          return { tur: "surukle", a: { x: X[a], y: TABAN - yigin[a].length * KAT + 10 }, b: { x: X[b], y: TABAN - yigin[b].length * KAT - 20 } };
        },
        // örnek oynanış ve testler: çözücünün sıradaki hamlesi (yastığı sürükleyip bırak)
        otoHamle() {
          if (ru.bitti || tut || animVar()) return null;
          const l = cozum(yerler(), hedef); if (!l.length) return null;
          const [a, b] = l[0];
          return { tur: "surukle", a: { x: X[a], y: TABAN - yigin[a].length * KAT + 12 }, b: { x: X[b], y: TABAN - yigin[b].length * KAT - 24 } };
        },
        cozumUzunlugu: () => cozum(yerler(), hedef).length,
      };
      return ru;
    },
    cozum,
  });
})();
