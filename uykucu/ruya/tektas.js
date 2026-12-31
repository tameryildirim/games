"use strict";
// Rüya · Tek taş (zıplatma bulmacası)
// Tahtadaki oyuncak fareler, yanındaki farenin üstünden boş deliğe atlar; üstünden atlanan fare tahtadan kalkar.
// Amaç tahtada tek fare bırakmak. Tahta: 15 delikli üçgen ya da 21 delikli küçük artı (7×7 artının 5×5 türevi).
// Üretici: bulmaca TEK FAREDEN GERİYE, ters hamlelerle kurulur → çözümü her zaman vardır. Çözücü (bellekli arama)
// en az hamleyi hesaplar: aynı fareyle art arda atlamak tek hamle sayılır (klasik sayım). Kolay/tek yollu tahtalar elenir.
// Takılınca "hamle kalmadı" denir; tahta ücretsiz baştan alınır.

(function () {
  function tahtaKur(delikler, yonler, idBul) {
    const atla = [];
    delikler.forEach((h, a) => yonler.forEach(([ds, di]) => {
      const b = idBul(h.s + ds, h.i + di), c = idBul(h.s + 2 * ds, h.i + 2 * di);
      if (b >= 0 && c >= 0) atla.push([a, b, c]);
    }));
    return { delik: delikler, atla, bellek: new Map() };
  }
  const UCGEN = (() => {   // 5 sıra, 15 delik; altı yön
    const d = [];
    for (let s = 0; s < 5; s++) for (let i = 0; i <= s; i++) d.push({ s, i, x: 200 + (i - s / 2) * 66, y: 236 + s * 57 });
    const id = (s, i) => (s >= 0 && s < 5 && i >= 0 && i <= s) ? s * (s + 1) / 2 + i : -1;
    return Object.assign(tahtaKur(d, [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]], id), { ad: "ucgen" });
  })();
  const ARTI = (() => {    // 5×5, köşeler yok → 21 delik; dört yön
    const d = [], idx = {};
    for (let s = 0; s < 5; s++) for (let i = 0; i < 5; i++) {
      if ((s === 0 || s === 4) && (i === 0 || i === 4)) continue;
      idx[s * 5 + i] = d.length; d.push({ s, i, x: 200 + (i - 2) * 62, y: 350 + (s - 2) * 62 });
    }
    const id = (s, i) => (s >= 0 && s < 5 && i >= 0 && i < 5 && idx[s * 5 + i] != null) ? idx[s * 5 + i] : -1;
    return Object.assign(tahtaKur(d, [[0, 1], [0, -1], [1, 0], [-1, 0]], id), { ad: "arti" });
  })();

  const birSay = s => { let n = 0; while (s) { s &= s - 1; n++; } return n; };
  const yasal = (T, s) => T.atla.filter(([a, b, c]) => (s >> a & 1) && (s >> b & 1) && !(s >> c & 1));
  const uygula = (s, [a, b, c]) => (s & ~(1 << a) & ~(1 << b)) | (1 << c);

  // en(T, s, son): s düzeninden tek fareye inmek için en az hamle (Infinity = çıkış yok).
  // son: en son konan farenin deliği; o fareyle sürmek bedavadır (zincir).
  function en(T, s, son) {
    if (birSay(s) === 1) return 0;
    const k = s * 32 + son + 1, m = T.bellek.get(k);
    if (m !== undefined) return m;
    let iyi = Infinity;
    for (const h of T.atla) {
      const [a, b, c] = h;
      if ((s >> a & 1) && (s >> b & 1) && !(s >> c & 1)) { const v = en(T, uygula(s, h), c) + (a === son ? 0 : 1); if (v < iyi) iyi = v; }
    }
    if (T.bellek.size > 400000) T.bellek.clear();
    T.bellek.set(k, iyi);
    return iyi;
  }
  // en iyi sıradaki atlayış (ipucu ve örnek oynanış)
  function enIyiHamle(T, s, son) {
    let iyi = null, iv = Infinity;
    for (const h of yasal(T, s)) { const v = en(T, uygula(s, h), h[2]) + (h[0] === son ? 0 : 1); if (v < iv) { iv = v; iyi = h; } }
    return iv < Infinity ? iyi : null;
  }

  // Üretici: tek fareden geriye ters hamleler (ileri hamlenin tersi: c'deki fare b'yi doldurup a'ya döner)
  function uret(tohum, z) {
    const r = rastgele(tohum), ub = ustBant(z);
    let yedek = null;
    for (let deneme = 0; deneme < 240; deneme++) {
      const T = r() < (z < .4 ? .25 : .5) ? ARTI : UCGEN;
      const fare = (T === ARTI ? 6 : 5) + Math.round(z * 4) + Math.round(ub * 2);   // üst bantta 2 fareye dek fazla
      let s = 1 << ((r() * T.delik.length) | 0), tamam = true;
      for (let k = 1; k < fare; k++) {
        const ters = T.atla.filter(([a, b, c]) => (s >> c & 1) && !(s >> b & 1) && !(s >> a & 1));
        if (!ters.length) { tamam = false; break; }
        const [a, b, c] = ters[(r() * ters.length) | 0];
        s = (s & ~(1 << c)) | (1 << b) | (1 << a);
      }
      if (!tamam) continue;
      const hedef = en(T, s, -1);
      if (hedef === Infinity) continue;   // olamaz (ters üretim), yine de güvence
      const ilk = yasal(T, s);
      const cikmaz = ilk.filter(h => en(T, uygula(s, h), h[2]) === Infinity).length;
      const aday = { T, s, hedef, fare };
      if (!yedek) yedek = aday;
      // önemsizleri ele: tek seçenekli başlangıç, hiç yanlış ilk hamlesi olmayan tahta (z büyüdükçe), çok kısa çözüm
      if (ilk.length < 2) continue;
      if (z >= .3 && cikmaz === 0) continue;
      if (hedef < 2 + (z > .6 ? 1 : 0) + (z >= .94 ? 1 : 0)) continue;   // üst bantta en az 4 hamle
      return aday;
    }
    return yedek;
  }

  // Yukarıdan görünen kurmalı oyuncak fare (burnu sağa bakar; yon = dönüş açısı)
  function oyuncakFare(c, x, y, s, renk, yon, zm, secili) {
    c.save(); c.translate(x, y); c.rotate(yon); c.scale(s, s);
    if (secili) { c.shadowColor = "#ffe27a"; c.shadowBlur = 14 + Math.sin(zm * 7) * 4; }
    c.fillStyle = "rgba(60,30,60,.25)"; c.beginPath(); c.ellipse(2, 5, 16, 11, 0, 0, 6.28); c.fill();
    c.strokeStyle = "#e9a7b8"; c.lineWidth = 2.4; c.lineCap = "round";
    c.beginPath(); c.moveTo(-14, 0); c.bezierCurveTo(-24, -2, -22, 10, -30, 7 + Math.sin(zm * 4) * 2); c.stroke();
    c.fillStyle = renk[0]; c.beginPath();
    c.moveTo(17, 0); c.quadraticCurveTo(8, -12, -7, -11); c.quadraticCurveTo(-17, -9, -16, 0); c.quadraticCurveTo(-17, 9, -7, 11); c.quadraticCurveTo(8, 12, 17, 0); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(-2, -5, 9, 3, -.1, 0, 6.28); c.fill();
    c.fillStyle = renk[0]; c.beginPath(); c.arc(5, -9.5, 6, 0, 6.28); c.arc(5, 9.5, 6, 0, 6.28); c.fill();
    c.fillStyle = "#f6b8c6"; c.beginPath(); c.arc(5, -9.5, 3.4, 0, 6.28); c.arc(5, 9.5, 3.4, 0, 6.28); c.fill();
    c.fillStyle = "#2b2236"; c.beginPath(); c.arc(11, -3.8, 1.7, 0, 6.28); c.arc(11, 3.8, 1.7, 0, 6.28); c.fill();
    c.fillStyle = "#e98aa0"; c.beginPath(); c.arc(17.5, 0, 2.3, 0, 6.28); c.fill();
    // kurma anahtarı
    c.strokeStyle = "#c9a35a"; c.fillStyle = "#e8c77a"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-9, 0); c.lineTo(-9, 0); c.stroke();
    c.save(); c.translate(-8, 0); c.rotate(zm * 2);
    c.beginPath(); c.ellipse(0, -4, 2.2, 3.2, 0, 0, 6.28); c.ellipse(0, 4, 2.2, 3.2, 0, 0, 6.28); c.fill();
    c.restore();
    c.restore();
  }
  const FARE_RENK = [["#c9c2d3"], ["#f0d9c4"], ["#d7e6f2"], ["#e8d3ee"], ["#d9ecd9"]];

  ruyaKaydet("tektas", {
    ikon: "🐭",
    kucukRenk: ["#fbe8d6", "#e9d8f6"],
    kucuk(c) {
      c.fillStyle = "#e6c39b"; c.beginPath(); c.moveTo(0, -44); c.lineTo(46, 34); c.lineTo(-46, 34); c.closePath(); c.fill();
      const d = [[0, -22], [-12, -2], [12, -2], [-24, 18], [0, 18], [24, 18]];
      d.forEach(([x, y]) => { c.fillStyle = "#9c7a5a"; c.beginPath(); c.ellipse(x, y, 6, 4.5, 0, 0, 6.28); c.fill(); });
      oyuncakFare(c, -12, -4, .55, FARE_RENK[0], -.4, 0); oyuncakFare(c, 0, 16, .55, FARE_RENK[1], .2, 0); oyuncakFare(c, 24, 16, .55, FARE_RENK[2], -2.6, 0);
    },
    yeni(tohum, z) {
      const u = uret(tohum, z), T = u.T, D = T.delik, bas = u.s;
      // her farenin kimliği (renk, bakış yönü) atladıkça onunla gider
      const renk = D.map((_, i) => FARE_RENK[(i + tohum) % FARE_RENK.length]);
      const yonBas = D.map((_, i) => -Math.PI / 2 + Math.sin(i * 2.3 + tohum) * .9);
      const kimBas = () => D.map((_, i) => (bas >> i & 1) ? i : -1);
      let yon = yonBas.slice(), kim = kimBas(), zincirDendi = false;
      const lekeler = lekeUret(rastgele(tohum + 21), ["255,214,180", "214,196,255", "255,232,200"], 5);
      const parc = [];
      let s = bas, son = -1, secili = -1, tut = null, anim = null, takildi = false, cikmaz = false, ipucuH = null, sallan = -1, sallanT = 0;
      let sepet = [];   // tahtadan kalkan fareler
      const DUGME = { x: 200, y: 588, w: 190, h: 46 };
      const fareVar = i => (s >> i & 1) === 1;
      const atlayislar = a => yasal(T, s).filter(h => h[0] === a);
      const enYakinDelik = (p, r = 32) => { let en = -1, ed = r; D.forEach((h, i) => { const d = uzak(h, p); if (d < ed) { ed = d; en = i; } }); return en; };
      function sifirla() { s = bas; kim = kimBas(); yon = yonBas.slice(); son = -1; secili = -1; tut = null; anim = null; takildi = false; cikmaz = false; ipucuH = null; sepet = []; ru.hamle = 0; ru.deneme++; }
      function atla(h) {
        const [a, b, c] = h, zincir = a === son && son >= 0;
        const f = kim[a], kalkan = kim[b];
        s = uygula(s, h); son = c; secili = -1; ipucuH = null;
        kim[c] = f; kim[a] = -1; kim[b] = -1; yon[f] = Math.atan2(D[c].y - D[a].y, D[c].x - D[a].x);
        if (!zincir) ru.hamle++;
        anim = { a, b, c, t: 0, f, kalkan };
        sepet.push({ renk: renk[kalkan], t: 0 });
        ton(zincir ? 880 : 620 + birSay(bas ^ s) * 25, .14, "sine", .05); titre(10);
        if (zincir && !zincirDendi && typeof ipucuGoster === "function") { zincirDendi = true; ipucuGoster(t("r.tektas.zincir"), 1.8); }
        if (birSay(s) === 1) return;
        if (!yasal(T, s).length) {
          takildi = true;
          ton(330, .25, "triangle", .04);
          if (typeof ipucuGoster === "function") setTimeout(() => { if (takildi) ipucuGoster(t("r.tektas.takildi"), 3); }, 420);
        }
      }
      const dugmeIcinde = p => takildi && Math.abs(p.x - DUGME.x) < DUGME.w / 2 + 6 && Math.abs(p.y - DUGME.y) < DUGME.h / 2 + 8;

      const ru = {
        sure: 60 + u.fare * 9,
        bitti: false, basarisiz: null, hamle: 0, deneme: 0, enAz: u.hedef, fareSayisi: u.fare, tahta: T.ad,
        nasil: () => t("r.tektas.nasil") + "\n" + t("ui.hedefHamle", { h: u.hedef }),
        bilgi: () => "🐭 " + birSay(s) + " · " + t("ui.hamleBilgi", { n: ru.hamle, h: u.hedef }),
        hamleYildizi: () => ru.hamle <= u.hedef + hamlePayi(u.hedef),
        yildizEtiket: "ui.yildizHamle",
        ogreticiMetin: () => t("r.tektas.ogretici"),
        ipucuMetni: () => cikmaz ? t("r.tektas.cikmaz") : t("r.tektas.ipucu"),
        get takildi() { return takildi; },
        guncelle(dt) {
          parcacikIlerle(parc, dt, 90);
          sepet.forEach(f => f.t = Math.min(1, f.t + dt * 2));
          if (sallanT > 0) sallanT -= dt;
          if (anim) {
            anim.t += dt / .38;
            if (anim.t >= 1) {
              parcacikEkle(parc, D[anim.c].x, D[anim.c].y, "255,240,210", 6, 50, .5);
              anim = null;
              if (birSay(s) === 1 && !ru.bitti) { ru.bitti = true; const h = D[son]; parcacikEkle(parc, h.x, h.y - 10, "255,220,140", 22, 120, 1.2, "yildiz"); }
            }
          }
        },
        ciz(c, zm) {
          suluboyaArka(c, "#f6dcc8", "#d9c8f2", lekeler, zm);
          kagitUstu(c, .45);
          // tahta (ahşap; köşeleri yuvarlak)
          const kose = T === UCGEN ? [[200, 158], [384, 522], [16, 522]]
            : [[-1.5, -2.5], [1.5, -2.5], [1.5, -1.5], [2.5, -1.5], [2.5, 1.5], [1.5, 1.5], [1.5, 2.5], [-1.5, 2.5], [-1.5, 1.5], [-2.5, 1.5], [-2.5, -1.5], [-1.5, -1.5]].map(([a, b]) => [200 + a * 62, 350 + b * 62]);
          const tahtaYol = (dy) => { c.beginPath(); kose.forEach(([x, y], i) => i ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); c.closePath(); };
          c.save(); c.lineJoin = "round";
          tahtaYol(7); c.fillStyle = "rgba(90,50,60,.2)"; c.strokeStyle = "rgba(90,50,60,.2)"; c.lineWidth = 18; c.fill(); c.stroke();
          const g = c.createLinearGradient(0, 160, 0, 520); g.addColorStop(0, "#f0d2ac"); g.addColorStop(1, "#d6a97e");
          tahtaYol(0); c.fillStyle = g; c.strokeStyle = g; c.lineWidth = 18; c.fill(); c.stroke();
          c.strokeStyle = "rgba(140,90,60,.45)"; c.lineWidth = 2; c.stroke();
          c.restore();
          // delikler
          const hedefler = secili >= 0 ? atlayislar(secili).map(h => h[2]) : [];
          D.forEach((h, i) => {
            c.fillStyle = "rgba(110,70,50,.55)"; c.beginPath(); c.ellipse(h.x, h.y + 2, 15, 11, 0, 0, 6.28); c.fill();
            c.fillStyle = "rgba(80,50,40,.35)"; c.beginPath(); c.ellipse(h.x, h.y + 4, 11, 7, 0, 0, 6.28); c.fill();
            if (hedefler.includes(i) || (ipucuH && ipucuH[2] === i)) { yumusakDaire(c, h.x, h.y, 30, "255,236,140", .55 + Math.sin(zm * 6) * .15); c.strokeStyle = "rgba(255,240,170,.95)"; c.lineWidth = 2.5; c.beginPath(); c.arc(h.x, h.y, 17, 0, 6.28); c.stroke(); }
          });
          // fareler
          D.forEach((h, i) => {
            if (!fareVar(i)) return;
            if (anim && i === anim.c) return;
            if (tut && tut.surukle && i === tut.a) return;
            let sx = 0; if (sallan === i && sallanT > 0) sx = Math.sin(sallanT * 50) * 4;
            oyuncakFare(c, h.x + sx, h.y - 3, .95, renk[kim[i]], yon[kim[i]], zm, i === secili || (ipucuH && ipucuH[0] === i));
          });
          if (anim) {   // atlayış yayı + kalkan fare
            const A = D[anim.a], B = D[anim.b], C = D[anim.c], e = yumusak(anim.t);
            const x = lerp(A.x, C.x, e), y = lerp(A.y, C.y, e) - Math.sin(e * Math.PI) * 46;
            c.globalAlpha = 1 - e; oyuncakFare(c, B.x, B.y - 3 - e * 30, .95 * (1 - e * .5), renk[anim.kalkan], yon[anim.kalkan] + e * 3, zm); c.globalAlpha = 1;
            oyuncakFare(c, x, y - 3, .95 + Math.sin(e * Math.PI) * .2, renk[anim.f], yon[anim.f], zm);
          }
          if (tut && tut.surukle) oyuncakFare(c, tut.x, tut.y, 1.08, renk[kim[tut.a]], yon[kim[tut.a]], zm, true);
          // ipucu oku
          if (ipucuH && !anim) {
            const A = D[ipucuH[0]], C = D[ipucuH[2]], a = .6 + Math.sin(zm * 5) * .3;
            c.strokeStyle = `rgba(255,226,120,${a})`; c.lineWidth = 4; c.setLineDash([7, 6]); c.lineCap = "round";
            const mx = (A.x + C.x) / 2, my = (A.y + C.y) / 2 - 40;
            c.beginPath(); c.moveTo(A.x, A.y - 14); c.quadraticCurveTo(mx, my, C.x, C.y - 10); c.stroke(); c.setLineDash([]);
          }
          // kalkan farelerin sepeti + izleyen kedi
          const sx0 = 70, sy = 590;
          if (!takildi) {
            c.fillStyle = "#c99a6b"; yuvarlakYol(c, sx0 - 40, sy - 6, 150, 34, 12); c.fill();
            c.strokeStyle = "rgba(110,70,40,.4)"; c.lineWidth = 1.2; for (let x = sx0 - 30; x < sx0 + 106; x += 10) { c.beginPath(); c.moveTo(x, sy - 4); c.lineTo(x + 5, sy + 26); c.stroke(); }
            sepet.forEach((f, i) => { const e = yumusak(f.t); oyuncakFare(c, sx0 - 22 + (i % 7) * 20, sy + 4 - Math.floor(i / 7) * 8 - (1 - e) * 40, .45, f.renk, -.3 + (i % 3) * .3, zm); });
          }
          const izS = .6 + .2 * Math.min(1, (ru.hamle || 0) / Math.max(1, ru.enAz || 1));   // izleyici kedi ilerledikçe büyür, her atlayışta mutlu olup kulak oynatır
          kediCiz(c, 330, 620, izS, "otur", { t: zm, goz: true, golge: true, yon: -1, ifade: anim ? "mutlu" : undefined, kulakSeg: anim ? 1 : 0 });
          if (ru.bitti) { c.fillStyle = "#e48aa4"; c.font = "800 18px " + YAZI; c.textAlign = "center"; c.fillText("♥", 336 + Math.sin(zm * 3) * 3, 560); }
          // takılınca: ücretsiz baştan al düğmesi
          if (takildi) {
            const nb = 1 + Math.sin(zm * 4) * .03;
            c.save(); c.translate(DUGME.x, DUGME.y); c.scale(nb, nb);
            c.fillStyle = "rgba(43,35,80,.25)"; yuvarlakYol(c, -DUGME.w / 2 + 2, -DUGME.h / 2 + 4, DUGME.w, DUGME.h, 23); c.fill();
            const bg = c.createLinearGradient(-DUGME.w / 2, 0, DUGME.w / 2, 0); bg.addColorStop(0, "#ffd88c"); bg.addColorStop(1, "#f7a9bf");
            c.fillStyle = bg; yuvarlakYol(c, -DUGME.w / 2, -DUGME.h / 2, DUGME.w, DUGME.h, 23); c.fill();
            c.fillStyle = "#2b2350"; c.textAlign = "center"; c.textBaseline = "middle";
            metinSigdir(c, t("r.tektas.bastan"), 0, 1, "800", 18, DUGME.w - 24);
            c.textBaseline = "alphabetic"; c.restore();
          }
          parcacikCiz(c, parc);
        },
        bas(p) {
          if (ru.bitti || anim) return;
          if (dugmeIcinde(p)) { sifirla(); ton(260, .15, "triangle", .04); return; }
          const i = enYakinDelik(p); if (i < 0) { secili = -1; return; }
          if (fareVar(i)) {
            if (atlayislar(i).length) { secili = i; tut = { a: i, p0: { x: p.x, y: p.y }, x: p.x, y: p.y, surukle: false }; ton(480, .06, "triangle", .035); }
            else { secili = -1; sallan = i; sallanT = .35; ton(300, .08, "triangle", .03); }
          } else if (secili >= 0) {
            const h = atlayislar(secili).find(x => x[2] === i);
            if (h) atla(h); else secili = -1;
          }
        },
        surukle(p) {
          if (!tut) return;
          if (!tut.surukle && Math.hypot(p.x - tut.p0.x, p.y - tut.p0.y) > 12) tut.surukle = true;
          tut.x = p.x; tut.y = p.y;
        },
        birak(p) {
          if (!tut) return;
          const tt = tut; tut = null;
          if (!tt.surukle) return;   // dokunuş: seçim kalır, sonra boş deliğe dokunulur
          const i = enYakinDelik(p, 40), h = i >= 0 ? atlayislar(tt.a).find(x => x[2] === i) : null;
          if (h) atla(h); else secili = -1;
        },
        ipucu() {
          if (ru.bitti || anim) return false;
          const h = enIyiHamle(T, s, son);
          cikmaz = !h;
          if (h) { ipucuH = h; secili = -1; return true; }
          takildi = true;   // çıkış yok: baştan al düğmesini göster
          return true;
        },
        devam() { ru.basarisiz = null; },
        ogretici() {
          const h = enIyiHamle(T, s, son) || yasal(T, s)[0];
          return { tur: "surukle", a: { x: D[h[0]].x, y: D[h[0]].y }, b: { x: D[h[2]].x, y: D[h[2]].y } };
        },
        // örnek oynanış ve testler: en az hamleli çözümün sıradaki atlayışı
        otoHamle() {
          if (ru.bitti || anim || tut) return null;
          if (takildi) return { tur: "dokun", p: { x: DUGME.x, y: DUGME.y } };
          const h = enIyiHamle(T, s, son); if (!h) return null;
          return { tur: "surukle", a: { x: D[h[0]].x, y: D[h[0]].y }, b: { x: D[h[2]].x, y: D[h[2]].y } };
        },
        // testler için: çözücüden bağımsız, kör derinlik araması ile çözülebilirlik
        cozulebilir() {
          const gor = new Set();
          const ara = x => { if (birSay(x) === 1) return true; if (gor.has(x)) return false; gor.add(x); return yasal(T, x).some(h => ara(uygula(x, h))); };
          return ara(bas);
        },
        ilkSecenek: () => yasal(T, bas).length,
        ilkCikmaz: () => yasal(T, bas).filter(h => en(T, uygula(bas, h), h[2]) === Infinity).length,
      };
      return ru;
    },
  });
})();
