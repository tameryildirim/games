"use strict";
// Simit Sarayı · Çekicilik (aşama 1–3): bölge haritası, yıldız sandığı, albüm, rozetler · günün bulmacası, seri, arkadaş bağlantısı, süsler · bilgi kartları ve beceriler (cekim-egitim.js) — ortak çekirdeğe (cekicilik.js) bağlantı.
// · Yeni veri yalnız çekirdeğin anahtarındadır ("simit-sarayi-cekim-v1"). Oyunun ana kaydı (simit-sarayi-v1) yüklenirken yazılmaz.
// · Ödüller (❤ kalp, ☕ çay molası) oyunun kendi alanlarına, oyunun kendi kaydet()'iyle yazılır. Hiçbir ödül para vermez.
// · Örnek oynanışta (demo) hiçbir olay gönderilmez, hiçbir şey kaydedilmez (game.js: ckOlay / ckAlbum).
// Yükleme sırası: … game.js → usta.js → ayarlar.js → cekim-sus.js → cekim-egitim.js → cekim.js (dil/cekim.js, dil/cekim2.js ve dil/cekim3.js metinleri daha önce yüklenir).

(function () {
  if (typeof Cekicilik === "undefined") return;   // eski önbellekten gelen sayfada çekirdek yoksa oyun eskisi gibi çalışır

  // ---------------------------------------------------------------- küçük yardımcılar
  const yd = yuvarlakDortgen;
  const ckAz = () => { try { return Cekicilik.azHareket(); } catch (e) { return false; } };
  const tamYildiz = () => ustaToplamYildiz() + kayit.yildiz;
  function cizgi(c, renk, kalin, nokta) { c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); nokta.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
  function ucgen(c, renk, a, b, d) { c.fillStyle = renk; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill(); }

  // ================================================================ KAPTAN (rehber martı)
  // Beyaz oval gövde, gri kanatlar (siyah uç, beyaz benek), sarı gaga ve kırmızı benek, iri siyah göz, pembe ayak,
  // lacivert kaptan şapkası (beyaz siper, altın çapa). İfadeler: bekle · mutlu · saskin · uzgun (düşünceli) · kutla.
  function kaptanCiz(c, w, h, d) {
    d = d || {};
    const s = Math.min(w, h) / 100, ifade = d.ifade || "bekle", t = d.azHareket ? 0 : (d.t || 0);
    // aşama 4: ifade değişince ilk anlar (ifadeT) — kutlarken iki büyük zıplayış, şaşırınca tek sıçrayış; az harekette hiçbiri yok
    const it = d.azHareket ? 9 : (d.ifadeT == null ? 9 : d.ifadeT);
    const kutla = ifade === "kutla", saskin = ifade === "saskin";
    const ziplama = kutla ? (it < 1.1 ? Math.abs(Math.sin(it / 1.1 * Math.PI * 2)) * 12 : Math.abs(Math.sin(t * 6)) * 4) * s
      : saskin && it < .35 ? Math.sin(it / .35 * Math.PI) * 6 * s : Math.sin(t * 2) * 1.6 * s;
    const kanat = kutla ? Math.sin(t * 14) * .6 - .9 : ifade === "mutlu" ? Math.sin(t * 5) * .15 - .35 : 0;
    const nefes = 1 + Math.sin(t * 2.1) * .02;   // bekle: gövde %2 büyüyüp küçülür (≈ 3 sn)
    const kirp = !d.azHareket && t > 0 && ifade !== "mutlu" && !kutla && ((t + .7) % 4) < .12;   // 4 sn'de bir göz kırpar (0,12 sn)
    const egim = ifade === "bekle" && !d.azHareket ? Math.max(0, Math.sin(t * .8) - .75) * .55 : 0;   // ara sıra başını yana eğer
    c.save(); c.translate(w / 2 - 50 * s, h - 100 * s - ziplama);
    c.fillStyle = "rgba(0,0,0,.18)"; elips(c, 50 * s, 95 * s + ziplama, 20 * s * (1 - ziplama / (40 * s)), 3.5 * s); c.fill();
    // ayaklar
    c.strokeStyle = "#f4a7a0"; c.lineWidth = 3.4 * s; c.lineCap = "round";
    [[43, 1], [56, -1]].forEach(([x]) => { c.beginPath(); c.moveTo(x * s, 80 * s); c.lineTo(x * s, 92 * s); c.lineTo((x + 5) * s, 93 * s); c.stroke(); });
    // kuyruk
    ucgen(c, "#3b4148", [22 * s, 62 * s], [8 * s, 70 * s], [22 * s, 72 * s]);
    // gövde (nefes) · şaşkınken tüyleri kabarır: kenarı tırtıklı
    c.fillStyle = "#ffffff"; c.strokeStyle = "#c9d1d8"; c.lineWidth = 2.2 * s;
    if (saskin) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ucgen(c, "#eef1f4", [(48 + Math.cos(a - .2) * 26) * s, (64 + Math.sin(a - .2) * 20) * s], [(48 + Math.cos(a) * 32) * s, (64 + Math.sin(a) * 25) * s], [(48 + Math.cos(a + .2) * 26) * s, (64 + Math.sin(a + .2) * 20) * s]); } c.fillStyle = "#ffffff"; }
    elips(c, 48 * s, 64 * s, 27 * s * nefes, 21 * s * nefes); c.fill(); c.stroke();
    // kanat (gövdenin üstünde, omuzdan döner)
    c.save(); c.translate(42 * s, 56 * s); c.rotate(kanat);
    c.fillStyle = "#9aa4ae"; elips(c, -4 * s, 8 * s, 19 * s, 10 * s, .25); c.fill();
    c.fillStyle = "#3b4148"; c.beginPath(); c.moveTo(-14 * s, 8 * s); c.quadraticCurveTo(-24 * s, 9 * s, -27 * s, 15 * s); c.quadraticCurveTo(-18 * s, 18 * s, -10 * s, 15 * s); c.closePath(); c.fill();   // kanat ucu (göze benzemesin: yassı, koyu gri)
    c.restore();
    // baş
    const ms = d.mevsim && typeof d.mevsim === "object" ? d.mevsim : { ad: d.mevsim };   // çekirdek mevsimi nesne olarak verir ({ ad, yilbasi })
    if (ms.ad === "kis") {   // kışın kırmızı atkı (boyunda; baş eğilince yerinde kalır)
      c.fillStyle = "#d6453d"; yd(c, 44 * s, 47 * s, 30 * s, 7 * s, 3.5 * s); c.fill(); c.fillRect(64 * s, 50 * s, 6 * s, 13 * s);
      c.fillStyle = "#f6c453"; c.fillRect(64 * s, 60 * s, 6 * s, 2 * s);
    } else if (ms.ad === "sonbahar") {   // sonbaharda turuncu fular (üçgen)
      c.fillStyle = "#e8742c"; yd(c, 45 * s, 47 * s, 28 * s, 6 * s, 3 * s); c.fill(); ucgen(c, "#e8742c", [52 * s, 50 * s], [66 * s, 50 * s], [58 * s, 62 * s]);
    }
    // baş: ara sıra yana eğilir (boyundan döner); başın üstündeki her şey (gaga, göz, şapka) onunla gelir
    c.save(); if (egim) { c.translate(56 * s, 50 * s); c.rotate(egim); c.translate(-56 * s, -50 * s); }
    c.fillStyle = "#ffffff"; c.strokeStyle = "#c9d1d8"; c.lineWidth = 2.2 * s;
    c.beginPath(); c.arc(60 * s, 36 * s, 17 * s, 0, TAU); c.fill(); c.stroke();
    if (ms.ad === "kis") { c.fillStyle = "#d6453d"; yd(c, 47 * s, 48 * s, 24 * s, 5 * s, 2.5 * s); c.fill(); }   // atkının üst kıvrımı başın önünde
    // gaga
    const acik = ifade === "mutlu" || kutla || ifade === "saskin";
    ucgen(c, "#f2b134", [74 * s, 34 * s], [90 * s, 38 * s], [74 * s, 40 * s]);
    if (acik) ucgen(c, "#e39a1f", [74 * s, 40 * s], [87 * s, 43 * s], [74 * s, 44 * s]);
    c.fillStyle = "#d6453d"; c.beginPath(); c.arc(84 * s, (acik ? 41.5 : 39) * s, 1.8 * s, 0, TAU); c.fill();
    // göz
    if (ifade === "mutlu" || kutla) {
      cizgi(c, "#1d1d1d", 2.6 * s, [[61 * s, 33 * s], [65 * s, 29 * s], [69 * s, 33 * s]]);
    } else if (kirp) {
      cizgi(c, "#1d1d1d", 2.4 * s, [[61 * s, 32 * s], [65 * s, 33.2 * s], [69 * s, 32 * s]]);   // göz kırpma
    } else {
      const gr = ifade === "saskin" ? 5.8 : 4.6, dus = ifade === "uzgun", gy = dus ? 30.5 : 32;   // düşünceli: gözler yukarı bakar
      c.fillStyle = "#1d1d1d"; c.beginPath(); c.arc(65 * s, gy * s, gr * s, 0, TAU); c.fill();
      c.fillStyle = "#ffffff"; c.beginPath(); c.arc(66.2 * s, (gy - 2.6) * s, 1.6 * s, 0, TAU); c.fill();
      if (ifade === "saskin") { c.beginPath(); c.arc(63.4 * s, (gy + 2) * s, .9 * s, 0, TAU); c.fill(); }
      if (dus) cizgi(c, "#5b636b", 1.8 * s, [[59 * s, 23 * s], [64 * s, 21.5 * s], [70 * s, 23.5 * s]]);   // kalkık, düşünen kaş
      if (ifade === "saskin") { cizgi(c, "#5b636b", 1.6 * s, [[59 * s, 22 * s], [65 * s, 19.5 * s], [71 * s, 22 * s]]); }
    }
    // düşünceli (uzgun): bir kanat çenede, yanında "…" balonu — Kaptan ağlamaz, çocuğu üzmez (TASARIM § 4.2)
    if (ifade === "uzgun") {
      c.fillStyle = "#9aa4ae"; c.strokeStyle = "#7d8792"; c.lineWidth = 1.2 * s;
      c.beginPath(); c.moveTo(52 * s, 62 * s); c.quadraticCurveTo(62 * s, 58 * s, 70 * s, 49 * s); c.quadraticCurveTo(76 * s, 45 * s, 78 * s, 49 * s);
      c.quadraticCurveTo(74 * s, 57 * s, 60 * s, 67 * s); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#3b4148"; elips(c, 77 * s, 48 * s, 3.2 * s, 2.4 * s); c.fill();   // kanat ucu çenenin altında
      const bx = 82 * s, by = 9 * s, nefes = d.azHareket ? 1 : .55 + .45 * Math.abs(Math.sin(t * 2.2));
      c.fillStyle = "#ffffff"; c.strokeStyle = "#c9d1d8"; c.lineWidth = 1.4 * s; yd(c, bx - 13 * s, by - 6 * s, 26 * s, 12 * s, 6 * s); c.fill(); c.stroke();
      c.beginPath(); c.arc(bx - 9 * s, by + 9 * s, 2 * s, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#5b636b"; [-6, 0, 6].forEach((dx, i) => { c.globalAlpha = i === 2 ? nefes : 1; c.beginPath(); c.arc(bx + dx * s, by, 1.7 * s, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    }
    // yanak
    c.fillStyle = "rgba(255,150,150,.45)"; elips(c, 70 * s, 41 * s, 3.4 * s, 2 * s); c.fill();
    // kaptan şapkası · başlık süsü takılıysa onun yerine o (aşama 2: kırmızı bere, aşçı başlığı, altın usta başlığı)
    const bs = d.susler && d.susler.baslik && d.susler.baslik.id;
    if (bs && window.ckKaptanBaslik) ckKaptanBaslik(c, s, bs);
    else {
      const sz = saskin ? 5 + (it < .4 ? Math.sin(it / .4 * Math.PI) * 6 : 0) : 0;   // şaşkın: şapka 6 px zıplar, biraz havada kalır
      c.save(); c.translate(58 * s, (21 - sz) * s); c.rotate(saskin ? -.2 : -.12);
      c.fillStyle = "#22355e"; yd(c, -13 * s, -12 * s, 27 * s, 11 * s, 4 * s); c.fill();
      c.fillStyle = "#ffffff"; elips(c, 3 * s, 0, 17 * s, 3.6 * s); c.fill();
      c.fillStyle = "#f6c453"; c.beginPath(); c.arc(0, -6.5 * s, 2.6 * s, 0, TAU); c.fill();
      c.strokeStyle = "#22355e"; c.lineWidth = 1 * s; c.beginPath(); c.moveTo(0, -8 * s); c.lineTo(0, -4.4 * s); c.moveTo(-1.6 * s, -5.4 * s); c.lineTo(1.6 * s, -5.4 * s); c.stroke();
      c.restore();
    }
    if (ms.yilbasi && window.ckCamDali) { ckCamDali(c, 40 * s, 24 * s, 14 * s, -1); }   // yılbaşı: başlığın yanında küçük çam dalı
    else if (ms.ad === "ilkbahar") {   // ilkbaharda başlıkta lale
      cizgi(c, "#3f8f3a", 1.6 * s, [[47 * s, 14 * s], [45 * s, 4 * s]]);
      c.fillStyle = "#d6453d"; c.beginPath(); c.moveTo(41 * s, 4 * s); c.quadraticCurveTo(45 * s, -6 * s, 49 * s, 4 * s); c.quadraticCurveTo(45 * s, 7 * s, 41 * s, 4 * s); c.fill();
      ucgen(c, "#d6453d", [41 * s, 4 * s], [42.5 * s, -2 * s], [45 * s, 2 * s]); ucgen(c, "#d6453d", [49 * s, 4 * s], [47.5 * s, -2 * s], [45 * s, 2 * s]);
    } else if (ms.ad === "yaz" && !bs) {   // yazın güneş gözlüğü şapkanın siperine itilmiş (beyaz siperin üstünde koyu cam, ince açık çerçeve)
      const gy2 = saskin ? 17 : 21.5;
      c.strokeStyle = "#e8eef3"; c.lineWidth = .9 * s; c.fillStyle = "#1d1d26";
      [[63, gy2 + .6], [72, gy2 - .4]].forEach(([x, y]) => { elips(c, x * s, y * s, 4.2 * s, 3 * s); c.fill(); c.stroke(); });
      cizgi(c, "#1d1d26", 1.3 * s, [[67 * s, (gy2 + .1) * s], [68 * s, gy2 * s]]);
      c.fillStyle = "rgba(255,255,255,.55)"; [[61.6, gy2 - .6], [70.6, gy2 - 1.6]].forEach(([x, y]) => { c.beginPath(); c.arc(x * s, y * s, .9 * s, 0, TAU); c.fill(); });
    }
    c.restore();   // baş eğimi
    if (kutla) {
      [[14, 18], [90, 14], [86, 70]].forEach(([x, y], i) => yildiz4(c, x * s, y * s, (3 + 2 * Math.abs(Math.sin(t * 4 + i))) * s, "#ffe08a"));
      // gagasından susam taneleri saçılır (az harekette t = 0: taneler yerinde durur)
      c.fillStyle = "#fff1c9"; c.strokeStyle = "rgba(120,80,30,.55)"; c.lineWidth = .6 * s;
      for (let i = 0; i < 7; i++) { const lt = ((t * .9) + i / 7) % 1, a = -.9 + i * .3; elips(c, (88 + Math.cos(a) * lt * 16) * s, (40 + Math.sin(a) * lt * 16 + lt * lt * 18) * s, 1.5 * s, .9 * s, a); c.fill(); c.stroke(); }
    }
    c.restore();
  }
  window.kaptanCiz = kaptanCiz;

  // ================================================================ SOKAK KEDİLERİ
  // Oturan kedi: büyük baş, iki üçgen kulak, kuyruk kıvrımı. Her kedi renkle değil DESENLE de ayrılır (renk körü dostu).
  const KEDI = {
    tekir: { gov: "#9a8a78", koyu: "#5b4a3a", goz: "#c9b02e" }, sarman: { gov: "#e8933a", koyu: "#b45a17", goz: "#7a9a2e" },
    van: { gov: "#f7f4ee", koyu: "#e2dbcf", goz: "#3f8fd8", goz2: "#d9a21e" }, duman: { gov: "#8e959c", koyu: "#6f767d", goz: "#4fbf6a" },
    gece: { gov: "#26262b", koyu: "#111", goz: "#f2d23a" }, pamuk: { gov: "#ffffff", koyu: "#e8e4dc", goz: "#6aa5d8" },
  };
  // a (aşama 4, isteğe bağlı): { t: sn, uyku: true (gözler kapalı, "z z"), esne: 0–1 } — kuyruk sallanır, 3–4 sn'de bir göz kırpar
  function kediCiz(c, x, y, boy, tur, a) {
    const k = KEDI[tur] || KEDI.tekir, b = boy / 100, at = a && a.t || 0;
    c.save(); c.translate(x, y);
    c.lineCap = "round"; c.lineJoin = "round";
    // kuyruk (tabanından yavaşça sallanır)
    c.save(); if (at) { c.translate(18 * b, -8 * b); c.rotate(Math.sin(at * 2.3) * .22); c.translate(-18 * b, 8 * b); }
    c.strokeStyle = k.gov; c.lineWidth = (tur === "pamuk" ? 13 : 8) * b;
    c.beginPath(); c.moveTo(18 * b, -8 * b); c.quadraticCurveTo(44 * b, -6 * b, 38 * b, -34 * b); c.quadraticCurveTo(35 * b, -44 * b, 28 * b, -40 * b); c.stroke();
    if (tur === "tekir") { c.strokeStyle = k.koyu; c.lineWidth = 3 * b; [[34, -12], [40, -22], [38, -32]].forEach(([px, py]) => { c.beginPath(); c.moveTo((px - 4) * b, py * b); c.lineTo((px + 4) * b, (py - 2) * b); c.stroke(); }); }
    c.restore();
    // gövde
    c.fillStyle = k.gov; elips(c, 0, -26 * b, 26 * b, 27 * b); c.fill();
    if (tur === "pamuk") { c.fillStyle = k.gov; for (let i = 0; i < 12; i++) { const a = Math.PI * (.05 + i / 11 * .9); c.beginPath(); c.arc(Math.cos(a) * 26 * b, -26 * b + Math.sin(a) * 27 * b, 5 * b, 0, TAU); c.fill(); } }
    if (tur === "sarman") { c.strokeStyle = k.koyu; c.lineWidth = 5 * b; [-14, -2, 10].forEach(px => { c.beginPath(); c.moveTo(px * b, -50 * b); c.quadraticCurveTo((px + 4) * b, -36 * b, px * b, -24 * b); c.stroke(); }); }
    if (tur === "tekir") { c.strokeStyle = k.koyu; c.lineWidth = 3 * b; [-12, 0, 12].forEach(px => { c.beginPath(); c.moveTo(px * b, -48 * b); c.lineTo((px + 2) * b, -36 * b); c.stroke(); }); }
    // ön ayaklar
    c.fillStyle = tur === "gece" ? "#1b1b1f" : k.koyu; elips(c, -9 * b, -2 * b, 6 * b, 4 * b); c.fill(); elips(c, 9 * b, -2 * b, 6 * b, 4 * b); c.fill();
    // baş ve kulaklar
    const hy = -62 * b, hr = 22 * b;
    [-1, 1].forEach(yon => {
      ucgen(c, k.gov, [yon * 6 * b, hy - 16 * b], [yon * 22 * b, hy - 30 * b], [yon * 20 * b, hy - 6 * b]);
      ucgen(c, "#f3a8b6", [yon * 10 * b, hy - 15 * b], [yon * 19 * b, hy - 24 * b], [yon * 18 * b, hy - 10 * b]);
    });
    c.fillStyle = k.gov; c.beginPath(); c.arc(0, hy, hr, 0, TAU); c.fill();
    if (tur === "pamuk") { for (let i = 0; i < 10; i++) { const a = Math.PI * (.15 + i / 9 * .7); c.beginPath(); c.arc(Math.cos(a) * hr, hy + Math.sin(a) * hr, 4 * b, 0, TAU); c.fill(); } }
    if (tur === "tekir") cizgi(c, k.koyu, 2.6 * b, [[-7 * b, hy - 10 * b], [-4 * b, hy - 17 * b], [0, hy - 11 * b], [4 * b, hy - 17 * b], [7 * b, hy - 10 * b]]);   // alında "M"
    if (tur === "sarman") cizgi(c, k.koyu, 3 * b, [[0, hy - 21 * b], [0, hy - 12 * b]]);
    // gözler (Van kedisinde biri mavi, biri kehribar) · uyurken, esnerken ve göz kırparken kapalı
    const esne = a && a.esne > 0 ? Math.sin(Math.min(1, a.esne) * Math.PI) : 0, kapali = a && (a.uyku || esne > .2 || (at && (at % 3.6) < .13));
    [[-8, k.goz], [8, k.goz2 || k.goz]].forEach(([gx, renk]) => {
      if (kapali) { cizgi(c, tur === "gece" ? "#bbb" : "#3a2a20", 1.8 * b, [[(gx - 4) * b, hy - 1 * b], [gx * b, hy + 1.2 * b], [(gx + 4) * b, hy - 1 * b]]); return; }
      c.fillStyle = renk; elips(c, gx * b, hy - 1 * b, 4.6 * b, 5.2 * b); c.fill();
      c.fillStyle = "#151515"; elips(c, gx * b, hy - 1 * b, 1.6 * b, 4.2 * b); c.fill();
      c.fillStyle = "#ffffff"; c.beginPath(); c.arc((gx + 1.4) * b, hy - 3 * b, 1.1 * b, 0, TAU); c.fill();
    });
    if (esne) { c.fillStyle = "#7a2a35"; elips(c, 0, hy + 12 * b, 4 * b * esne + 1, 5 * b * esne + 1); c.fill(); }
    if (a && a.uyku) { c.fillStyle = "#fff4e2"; c.font = `800 ${Math.round(9 * b + 6)}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; const zz = at ? (at % 2.4) / 2.4 : .5; c.globalAlpha = 1 - zz * .6; c.fillText("z", (20 + zz * 8) * b, hy - (22 + zz * 14) * b); c.fillText("z", (28 + zz * 8) * b, hy - (34 + zz * 14) * b); c.globalAlpha = 1; }
    ucgen(c, "#e8848f", [-3 * b, hy + 6 * b], [3 * b, hy + 6 * b], [0, hy + 9.5 * b]);
    cizgi(c, tur === "gece" ? "#888" : "#5b4a3a", 1.4 * b, [[-4 * b, hy + 12 * b], [0, hy + 10 * b], [4 * b, hy + 12 * b]]);
    c.strokeStyle = tur === "gece" ? "rgba(255,255,255,.6)" : "rgba(60,40,30,.55)"; c.lineWidth = 1 * b;
    [-1, 1].forEach(yon => [7, 10].forEach(py => { c.beginPath(); c.moveTo(yon * 9 * b, hy + py * b); c.lineTo(yon * 24 * b, hy + (py - 3 + (py - 7)) * b); c.stroke(); }));
    c.restore();
  }
  window.kediCiz = kediCiz;

  // ================================================================ AŞAMA 4: canlı kediler, Kaptan'ın sesi ve yavruları
  // Yürüyen kedi (yandan görünüş; desen yine renkten bağımsız: tekir çizgili, sarman kalın çizgili, Ankara kabarık)
  function kediYuruCiz(c, x, y, boy, tur, faz, yon) {
    const k = KEDI[tur] || KEDI.tekir, b = boy / 100, ayak = tur === "gece" ? "#1b1b1f" : k.koyu;
    c.save(); c.translate(x, y); c.scale(yon, 1); c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = k.gov; c.lineWidth = (tur === "pamuk" ? 12 : 7) * b;
    c.beginPath(); c.moveTo(-28 * b, -34 * b); c.quadraticCurveTo(-52 * b, -42 * b, (-44 + Math.sin(faz * .6) * 6) * b, -66 * b); c.stroke();
    c.strokeStyle = ayak; c.lineWidth = 6 * b;
    [[-22, 0], [-12, Math.PI], [16, Math.PI], [26, 0]].forEach(([lx, f]) => { const s = Math.sin(faz + f) * 6; c.beginPath(); c.moveTo(lx * b, -28 * b); c.lineTo((lx + s) * b, -3 * b); c.stroke(); });
    c.fillStyle = k.gov; elips(c, 0, -33 * b, 34 * b, 15 * b); c.fill();
    if (tur === "pamuk") { for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((-28 + i * 7) * b, (-20 - (i % 2) * 2) * b, 5 * b, 0, TAU); c.fill(); } }
    if (tur === "tekir" || tur === "sarman") { c.strokeStyle = k.koyu; c.lineWidth = (tur === "sarman" ? 4.5 : 3) * b; [-18, -6, 6, 18].forEach(px => { c.beginPath(); c.moveTo(px * b, -47 * b); c.lineTo((px + 3) * b, -35 * b); c.stroke(); }); }
    const hx = 34 * b, hy = -46 * b;
    ucgen(c, k.gov, [hx - 11 * b, hy - 6 * b], [hx - 8 * b, hy - 24 * b], [hx + 1 * b, hy - 10 * b]);
    ucgen(c, k.gov, [hx + 1 * b, hy - 11 * b], [hx + 10 * b, hy - 23 * b], [hx + 12 * b, hy - 5 * b]);
    ucgen(c, "#f3a8b6", [hx + 3 * b, hy - 11 * b], [hx + 9 * b, hy - 19 * b], [hx + 10 * b, hy - 8 * b]);
    c.fillStyle = k.gov; c.beginPath(); c.arc(hx, hy, 14 * b, 0, TAU); c.fill();
    c.fillStyle = k.goz2 || k.goz; elips(c, hx + 5 * b, hy - 2 * b, 3.4 * b, 3.8 * b); c.fill();
    c.fillStyle = "#151515"; elips(c, hx + 5.6 * b, hy - 2 * b, 1.2 * b, 3 * b); c.fill();
    c.fillStyle = "#e8848f"; c.beginPath(); c.arc(hx + 13 * b, hy + 2.5 * b, 2 * b, 0, TAU); c.fill();
    c.restore();
  }
  const acikKediler = () => { try { const s = Cekicilik.album().setler.find(x => x.id === "kediler"); return s ? { tur: s.sahip.map(id => id.slice(2)), tamam: !!s.tamam } : { tur: [], tamam: false }; } catch (e) { return { tur: [], tamam: false }; } };
  // her karede albüm okunmasın: 2 sn önbellek (yeni kedi açılınca en geç 2 sn sonra görünür)
  let kediOnbellek = null, kediOnbellekAn = -1e9;
  const kediDurum = () => { const an = performance.now(); if (!kediOnbellek || an - kediOnbellekAn > 2000) { kediOnbellek = acikKediler(); kediOnbellekAn = an; } return kediOnbellek; };
  // Tezgâh kedisi (TASARIM § 4.1.5): Sokak Kedileri seti bitince tezgâhın sağ köşesinde bir tekir uyur ("z z"); süs değildir, dokunulmaz.
  // Tezgâhın önünde, tahtanın sağında durur; tahtaya ve balonlara binmez. Az harekette kuyruğu ve "z"ler sabit.
  window.ckTezgahKedi = function (c, z) {
    if (demo || durum === "giris" || usta || !G || !kediDurum().tamam) return;
    const b = Math.max(26, Math.min(40, G.h * .62));
    kediCiz(c, W - b * .55 - 6, G.ty - 2, b, "tekir", { t: ckAz() ? 0 : z, uyku: true });
  };
  // Mesai sahnesi: açık kedilerden biri 30–40 sn'de bir kaldırımda yürüyüp geçer. Müşterilerin arkasından geçer (game.js ciz sırası),
  // tahtanın ve balonların üstüne çıkmaz; aynı anda en çok bir kedi; dokunulmaz (dokunuş tahtaya gider). Az harekette yürüyen kedi yok.
  let kediGez = null, kediSonra = 14 + Math.random() * 8, kediSaat = null;
  window.ckKediSahne = function (c, z) {
    const dt = kediSaat == null ? 0 : Math.max(0, Math.min(.1, z - kediSaat)); kediSaat = z;
    if (demo || durum !== "oyun" || usta || ckAz()) { kediGez = null; return; }
    if (oyunDurdu()) { if (kediGez) kediYuruCiz(c, kediGez.x, G.tezY - 1, Math.max(26, G.boy * .3), kediGez.tur, kediGez.faz, kediGez.yon); return; }
    if (!kediGez) {
      if ((kediSonra -= dt) > 0) return;
      kediSonra = 30 + Math.random() * 10;
      const l = kediDurum().tur; if (!l.length) return;
      const yon = Math.random() < .5 ? 1 : -1;
      kediGez = { tur: l[(Math.random() * l.length) | 0], x: yon > 0 ? -50 : W + 50, yon, faz: 0 };
    }
    kediGez.x += kediGez.yon * 58 * dt; kediGez.faz += dt * 9;
    kediYuruCiz(c, kediGez.x, G.tezY - 1, Math.max(26, G.boy * .3), kediGez.tur, kediGez.faz, kediGez.yon);
    if (kediGez.x < -70 || kediGez.x > W + 70) kediGez = null;
  };
  window.ckKediSifirla = () => { kediGez = null; kediSonra = 14 + Math.random() * 8; };
  // Kaptan'ın sesi: kısa martı sesi, 30 sn'de en çok bir kez (TASARIM § 4.2); ses kapalıysa çalmaz
  let kaptanSesAn = -1e9;
  window.kaptanSesi = function (gec) {
    if (!kayit.ses || demo) return;
    const an = performance.now(); if (an - kaptanSesAn < 30000) return;
    kaptanSesAn = an; sesBaslat(); sesMarti(gec || 0);
  };
  // Yavru martılar (Kerem'in hikâyesi bitince; okunmadan görünmez): üç kabarık gri yavru
  function yavruCiz(c, x, y, r, zip, i) {
    c.save(); c.translate(x, y - zip);
    c.fillStyle = "rgba(0,0,0,.18)"; elips(c, 0, r * .95 + zip, r * .8, r * .18); c.fill();
    c.fillStyle = "#b9c0c7"; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * .72, Math.sin(a) * r * .62, r * .36, 0, TAU); c.fill(); }
    c.fillStyle = "#cfd5da"; c.beginPath(); c.arc(0, 0, r * .78, 0, TAU); c.fill();
    c.fillStyle = "#1d1d1d"; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * r * .3 + (i - 1) * r * .06, -r * .15, r * .12, 0, TAU); c.fill(); });
    ucgen(c, "#f2b134", [-r * .14, r * .05], [r * .14, r * .05], [0, r * .3]);
    c.restore();
  }
  // Ana ekranın canlı süsleri: başlığın yanında oturan kedi (dokununca miyav + ♥) ve Kaptan'ın yavruları. Tek rAF döngüsü,
  // yalnız Ana açıkken ve az hareket kapalıyken döner; az harekette bir kez sabit çizilir.
  let anaKedi = null, anaKediTur = null, anaYavru = null, anaRaf = 0, anaKutlaAn = -9, anaSevAn = -9, anaEsneAn = 4;
  const anaAcik = () => $("giris") && !$("giris").classList.contains("gizli") && !demo;
  function anaSusCiz(ts) {
    anaRaf = 0;
    const t = ckAz() ? 0 : (ts || 0) / 1000;
    if (anaKedi && !anaKedi.hidden) {
      const cv = anaKedi.firstChild, c = cv.getContext("2d"), d = Math.min(window.devicePixelRatio || 1, 2), w = 64;
      if (cv.width !== w * d) { cv.width = cv.height = w * d; }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, w);
      const uyku = anaKedi.dataset.uyku === "1";
      if (t && t > anaEsneAn + 1.2) anaEsneAn = t + 6 + Math.random() * 5;
      const esne = !uyku && t && t > anaEsneAn && t < anaEsneAn + 1.2 ? (t - anaEsneAn) / 1.2 : 0;
      kediCiz(c, 32, 62, 58, anaKediTur, { t, uyku, esne });
      if (t && t - anaSevAn < 1.1) { const a = (t - anaSevAn) / 1.1; c.globalAlpha = 1 - a; c.fillStyle = "#ff6b8a"; c.font = `900 ${16 + a * 6}px ${KART_FONT}`; c.textAlign = "center"; c.fillText("♥", 46, 20 - a * 14); c.globalAlpha = 1; }
    }
    if (anaYavru && !anaYavru.hidden) {
      const cv = anaYavru, c = cv.getContext("2d"), d = Math.min(window.devicePixelRatio || 1, 2), w = 88, h = 32;
      if (cv.width !== w * d) { cv.width = w * d; cv.height = h * d; }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      const k = t && t - anaKutlaAn < 1.4;   // Kaptan kutlayınca onlar da zıplar
      [0, 1, 2].forEach(i => yavruCiz(c, 16 + i * 27, 19, 10.5, k ? Math.abs(Math.sin((t - anaKutlaAn) * 9 + i)) * 6 : t ? Math.max(0, Math.sin(t * 1.3 + i * 2.1) - .85) * 14 : 0, i));
    }
    if (!ckAz() && anaAcik()) anaRaf = requestAnimationFrame(anaSusCiz);
  }
  function anaSusBaslat() { if (!anaRaf && anaAcik()) anaRaf = requestAnimationFrame(anaSusCiz); }
  function anaSusYaz() {
    const baslik = document.querySelector("#giris .ana-baslik"), kp = $("ana-kaptan");
    if (!baslik || !kp) return;
    const k = acikKediler();
    if (k.tur.length) {
      if (!anaKedi) {
        anaKedi = document.createElement("button"); anaKedi.type = "button"; anaKedi.className = "ana-kedi"; anaKedi.appendChild(document.createElement("canvas"));
        anaKedi.onclick = () => { sesBaslat(); anaSevAn = performance.now() / 1000; if (kayit.ses) { ton(660, .16, "triangle", .035, 0, 520); ton(560, .2, "triangle", .03, .14, 470); } if (ckAz()) anaSusCiz(0); else anaSusBaslat(); };
        baslik.appendChild(anaKedi);
      }
      if (!anaKediTur || !k.tur.includes(anaKediTur) || (k.tamam !== (anaKedi.dataset.uyku === "1"))) anaKediTur = k.tamam ? "tekir" : k.tur[(Math.random() * k.tur.length) | 0];   // her açılışta değişir; set bitince tezgâh kedisi (tekir) uyur
      anaKedi.dataset.uyku = k.tamam ? "1" : "0";
      anaKedi.setAttribute("aria-label", t("ck.set.kediler"));
      anaKedi.hidden = false;
    } else if (anaKedi) anaKedi.hidden = true;
    const yavru = (kayit.hikaye.kerem || 0) >= 3;
    if (yavru && !anaYavru) { anaYavru = document.createElement("canvas"); anaYavru.className = "ana-yavru"; anaYavru.setAttribute("aria-hidden", "true"); kp.appendChild(anaYavru); }
    if (anaYavru) anaYavru.hidden = !yavru;
    if (ckAz()) anaSusCiz(0); else anaSusBaslat();
  }
  window.ckAnaSusYaz = anaSusYaz;

  // ================================================================ ALBÜM ÇİZİMLERİ (52 px'te kalın ve sade)
  // Her çizim: ciz(c, w, h) — kutunun içine çizer (çekirdek dpr ile keskinleştirir, eksikse gölgeye çevirir).
  function zemin(c, w, h, renk) { c.fillStyle = renk; yd(c, w * .04, h * .04, w * .92, h * .92, w * .2); c.fill(); }
  function noktalar(c, w, h, n) {
    for (let i = 0; i < 3; i++) { c.fillStyle = i < n ? "#d6453d" : "rgba(0,0,0,.18)"; c.beginPath(); c.arc(w * (.34 + i * .16), h * .84, w * .055, 0, TAU); c.fill(); }
  }
  function kalemCiz(c, x, y, s) {   // kırmızı kurşun kalem
    c.save(); c.translate(x, y); c.rotate(-.75);
    c.fillStyle = "#d6453d"; c.fillRect(-s * .5, -s * .08, s * .78, s * .16);
    c.fillStyle = "#f6d7a8"; c.beginPath(); c.moveTo(s * .28, -s * .08); c.lineTo(s * .5, 0); c.lineTo(s * .28, s * .08); c.fill();
    c.fillStyle = "#3a2216"; c.beginPath(); c.moveTo(s * .43, -s * .025); c.lineTo(s * .5, 0); c.lineTo(s * .43, s * .025); c.fill();
    c.fillStyle = "#f4a7c0"; c.fillRect(-s * .58, -s * .08, s * .1, s * .16); c.fillStyle = "#c9c9c9"; c.fillRect(-s * .5, -s * .08, s * .05, s * .16);
    c.restore();
  }
  function martiCiz(c, x, y, s, renk) {   // uçan martı silüeti
    c.strokeStyle = renk || "#ffffff"; c.lineWidth = s * .09; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(x - s * .5, y - s * .05); c.quadraticCurveTo(x - s * .25, y - s * .3, x, y + s * .02); c.quadraticCurveTo(x + s * .25, y - s * .3, x + s * .5, y - s * .05); c.stroke();
  }
  function kemanCiz(c, x, y, s) {
    c.save(); c.translate(x, y); c.rotate(.5);
    c.fillStyle = "#a0521d"; elips(c, 0, s * .16, s * .2, s * .17); c.fill(); elips(c, 0, -s * .1, s * .15, s * .13); c.fill();
    c.fillStyle = "#2a1810"; c.fillRect(-s * .03, -s * .48, s * .06, s * .4);
    c.strokeStyle = "#f6e2c4"; c.lineWidth = s * .015; c.beginPath(); c.moveTo(0, -s * .45); c.lineTo(0, s * .26); c.stroke();
    c.fillStyle = "#2a1810"; elips(c, -s * .07, s * .04, s * .02, s * .05); c.fill(); elips(c, s * .07, s * .04, s * .02, s * .05); c.fill();
    c.restore();
    c.fillStyle = "#7a3a12"; c.font = "bold " + Math.round(s * .3) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("♪", x + s * .34, y - s * .22);
  }
  function oltaCiz(c, x, y, s, balik) {
    cizgi(c, "#8a5a2b", s * .07, [[x - s * .4, y + s * .38], [x + s * .3, y - s * .4]]);
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = s * .025; c.beginPath(); c.moveTo(x + s * .3, y - s * .4); c.quadraticCurveTo(x + s * .42, y, x + s * .36, y + s * .22); c.stroke();
    if (balik) { c.fillStyle = "#9fd0e8"; elips(c, x + s * .36, y + s * .32, s * .12, s * .07); c.fill(); ucgen(c, "#9fd0e8", [x + s * .24, y + s * .32], [x + s * .16, y + s * .24], [x + s * .16, y + s * .4]); c.fillStyle = "#1d1d1d"; c.beginPath(); c.arc(x + s * .42, y + s * .3, s * .018, 0, TAU); c.fill(); }
    else { c.fillStyle = "#d6453d"; c.beginPath(); c.arc(x + s * .36, y + s * .24, s * .05, 0, TAU); c.fill(); }
  }
  function kuleCiz(c, x, taban, gen, boy, govde, kulah) {   // konik külahlı taş kule
    c.fillStyle = govde; c.fillRect(x - gen / 2, taban - boy, gen, boy);
    c.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i < 3; i++) c.fillRect(x - gen * .3 + i * gen * .24, taban - boy * .62, gen * .1, boy * .1);
    c.fillStyle = "#e8d9b8"; c.fillRect(x - gen * .6, taban - boy * .72, gen * 1.2, boy * .05);
    ucgen(c, kulah, [x - gen * .62, taban - boy], [x, taban - boy * 1.55], [x + gen * .62, taban - boy]);
  }
  function tenteMini(c, w, h, renkler) {
    for (let i = 0; i < 4; i++) { c.fillStyle = renkler[i % 2]; c.fillRect(w * (.08 + i * .21), h * .1, w * .21, h * .2); c.beginPath(); c.arc(w * (.185 + i * .21), h * .3, w * .105, 0, Math.PI); c.fill(); }
  }
  const OGE_CIZ = {
    // ---- Hikâyeler (olayı ele vermez: yalnız simge ve bölüm noktası)
    "h-nevin": (c, w, h) => { zemin(c, w, h, "#efe4f7"); kalemCiz(c, w * .5, h * .42, w * .8); },
    "h-kerem": (c, w, h) => { zemin(c, w, h, "#bfe0f7"); martiCiz(c, w * .5, h * .42, w * .62, "#ffffff"); martiCiz(c, w * .5, h * .42, w * .5, "#5b636b"); },
    "h-melis": (c, w, h) => { zemin(c, w, h, "#fde0bf"); kemanCiz(c, w * .46, h * .44, w * .78); },
    "h-sinan": (c, w, h) => { zemin(c, w, h, "#c9efe9"); vapurCiz(c, w * .5, h * .56, w * .0085, false); },
    "h-rasim": (c, w, h) => { zemin(c, w, h, "#2b3f66"); oltaCiz(c, w * .5, h * .42, w * .7, false); },
    // ---- Mahalleler
    "mh-balat": (c, w, h) => { zemin(c, w, h, "#fde9d6"); tenteMini(c, w, h, TENTE_RENK.balat);
      c.fillStyle = "#c0392b"; c.fillRect(w * .3, h * .55, w * .4, h * .3); ucgen(c, "#8a2a20", [w * .26, h * .56], [w * .5, h * .4], [w * .74, h * .56]);
      c.fillStyle = "#fff4e2"; c.fillRect(w * .36, h * .62, w * .1, h * .1); c.fillRect(w * .54, h * .62, w * .1, h * .1); },
    "mh-kadikoy": (c, w, h) => { zemin(c, w, h, "#d6f0f0"); tenteMini(c, w, h, TENTE_RENK.kadikoy);
      c.fillStyle = "#3f8fb8"; c.fillRect(w * .08, h * .68, w * .84, h * .2); vapurCiz(c, w * .5, h * .7, w * .0058, false); },
    "mh-eminonu": (c, w, h) => { zemin(c, w, h, "#e3e8f7"); tenteMini(c, w, h, TENTE_RENK.eminonu);
      c.fillStyle = "#7c86a8"; c.beginPath(); c.arc(w * .5, h * .7, w * .2, Math.PI, 0); c.fill(); c.fillRect(w * .26, h * .68, w * .48, h * .18);
      c.fillRect(w * .2, h * .4, w * .04, h * .46); c.fillRect(w * .76, h * .4, w * .04, h * .46); ucgen(c, "#7c86a8", [w * .19, h * .41], [w * .22, h * .32], [w * .25, h * .41]); ucgen(c, "#7c86a8", [w * .75, h * .41], [w * .78, h * .32], [w * .81, h * .41]); },
    // ---- İstanbul Hatıraları
    "i-halic": (c, w, h) => {   // pembe ahşap ev, çıkıntılı cumba, iki pencere
      c.fillStyle = "#f19bb0"; c.fillRect(w * .22, h * .34, w * .56, h * .54); ucgen(c, "#9a3b3b", [w * .16, h * .36], [w * .5, h * .12], [w * .84, h * .36]);
      c.fillStyle = "#e07f98"; c.fillRect(w * .5, h * .4, w * .34, h * .26); c.fillStyle = "#7a4a2b"; c.fillRect(w * .5, h * .66, w * .34, h * .04);
      c.fillStyle = "#fff4e2"; c.fillRect(w * .56, h * .45, w * .09, h * .14); c.fillRect(w * .69, h * .45, w * .09, h * .14); c.fillRect(w * .28, h * .48, w * .12, h * .16);
      c.fillStyle = "#7a4a2b"; c.fillRect(w * .3, h * .72, w * .12, h * .16); },
    "i-firin": (c, w, h) => { c.save(); c.translate(w / 2, h / 2); simitCiz(c, w * .4, rastgele(31));
      c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(255,200,40,.45)"; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
      yildiz4(c, w * .8, h * .18, w * .1, "#fff7c0"); yildiz4(c, w * .18, h * .8, w * .07, "#ffffff"); },
    "i-kadikoy": (c, w, h) => { vapurCiz(c, w * .5, h * .62, w * .0095, false); c.strokeStyle = "#3f8fb8"; c.lineWidth = w * .05; c.lineCap = "round";
      c.beginPath(); for (let i = 0; i <= 4; i++) { const x = w * (.1 + i * .2); i ? c.quadraticCurveTo(x - w * .1, h * .72, x, h * .8) : c.moveTo(x, h * .8); } c.stroke(); },
    "i-bogaz": (c, w, h) => {   // beyaz çerçeveli kartpostal: iki kule, asma halat, mavi su
      c.fillStyle = "#ffffff"; yd(c, w * .06, h * .16, w * .88, h * .68, w * .06); c.fill();
      c.fillStyle = "#bfe3ff"; c.fillRect(w * .12, h * .22, w * .76, h * .4); c.fillStyle = "#3f8fb8"; c.fillRect(w * .12, h * .62, w * .76, h * .16);
      c.fillStyle = "#c0392b"; c.fillRect(w * .26, h * .3, w * .05, h * .4); c.fillRect(w * .69, h * .3, w * .05, h * .4);
      c.strokeStyle = "#7a2a20"; c.lineWidth = w * .025; c.beginPath(); c.moveTo(w * .12, h * .5); c.quadraticCurveTo(w * .285, h * .28, w * .285, h * .3);
      c.quadraticCurveTo(w * .5, h * .62, w * .715, h * .3); c.quadraticCurveTo(w * .715, h * .28, w * .88, h * .5); c.stroke(); c.fillRect(w * .12, h * .6, w * .76, h * .03); },
    "i-eminonu": (c, w, h) => { oltaCiz(c, w * .48, h * .46, w * .9, true); },
    "i-galata": (c, w, h) => { kuleCiz(c, w * .5, h * .9, w * .3, h * .5, "#c9b79a", "#4a5f8a"); },
    "i-uskudar": (c, w, h) => { zemin(c, w, h, "#ffc58a"); c.fillStyle = "#3f8fb8"; c.fillRect(w * .04, h * .7, w * .92, h * .22);
      c.fillStyle = "#7d6a58"; elips(c, w * .5, h * .74, w * .26, h * .08); c.fill(); kuleCiz(c, w * .5, h * .72, w * .16, h * .3, "#f4ead8", "#7a8a9a"); },
    "i-adalar": (c, w, h) => { c.fillStyle = "#c0392b"; c.fillRect(w * .46, h * .62, w * .08, h * .26); yd(c, w * .3, h * .82, w * .4, h * .08, h * .04); c.fill();
      const g = c.createLinearGradient(0, h * .2, 0, h * .65); g.addColorStop(0, "#f2f4f6"); g.addColorStop(1, "#9aa4ae");
      c.fillStyle = g; c.beginPath(); c.arc(w * .5, h * .62, w * .32, Math.PI, 0); c.fill(); c.fillStyle = "#6f7880"; c.fillRect(w * .16, h * .6, w * .68, h * .05);
      c.fillStyle = "#ffffff"; elips(c, w * .38, h * .42, w * .06, h * .1, -.4); c.fill(); },
    "i-carsi": (c, w, h) => { c.fillStyle = "#d9b98a"; c.beginPath(); c.moveTo(w * .24, h * .38); c.quadraticCurveTo(w * .12, h * .9, w * .5, h * .9); c.quadraticCurveTo(w * .88, h * .9, w * .76, h * .38); c.closePath(); c.fill();
      c.fillStyle = "#d6453d"; elips(c, w * .42, h * .32, w * .16, h * .1); c.fill(); c.fillStyle = "#f2b134"; elips(c, w * .58, h * .3, w * .14, h * .09); c.fill();
      c.strokeStyle = "#7a4a24"; c.lineWidth = w * .04; c.beginPath(); c.moveTo(w * .26, h * .42); c.quadraticCurveTo(w * .5, h * .5, w * .74, h * .42); c.stroke(); },
    "i-saray": (c, w, h) => { cizgi(c, "#3f8a3f", w * .05, [[w * .5, h * .92], [w * .5, h * .44]]);
      c.fillStyle = "#3f8a3f"; c.beginPath(); c.moveTo(w * .5, h * .88); c.quadraticCurveTo(w * .2, h * .7, w * .24, h * .4); c.quadraticCurveTo(w * .36, h * .66, w * .5, h * .76); c.fill();
      c.beginPath(); c.moveTo(w * .5, h * .84); c.quadraticCurveTo(w * .82, h * .66, w * .78, h * .46); c.quadraticCurveTo(w * .64, h * .66, w * .5, h * .72); c.fill();
      c.fillStyle = "#d6453d"; c.beginPath(); c.moveTo(w * .5, h * .5); c.quadraticCurveTo(w * .3, h * .42, w * .38, h * .1); c.quadraticCurveTo(w * .44, h * .26, w * .5, h * .06);
      c.quadraticCurveTo(w * .56, h * .26, w * .62, h * .1); c.quadraticCurveTo(w * .7, h * .42, w * .5, h * .5); c.fill(); },
    // ---- Fırın Aletleri
    "a-kurek": (c, w, h) => { c.save(); c.translate(w * .5, h * .5); c.rotate(-.6);
      c.fillStyle = "#a8743f"; c.fillRect(-w * .05, -h * .05, w * .1, h * .5); c.fillStyle = "#c48a4f"; yd(c, -w * .22, -h * .44, w * .44, h * .42, w * .12); c.fill();
      c.translate(0, -h * .23); simitCiz(c, w * .15, rastgele(5)); c.restore(); },
    "a-tabla": (c, w, h) => { c.fillStyle = "#e9d2a8"; elips(c, w * .5, h * .78, w * .2, h * .06); c.fill(); c.fillStyle = "#b8864a"; elips(c, w * .5, h * .6, w * .44, h * .2); c.fill();
      [[.32, .58], [.5, .52], [.68, .58], [.41, .66], [.59, .66]].forEach(([x, y], i) => { c.save(); c.translate(w * x, h * y); c.scale(1, .65); simitCiz(c, w * .1, rastgele(11 + i)); c.restore(); }); },
    "a-zil": (c, w, h) => { const g = c.createLinearGradient(w * .2, 0, w * .8, 0); g.addColorStop(0, "#b8862e"); g.addColorStop(.5, "#ffe08a"); g.addColorStop(1, "#a8761e");
      c.fillStyle = "#6b4a2a"; yd(c, w * .16, h * .74, w * .68, h * .12, h * .04); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(w * .5, h * .74, w * .3, Math.PI, 0); c.fill();
      c.fillStyle = "#3a2216"; c.fillRect(w * .47, h * .3, w * .06, h * .16); c.fillStyle = "#c9c9c9"; elips(c, w * .5, h * .3, w * .1, h * .04); c.fill(); },
    "a-oklava": (c, w, h) => { c.save(); c.translate(w / 2, h / 2); c.rotate(-.5); c.fillStyle = "#d9a86a"; yd(c, -w * .42, -h * .06, w * .84, h * .12, h * .06); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-w * .36, -h * .045, w * .72, h * .025); c.restore(); },
    "a-pekmez": (c, w, h) => { c.fillStyle = "rgba(220,240,255,.75)"; yd(c, w * .24, h * .26, w * .46, h * .62, w * .1); c.fill();
      c.fillStyle = "#7a1d12"; yd(c, w * .27, h * .44, w * .4, h * .41, w * .08); c.fill(); c.fillStyle = "#b8864a"; c.fillRect(w * .22, h * .2, w * .5, h * .08);
      cizgi(c, "#a8743f", w * .06, [[w * .56, h * .5], [w * .82, h * .12]]); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(w * .3, h * .3, w * .05, h * .4); },
    "a-demlik": (c, w, h) => { c.fillStyle = "#c9cdd2"; elips(c, w * .4, h * .7, w * .26, h * .18); c.fill(); c.fillStyle = "#e1e4e8"; elips(c, w * .4, h * .42, w * .16, h * .12); c.fill();
      cizgi(c, "#9aa4ae", w * .05, [[w * .62, h * .66], [w * .74, h * .56]]); c.fillStyle = "#3a2216"; c.fillRect(w * .37, h * .26, w * .06, h * .06); bardakCiz(c, w * .8, h * .68, h * .32); },
    "a-terazi": (c, w, h) => { cizgi(c, "#8a6a3a", w * .05, [[w * .5, h * .86], [w * .5, h * .22]]); cizgi(c, "#8a6a3a", w * .04, [[w * .16, h * .3], [w * .84, h * .3]]);
      c.fillStyle = "#6b4a2a"; c.fillRect(w * .34, h * .84, w * .32, h * .06);
      [.2, .8].forEach(x => { cizgi(c, "#b8a17a", w * .015, [[w * x, h * .3], [w * (x - .1), h * .56]]); cizgi(c, "#b8a17a", w * .015, [[w * x, h * .3], [w * (x + .1), h * .56]]); c.fillStyle = "#d9b45a"; c.beginPath(); c.arc(w * x, h * .56, w * .14, 0, Math.PI); c.fill(); });
      c.save(); c.translate(w * .2, h * .52); c.scale(1, .6); simitCiz(c, w * .1, rastgele(3)); c.restore();
      c.fillStyle = "#f4e3b6"; elips(c, w * .74, h * .53, w * .05, h * .03); c.fill(); elips(c, w * .86, h * .53, w * .05, h * .03); c.fill(); },
    "a-tekne": (c, w, h) => { c.fillStyle = "#f6ead2"; c.beginPath(); c.arc(w * .5, h * .56, w * .3, Math.PI, 0); c.fill(); c.beginPath(); c.arc(w * .4, h * .5, w * .16, Math.PI, 0); c.fill();
      c.fillStyle = "#a8743f"; c.beginPath(); c.moveTo(w * .08, h * .52); c.lineTo(w * .92, h * .52); c.lineTo(w * .8, h * .84); c.lineTo(w * .2, h * .84); c.closePath(); c.fill();
      c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(w * .14, h * .6, w * .72, h * .03); },
  };
  const kediOge = tur => (c, w, h) => kediCiz(c, w * .5, h * .95, h * .92, tur);
  ["tekir", "sarman", "van", "duman", "gece", "pamuk"].forEach(k => { OGE_CIZ["k-" + k] = kediOge(k); });
  window.ckOgeCiz = OGE_CIZ;

  // ================================================================ ALBÜM (7 set, 54 öğe)
  const SUS = id => ({ sus: id });
  const kalp = n => ({ tur: "kalp", miktar: n });
  const ad = k => () => t(k);
  const OGE_EMOJI = { "i-halic": "🏠", "i-firin": "🥯", "i-kadikoy": "⛴️", "i-bogaz": "🌉", "i-eminonu": "🎣", "i-galata": "🗼", "i-uskudar": "🗼", "i-adalar": "🔔", "i-carsi": "🧺", "i-saray": "🌷",
    "a-kurek": "🥯", "a-tabla": "🥯", "a-zil": "🛎️", "a-oklava": "🥖", "a-pekmez": "🍯", "a-demlik": "🍵", "a-terazi": "⚖️", "a-tekne": "🥣" };
  const yeniOge = id => ({ id, ad: ad("ck.o." + id), emoji: OGE_EMOJI[id] || "🐈", ciz: OGE_CIZ[id] });
  const SETLER = [
    { id: "urunler", ad: ad("ck.set.urunler"), simge: "🥯", odul: [SUS("tezgah-ceviz"), kalp(5)],
      ogeler: [1, 2, 3, 4, 5, 6, 7].map(lv => ({ id: "u" + lv, ad: ad("u." + lv + ".ad"), emoji: "🥯", ciz: (c, w, h) => { c.save(); c.translate(w / 2, h / 2); urunCizHam(c, lv, w * .98); c.restore(); } })) },
    { id: "mudavimler", ad: ad("ui.mudavimler"), simge: "💛", odul: [SUS("tabela-pirinc"), kalp(5)],
      ogeler: Object.keys(MUDAVIMLER).map(id => ({ id: "m-" + id, ad: ad("k." + id + ".ad"), emoji: "💛", ciz: (c, w, h) => {
        const g = MUDAVIMLER[id].gorunus;
        c.save(); c.fillStyle = "#f6e2c4"; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, TAU); c.fill(); c.clip();
        kisiCiz(c, g, w / 2, h * (g.yas === "cocuk" ? 1.18 : 1.32), w * 1.27, "mutlu", 0, null); c.restore(); } })) },
    { id: "hikayeler", ad: ad("ck.set.hikayeler"), simge: "📖", odul: [SUS("tente-gece"), kalp(5)],
      ogeler: [].concat(...Object.keys(MUDAVIMLER).map(id => [1, 2, 3].map(n => ({ id: `h-${id}-${n}`, ad: () => t(`h.${id}.baslik`) + " · " + t("ck.bolumN", { n }), emoji: "📖",
        ciz: (c, w, h) => { OGE_CIZ["h-" + id](c, w, h); noktalar(c, w, h, n); } })))) },
    { id: "mahalleler", ad: ad("ui.mahalleler"), simge: "🧭", odul: [SUS("bardak-yaldiz"), kalp(5)],
      ogeler: MAHALLE_SIRA.map(id => ({ id: "mh-" + id, ad: ad("m." + id + ".ad"), emoji: "🧭", ciz: OGE_CIZ["mh-" + id] })) },
    { id: "istanbul", ad: ad("ck.set.istanbul"), simge: "🗺️", odul: [SUS("tente-gokkusagi"), kalp(5)],
      ogeler: ["i-halic", "i-firin", "i-kadikoy", "i-bogaz", "i-eminonu", "i-galata", "i-uskudar", "i-adalar", "i-carsi", "i-saray"].map(yeniOge) },
    { id: "aletler", ad: ad("ck.set.aletler"), simge: "🧰", odul: [SUS("tezgah-cini"), kalp(5)],
      ogeler: ["a-kurek", "a-tabla", "a-zil", "a-oklava", "a-pekmez", "a-demlik", "a-terazi", "a-tekne"].map(yeniOge) },
    { id: "kediler", ad: ad("ck.set.kediler"), simge: "🐈", odul: [kalp(10)],
      ogeler: ["k-tekir", "k-sarman", "k-van", "k-duman", "k-gece", "k-pamuk"].map(yeniOge) },
  ];

  // ================================================================ SÜSLER (aşama 2: önizleme ve oyundaki çizimi cekim-sus.js'te)
  const YUVALAR = [["tente", "arka"], ["tabela", "arka"], ["baslik", "bas"], ["tezgah", "arka"], ["bardak", "el"]].map(([id, konum]) => ({ id, ad: ad("ck.yuva." + id), konum }));
  const SUSLER = [["bere-kirmizi", "baslik", 0, "🧢"], ["basl-asci", "baslik", 30, "👨‍🍳"], ["bardak-lale", "bardak", 40, "🌷"], ["tente-lale", "tente", 60, "🌷"],
    ["tabela-cini", "tabela", 90, "🔷"], ["tezgah-cini", "tezgah", 120, "🔷"], ["tente-gece", "tente", 160, "🌙"], ["tabela-pirinc", "tabela", 200, "🏷️"],
    ["tezgah-ceviz", "tezgah", 260, "🌰"], ["tente-gokkusagi", "tente", 300, "🌈"], ["bardak-yaldiz", "bardak", 360, "✨"], ["basl-usta", "baslik", 500, "👑"]]
    .map(([id, yuva, fiyat, emoji]) => ({ id, yuva, fiyat, emoji, ad: ad("ck.s." + id), ciz: window.ckSusCiz && ckSusCiz[id] }));   // ciz: dükkân önizlemesi (cekim-sus.js)
  const susAcik = id => { try { const d = Cekicilik.durum(); return !!(d && d.sus && d.sus.acik.includes(id)); } catch (e) { return false; } };

  // ================================================================ BÖLGELER (50; tema = (k − 1) % 10)
  const TEMA = [   // [renk, zemin, simge]
    ["#e2574e", "#b8362e", "🏘️"], ["#d9822f", "#a35a1c", "🔥"], ["#2aa3a3", "#1a7272", "⛴️"], ["#4a8fd0", "#285f91", "🌉"], ["#5b7fe0", "#3355ad", "🎣"],
    ["#9a6ad0", "#6a4290", "🗼"], ["#f08a45", "#c4652a", "🌅"], ["#52b46e", "#357f4b", "🚲"], ["#e0a530", "#a87515", "🧺"], ["#c24767", "#852740", "🌷"]];
  const HATIRA = ["i-halic", "i-firin", "i-kadikoy", "i-bogaz", "i-eminonu", "i-galata", "i-uskudar", "i-adalar", "i-carsi", "i-saray"];
  const KEDI_BOLGE = { 6: "k-tekir", 16: "k-sarman", 26: "k-van", 36: "k-duman", 46: "k-gece" };
  const BOLGE_SUS = { 10: "tente-lale", 20: "tente-gece", 30: "tezgah-cini", 40: "tente-gokkusagi", 50: "basl-usta" };
  function bolgeOdul(k) {   // k: 1–50 (51 ve sonrası döngüde aynı temayla)
    const kk = ((k - 1) % 50) + 1;
    if (BOLGE_SUS[kk]) return susAcik(BOLGE_SUS[kk]) ? kalp(10) : SUS(BOLGE_SUS[kk]);
    if (kk % 10 === 5) return kalp(10);
    return kayit.cay >= CAY_UST ? kalp(3) : { tur: "cay", miktar: 2 };
  }
  const BOLGELER = Array.from({ length: 50 }, (_, i) => ({ ad: "ck.b." + (i + 1), simge: TEMA[i % 10][2], renk: TEMA[i % 10][0], zemin: TEMA[i % 10][1],
    sahne: (c, w, h, tt) => sahneCiz(c, w, h, tt, i), odul: bi => bolgeOdul((bi == null ? i : bi) + 1) }));

  // ---------------------------------------------------------------- bölge sonu sahnesi (300 × 150, 4 sn akış)
  // 0–1,2 sn tema minyatürü ve martılar · 1,2–2,4 sn Kaptan soldan uçarak gelir (gagasında hatıra ya da simit) · 2,4–4 sn kutlama.
  // Azaltılmış harekette t = 3 karesinde durur (Kaptan konmuş, hatıra yerinde).
  const sahneSaat = { i: -1, t0: 0, son: 0, ses: 0 };
  function sahneZamani(i, tt) {
    if (ckAz()) return 3;
    if (sahneSaat.i !== i || tt < sahneSaat.son || tt - sahneSaat.son > 1) { sahneSaat.i = i; sahneSaat.t0 = tt; }
    sahneSaat.son = tt;
    const lt = tt - sahneSaat.t0;
    if (lt < .2 && Date.now() - sahneSaat.ses > 4000) { sahneSaat.ses = Date.now(); sesVapur(.5); sesMarti(1.7); }
    return lt;
  }
  function gok(c, w, h, ust, alt) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ust); g.addColorStop(1, alt); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  function deniz(c, w, h, y, renk, tt) {
    c.fillStyle = renk; c.fillRect(0, y, w, h - y);
    c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { const yy = y + 8 + k * 9, x0 = ((tt * 12 + k * 40) % 80) - 80; c.beginPath(); for (let x = x0; x < w; x += 40) { c.moveTo(x, yy); c.quadraticCurveTo(x + 10, yy - 3, x + 20, yy); } c.stroke(); }
  }
  function evler(c, w, taban, renkler, R) {
    let x = -6;
    while (x < w) {
      const gen = 30 + R() * 16, boy = 34 + R() * 24, renk = renkler[(R() * renkler.length) | 0];
      c.fillStyle = renk; c.fillRect(x, taban - boy, gen, boy);
      ucgen(c, "#8a3b2b", [x - 3, taban - boy], [x + gen / 2, taban - boy - 12], [x + gen + 3, taban - boy]);
      c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x + gen * .55, taban - boy * .78, gen * .38, boy * .3);   // cumba
      c.fillStyle = "#fff4e2"; c.fillRect(x + gen * .2, taban - boy * .7, 6, 8); c.fillRect(x + gen * .64, taban - boy * .7, 6, 8);
      x += gen + 2;
    }
  }
  function kubbe(c, x, taban, r, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, taban, r, Math.PI, 0); c.fill(); c.fillRect(x - 1, taban - r - 6, 2, 6); }
  function minare(c, x, taban, boy, renk) { c.fillStyle = renk; c.fillRect(x - 2.5, taban - boy, 5, boy); ucgen(c, renk, [x - 3.5, taban - boy], [x, taban - boy - 12], [x + 3.5, taban - boy]); c.fillRect(x - 4, taban - boy * .7, 8, 2); }
  const TEMA_CIZ = [
    (c, w, h, tt) => { gok(c, w, h, "#9fd3f5", "#e6f4ff"); evler(c, w, h * .74, ["#e2574e", "#f2b134", "#5fb3a1", "#9a6ad0", "#f19bb0"], rastgele(101)); deniz(c, w, h, h * .74, "#4a8fc0", tt); },
    (c, w, h, tt) => { gok(c, w, h, "#8a4b2b", "#5a2e18");
      c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1; for (let y = 8; y < h; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 12 % 2) * 14; x < w; x += 28) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 12); c.stroke(); } }
      c.fillStyle = "#2a1208"; c.beginPath(); c.arc(w * .5, h * .7, 62, Math.PI, 0); c.fill(); c.fillRect(w * .5 - 62, h * .7, 124, h * .3);
      const parla = .75 + Math.sin(tt * 7) * .15, g = c.createRadialGradient(w * .5, h * .78, 4, w * .5, h * .78, 56);
      g.addColorStop(0, `rgba(255,214,102,${parla})`); g.addColorStop(1, "rgba(214,69,61,0)"); c.fillStyle = g; c.beginPath(); c.arc(w * .5, h * .7, 56, Math.PI, 0); c.fill(); c.fillRect(w * .5 - 56, h * .7, 112, h * .3);
      c.fillStyle = "#6b4122"; c.fillRect(0, h * .86, w, h * .14); },
    (c, w, h, tt) => { gok(c, w, h, "#ffd9a8", "#ffeccf"); c.fillStyle = "#9a8f9e"; for (let k = 0; k < 6; k++) kubbe(c, 40 + k * 46, h * .52, 9 + (k % 3) * 3, "#9a8f9e"); minare(c, 120, h * .52, 30, "#9a8f9e"); minare(c, 200, h * .52, 26, "#9a8f9e");
      deniz(c, w, h, h * .52, "#3f9a9a", tt); vapurCiz(c, w * .62 + Math.sin(tt * .6) * 10, h * .66, .7, false); c.fillStyle = "#8a6a4a"; c.fillRect(0, h * .84, w, h * .16); },
    (c, w, h, tt) => { gok(c, w, h, "#9fd3f5", "#e6f4ff"); c.fillStyle = "#6fae6a"; elips(c, 20, h * .62, 90, 34); c.fill(); elips(c, w - 10, h * .62, 90, 30); c.fill();
      deniz(c, w, h, h * .6, "#3f7fc0", tt);
      c.fillStyle = "#c0392b"; c.fillRect(70, h * .2, 8, h * .42); c.fillRect(222, h * .2, 8, h * .42);
      c.strokeStyle = "#8a2a20"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * .44); c.quadraticCurveTo(40, h * .18, 74, h * .2); c.quadraticCurveTo(150, h * .52, 226, h * .2); c.quadraticCurveTo(260, h * .18, w, h * .44); c.stroke();
      c.fillStyle = "#5a5f66"; c.fillRect(0, h * .5, w, 4); c.fillStyle = "#6b4a2a"; c.fillRect(0, h * .86, w, h * .14); },
    (c, w, h, tt) => { gok(c, w, h, "#bfe3ff", "#f2f8ff"); const r = "#8f97b5";
      kubbe(c, 150, h * .5, 34, r); kubbe(c, 110, h * .52, 16, r); kubbe(c, 190, h * .52, 16, r); c.fillStyle = r; c.fillRect(96, h * .5, 108, h * .1); minare(c, 82, h * .6, 52, r); minare(c, 218, h * .6, 52, r);
      deniz(c, w, h, h * .6, "#4a7fd0", tt); c.fillStyle = "#5a5f66"; c.fillRect(0, h * .78, w, 5);
      c.strokeStyle = "rgba(60,60,60,.7)"; c.lineWidth = 1; [40, 90, 240, 270].forEach(x => { c.beginPath(); c.moveTo(x, h * .78); c.lineTo(x + 18, h * .6); c.lineTo(x + 20, h * .9); c.stroke(); });
      c.fillStyle = "#6b4a2a"; c.fillRect(0, h * .9, w, h * .1); },
    (c, w, h) => { gok(c, w, h, "#c6b6f0", "#f1ecff"); evler(c, w, h * .86, ["#d9c3a5", "#e8a87c", "#c9b79a", "#f2d0a4"], rastgele(77)); kuleCiz(c, w * .5, h * .86, 34, 70, "#c9b79a", "#4a5f8a"); c.fillStyle = "#7a6a5a"; c.fillRect(0, h * .86, w, h * .14); },
    (c, w, h, tt) => { gok(c, w, h, "#ff9a5a", "#ffd9a8"); c.fillStyle = "rgba(255,240,180,.9)"; c.beginPath(); c.arc(w * .78, h * .36, 16, 0, TAU); c.fill();
      deniz(c, w, h, h * .58, "#d2734a", tt); c.fillStyle = "#6f5a48"; elips(c, w * .5, h * .62, 44, 9); c.fill(); kuleCiz(c, w * .5, h * .6, 18, 34, "#f4ead8", "#7a8a9a"); c.fillStyle = "#7a5a3a"; c.fillRect(0, h * .86, w, h * .14); },
    (c, w, h, tt) => { gok(c, w, h, "#9fd3f5", "#e6f4ff"); deniz(c, w, h, h * .66, "#3f8fc0", tt); c.fillStyle = "#5fa86a"; elips(c, w * .52, h * .68, 150, 46); c.fill();
      for (let k = 0; k < 7; k++) { const x = 60 + k * 30, y = h * .52 + Math.abs(k - 3) * 4; ucgen(c, "#2f6b3f", [x - 9, y + 10], [x, y - 16], [x + 9, y + 10]); }
      c.fillStyle = "#f4ead8"; c.fillRect(w * .44, h * .46, 36, 22); ucgen(c, "#8a3b2b", [w * .44 - 4, h * .46], [w * .44 + 18, h * .36], [w * .44 + 40, h * .46]); c.fillStyle = "#c9a37a"; c.fillRect(0, h * .86, w, h * .14); },
    (c, w, h) => { gok(c, w, h, "#7a4a2b", "#a8743f"); for (let k = 0; k < 4; k++) kubbe(c, 40 + k * 74, h * .3, 24, "#c9a37a");
      c.fillStyle = "#e8d2a8"; c.fillRect(0, h * .3, w, h * .56);
      for (let k = 0; k < 4; k++) { c.fillStyle = "#5a3a22"; c.beginPath(); c.arc(40 + k * 74, h * .62, 26, Math.PI, 0); c.fill(); c.fillRect(14 + k * 74, h * .62, 52, h * .26); c.fillStyle = "#f2b134"; c.beginPath(); c.arc(40 + k * 74, h * .44, 4, 0, TAU); c.fill(); }
      [["#d6453d", 30], ["#f2b134", 70], ["#8a5a2b", 230], ["#5fa86a", 270]].forEach(([r, x]) => ucgen(c, r, [x - 14, h * .88], [x, h * .7], [x + 14, h * .88]));
      c.fillStyle = "#6b4a2a"; c.fillRect(0, h * .88, w, h * .12); },
    (c, w, h) => { gok(c, w, h, "#bfe3ff", "#f2f8ff"); c.fillStyle = "#f7f1e6"; c.fillRect(30, h * .3, 240, h * .42); c.fillStyle = "#e3d6bf"; c.fillRect(30, h * .26, 240, 8);
      for (let k = 0; k < 9; k++) { c.fillStyle = "#d9c9a8"; c.fillRect(42 + k * 26, h * .36, 6, h * .34); }
      c.fillStyle = "#7a5a3a"; c.beginPath(); c.arc(150, h * .62, 14, Math.PI, 0); c.fill(); c.fillRect(136, h * .62, 28, h * .1);
      c.fillStyle = "#6fae6a"; c.fillRect(0, h * .72, w, h * .28);
      for (let k = 0; k < 12; k++) { const x = 12 + k * 25, y = h * .86; cizgi(c, "#3f8a3f", 2, [[x, y + 10], [x, y - 6]]); c.fillStyle = k % 3 ? "#d6453d" : "#f2b134"; c.beginPath(); c.moveTo(x - 5, y - 6); c.lineTo(x - 5, y - 14); c.lineTo(x, y - 10); c.lineTo(x + 5, y - 14); c.lineTo(x + 5, y - 6); c.closePath(); c.fill(); } },
  ];
  const MUDAVIM_TEMA = { 0: "nevin", 2: "melis", 4: "rasim" };
  function sahneCiz(c, w, h, tt, i) {
    const lt = sahneZamani(i, tt), tema = i % 10, k = i + 1;
    c.save(); c.beginPath(); yd(c, 0, 0, w, h, 18); c.clip();
    TEMA_CIZ[tema](c, w, h, ckAz() ? 0 : tt);
    // martılar: sağdan sola
    if (lt < 4) for (let m = 0; m < 2; m++) { const x = w + 20 - ((lt * 90 + m * 70) % (w + 60)), y = 22 + m * 14 + Math.sin(lt * 5 + m) * 3; martiCiz(c, x, y, 16, "#ffffff"); martiCiz(c, x, y, 13, "#5b636b"); }
    // müdavim el sallar (tema 1, 3, 5) · bölge 50'de beş müdavim yan yana
    const mudavimCiz = (id, x, boy) => { try { kisiCiz(c, MUDAVIMLER[id].gorunus, x, h * .98, boy, "mutlu", ckAz() ? 0 : tt, null); } catch (e) {} };
    if (lt > 2.4) {
      if (k % 50 === 0) Object.keys(MUDAVIMLER).forEach((id, j) => mudavimCiz(id, w * (.56 + j * .1), 62));
      else if (MUDAVIM_TEMA[tema]) mudavimCiz(MUDAVIM_TEMA[tema], w * .82, 70);
      if (KEDI_BOLGE[((k - 1) % 50) + 1]) kediCiz(c, w * .68, h * .97, 38, KEDI_BOLGE[((k - 1) % 50) + 1].slice(2));
    }
    // Kaptan: 1,2–2,4 sn uçarak gelir, sonra konar ve kutlar
    const varis = Math.min(1, Math.max(0, (lt - 1.2) / 1.2)), kolay = 1 - Math.pow(1 - varis, 3);
    if (lt > 1.2) {
      const kx = -40 + (w * .4 + 40) * kolay, ky = h * .9 - Math.sin(varis * Math.PI) * 28, boy = 58;
      c.save(); c.translate(kx - boy / 2, ky - boy);
      kaptanCiz(c, boy, boy, { ifade: lt > 2.4 ? "kutla" : "mutlu", t: ckAz() ? 0 : lt, azHareket: ckAz() });
      c.restore();
      // gagasında hatıra (ilk 10 bölge) ya da simit
      if (lt <= 2.4 || k > 10) {
        c.save(); c.translate(kx + boy * .32, ky - boy * .7);
        if (k <= 10) OGE_CIZ[HATIRA[k - 1]](c, 20, 20); else { c.translate(8, 8); simitCiz(c, 7, rastgele(9)); }
        c.restore();
      } else { c.save(); c.translate(kx - boy * .95, ky - 30); OGE_CIZ[HATIRA[k - 1]](c, 30, 30); c.restore(); }
    }
    if (lt > 2.4) for (let p = 0; p < 9; p++) { const a = p * 1.7 + lt * 2, rr = 20 + ((lt - 2.4) * 40 + p * 9) % 60; yildiz4(c, w * .4 + Math.cos(a) * rr, h * .5 + Math.sin(a) * rr * .6, 2.5 + (p % 3), p % 2 ? "#fff3c4" : "#ffe08a"); }
    c.restore();
  }

  // ================================================================ YILDIZ SANDIĞI
  const SANDIK_ESIK = [10, 25, 45, 70, 100, 135, 175, 220, 270, 325, 385, 450, 520, 595, 675, 760, 850, 945, 1045, 1145];
  const SANDIK_SUS = { 2: "basl-asci", 6: "bardak-lale", 11: "tabela-cini" };
  function sandikOdul(i) {
    if (SANDIK_SUS[i]) return susAcik(SANDIK_SUS[i]) ? kalp(2) : SUS(SANDIK_SUS[i]);
    if (i % 5 === 4) return kalp(5);
    return kayit.cay < CAY_UST ? { tur: "cay", miktar: 1 } : kalp(2);
  }

  // ================================================================ ROZETLER (25; çekirdeğin varsayılan rozetleri kapalı)
  const hikayeEnCok = () => Math.max(0, ...Object.values(kayit.hikaye || {}));
  const ROZET_TANIM = [
    ["🥯", { sayac: "bolum", hedef: 1 }], ["🧭", { sayac: "bolge", hedef: 1 }], ["🗺️", { sayac: "bolge", hedef: 10 }], ["🏛️", { sayac: "bolge", hedef: 50 }],
    ["⭐", { sayac: "ucYildiz", hedef: 10 }], ["🌟", { sayac: "ucYildiz", hedef: 100 }], ["⚡", { sayac: "zorBulmaca", hedef: 10 }],
    ["🤔", { sayac: "ipucusuz", hedef: 10 }], ["🧠", { sayac: "ipucusuz", hedef: 100 }],
    ["🔥", { sayac: "seri", hedef: 3 }], ["📆", { sayac: "seri", hedef: 7 }], ["🏅", { sayac: "seri", hedef: 30 }],
    ["📅", { sayac: "gunluk", hedef: 1 }], ["🗓️", { sayac: "cumartesi", hedef: 1 }], ["🧺", { sayac: "tamHafta", hedef: 1 }],
    ["🛎️", { kosul: () => kayit.mesai >= 1, ilerleme: () => [Math.min(kayit.mesai, 1), 1] }],
    ["😊", { kosul: () => kayit.musteri >= 100, ilerleme: () => [Math.min(kayit.musteri, 100), 100] }],
    ["✨", { sayac: "kusursuz", hedef: 1 }], ["🤝", { sayac: "takimServis", hedef: 10 }],
    ["🌉", { kosul: () => mahalleAcik("eminonu"), ilerleme: () => [Math.min(kayit.kalp, MAHALLELER.eminonu.kalp), MAHALLELER.eminonu.kalp] }],
    ["📖", { kosul: () => hikayeEnCok() >= 3, ilerleme: () => [Math.min(3, hikayeEnCok()), 3] }],
    ["👫", { sayac: "misafir", hedef: 1 }], ["💡", { sayac: "kart", hedef: 5 }],
    ["🎓", { kosul: () => !!(window.ckEgitim && ckEgitim.hepsiDogru()), ilerleme: () => [window.ckEgitim ? ckEgitim.dogruSayisi() : 0, 14] }],   // 14 bilgi kartının sorusu doğru (aşama 3)
    ["📔", { sayac: "set", hedef: 1 }],
  ];
  const ROZETLER = ROZET_TANIM.map(([simge, r], i) => Object.assign({ id: "r" + (i + 1), simge, ad: "ck.r." + (i + 1) + ".ad", aciklama: "ck.r." + (i + 1) + ".ac" }, r));

  // ================================================================ ÖDÜL ve SES
  let geriDonukte = true, bekleyenKayit = false;   // kurulum ve geriye dönük hesap bitene dek ana kayıt yazılmaz
  function odul(tur, miktar) {
    if (demo) return;
    const onceAcik = MAHALLE_SIRA.filter(mahalleAcik);
    if (tur === "kalp") kayit.kalp += miktar;
    else if (tur === "cay") kayit.cay = Math.min(CAY_UST, kayit.cay + miktar);
    else return;   // para hiçbir zaman verilmez
    if (geriDonukte) bekleyenKayit = true; else kaydet();   // açılışta ana kayıt yazılmaz; ilk dokunuşta yazılır
    hudYaz(); cayGoster("artti");
    const yeni = MAHALLE_SIRA.filter(mahalleAcik).find(x => !onceAcik.includes(x));
    if (yeni) setTimeout(() => { ckAlbum("mh-" + yeni); balon(t("ck.mahalleAcildi", { mahalle: t(`m.${yeni}.ad`) }), 3); }, 0);
  }
  document.addEventListener("pointerdown", () => { if (bekleyenKayit && !demo) { bekleyenKayit = false; kaydet(); } }, true);
  function sesCal(tur) {
    if (!kayit.ses) return;
    sesBaslat();
    if (tur === "dokun") sesTasi();
    else if (tur === "ac") sesBardak();
    else if (tur === "kazan") [523, 659, 784].forEach((f, i) => ton(f, .3, "sine", .05, i * .12));
    else if (tur === "hata") ton(170, .14, "square", .018);
    else if (tur === "sandik") { hisirti(.22, .05); sesBardak(.24); [523, 659, 784].forEach((f, i) => ton(f, .32, "sine", .05, .44 + i * .13)); }
    else if (tur === "tik") ton(1180, .03, "square", .018);
    else ton(660, .06, "triangle", .03);
  }
  // Aşama 4 (TASARIM § 4.7): hiçbir dokunuş sessiz kalmaz. Oyunun kendi düğmeleri basınca kısa "tık" çalar (görsel 0,96 küçülme style.css'te);
  // çekirdeğin düğmeleri (.ck-kok) kendi sesini çalar, 🔊 düğmesi de kendi sesini; örnek oynanışta çalmaz.
  document.addEventListener("click", e => {
    const b = e.target && e.target.closest ? e.target.closest("button, [role=button]") : null;
    if (!b || demo || b.disabled || b.id === "b-ses" || b.classList.contains("ana-kedi") || b.closest(".ck-kok") || !b.closest("#uygulama")) return;
    sesCal("dokun");
  }, true);

  // ================================================================ AŞAMA 2: bağlantı, günün bulmacası
  // Arkadaş bağlantısı ?bolum=N (TASARIM § 2.4). Kip burada bulunur (çekirdeğin misafir/tekrar işaretine bakılmaz):
  // çözülmüşse tekrar · açıksa normal · değilse misafir (yalnız bağlantıdan; haritadan kilitli bölüm açılmaz).
  function ckBolumAc(no, sec) {
    if (demo) return;
    const baglanti = !!(sec && sec.kaynak === "baglanti");
    if (!(no >= 1 && no <= USTA_SAYI)) { balon(t("ck.bulunamadi"), 2.6); return; }   // ana ekran açık kalır
    const kip = kayit.usta[no] ? "tekrar" : ustaAcik(no) ? "normal" : baglanti ? "misafir" : null;
    if (!kip) { sesHata(); balon(t("uk.kilit"), 2); return; }
    ["mola", "hazir", "ozet", "defter", "ayar-menu"].forEach(id => { const e = $(id); if (e) e.classList.add("gizli"); });
    if (!baglanti) sesBaslat();   // bağlantıyla açılışta henüz dokunuş yok: ses bağlamı kurulmaz
    ustaBaslat(no, kip);
  }
  function ckGunlukBaslat(bilgi) {   // çekirdeğin günlük sayfasındaki "▶ Oyna"
    if (demo || !bilgi || !bilgi.anahtar) return;
    ["mola", "hazir", "ozet", "defter", "ayar-menu"].forEach(id => { const e = $(id); if (e) e.classList.add("gizli"); });
    sesBaslat(); ustaBaslat(0, "gunluk", bilgi);
  }
  // Çekirdek geçersiz sorguyu ("?bolum=abc", "?gun=" ileri ya da bozuk tarih) adres çubuğunda bırakır: burada temizlenir (cekirdekOnerileri).
  // Geçersiz bölüm → "bulunamadı" balonu · geçersiz gün (ör. saat dilimi ileride olan arkadaştan "yarının" bağlantısı) → bugünün günlük sayfası.
  let baglantiGun = null, gunGecersiz = false;
  try {
    const p = new URLSearchParams(location.search), ham = p.get("bolum"), hamGun = p.get("gun");
    const b = Cekicilik.saf.baglantiAyristir(location.search, Cekicilik.bugun());
    const bolumSil = ham != null && b.bolum == null, gunSil = hamGun != null && !b.gun;
    if (bolumSil || gunSil) {
      if (bolumSil) p.delete("bolum");
      if (gunSil) p.delete("gun");
      const q = p.toString();
      history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash);
      if (bolumSil) setTimeout(() => balon(t("ck.bulunamadi"), 2.6), 400);
      gunGecersiz = gunSil && !bolumSil && b.bolum == null;
    }
    if (b.gun) baglantiGun = b.gun;
  } catch (e) {}

  // ================================================================ KURULUM
  Cekicilik.kur({
    oyun: "simit-sarayi", ad: () => t("ui.baslik"), simge: "🥯", anaKayit: "simit-sarayi-v1",
    dil: () => DIL, t: (k, v) => t(k, v),
    ilerleme: () => ({ seviye: ustaEnBuyuk() + 1, yildizlar: Object.assign({}, kayit.usta), toplamYildiz: tamYildiz() }),
    odul, odulTurleri: { kalp: { simge: "❤️", ad: "ck.kalp" }, cay: { simge: "☕", ad: "cay.ad" } },
    bolumAc: ckBolumAc,
    gunlukBaslat: ckGunlukBaslat,
    gunlukBant: [60, 14, 28, 48, 75, 120, 190],   // Paz … Cmt: Pazartesi en kolay, Cumartesi en zor, Pazar rahat (TASARIM § 2.1.1)
    toplamBolum: USTA_SAYI, albumAraligi: 1000, sandikAlbum: true, varsayilanRozetler: false, baglanti: true,
    bolgeler: BOLGELER, sandik: { esikler: SANDIK_ESIK, odul: sandikOdul },
    album: { setler: SETLER }, rozetler: ROZETLER, yuvalar: YUVALAR, susler: SUSLER,
    maskot: { ad: () => t("ck.maskotAd"), ciz: kaptanCiz },
    sesAyari: { oku: () => kayit.ses !== false, yaz: b => { kayit.ses = !!b; kaydet(); sesDugmesiYaz(); } },
    sesCal,
    // aşama 3: 14 bilgi kartı ve beceri puanı (cekim-egitim.js; dosya yoksa çekirdek varsayılanıyla çalışır)
    bilgiKartlari: window.ckEgitim ? ckEgitim.kartlar : undefined,
    beceriPuani: window.ckEgitim ? ckEgitim.beceriPuani : undefined,
    // ayar değişince: mevsim, arka; erişilebilirlik (büyük yazı ölçeği tuvale, karşıtlık ürün çizgisine) yeniden okunur (game.js simitErisimYenile)
    ayarDegisti: () => { if (window.ckMevsimSifirla) ckMevsimSifirla(); if (window.simitErisimYenile) simitErisimYenile(); arkaYenile(); },
    // süs takılınca önbellekler temizlenir, kayda bir şey yazılmaz (TASARIM § 2.7): portre, arka, tezgâh (anahtarında süs var), çay göstergesi
    susDegisti: () => { delete portreOnbellek.sen; arkaYenile(); cayGoster(); },
  });
  ckHazir = true;
  if (window.ckEgitim) ckEgitim.bagla({ odul });   // kart ödülü ve mola kartının Kaptan sözü
  if (window.simitErisimYenile) simitErisimYenile();   // çekirdek ayar sınıflarını <html>'e koydu: tuval ölçeği ve karşıtlık şimdi okunur
  logoCiz(); arkaYenile(); cayGoster();   // çekirdek hazır: takılı süs ve mevsim (yılbaşı fiyonku, kar) ilk çizimde görünsün
  if (gunGecersiz) setTimeout(() => { if (!demo && durum === "giris") Cekicilik.ac("gunluk"); }, 0);

  // ================================================================ ANA EKRAN (tek birincil düğme, usta kartı, sandık şeridi, sekmeler, ⚙️ menüsü)
  const selamlar = ["ck.selam0", "ck.selam1", "ck.selam2"];
  let anaMaskot = null, anaIfadeZaman = 0, selamNo = (kayit.mesai + ustaEnBuyuk()) % 3;
  function anaKur() {
    const kp = $("ana-kaptan");
    if (kp && !anaMaskot) {
      anaMaskot = Cekicilik.maskot(88, "mutlu"); anaMaskot.classList.add("ana-maskot"); kp.prepend(anaMaskot);
      // Kaptan'a dokununca kutlar (kanat çırpar, susam saçar), yavrular da zıplar; kısa martı sesi (30 sn'de bir)
      anaMaskot.addEventListener("click", () => {
        sesBaslat(); try { Cekicilik.maskotIfade(anaMaskot, "kutla"); } catch (e) {}
        anaKutlaAn = performance.now() / 1000; if (window.kaptanSesi) kaptanSesi(); else sesCal("dokun");
        clearTimeout(anaIfadeZaman); anaIfadeZaman = setTimeout(() => { try { Cekicilik.maskotIfade(anaMaskot, "bekle"); } catch (e) {} }, 1800);
        anaSusBaslat();
      });
    }
    const sekme = (id, is) => { const b = $(id); if (b) b.onclick = () => { sesBaslat(); sesCal("dokun"); is(); }; };
    sekme("s-harita", () => Cekicilik.ac("harita"));
    sekme("s-album", () => Cekicilik.ac("album"));
    sekme("b-sandik-serit", () => Cekicilik.ac("sandik"));
    sekme("b-gunluk", () => { baglantiGun = null; Cekicilik.ac("gunluk"); });   // günlük sayfası: tarih, zorluk, seri, son 7 gün, tek birincil "▶ Oyna"
    sekme("b-ayarlar", () => menuAc());
    sekme("am-erisim", () => { menuKapat(); Cekicilik.ac("ayarlar"); });
    sekme("am-isim", () => { menuKapat(); if (window.ayarlarAc) window.ayarlarAc(); });
    sekme("am-ogretmen", () => { menuKapat(); Cekicilik.ac("ogretmen"); });
    sekme("am-ornek", () => { menuKapat(); if (window.ornekOynanisBaslat) window.ornekOynanisBaslat(); });
    sekme("am-kapat", () => menuKapat());
    const m = $("ayar-menu"); if (m) m.addEventListener("click", e => { if (e.target === m) menuKapat(); });
  }
  function menuAc() { $("ayar-menu").classList.remove("gizli"); const b = $("am-erisim"); if (b) b.focus(); }
  function menuKapat() { $("ayar-menu").classList.add("gizli"); }
  function noktaYaz() {
    const n = (id, say) => { const e = document.querySelector("#" + id + " .sekme-nokta"); if (e) e.hidden = !say; };
    let s = 0, a = 0;
    try { s = Cekicilik.yeniSayisi("harita"); a = Cekicilik.yeniSayisi("album") + Cekicilik.yeniSayisi("rozetler"); } catch (e) {}
    n("s-harita", s); n("s-album", a);
  }
  function anaYaz() {
    if (!ckHazir) return;
    if (!$("giris") || $("giris").classList.contains("gizli")) return;
    ckBekle(false); ckGecGizle();
    const no = ustaSiradaki(), b = Cekicilik.bolgeBilgi(Cekicilik.bolgeNo(no)), top = ustaToplamYildiz();
    const k = $("b-usta");
    if (k) k.innerHTML = `<span class="ak-simge" aria-hidden="true">🧩</span><span class="ak-yazi"><b>${esc(t("ui.usta"))} · ${esc(t("ui.bulmacaNo", { n: no }))}</b>`
      + `<small>${esc(b.simge)} ${esc(b.ad)} · ★ ${top}</small></span><span class="ak-ok" aria-hidden="true"></span>`;
    const sd = Cekicilik.sandik(), serit = $("b-sandik-serit");
    if (serit) {
      serit.classList.toggle("gizli", tamYildiz() < 1);
      const hazir = sd.acilmamis.length > 0, onceki = sd.sonraki.onceki, esik = sd.sonraki.esik, yuzde = Math.max(0, Math.min(1, (sd.toplam - onceki) / Math.max(1, esik - onceki)));
      serit.innerHTML = `<span aria-hidden="true">🎁</span><span class="ss-ad">${esc(t(hazir ? "ck.sandikHazir" : "ck.sandikSerit"))}</span>`
        + (hazir ? `<span class="sekme-nokta" aria-hidden="true"></span>` : `<span class="ss-cubuk" aria-hidden="true"><i style="width:${(yuzde * 100).toFixed(0)}%"></i></span><span class="ss-sayi">${sd.toplam}/${esik}★</span>`);
    }
    const ornek = $("b-ornek"); if (ornek) ornek.classList.toggle("gizli", kayit.mesai >= 2);
    const gun = gunlukKartYaz();
    // Kaptan: 1 Ocak'ta "Mutlu yıllar!"; seri koptuysa azarsız teselli (TASARIM § 2.2); yoksa sıradaki selam
    const balonEl = $("kaptan-balon");
    if (balonEl) balonEl.textContent = window.ckYeniYilGunu && ckYeniYilGunu() ? t("ck.mutluYillar")
      : gun && gun.sr.uzunluk === 0 && gun.sr.enUzun >= 2 && !gun.sonuc ? t("ck.yeniSeri", { gun: ckGunSay(gun.sr.enUzun) }) : t(selamlar[!HAVA.gunduz && selamNo === 0 ? 1 : selamNo]);   // gece "Günaydın" denmez
    yeniYilFisek();
    noktaYaz();
    // Kaptan selam verirken mutlu bakar, 2,5 sn sonra bekleme hâline (nefes, göz kırpma, baş eğme) geçer
    if (anaMaskot) { try { Cekicilik.maskotIfade(anaMaskot, "mutlu"); } catch (e) {} clearTimeout(anaIfadeZaman); anaIfadeZaman = setTimeout(() => { try { Cekicilik.maskotIfade(anaMaskot, "bekle"); } catch (e) {} }, 2500); }
    anaSusYaz();
  }
  window.anaYaz = anaYaz;
  // Ana'daki "📅 Günün bulmacası" kartı: usta 3 çözülünce görünür. Bugünün günü, zorluk noktaları, seri; çözüldüyse "✓ Çözüldü · ⭐⭐⭐"
  function gunlukKartYaz() {
    const k = $("b-gunluk"); if (!k) return null;
    const goster = ustaEnBuyuk() >= 3;
    k.classList.toggle("gizli", !goster);
    if (!goster) return null;
    const b = Cekicilik.gunlukBilgi(), sonuc = Cekicilik.gunlukSonuc(), sr = Cekicilik.seri();
    const gunAd = ustaGunAdi(b.anahtar), zor = Cekicilik.metin(b.etiket);
    const alt = sonuc ? "✓ " + t("ck.cozulduKisa") + " · " + "⭐".repeat(sonuc.yildiz) : sr.uzunluk ? "🔥 " + ckGunSay(sr.uzunluk) : "";
    k.innerHTML = `<span class="ak-simge" aria-hidden="true">📅</span><span class="ak-yazi"><b>${esc(t("ck.gunluk"))}</b>`
      + `<small><span>${esc(gunAd)}</span> <span class="gk-nokta" aria-hidden="true">${ustaNokta(b.nokta)}</span>${alt ? ` · <span class="gk-alt">${esc(alt)}</span>` : ""}</small></span><span class="ak-ok" aria-hidden="true"></span>`;
    k.setAttribute("aria-label", [t("ck.gunluk"), gunAd, zor, alt].filter(Boolean).join(" · "));
    if (!sonuc) ustaGunlukOnceden(b);   // bulmaca boşta hazırlansın: "▶ Oyna"da bekleme olmasın
    return { b, sonuc, sr };
  }
  // 1 Ocak: Ana açılınca bir kez, 2 sn küçük havai fişek (az harekette yok; logo yanında sabit yıldız çizilir: cekim-sus.js ckLogoSus)
  let fisekGun = "";
  function yeniYilFisek() {
    if (!window.ckYeniYilGunu || !ckYeniYilGunu() || ckAz()) return;
    const bg = Cekicilik.bugun(); if (fisekGun === bg) return; fisekGun = bg;
    const kap = document.querySelector("#giris .ana-baslik"); if (!kap) return;
    const k = document.createElement("canvas"); k.className = "ana-fisek"; k.setAttribute("aria-hidden", "true");
    const w = kap.clientWidth || 300, h = kap.clientHeight || 180, d = Math.min(window.devicePixelRatio || 1, 2);
    k.width = w * d; k.height = h * d; kap.appendChild(k);
    const c = k.getContext("2d"), R = ["#ffe08a", "#ff6b6b", "#7bd389", "#6fb7ff", "#ffffff"];
    const patla = [[.22, .3, 0], [.78, .26, .35], [.5, .16, .7]].map(([x, y, t0]) => ({ x: x * w, y: y * h, t0, p: Array.from({ length: 18 }, (_, i) => ({ a: i / 18 * TAU, v: 34 + (i % 3) * 10, r: R[i % 5] })) }));
    const bas = performance.now();
    const kare = simdi => {
      const s = (simdi - bas) / 1000;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      patla.forEach(P => { const lt = s - P.t0; if (lt < 0 || lt > 1.2) return; const al = 1 - lt / 1.2; P.p.forEach(q => { c.globalAlpha = al; c.fillStyle = q.r; c.beginPath(); c.arc(P.x + Math.cos(q.a) * q.v * lt, P.y + Math.sin(q.a) * q.v * lt + 14 * lt * lt, 2.2, 0, TAU); c.fill(); }); });
      c.globalAlpha = 1;
      if (s < 2) requestAnimationFrame(kare); else k.remove();
    };
    requestAnimationFrame(kare);
  }
  // Bugün çözülmüş günlük sayfasına "⟲ Bir daha oyna" (ikincil): bulmacayı yeniden açar; seri ve ödül değişmez (TASARIM § 2.1.2)
  // Çekirdeğin günlük sayfasında bu seçenek yok (cekirdekOnerileri); sayfa her çizildiğinde düğme eklenir.
  function birDahaEkle() {
    const g = document.querySelector(".ck-govde-gunluk"); if (!g || g.querySelector(".ck-bir-daha") || !g.querySelector(".ck-sonuc")) return;
    const pay = g.querySelector(".ck-dugme.ck-birincil"); if (!pay) return;
    const k = baglantiGun && Cekicilik.gunlukSonuc(baglantiGun) ? baglantiGun : Cekicilik.bugun();
    const b = document.createElement("button"); b.type = "button"; b.className = "ck-dugme ck-ikincil ck-genis ck-bir-daha";
    b.textContent = "⟲ " + t("ck.birDaha");
    b.onclick = () => { sesCal("ac"); try { Cekicilik.kapat(); } catch (e) {} ckGunlukBaslat(Cekicilik.gunlukBilgi(k)); };
    pay.after(b);
  }
  if (typeof MutationObserver !== "undefined") new MutationObserver(() => { if (document.querySelector(".ck-govde-gunluk")) birDahaEkle(); }).observe(document.body, { childList: true, subtree: true });
  setInterval(() => { if ($("giris") && !$("giris").classList.contains("gizli")) noktaYaz(); }, 1200);

  // ================================================================ "Sonrakine geç" teklifi (normal kipte 3 Baştan ya da 2 ipucu sonrası)
  let gecNo = 0, gecMaskot = null;
  // Ok işareti CSS ile çizilir (metin "›" RTL'de çift aynalanıp yanlış yöne bakıyordu)
  function gecDugmeYaz() {
    const d = $("gec-dugme"); if (!d) return;
    const ok = document.createElement("span"); ok.className = "ak-ok"; ok.setAttribute("aria-hidden", "true");
    d.textContent = t("ck.sonrakineGec") + " "; d.append(ok);
  }
  window.ckGecTeklif = function (no) {
    const e = $("gec-teklif"); if (!e || demo) return;
    if (!(no < USTA_SAYI) || kayit.usta[no] || !ustaAcik(no + 1)) return;
    gecNo = no;
    if (!gecMaskot) { gecMaskot = Cekicilik.maskot(44, "uzgun"); e.prepend(gecMaskot); }
    $("gec-yazi").textContent = t("ck.zorlandin"); gecDugmeYaz();
    e.classList.remove("gizli"); ton(880, .07, "triangle", .03);
    if (window.ckAltOlc) ckAltOlc();
  };
  function ckGecGizle() { const e = $("gec-teklif"); if (e) e.classList.add("gizli"); if (window.ckAltOlc) ckAltOlc(); }
  window.ckGecGizle = ckGecGizle;
  (function () {
    const g = $("gec-dugme"); if (g) g.onclick = () => { ckGecGizle(); sesBaslat(); ustaBaslat(gecNo + 1); };
    const k = $("gec-kapat"); if (k) k.onclick = () => ckGecGizle();
  })();

  // Kazanma kartında sandık ilerlemesi
  window.ckSandikSatir = function () {
    try { const sd = Cekicilik.sandik(); return sd.acilmamis.length ? "🎁 " + esc(t("ck.sandikHazir")) : "🎁 " + esc(t("ck.sandigaKaldi", { n: sd.sonraki.kalan })); } catch (e) { return ""; }
  };

  // Balon alanı alt şeridin hemen üstünde (düğmelerin üstüne binmez)
  // "Sonrakine geç" teklifi açıkken ipucu/hedef balonu teklifin üstüne çıkar (--gec-h)
  function altOlc() {
    const a = $("alt"), g = $("gec-teklif"), kok = document.documentElement.style;
    if (a) kok.setProperty("--alt-h", a.offsetHeight + "px");
    if (g) kok.setProperty("--gec-h", (g.classList.contains("gizli") ? 0 : g.offsetHeight) + "px");
  }
  if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(altOlc); ["alt", "gec-teklif"].forEach(id => { if ($(id)) ro.observe($(id)); }); }
  window.ckAltOlc = altOlc;
  altOlc();

  // Dil değişince
  window.ckDilYenile = function () {
    try { Cekicilik.dilDegisti(); } catch (e) {}
    anaYaz();
    if (anaKedi) anaKedi.setAttribute("aria-label", t("ck.set.kediler"));
    const e = $("gec-teklif"); if (e && !e.classList.contains("gizli")) { $("gec-yazi").textContent = t("ck.zorlandin"); gecDugmeYaz(); }
  };

  // ================================================================ GERİYE DÖNÜK HESAP (§ 1.6) — ana kayıt bu sırada YAZILMAZ
  function geriDonuk() {
    if (demo) { geriDonukte = false; return; }
    geriDonukte = true; ckBekle(true);
    const kaz = [];
    const ver = id => { try { kaz.push(...Cekicilik.albumVer(id)); } catch (e) {} };
    try {
      const enB = ustaEnBuyuk(), oynadi = kayit.mesai >= 1 || enB >= 1;
      if (oynadi) { ver("u1"); ver("u2"); MAHALLE_SIRA.filter(mahalleAcik).forEach(id => ver("mh-" + id)); }
      kayit.tanisilan.forEach(id => ver("m-" + id));
      Object.keys(kayit.hikaye).forEach(id => { for (let n = 1; n <= Math.min(3, kayit.hikaye[id]); n++) ver(`h-${id}-${n}`); });
      for (let k = 1; k <= 10; k++) if (enB >= 20 * k) ver(HATIRA[k - 1]);
      Object.keys(KEDI_BOLGE).forEach(k => { if (enB >= 20 * k) ver(KEDI_BOLGE[k]); });
      if (kayit.mesai >= 1) ver("a-kurek");
      if (kayit.mesai >= 5) ver("a-tabla");
      if (kayit.mesai >= 10) ver("a-zil");
      kaz.push(...Cekicilik.yenile());
      // Eski oyuncuya 18 ayrı "yeni parça" bildirimi yerine tek özet; set ve bölge kutlamaları korunur, rozetler 3'ten çoksa özetlenir
      const oge = kaz.filter(k => k.tur === "oge").length, rozet = kaz.filter(k => k.tur === "rozet");
      if (oge > 1 || rozet.length > 3) {
        Cekicilik._test.kuyrukTemizle();   // çekirdekte "sessiz/toplu verme" seçeneği yok (cekirdekOnerileri); yoksa try düşer, eski davranış kalır
        const ozetRozet = rozet.length > 3;
        if (oge) Cekicilik.bildir({ tur: "oge", simge: "📔", baslik: Cekicilik.metin("yeniParca"), metin: "+" + oge });
        if (ozetRozet) Cekicilik.bildir({ tur: "rozet", simge: "🏅", baslik: Cekicilik.metin("yeniRozet"), metin: "+" + rozet.length });
        kaz.forEach(k => {
          if (!k || k.tur === "oge" || (ozetRozet && k.tur === "rozet")) return;
          if (k.buyuk) Cekicilik.kutla(k); else Cekicilik.bildir(k);
        });
      }
    } catch (e) {}
    geriDonukte = false;
    if ($("giris") && !$("giris").classList.contains("gizli")) ckBekle(false);
  }

  anaKur();
  geriDonuk();
  anaYaz();
  // Bölgenin son bulmacası ilk kez çözülünce: hatıra (ilk 10 bölge) ve sokak kedisi (6, 16, 26, 36, 46. bölge)
  window.ckBolgeAlbum = function (no) {
    const k = no / 20;
    if (k >= 1 && k <= 10) ckAlbum(HATIRA[k - 1]);
    if (KEDI_BOLGE[k]) ckAlbum(KEDI_BOLGE[k]);
  };
  window.ckGeriDonuk = geriDonuk;   // sınama için
  window.ckBolgeOdul = bolgeOdul; window.ckSandikOdul = sandikOdul;
})();
