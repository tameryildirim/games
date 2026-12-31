"use strict";
// Yörünge Sekmesi · "Nasıl oynanır?" (6 adım, GERÇEK motorla çizilen canlı mini figürler) ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosu).
// Bağlamsal balonlar game.js içindedir. Burada oyuncu kaydına hiçbir şey yazılmaz (yalnız ogr = 1 bayrağı game.js'te), çekirdeğe olay gönderilmez.
(function () {
  const IC = window.YSIC, YS = window.YS, Ciz = window.YSCiz, DEMO = window.YSDEMO;
  if (!IC || !YS || !Ciz) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => YSDil.t(k, p), esc = IC.esc, katman = $("katman"), ADIM_SAYISI = 6;
  const az = () => IC.azHareket();

  // ---------- figür: demo rotasında küçük bir motor; adım başına basit bir senaryo ----------
  // hedef: fırlatma noktası (yoksa yalnız döner) · n: kaç yakalamadan sonra baştan · ust: figürün altına basılan özet
  const FIGUR = [
    { hedef: null },
    { hedef: "orta", n: 1 },
    { hedef: "orta", n: 3 },
    { hedef: "ipekGec", n: 3, ust: () => '<span class="cip yan">✦ ×2</span><span class="cip">✦✦✦ = 🛡</span>' },
    { hedef: "orta", n: 1, yakit: true },
    { hedef: null, ust: () => '<span class="cip">★ 10</span><span class="cip">★★ 20</span><span class="cip">★★★ 35</span><span class="cip yan">🚩</span>' }
  ];
  let fig = null, figRaf = 0;
  function figDur() { cancelAnimationFrame(figRaf); figRaf = 0; fig = null; }
  function figYeni(f) {
    f.S = YS.yeni(DEMO.rota(), { hedef: 0, ilkBekle: 900 }); f.fazT = 0; f.yak = 0; f.bitT = -1;
    f.Sh.kur(f.S, { mod: "bolum", no: 1, bolge: 0, rekorI: 0, hayalet: null, sonOlumI: -1 });
  }
  function figAdim(f, ms, simdi) {
    for (let k = Math.round(ms / YS.ADIM); k > 0; k--) {
      const S = f.S;
      if (S.faz === "bitti") { if (f.bitT < 0) f.bitT = 0; f.bitT += YS.ADIM; if (f.bitT > 1100) figYeni(f); continue; }
      if (S.faz === "yorunge") {
        f.fazT += YS.ADIM;
        if (f.cfg.n && f.yak >= f.cfg.n) { if (!f.cfg.yakit && f.fazT > 900) figYeni(f); }
        else if (f.cfg.hedef && f.fazT > 350 && DEMO.hedefte(S, f.cfg.hedef)) YS.komut(S, { t: "firlat" });
      }
      const o = YS.adim(f.S, YS.ADIM);
      for (let q = 0; q < o.length; q++) { f.Sh.olay(o[q], simdi); if (o[q].t === "otur") { f.yak++; f.fazT = 0; } }
    }
  }
  function figBaslat(i) {
    figDur();
    const cv = $("n-tuval"); if (!cv || !DEMO) return;
    const R = Ciz.olustur(cv), sec = { demo: true, sesli: false, buyut: 1.2 }, Sh = IC.sahneYeni(R, sec);
    const f = fig = { cfg: FIGUR[i], R, Sh, S: null, fazT: 0, yak: 0, bitT: -1, son: 0 };
    // küçük tuvalde hedef halkanın üst yayı kırpılmasın: ölçek, ilk iki gezegen + halka sığacak kadar kısılır
    const uydur = () => { if (!f.S) return; const l = f.S.Z.l, A = l[0], B = l[1]; if (!A || !B) return; const gerek = B.y + B.Rh + 3 - (A.y - A.ro - 4), taban = Math.min(R.w / 100, R.h / 100); sec.buyut = Math.max(.5, Math.min(1.2, R.h / (gerek * taban))); };
    const boyut = () => { const w = cv.clientWidth || 300, h = cv.clientHeight || 190; if (w !== R.w || h !== R.h) { R.boyut(w, h, Math.min(2, window.devicePixelRatio || 1)); uydur(); if (f.S) Sh.kamOtur(); } };
    boyut(); figYeni(f); uydur(); Sh.kamOtur();
    const ust = $("n-ust");
    const yaz = () => { if (!ust) return; if (f.cfg.yakit) { const g = f.S.Z.l[f.S.i], o = f.S.yakitDur ? 1 : Math.max(0, f.S.yakit / g.yakit); ust.innerHTML = '<span aria-hidden="true">⛽</span><span class="mbar"><i style="width:' + Math.round(o * 100) + "%" + (o < .25 ? ";background:var(--kotu)" : o < .5 ? ";background:var(--vurgu)" : "") + '"></i></span><span class="cip" title="auto">0 → 🚀</span>'; } else if (f.cfg.ust && !ust.firstChild) ust.innerHTML = f.cfg.ust(); };
    if (az()) {   // azaltılmış hareket: tek, durağan ama anlamlı kare (yıldız pencerenin içinde)
      let g = 0; while (!YS.pencerede(f.S) && g++ < 2000) YS.adim(f.S, YS.ADIM);
      if (f.cfg.yakit) { f.S.yakitDur = false; f.S.yakit = f.S.Z.l[0].yakit * .3; }
      Sh.ciz(0); yaz(); return;
    }
    const kare = ts => {
      if (fig !== f || !cv.isConnected) { if (fig === f) figDur(); return; }
      const dt = f.son ? Math.min(60, ts - f.son) : 16; f.son = ts;
      boyut(); if (!document.hidden) figAdim(f, dt, ts);
      Sh.ciz(ts); yaz();
      figRaf = requestAnimationFrame(kare);
    };
    figRaf = requestAnimationFrame(kare);
  }

  // ---------- Nasıl oynanır? ----------
  let nasilAktif = false, nasilKapanis = null;
  function nasil(adim, kapaninca) {
    adim = Math.max(0, Math.min(ADIM_SAYISI - 1, adim | 0)); nasilAktif = true; nasilKapanis = kapaninca || null;
    const n = ADIM_SAYISI, dg = [], son = adim === n - 1;
    for (let i = 0; i < n; i++) dg.push('<b class="' + (i < adim ? "g" : i === adim ? "s" : "") + '"></b>');
    IC.panel('<div class="nasil2"><div class="ad-sira"><span>' + esc(t("ogr.adim", { a: adim + 1, b: n })) + '</span><i class="noktalar" aria-hidden="true">' + dg.join("") + "</i></div>" +
      '<div class="resim" aria-hidden="true"><canvas id="n-tuval"></canvas><div class="ust-yazi" id="n-ust"></div></div><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + '</h2><p class="ad-metin">' + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '">' + YSDil.okGeri() + " " + esc(t("ogr.geri")) + "</button>" : "") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + esc(son ? t("ogr.bitir") : t("ogr.ileri") + " " + YSDil.okIleri()) + "</button></div>" +
      (son && DEMO ? '<button class="dugme ikinci kucuk" type="button" data-n="demo">🎬 ' + esc(t("ogr.izle")) + "</button>" : "") +
      '<button class="mini-atla" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button></div>", '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figBaslat(adim);
  }
  function nasilKapat() {
    figDur(); nasilAktif = false;
    const f = nasilKapanis; nasilKapanis = null;
    IC.panelKapat(); IC.ogrBitti();
    if (f) f();
  }
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || (!nasilAktif && !demoSon)) return;
    IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (nasilAktif) {
      if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis);
      else if (a === "bitir" || a === "atla") nasilKapat();
      else if (a === "demo") { const f = nasilKapanis; nasilKapanis = null; figDur(); nasilAktif = false; IC.ogrBitti(); demo(f); }
    } else if (demoSon) {
      const f = demoSon; demoSon = null;
      if (a === "dOyna") { IC.panelKapat(); IC.demoFaz(false); IC.bolumAc(IC.S().max, {}); }
      else if (a === "dTekrar") demo(f);
      else if (a === "dMenu") { IC.panelKapat(); IC.demoFaz(false); f(); }
    }
  });
  document.addEventListener("keydown", e => {
    if (nasilAktif) {
      const gec = e.key === "ArrowRight" || e.key === "ArrowLeft";
      if (e.key === "Escape") { nasilKapat(); e.preventDefault(); }
      else if (gec) {
        const ileri = (e.key === "ArrowRight") !== YSDil.rtl();
        const dugme = katman.querySelector(ileri ? '[data-n="ileri"]' : '[data-n="geri"]');
        if (dugme) { dugme.click(); e.preventDefault(); }
      }
    } else if (demoCalisiyor && e.key === "Escape") { demoBitir(true); e.preventDefault(); }
  });

  // ---------- Örnek oynama ----------
  let demoCalisiyor = false, demoRaf = 0, demoSon = null, demoDonus = null;
  function demoDur() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoCalisiyor = false; const k = $("demo-kap"); if (k) k.remove(); }
  function demo(donus) {
    if (!DEMO) { if (donus) donus(); return; }
    demoDur(); demoDonus = donus || null; demoSon = null; IC.panelKapat(); IC.audio();
    IC.demoFaz(true);
    const alan = $("alan"), k = document.createElement("div"); k.id = "demo-kap";
    k.innerHTML = '<canvas id="demo-tuval" aria-hidden="true"></canvas><div id="demo-ust"><span id="demo-et">🎬 ' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + " ⏭</button></div>" +
      '<div id="altyazi" role="status" aria-live="polite"></div><div id="parmak" aria-hidden="true">👆</div>';
    alan.appendChild(k);
    $("demo-atla").addEventListener("click", () => { IC.audio(); demoBitir(true); });
    const cv = $("demo-tuval"), R = Ciz.olustur(cv), Sh = IC.sahneYeni(R, { demo: true, sesli: true });
    const D = DEMO.yeni(), al = $("altyazi"), pr = $("parmak");
    const boyut = () => { const w = alan.clientWidth, h = alan.clientHeight; if (w !== R.w || h !== R.h) { R.boyut(w, h, Math.min(2, window.devicePixelRatio || 1)); Sh.seritH = 0; if (Sh.E && Sh.kam.sure === 0) Sh.kamOtur(); } };
    boyut(); Sh.kur(D.S, { mod: "bolum", no: 1, bolge: 0, rekorI: 0, hayalet: null, sonOlumI: -1 }); Sh.seritH = 76;
    demoCalisiyor = true;
    let onceki = 0, sonYazi = "", yakitD = -1;
    const kare = ts => {
      if (!demoCalisiyor) return;
      const dt = onceki ? Math.min(100, Math.max(0, ts - onceki)) : 16; onceki = ts;
      boyut(); Sh.seritH = (al.offsetHeight || 60) + 16;
      if (!document.hidden) {
        const o = DEMO.tik(D, Math.round(dt / YS.ADIM) * YS.ADIM);
        for (let q = 0; q < o.length; q++) {
          const e = o[q];
          if (e.t === "yeniden") { const u = Sh.olum; Sh.kur(D.S, { hayalet: u ? { i: u.i, px: u.px, py: u.py, vx: u.vx, vy: u.vy, uz: Math.max(u.enYakin + 14, 30), thBirak: u.thBirak, thKenar: u.thKenar, zamanHata: u.zamanHata } : null, sonOlumI: u ? u.i : -1 }); }
          else Sh.olay(e, ts);
        }
      }
      Sh.ciz(ts);
      { const S2 = D.S, g2 = S2.Z.l[S2.i], oran = !g2 || S2.yakitDur ? 1 : Math.max(0, Math.min(1, S2.yakit / g2.yakit)), yk = $("yakit"), y2 = Math.round(oran * 50);   // yakıt çubuğu demoda da canlı
        if (yk && y2 !== yakitD) { yakitD = y2; $("yakit-ic").style.width = (y2 * 2) + "%"; yk.setAttribute("aria-valuenow", y2 * 2); yk.classList.toggle("az", oran < .25); yk.classList.toggle("orta", oran < .5 && oran >= .25); } }
      if (D.yazi !== sonYazi) { sonYazi = D.yazi; al.textContent = t("demo." + D.yazi); }
      const bas = D.t - D.parmakT;
      if (bas >= 0 && bas < 520) { const u = D.S.ucus, p = u ? Sh.ekran(u.px, u.py) : Sh.ekran(YS.konum(D.S).x, YS.konum(D.S).y); pr.style.left = Math.round(p.x) + "px"; pr.style.top = Math.round(Math.min(p.y, al.offsetTop - 46)) + "px";  /* el imleci altyazı kutusunun üstüne binmesin */ if (!pr.classList.contains("goster")) { pr.classList.add("goster"); if (!az()) pr.classList.add("bas"); } }
      else pr.classList.remove("goster", "bas");
      if (D.bitti) { demoBitir(false); return; }
      demoRaf = requestAnimationFrame(kare);
    };
    demoRaf = requestAnimationFrame(kare);
  }
  function demoBitir(atlandi) {
    const donus = demoDonus; demoDur();
    if (atlandi) { IC.demoFaz(false); if (donus) donus(); else IC.menu(); return; }
    // bitti: "Şimdi sen oyna" / "Tekrar izle" / Menü (oyuncu kaydına yazılmaz, çekirdeğe olay gönderilmez)
    demoSon = donus || (() => IC.menu());
    IC.panel("<h2>🎬 " + esc(t("demo.baslik")) + "</h2><p>" + esc(t("demo.d9")) + '</p><button class="dugme" type="button" data-n="dOyna">▶ ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" type="button" data-n="dTekrar">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" type="button" data-n="dMenu">' + esc(t("sonuc.menu")) + "</button>", '[data-n="dOyna"]');
  }

  window.YSOG = { nasil, demo, dur: () => { figDur(); nasilAktif = false; demoDur(); demoSon = null; if (document.body.classList.contains("demoda")) IC.demoFaz(false); } };
})();
