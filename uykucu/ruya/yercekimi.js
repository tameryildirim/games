"use strict";
// Rüya · Ters dünya (yerçekimini çevir)
// Kedi kendi kendine sağa yürür. Dokununca yerçekimi döner: kedi tabandan tavana (ya da tersi) düşer.
// Bulut zeminlerdeki boşluklara düşmeden mindere ulaş. Bölümler sırayla taban/tavan ister; geçişlerde iki yüzey
// üst üste biner, bu yüzden her bölüm çözülebilir. Her bölümün başı bir kontrol noktasıdır (can harcanınca oradan sürer).

(function () {
  const TABAN = 548, TAVAN = 196, G = 1900;

  ruyaKaydet("yercekimi", {
    ikon: "🙃",
    kucukRenk: ["#3d3a78", "#8a6fc0"],
    kucuk(c) {
      c.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-40 + i * 13, -10 + ((i * 37) % 30), 1.4, 0, 6.28); c.fill(); }
      c.fillStyle = "#f6c7da"; bulutYol(c, -60, 26, 70, 40, false, 3); c.fill();
      c.fillStyle = "#cbb8f2"; bulutYol(c, -10, -66, 80, 40, true, 4); c.fill();
      kediCiz(c, 16, -28, .5, "yuru", { ters: true });
    },
    yeni(tohum, z) {
      const r = rastgele(tohum);
      const ub = ustBant(z);   // üst bant: biraz daha hızlı, bir bölüm daha, daha kısa bölümler
      const hiz = 118 + z * 36 + ub * 10;
      const n = 6 + Math.round(z * 3) + (z >= .94 ? 1 : 0);
      const bolum = [{ s: -500, e: 420, taraf: 0 }];
      let x = 420, taraf = 0;
      for (let i = 0; i < n; i++) { taraf = 1 - taraf; const L = 290 + r() * 170 - z * 30 - ub * 20; bolum.push({ s: x, e: x + L, taraf }); x += L; }
      bolum[bolum.length - 1].e += 230;
      const sonB = bolum[bolum.length - 1];
      const bitisX = sonB.e - 120;
      const yuzey = [[], []];
      bolum.forEach((b, i) => {
        const o1 = i === 0 ? 0 : 66 + r() * 24, o2 = i === bolum.length - 1 ? 400 : 66 + r() * 24;
        yuzey[b.taraf].push([b.s - o1, b.e + o2, metinTohum("b" + i + ":" + tohum)]);
      });
      // başlangıçta tavan da var: erken dokunuş kediyi boşluğa düşürmesin
      yuzey[1].unshift([-500, 250, metinTohum("t0:" + tohum)]);
      const yildizlar = Array.from({ length: 60 }, () => ({ x: r() * 900, y: r() * H, r: .6 + r() * 1.6, f: r() * 6, p: .1 + r() * .4 }));
      const lekeler = lekeUret(rastgele(tohum + 3), ["120,90,200", "200,120,220", "90,120,210"], 5);
      const destek = (tr, x) => yuzey[tr].some(([a, b]) => x >= a && x <= b);
      const parc = [];

      const kedi = { x: 60, y: TABAN, vy: 0, g: 1, yerde: true };
      let yurusT = 0;   // bacak adımı saati: kedi gerçekten ilerlediği için "az hareket" ayarından bağımsız
      let kam = kedi.x - 130, bekle = .8, kontrol = 0, ipucuAcik = false, iz = [];

      const ru = {
        sure: Math.round((bitisX - 60) / hiz * 2 + 8),
        bitti: false, basarisiz: null,
        nasil: () => t("r.yercekimi.nasil"),
        bilgi: () => Math.round(sinirla((kedi.x - 60) / (bitisX - 60), 0, 1) * 100) + "%",
        guncelle(dt) {
          parcacikIlerle(parc, dt, 0);
          if (ru.bitti) { kam += (kedi.x - 200 - kam) * Math.min(1, dt * 3); return; }
          if (bekle > 0) { bekle -= dt; kam += (kedi.x - 130 - kam) * Math.min(1, dt * 4); return; }
          yurusT += dt;
          const onceY = kedi.y;
          kedi.x += hiz * dt;
          kedi.vy += G * kedi.g * dt;
          kedi.y += kedi.vy * dt;
          if (kedi.g > 0 && onceY <= TABAN + .5 && kedi.y >= TABAN && destek(0, kedi.x)) { if (!kedi.yerde) inis(); kedi.y = TABAN; kedi.vy = 0; kedi.yerde = true; }
          else if (kedi.g < 0 && onceY >= TAVAN - .5 && kedi.y <= TAVAN && destek(1, kedi.x)) { if (!kedi.yerde) inis(); kedi.y = TAVAN; kedi.vy = 0; kedi.yerde = true; }
          else if (Math.abs(kedi.vy) > 1) kedi.yerde = false;
          if (kedi.yerde) {
            for (let i = bolum.length - 1; i > kontrol; i--) if (kedi.x >= bolum[i].s && bolum[i].taraf === (kedi.g > 0 ? 0 : 1)) { kontrol = i; break; }
          }
          if (Math.random() < .3) iz.push({ x: kedi.x - 14, y: kedi.y - kedi.g * 14, t: 0 });
          iz.forEach(p => p.t += dt); iz = iz.filter(p => p.t < .8);
          kam += (kedi.x - 130 - kam) * Math.min(1, dt * 4);
          if (kedi.y > H + 30 || kedi.y < -30) ru.basarisiz = "dustu";
          if (kedi.x >= bitisX && kedi.yerde) { ru.bitti = true; parcacikEkle(parc, kedi.x, kedi.y - kedi.g * 30, "255,220,140", 18, 110, 1.1, "yildiz"); }
        },
        ciz(c, zm) {
          suluboyaArka(c, "#2a2c66", "#6b56a8", lekeler, zm);
          // paralaks yıldızlar
          yildizlar.forEach(s => {
            const sx = ((s.x - kam * s.p) % 900 + 900) % 900 + GORUNUR.x0 - 100;
            c.fillStyle = `rgba(255,250,230,${.35 + Math.sin(zm * 2 + s.f) * .3})`; c.beginPath(); c.arc(sx, s.y, s.r, 0, 6.28); c.fill();
          });
          kagitUstu(c, .35);
          c.save(); c.translate(-kam, 0);
          const sol = kam + GORUNUR.x0 - 40, sag = kam + GORUNUR.x1 + 40;
          // boşluk pırıltıları
          // yüzeyler
          [0, 1].forEach(tr => yuzey[tr].forEach(([a, b, th]) => {
            if (b < sol || a > sag) return;
            const ya = tr === 0 ? TABAN : TAVAN - 90;
            c.fillStyle = tr === 0 ? "rgba(70,30,90,.25)" : "rgba(40,20,80,.25)";
            bulutYol(c, a + 3, ya + (tr === 0 ? 8 : -6), b - a, 90, tr === 1, th); c.fill();
            const g = c.createLinearGradient(0, ya, 0, ya + 90);
            if (tr === 0) { g.addColorStop(0, "#ffd9e8"); g.addColorStop(1, "#d99ac4"); } else { g.addColorStop(0, "#9c8ad8"); g.addColorStop(1, "#d8ccff"); }
            c.fillStyle = g; bulutYol(c, a, ya, b - a, 90, tr === 1, th); c.fill();
            c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; c.stroke();
          }));
          // minder (bitiş)
          const mt = sonB.taraf, my = mt === 0 ? TABAN : TAVAN;
          c.save(); c.translate(bitisX + 30, my); if (mt === 1) c.scale(1, -1);
          c.fillStyle = "rgba(60,20,70,.25)"; c.beginPath(); c.ellipse(0, 2, 62, 10, 0, 0, 6.28); c.fill();
          const mg = c.createLinearGradient(0, -34, 0, 0); mg.addColorStop(0, "#ffe9a8"); mg.addColorStop(1, "#f2b766");
          c.fillStyle = mg; yuvarlakYol(c, -58, -30, 116, 32, 16); c.fill();
          c.fillStyle = "#e79f55"; [-30, 0, 30].forEach(px => { c.beginPath(); c.arc(px, -15, 3, 0, 6.28); c.fill(); });
          c.restore();
          // ipucu: dönüş noktaları
          if (ipucuAcik) bolum.forEach((b, i) => {
            if (i === 0 || b.s < kedi.x - 20) return;
            const ux = b.s - 10;
            c.strokeStyle = `rgba(255,236,150,${.55 + Math.sin(zm * 5) * .25})`; c.lineWidth = 3; c.setLineDash([8, 8]);
            c.beginPath(); c.moveTo(ux, TAVAN + 6); c.lineTo(ux, TABAN - 6); c.stroke(); c.setLineDash([]);
            c.fillStyle = "rgba(255,236,150,.9)"; c.beginPath(); c.arc(ux, (TAVAN + TABAN) / 2, 9 + Math.sin(zm * 5) * 2, 0, 6.28); c.fill();
          });
          // iz tozu
          iz.forEach(p => { c.fillStyle = `rgba(255,240,200,${.5 * (1 - p.t / .8)})`; c.beginPath(); c.arc(p.x, p.y, 2.2, 0, 6.28); c.fill(); });
          const poz = ru.bitti ? "otur" : kedi.yerde ? "yuru" : "zipla";
          kediCiz(c, kedi.x, kedi.y, .62, poz, { ters: kedi.g < 0, t: zm, adim: hiz * .2, yurus: yurusT + .01, golge: kedi.yerde, goz: true });
          parcacikCiz(c, parc);
          c.restore();
          if (bekle > 0 && !ru.bitti) {
            c.fillStyle = `rgba(255,255,255,${.5 + Math.sin(zm * 8) * .2})`;
            c.font = "700 20px " + YAZI; c.textAlign = "center"; c.fillText("…", kedi.x - kam, kedi.y - kedi.g * 56);
          }
        },
        bas() {
          if (ru.bitti) return;
          bekle = 0;
          kedi.g = -kedi.g; kedi.yerde = false; kedi.vy = kedi.g * 70;
          ton(kedi.g > 0 ? 440 : 660, .14, "sine", .05); ton(kedi.g > 0 ? 330 : 880, .18, "triangle", .03, .05);
          parcacikEkle(parc, kedi.x, kedi.y, "255,255,255", 6, 60, .5);
          titre(8);
        },
        surukle() {}, birak() {},
        ipucu() { if (ipucuAcik) return false; ipucuAcik = true; return true; },
        devam() {
          const b = bolum[kontrol];
          kedi.x = Math.max(60, b.s + 4); kedi.g = b.taraf ? -1 : 1; kedi.y = b.taraf ? TAVAN : TABAN; kedi.vy = 0; kedi.yerde = true;
          kam = kedi.x - 130; bekle = 1.1; iz = [];
          ru.basarisiz = null;
        },
        ogretici() { return { tur: "dokun", p: { x: 200, y: 400 } }; },
        // örnek oynanış: yerdeyken ve öbür yüzeyi isteyen bölüm başına gelince dokun
        otoHamle() {
          if (!kedi.yerde || ru.bitti || bekle > 0) return null;
          const taraf = kedi.g > 0 ? 0 : 1, s = bolum.find(b => b.s > kedi.x - 6 && b.taraf !== taraf);
          return s && kedi.x >= s.s - 14 ? { tur: "dokun" } : null;
        },
      };
      function inis() { ton(300, .08, "triangle", .03); parcacikEkle(parc, kedi.x, kedi.y, "255,230,245", 5, 40, .4); }
      return ru;
    },
  });
})();
