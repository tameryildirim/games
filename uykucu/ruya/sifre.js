"use strict";
// Rüya · Yumak şifresi (kalem-kâğıt renk şifresi / sayı tutmaca türü)
// Kedi 4 yumağı gizli bir sıraya dizer (5 ya da 6 renk). Her tahminden sonra patilerle geri bildirim:
// dolu pati = doğru renk doğru yer, boş pati = doğru renk yanlış yer. 8 deneme hakkı; bilemezse rüya dağılır
// (🐾 can harcanırsa 2 deneme daha). Üçüncü yıldız deneme sayısına bağlı (hedef 6).
// Çözücü: her adımda önceki bütün patilere uyan şifreler arasından en kötü durumu en küçük bırakanı seçer
// (en küçük-en büyük yöntemi); ipucu ve örnek oynanış bunu kullanır.

(function () {
  const UZ = 4;   // varsayılan uzunluk; bulmaca z'ye göre 2, 3 ya da 4 yumaklıdır (yeni() içinde uz)
  const HEDEFLER = { 2: 4, 3: 5, 4: 6 }, HAKLAR = { 2: 6, 3: 7, 4: 8 };
  const RENK_N = [
    { r: "#ef8fa8", k: "#c4607c", desen: "nokta" },
    { r: "#86b6e8", k: "#517fb8", desen: "cizgi" },
    { r: "#f3c95f", k: "#b8902a", desen: "yildiz" },
    { r: "#8fd09c", k: "#58a06a", desen: "kalp" },
    { r: "#b99be6", k: "#8566bd", desen: "ay" },
    { r: "#f59f6f", k: "#c3703f", desen: "cicek" },
  ];

  // renk körü: Okabe–Ito (#E69F00 #56B4E9 #009E73 #F0E442 #0072B2 #D55E00); desenler 1,4× büyür, sarıda koyu desen
  const RENK_K = [
    { r: "#E69F00", k: "#8f6100", desen: "nokta" }, { r: "#56B4E9", k: "#1f6e9c", desen: "cizgi" }, { r: "#009E73", k: "#005f45", desen: "yildiz" },
    { r: "#F0E442", k: "#8a8200", desen: "kalp", dr: "rgba(40,30,60,.92)" }, { r: "#0072B2", k: "#003f66", desen: "ay" }, { r: "#D55E00", k: "#8a3a00", desen: "cicek" },
  ];
  const RENK = new Proxy([], { get: (_, i) => (ERISIM.kor ? RENK_K : RENK_N)[i] });
  // Geri bildirim: dolu = aynı yerde aynı renk; boş = ortak renk sayısı (her renk için en az adet toplamı) − dolu.
  // Tekrarlı renklerde de doğru: bir yumak en çok bir patiyle eşleşir.
  function geriBildirim(gizli, tahmin, uz = UZ) {
    let dolu = 0; const a = [0, 0, 0, 0, 0, 0, 0, 0], b = [0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < uz; i++) { if (gizli[i] === tahmin[i]) dolu++; a[gizli[i]]++; b[tahmin[i]]++; }
    let ortak = 0; for (let k = 0; k < 8; k++) ortak += Math.min(a[k], b[k]);
    return { dolu, bos: ortak - dolu };
  }
  const fbKod = (g, s, uz = UZ) => { const f = geriBildirim(g, s, uz); return f.dolu * 5 + f.bos; };
  // bütün kodlar (tekrarlı ya da tekrarsız)
  function kodlar(renk, tekrarli, uz = UZ) {
    const l = [];
    for (let i = 0; i < renk ** uz; i++) {
      const k = []; for (let m = 0, q = i; m < uz; m++, q = (q / renk) | 0) k.push(q % renk);
      if (!tekrarli && new Set(k).size < uz) continue;
      l.push(k);
    }
    return l;
  }
  // Çözücünün sıradaki tahmini: önceki satırlara uyan şifreler arasından en küçük-en büyük seçimi
  function enIyiTahmin(renk, tekrarli, satirlar, uz = UZ) {
    if (!satirlar.length) return Array.from({ length: uz }, (_, i) => tekrarli ? (i < uz / 2 ? 0 : 1) : i);
    const S = kodlar(renk, tekrarli, uz).filter(k => satirlar.every(s => { const f = geriBildirim(k, s.tahmin, uz); return f.dolu === s.dolu && f.bos === s.bos; }));
    if (S.length <= 2) return S[0];
    let iyi = S[0], iv = Infinity;
    for (const g of S) {
      const kova = new Int16Array(25); let en = 0;
      for (const s of S) { const v = ++kova[fbKod(g, s, uz)]; if (v > en) en = v; }
      if (en < iv) { iv = en; iyi = g; }
    }
    return iyi;
  }

  function yumakCiz(c, x, y, r, R, zm, golge = true) {
    c.save();
    if (golge) { c.fillStyle = "rgba(70,40,70,.2)"; c.beginPath(); c.ellipse(x + 1.5, y + r * .9, r * .9, r * .28, 0, 0, 6.28); c.fill(); }
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(.18, R.r); g.addColorStop(1, R.k);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fill();
    // ip sarımı
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.28); c.clip();
    c.strokeStyle = "rgba(255,255,255,.38)"; c.lineWidth = Math.max(1, r * .09);
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(x + k * r * .28, y, r * .32, r * 1.1, .5, 0, 6.28); c.stroke(); }
    c.restore();
    // desen (renk ayrımı zor olanlar için)
    c.fillStyle = R.dr || "rgba(255,255,255,.92)"; c.strokeStyle = R.dr || "rgba(255,255,255,.92)"; c.lineWidth = Math.max(1.5, r * .12);
    const s = r / 20 * (ERISIM.kor ? 1.4 : 1);
    if (R.desen === "nokta") { c.beginPath(); c.arc(x, y, 4.5 * s, 0, 6.28); c.fill(); }
    else if (R.desen === "cizgi") { [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x - 6 * s, y + k * 3.5 * s); c.lineTo(x + 6 * s, y + k * 3.5 * s); c.stroke(); }); }
    else if (R.desen === "yildiz") { yildizYol(c, x, y, 7 * s, 3 * s); c.fill(); }
    else if (R.desen === "kalp") { c.beginPath(); c.moveTo(x, y + 5.5 * s); c.bezierCurveTo(x - 8 * s, y - 1 * s, x - 4 * s, y - 7 * s, x, y - 3 * s); c.bezierCurveTo(x + 4 * s, y - 7 * s, x + 8 * s, y - 1 * s, x, y + 5.5 * s); c.fill(); }
    else if (R.desen === "ay") { c.beginPath(); c.arc(x, y, 6 * s, .6, 5.7); c.arc(x + 3 * s, y - 1 * s, 4.6 * s, 5.4, .9, true); c.closePath(); c.fill(); }
    else { for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; c.beginPath(); c.arc(x + Math.cos(a) * 3.6 * s, y + Math.sin(a) * 3.6 * s, 2.4 * s, 0, 6.28); c.fill(); } }
    // sarkan ip ucu
    c.strokeStyle = R.k; c.lineWidth = Math.max(1, r * .1); c.beginPath(); c.moveTo(x + r * .7, y + r * .7); c.quadraticCurveTo(x + r * 1.1, y + r * .9 + Math.sin(zm * 2 + x) * 2, x + r * 1.25, y + r * .55); c.stroke();
    c.restore();
  }
  // Pati izi: dolu = koyu dolgu; boş = yalnız kontur
  function patiCiz(c, x, y, r, dolu) {
    const parca = [[0, .32, .55, .45], [-.62, -.22, .22, .28], [-.22, -.6, .22, .28], [.22, -.6, .22, .28], [.62, -.22, .22, .28]];
    c.save(); c.lineWidth = Math.max(1.2, r * .16);
    parca.forEach(([dx, dy, rx, ry]) => {
      c.beginPath(); c.ellipse(x + dx * r, y + dy * r, rx * r, ry * r, 0, 0, 6.28);
      if (dolu) { c.fillStyle = "#5b3f78"; c.fill(); }
      else { c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); c.strokeStyle = "#5b3f78"; c.stroke(); }
    });
    c.restore();
  }
  // Açılışlar sayılır: aynı rüya "baştan" ya da "tekrar" açılınca yeni bir şifre gelir (önceki denemeler ezber bozmasın)
  const acilis = new Map();

  ruyaKaydet("sifre", {
    ikon: "🔐",
    kucukRenk: ["#efe2fb", "#fbe2ea"],
    kucuk(c) {
      [0, 1, 4, 2].forEach((k, i) => yumakCiz(c, -33 + i * 22, -12, 10, RENK[k], 0, false));
      patiCiz(c, -14, 20, 9, true); patiCiz(c, 6, 20, 9, true); patiCiz(c, 26, 20, 9, false);
    },
    yeni(tohum, z) {
      const kac = acilis.get(tohum) || 0; acilis.set(tohum, kac + 1);
      const r = rastgele((tohum + Math.imul(kac, 0x9E3779B1)) >>> 0);
      const uz = z < .45 ? 2 : z < .65 ? 3 : 4, HEDEF = HEDEFLER[uz], ILK_HAK = HAKLAR[uz];   // 1. seri: ikili şifre; sonra üçlü, dörtlü
      const renkSayi = z < .5 ? 5 : 6, tekrarli = z >= .5;
      let gizli;
      do { gizli = Array.from({ length: uz }, () => (r() * renkSayi) | 0); } while (!tekrarli && new Set(gizli).size < uz);
      // tekrarlı şifreler gerçekten çıksın; üst bantta tekrar olasılığı .45 → 1'e çıkar, z = 1'e yaklaştıkça ikinci bir
      // tekrar da gelir (AABB / AAAB gibi: insan çözücü için en yanıltıcı şifreler; çözücünün en kötü durumu değişmez)
      const ub = ustBant(z);
      if (tekrarli && r() < .45 + .55 * ub) {
        const i = (r() * uz) | 0; gizli[(i + 1 + ((r() * (uz - 1)) | 0)) % uz] = gizli[i];
        if (ub > 0 && r() < ub * .6) { const j = (r() * uz) | 0; gizli[(j + 1 + ((r() * (uz - 1)) | 0)) % uz] = gizli[j]; }
      }
      const satirlar = [], simdiki = Array(uz).fill(-1);
      let hak = ILK_HAK, acik = 0, plan = null, sarsi = 0, bulutAn = -1e9;   // bulutAn: Bulut'un şaşkınlığı (ms)
      const lekeler = lekeUret(rastgele(tohum + 41), ["230,205,255", "255,210,225", "205,225,255"], 5);
      const parc = [];
      // yerleşim
      const SY = 124, Y0 = 170, SATIR_BOS = 488, PY = 556, DY = 612;
      const slotX = j => 197 + (j - (uz - 1) / 2) * 50;
      const paletX = i => 200 + (i - (renkSayi - 1) / 2) * 56;
      const satirH = () => Math.min(40, (SATIR_BOS - Y0) / Math.min(hak, 10));
      const gorunenIlk = () => Math.max(0, hak - 10);
      const satirY = i => Y0 + (i - gorunenIlk()) * satirH() + satirH() / 2;
      const dolu = () => simdiki.every(x => x >= 0);
      const DENE = { x: 200, y: DY, w: 150, h: 44 };

      function dene() {
        if (!dolu() || ru.bitti || ru.basarisiz) return;
        const tahmin = simdiki.slice(), f = geriBildirim(gizli, tahmin, uz);
        satirlar.push({ tahmin, dolu: f.dolu, bos: f.bos, t: 0 });
        if (f.dolu >= Math.min(2, uz - 1) && f.dolu < uz) bulutAn = performance.now();   // 2+ dolu pati: Bulut şaşırır
        simdiki.fill(-1); plan = null;
        ru.hamle = satirlar.length;
        if (f.dolu === uz) {
          acik = .001; ton(784, .2, "sine", .05); ton(988, .22, "sine", .045, .1); ton(1318, .3, "sine", .04, .2); titre([15, 30, 15]);
        } else {
          for (let k = 0; k < f.dolu + f.bos; k++) ton(k < f.dolu ? 660 : 520, .1, "sine", .04, .12 + k * .1);
          if (f.dolu + f.bos === 0) ton(300, .14, "triangle", .035);
          titre(10);
          if (satirlar.length >= hak) ru.basarisiz = "deneme";
        }
      }
      function dokunulan(p) {
        if (Math.abs(p.x - DENE.x) < DENE.w / 2 + 6 && Math.abs(p.y - DENE.y) < DENE.h / 2 + 6) return { tur: "dene" };
        for (let i = 0; i < renkSayi; i++) if (Math.hypot(p.x - paletX(i), p.y - PY) < 27) return { tur: "renk", i };
        const sy = satirY(satirlar.length);
        for (let j = 0; j < uz; j++) if (Math.hypot(p.x - slotX(j), p.y - sy) < 22) return { tur: "yuva", j };
        return null;
      }

      const ru = {
        sure: renkSayi === 5 ? 200 : 240,
        bitti: false, basarisiz: null, hamle: 0, enAz: HEDEF, gizli, renkSayi, tekrarli,
        nasil: () => t("r.sifre.nasil", { m: ILK_HAK }) + (tekrarli ? "\n" + t("r.sifre.tekrarli") : "") + "\n" + t("ui.hedefDeneme", { h: HEDEF }),
        bilgi: () => t("r.sifre.bilgi", { n: Math.min(satirlar.length + (ru.bitti || ru.basarisiz ? 0 : 1), hak), m: hak }),
        hamleYildizi: () => satirlar.length <= HEDEF,
        yildizEtiket: "ui.yildizDeneme",
        ogreticiMetin: () => t("r.sifre.ogretici"),
        guncelle(dt) {
          parcacikIlerle(parc, dt, 60);
          satirlar.forEach(s => s.t = Math.min(1, s.t + dt * 2.5));
          if (sarsi > 0) sarsi -= dt;
          if (acik > 0 && !ru.bitti) {
            acik += dt;
            if (acik > .9) { ru.bitti = true; for (let j = 0; j < uz; j++) parcacikEkle(parc, slotX(j), SY, "255,220,140", 8, 90, 1, "yildiz"); }
          }
        },
        ciz(c, zm) {
          suluboyaArka(c, "#e9dcfb", "#fbdbe6", lekeler, zm);
          kagitUstu(c, .45);
          // gizli sıra: battaniyenin altında; çözülünce (ya da can kalmadan bitince) açılır
          const goster = acik > 0 || (ru.basarisiz === "deneme" && typeof kayit !== "undefined" && kayit.can <= 0);
          c.fillStyle = "rgba(255,255,255,.55)"; yuvarlakYol(c, 88, SY - 26, 220, 52, 18); c.fill();
          c.strokeStyle = "rgba(150,110,190,.5)"; c.lineWidth = 2; c.stroke();
          for (let j = 0; j < uz; j++) {
            if (goster) yumakCiz(c, slotX(j), SY - (acik > 0 ? Math.sin(Math.min(1, acik * 2) * Math.PI) * 6 : 0), 17, RENK[gizli[j]], zm);
            else {
              const by = SY + Math.sin(zm * 2 + j) * 1.5;
              c.fillStyle = "#c9b2e8"; c.beginPath(); c.arc(slotX(j), by, 17, 0, 6.28); c.fill();
              c.fillStyle = "rgba(255,255,255,.9)"; c.font = "800 18px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", slotX(j), by + 1); c.textBaseline = "alphabetic";
            }
          }
          if (goster && acik <= 0) { c.fillStyle = "#5b3f78"; c.textAlign = "center"; metinSigdir(c, t("r.sifre.cozum"), 200, SY - 32, "800", 13, 200); }
          kediCiz(c, 50, SY + 22, .55, "otur", { t: zm, goz: true, yon: 1 });
          kediCiz(c, 350, SY + 22, .55, acik > 0 ? "zipla" : "otur", { t: zm, goz: true, yon: -1, renk: KEDI_RENKLER[3], ifade: acik > 0 || ru.bitti || ru.basarisiz === "deneme" ? "mutlu" : (performance.now() - bulutAn < 1100 ? "saskin" : null), ifadeGecen: (performance.now() - bulutAn) / 1000, bak: acik > 0 ? null : { x: .8, y: .6 } });   // Bulut: şifreyi gururla gösterir, asla alay etmez
          // satırlar
          const h = satirH(), ilk = gorunenIlk();
          for (let i = ilk; i < hak; i++) {
            const y = satirY(i), aktif = i === satirlar.length && !ru.bitti && !ru.basarisiz, s = satirlar[i];
            c.fillStyle = aktif ? "rgba(255,248,236,.92)" : "rgba(255,255,255,.4)";
            yuvarlakYol(c, 48, y - h / 2 + 2, 318, h - 4, 12); c.fill();
            if (aktif) { c.strokeStyle = `rgba(240,180,90,${.7 + Math.sin(zm * 4) * .25})`; c.lineWidth = 2.5; c.stroke(); }
            c.fillStyle = "rgba(91,63,120,.55)"; c.font = "700 12px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), 70, y);
            const yr = Math.min(15, h * .38);
            for (let j = 0; j < uz; j++) {
              const x = slotX(j) + (aktif && sarsi > 0 ? Math.sin(sarsi * 40) * 3 : 0);
              const k = s ? s.tahmin[j] : aktif ? simdiki[j] : -1;
              if (k >= 0) yumakCiz(c, x, y, yr, RENK[k], zm, false);
              else { c.fillStyle = "rgba(91,63,120,.12)"; c.beginPath(); c.arc(x, y, yr * .55, 0, 6.28); c.fill(); }
            }
            // pati geri bildirimi (2×2): önce dolu, sonra boş patiler
            if (s) {
              const pr = Math.min(7.5, h * .19);
              for (let k = 0; k < uz; k++) {
                const px = 326 + (k % 2) * 20, py = y + (k < 2 ? -1 : 1) * pr * 1.15, e = yumusak(s.t * 2 - k * .25);
                if (k < s.dolu + s.bos) { c.globalAlpha = e; patiCiz(c, px, py, pr, k < s.dolu); c.globalAlpha = 1; }
                else { c.fillStyle = "rgba(91,63,120,.15)"; c.beginPath(); c.arc(px, py, 2, 0, 6.28); c.fill(); }
              }
            }
            c.textBaseline = "alphabetic";
          }
          // patilerin anlamı
          const ly = 508;
          c.textAlign = "left"; c.fillStyle = "#4b3a5e";
          patiCiz(c, 70, ly - 4, 7, true); metinSigdir(c, t("r.sifre.dolu"), 84, ly + 1, "700", 13, 110);
          patiCiz(c, 214, ly - 4, 7, false); metinSigdir(c, t("r.sifre.bos"), 228, ly + 1, "700", 13, 110);
          c.textAlign = "center";
          // yumak paleti
          for (let i = 0; i < renkSayi; i++) {
            const x = paletX(i), b = Math.sin(zm * 2.2 + i) * 1.5;
            c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(x, PY + 2, 25, 0, 6.28); c.fill();
            yumakCiz(c, x, PY + b, 20, RENK[i], zm);
          }
          // dene düğmesi
          const hazir = dolu() && !ru.bitti && !ru.basarisiz;
          c.save(); c.globalAlpha = hazir ? 1 : .45;
          c.fillStyle = "rgba(43,35,80,.22)"; yuvarlakYol(c, DENE.x - DENE.w / 2 + 2, DENE.y - DENE.h / 2 + 4, DENE.w, DENE.h, 22); c.fill();
          const bg = c.createLinearGradient(DENE.x - DENE.w / 2, 0, DENE.x + DENE.w / 2, 0); bg.addColorStop(0, "#ffd88c"); bg.addColorStop(1, "#f7a9bf");
          c.fillStyle = bg; yuvarlakYol(c, DENE.x - DENE.w / 2, DENE.y - DENE.h / 2, DENE.w, DENE.h, 22); c.fill();
          if (hazir) { c.strokeStyle = `rgba(255,255,255,${.5 + Math.sin(zm * 5) * .3})`; c.lineWidth = 2.5; c.stroke(); }
          c.fillStyle = "#2b2350"; c.textBaseline = "middle"; metinSigdir(c, t("r.sifre.dene"), DENE.x, DENE.y + 1, "800", 18, DENE.w - 20); c.textBaseline = "alphabetic";
          c.restore();
          parcacikCiz(c, parc);
        },
        bas(p) {
          if (ru.bitti || ru.basarisiz || acik > 0) return;
          const d = dokunulan(p); if (!d) return;
          if (d.tur === "renk") {
            const j = simdiki.indexOf(-1);
            if (j < 0) { sarsi = .3; ton(300, .08, "triangle", .03); return; }
            simdiki[j] = d.i; ton(392 + d.i * 66, .12, "sine", .045); titre(6);
          } else if (d.tur === "yuva") {
            if (simdiki[d.j] >= 0) { simdiki[d.j] = -1; ton(360, .07, "triangle", .03); }
          } else if (d.tur === "dene") {
            if (dolu()) dene(); else { sarsi = .3; ton(260, .1, "triangle", .03); }
          }
        },
        surukle() {}, birak() {},
        // klavye (erişilebilirlik): 1–6 yumağı ekler, Backspace sonuncuyu kaldırır, Enter dener
        tus(k) {
          if (ru.bitti || ru.basarisiz || acik > 0) return false;
          if (k === "Enter") { ru.bas({ x: DENE.x, y: DENE.y }); return true; }
          if (k === "Backspace") { for (let j = uz - 1; j >= 0; j--) if (simdiki[j] >= 0) { simdiki[j] = -1; ton(360, .07, "triangle", .03); break; } return true; }
          const i = Number(k) - 1; if (!(i >= 0 && i < renkSayi)) return false;
          ru.bas({ x: paletX(i), y: PY }); return true;
        },
        ipucu() {
          if (ru.bitti || ru.basarisiz) return false;
          const g = enIyiTahmin(renkSayi, tekrarli, satirlar, uz); if (!g) return false;
          for (let j = 0; j < uz; j++) simdiki[j] = g[j];
          return true;
        },
        devam() { if (ru.basarisiz === "deneme") hak += 2; ru.basarisiz = null; },
        ogretici() { return { tur: "dokun", p: { x: paletX(0), y: PY } }; },
        // örnek oynanış ve testler: çözücünün tahminini yumaklara dokunarak yaz, sonra "Dene"
        otoHamle() {
          if (ru.bitti || ru.basarisiz || acik > 0) return null;
          if (!plan) plan = enIyiTahmin(renkSayi, tekrarli, satirlar, uz);
          const j = simdiki.findIndex((x, k) => x !== plan[k]);
          if (j < 0) return { tur: "dokun", p: { x: DENE.x, y: DENE.y } };
          if (simdiki[j] >= 0) return { tur: "dokun", p: { x: slotX(j), y: satirY(satirlar.length) } };   // yanlış yumağı kaldır
          if (simdiki.indexOf(-1) !== j) return { tur: "dokun", p: { x: slotX(simdiki.indexOf(-1)), y: satirY(satirlar.length) } };
          return { tur: "dokun", p: { x: paletX(plan[j]), y: PY } };
        },
      };
      return ru;
    },
    geriBildirim, enIyiTahmin, kodlar,
  });
})();
