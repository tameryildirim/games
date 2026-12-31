"use strict";
// Rüya · Gölge oyunu
// Odanın ortasında kedi oturur. Feneri sürükle: kedinin gölgesi fenerin tam karşısına düşer.
// Fareler sırayla deliklerinden bakar; parlayan deliği gölgeyle bir an örtersen fare korkup içeri kaçar.
// Fener kediye yaklaştıkça gölge genişler — sonlarda iki deliği birden örtmek gerekir.
// Her hedef, olası fener konumları örneklenerek üretimde doğrulanır (çözümsüz hedef çıkmaz).

(function () {
  const ODA = { x0: 40, y0: 128, x1: 360, y1: 604 };
  const DUVAR = 18, R = 28, TUT = .9;

  function golgede(L, C, P) {
    const vx = C.x - L.x, vy = C.y - L.y, d = Math.hypot(vx, vy);
    if (d <= R + 2) return false;
    const hx = P.x - L.x, hy = P.y - L.y, hd = Math.hypot(hx, hy);
    if (hd <= d) return false;
    const cs = (vx * hx + vy * hy) / (d * hd);
    return Math.acos(sinirla(cs, -1, 1)) < Math.asin(R / d);
  }
  function serbest(L, C) {   // fener odanın içinde ve kedinin dışında kalsın
    L.x = sinirla(L.x, ODA.x0 + 20, ODA.x1 - 20); L.y = sinirla(L.y, ODA.y0 + 20, ODA.y1 - 20);
    const d = uzak(L, C);
    if (d < R + 26) { const a = d > .1 ? aci(C, L) : Math.PI / 2; L.x = C.x + Math.cos(a) * (R + 26); L.y = C.y + Math.sin(a) * (R + 26); }
  }
  // duvar yüzü üstünde parametre: 0..1 sol duvar (aşağıdan yukarı), 1..2 üst duvar, 2..3 sağ duvar (yukarıdan aşağı)
  function delik(u) {
    if (u < 1) return { x: ODA.x0, y: lerp(470, 165, u), don: -Math.PI / 2 };
    if (u < 2) return { x: lerp(72, 328, u - 1), y: ODA.y0, don: 0 };
    return { x: ODA.x1, y: lerp(165, 470, u - 2), don: Math.PI / 2 };
  }

  ruyaKaydet("golge", {
    ikon: "🔦",
    kucukRenk: ["#2f3368", "#5b4f8f"],
    kucuk(c) {
      c.fillStyle = "rgba(255,226,150,.35)"; c.beginPath(); c.arc(-24, 30, 40, 0, 6.28); c.fill();
      c.fillStyle = "rgba(20,12,40,.55)"; c.beginPath(); c.moveTo(-6, -6); c.lineTo(40, -60); c.lineTo(70, -30); c.lineTo(10, 8); c.closePath(); c.fill();
      kediCiz(c, 2, 14, .45, "otur", { goz: true });
      c.fillStyle = "#ffe7a3"; c.beginPath(); c.arc(-24, 30, 8, 0, 6.28); c.fill();
      fareCiz(c, 34, -40, .7, 0);
    },
    yeni(tohum, z) {
      const r = rastgele(tohum);
      const C = { x: 200 + (r() - .5) * 80, y: 330 + (r() - .5) * 50 };
      const L = { x: 200, y: 548 };
      const hedefSayi = 3 + Math.round(z * 2) + (z >= .94 ? 1 : 0);   // üst bantta 6 hedef
      const ciftSayi = z > .8 ? (z >= .97 ? 3 : 2) : 1;                 // sondaki çift delikli hedefler (z = 1'de 3)
      const grid = [];
      for (let x = ODA.x0 + 22; x <= ODA.x1 - 22; x += 14) for (let y = ODA.y0 + 22; y <= ODA.y1 - 22; y += 14) if (Math.hypot(x - C.x, y - C.y) >= R + 26) grid.push({ x, y });
      const cozum = dl => grid.filter(g => dl.every(p => golgede(g, C, p)));
      const hedefler = [];
      let oncekiU = -9;
      for (let k = 0; k < hedefSayi; k++) {
        for (let deneme = 0; deneme < 80; deneme++) {
          const cift = z > .4 && k >= hedefSayi - ciftSayi && deneme < 60;
          const u = .08 + r() * 2.84;
          if (Math.abs(u - oncekiU) < .55 && deneme < 70) continue;
          const dl = [delik(u)];
          if (cift) { const u2 = u + (r() < .5 ? -1 : 1) * (.2 + r() * .1); if (u2 < .05 || u2 > 2.95) continue; dl.push(delik(u2)); }
          if (hedefler.some(h => h.delik.some(a => dl.some(b => uzak(a, b) < 40)))) continue;
          const cz = cozum(dl);
          if (cz.length < (cift ? 3 : 8)) continue;
          if (k === 0 && dl.every(p => golgede(L, C, p))) continue;
          hedefler.push({ delik: dl, cozum: cz, tut: 0, bitti: false, kac: 0 }); oncekiU = u; break;
        }
      }
      const lekeler = lekeUret(rastgele(tohum + 9), ["90,80,170", "150,110,200", "60,70,150"], 5);
      const parc = [];
      let tut = null, aktif = 0, ipucuAcik = false, korku = 0;

      const ru = {
        sure: 28 + hedefler.length * 8,
        bitti: false, basarisiz: null,
        nasil: () => t("r.golge.nasil"),
        bilgi: () => t("r.golge.bilgi", { n: hedefler.filter(h => h.bitti).length, m: hedefler.length }),
        guncelle(dt) {
          parcacikIlerle(parc, dt, 30);
          hedefler.forEach(h => { if (h.bitti) h.kac = Math.min(1, h.kac + dt * 2.5); });
          korku = Math.max(0, korku - dt);
          if (ru.bitti) return;
          const h = hedefler[aktif]; if (!h) return;
          const ortuldu = h.delik.every(p => golgede(L, C, p));
          if (ortuldu) {
            const once = h.tut; h.tut += dt;
            if (Math.floor(once * 6) !== Math.floor(h.tut * 6)) ton(500 + h.tut * 400, .05, "sine", .025);
          } else h.tut = Math.max(0, h.tut - dt * 1.4);
          if (h.tut >= TUT) {
            h.bitti = true; aktif++; korku = .6; ipucuAcik = false;
            ton(1320, .08, "square", .03); ton(1760, .1, "square", .025, .06); titre(12);
            h.delik.forEach(p => parcacikEkle(parc, p.x, p.y, "255,236,170", 10, 70, .8, "yildiz"));
            if (aktif >= hedefler.length) { ru.bitti = true; parcacikEkle(parc, C.x, C.y - 20, "255,220,140", 20, 120, 1.1, "yildiz"); }
          }
        },
        ciz(c, zm) {
          suluboyaArka(c, "#1f2150", "#3c3470", lekeler, zm);
          // zemin
          const zg = c.createLinearGradient(0, ODA.y0, 0, ODA.y1);
          zg.addColorStop(0, "#4a4386"); zg.addColorStop(1, "#5c4c8e");
          c.fillStyle = zg; c.fillRect(ODA.x0, ODA.y0, ODA.x1 - ODA.x0, ODA.y1 - ODA.y0);
          c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 1;
          for (let y = ODA.y0 + 40; y < ODA.y1; y += 40) { c.beginPath(); c.moveTo(ODA.x0, y); c.lineTo(ODA.x1, y); c.stroke(); }
          // halı
          c.fillStyle = "rgba(240,170,200,.16)"; c.beginPath(); c.ellipse(C.x, C.y + 10, 70, 46, 0, 0, 6.28); c.fill();
          // duvarlar
          c.fillStyle = "#8a6fb8";
          c.fillRect(ODA.x0 - DUVAR, ODA.y0 - DUVAR, ODA.x1 - ODA.x0 + DUVAR * 2, DUVAR);
          c.fillRect(ODA.x0 - DUVAR, ODA.y0, DUVAR, ODA.y1 - ODA.y0 + DUVAR);
          c.fillRect(ODA.x1, ODA.y0, DUVAR, ODA.y1 - ODA.y0 + DUVAR);
          c.fillRect(ODA.x0, ODA.y1, ODA.x1 - ODA.x0, DUVAR);
          c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(ODA.x0 - DUVAR, ODA.y0 - DUVAR, ODA.x1 - ODA.x0 + DUVAR * 2, 4);
          // delikler
          hedefler.forEach((h, i) => h.delik.forEach(p => {
            c.save(); c.translate(p.x, p.y); c.rotate(p.don);
            c.fillStyle = "#1a1230"; c.beginPath(); c.ellipse(0, 0, 15, 14, 0, Math.PI, 0); c.closePath(); c.fill();
            c.restore();
          }));
          // ışık
          const isik = c.createRadialGradient(L.x, L.y, 4, L.x, L.y, 340);
          isik.addColorStop(0, "rgba(255,228,160,.55)"); isik.addColorStop(.35, "rgba(255,214,150,.22)"); isik.addColorStop(1, "rgba(255,214,150,0)");
          c.fillStyle = isik; c.fillRect(ODA.x0 - DUVAR, ODA.y0 - DUVAR, ODA.x1 - ODA.x0 + DUVAR * 2, ODA.y1 - ODA.y0 + DUVAR * 2);
          // gölge konisi
          const vx = C.x - L.x, vy = C.y - L.y, d = Math.hypot(vx, vy);
          if (d > R + 1) {
            const fi = Math.atan2(vy, vx), ya = Math.asin(R / d), tl = Math.sqrt(d * d - R * R);
            const T1 = { x: L.x + Math.cos(fi - ya) * tl, y: L.y + Math.sin(fi - ya) * tl }, T2 = { x: L.x + Math.cos(fi + ya) * tl, y: L.y + Math.sin(fi + ya) * tl };
            c.save(); c.beginPath(); c.rect(ODA.x0 - DUVAR, ODA.y0 - DUVAR, ODA.x1 - ODA.x0 + DUVAR * 2, ODA.y1 - ODA.y0 + DUVAR * 2); c.clip();
            const gg = c.createLinearGradient(C.x, C.y, C.x + vx / d * 400, C.y + vy / d * 400);
            gg.addColorStop(0, "rgba(16,8,36,.72)"); gg.addColorStop(1, "rgba(16,8,36,.5)");
            c.fillStyle = gg; c.beginPath(); c.moveTo(T1.x, T1.y);
            c.lineTo(L.x + Math.cos(fi - ya) * 1400, L.y + Math.sin(fi - ya) * 1400);
            c.lineTo(L.x + Math.cos(fi + ya) * 1400, L.y + Math.sin(fi + ya) * 1400);
            c.lineTo(T2.x, T2.y); c.arc(C.x, C.y, R, fi + ya + Math.PI / 2, fi - ya - Math.PI / 2, true); c.closePath(); c.fill();
            c.restore();
          }
          // fareler
          hedefler.forEach((h, i) => h.delik.forEach(p => {
            const sira = i === aktif, ortu = golgede(L, C, p);
            if (h.bitti) {
              if (h.kac < 1) fareCiz(c, p.x, p.y, .9, zm, h.kac, p.don, "mutlu");
              c.fillStyle = "rgba(255,240,200,.7)"; c.font = "700 11px " + YAZI; c.textAlign = "center";
              const zx = p.x + Math.sin(p.don) * 20, zy = p.y + Math.cos(p.don) * 22 + Math.sin(zm * 2 + i) * 2;
              c.fillText("z", zx, zy);
              return;
            }
            if (sira) {
              const n = .5 + Math.sin(zm * 4) * .5;
              yumusakDaire(c, p.x, p.y, 34 + n * 6, "255,236,150", .45);
              fareCiz(c, p.x, p.y, .95, zm, ortu ? .35 : 0, p.don, ortu ? "saskin" : null);
              if (ERISIM.kor) { c.save(); c.translate(p.x, p.y); c.rotate(zm * .6); c.setLineDash([6, 5]); c.strokeStyle = "#2b2350"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 29, 0, 6.2832); c.stroke(); c.restore(); c.setLineDash([]); c.fillStyle = "#2b2350"; c.font = "900 16px " + YAZI; c.textBaseline = "middle"; c.fillText("!", p.x, p.y - 38); c.textBaseline = "alphabetic"; }   // renk körü: parlayan delik = dönen kesikli halka + "!"
              c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, 22, 0, 6.28); c.stroke();
              if (h.tut > 0) { c.strokeStyle = "#ffe08a"; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, 22, -Math.PI / 2, -Math.PI / 2 + h.tut / TUT * Math.PI * 2); c.stroke(); }
            } else {
              c.fillStyle = "rgba(255,255,255,.35)"; c.font = "700 12px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle";
              c.fillText(String(i + 1), p.x + Math.sin(p.don) * -2, p.y + Math.cos(p.don) * 2 - 0);
              c.textBaseline = "alphabetic";
            }
          }));
          // ipucu: soluk fener
          if (ipucuAcik && hedefler[aktif]) {
            const cz = hedefler[aktif].cozum; let en = cz[0], ed = 1e9;
            cz.forEach(g => { const dd = uzak(g, L); if (dd < ed) { ed = dd; en = g; } });
            const orta = cz.filter(g => uzak(g, en) < 40); const ox = orta.reduce((a, g) => a + g.x, 0) / orta.length, oy = orta.reduce((a, g) => a + g.y, 0) / orta.length;
            c.setLineDash([6, 6]); c.strokeStyle = "rgba(255,236,150,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(L.x, L.y); c.lineTo(ox, oy); c.stroke(); c.setLineDash([]);
            c.globalAlpha = .45 + Math.sin(zm * 5) * .15; fenerCiz(c, ox, oy, zm); c.globalAlpha = 1;
          }
          // kedi
          kediCiz(c, C.x, C.y + 24, .7, "otur", { t: zm, goz: true, golge: true, yon: L.x > C.x ? -1 : 1, ifade: korku > .1 ? "saskin" : undefined });
          if (korku > 0) { c.fillStyle = `rgba(255,255,255,${korku})`; c.font = "800 16px " + YAZI; c.textAlign = "center"; c.fillText("!", C.x + 18, C.y - 34); }
          fenerCiz(c, L.x, L.y, zm, tut != null);
          parcacikCiz(c, parc);
        },
        bas(p) { if (!ru.bitti) { tut = surukleBasla(L, p); ton(400, .06, "triangle", .03); } },
        surukle(p) { if (tut) { surukleIlerle(tut, p); serbest(L, C); } },
        birak() { tut = null; },
        ipucu() { if (ipucuAcik || !hedefler[aktif]) return false; ipucuAcik = true; return true; },
        devam() { ru.basarisiz = null; },
        // örnek oynanış: feneri en yakın çözüm noktasına taşı
        otoHamle() {
          const h = hedefler[aktif]; if (!h || ru.bitti || tut || h.delik.every(p => golgede(L, C, p))) return null;
          let en = h.cozum[0], ed = 1e9; h.cozum.forEach(g => { const dd = uzak(g, L); if (dd < ed) { ed = dd; en = g; } });
          return { tur: "surukle", a: { x: L.x, y: L.y }, b: { x: en.x, y: en.y } };
        },
        ogretici() {
          const h = hedefler[aktif]; const g = h ? h.cozum[(h.cozum.length / 2) | 0] : { x: 150, y: 500 };
          return { tur: "surukle", a: { x: L.x, y: L.y }, b: { x: lerp(L.x, g.x, .7), y: lerp(L.y, g.y, .7) } };
        },
      };
      function fenerCiz(c, x, y, zm, tutuluyor) {
        yumusakDaire(c, x, y, 30 + Math.sin(zm * 3) * 2, "255,232,160", .6);
        c.strokeStyle = "#6b5236"; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y - 11, 7, Math.PI, 0); c.stroke();
        c.fillStyle = "#7a5c3e"; yuvarlakYol(c, x - 9, y - 12, 18, 5, 2); c.fill(); yuvarlakYol(c, x - 9, y + 8, 18, 5, 2); c.fill();
        c.fillStyle = tutuluyor ? "#fff6cf" : "#ffe7a3"; yuvarlakYol(c, x - 7, y - 8, 14, 17, 4); c.fill();
        c.fillStyle = "#ffb64d"; c.beginPath(); c.ellipse(x, y + 1, 2.6, 4.5 + Math.sin(zm * 9) * .8, 0, 0, 6.28); c.fill();
      }
      return ru;
    },
  });
})();
