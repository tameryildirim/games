"use strict";
// Rüya · Süt denizi
// Süt denizinde kutular yüzer. Onları sürükleyip sallara diz:
//  boy   → tek uzun sala soldan sağa, büyükten küçüğe
//  renk  → her kutu kendi renginin salına
//  ikisi → kendi renginin salına, büyükten küçüğe üst üste
// Kurala uymayan kutu nazikçe denize geri süzülür (ceza yok, yalnız zaman).
// Önce düşün: sala her bırakış bir hamle sayılır; hedef kutu sayısı kadar hamle. Üçüncü yıldız en çok bir yanlış bırakışla.

(function () {
  const DENIZ = 448;
  const RENKLER_N = [
    { r: "#f4a9bb", k: "#cf7f95", desen: "nokta" },
    { r: "#9fd8c3", k: "#6fb39b", desen: "cizgi" },
    { r: "#f5d67a", k: "#d2b04c", desen: "yildiz" },
  ];
  // renk körü: Okabe–Ito (pembe → #CC79A7, nane → #009E73, sarı → #F0E442); desen/simge zaten ayırt eder, ayrıca büyür
  const RENKLER_K = [
    { r: "#CC79A7", k: "#8f4a73", desen: "nokta" },
    { r: "#009E73", k: "#005f45", desen: "cizgi" },
    { r: "#F0E442", k: "#8a8200", desen: "yildiz" },
  ];
  const RK = () => (ERISIM.kor ? RENKLER_K : RENKLER_N);
  const SUS = ["#c9b6f0", "#f7b98f", "#9cc8f0", "#f4a9bb", "#9fd8c3", "#f5d67a", "#e5b3e0"];

  function kutuCiz(c, k, zm, renk, desen) {
    const w = k.boy * 1.08, h = k.boy;
    c.save(); c.translate(k.x, k.y); c.rotate(k.don || 0);
    c.fillStyle = "rgba(80,50,60,.16)"; yuvarlakYol(c, -w / 2 + 3, -h / 2 + 5, w, h, 6); c.fill();
    c.fillStyle = renk.r; yuvarlakYol(c, -w / 2, -h / 2, w, h, 6); c.fill();
    c.strokeStyle = ERISIM.yuksek ? "#2b2350" : renk.k; c.lineWidth = ERISIM.yuksek ? 3 : 2; c.stroke();
    c.fillStyle = "rgba(255,255,255,.28)"; yuvarlakYol(c, -w / 2 + 3, -h / 2 + 3, w - 6, h * .28, 4); c.fill();
    c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(-w * .07, -h / 2, w * .14, h);
    if (desen) {
      c.fillStyle = renk.k; c.strokeStyle = renk.k; c.lineWidth = 2;
      const s = k.boy / 44 * (ERISIM.kor ? 1.4 : 1);
      if (desen === "nokta") [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { c.beginPath(); c.arc(a * 9 * s, b * 9 * s, 2.6 * s, 0, 6.28); c.fill(); });
      else if (desen === "cizgi") [-1, 0, 1].forEach(a => { c.beginPath(); c.moveTo(-11 * s, a * 7 * s); c.lineTo(11 * s, a * 7 * s); c.stroke(); });
      else { yildizYol(c, 0, 0, 9 * s, 4 * s); c.fill(); }
    }
    c.restore();
  }

  ruyaKaydet("kutular", {
    ikon: "📦",
    kucukRenk: ["#fde4d4", "#fff6ec"],
    kucuk(c) {
      c.fillStyle = "#fffaf3"; c.fillRect(-60, 10, 120, 60);
      c.strokeStyle = "rgba(200,170,150,.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-60, 12); for (let x = -60; x <= 60; x += 10) c.quadraticCurveTo(x + 5, 6, x + 10, 12); c.stroke();
      c.fillStyle = "#c99a6b"; c.fillRect(-36, 2, 72, 8);
      kutuCiz(c, { x: -14, y: -14, boy: 30 }, 0, RK()[0], "nokta"); kutuCiz(c, { x: 16, y: -10, boy: 22 }, 0, RK()[1], "cizgi");
      kutuCiz(c, { x: 0, y: -40, boy: 18 }, 0, RK()[2], "yildiz");
    },
    yeni(tohum, z) {
      const r = rastgele(tohum);
      const s = r();
      let tur = s < .4 ? "boy" : s < .78 ? "renk" : "ikisi";
      if (z < .25 && tur === "ikisi") tur = "renk";
      const sallar = [], kutular = [];
      const ustEk = z >= .94 ? 1 : 0;   // üst bant: her sıralamada bir kutu daha
      if (tur === "boy") {
        const n = 5 + Math.round(z * 2) + ustEk;
        sallar.push({ x: 200, y0: 352, w: 356, faz: 0, renk: -1 });
        // 8 kutu tek sala sığsın diye boylar biraz küçülür (22–48); 7'ye kadar eskisi gibi 24–52
        const enKucuk = n > 7 ? 22 : 24, aralik = n > 7 ? 26 : 28;
        const boylar = Array.from({ length: n }, (_, i) => Math.round(enKucuk + i * (aralik / (n - 1))));
        karistir(boylar, r).forEach((b, i) => kutular.push({ boy: b, renk: -1, sus: SUS[(i + (tohum % 7)) % SUS.length] }));
      } else {
        const salSayi = tur === "ikisi" && z < .6 ? 2 : 3;
        const xs = salSayi === 2 ? [118, 282] : [72, 200, 328];
        const renkSira = karistir([0, 1, 2], r).slice(0, salSayi);
        renkSira.forEach((rk, i) => sallar.push({ x: xs[i], y0: 352, w: salSayi === 2 ? 140 : 108, faz: r() * 6, renk: rk }));
        const basina = tur === "ikisi" ? 2 + (z > .85 ? 1 : 0) : 2;
        let ekstra = tur === "renk" && z > .5 ? 1 + ustEk : tur === "ikisi" ? ustEk : 0;   // ikisi üst bantta: bir salda 4 kutu
        renkSira.forEach(rk => {
          const say = basina + (ekstra-- > 0 ? 1 : 0);
          const boylar = karistir([30, 36, 42, 48].slice(0, Math.max(say, 2)), r).slice(0, say);
          boylar.forEach(b => kutular.push({ boy: tur === "renk" ? 32 + Math.round(r() * 14) : b, renk: rk }));
        });
        karistir(kutular, r);
      }
      // denize serpiştir
      kutular.forEach((k, i) => {
        k.taban = 486 + (i % 3) * 40 + r() * 16;
        k.x = 50 + ((i * 0.37 + r() * .3) % 1) * 300; k.y = k.taban;
        k.vx = (8 + r() * 12) * (r() < .5 ? -1 : 1); k.faz = r() * 6; k.don = 0; k.yer = -1; k.sira = -1; k.anim = null;
      });
      const lekeler = lekeUret(rastgele(tohum + 1), ["255,200,180", "220,200,255", "255,236,190"], 5, { x0: -60, y0: 0, x1: W + 60, y1: DENIZ });
      const parc = [];
      let tut = null, mesajZaman = 0, sonMesaj = "";
      // "Önce düşün": sala her bırakış bir hamle; en az hamle kutu sayısı. Üçüncü yıldız en çok bir yanlış bırakışla.
      const hedef = kutular.length;

      const yerlesen = si => kutular.filter(k => k.yer === si).sort((a, b) => a.sira - b.sira);
      const kalan = () => kutular.filter(k => k.yer < 0 && !(k.anim && k.anim.hedefSal >= 0));
      function uygun(k, si) {
        const s = sallar[si]; if (!s) return false;
        if (tur === "boy") return k.boy === Math.max(...kalan().map(x => x.boy));
        if (k.renk !== s.renk) return false;
        if (tur === "ikisi") return k.boy === Math.max(...kalan().filter(x => x.renk === k.renk).map(x => x.boy));
        return true;
      }
      // dokunulan kutu: üst üste binenlerden öndeki (denizde daha aşağıdaki) seçilir
      function dokunulanKutu(p) {
        let en = null;
        kutular.forEach(k => { if (k.yer >= 0 || k.anim) return; const w2 = k.boy * .54 + 12, h2 = k.boy / 2 + 12; if (Math.abs(p.x - k.x) < w2 && Math.abs(p.y - k.y) < h2 && (!en || k.taban > en.taban)) en = k; });
        return en;
      }
      function salY(s, zm) { return s.y0 + Math.sin(zm * 1.2 + s.faz) * 2.5; }
      function hedefKonum(k, si, zm) {
        const s = sallar[si], l = yerlesen(si), y = salY(s, zm);
        const once = l.filter(o => o !== k && o.sira < (k.yer === si ? k.sira : 1e9));
        if (tur === "boy") {
          let x = s.x - s.w / 2 + 10; once.forEach(o => x += o.boy * 1.08 + 6);
          return { x: x + k.boy * 1.08 / 2, y: y - k.boy / 2 };
        }
        let yy = y; once.forEach(o => yy -= o.boy);
        return { x: s.x, y: yy - k.boy / 2 };
      }
      let zmSon = 0;
      function yerlestir(k, si) {
        const sira = yerlesen(si).length + kutular.filter(o => o.anim && o.anim.hedefSal === si).length;
        k.anim = { t: 0, x0: k.x, y0: k.y, hedefSal: si, sira };
        ton(620 + sira * 70, .12, "sine", .05); titre(8);
      }

      const ru = {
        sure: 30 + kutular.length * 4,
        bitti: false, basarisiz: null,
        hamle: 0, enAz: hedef,
        nasil: () => t(tur === "boy" ? "r.kutular.nasilBoy" : tur === "renk" ? "r.kutular.nasilRenk" : "r.kutular.nasilIkisi") + "\n" + t("ui.hedefHamle", { h: hedef }),
        bilgi: () => "📦 " + kutular.filter(k => k.yer >= 0).length + "/" + kutular.length + " · " + t("ui.hamleBilgi", { n: ru.hamle, h: hedef }),
        hamleYildizi: () => ru.hamle <= hedef + 1,
        yildizEtiket: "ui.yildizHamle",
        guncelle(dt) {
          parcacikIlerle(parc, dt, 60);
          if (mesajZaman > 0) mesajZaman -= dt;
          kutular.forEach(k => {
            if (k.anim) {
              const a = k.anim; a.t += dt / .45;
              if (a.hedefSal >= 0) {
                const h = hedefKonum(Object.assign({}, k, { yer: a.hedefSal, sira: a.sira }), a.hedefSal, zmSon);
                const e = yumusak(a.t); k.x = lerp(a.x0, h.x, e); k.y = lerp(a.y0, h.y, e) - Math.sin(e * Math.PI) * 30;
                if (a.t >= 1) {
                  k.yer = a.hedefSal; k.sira = a.sira; k.anim = null; k.don = 0;
                  parcacikEkle(parc, k.x, k.y, "255,240,200", 6, 50, .6);
                  if (kutular.every(o => o.yer >= 0)) { ru.bitti = true; sallar.forEach(s => parcacikEkle(parc, s.x, s.y0 - 40, "255,220,140", 14, 100, 1.1, "yildiz")); }
                }
              } else {
                const e = yumusak(a.t); k.x = lerp(a.x0, a.x1, e); k.y = lerp(a.y0, k.taban, e) - Math.sin(e * Math.PI) * 26;
                if (a.t >= 1) { k.anim = null; parcacikEkle(parc, k.x, k.taban, "255,255,255", 8, 60, .6); }
              }
              return;
            }
            if (k.yer >= 0) { const h = hedefKonum(k, k.yer, zmSon); k.x = h.x; k.y = h.y; return; }
            if (tut && tut.nesne === k) return;
            const w2 = k.boy * .54;
            k.x += k.vx * dt;
            if (k.x < 40 + w2) { k.x = 40 + w2; k.vx = Math.abs(k.vx); } if (k.x > 360 - w2) { k.x = 360 - w2; k.vx = -Math.abs(k.vx); }
            k.y = k.taban + Math.sin(zmSon * 1.4 + k.faz) * 4; k.don = Math.sin(zmSon * 1.1 + k.faz) * .06;
          });
        },
        ciz(c, zm) {
          zmSon = zm;
          suluboyaArka(c, "#f9d9cf", "#e8dcf6", lekeler, zm);
          // ay
          yumusakDaire(c, 300, 160, 70, "255,250,230", .6); c.fillStyle = "#fffbea"; c.beginPath(); c.arc(300, 160, 30, 0, 6.28); c.fill();
          // süt denizi
          const g = c.createLinearGradient(0, DENIZ, 0, GORUNUR.y1);
          g.addColorStop(0, "#fffaf2"); g.addColorStop(1, "#efe1d2");
          c.fillStyle = g; c.fillRect(GORUNUR.x0, DENIZ, GORUNUR.x1 - GORUNUR.x0, GORUNUR.y1 - DENIZ);
          // fincanda kürek çeken kedi (uzakta)
          const fx = ((zm * 9) % (W + 160)) - 80;
          c.save(); c.translate(fx, DENIZ + 4); c.scale(.42, .42);
          kediCiz(c, 0, -6, 1, "otur", { t: zm, goz: true });
          c.fillStyle = "#f7f1ff"; c.beginPath(); c.moveTo(-30, -14); c.lineTo(30, -14); c.quadraticCurveTo(26, 14, 0, 14); c.quadraticCurveTo(-26, 14, -30, -14); c.fill();
          c.strokeStyle = "#b9a2e0"; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(34, -2, 8, -1.5, 1.5); c.stroke();
          c.restore();
          // dalga çizgileri (arka)
          c.strokeStyle = "rgba(210,180,160,.35)"; c.lineWidth = 2;
          for (let i = 0; i < 6; i++) { const y = DENIZ + 10 + i * 30; c.beginPath(); for (let x = GORUNUR.x0; x <= GORUNUR.x1; x += 12) { const yy = y + Math.sin(x * .04 + zm * 1.4 + i) * 3; x === GORUNUR.x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
          // sallar
          sallar.forEach((s, si) => {
            const y = salY(s, zm);
            c.fillStyle = "rgba(120,80,60,.18)"; c.beginPath(); c.ellipse(s.x, y + 12, s.w / 2 + 4, 6, 0, 0, 6.28); c.fill();
            c.fillStyle = "#c99a6b"; yuvarlakYol(c, s.x - s.w / 2, y, s.w, 11, 4); c.fill();
            c.strokeStyle = "rgba(110,70,40,.45)"; c.lineWidth = 1.2;
            for (let x = s.x - s.w / 2 + 14; x < s.x + s.w / 2; x += 14) { c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y + 10); c.stroke(); }
            if (s.renk >= 0) {
              const R = RK()[s.renk], px = Math.min(s.x + s.w / 2 - 10, 356);   // bayrak ekran kenarında kesilmesin (yalnız çizim; yerleşim aynı)
              c.strokeStyle = "#8a6243"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px, y); c.lineTo(px, y - 52); c.stroke();
              const dal = Math.sin(zm * 3 + si) * 3;
              c.fillStyle = R.r; c.beginPath(); c.moveTo(px, y - 52); c.lineTo(px + 26, y - 46 + dal); c.lineTo(px, y - 38); c.closePath(); c.fill();
              c.strokeStyle = R.k; c.lineWidth = 1.4; c.stroke();
              c.fillStyle = R.k; c.strokeStyle = R.k;
              const kb = ERISIM.kor ? 1.8 : 1;
              if (R.desen === "nokta") { c.beginPath(); c.arc(px + 8, y - 45, 2 * kb, 0, 6.28); c.fill(); }
              else if (R.desen === "cizgi") { c.lineWidth = 1.6 * kb; c.beginPath(); c.moveTo(px + 3, y - 45); c.lineTo(px + 15, y - 45); c.stroke(); }
              else { yildizYol(c, px + 9, y - 45, 4 * kb, 1.8 * kb); c.fill(); }
            } else {
              // büyükten küçüğe kama işareti
              c.fillStyle = "rgba(110,70,40,.35)"; c.beginPath(); c.moveTo(s.x - s.w / 2 + 14, y + 22); c.lineTo(s.x + s.w / 2 - 14, y + 18); c.lineTo(s.x - s.w / 2 + 14, y + 14); c.closePath(); c.fill();
            }
          });
          // kutular: yerleşenler, denizdekiler (derinliğe göre), tutulan en üstte
          const sirali = kutular.slice().sort((a, b) => (a.yer >= 0 ? -1 : 0) - (b.yer >= 0 ? -1 : 0) || a.taban - b.taban);
          sirali.forEach(k => {
            if (tut && tut.nesne === k) return;
            kutuCiz(c, k, zm, k.renk >= 0 ? RK()[k.renk] : { r: k.sus, k: "rgba(90,60,80,.45)" }, k.renk >= 0 ? RK()[k.renk].desen : null);
            if (k.yer < 0 && !k.anim) { c.fillStyle = "rgba(255,250,242,.55)"; c.fillRect(k.x - k.boy * .6, k.y + k.boy * .28, k.boy * 1.2, k.boy * .26); }
          });
          if (tut) { const k = tut.nesne; kutuCiz(c, Object.assign({}, k, { boy: k.boy * 1.06 }), zm, k.renk >= 0 ? RK()[k.renk] : { r: k.sus, k: "rgba(90,60,80,.45)" }, k.renk >= 0 ? RK()[k.renk].desen : null); }
          // ön dalga
          c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 3;
          c.beginPath(); for (let x = GORUNUR.x0; x <= GORUNUR.x1; x += 10) { const yy = DENIZ + Math.sin(x * .05 + zm * 1.8) * 3; x === GORUNUR.x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
          parcacikCiz(c, parc);
          kagitUstu(c, .4);
        },
        bas(p) {
          if (ru.bitti) return;
          const en = dokunulanKutu(p);
          if (en) { tut = surukleBasla(en, p); en.don = 0; ton(480, .06, "triangle", .035); }
        },
        surukle(p) { if (tut) surukleIlerle(tut, p, { x0: 30, y0: ALAN.y0 + 20, x1: 370, y1: 610 }); },
        birak() {
          if (!tut) return;
          const k = tut.nesne; tut = null;
          let si = -1, ed = 1e9;
          if (k.y < DENIZ - 6) sallar.forEach((s, i) => { const dx = Math.abs(k.x - s.x); if (dx < s.w / 2 + 24 && dx < ed) { ed = dx; si = i; } });
          if (si >= 0) {
            ru.hamle++;
            if (uygun(k, si)) yerlestir(k, si);
            else {
              k.anim = { t: 0, x0: k.x, y0: k.y, x1: sinirla(k.x, 50, 350), hedefSal: -1 };
              ton(220, .14, "triangle", .04); titre([20, 30, 20]);
              mesajZaman = 1.6; sonMesaj = t(tur === "renk" ? "r.kutular.yanlisRenk" : (tur === "boy" || sallar[si].renk === k.renk) ? "r.kutular.yanlisBoy" : "r.kutular.yanlisRenk");
              if (typeof ipucuGoster === "function") ipucuGoster(sonMesaj, 1.6);
            }
          } else {
            k.taban = sinirla(k.y, 476, 600);
            if (k.y < DENIZ) { k.anim = { t: 0, x0: k.x, y0: k.y, x1: k.x, hedefSal: -1 }; k.taban = 486 + Math.random() * 90; }
          }
        },
        ipucu() {
          for (const k of kalan()) for (let si = 0; si < sallar.length; si++) if (uygun(k, si)) { yerlestir(k, si); return true; }
          return false;
        },
        devam() { ru.basarisiz = null; },
        // örnek oynanış: kurala uyan ilk kutuyu salına taşı
        otoHamle() {
          if (ru.bitti || tut || kutular.some(k => k.anim)) return null;
          // öndeki bir kutunun örtmediği bir tutma noktası seç (örtülüyse kutular kayınca yeniden dene)
          for (const k of kalan()) for (let si = 0; si < sallar.length; si++) if (uygun(k, si)) {
            const a = [0, -.3, .3].map(f => ({ x: k.x + f * k.boy, y: k.y })).find(p => dokunulanKutu(p) === k); if (!a) continue;
            const h = hedefKonum(k, si, zmSon); return { tur: "surukle", a, b: { x: h.x, y: h.y - 10 } };
          }
          return null;
        },
        ogretici() {
          for (const k of kalan()) for (let si = 0; si < sallar.length; si++) if (uygun(k, si)) { const h = hedefKonum(k, si, 0); return { tur: "surukle", a: { x: k.x, y: k.y }, b: { x: h.x, y: h.y - 10 } }; }
          return { tur: "surukle", a: { x: 200, y: 520 }, b: { x: 200, y: 330 } };
        },
      };
      return ru;
    },
  });
})();
