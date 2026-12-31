"use strict";
// Sıcak İz · "Nasıl oynanır?" (7 adım, canlı çizilmiş küçük ağ figürleri) ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosunu çizer).
// Yalnız menüden açılır (ilk açılış doğrudan bölüm 1'dir). Bağlamsal balonlar ve "yeni kavram" kartları game.js içindedir.
// Burada oyuncu kaydına hiçbir şey yazılmaz, çekirdeğe olay gönderilmez.
(function () {
  const IC = window.SIIC, SI = window.SI, Ciz = window.SICiz, DEMO = window.SIDEMO;
  if (!IC || !SI || !Ciz || !DEMO) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => SIDil.t(k, p), esc = IC.esc;
  const katman = $("katman");
  const az = () => IC.azHareket();
  const AG = DEMO.AG, U = DEMO.U, TUM = (1 << AG.n) - 1;

  // ---------- küçük ağ çizimi (oyundaki düğüm sınıflarıyla) ----------
  function yerlesim(W, H) {
    const pay = 26, ax = (W - 2 * pay) / 2, ay = (H - 2 * pay) / 2;
    return { dug: AG.dug.map(d => ({ x: Math.round(pay + d.x * ax), y: Math.round(pay + d.y * ay) })), r: Math.max(15, Math.min(22, Math.min(ax, ay) * .27)) };
  }
  // o: { acik: {v: d}, aday: maske, hazine: v, tek: v, dalga: {v, k}, iz: [düğüm…], oneri: v, parmak: {v, bas}, yol: [düğüm…] }
  function miniAg(o, W, H) {
    o = o || {}; const y = yerlesim(W, H), acik = o.acik || {}, aday = o.aday == null ? TUM : o.aday, b = 36, r2 = Math.round(y.r * 2);
    let s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true" focusable="false">';
    AG.kenar.forEach(k => { s += '<path class="ke" d="' + Ciz.kenarYolu(y, k[0], k[1]) + '"/>'; });
    if (o.yol && o.yol.length > 1) s += '<path class="adim-yol" d="' + Ciz.yolCizgi(y, o.yol) + '"/>';
    if (o.iz && o.iz.length > 1) s += '<path class="iz altin hazir" d="' + Ciz.yolCizgi(y, o.iz) + '"/>';
    if (o.dalga) SI.halka(U, o.dalga.v, o.dalga.k).forEach(u => { s += '<circle class="hk h0" cx="' + y.dug[u].x + '" cy="' + y.dug[u].y + '" r="' + (y.r + 6) + '"/>'; });
    s += "</svg>";
    for (let v = 0; v < AG.n; v++) {
      const c = ["dg"]; let yazi = "";
      if (acik[v] != null) { c.push("acik", Ciz.uzaklikSinif(acik[v])); yazi = String(acik[v]); }
      else c.push((aday >> v) & 1 ? "aday" : "soluk");
      if (o.hazine === v) { c.push("hazine"); yazi = "💎"; }
      if (o.tek === v && acik[v] == null) c.push("tek");
      if (o.oneri === v) c.push("ipucu");
      if (o.parmak && o.parmak.v === v && o.parmak.bas && acik[v] == null) c.push("basili");
      s += '<span class="' + c.join(" ") + '" style="left:' + (y.dug[v].x - b / 2) + "px;top:" + (y.dug[v].y - b / 2) + "px;width:" + b + "px;height:" + b + "px;--r:" + r2 + 'px"><span class="dd"><b>' + yazi + '</b></span><i class="rz">' + (o.oneri === v ? "🧭" : "") + "</i></span>";
    }
    if (o.parmak && o.parmakIc) s += '<span class="pr' + (o.parmak.bas ? " bas" : "") + '" style="left:' + y.dug[o.parmak.v].x + "px;top:" + y.dug[o.parmak.v].y + 'px">👆</span>';
    return '<div class="mini-ag" dir="ltr" style="width:' + W + "px;height:" + H + 'px">' + s + "</div>";
  }
  const sinif = (S, v, d) => { let m = 0; for (let h = 0; h < AG.n; h++) if ((S >> h & 1) && U[v][h] === d) m |= 1 << h; return m; };
  const A1 = sinif(TUM, 4, U[4][DEMO.HAZINE]), A2 = sinif(A1, 5, U[5][DEMO.HAZINE]);
  const IZ = SI.yolBul(AG, 4, 5).concat(SI.yolBul(AG, 5, DEMO.HAZINE).slice(1));
  const alt = h => '<div class="fig-alt">' + h + "</div>";
  const cip = m => '<span class="cip">' + esc(m) + "</span>";

  // ---------- 7 adımlık figür kareleri (her adım: kare dizisi, aralık ms) ----------
  function kareler(i) {
    const W = 190, H = 170, p = (v, bas) => ({ v, bas, }), f = o => miniAg(Object.assign({ parmakIc: true }, o), W, H);
    switch (i) {
      case 0: return { ms: 1100, k: [f({}) + alt("❓"), f({ hazine: DEMO.HAZINE }) + alt("💎")] };
      case 1: return { ms: 1100, k: [f({ parmak: p(4) }) + alt(""), f({ parmak: p(4, true), acik: { 4: 2 } }) + alt(cip(t("oyun.adim", { n: 2 }))), f({ parmak: p(2, true), acik: { 4: 2, 2: 0 }, hazine: 2 }) + alt(cip("0 = 💎"))] };
      case 2: { const yol = SI.yolBul(AG, 4, DEMO.HAZINE); return { ms: 1000, k: [f({ acik: { 4: 2 } }) + alt(cip("0")), f({ acik: { 4: 2 }, yol: yol.slice(0, 2) }) + alt(cip("1")), f({ acik: { 4: 2 }, yol }) + alt(cip("1 → 2"))] }; }
      case 3: return { ms: 1300, k: [f({ acik: { 4: 2 } }) + alt(cip(t("oyun.adim", { n: 2 }))), f({ acik: { 4: 2 }, aday: A1, dalga: { v: 4, k: 2 } }) + alt(cip(t("oyun.adayKaldi", { n: SI.bitSay(A1) })))] };
      case 4: return { ms: 1300, k: [f({ acik: { 4: 2 }, aday: A1, parmak: p(5) }) + alt(cip(String(SI.bitSay(A1)))), f({ acik: { 4: 2, 5: 1 }, aday: A2, tek: DEMO.HAZINE, parmak: p(5, true) }) + alt(cip(SI.bitSay(A1) + " → " + SI.bitSay(A2)))] };
      case 5: return { ms: 1200, k: [
        f({ acik: { 4: 2, 5: 1 }, aday: A2, tek: DEMO.HAZINE }) + alt("<span>●○○</span><span>🎯 " + DEMO.HEDEF + "</span>"),
        f({ acik: { 4: 2, 5: 1, 2: 0 }, aday: A2, hazine: 2, iz: IZ }) + alt('<span>○○○</span><span>🎯 ' + DEMO.HEDEF + '</span><span class="yz">★★★</span>')] };
      default: {
        const kayit = { u: 1, s: "k", y: 3, dr: [{ t: [0, 0, 0], d: [2, 1, 0], a: [3, 1, 1], h: 0, D: 3, hak: 3, n: 10 }, { t: [0, 0, 0], d: [3, 1, 0], a: [4, 1, 1], h: 0, D: 3, hak: 3, n: 14 }, { t: [0, 0, 0], d: [2, 2, 0], a: [5, 1, 1], h: 0, D: 3, hak: 3, n: 17 }] };
        return { ms: 1000, k: ['<pre class="paylasim" dir="ltr">' + esc(SI.paylasimMetni(kayit, "📅", t("ad"), 0)) + "</pre>"] };
      }
    }
  }

  // ---------- Nasıl oynanır? ----------
  const ADIM = 7;
  let nasilAktif = false, figZ = 0, nasilKapanis = null;
  function figDur() { clearInterval(figZ); figZ = 0; }
  function figBaslat(i) {
    figDur();
    const o = kareler(i), el = $("n-resim"); if (!el) return;
    let k = 0; const goster = () => { el.innerHTML = o.k[k]; };
    if (az()) { k = o.k.length - 1; goster(); return; }   // azaltılmış hareket: durağan son kare
    goster();
    if (o.k.length > 1) figZ = setInterval(() => { if (!$("n-resim")) { figDur(); return; } k = (k + 1) % o.k.length; goster(); }, o.ms);
  }
  function nasil(adim, kapaninca) {
    adim = Math.max(0, Math.min(ADIM - 1, adim | 0)); nasilAktif = true; nasilKapanis = kapaninca || null;
    const dg = [];
    for (let i = 0; i < ADIM; i++) dg.push('<b class="' + (i < adim ? "g" : i === adim ? "s" : "") + '"></b>');
    const son = adim === ADIM - 1;
    IC.panel('<div class="nasil2"><div class="ad-sira"><span>' + esc(t("ogr.adim", { a: adim + 1, b: ADIM })) + '</span><i class="noktalar" aria-hidden="true">' + dg.join("") + "</i></div>" +
      '<div id="n-resim" class="resim" aria-hidden="true"></div><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + '</h2><p class="ad-metin">' + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '"><span><span class="ok" aria-hidden="true">◀</span> ' + esc(t("ogr.geri")) + "</span></button>" : "") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + (son ? esc(t("ogr.bitir")) : "<span>" + esc(t("ogr.ileri")) + ' <span class="ok" aria-hidden="true">▶</span></span>') + "</button></div>" +
      (son ? '<button class="dugme ikinci kucuk" type="button" data-n="demo">🎬 ' + esc(t("menu.demo")) + "</button>" : "") +
      (son ? "" : '<button class="mini-atla" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button>") + "</div>", '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figBaslat(adim);
  }
  function nasilKapat(basla) {
    figDur(); nasilAktif = false;
    const f = nasilKapanis; nasilKapanis = null;
    IC.panelKapat(); IC.ogrBitti();
    if (basla) IC.bolumAc(IC.S().max, {}); else if (f) f();
  }
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || !nasilAktif && !demoSon) return;
    IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (nasilAktif) {
      if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis);
      else if (a === "bitir") nasilKapat(true);
      else if (a === "atla") nasilKapat(false);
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
      if (e.key === "Escape") { nasilKapat(false); e.preventDefault(); }
      else if (gec) {
        const ileri = (e.key === "ArrowRight") !== SIDil.rtl();
        const dugme = katman.querySelector(ileri ? '[data-n="ileri"]' : '[data-n="geri"]');
        if (dugme) { dugme.click(); e.preventDefault(); }
      }
    } else if (demoCalisiyor && e.key === "Escape") { demoBitir(true); e.preventDefault(); }
  });

  // ---------- Örnek oynama ----------
  let demoCalisiyor = false, demoRaf = 0, demoSon = null, demoDonus = null, D = null, sonImza = "", sonYazi = "", sonAcik = 0, boy = { W: 280, H: 260 };
  function demoDur() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoCalisiyor = false; const k = $("demo-kap"); if (k) k.remove(); }
  function demoBoyutla() {   // ekran dönünce / yeniden boyutlanınca sahne yeniden ölçülür
    const kt = $("demo-tahta"); if (!kt) return;
    const W = Math.max(200, Math.min(340, kt.clientWidth - 16)), H = Math.max(120, Math.min(320, kt.clientHeight - 8));
    boy = { W, H }; $("demo-sahne").style.width = W + "px"; $("demo-sahne").style.height = H + "px"; sonImza = "";
  }
  window.addEventListener("resize", () => { if (demoCalisiyor) demoBoyutla(); });
  function demo(donus) {
    demoDur(); demoDonus = donus || null; demoSon = null; IC.panelKapat(); IC.audio();
    IC.demoFaz(true);
    const k = document.createElement("div"); k.id = "demo-kap";
    k.innerHTML = '<div id="demo-ust"><span id="demo-et">' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + " ⏭</button></div>" +
      '<div id="demo-hud" aria-hidden="true"><span><b id="d-hak">●●●</b></span><span>🎯 <b>' + DEMO.HEDEF + '</b></span><span>◎ <b id="d-aday">9</b></span><span><b id="d-yildiz"></b></span></div>' +
      '<div id="demo-tahta"><div id="demo-sahne" class="mini-ag" dir="ltr"><div id="demo-ag"></div><span id="demo-parmak" class="pr gizli" aria-hidden="true">👆</span></div></div>' +
      '<div id="demo-alt"><div id="altyazi" role="status" aria-live="polite"></div></div>';
    $("alan").appendChild(k);
    $("demo-atla").addEventListener("click", () => { IC.audio(); demoBitir(true); });
    demoBoyutla();
    D = DEMO.yeni(); sonImza = ""; sonYazi = ""; sonAcik = 0; demoCalisiyor = true;
    let onceki = performance.now();
    const adim = ts => {
      if (!demoCalisiyor) return;
      const dt = Math.min(.1, Math.max(0, (ts - onceki) / 1000)); onceki = ts;
      if (!document.hidden) DEMO.tik(D, dt);   // sekme gizlenince durur
      demoCiz();
      if (D.bitti) { demoBitir(false); return; }
      demoRaf = requestAnimationFrame(adim);
    };
    demoRaf = requestAnimationFrame(adim);
  }
  function demoCiz() {
    if (!$("demo-kap")) return;
    const acik = {}; D.acik.forEach(a => { acik[a.v] = a.d; });
    const o = { acik, aday: D.aday, hazine: D.hazineAcik ? DEMO.HAZINE : -1, tek: D.tek, dalga: D.dalga, iz: D.iz ? IZ : null, oneri: D.oneri, parmak: D.parmak };
    const imza = JSON.stringify([acik, D.aday, o.hazine, D.tek, D.dalga, D.iz, D.oneri, D.parmak && D.parmak.bas && D.parmak.v]);
    if (imza !== sonImza) { sonImza = imza; $("demo-ag").innerHTML = miniAg(o, boy.W, boy.H); }
    const p = $("demo-parmak");
    if (D.parmak) { const y = yerlesim(boy.W, boy.H).dug[D.parmak.v]; p.style.left = y.x + "px"; p.style.top = y.y + "px"; p.classList.remove("gizli"); p.classList.toggle("bas", !!D.parmak.bas); } else p.classList.add("gizli");
    if (D.acik.length !== sonAcik) { sonAcik = D.acik.length; const a = D.acik[sonAcik - 1]; if (a) { if (a.d === 0) IC.SFX.bulundu(); else IC.SFX.ping(a.d); } }
    $("d-hak").textContent = "●".repeat(D.kalan) + "○".repeat(DEMO.HAK - D.kalan);
    $("d-aday").textContent = SI.bitSay(D.aday);
    $("d-yildiz").textContent = D.yildiz ? "★".repeat(D.yildiz) + "☆".repeat(3 - D.yildiz) : "";
    if (D.yazi !== sonYazi) { sonYazi = D.yazi; $("altyazi").textContent = t("demo." + D.yazi); }
  }
  function demoBitir(atlandi) {
    const donus = demoDonus; demoDur();
    if (atlandi) { IC.demoFaz(false); if (donus) donus(); return; }
    demoSon = donus || (() => IC.menu());
    IC.panel("<h2>" + esc(t("demo.baslik")) + "</h2><p>" + esc(t("demo.d9")) + '</p><button class="dugme" type="button" data-n="dOyna">▶ ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" type="button" data-n="dTekrar">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" type="button" data-n="dMenu">' + esc(t("sonuc.menu")) + "</button>", '[data-n="dOyna"]');
  }

  window.SIOG = { nasil, demo, miniAg, dur: () => { figDur(); nasilAktif = false; demoDur(); demoSon = null; if (document.body.classList.contains("demoda")) IC.demoFaz(false); } };
})();
