"use strict";
// Rüya · Kanepe dağı
// Minderler sağa sola kayar. Kedi bulunduğu minderin üstünde durur; dokununca dümdüz yukarı zıplar.
// Bir üstteki minder iniş anında kedinin altındaysa konar, değilse düşer: geldiği minder hâlâ altındaysa
// ona geri konar (ceza yok), yoksa düşer → rüya dağılır (can harcanırsa zıpladığı minderden sürer).

(function () {
  const ARA = 112, ZT = .5, G = 1700;
  const RENK = [["#f7c3d0", "#e397ab"], ["#bfe0f5", "#8fbfe0"], ["#f9dc9a", "#e3b65f"], ["#cbbdf2", "#a38fdc"], ["#b9e6cf", "#83c7a5"], ["#f8c6a7", "#e39b73"]];

  function minderCiz(c, m, i, zm, vurgu) {
    const y = m.y, w = m.w, h = m.sabit ? 30 : 24;
    c.fillStyle = "rgba(80,40,80,.18)"; c.beginPath(); c.ellipse(m.x, y + h + 4, w / 2, 5, 0, 0, 6.28); c.fill();
    const [a, b] = m.sabit ? ["#d9a3c8", "#b97aa7"] : RENK[i % RENK.length];
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; yuvarlakYol(c, m.x - w / 2, y, w, h, h / 2); c.fill();
    if (vurgu) { c.strokeStyle = vurgu; c.lineWidth = 3; c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.35)"; yuvarlakYol(c, m.x - w / 2 + 6, y + 3, w - 12, 6, 3); c.fill();
    c.fillStyle = b; const n = Math.max(2, Math.round(w / 40));
    for (let k = 0; k < n; k++) { c.beginPath(); c.arc(m.x - w / 2 + w * (k + .5) / n, y + h * .55, 2.4, 0, 6.28); c.fill(); }
    if (m.zirve) {
      c.strokeStyle = "#8a6243"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(m.x + w / 2 - 12, y); c.lineTo(m.x + w / 2 - 12, y - 40); c.stroke();
      c.fillStyle = "#ffd36b"; c.beginPath(); c.moveTo(m.x + w / 2 - 12, y - 40); c.lineTo(m.x + w / 2 + 12, y - 33 + Math.sin(zm * 4) * 2); c.lineTo(m.x + w / 2 - 12, y - 26); c.closePath(); c.fill();
    }
  }

  ruyaKaydet("kanepe", {
    ikon: "🛋️",
    kucukRenk: ["#ffd9bf", "#d8c6f4"],
    kucuk(c) {
      [[0, 40, 90, 0], [-10, 16, 60, 1], [8, -6, 48, 2], [-4, -28, 38, 3]].forEach(([x, y, w, i]) => minderCiz(c, { x, y, w }, i, 0));
      kediCiz(c, -4, -28, .42, "otur", { goz: true });
    },
    yeni(tohum, z) {
      const r = rastgele(tohum);
      const ub = ustBant(z);   // üst bant: bir minder daha, biraz daha hızlı ve dar minderler (en dar 74 aynı)
      const n = 7 + Math.round(z * 3) + (z >= .94 ? 1 : 0);
      const minder = [{ x: 200, y: 600, w: 300, v: 0, sabit: true }];
      for (let i = 1; i <= n; i++) {
        const zirve = i === n;
        const w = zirve ? 120 : Math.max(74, 138 - z * 34 - ub * 8 - i * 3.2 + r() * 14);
        const v = (zirve ? 26 : 36 + i * 5 + z * 36 + ub * 14 + r() * 14) * (r() < .5 ? -1 : 1);
        minder.push({ x: 40 + w / 2 + r() * (320 - w), y: 600 - i * ARA, w, v, zirve });
      }
      const bulutlar = Array.from({ length: 9 }, () => ({ x: r() * 460 - 30, y: 600 - r() * (n * ARA + 500), s: .6 + r() * .9 }));
      const lekeler = lekeUret(rastgele(tohum + 4), ["255,190,160", "200,170,255", "255,220,180"], 5);
      const parc = [];
      const kedi = { m: 0, ofs: 0, x: 200, y: 600, zipla: null, dus: null };
      let kam = 0, ipucuAcik = false, bekle = 0;

      function kaydir(m, dt) {
        if (m.sabit) return;
        m.x += m.v * dt;
        const lo = 40 + m.w / 2, hi = 360 - m.w / 2;
        if (m.x < lo) { m.x = 2 * lo - m.x; m.v = Math.abs(m.v); } if (m.x > hi) { m.x = 2 * hi - m.x; m.v = -Math.abs(m.v); }
      }
      function tahmin(m, T) { const k = { x: m.x, v: m.v, w: m.w, sabit: m.sabit }; for (let i = 0; i < 10; i++) kaydir(k, T / 10); return k.x; }
      function zamanlama() {
        const s = minder[kedi.m + 1]; if (!s) return 9;
        return Math.abs(kedi.x - tahmin(s, ZT)) / (s.w / 2);
      }

      const ru = {
        sure: 25 + n * 4,
        bitti: false, basarisiz: null,
        nasil: () => t("r.kanepe.nasil"),
        bilgi: () => t("r.kanepe.bilgi", { n: kedi.m, m: n }),
        guncelle(dt) {
          parcacikIlerle(parc, dt, 60);
          minder.forEach(m => kaydir(m, dt));
          if (bekle > 0) bekle -= dt;
          if (kedi.zipla) {
            const z2 = kedi.zipla; z2.t += dt;
            const u = Math.min(1, z2.t / ZT);
            kedi.y = lerp(z2.y0, z2.y1, u) - Math.sin(u * Math.PI) * 42;
            if (u >= 1) {
              kedi.zipla = null;
              const s = minder[kedi.m + 1];
              if (Math.abs(kedi.x - s.x) <= s.w / 2 - 4) {
                kedi.m++; kedi.ofs = kedi.x - s.x; kedi.y = s.y;
                ton(523 + kedi.m * 45, .14, "sine", .05); titre(10);
                parcacikEkle(parc, kedi.x, kedi.y, "255,255,255", 6, 50, .5);
                if (s.zirve) { ru.bitti = true; parcacikEkle(parc, kedi.x, kedi.y - 30, "255,220,140", 22, 130, 1.2, "yildiz"); }
              } else { kedi.dus = { vy: 0 }; ton(300, .2, "triangle", .04); }
            }
          } else if (kedi.dus) {
            const once = kedi.y; kedi.dus.vy += G * dt; kedi.y += kedi.dus.vy * dt;
            const m = minder[kedi.m];
            if (once <= m.y && kedi.y >= m.y && Math.abs(kedi.x - m.x) <= m.w / 2 - 4) { kedi.dus = null; kedi.y = m.y; kedi.ofs = kedi.x - m.x; ton(400, .1, "triangle", .04); }
            else if (kedi.y > m.y + 150) ru.basarisiz = "dustu";
          } else {
            const m = minder[kedi.m];
            kedi.ofs = sinirla(kedi.ofs, -m.w / 2 + 8, m.w / 2 - 8);
            kedi.x = m.x + kedi.ofs; kedi.y = m.y;
          }
          const hedef = Math.min(0, Math.min(kedi.y, minder[kedi.m].y) - 470);
          kam += (hedef - kam) * Math.min(1, dt * 3);
        },
        ciz(c, zm) {
          suluboyaArka(c, "#ffdcc0", "#cdb9f2", lekeler, zm);
          // uzak kanepe dağı
          c.save(); c.translate(0, -kam * .25);
          c.fillStyle = "rgba(170,130,200,.28)";
          c.beginPath(); c.moveTo(GORUNUR.x0 - 20, 760);
          for (let x = GORUNUR.x0 - 20; x <= GORUNUR.x1 + 20; x += 20) c.lineTo(x, 430 - Math.sin(x * .012) * 80 - Math.sin(x * .03) * 20);
          c.lineTo(GORUNUR.x1 + 20, 760); c.closePath(); c.fill();
          c.restore();
          kagitUstu(c, .35);
          c.save(); c.translate(0, -kam);
          bulutlar.forEach(b => { c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(b.x, b.y, 34 * b.s, 12 * b.s, 0, 0, 6.28); c.ellipse(b.x + 20 * b.s, b.y - 7 * b.s, 20 * b.s, 11 * b.s, 0, 0, 6.28); c.fill(); });
          const sonraki = minder[kedi.m + 1];
          let yesil = false;
          if (ipucuAcik && sonraki && !kedi.zipla && !kedi.dus) {
            const px = tahmin(sonraki, ZT); yesil = Math.abs(kedi.x - px) <= sonraki.w / 2 - 10;
            c.setLineDash([5, 5]); c.strokeStyle = yesil ? "rgba(90,200,120,.8)" : "rgba(255,255,255,.55)"; c.lineWidth = 2;
            yuvarlakYol(c, px - sonraki.w / 2, sonraki.y, sonraki.w, 24, 12); c.stroke(); c.setLineDash([]);
            c.strokeStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(kedi.x, kedi.y - 40); c.lineTo(kedi.x, sonraki.y + 28); c.stroke();
            // soluk kedi: şimdi zıplarsan nereye konacağın; ✓ = minderin üstünde, ✗ = kaçırırsın (renge bağlı olmayan işaret)
            c.save(); c.globalAlpha = .4; kediCiz(c, px, sonraki.y, .62, "otur", { t: 0, goz: true }); c.restore();
            c.fillStyle = yesil ? "#1f7a45" : "#9a2b3d"; c.beginPath(); c.arc(px, sonraki.y - 78, 13, 0, 6.2832); c.fill(); c.fillStyle = "#fff"; c.font = "900 17px " + YAZI; c.textBaseline = "middle"; c.fillText(yesil ? "✓" : "✗", px, sonraki.y - 77); c.textBaseline = "alphabetic";
          }
          minder.forEach((m, i) => { if (m.y - kam > GORUNUR.y1 + 40 || m.y - kam < GORUNUR.y0 - 60) return; minderCiz(c, m, i, zm, ipucuAcik && m === sonraki && yesil ? "#5cc879" : null); });
          const poz = kedi.zipla || kedi.dus ? "zipla" : "otur";
          kediCiz(c, kedi.x, kedi.y, .62, poz, { t: zm, goz: true, golge: !kedi.zipla && !kedi.dus, yon: kedi.ofs > 10 ? -1 : 1 });
          parcacikCiz(c, parc);
          c.restore();
        },
        bas() {
          if (ru.bitti || kedi.zipla || kedi.dus || !minder[kedi.m + 1]) return;
          kedi.zipla = { t: 0, y0: kedi.y, y1: minder[kedi.m + 1].y };
          ton(392, .1, "triangle", .04); ton(587, .12, "sine", .03, .05);
        },
        surukle() {}, birak() {},
        ipucu() { if (ipucuAcik) return false; ipucuAcik = true; return true; },
        devam() { kedi.dus = null; kedi.zipla = null; kedi.ofs = 0; const m = minder[kedi.m]; kedi.x = m.x; kedi.y = m.y; kam = Math.min(0, m.y - 470); ru.basarisiz = null; },
        ogretici() { return { tur: "dokun", p: { x: 200, y: 420 } }; },
        otoHamle() { return !kedi.zipla && !kedi.dus && zamanlama() <= .62 ? { tur: "dokun" } : null; },
        zamanlama,
        get hareketli() { return !!(kedi.zipla || kedi.dus); },
        kediKonum() { return { x: kedi.x, y: kedi.y - kam }; },
      };
      return ru;
    },
  });
})();
