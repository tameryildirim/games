"use strict";
// Rüya · Akvaryum (balığı yakala)
// Havada süzülen fanusu parmakla sağa sola sürükleyerek eğ. Su yüzeyi hep yatay kalır; fanusun ağzı su seviyesinin
// altına inince su dökülür. Ne kadar fazla eğersen akıntı o kadar uzağa düşer. Akıntı balığı ağza doğru sürükler;
// balık akıntıyla birlikte düşer. Kedinin kasesine düşerse yakalanır, süt denizine düşerse kaçar → rüya dağılır.
// Su azalınca rüya bulutu fanusu yeniden doldurur (oyuncu hiçbir zaman kilitlenmez).

(function () {
  const B = { x: 200, y: 262 }, R = 92, AGIZ = .62, TAM = Math.PI * R * R, DENIZ = 606, KASE_Y = 584, G = 900;
  const altAlan = h => { const d = h - B.y; if (d >= R) return 0; if (d <= -R) return TAM; return R * R * Math.acos(d / R) - d * Math.sqrt(R * R - d * d); };
  function yuzey(A) { let lo = B.y - R, hi = B.y + R; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (altAlan(m) > A) lo = m; else hi = m; } return (lo + hi) / 2; }
  const esik = h => Math.acos(sinirla(-(h - B.y) / R, -1, 1)) - AGIZ;   // ağzın su yüzeyine indiği eğim

  function kaseCiz(c, x, zm, yakalanan) {
    c.fillStyle = "rgba(80,50,70,.18)"; c.beginPath(); c.ellipse(x, KASE_Y + 26, 40, 6, 0, 0, 6.28); c.fill();
    c.fillStyle = "#f7e9ff"; c.beginPath(); c.moveTo(x - 38, KASE_Y); c.quadraticCurveTo(x - 34, KASE_Y + 28, x, KASE_Y + 28); c.quadraticCurveTo(x + 34, KASE_Y + 28, x + 38, KASE_Y); c.closePath(); c.fill();
    c.strokeStyle = "#b9a2e0"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#9fd3ee"; c.beginPath(); c.ellipse(x, KASE_Y + 1, 35, 6, 0, 0, 6.28); c.fill();
    c.strokeStyle = "#cdb8f0"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, KASE_Y, 38, 7, 0, 0, 6.28); c.stroke();
    c.fillStyle = "#e48aa4"; c.font = "700 9px " + YAZI; c.textAlign = "center"; c.fillText("♥", x, KASE_Y + 19);
    for (let i = 0; i < yakalanan; i++) balikCiz(c, x - 14 + i * 14 + Math.sin(zm * 2 + i) * 3, KASE_Y + 1, .45, i % 2 ? 1 : -1, zm + i, "#f39a4a", "#ffc27a", "mutlu");
  }

  ruyaKaydet("balik", {
    ikon: "🐟",
    kucukRenk: ["#d6f1f3", "#bfcdf3"],
    kucuk(c) {
      c.save(); c.rotate(.5);
      c.fillStyle = "rgba(120,200,235,.7)"; c.beginPath(); c.arc(0, -10, 30, .3, Math.PI - .3); c.fill();
      c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 4; c.beginPath(); c.arc(0, -10, 30, -Math.PI / 2 + .6, -Math.PI / 2 - .6 + Math.PI * 2); c.stroke();
      c.restore();
      balikCiz(c, 30, 14, .7, 1, 0);
      c.fillStyle = "rgba(140,210,240,.8)"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(26 + i * 2, -4 + i * 8, 2.2, 0, 6.28); c.fill(); }
      c.fillStyle = "#f7e9ff"; c.beginPath(); c.ellipse(34, 40, 18, 6, 0, 0, 6.28); c.fill();
    },
    yeni(tohum, z) {
      const r = rastgele(tohum);
      const taraf = r() < .5 ? 1 : -1;
      const ub = ustBant(z);   // üst bant: kase daha çok oynar, bir balık daha
      const oynak = z > .5 ? 14 + z * 10 + ub * 12 : 0;
      // üst bantta kase salınırken de ekranda kalsın (kenarı 2..398 arası); z ≤ .88 eskisi gibi 52..348
      const kaseX0 = sinirla(200 + taraf * (102 + r() * 60 * (.4 + z)), ub > 0 ? 40 + oynak : 52, ub > 0 ? 360 - oynak : 348);
      const hedefSayi = 2 + (z > .6 ? 1 : 0) + (z >= .94 ? 1 : 0);
      const lekeler = lekeUret(rastgele(tohum + 6), ["150,220,235", "190,200,255", "255,220,235"], 5);
      const kabarcik = Array.from({ length: 14 }, () => ({ x: r() * 400, y: r() * 720, r: 2 + r() * 5, v: 8 + r() * 14, f: r() * 6 }));
      const parc = [], akis = [];
      let teta = 0, tut = null, A = TAM * .62, yagmur = 0, yakalanan = 0, kacan = null, ipucuAcik = false, zmSon = 0, yeniSayac = 0, kaseT = 0;
      let balik = null;
      function yeniBalik(dus) { balik = { x: B.x + (r() - .5) * 30, y: dus ? 90 : B.y + 30, vx: 0, vy: 0, hx: B.x, hy: B.y + 40, sayac: 0, serbest: !!dus, dusuyor: !!dus, yon: 1 }; }
      yeniBalik(false);
      const kaseX = () => kaseX0 + Math.sin(kaseT * .55) * oynak;   // kâse kendi saatiyle yüzer (ekran zamanından bağımsız: azaltılmış harekette tuval zamanı donar)
      const kediX = () => sinirla(kaseX0 - taraf * 64, 40, 360);
      function aglar() {
        const fl = -Math.PI / 2 - AGIZ + teta, fr = -Math.PI / 2 + AGIZ + teta;
        const L = { x: B.x + Math.cos(fl) * R, y: B.y + Math.sin(fl) * R }, Rr = { x: B.x + Math.cos(fr) * R, y: B.y + Math.sin(fr) * R };
        return { fl, fr, L, R: Rr, alt: Rr.y > L.y ? Rr : L, yan: Rr.y > L.y ? 1 : -1 };
      }
      function idealTeta() {
        const h = yuzey(A); let th = taraf * (esik(h) + .1);
        for (let i = 0; i < 3; i++) {
          const fr = -Math.PI / 2 + taraf * AGIZ + th, rx = B.x + Math.cos(fr) * R, ry = B.y + Math.sin(fr) * R;
          const tf = Math.sqrt(2 * (KASE_Y - ry) / G), vx = (kaseX() - rx) / tf;
          const ex = Math.max(.07, (Math.abs(vx) - 18) / 260);
          th = taraf * (esik(h) + ex);
        }
        return sinirla(th, -1.35, 1.35);
      }

      const ru = {
        sure: 34 + hedefSayi * 10,
        bitti: false, basarisiz: null,
        nasil: () => t("r.balik.nasil"),
        bilgi: () => t("r.balik.bilgi", { n: yakalanan, m: hedefSayi }),
        guncelle(dt) {
          kaseT += dt;
          parcacikIlerle(parc, dt, 260);
          kabarcik.forEach(k => { k.y -= k.v * dt; if (k.y < GORUNUR.y0 - 10) { k.y = GORUNUR.y1 + 10; k.x = r() * 400; } });
          if (!tut) teta *= Math.exp(-2.2 * dt);
          const ag = aglar(), h = yuzey(A);
          // dökülme
          const ex = Math.abs(teta) - esik(h);
          let akiyor = false, vxAkis = 0;
          if (ex > 0 && A > 40) {
            akiyor = true;
            const dA = Math.min(A, (70 + 1500 * ex) * dt); A -= dA;   // yavaş boşalır: eğim sabitken akıntı da sabit kalır
            vxAkis = ag.yan * (18 + ex * 260);
            const n = Math.min(4, 1 + ex * 14);
            for (let i = 0; i < n; i++) akis.push({ x: ag.alt.x + (Math.random() - .5) * 4, y: ag.alt.y + (Math.random() - .5) * 3, vx: vxAkis * (.92 + Math.random() * .16), vy: -6 + Math.random() * 10 });
          }
          if (yagmur > 0) { yagmur -= dt; A = Math.min(TAM * .64, A + TAM * .32 * dt); }
          else if (esik(yuzey(A)) > 1.18 && balik && !balik.serbest && !ru.bitti) yagmur = 1.6;   // dökülemeyecek kadar az su → bulut doldurur
          for (let i = akis.length - 1; i >= 0; i--) {
            const p = akis[i]; const oy = p.y; p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            const kx = kaseX();
            if (oy < KASE_Y && p.y >= KASE_Y && Math.abs(p.x - kx) < 34) { akis.splice(i, 1); if (Math.random() < .3) parcacikEkle(parc, p.x, KASE_Y, "170,215,240", 1, 40, .3); continue; }
            if (p.y >= DENIZ) { akis.splice(i, 1); if (Math.random() < .25) parcacikEkle(parc, p.x, DENIZ, "255,255,255", 1, 50, .35); }
          }
          // balık
          if (yeniSayac > 0) { yeniSayac -= dt; if (yeniSayac <= 0 && !ru.bitti && !balik && !ru.basarisiz) yeniBalik(true); }
          if (kacan) { kacan.t += dt; kacan.x += kacan.yon * 70 * dt; if (kacan.t > .9 && !ru.basarisiz) ru.basarisiz = "kacti"; }
          const b = balik;
          if (b && !b.serbest) {
            const h2 = yuzey(A);
            b.sayac -= dt;
            if (b.sayac <= 0 || Math.hypot(b.hx - b.x, b.hy - b.y) < 8) {
              b.sayac = 1.4 + Math.random() * 1.4;
              for (let k = 0; k < 12; k++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (R - 16); const hx = B.x + Math.cos(a) * d, hy = B.y + Math.sin(a) * d; if (hy > h2 + 14) { b.hx = hx; b.hy = hy; break; } }
            }
            let hx = b.hx - b.x, hy = b.hy - b.y, hl = Math.hypot(hx, hy) || 1;
            let vx = hx / hl * 42, vy = hy / hl * 42;
            if (akiyor && ex > .02) { const dx = ag.alt.x - b.x, dy = ag.alt.y - b.y, dl = Math.hypot(dx, dy) || 1, s = 40 + ex * 200; vx = vx * .3 + dx / dl * s; vy = vy * .3 + dy / dl * s; }
            b.x += vx * dt; b.y += vy * dt; if (Math.abs(vx) > 3) b.yon = vx > 0 ? 1 : -1;
            // suyun içinde kal
            const dd = Math.hypot(b.x - B.x, b.y - B.y); if (dd > R - 12) { b.x = B.x + (b.x - B.x) / dd * (R - 12); b.y = B.y + (b.y - B.y) / dd * (R - 12); }
            if (b.y < h2 + 9 && !(akiyor && uzak(b, ag.alt) < 30)) b.y = Math.min(h2 + 9, B.y + R - 14);
            if (akiyor && ex > .02 && uzak(b, ag.alt) < 16) { b.serbest = true; b.vx = vxAkis; b.vy = -10; ton(880, .1, "sine", .04); }
          } else if (b && b.serbest) {
            const oy = b.y; b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.vx) > 3) b.yon = b.vx > 0 ? 1 : -1;
            if (b.dusuyor) {   // buluttan fanusa düşen yeni balık
              if (b.y >= B.y) { b.serbest = false; b.dusuyor = false; b.vx = b.vy = 0; parcacikEkle(parc, b.x, yuzey(A), "200,235,255", 8, 60, .5); ton(660, .1, "sine", .04); }
            } else if (oy < KASE_Y && b.y >= KASE_Y && Math.abs(b.x - kaseX()) < 33) {
              yakalanan++; balik = null; ton(784, .18, "sine", .06); ton(1046, .22, "sine", .05, .08); titre([15, 30, 15]);
              parcacikEkle(parc, kaseX(), KASE_Y - 4, "255,200,120", 14, 90, .9, "yildiz");
              if (yakalanan >= hedefSayi) { ru.bitti = true; parcacikEkle(parc, kediX(), 560, "255,220,140", 18, 120, 1.1, "yildiz"); }
              else { yagmur = 1.4; yeniSayac = .7; }
            } else if (b.y >= DENIZ) {
              balik = null; kacan = { x: b.x, t: 0, yon: b.x > 200 ? 1 : -1 };
              parcacikEkle(parc, b.x, DENIZ, "255,255,255", 14, 90, .7); ton(260, .25, "triangle", .05);
            }
          }
        },
        ciz(c, zm) {
          zmSon = zm;   // yalnız süs (kâse konumu kaseT)
          suluboyaArka(c, "#d4f0f2", "#c2cbf2", lekeler, zm);
          kabarcik.forEach(k => { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.2; c.beginPath(); c.arc(k.x + Math.sin(zm + k.f) * 6, k.y, k.r, 0, 6.28); c.stroke(); });
          kagitUstu(c, .35);
          // rüya bulutu (doldururken yağar)
          const by = 104 + Math.sin(zm * .8) * 4;
          c.fillStyle = yagmur > 0 ? "rgba(255,255,255,.95)" : "rgba(255,255,255,.6)";
          c.beginPath(); c.ellipse(200, by, 46, 16, 0, 0, 6.28); c.ellipse(176, by - 8, 22, 14, 0, 0, 6.28); c.ellipse(222, by - 10, 26, 16, 0, 0, 6.28); c.fill();
          if (yagmur > 0) { c.strokeStyle = "rgba(140,200,240,.8)"; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 168 + i * 8, y = by + 14 + ((zm * 160 + i * 23) % 60); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 1, y + 7); c.stroke(); } }
          // süt denizi
          const g = c.createLinearGradient(0, DENIZ, 0, GORUNUR.y1); g.addColorStop(0, "#fffaf2"); g.addColorStop(1, "#ecdccc");
          c.fillStyle = g; c.fillRect(GORUNUR.x0, DENIZ, GORUNUR.x1 - GORUNUR.x0, GORUNUR.y1 - DENIZ);
          c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath();
          for (let x = GORUNUR.x0; x <= GORUNUR.x1; x += 10) { const yy = DENIZ + Math.sin(x * .05 + zm * 1.6) * 2.5; x === GORUNUR.x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
          // kedi adacığı + kedi
          const kx = kediX();
          c.fillStyle = "#e7c3dd"; c.beginPath(); c.ellipse(kx, DENIZ + 2, 34, 9, 0, 0, 6.28); c.fill();
          kediCiz(c, kx, DENIZ - 2, .58, "otur", { t: zm, goz: true, yon: taraf });
          kaseCiz(c, kaseX(), zm, yakalanan);
          // akıntı
          c.fillStyle = "rgba(130,200,240,.85)";
          akis.forEach(p => { c.beginPath(); c.arc(p.x, p.y, 2.6, 0, 6.28); c.fill(); });
          // ipucu: soluk fanus
          const ag = aglar();
          if (ipucuAcik && balik && !balik.serbest) {
            const it = idealTeta();
            c.save(); c.setLineDash([6, 7]); c.strokeStyle = `rgba(255,240,170,${.6 + Math.sin(zm * 5) * .25})`; c.lineWidth = 3;
            c.beginPath(); c.arc(B.x, B.y, R + 6, -Math.PI / 2 + AGIZ + it, -Math.PI / 2 - AGIZ + it + Math.PI * 2); c.stroke(); c.setLineDash([]);
            const fr = -Math.PI / 2 + taraf * AGIZ + it; c.fillStyle = "rgba(255,240,170,.9)"; c.beginPath(); c.arc(B.x + Math.cos(fr) * (R + 6), B.y + Math.sin(fr) * (R + 6), 6, 0, 6.28); c.fill();
            c.restore();
          }
          // fanus: su + balık + cam
          const h = yuzey(A);
          yumusakDaire(c, B.x, B.y, R + 40, "255,255,255", .35);
          c.save(); c.beginPath(); c.arc(B.x, B.y, R - 2.5, 0, 6.28); c.clip();
          c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(B.x - R, B.y - R, R * 2, R * 2);
          const sg = c.createLinearGradient(0, h, 0, B.y + R); sg.addColorStop(0, "rgba(140,210,240,.85)"); sg.addColorStop(1, "rgba(80,150,215,.9)");
          c.fillStyle = sg; c.beginPath(); c.moveTo(B.x - R, B.y + R);
          for (let x = B.x - R; x <= B.x + R; x += 8) c.lineTo(x, h + Math.sin(x * .09 + zm * 3) * 1.6);
          c.lineTo(B.x + R, B.y + R); c.closePath(); c.fill();
          c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath();
          for (let x = B.x - R; x <= B.x + R; x += 8) { const yy = h + Math.sin(x * .09 + zm * 3) * 1.6; x === B.x - R ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
          c.fillStyle = "#e9d7a8"; c.beginPath(); c.ellipse(B.x, B.y + R - 4, R * .7, 14, 0, Math.PI, 0); c.fill();
          c.strokeStyle = "#7fc69a"; c.lineWidth = 3; [[-20, 0], [10, 1], [34, 2]].forEach(([dx, i]) => { c.beginPath(); c.moveTo(B.x + dx, B.y + R - 8); c.quadraticCurveTo(B.x + dx + Math.sin(zm * 1.5 + i) * 8, B.y + R - 30, B.x + dx + Math.sin(zm * 1.2 + i) * 4, B.y + R - 48); c.stroke(); });
          if (balik && !balik.serbest) balikCiz(c, balik.x, balik.y, .85, balik.yon, zm);
          c.restore();
          // cam (ağız hariç)
          c.strokeStyle = "rgba(235,248,255,.9)"; c.lineWidth = 5; c.lineCap = "round";
          c.beginPath(); c.arc(B.x, B.y, R, ag.fr, ag.fl + Math.PI * 2); c.stroke();
          c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 3; c.beginPath(); c.arc(B.x, B.y, R - 10, Math.PI * .95 + teta, Math.PI * 1.25 + teta); c.stroke();
          c.fillStyle = "#f2fbff"; [ag.L, ag.R].forEach(p => { c.beginPath(); c.arc(p.x, p.y, 4.5, 0, 6.28); c.fill(); });
          if (balik && balik.serbest) balikCiz(c, balik.x, balik.y, .85, balik.yon, zm, "#f39a4a", "#ffc27a", "saskin");
          if (kacan) { c.globalAlpha = Math.max(0, 1 - kacan.t); balikCiz(c, kacan.x, DENIZ + 6, .8, kacan.yon, zm * 2, "#f39a4a", "#ffc27a", "mutlu"); c.globalAlpha = 1; }
          parcacikCiz(c, parc);
        },
        bas(p) { if (!ru.bitti) tut = { x0: p.x, t0: teta }; },
        surukle(p) { if (tut) teta = sinirla(tut.t0 + (p.x - tut.x0) * .0068, -1.35, 1.35); },
        birak() { tut = null; },
        ipucu() { if (ipucuAcik) return false; ipucuAcik = true; return true; },
        devam() { kacan = null; akis.length = 0; teta = 0; A = TAM * .62; yagmur = 0; yeniBalik(true); ru.basarisiz = null; },
        ogretici() { return { tur: "surukle", a: { x: 200, y: 440 }, b: { x: 200 + taraf * 110, y: 440 } }; },
        // örnek oynanış: fanusu ideal açıya eğ ve balık çıkana dek tut (tut: true → bırakmadan bekle)
        otoHamle() {
          if (ru.bitti || tut || !balik || balik.serbest || yagmur > 0) return null;
          return { tur: "surukle", a: { x: 200, y: 440 }, b: { x: 200 + (idealTeta() - teta) / .0068, y: 440 }, tut: true };
        },
        get bekliyor() { return !!(balik && balik.serbest) || !balik; },
      };
      return ru;
    },
  });
})();
