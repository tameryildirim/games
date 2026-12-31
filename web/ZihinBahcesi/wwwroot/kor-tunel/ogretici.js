"use strict";
// Kör Tünel · "Nasıl oynanır?" (7 adım, canlı mini tuval figürleri), kavram kartı figürleri ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosunu çizer).
// Figürler gerçek mantıkla (KT.dokun) ve gerçek çizimle (KTCiz) oynar; oyuncu kaydına hiçbir şey yazılmaz (yalnız ogr=1 bayrağı game.js'te).
(function () {
  const IC = window.KTIC, KT = window.KT, Ciz = window.KTCiz, DEMO = window.KTDEMO;
  if (!IC || !KT || !Ciz) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => KTDil.t(k, p), esc = IC.esc;
  const katman = $("katman");
  const az = () => IC.azHareket();
  const SIMGE = { tam: "🎯", iyi: "✓", yakin: "≈", iska: "✗" };

  // ---------- figür tünelleri (elle kurulu; yalnız gösterim) ----------
  const oz = a => KT.ozelTunel(a);
  const TUNEL = {
    duz: () => oz({ on: 30, L: 50, adim: 50, parcalar: [["duz", 0, 50]], hedefler: [[0, 30]] }),
    sayim: () => oz({ on: 30, L: 50, adim: 50, parcalar: [["duz", 0, 50]], hedefler: [[0, 30]], yardim: 3 }),
    buz: () => oz({ on: 30, L: 50, adim: 50, parcalar: [["duz", 0, 10], ["buz", 10, 50]], hedefler: [[0, 40]] }),
    camur: () => oz({ on: 30, L: 40, adim: 50, parcalar: [["duz", 0, 10], ["camur", 10, 30], ["duz", 30, 40]], hedefler: [[0, 20]] }),
    karisik: () => oz({ on: 30, L: 60, adim: 44, parcalar: [["buz", 0, 20], ["camur", 20, 40], ["duz", 40, 60]], hedefler: [[0, 30]] }),
    ikiHedef: () => oz({ on: 30, L: 70, adim: 44, parcalar: [["duz", 0, 70]], hedefler: [[0, 20], [0, 50]] }),
    ikiTop: () => oz({ on: 30, L: 50, parcalar: [["duz", 0, 50]], toplar: [[40, 0], [20, 3000]], kip: "sirali", hedefler: [[0, 30], [1, 40]] }),
    birlikte: () => oz({ on: 30, L: 50, parcalar: [["duz", 0, 50]], toplar: [[40, 0], [80, 0]], kip: "birlikte", hedefler: [[0, 40], [1, 20]] }),
    yarim: () => oz({ on: 20, L: 60, adim: 48, izgara: 5, parcalar: [["duz", 0, 25], ["buz", 25, 60]], hedefler: [[0, 35]] }),
    cokParca: () => oz({ on: 20, L: 80, adim: 40, parcalar: [["duz", 0, 20], ["buz", 20, 40], ["camur", 40, 50], ["duz", 50, 80]], hedefler: [[0, 60]] }),
    ayna: () => oz({ on: 30, L: 50, adim: 48, parcalar: [["duz", 0, 30], ["buz", 30, 50]], hedefler: [[0, 40]], ayna: true }),
    tempoA: () => oz({ on: 30, L: 50, adim: 56, parcalar: [["duz", 0, 50]], hedefler: [[0, 20]] }),
    tempoB: () => oz({ on: 30, L: 50, adim: 28, parcalar: [["duz", 0, 50]], hedefler: [[0, 40]] }),
    ucHedef: () => oz({ on: 20, L: 80, adim: 40, parcalar: [["duz", 0, 80]], hedefler: [[0, 20], [0, 40], [0, 70]] }),
    usta: () => oz({ on: 20, L: 80, adim: 24, izgara: 5, parcalar: [["buz", 0, 20], ["camur", 20, 35], ["duz", 35, 55], ["buz", 55, 80]], hedefler: [[0, 25], [0, 65]] })
  };
  // figür tanımı: { l: [tünel adları], dokun: [sapma ms…] | null, sayim, parmak }
  const FIGUR = {
    s0: { l: ["duz"], dokun: null }, s1: { l: ["duz"], dokun: [0], parmak: true }, s2: { l: ["sayim"], dokun: [0], sayim: true }, s3: { l: ["buz"], dokun: [0], sayim: true },
    s4: { l: ["camur"], dokun: [0], sayim: true }, s5: { l: ["duz"], dokun: [-38, 112], degis: true },
    buz: { l: ["buz"], dokun: [0], sayim: true }, camur: { l: ["camur"], dokun: [0], sayim: true }, karisik: { l: ["karisik"], dokun: [0], sayim: true },
    ikiHedef: { l: ["ikiHedef"], dokun: [0, 0] }, ikiTop: { l: ["ikiTop"], dokun: [0, 0] }, birlikte: { l: ["birlikte"], dokun: [0, 0] }, yarim: { l: ["yarim"], dokun: [0] },
    cokParca: { l: ["cokParca"], dokun: [0] }, ayna: { l: ["ayna"], dokun: [0] }, tempo: { l: ["tempoA", "tempoB"], dokun: [0], sayim: true }, ucHedef: { l: ["ucHedef"], dokun: [0, 0, 0] },
    usta: { l: ["usta"], dokun: [0, 0] }
  };

  // ---------- figür oynatıcısı (tek etkin figür) ----------
  let fig = null;
  function figDur() { if (fig) { cancelAnimationFrame(fig.raf); fig = null; } }
  function figur(id, kap) {
    figDur(); if (!kap) return;
    kap.innerHTML = "";
    if (id === "s6") { kap.innerHTML = '<div class="can-e">♥♥♥</div><div class="buyuk-e">★★★</div><div class="sat"><span class="buyuk-e">📅</span><span class="buyuk-e">🚇</span></div>'; return; }
    if (id === "sessiz") { kap.innerHTML = '<div class="sat"><span class="buyuk-e">🔇</span><span class="buyuk-e">♩ ♩ ♩</span></div><div class="sat"><span class="buyuk-e">🟠</span><span class="buyuk-e">➡️</span><span class="buyuk-e">🚇</span></div>'; return; }
    const F = FIGUR[id] || FIGUR.s1;
    const tuval = document.createElement("canvas"); tuval.setAttribute("aria-hidden", "true"); kap.appendChild(tuval);
    const g = Math.max(220, Math.min(360, Math.floor(kap.clientWidth || 300) - 8));
    const f = { raf: 0, F, kap, tuval, g, ctx: null, olc: null, tur: 0, K: null, T: null, bas: 0, acikAn: 0, duzen: null, dA: "", h: 0 };
    fig = f;
    figTur(f);
    if (az()) {   // az hareket: tek durağan kare (dokunuşlar yapılmış, tünel saydam)
      const T = f.T; if (F.dokun) { KT.tunelBaslat(f.K); T.hedefler.forEach((h, i) => KT.dokun(f.K, h.t + (F.dokun[i] || 0))); }
      figCiz(f, F.dokun ? T.hedefler[T.hedefler.length - 1].t : KT.tKonum(T, 0, 0) - 200); fig = null; return;
    }
    const adim = () => {
      if (fig !== f) return;
      if (!tuval.isConnected) { figDur(); return; }
      f.raf = requestAnimationFrame(adim);
      const T = f.T, s = performance.now(), tMs = s - f.bas;
      if (f.K.faz === "hareket" && F.dokun) { const h = T.hedefler[f.K.bek]; if (h && tMs >= h.t + (F.dokun[(f.K.bek + (F.degis ? f.tur - 1 : 0)) % F.dokun.length] || 0)) { KT.dokun(f.K, h.t + (F.dokun[(f.K.bek + (F.degis ? f.tur - 1 : 0)) % F.dokun.length] || 0)); if (f.K.faz === "acik") f.acikAn = s; } }
      const son = T.hedefler[T.hedefler.length - 1].t;
      if (f.K.faz === "acik" ? s - f.acikAn > 1500 : tMs > son + 700) { figTur(f); return; }
      figCiz(f, f.K.faz === "acik" ? f.acikAn - f.bas : tMs);
    };
    f.raf = requestAnimationFrame(adim);
  }
  function figTur(f) {
    f.T = TUNEL[f.F.l[f.tur % f.F.l.length]](); f.tur++;
    f.K = KT.kosuYeni({ mod: "alistirma", tuneller: [f.T] }); KT.tunelBaslat(f.K);
    f.bas = performance.now() + 500; f.acikAn = 0; f.dA = "";
  }
  function figCiz(f, tMs) {
    const acik = f.K.faz === "acik";
    const M = KT.sahneModeli(f.T, tMs, { acik, sonuc: f.K.sonuc, etiket: true });
    const an = f.tur + "|" + acik + "|" + f.K.sonuc.filter(Boolean).length;
    if (an !== f.dA || !f.duzen) {
      if (!f.ctx) { f.ctx = Ciz.kur(f.tuval, f.g, 150); f.olc = Ciz.olcucu(f.ctx); }
      f.duzen = KT.sahneDuzeni(M, { g: f.g, yazi: 11, olc: f.olc, ond: IC.ondalik() }); f.dA = an;
      if (f.duzen.h !== f.h) { f.h = f.duzen.h; f.ctx = Ciz.kur(f.tuval, f.g, f.h); f.olc = Ciz.olcucu(f.ctx); }
    }
    Ciz.ciz(f.ctx, M, f.duzen, { renkKoru: IC.renkKoru(), sayim: !!f.F.sayim, parmak: f.F.parmak && !acik ? (az() ? 0 : (performance.now() % 1000) / 1000) : null });
  }

  // ---------- Nasıl oynanır? ----------
  const ADIM = 7;
  let nasilAktif = false, nasilKapanis = null;
  function nasil(adim, kapaninca) {
    adim = Math.max(0, Math.min(ADIM - 1, adim | 0)); nasilAktif = true; nasilKapanis = kapaninca || null;
    const dg = [];
    for (let i = 0; i < ADIM; i++) dg.push('<b class="' + (i < adim ? "g" : i === adim ? "s" : "") + '"></b>');
    const son = adim === ADIM - 1;
    IC.panel('<div class="nasil2"><div class="ad-sira"><span>' + esc(t("ogr.adim", { a: adim + 1, b: ADIM })) + '</span><i class="noktalar" aria-hidden="true">' + dg.join("") + "</i></div>" +
      '<div id="n-resim" class="resim" aria-hidden="true"></div><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + '</h2><p class="ad-metin">' + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '">' + (KTDil.rtl() ? "▶" : "◀") + ' ' + esc(t("ogr.geri")) + "</button>" : "") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + esc(son ? t("ogr.bitir") : t("ogr.ileri") + (KTDil.rtl() ? " ◀" : " ▶")) + "</button></div>" +
      (son && DEMO ? '<button class="dugme ikinci kucuk" type="button" data-n="demo">🎬 ' + esc(t("menu.demo")) + "</button>" : "") +
      '<button class="mini-atla" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button></div>", '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figur("s" + adim, $("n-resim"));
  }
  function nasilKapat(tamam) {
    figDur(); nasilAktif = false;
    const f = nasilKapanis; nasilKapanis = null;
    IC.panelKapat();
    if (tamam) IC.ogrBitti();
    if (f) f();
  }
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || (!nasilAktif && !demoSon)) return;
    IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (nasilAktif) {
      if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis);
      else if (a === "bitir" || a === "atla") nasilKapat(true);
      else if (a === "demo") { const f = nasilKapanis; nasilKapanis = null; figDur(); nasilAktif = false; IC.ogrBitti(); demo(f); }
    } else if (demoSon) {
      const f = demoSon; demoSon = null;
      if (a === "dOyna") simdiOyna();
      else if (a === "dTekrar") demo(f);
      else if (a === "dMenu") { IC.panelKapat(); IC.demoFaz(false); f(); }
    }
  });
  document.addEventListener("keydown", e => {
    if (nasilAktif) {
      const gec = e.key === "ArrowRight" || e.key === "ArrowLeft";
      if (e.key === "Escape") { nasilKapat(true); e.preventDefault(); }
      else if (gec) {
        const ileri = (e.key === "ArrowRight") !== KTDil.rtl();
        const dugme = katman.querySelector(ileri ? '[data-n="ileri"]' : '[data-n="geri"]');
        if (dugme) { dugme.click(); e.preventDefault(); }
      }
    } else if (demoCalisiyor && e.key === "Escape") { demoBitir(true); e.preventDefault(); }
  });

  // ---------- Örnek oynama ----------
  let demoCalisiyor = false, demoRaf = 0, demoSon = null, demoDonus = null, D = null, dc = null;
  function demoDur() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoCalisiyor = false; dc = null; const k = $("demo-kap"); if (k) k.remove(); }
  function simdiOyna() { demoDur(); demoSon = null; IC.panelKapat(); IC.demoFaz(false); IC.bolumAc(IC.S().max, {}); }
  function demo(donus) {
    if (!DEMO) { if (donus) donus(); return; }
    figDur(); demoDur(); demoDonus = donus || null; demoSon = null; IC.panelKapat(); IC.audio();
    IC.demoFaz(true);
    const k = document.createElement("div"); k.id = "demo-kap";
    k.innerHTML = '<div id="demo-ust"><span id="demo-et">🎬 ' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + (KTDil.rtl() ? " ⏮" : " ⏭") + "</button></div>" +
      '<div id="d-serit" dir="ltr" aria-hidden="true"><canvas id="d-tuval"></canvas></div>' +
      '<div id="d-say" aria-hidden="true"><span>🚇 ♩</span><b>1</b><b>2</b><b>3</b></div><div id="d-sonuc"></div>' +
      '<div id="d-dokun" aria-hidden="true"><i style="font-style:normal"></i><span>👆</span></div>' +
      '<div id="demo-alt"><div id="altyazi" role="status" aria-live="polite"></div><button class="dugme" id="demo-oyna" type="button">' + (KTDil.rtl() ? "◀" : "▶") + ' ' + esc(t("demo.oyna")) + "</button></div>";
    $("alan").appendChild(k);
    $("demo-atla").addEventListener("click", () => { IC.audio(); demoBitir(true); });
    $("demo-oyna").addEventListener("click", () => { IC.audio(); simdiOyna(); });
    D = DEMO.yeni(); demoCalisiyor = true;
    dc = { ctx: null, olc: null, g: 0, h: 0, duzen: null, an: "", kayit: 0 };
    let onceki = performance.now();
    const adim = ts => {
      if (!demoCalisiyor) return;
      const dt = Math.min(.1, Math.max(0, (ts - onceki) / 1000)); onceki = ts;
      if (!document.hidden) DEMO.tik(D, dt);
      demoCiz();
      if (D.bitti) { demoBitir(false); return; }
      demoRaf = requestAnimationFrame(adim);
    };
    DEMO.tik(D, 0); demoCiz();
    demoRaf = requestAnimationFrame(adim);
  }
  function demoCiz() {
    const kap = $("demo-kap"), sk = $("d-serit"); if (!kap || !sk || !dc) return;
    const T = D.tunel, g = Math.floor(sk.clientWidth); if (g < 50) return;
    const M = KT.sahneModeli(T, D.tMs, { acik: D.acik, sonuc: D.sonuc, etiket: true });
    if (D.ekHayalet) M.hayaletler.push({ h: 0, x: D.ekHayalet.x, serit: 0, top: 0, sinif: "iska", yon: "gec", sapma: D.ekHayalet.ms, sonda: false });
    const an = D.tunelNo + "|" + D.acik + "|" + g;
    if (an !== dc.an || !dc.duzen) {
      if (!dc.ctx || g !== dc.g) { dc.ctx = Ciz.kur($("d-tuval"), g, dc.h || 150); dc.olc = Ciz.olcucu(dc.ctx); dc.g = g; }
      dc.duzen = KT.sahneDuzeni(M, { g, yazi: 11, olc: dc.olc, ond: IC.ondalik() }); dc.an = an;
      if (dc.duzen.h !== dc.h) { dc.h = dc.duzen.h; dc.ctx = Ciz.kur($("d-tuval"), g, dc.h); dc.olc = Ciz.olcucu(dc.ctx); }
    }
    const c = dc.ctx, Dz = dc.duzen;
    Ciz.ciz(c, M, Dz, { renkKoru: IC.renkKoru(), sayim: true });
    // vurgu: okunan parça ya da hedef çizgisi
    if (D.vurgu != null) {
      c.save(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.setLineDash([5, 3]);
      if (D.vurgu === "hedef") { const h = M.hedefler[0], s = Dz.serit[0]; c.strokeRect(Dz.X(h.x) - 12, Dz.bant.etiket.y - 1, 24, s.y + s.h - Dz.bant.etiket.y + 2); }
      else { const q = M.parcalar[D.vurgu]; if (q) { const a = Dz.X(q.x0), b = Dz.X(Math.min(q.x1, M.hedefler[0].x)); c.strokeRect(Math.min(a, b) + 1.5, 1.5, Math.abs(b - a) - 3, Dz.bant.harita.h - 3); } }
      c.restore();
    }
    const gir = KT.tKonum(T, 0, 0), tunelde = D.tMs != null && D.tMs >= gir && !D.acik, n = DEMO.vurusNo(D);
    $("d-say").querySelectorAll("b").forEach((b, i) => b.classList.toggle("yan", i < n));
    const dd = $("d-dokun"), yazi = tunelde || D.acik ? t("oyun.dokun") : t("oyun.bekleDugme");
    if (dd.firstChild.textContent !== yazi) dd.firstChild.textContent = yazi;
    dd.className = (tunelde || D.bas2 ? "dokun" : "") + (D.parmak ? " parmak" : "") + (D.bas2 ? " bas" : "");
    const son = D.kayit[D.kayit.length - 1], sn = $("d-sonuc");
    const sm = D.acik && son && son.tunel === D.tunelNo ? SIMGE[son.sinif] + " " + t("oyun." + son.sinif) + " · " + t(son.yon === "erken" ? "oyun.erken" : "oyun.gec", { n: Math.abs(son.sapma) }) : "";
    if (sn.textContent !== sm) sn.textContent = sm;
    if (D.kayit.length !== dc.kayit) { dc.kayit = D.kayit.length; IC.SFX.can(D.kayit.length, false); IC.titre(12); }
    const al = t("demo." + D.yazi); if ($("altyazi").textContent !== al) $("altyazi").textContent = al;
  }
  function demoBitir(atlandi) {
    const donus = demoDonus; demoDur();
    if (atlandi) { IC.demoFaz(false); if (donus) donus(); return; }
    // bitti: "Şimdi sen oyna" / "Tekrar izle" / Menü (oyuncu kaydına yazılmaz, çekirdeğe olay gönderilmez)
    demoSon = donus || (() => IC.menu());
    IC.SFX.kazan();
    IC.panel("<h2>" + esc(t("demo.baslik")) + "</h2><p>" + esc(t("demo.d9")) + '</p><button class="dugme" type="button" data-n="dOyna">' + (KTDil.rtl() ? "◀" : "▶") + ' ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" type="button" data-n="dTekrar">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" type="button" data-n="dMenu">' + esc(t("sonuc.menu")) + "</button>", '[data-n="dOyna"]');
  }

  window.KTOG = { nasil, demo, figur, figDur, TUNEL, FIGUR,
    dur: () => { figDur(); nasilAktif = false; demoDur(); demoSon = null; if (document.body.classList.contains("demoda")) IC.demoFaz(false); } };
})();
