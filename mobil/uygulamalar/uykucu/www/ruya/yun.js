"use strict";
// Rüya · Yün yumağını çöz
// Düğümleri sürükle; hiçbir iplik bir başkasını kesmesin. Bulmaca düzlemsel bir çizgeden üretilir
// (önce kesişmesiz bir yerleşim kurulur, sonra düğümler bir çembere karıştırılır) → çözümü her zaman vardır.

(function () {
  const YUN_DESEN = [[], [10, 6], [2, 6], [12, 4, 2, 4], [6, 6], [1, 8], [16, 5]];
  const RENK = ["#e98aa6", "#86b6e8", "#93d1a0", "#f0bf62", "#bd9de6", "#f2967a", "#7fd1d0"];
  const M = { x: 200, y: 372 };
  const SINIR = { x0: ALAN.x0 + 16, y0: ALAN.y0 + 30, x1: ALAN.x1 - 16, y1: ALAN.y1 - 20 };

  function kesismeler(d, k) {
    const set = new Set(); let n = 0;
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
      const [a, b] = k[i], [e, f] = k[j];
      if (a === e || a === f || b === e || b === f) continue;
      if (kesisir(d[a], d[b], d[e], d[f])) { n++; set.add(i); set.add(j); }
    }
    // bir düğüm başka bir ipliğin tam üstüne oturursa o da düğüm sayılır (üst üste yığma hilesine karşı)
    k.forEach(([a, b], i) => d.forEach((q, m) => { if (m !== a && m !== b && noktaDogruUzak(q, d[a], d[b]) < 9) { n++; set.add(i); } }));
    return { n, set };
  }
  function bagliMi(n, k) {
    const kom = Array.from({ length: n }, () => []); k.forEach(([a, b]) => { kom[a].push(b); kom[b].push(a); });
    const gor = new Set([0]), y = [0];
    while (y.length) { const u = y.pop(); kom[u].forEach(v => { if (!gor.has(v)) { gor.add(v); y.push(v); } }); }
    return gor.size === n;
  }

  function uret(tohum, z) {
    const r = rastgele(tohum), n = 6 + Math.round(z * 3) + (z >= .94 ? 1 : 0);   // üst bantta 10 düğüm
    for (let deneme = 0; deneme < 80; deneme++) {
      const p = []; let g = 0;
      while (p.length < n && g++ < 3000) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r());
        const q = { x: M.x + Math.cos(a) * d * 150, y: M.y + Math.sin(a) * d * 190 };
        if (p.every(o => uzak(o, q) > 74)) p.push(q);
      }
      if (p.length < n) continue;
      const aday = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) aday.push([i, j, uzak(p[i], p[j]) * (.75 + r() * .6)]);
      aday.sort((a, b) => a[2] - b[2]);
      const k = [], der = new Array(n).fill(0), hedef = Math.round(n * (1.4 + z * .3));
      for (const [i, j] of aday) {
        if (k.length >= hedef) break;
        if (der[i] >= 4 || der[j] >= 4) continue;
        if (k.some(([a, b]) => a !== i && a !== j && b !== i && b !== j && kesisir(p[i], p[j], p[a], p[b]))) continue;
        if (p.some((q, m) => m !== i && m !== j && noktaDogruUzak(q, p[i], p[j]) < 22)) continue;
        k.push([i, j]); der[i]++; der[j]++;
      }
      if (!bagliMi(n, k) || (deneme < 60 && der.some(x => x < 2))) continue;
      // karıştır: çember üstünde en çok kesişme veren sıra
      let en = null, enN = -1;
      for (let s = 0; s < 40; s++) {
        const sira = karistir([...Array(n).keys()], r), yer = [];
        const don = r() * Math.PI * 2;
        sira.forEach((d, i) => { const a = don + i / n * Math.PI * 2; yer[d] = { x: M.x + Math.cos(a) * 138, y: M.y + Math.sin(a) * 178 }; });
        const ks = kesismeler(yer, k).n;
        if (ks > enN) { enN = ks; en = yer; }
        if (ks >= n + 1) break;
      }
      if (enN < 3) continue;
      return { dugum: p.map((q, i) => ({ x: en[i].x, y: en[i].y, cx: q.x, cy: q.y, ziplama: 0 })), kenar: k };
    }
    // son çare: elle kurulmuş küçük bir düğüm
    const cozum = [[120, 260], [280, 260], [300, 440], [200, 520], [100, 440], [200, 370]];
    const kar = [3, 0, 4, 1, 5, 2];
    return { dugum: cozum.map(([x, y], i) => { const a = kar[i] / 6 * Math.PI * 2; return { x: M.x + Math.cos(a) * 138, y: M.y + Math.sin(a) * 178, cx: x, cy: y, ziplama: 0 }; }),
      kenar: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4]] };
  }

  ruyaKaydet("yun", {
    ikon: "🧶",
    kucuk(c) {
      const d = [[-26, -14], [22, -20], [28, 18], [-18, 24], [0, 0]];
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 0], [4, 2]].forEach(([a, b], i) => {
        c.strokeStyle = RENK[i % RENK.length]; c.lineWidth = 5; c.lineCap = "round";
        c.beginPath(); c.moveTo(d[a][0], d[a][1]); c.lineTo(d[b][0], d[b][1]); c.stroke();
      });
      d.forEach(([x, y]) => { c.fillStyle = "#fff1e6"; c.beginPath(); c.arc(x, y, 7, 0, 6.2832); c.fill(); c.strokeStyle = "#e3a1b0"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4, 0, 4.5); c.stroke(); });
    },
    kucukRenk: ["#fbe0dc", "#f6c9d3"],
    yeni(tohum, z) {
      const u = uret(tohum, z);
      const d = u.dugum, k = u.kenar;
      const lekeler = lekeUret(rastgele(tohum + 5), ["255,190,200", "255,214,170", "214,190,255", "255,236,200"], 6);
      let durum = kesismeler(d, k);
      const parc = [];
      const anim = [];
      let tut = null;

      const ru = {
        sure: 30 + d.length * 4,
        bitti: false, basarisiz: null,
        nasil: () => t("r.yun.nasil"),
        bilgi: () => ru.bitti ? "✓" : t("r.yun.bilgi", { n: durum.n }),
        guncelle(dt) {
          for (let i = anim.length - 1; i >= 0; i--) {
            const a = anim[i]; a.t += dt / .55; const e = yumusak(a.t);
            d[a.i].x = lerp(a.x0, a.x1, e); d[a.i].y = lerp(a.y0, a.y1, e);
            if (a.t >= 1) { anim.splice(i, 1); hesapla(true); }
          }
          d.forEach(q => q.ziplama = Math.max(0, q.ziplama - dt * 3));
          parcacikIlerle(parc, dt, 40);
        },
        ciz(c, zm) {
          suluboyaArka(c, "#fde7e1", "#f3cfe0", lekeler, zm);
          kagitUstu(c, .55);
          // gölge
          c.lineCap = "round";
          k.forEach(([a, b]) => { c.strokeStyle = "rgba(120,60,90,.12)"; c.lineWidth = 10; c.beginPath(); c.moveTo(d[a].x + 2, d[a].y + 4); c.lineTo(d[b].x + 2, d[b].y + 4); c.stroke(); });
          k.forEach(([a, b], i) => {
            const kes = durum.set.has(i) && !ru.bitti;
            const renk = ru.bitti ? "#f2c45a" : kes ? (ERISIM.kor ? "#D55E00" : "#d9485f") : (ERISIM.kor ? OKABE : RENK)[i % RENK.length];
            if (kes) { c.strokeStyle = `rgba(217,72,95,${.18 + Math.sin(zm * 5) * .08})`; c.lineWidth = 16; c.beginPath(); c.moveTo(d[a].x, d[a].y); c.lineTo(d[b].x, d[b].y); c.stroke(); }
            c.strokeStyle = renk; c.lineWidth = 7; c.beginPath(); c.moveTo(d[a].x, d[a].y); c.lineTo(d[b].x, d[b].y); c.stroke();
            if (ERISIM.kor && !ru.bitti) {   // renk körü: her ipin kendi çizgi deseni + kesişen ipte kesikli koyu kontur ve ✕
              c.setLineDash(YUN_DESEN[i % YUN_DESEN.length]); c.strokeStyle = "rgba(30,20,50,.7)"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(d[a].x, d[a].y); c.lineTo(d[b].x, d[b].y); c.stroke(); c.setLineDash([]);
              if (kes) { c.setLineDash([7, 5]); c.strokeStyle = "#2b2350"; c.lineWidth = 3; c.beginPath(); c.moveTo(d[a].x, d[a].y); c.lineTo(d[b].x, d[b].y); c.stroke(); c.setLineDash([]); const mx = (d[a].x + d[b].x) / 2, my = (d[a].y + d[b].y) / 2; c.fillStyle = "#fff"; c.beginPath(); c.arc(mx, my, 11, 0, 6.2832); c.fill(); c.strokeStyle = "#2b2350"; c.lineWidth = 2; c.stroke(); c.font = "900 16px " + YAZI; c.textBaseline = "middle"; c.fillStyle = "#2b2350"; c.fillText("✕", mx, my + 1); c.textBaseline = "alphabetic"; }
              return;
            }
            // bükülmüş yün dokusu
            c.setLineDash([4, 5]); c.lineDashOffset = i * 3; c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 2.4;
            c.beginPath(); c.moveTo(d[a].x, d[a].y); c.lineTo(d[b].x, d[b].y); c.stroke(); c.setLineDash([]);
          });
          d.forEach((q, i) => {
            const secili = tut && tut.nesne === q;
            const r = (secili ? 18 : 14.5) + q.ziplama * 4 + (ru.bitti ? Math.sin(zm * 6 + i) * 1.5 : 0);
            c.fillStyle = "rgba(90,40,70,.18)"; c.beginPath(); c.ellipse(q.x + 2, q.y + 5, r, r * .8, 0, 0, 6.2832); c.fill();
            const g = c.createRadialGradient(q.x - r * .35, q.y - r * .4, 1, q.x, q.y, r);
            g.addColorStop(0, "#fffaf4"); g.addColorStop(1, secili ? "#f7c6d2" : "#f3d7cf");
            c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, 6.2832); c.fill();
            c.strokeStyle = "#d996a8"; c.lineWidth = 1.6;
            for (let s = 0; s < 3; s++) { c.beginPath(); c.arc(q.x, q.y, r * (.35 + s * .2), s * 1.3, s * 1.3 + 3.6); c.stroke(); }
          });
          parcacikCiz(c, parc);
        },
        bas(p) {
          if (ru.bitti) return;
          const q = enYakin(d, p, 38, (o, i) => !anim.some(a => a.i === i));
          if (q) { tut = surukleBasla(q, p); q.ziplama = 1; ton(520, .08, "triangle", .04); }
        },
        surukle(p) { if (tut) { surukleIlerle(tut, p, SINIR); durum = kesismeler(d, k); } },
        birak() {
          if (!tut) return;
          const q = tut.nesne; tut = null;
          // başka bir düğümün üstüne bırakıldıysa hafifçe kenara it
          d.forEach(o => { if (o !== q) { const dd = uzak(o, q); if (dd < 24) { const a = dd > .1 ? aci(o, q) : Math.random() * 6.28; q.x = sinirla(o.x + Math.cos(a) * 26, SINIR.x0, SINIR.x1); q.y = sinirla(o.y + Math.sin(a) * 26, SINIR.y0, SINIR.y1); } } });
          hesapla(true);
        },
        ipucu() {
          // en çok kesişmeye karışan ve çözüm yerinde olmayan düğümü çözüm yerine götür
          const i = hedefSec(); if (i < 0) return false;
          anim.push({ i, t: 0, x0: d[i].x, y0: d[i].y, x1: d[i].cx, y1: d[i].cy });
          return true;
        },
        devam() { ru.basarisiz = null; },
        ogretici() { const i = Math.max(0, enKotu()); return { tur: "surukle", a: { x: d[i].x, y: d[i].y }, b: { x: lerp(d[i].x, d[i].cx, .8), y: lerp(d[i].y, d[i].cy, .8) } }; },
        otoHamle() { const i = hedefSec(); return i < 0 ? null : { tur: "surukle", a: { x: d[i].x, y: d[i].y }, b: { x: d[i].cx, y: d[i].cy } }; },
      };
      // seçilen düğümün çözüm yeri başka bir düğümce kapalıysa önce o düğümü yerine götür (zincir)
      function hedefSec() {
        let i = enKotu(); if (i < 0) return -1;
        const gorulen = new Set([i]);
        for (let g = 0; g < d.length; g++) {
          const j = d.findIndex((o, jj) => jj !== i && Math.hypot(o.x - d[i].cx, o.y - d[i].cy) < 28 && Math.hypot(o.x - o.cx, o.y - o.cy) >= 5);
          if (j < 0 || gorulen.has(j)) break;
          gorulen.add(j); i = j;
        }
        return i;
      }
      function enKotu() {
        const say = new Array(d.length).fill(0);
        durum.set.forEach(e => { say[k[e][0]]++; say[k[e][1]]++; });
        let en = -1, ep = -1;
        d.forEach((q, i) => { if (Math.hypot(q.x - q.cx, q.y - q.cy) < 5) return; const p = say[i] * 10 + Math.hypot(q.x - q.cx, q.y - q.cy) / 100; if (p > ep) { ep = p; en = i; } });
        return durum.n === 0 ? -1 : en;
      }
      function hesapla(bitisBak) {
        const once = durum.n;
        durum = kesismeler(d, k);
        if (durum.n < once) ton(660 + (8 - Math.min(8, durum.n)) * 40, .12, "sine", .04);
        if (bitisBak && durum.n === 0 && !ru.bitti && !anim.length) {
          ru.bitti = true;
          d.forEach(q => parcacikEkle(parc, q.x, q.y, "246,196,90", 6, 70, 1, "yildiz"));
        }
      }
      return ru;
    },
  });
})();
