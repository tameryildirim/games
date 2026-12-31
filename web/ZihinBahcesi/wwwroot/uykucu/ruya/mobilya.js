"use strict";
// Rüya · Mobilya kaydır (çıkış bulmacası)
// 6×6 odada yatay ve dikey mobilyalar yalnız kendi uzun yönünde kayar. Kedinin sepeti sağ duvardaki kapıdan çıkmalı.
// Üretici: rastgele bir yerleşimin bütün durum çizgesi (bağlı bileşen) gezilir; sepetin kapıda olduğu durumlardan
// çok kaynaklı BFS ile her duruma uzaklık bulunur; zorluğa göre uzak bir durum başlangıç seçilir. En az hamlesi küçük
// (önemsiz) bulmacalar elenir. Hamle: bir mobilyayı herhangi bir uzaklığa kaydırmak (aynı mobilyanın art arda
// kaydırılması tek hamle sayılır). Uzaklık tablosu ipucu ve örnek oynanış için saklanır.

(function () {
  const N = 6, HUC = 54, X0 = 30, Y0 = 196, SATIR = 2;   // sepet 2. satırda (0'dan), kapı sağda
  const RENK = [["#f4b6c6", "#d98aa2"], ["#a9d3f0", "#7aaed6"], ["#f7d68c", "#d9b25a"], ["#c6b4ee", "#9d86d6"], ["#a8dcc4", "#76b89b"], ["#f6bf9e", "#dc9572"], ["#d8c6a8", "#b49d78"]];

  // ---------- durum çizgesi ----------
  // parça: { yatay, boy, sabit (yataysa satır, dikeyse sütun) }; durum: her parçanın kayan konumu (0..N-boy)
  const kodla = d => { let k = 0; for (let i = d.length - 1; i >= 0; i--) k = k * 5 + d[i]; return k; };
  function izgara(P, d) {
    const iz = new Int8Array(N * N).fill(-1);
    P.forEach((p, i) => { for (let k = 0; k < p.boy; k++) { const x = p.yatay ? d[i] + k : p.sabit, y = p.yatay ? p.sabit : d[i] + k; iz[y * N + x] = i; } });
    return iz;
  }
  const hucre = (p, q) => p.yatay ? p.sabit * N + q : q * N + p.sabit;
  // i parçasının kayabileceği aralık [lo, hi]
  function aralik(P, d, iz, i) {
    const p = P[i]; let lo = d[i], hi = d[i];
    while (lo > 0 && iz[hucre(p, lo - 1)] < 0) lo--;
    while (hi + p.boy < N && iz[hucre(p, hi + p.boy)] < 0) hi++;
    return [lo, hi];
  }
  function komsular(P, d, cb) {
    const iz = izgara(P, d);
    for (let i = 0; i < P.length; i++) { const [lo, hi] = aralik(P, d, iz, i); for (let q = lo; q <= hi; q++) if (q !== d[i]) cb(i, q); }
  }
  // Üretimde durumlar sayı koduyla tutulur (kodla: d[0] en düşük basamak, taban 5; en çok 13 parça → kod < 5^13 < 2^31):
  // komşunun kodu dizi kopyalamadan kod + (q − d[i]) × 5^i ile bulunur; parçalar, ızgara, kodlar ve kuyruk tipli tamponlarda
  // durur. Gezme sırası eski dizi + Map sürümüyle bire bir aynıdır (parça sırası, sonra q artan) → aynı tohum aynı bulmacayı
  // verir; yalnız hız artar.
  const US = Array.from({ length: 14 }, (_, i) => 5 ** i);
  const izTampon = new Int8Array(N * N), KB = new Int32Array(N * 16), KOD = new Int32Array(26200);
  const PB = new Int8Array(16), PILK = new Int8Array(16), PADIM = new Int8Array(16), D = new Int8Array(16);
  let PN = 0;
  function parcaHazirla(P) { PN = P.length; for (let i = 0; i < PN; i++) { const p = P[i]; PB[i] = p.boy; PADIM[i] = p.yatay ? 1 : N; PILK[i] = p.yatay ? p.sabit * N : p.sabit; } }
  function coz(k, n, d) { for (let i = 0; i < n; i++) { const q = (k / 5) | 0; d[i] = k - q * 5; k = q; } return d; }
  // k kodlu durumun bütün komşu kodlarını sırayla KB'ye yazar; adedini döndürür (parcaHazirla önce çağrılmış olmalı)
  function komsuKodlar(k) {
    const iz = izTampon; iz.fill(-1);
    coz(k, PN, D);
    for (let i = 0; i < PN; i++) { const a = PADIM[i], b0 = PILK[i] + D[i] * a; for (let m = 0; m < PB[i]; m++) iz[b0 + m * a] = i; }
    let say = 0;
    for (let i = 0; i < PN; i++) {
      const di = D[i], a = PADIM[i], ilk = PILK[i], boy = PB[i], u = US[i];
      let lo = di, hi = di;
      while (lo > 0 && iz[ilk + (lo - 1) * a] < 0) lo--;
      while (hi + boy < N && iz[ilk + (hi + boy) * a] < 0) hi++;
      for (let q = lo; q <= hi; q++) if (q !== di) KB[say++] = k + (q - di) * u;
    }
    return say;
  }
  // Kod → sıra tablosu: açık adresli karma (Map'ten hızlı). Tablo ve KOD her denemede yeniden kullanılır; seçilen
  // bulmacanın dizini kalıcı bir Map'e kopyalanır (dizinYap) — oyun sırasında ipucu ve örnek oynanış onu kullanır.
  const HB = 16, HM = (1 << HB) - 1, HK = new Int32Array(1 << HB), HV = new Int32Array(1 << HB);
  const hYer = k => { let h = Math.imul(k, -1640531535) >>> (32 - HB); while (HV[h] >= 0 && HK[h] !== k) h = (h + 1) & HM; return h; };
  // bağlı bileşeni gez; sınırı aşarsa null (çok gevşek yerleşim)
  function bilesen(P, bas, sinir) {
    parcaHazirla(P); HV.fill(-1);
    const k0 = kodla(bas), h0 = hYer(k0); HK[h0] = k0; HV[h0] = 0; KOD[0] = k0;
    let adet = 1;
    for (let s = 0; s < adet; s++) {
      const say = komsuKodlar(KOD[s]);
      for (let m = 0; m < say; m++) { const k = KB[m], h = hYer(k); if (HV[h] < 0) { HK[h] = k; HV[h] = adet; KOD[adet++] = k; } }
      if (adet > sinir) return null;
    }
    return { kodlar: KOD.subarray(0, adet), n: P.length };
  }
  const dizinYap = b => { if (!b.dizin) { b.kodlar = b.kodlar.slice(); b.dizin = new Map(); b.kodlar.forEach((k, i) => b.dizin.set(k, i)); } return b; };
  // sepetin kapıda olduğu durumlardan çok kaynaklı BFS → her durumun çözüme uzaklığı (bilesen'in tabloları hâlâ geçerliyken)
  function uzakliklar(P, b) {
    const m = b.kodlar.length, uz = new Int16Array(m).fill(-1), kuyruk = new Int32Array(m);
    let son = 0;
    for (let i = 0; i < m; i++) if (b.kodlar[i] % 5 === N - 2) { uz[i] = 0; kuyruk[son++] = i; }
    for (let s = 0; s < son; s++) {
      const i = kuyruk[s], say = komsuKodlar(b.kodlar[i]);
      for (let q = 0; q < say; q++) { const j = HV[hYer(KB[q])]; if (uz[j] < 0) { uz[j] = uz[i] + 1; kuyruk[son++] = j; } }
    }
    return uz;
  }

  function uret(tohum, z) {
    const r = rastgele(tohum), ub = ustBant(z);
    const alt = 4 + Math.round(z * 6) + Math.round(ub * 2), ust = alt + 5;   // istenen en az hamle aralığı (üst bantta +2 → 12)
    let yedek = null;
    for (let deneme = 0; deneme < 90; deneme++) {
      const P = [{ yatay: true, boy: 2, sabit: SATIR }], d = [(r() * 3) | 0];
      const iz = new Int8Array(N * N).fill(-1); iz[SATIR * N + d[0]] = iz[SATIR * N + d[0] + 1] = 0;
      const adet = 7 + Math.round(z * 4 + r() * 1.5);
      if (ub > 0) {   // üst bant: önce sepetin önüne (sağına) iki dikey engel — bağımlılık zinciri uzar, uzun çözüm sık çıkar
        const sut = []; for (let c = d[0] + 2; c < N; c++) sut.push(c);
        karistir(sut, r);
        for (let k = 0; k < Math.min(2, sut.length); k++) {
          const boy = r() < .4 ? 3 : 2, lo = Math.max(0, SATIR + 1 - boy), hi = Math.min(SATIR, N - boy);
          const q = lo + ((r() * (hi - lo + 1)) | 0), p = { yatay: false, boy, sabit: sut[k] };
          for (let m = 0; m < boy; m++) iz[hucre(p, q + m)] = P.length;
          P.push(p); d.push(q);
        }
      }
      for (let g = 0; P.length - 1 < adet && g < 400; g++) {
        const yatay = r() < .5, boy = r() < .28 ? 3 : 2, sabit = (r() * N) | 0, q = (r() * (N - boy + 1)) | 0;
        if (yatay && sabit === SATIR) continue;   // sepetin satırında yatay mobilya kapıyı sonsuza dek kapatır
        const p = { yatay, boy, sabit };
        let bos = true; for (let k = 0; k < boy; k++) if (iz[hucre(p, q + k)] >= 0) { bos = false; break; }
        if (!bos) continue;
        for (let k = 0; k < boy; k++) iz[hucre(p, q + k)] = P.length;
        P.push(p); d.push(q);
      }
      const b = bilesen(P, d, ub > 0 ? 12000 : 26000); if (!b) continue;   // üst bantta gevşek yerleşimler daha erken bırakılır
      const uz = uzakliklar(P, b);
      let enUz = -1; uz.forEach(u => { if (u > enUz) enUz = u; });
      if (enUz < 1) continue;   // çözümsüz bileşen
      const hedef = Math.min(enUz, ust);
      const adaylar = []; uz.forEach((u, i) => { if (u === hedef) adaylar.push(i); });
      const sec = adaylar[(r() * adaylar.length) | 0];
      const aday = { P, bas: coz(b.kodlar[sec], b.n, new Array(b.n)), enAz: hedef, b, uz };
      // önemsiz (çok kısa) bulmacalar elenir; üst bantta eşik her 15 denemede bir iner (en çok 2): süre sınırlı kalır
      const esik = ub > 0 ? alt - Math.min(2, Math.floor(deneme / 15)) : alt;
      if (hedef >= esik) { dizinYap(b); return aday; }
      if (!yedek || aday.enAz > yedek.enAz) { dizinYap(b); yedek = aday; }
    }
    return yedek;
  }

  // ---------- çizim ----------
  function sepetCiz(c, x, y, w, h, zm) {
    c.fillStyle = "rgba(70,40,30,.25)"; yuvarlakYol(c, x + 3, y + 5, w, h, 14); c.fill();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#e9bf86"); g.addColorStop(1, "#c4904f");
    c.fillStyle = g; yuvarlakYol(c, x, y, w, h, 14); c.fill();
    c.save(); yuvarlakYol(c, x, y, w, h, 14); c.clip();
    c.strokeStyle = "rgba(120,72,30,.35)"; c.lineWidth = 2;
    for (let i = -h; i < w + h; i += 9) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i - h, y + h); c.stroke(); c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + h, y + h); c.stroke(); }
    c.restore();
    c.fillStyle = "#f8e7f2"; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2 - 9, h / 2 - 8, 0, 0, 6.28); c.fill();
    kediCiz(c, x + w / 2 - 4, y + h / 2 + 12, .42, "uyku", { t: zm, goz: false });
    c.strokeStyle = "#a8743e"; c.lineWidth = 2.5; c.beginPath(); yuvarlakYol(c, x, y, w, h, 14); c.stroke();
  }
  function mobilyaCiz(c, p, i, x, y, w, h, zm, vurgu) {
    const [a, b] = RENK[i % RENK.length];
    c.fillStyle = "rgba(60,30,50,.22)"; yuvarlakYol(c, x + 3, y + 5, w, h, 10); c.fill();
    if (vurgu) { c.save(); c.shadowColor = "#ffe27a"; c.shadowBlur = 18 + Math.sin(zm * 6) * 6; }
    const g = c.createLinearGradient(x, y, p.yatay ? x : x + w, p.yatay ? y + h : y); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; yuvarlakYol(c, x, y, w, h, 10); c.fill();
    if (vurgu) c.restore();
    c.strokeStyle = vurgu ? "#ffe27a" : "rgba(80,50,70,.45)"; c.lineWidth = vurgu ? 3 : 1.6; yuvarlakYol(c, x, y, w, h, 10); c.stroke();
    if (Math.min(w, h) < 30) return;   // küçük resim (oda balonu, albüm): ayrıntı çizilmez, negatif ölçü oluşmaz
    c.strokeStyle = "rgba(80,50,70,.3)"; c.fillStyle = "rgba(255,255,255,.32)"; c.lineWidth = 1.5;
    if (p.yatay) {   // kanepe: arkalık + oturak minderleri + kolçaklar
      yuvarlakYol(c, x + 8, y + 5, w - 16, 11, 5); c.fill(); c.stroke();
      for (let k = 1; k < p.boy; k++) { const sx = x + w * k / p.boy; c.beginPath(); c.moveTo(sx, y + 18); c.lineTo(sx, y + h - 6); c.stroke(); }
      c.fillStyle = b; yuvarlakYol(c, x + 2, y + 8, 7, h - 14, 3); c.fill(); yuvarlakYol(c, x + w - 9, y + 8, 7, h - 14, 3); c.fill();
    } else if (p.boy === 2) {   // dolap: iki kapak, iki topuz
      c.beginPath(); c.moveTo(x + w / 2, y + 7); c.lineTo(x + w / 2, y + h - 7); c.stroke();
      yuvarlakYol(c, x + 6, y + 6, w - 12, h - 12, 5); c.stroke();
      c.fillStyle = "#fff4dc"; c.beginPath(); c.arc(x + w / 2 - 5, y + h / 2, 2.6, 0, 6.28); c.arc(x + w / 2 + 5, y + h / 2, 2.6, 0, 6.28); c.fill();
    } else {   // kitaplık: raflar ve kitap sırtları
      for (let k = 1; k < 4; k++) { const ry = y + h * k / 4; c.beginPath(); c.moveTo(x + 5, ry); c.lineTo(x + w - 5, ry); c.stroke(); }
      const kitap = ["#e98aa6", "#86b6e8", "#f0bf62", "#93d1a0", "#bd9de6"];
      for (let k = 0; k < 4; k++) for (let m = 0; m < 4; m++) { c.fillStyle = kitap[(k * 2 + m + i) % kitap.length]; c.fillRect(x + 9 + m * ((w - 18) / 4), y + h * k / 4 + 6, (w - 18) / 4 - 2, h / 4 - 9); }
    }
  }
  function okCiz(c, x, y, dx, dy, zm) {
    const a = .65 + Math.sin(zm * 5) * .3, u = (zm * 1.2) % 1;
    c.save(); c.translate(x + dx * u * 10, y + dy * u * 10); c.rotate(Math.atan2(dy, dx));
    c.fillStyle = `rgba(255,226,120,${a})`; c.strokeStyle = "rgba(90,60,40,.5)"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(18, 0); c.lineTo(2, -12); c.lineTo(2, -5); c.lineTo(-14, -5); c.lineTo(-14, 5); c.lineTo(2, 5); c.lineTo(2, 12); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  ruyaKaydet("mobilya", {
    ikon: "🧺",
    kucukRenk: ["#f6e2cf", "#e3d6f3"],
    kucuk(c) {
      c.fillStyle = "#f3e6d6"; c.fillRect(-42, -42, 84, 84);
      c.strokeStyle = "rgba(150,110,80,.35)"; c.lineWidth = 1; for (let k = -42; k <= 42; k += 14) { c.beginPath(); c.moveTo(k, -42); c.lineTo(k, 42); c.moveTo(-42, k); c.lineTo(42, k); c.stroke(); }
      mobilyaCiz(c, { yatay: false, boy: 2 }, 1, 2, -40, 13, 26, 0); mobilyaCiz(c, { yatay: true, boy: 2 }, 2, -40, 16, 26, 13, 0);
      mobilyaCiz(c, { yatay: false, boy: 3 }, 3, 16, -12, 13, 40, 0);
      sepetCiz(c, -40, -12, 40, 22, 0);
      c.fillStyle = "#ffe8a6"; c.fillRect(42, -14, 8, 26);
    },
    yeni(tohum, z) {
      const u = uret(tohum, z), P = u.P;
      let d = u.bas.slice();
      const gorsel = d.slice();   // çizimdeki (kayan) konumlar
      const say = hamleSayaci();
      const lekeler = lekeUret(rastgele(tohum + 31), ["255,210,190", "210,200,255", "255,236,200"], 5);
      const parc = [];
      let tut = null, cikis = 0, ipucuH = null;
      const yer = (i, q) => { const p = P[i]; return p.yatay ? { x: X0 + q * HUC, y: Y0 + p.sabit * HUC, w: p.boy * HUC, h: HUC } : { x: X0 + p.sabit * HUC, y: Y0 + q * HUC, w: HUC, h: p.boy * HUC }; };
      const merkez = (i, q) => { const k = yer(i, q); return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; };
      const uzaklik = dd => { const k = u.b.dizin.get(kodla(dd)); return k == null ? -1 : u.uz[k]; };
      function sonrakiHamle() {   // uzaklığı bir azaltan kaydırma
        const n0 = uzaklik(d); if (n0 <= 0) return null;
        let bul = null;
        komsular(P, d, (i, q) => { if (bul) return; const e = d.slice(); e[i] = q; if (uzaklik(e) === n0 - 1) bul = [i, q]; });
        return bul;
      }
      function parcaBul(p) {
        const x = Math.floor((p.x - X0) / HUC), y = Math.floor((p.y - Y0) / HUC);
        if (x < 0 || y < 0 || x >= N || y >= N) return -1;
        return izgara(P, d)[y * N + x];
      }
      function kaydir(i, q) {
        const once = d[i]; if (q === once) return;
        d[i] = q; say.kaydet(i, once, q); ru.hamle = say.n; ipucuH = null;
        ton(440 + Math.abs(q - once) * 60, .1, "triangle", .04); titre(8);
        if (d[0] === N - 2) { cikis = .001; ton(784, .2, "sine", .05); ton(1046, .25, "sine", .04, .1); }
      }

      const ru = {
        sure: Math.round(60 + u.enAz * 6),
        bitti: false, basarisiz: null, hamle: 0, enAz: u.enAz, parcaSayisi: P.length,
        nasil: () => t("r.mobilya.nasil") + "\n" + t("ui.hedefHamle", { h: u.enAz }),
        bilgi: () => t("ui.hamleBilgi", { n: ru.hamle, h: u.enAz }),
        hamleYildizi: () => ru.hamle <= u.enAz + hamlePayi(u.enAz),
        yildizEtiket: "ui.yildizHamle",
        ogreticiMetin: () => t("r.mobilya.ogretici"),
        guncelle(dt) {
          parcacikIlerle(parc, dt, 60);
          P.forEach((p, i) => { if (tut && tut.i === i) return; gorsel[i] += (d[i] - gorsel[i]) * Math.min(1, dt * 16); if (Math.abs(gorsel[i] - d[i]) < .01) gorsel[i] = d[i]; });
          if (cikis > 0 && !ru.bitti) {
            cikis += dt;
            gorsel[0] = N - 2 + Math.max(0, cikis - .15) * 9;   // sepet kapıdan süzülür
            if (cikis > .7) { ru.bitti = true; parcacikEkle(parc, X0 + N * HUC + 20, Y0 + SATIR * HUC + HUC / 2, "255,220,140", 22, 120, 1.2, "yildiz"); }
          }
        },
        ciz(c, zm) {
          suluboyaArka(c, "#f6dccb", "#d7cbf0", lekeler, zm);
          kagitUstu(c, .4);
          const W6 = N * HUC, kapiY = Y0 + SATIR * HUC;
          // pencere + ay (oda duvarı)
          c.fillStyle = "rgba(255,255,255,.5)"; yuvarlakYol(c, 52, 112, 96, 64, 10); c.fill();
          c.fillStyle = "#3d3a78"; yuvarlakYol(c, 58, 118, 84, 52, 7); c.fill();
          c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(118, 136, 11, 0, 6.28); c.fill(); c.fillStyle = "#3d3a78"; c.beginPath(); c.arc(123, 132, 9, 0, 6.28); c.fill();
          c.fillStyle = "rgba(255,250,230,.8)"; [[72, 130], [88, 152], [100, 126]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.4, 0, 6.28); c.fill(); });
          // zemin + duvarlar
          c.fillStyle = "rgba(110,70,60,.22)"; yuvarlakYol(c, X0 - 12, Y0 - 8, W6 + 24, W6 + 24, 16); c.fill();
          const zg = c.createLinearGradient(0, Y0, 0, Y0 + W6); zg.addColorStop(0, "#f8ead9"); zg.addColorStop(1, "#ecd6c0");
          c.fillStyle = "#b89adb"; yuvarlakYol(c, X0 - 12, Y0 - 12, W6 + 24, W6 + 24, 16); c.fill();
          c.fillStyle = zg; c.fillRect(X0, Y0, W6, W6);
          c.strokeStyle = "rgba(170,130,100,.22)"; c.lineWidth = 1;
          for (let k = 1; k < N; k++) { c.beginPath(); c.moveTo(X0 + k * HUC, Y0); c.lineTo(X0 + k * HUC, Y0 + W6); c.moveTo(X0, Y0 + k * HUC); c.lineTo(X0 + W6, Y0 + k * HUC); c.stroke(); }
          // kapı (sağ duvarda açıklık) + ötesinde sıcak ışık
          c.fillStyle = "#f8ead9"; c.fillRect(X0 + W6 - 1, kapiY + 4, 14, HUC - 8);
          yumusakDaire(c, X0 + W6 + 22, kapiY + HUC / 2, 50, "255,226,150", .7 + Math.sin(zm * 2) * .1);
          c.fillStyle = "#ffe8a6"; yuvarlakYol(c, X0 + W6 + 10, kapiY + 2, 30, HUC - 4, 8); c.fill();
          for (let k = 0; k < 3; k++) { const a = (Math.sin(zm * 4 - k) + 1) / 2; c.fillStyle = `rgba(230,150,90,${.25 + a * .5})`; c.beginPath(); const ox = X0 + W6 + 14 + k * 8; c.moveTo(ox, kapiY + HUC / 2 - 7); c.lineTo(ox + 6, kapiY + HUC / 2); c.lineTo(ox, kapiY + HUC / 2 + 7); c.closePath(); c.fill(); }
          // sepetin satırında yol işareti
          c.fillStyle = "rgba(255,226,150,.18)"; c.fillRect(X0, kapiY, W6, HUC);
          // mobilyalar (sepet hariç)
          const ipucuI = ipucuH ? ipucuH[0] : -1;
          P.forEach((p, i) => {
            if (i === 0) return;
            const k = yer(i, gorsel[i]);
            mobilyaCiz(c, p, i, k.x + 3, k.y + 3, k.w - 6, k.h - 6, zm, i === ipucuI || (tut && tut.i === i));
          });
          // sepet (kapıdan çıkarken kırpılmaz; dışarı süzülür)
          const ks = yer(0, gorsel[0]);
          if (ipucuI === 0 || (tut && tut.i === 0)) { yumusakDaire(c, ks.x + ks.w / 2, ks.y + ks.h / 2, 64, "255,226,120", .5); }
          sepetCiz(c, ks.x + 3, ks.y + 4, ks.w - 6, ks.h - 8, zm);
          if (ipucuH && !tut) {
            const [i, q] = ipucuH, p = P[i], m = merkez(i, d[i]), s = Math.sign(q - d[i]);
            okCiz(c, m.x, m.y, p.yatay ? s : 0, p.yatay ? 0 : s, zm);
          }
          // halı + uyuyan anne kedi (alt)
          c.fillStyle = "rgba(200,140,170,.3)"; c.beginPath(); c.ellipse(200, 588, 150, 22, 0, 0, 6.28); c.fill();
          kediCiz(c, 200, 600, .55, ru.bitti ? "otur" : "uyku", { t: zm, goz: ru.bitti, golge: true });
          parcacikCiz(c, parc);
        },
        bas(p) {
          if (ru.bitti || cikis > 0) return;
          const i = parcaBul(p); if (i < 0) return;
          const iz = izgara(P, d), [lo, hi] = aralik(P, d, iz, i);
          tut = { i, p0: { x: p.x, y: p.y }, q0: d[i], lo, hi };
          ton(480, .06, "triangle", .035);
        },
        surukle(p) {
          if (!tut) return;
          const pp = P[tut.i], fark = (pp.yatay ? p.x - tut.p0.x : p.y - tut.p0.y) / HUC;
          gorsel[tut.i] = sinirla(tut.q0 + fark, tut.lo, tut.hi);
        },
        birak(p) {
          if (!tut) return;
          if (p) ru.surukle(p);
          const i = tut.i, q = sinirla(Math.round(gorsel[i]), tut.lo, tut.hi); tut = null;
          kaydir(i, q);
        },
        ipucu() {
          if (ru.bitti || cikis > 0) return false;
          const h = sonrakiHamle(); if (!h) return false;
          ipucuH = h; return true;
        },
        devam() { ru.basarisiz = null; },
        ogretici() {
          const h = sonrakiHamle() || [0, d[0]];
          return { tur: "surukle", a: merkez(h[0], d[h[0]]), b: merkez(h[0], h[1]) };
        },
        // örnek oynanış ve testler: uzaklığı azaltan sıradaki kaydırma
        otoHamle() {
          if (ru.bitti || cikis > 0 || tut || P.some((_, i) => gorsel[i] !== d[i])) return null;
          const h = sonrakiHamle(); if (!h) return null;
          return { tur: "surukle", a: merkez(h[0], d[h[0]]), b: merkez(h[0], h[1]) };
        },
        // testler için: başlangıçtan bağımsız bir BFS ile en az hamle (uzaklık tablosunu doğrular)
        bagimsizBfs() {
          const bas = u.bas, gor = new Map([[kodla(bas), 0]]), kuyruk = [bas];
          for (let h = 0; h < kuyruk.length; h++) {
            const x = kuyruk[h], n0 = gor.get(kodla(x));
            if (x[0] === N - 2) return n0;
            komsular(P, x, (i, q) => { const e = x.slice(); e[i] = q; const k = kodla(e); if (!gor.has(k)) { gor.set(k, n0 + 1); kuyruk.push(e); } });
          }
          return -1;
        },
      };
      return ru;
    },
  });
})();
