"use strict";
// Eğitim · Örnek oynanış
// Önceden kaydedilmiş bir oyunu, ekranda bir el imleci ve altyazılarla gerçek oyun motoru üzerinde yeniden oynatır.
// Oyuncunun ilerlemesine ve ormanına hiçbir şey yazmaz.

(function () {
  // Elle tasarlanmış eğitim bölümü
  function egitimBolumu() {
    const tas = (x, y, r, ac) => ({ x, y, r, ac, sekil: [1, .92, 1.05, .95, 1.08, .9, 1, .96, 1.04] });
    return {
      no: 0,
      butce: 900,
      sular: [
        { x: 108, y: 560, r: 25, dolu: 0, ulasildi: false, faz: 0 },
        { x: 300, y: 470, r: 25, dolu: 0, ulasildi: false, faz: 2 },
      ],
      taslar: [tas(200, 330, 30, .3), tas(178, 488, 22, 1.2), tas(330, 610, 32, 2), tas(60, 380, 24, .7)],
      mineraller: [
        { x: 150, y: 300, alindi: false, faz: 0 },
        { x: 134, y: 410, alindi: false, faz: 1 },
        { x: 250, y: 420, alindi: false, faz: 2 },
      ],
    };
  }

  // Senaryo: her adım bir tür
  //  yazi: altyazı · bekle: s saniye · yol: parmağı sürükle · geriAl: düğmeye bas · bitir: ağacı bekle
  const SENARYO = [
    { tur: "yazi", metin: "demo1" },
    { tur: "bekle", s: 1.6 },
    { tur: "yazi", metin: "demo2" },
    { tur: "yol", noktalar: [[200, 176], [200, 240], [200, 320]] },
    { tur: "yazi", metin: "demo3" },
    { tur: "bekle", s: 1.6 },
    { tur: "yazi", metin: "demo4" },
    { tur: "geriAl" },
    { tur: "bekle", s: 1.0 },
    { tur: "yazi", metin: "demo5" },
    { tur: "yol", noktalar: [[200, 176], [200, 250], [172, 285], [150, 300], [140, 360], [133, 420], [126, 470], [112, 520], [108, 548]] },
    { tur: "yazi", metin: "demo6" },
    { tur: "bekle", s: 1.6 },
    { tur: "yazi", metin: "ipDal" },
    { tur: "yol", noktalar: [[140, 360], [175, 380], [210, 398], [250, 420], [282, 452], [296, 466]] },
    { tur: "yazi", metin: "demo7" },
    { tur: "bitir" },
    { tur: "yazi", metin: "demo8" },
    { tur: "bekle", s: 3.2 },
  ];

  const HIZ = 150;   // parmak hızı (dünya birimi / sn)
  const yazi = document.getElementById("egitim-yazi");

  let adim = 0, sure = 0, el = { x: 330, y: 260, bas: false, gor: 0 }, yolDurum = null, agacBitti = false, bitis = null;

  function yaziGoster(m, anahtar) {
    if (window.KokKarakter) KokKarakter.altyazi(yazi, m, anahtar);   // aşama 4: altyazıyı Kıvrım okur (metinler aynı)
    else yazi.textContent = m;
    yazi.classList.remove("gizli");
    yazi.classList.remove("yeni"); void yazi.offsetWidth; yazi.classList.add("yeni");
  }

  function sonrakiAdim() { adim++; sure = 0; yolDurum = null; }

  // iki nokta arası sabit hızla ilerleme için yolu örnekle
  function ornekle(noktalar) {
    const l = [];
    for (let i = 1; i < noktalar.length; i++) {
      const [ax, ay] = noktalar[i - 1], [bx, by] = noktalar[i];
      const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 2));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) l.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n });
    }
    return l;
  }

  const nesne = {
    guncelle(dt) {
      el.gor = Math.min(1, el.gor + dt * 3);
      const a = SENARYO[adim];
      if (!a) { bitir(); return; }
      sure += dt;
      switch (a.tur) {
        case "yazi": yaziGoster(t(a.metin), a.metin); sonrakiAdim(); break;
        case "bekle": if (sure >= a.s) sonrakiAdim(); break;
        case "geriAl": {
          const b = document.getElementById("b-geri");
          if (sure < 0.05) b.classList.add("vurgu");
          if (sure > 0.9 && !a._yapildi) { a._yapildi = true; geriAl(); }
          if (sure > 1.3) { b.classList.remove("vurgu"); delete a._yapildi; sonrakiAdim(); }
          break;
        }
        case "yol": {
          if (!yolDurum) yolDurum = { evre: "git", ornek: ornekle(a.noktalar), i: 0, t: 0 };
          const y = yolDurum;
          const bas = y.ornek[0];
          if (y.evre === "git") {           // parmak başlangıca süzülür
            const d = Math.hypot(bas.x - el.x, bas.y - el.y);
            const adimU = HIZ * 2.2 * dt;
            if (d <= adimU) { el.x = bas.x; el.y = bas.y; y.evre = "bas"; y.t = 0; }
            else { el.x += (bas.x - el.x) / d * adimU; el.y += (bas.y - el.y) / d * adimU; }
          } else if (y.evre === "bas") {    // dokun
            y.t += dt; el.bas = true;
            if (y.t > 0.35) { kokBasla({ x: el.x, y: el.y }); y.evre = "surukle"; }
          } else if (y.evre === "surukle") {
            y.i = Math.min(y.ornek.length - 1, y.i + HIZ * dt / 2);
            const p = y.ornek[Math.floor(y.i)];
            el.x = p.x; el.y = p.y;
            kokSurukle({ x: p.x, y: p.y });
            if (y.i >= y.ornek.length - 1) { y.evre = "birak"; y.t = 0; }
          } else if (y.evre === "birak") {
            y.t += dt;
            if (y.t > 0.25) { el.bas = false; birak(); sonrakiAdim(); }
          }
          break;
        }
        case "bitir":
          el.gor = Math.max(0, el.gor - dt * 6);
          if (agacBitti) sonrakiAdim();
          break;
      }
    },
    agacBitti() { agacBitti = true; },
    ciz(c) {
      if (el.gor <= 0 || (SENARYO[adim] && SENARYO[adim].tur === "bitir")) return;
      c.save();
      c.globalAlpha = el.gor;
      if (el.bas) {
        c.fillStyle = "rgba(255,255,255,.35)";
        c.beginPath(); c.arc(el.x, el.y, 16 + Math.sin(zaman * 8) * 2, 0, Math.PI * 2); c.fill();
      }
      // parmak: uç noktası (el.x, el.y)
      c.translate(el.x, el.y);
      c.rotate(-0.35);
      const s = el.bas ? 0.92 : 1;
      c.scale(s, s);
      c.fillStyle = "rgba(0,0,0,.25)";
      parmakYolu(c, 3, 4); c.fill();
      c.fillStyle = "#fbe3cf"; c.strokeStyle = "#7a5038"; c.lineWidth = 1.6;
      parmakYolu(c, 0, 0); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.75)";
      c.beginPath(); c.ellipse(-1, 6, 3.5, 5, 0, 0, Math.PI * 2); c.fill();   // tırnak
      c.restore();
    },
  };

  function parmakYolu(c, dx, dy) {
    c.beginPath();
    c.moveTo(-7 + dx, 4 + dy);
    c.quadraticCurveTo(-7 + dx, -2 + dy, 0 + dx, -2 + dy);
    c.quadraticCurveTo(7 + dx, -2 + dy, 7 + dx, 4 + dy);
    c.lineTo(7 + dx, 30 + dy);
    c.quadraticCurveTo(18 + dx, 30 + dy, 20 + dx, 40 + dy);
    c.lineTo(20 + dx, 62 + dy);
    c.lineTo(-14 + dx, 62 + dy);
    c.quadraticCurveTo(-18 + dx, 46 + dy, -7 + dx, 34 + dy);
    c.closePath();
  }

  function bitir() {
    if (bitis) return;
    bitis = true;
    window.ornekOynanisKapat();
  }

  // Dışarıya açılan başlatıcı
  window.ornekOynanisBaslat = function () {
    adim = 0; sure = 0; yolDurum = null; agacBitti = false; bitis = null;
    el = { x: 330, y: 250, bas: false, gor: 0 };
    demo = nesne;
    bolumBaslat(0, egitimBolumu());
    goster("ipucu", false);
    document.getElementById("sahne").classList.add("demo");
    $("seviye").textContent = t("ornek");
  };

  window.ornekOynanisKapat = function () {
    demo = null;
    yazi.classList.add("gizli");
    document.getElementById("b-geri").classList.remove("vurgu");
    document.getElementById("sahne").classList.remove("demo");
    if (aktifDal) { aktifDal = null; }
    goster("ust", false); goster("alt", false); goster("kazandi", false); goster("ipucu", false);
    bolum = bolumUret(kayit.seviye); dallar = []; kullanilan = 0;
    buyume = { t: 0, kamera: 0, agac: null };
    durum = "giris";
    goster("giris", true);
  };
})();
