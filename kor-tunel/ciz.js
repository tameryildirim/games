"use strict";
// Kör Tünel · tuval çizimi. KT.sahneModeli + KT.sahneDuzeni çıktısını çizer; yerleşim kararı VERMEZ (kutular mantıktan gelir).
// Tuvalde sözcük yoktur: yalnız rakam, ondalık ayırıcı, ♩, oklar ve simgeler. Metin yönü her dilde soldan sağadır.
(function (kok) {
  const YZ = 'px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  const NORMAL = { duz: "#64748b", buz: "#bae6fd", camur: "#92400e", top: ["#f97316", "#22d3ee"], erken: "#38bdf8", gec: "#fb923c", iyi: "#34d399", vurgu: "#fbbf24", kotu: "#f87171", kenar: "#94a3b8",
    yazi: "#f1f5f9", soluk: "#94a3b8", zemin: "#0f172a", yol: "#334155", ortu: "#1e293b", ortuCizgi: "#475569", hedef: "#fbbf24" };
  const RK = Object.assign({}, NORMAL, { duz: "#6b7280", buz: "#56b4e9", camur: "#111827", top: ["#e69f00", "#0072b2"], erken: "#56b4e9", gec: "#e69f00", iyi: "#f0e442", vurgu: "#f0e442", kotu: "#ffffff", hedef: "#f0e442" });
  const SIMGE = { tam: "🎯", iyi: "✓", yakin: "≈", iska: "✗" };
  const fnt = (c, px, kalin) => { c.font = (kalin === false ? "600 " : "800 ") + px + YZ; };

  function kur(tuval, g, h) {   // dpr = min(2, devicePixelRatio)
    const dpr = Math.min(2, (typeof devicePixelRatio === "number" && devicePixelRatio) || 1);
    tuval.width = Math.round(g * dpr); tuval.height = Math.round(h * dpr); tuval.style.width = g + "px"; tuval.style.height = h + "px";
    const c = tuval.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return c;
  }
  const olcucu = c => (m, px) => { fnt(c, px); return c.measureText(String(m)).width; };

  function doku(c, tur, x, y, w, h, kalin) {   // renk körü kanalı: buz = çapraz tarama, çamur = nokta
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (tur === "buz") {
      c.strokeStyle = "rgba(15,23,42,.55)"; c.lineWidth = kalin ? 2 : 1; c.beginPath();
      for (let i = -h; i < w + h; i += kalin ? 6 : 5) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); }
      c.stroke();
    } else if (tur === "camur") {
      c.fillStyle = "rgba(255,237,213,.6)"; const r = kalin ? 1.6 : 1.1;
      for (let j = 0; j * 5 < h + 5; j++) for (let i = 0; i * 6 < w + 6; i++) { c.beginPath(); c.arc(x + i * 6 + (j % 2 ? 3 : 0) + 2, y + j * 5 + 2, r, 0, 7); c.fill(); }
    }
    c.restore();
  }
  function topCiz(c, P, top, x, y, r, hayalet) {
    c.save();
    if (hayalet) { c.setLineDash([3, 3]); c.lineWidth = 2; c.strokeStyle = P.top[top]; c.fillStyle = "rgba(15,23,42,.35)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.setLineDash([]); }
    else {
      c.fillStyle = P.top[top]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = "#000"; c.stroke();
      if (top === 0) { c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .28, 0, 7); c.fill(); }
    }
    if (top === 1) { const k = r * .5; c.fillStyle = "#fff"; c.strokeStyle = "#000"; c.lineWidth = 1; c.fillRect(x - k / 2, y - k / 2, k, k); c.strokeRect(x - k / 2, y - k / 2, k, k); }   // top 1: içinde beyaz kare
    c.restore();
  }
  function isaretCiz(c, P, top, x, y, r) {   // hedef etiketindeki küçük top işareti
    c.save(); c.fillStyle = P.top[top]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = "#000"; c.lineWidth = 1; c.stroke();
    if (top === 1) { c.fillStyle = "#fff"; c.fillRect(x - r * .45, y - r * .45, r * .9, r * .9); }
    c.restore();
  }

  // st: { renkKoru, yuksek, parmak: 0..1 (sallanma evresi) | null, sayim: kare sayım rakamları, halka: [{x, serit, r, a}], parcacik: [{x, y, r, a, renk}] }
  function ciz(c, M, D, st) {
    st = st || {};
    const P = st.renkKoru ? RK : NORMAL, X = D.X, g = D.g, B = D.bant, kalin = !!st.renkKoru || !!st.yuksek;
    const ar = (a, b) => { const p = X(a), q = X(b); return [Math.min(p, q), Math.abs(q - p)]; };
    c.save(); c.direction = "ltr"; c.textBaseline = "top"; c.textAlign = "left"; c.lineJoin = "round";
    c.clearRect(0, 0, g, D.h);
    const tn = ar(0, M.L), yolBas = M.ayna ? X(0) : 0, yolGen = M.ayna ? g - X(0) : X(0);
    // --- 1. zemin haritası bandı (yalnız tünelin üstünde) ---
    const renkH = B.harita.h - (D.yazi + 4);
    M.parcalar.forEach(q => {
      const a = ar(q.x0, q.x1);
      c.fillStyle = P[q.tur]; c.fillRect(a[0], 0, a[1], renkH);
      doku(c, q.tur, a[0], 0, a[1], renkH, kalin);
      c.fillStyle = "#1e293b"; c.fillRect(a[0], renkH, a[1], B.harita.h - renkH);
      c.strokeStyle = "#000"; c.lineWidth = 1; c.strokeRect(a[0] + .5, .5, a[1] - 1, B.harita.h - 1);
      if (q.tur !== "duz" && a[1] >= 16) { fnt(c, Math.min(11, renkH - 2)); c.textAlign = "center"; c.fillStyle = q.tur === "buz" ? "#0c4a6e" : "#ffedd5"; c.fillText(q.tur === "buz" ? "❄" : "💧", a[0] + a[1] / 2, 1); c.textAlign = "left"; }
    });
    // --- 2. kare cetveli ---
    c.strokeStyle = P.kenar; c.lineWidth = 1; c.beginPath();
    M.kareler.forEach(x => { const p = Math.round(X(x)) + .5; c.moveTo(p, B.cetvel.y + 1); c.lineTo(p, B.cetvel.y + (x >= 0 ? 6 : 4)); });
    M.yarimlar.forEach(x => { const p = Math.round(X(x)) + .5; c.moveTo(p, B.cetvel.y + 1); c.lineTo(p, B.cetvel.y + 3); });
    c.stroke();
    // --- 3. gövde: yol, tünel zemini ---
    const gy = B.govde.y, gh = B.govde.h;
    c.fillStyle = P.zemin; c.fillRect(0, gy, g, gh);
    c.fillStyle = P.yol; c.fillRect(yolBas, gy, yolGen, gh);
    M.parcalar.forEach(q => { const a = ar(q.x0, q.x1); c.globalAlpha = .7; c.fillStyle = P[q.tur]; c.fillRect(a[0], gy, a[1], gh); c.globalAlpha = 1; doku(c, q.tur, a[0], gy, a[1], gh, kalin); });
    c.strokeStyle = "rgba(241,245,249,.28)"; c.lineWidth = 1; c.beginPath();
    M.kareler.forEach(x => { const p = Math.round(X(x)) + .5; c.moveTo(p, gy); c.lineTo(p, gy + gh); });
    c.stroke();
    if (M.iki) { c.strokeStyle = "rgba(0,0,0,.55)"; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(0, D.serit[1].y + .5); c.lineTo(g, D.serit[1].y + .5); c.stroke(); c.setLineDash([]); }
    // --- 4. tolerans şeritleri (saydam gösterim): iç içe üç pencere ---
    if (M.acik) M.hedefler.forEach(h => {
      const s = D.serit[h.serit];
      c.save(); c.beginPath(); c.rect(tn[0], s.y, tn[1], s.h); c.clip();
      [["yakin", P.kenar, .3, 5], ["iyi", P.vurgu, .4, 3], ["tam", P.iyi, .55, 0]].forEach(k => {
        const a = ar(h.serit3[k[0]][0], h.serit3[k[0]][1]);
        c.globalAlpha = k[2]; c.fillStyle = k[1]; c.fillRect(a[0], s.y + k[3], a[1], s.h - 2 * k[3]); c.globalAlpha = 1;
        c.strokeStyle = k[1]; c.lineWidth = 1; c.strokeRect(a[0] + .5, s.y + k[3] + .5, a[1] - 1, s.h - 2 * k[3] - 1);
      });
      c.restore();
    });
    // --- 5. toplar (örtünün ALTINDA çizilir: tünel saydamlaşmadan görünmez) ---
    const r = D.topCap / 2;
    M.toplar.forEach(t => {
      const s = D.serit[t.serit], x = X(t.x), y = s.y + s.h / 2;
      c.strokeStyle = "#000"; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.round(x) + .5, s.y + 1); c.lineTo(Math.round(x) + .5, s.y + s.h - 1); c.stroke();   // merkez iğnesi
      topCiz(c, P, t.top, x, y, r, false);
    });
    // --- 6. örtü ---
    c.save(); c.globalAlpha = M.ortu; c.fillStyle = P.ortu; c.fillRect(tn[0], gy, tn[1], gh);
    c.strokeStyle = P.ortuCizgi; c.lineWidth = 1; c.beginPath();
    for (let y = gy + 11; y < gy + gh; y += 11) { c.moveTo(tn[0], y + .5); c.lineTo(tn[0] + tn[1], y + .5); }
    for (let j = 0, y = gy; y < gy + gh; y += 11, j++) for (let x = tn[0] + (j % 2 ? 9 : 18); x < tn[0] + tn[1]; x += 18) { c.moveTo(x + .5, y); c.lineTo(x + .5, Math.min(gy + gh, y + 11)); }
    c.stroke(); c.restore();
    c.strokeStyle = "#000"; c.lineWidth = 3; c.strokeRect(tn[0] + 1.5, gy + 1.5, tn[1] - 3, gh - 3);
    c.fillStyle = "#000"; const cik = X(M.L); c.fillRect(Math.min(cik, cik + (M.ayna ? -4 : 4)), gy, 4, gh);   // çıkış duvarı
    // --- 7. hayaletler (dokunuş anında topun gerçek yeri) ---
    M.hayaletler.forEach(t => {
      const s = D.serit[t.serit], x = X(t.x), y = s.y + s.h / 2;
      c.strokeStyle = t.yon === "erken" ? P.erken : P.gec; c.lineWidth = 1; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(Math.round(x) + .5, s.y + 1); c.lineTo(Math.round(x) + .5, s.y + s.h - 1); c.stroke(); c.setLineDash([]);
      topCiz(c, P, t.top, x, y, r, true);
      const hx = X(M.hedefler[t.h].x);   // çizgiyle arasına ince cetvel
      if (Math.abs(hx - x) > 2) { c.strokeStyle = t.yon === "erken" ? P.erken : P.gec; c.lineWidth = 2; c.beginPath(); c.moveTo(x, s.y + s.h - 4); c.lineTo(hx, s.y + s.h - 4); c.stroke(); }
      if (t.sonda) { fnt(c, 12); c.fillStyle = P.yazi; c.textAlign = "center"; c.fillText("⇥", x, y - 7); c.textAlign = "left"; }
    });
    // --- 8. hedef çizgileri (örtünün ÜSTÜNDE) ---
    M.hedefler.forEach(h => {
      const s = D.serit[h.serit], x = Math.round(X(h.x)), cozuldu = !!h.durum;
      c.globalAlpha = cozuldu && !M.acik ? .55 : 1;
      if (st.yuksek) { c.strokeStyle = "#000"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, s.y + 2); c.lineTo(x, s.y + s.h - 2); c.stroke(); }
      c.strokeStyle = st.yuksek ? "#fff" : P.hedef; c.lineWidth = 3; c.setLineDash(cozuldu ? [] : [6, 3]); c.beginPath(); c.moveTo(x, s.y + 2); c.lineTo(x, s.y + s.h - 2); c.stroke(); c.setLineDash([]);
      c.fillStyle = st.yuksek ? "#fff" : P.hedef; c.beginPath(); c.moveTo(x - 5, s.y + 1); c.lineTo(x + 5, s.y + 1); c.lineTo(x, s.y + 8); c.closePath(); c.fill();
      c.globalAlpha = 1;
      if (cozuldu) {   // sınıf simgesi (+ ara hedefte yön oku; sayı yok)
        const renk = h.durum === "tam" ? P.iyi : h.durum === "iyi" ? P.vurgu : h.durum === "yakin" ? P.kenar : P.kotu, y = s.y + s.h / 2 - 8;
        c.fillStyle = "rgba(15,23,42,.85)"; c.beginPath(); c.arc(x, y + 8, 10, 0, 7); c.fill(); c.strokeStyle = renk; c.lineWidth = 2; c.stroke();
        fnt(c, h.durum === "tam" ? 11 : 13); c.textAlign = "center"; c.fillStyle = renk; c.fillText(SIMGE[h.durum], x, y + (h.durum === "tam" ? 2 : 0)); c.textAlign = "left";
        if (!M.acik && h.yon && h.yon !== "kacti" && h.durum !== "tam") {
          const sol = (h.yon === "erken") !== M.ayna; fnt(c, 11); c.fillStyle = h.yon === "erken" ? P.erken : P.gec; c.textAlign = "center"; c.fillText(sol ? "◀" : "▶", x + (sol ? -17 : 17), y + 2); c.textAlign = "left";
        }
      }
    });
    // --- 9. vuruş ışıkları (görünür yol + yardım kapsamındaki kareler) ---
    M.isik.forEach(i => {
      const x = X(i.x), y = B.cetvel.y + 3;
      c.globalAlpha = Math.max(0, Math.min(1, i.guc)); c.fillStyle = P.vurgu; c.beginPath(); c.arc(x, y, st.sayim ? 8 : 4.5, 0, 7); c.fill(); c.globalAlpha = 1;
      if (st.sayim) { fnt(c, 11); c.textAlign = "center"; c.fillStyle = "#000"; c.fillText(String(i.n), x, y - 6); c.textAlign = "left"; }
    });
    // --- 10. metin kutuları (yerleşim mantıktan) ---
    D.kutular.forEach(k => {
      fnt(c, k.px);
      if (k.tip === "parcaEtiket") { c.fillStyle = P.yazi; c.fillText(k.metin, k.x, k.y); }
      else if (k.tip === "cetvelNo") { c.fillStyle = P.soluk; c.fillText(k.metin, k.x, k.y); }
      else if (k.tip === "hedefEtiket") {
        if (k.isaret) isaretCiz(c, P, k.top, k.x + k.px / 2, k.y + k.px / 2, k.px / 2 - 1);
        c.fillStyle = "rgba(15,23,42,.8)"; c.fillRect(k.x + (k.isaret || 0) - 1, k.y, k.w - (k.isaret || 0) + 2, k.h);
        c.fillStyle = st.yuksek ? "#fff" : P.hedef; c.fillText(k.metin, k.x + (k.isaret || 0), k.y);
      } else if (k.tip === "sonucIsaret") { c.fillStyle = k.yon === "kacti" ? P.kotu : k.sinif === "tam" ? P.iyi : k.yon === "erken" ? P.erken : P.gec; c.fillText(k.metin, k.x, k.y); if (M.iki && k.top != null) { c.fillStyle = P.top[k.top]; c.fillRect(k.x, k.y + k.h + 1, k.w, 3); } }
    });
    // --- 11. efektler (game.js verir) ---
    (st.halka || []).forEach(hk => { const s = D.serit[hk.serit] || D.serit[0]; c.globalAlpha = Math.max(0, hk.a); c.strokeStyle = P.iyi; c.lineWidth = 3; c.beginPath(); c.arc(X(hk.x), s.y + s.h / 2, hk.r, 0, 7); c.stroke(); c.globalAlpha = 1; });
    (st.parcacik || []).forEach(p => { c.globalAlpha = Math.max(0, p.a); c.fillStyle = p.renk || P.vurgu; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); c.globalAlpha = 1; });
    if (st.parmak != null) {
      const h = M.hedefler.find(q => !q.durum) || M.hedefler[0], s = D.serit[h.serit];
      fnt(c, 22); c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("👆", X(h.x) + 4, s.y + s.h - 6 + Math.sin(st.parmak * 6.283) * 3); c.textAlign = "left";
    }
    c.restore();
  }

  const KTCiz = { kur, olcucu, ciz, NORMAL, RK, SIMGE };
  if (typeof module !== "undefined" && module.exports) module.exports = KTCiz;
  kok.KTCiz = KTCiz;
})(typeof window !== "undefined" ? window : globalThis);
