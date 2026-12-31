"use strict";
// Hangi Torba · "Nasıl oynanır" (8 adım, canlı figürlü) + örnek oynama oynatıcısı (senaryo demo.js içinde, SAF).
// İkisi de YALNIZ menüden açılır; oyuncu kaydına yazmaz, çekirdeğe olay göndermez. Dışa açılan: window.HTOG = { nasil, demo, dur }.
(function () {
  const IC = window.HTIC, Ciz = window.HTCiz, DM = window.HTDEMO;
  if (!IC || !Ciz) return;
  const t = (k, p) => IC.t(k, p), esc = IC.esc;
  const ADIM = 8;
  let kareZ = 0, tusDinle = null, demoRaf = 0, demoEl = null, demoTus = null;

  // ---------- figür parçaları (gerçek oyun bileşenleri, küçük ölçek) ----------
  const bo = soluk => ({ renkKoru: IC.renkKoru(), soluk: !!soluk });
  function torba(tb, i, yz, sinif) {
    let h = Ciz.torbaHtml(tb, i, { renkKoru: IC.renkKoru(), etiketsiz: true });
    if (yz != null) h = h.replace('class="guven-ic"', 'class="guven-ic" style="width:' + yz + '%"').replace('class="guven-yuzde" aria-hidden="true">', 'class="guven-yuzde" aria-hidden="true">' + yz + "%");
    if (sinif) h = h.replace('class="torba mini"', 'class="torba mini ' + sinif + '"');
    return h;
  }
  const torbalar = (l, yz, sinif) => '<div class="tkap" data-c="' + (yz ? 2 : 0) + '" style="--T:' + l.length + '">' + l.map((tb, i) => torba(tb, i, yz ? yz[i] : null, sinif && sinif[i])).join("") + "</div>";
  // şerit: n bilye; sondan `soluk` tanesi soluk; bayrak/isaret 1-tabanlı bilye sırası (0 = yok)
  function serit(dizi, n, o) {
    o = o || {};
    let b = "", u = "", a = "";
    for (let i = 0; i < n; i++) {
      b += Ciz.bilyeHtml(dizi[i], bo(i >= n - (o.soluk || 0)));
      u += "<i>" + (o.bayrak === i + 1 ? Ciz.bayrakSvg({ altin: !!o.altin }) : "") + "</i>";
      a += "<i>" + (o.isaret === i + 1 ? Ciz.isaretSvg({ altin: !!o.altin }) : "") + "</i>";
    }
    return '<div class="nserit-kap">' + (o.bayrak || o.isaret ? '<div class="nbayrak">' + u + '</div><div class="nbayrak">' + a + "</div>" : "") + '<div class="nserit">' + b + "</div></div>";
  }
  const gizli = acik => '<div class="gizli-t' + (acik != null ? " acik" : "") + '">' + (acik != null ? acik : "?") + "</div>";
  const bar = (n, ust, x) => '<div class="bar"><i style="width:' + Math.round(100 * n / ust) + '%"></i><b>' + esc(x) + "</b></div>";
  // yüzde işareti dile göre (tr: %66, zh/ja/ko/en: 66%, fr: 66 %); Arapçada sayı solda-sağa izole
  function yuzdeYaz(n) {
    const k = (window.HTDil && HTDil.kod && HTDil.kod()) || "tr";
    if (k === "ar") return '<bdi dir="ltr">' + n + "%</bdi>";
    try { return esc(new Intl.NumberFormat(k, { style: "percent" }).format(n / 100)); } catch (e) { return n + "%"; }
  }
  const A = [[8, 2], [2, 8]], B = [[8, 2], [4, 6]], KIRMIZI = [0, 0, 0, 0, 0];

  function kareler(i) {
    if (i === 0) return { ms: 900, k: [0, 1, 2].map(n => gizli() + serit(KIRMIZI, n) + torbalar(A)) };
    if (i === 1) return { ms: 1100, buyuk: true, k: ["", "v0", "v1"].map(v => torbalar([[8, 2]], null, [v])) };
    if (i === 2) return { ms: 1100, k: [[50, 50], [80, 20], [94, 6]].map((yz, n) => serit(KIRMIZI, n) + torbalar(A, yz, yz[0] >= 90 ? ["esik"] : null)) };
    if (i === 3) return { ms: 1000, k: [gizli() + torbalar(A, [94, 6], ["esik"]), gizli() + torbalar(A, [94, 6], ["esik parmakli"]), gizli(1) + torbalar(A, [94, 6], ["dogru", "soluk"])] };
    if (i === 4) return { ms: 1200, k: [[2, 100], [3, 86], [5, 66]].map(([n, oran]) => serit(KIRMIZI, 5, { bayrak: 2, isaret: n, altin: n === 2 }) + '<div class="sat"><span class="ncip' + (n === 2 ? " yan" : "") + '">' + yuzdeYaz(oran) + "</span></div>") };
    if (i === 5) return { ms: 1200, k: [
      serit([0, 0], 2) + torbalar(B, [80, 20]) + '<div class="can-e">♥♥♥</div>',
      serit([0, 0], 2) + torbalar(B, [80, 20], ["parmakli"]) + '<div class="can-e">♥♥♥</div>',
      '<div class="sat"><span class="buyuk-e">⚠</span>' + gizli(2) + "</div>" + torbalar(B, [80, 20], ["yanlis", "dogru"]) + '<div class="can-e">♥♥♡</div>'] };
    if (i === 6) return { ms: 800, k: [0, 2, 4, 6].map(n => bar(n, 8, n ? t("oyun.seriX", { n: window.HT.carpan(n, 5) }) : "")).map(h => h + '<div class="sat"><span class="buyuk-e">★★★</span><span class="nbayrak-b">' + Ciz.bayrakSvg({ altin: true }).replace("<svg ", '<svg width="34" height="34" ') + '</span><span class="buyuk-e">🔍</span></div>') };
    return { ms: 1400, k: ['<div class="sat"><span class="ncip yan">📅 ' + esc(t("menu.gunluk")) + '</span><span class="ncip">🗺️ 120</span></div><div class="sat"><span class="ncip">↩ ' + esc(t("oyun.iadeli")) + "</span></div>",
      '<div class="sat"><span class="ncip yan">📅 ' + esc(t("menu.gunluk")) + '</span><span class="ncip">🗺️ 120</span></div><div class="sat"><span class="ncip yan">⛔ ' + esc(t("oyun.iadesiz")) + "</span></div>"] };
  }

  function temizle() {
    clearInterval(kareZ); kareZ = 0;
    if (tusDinle) { document.removeEventListener("keydown", tusDinle, true); tusDinle = null; }
  }
  // ---------- Nasıl oynanır ----------
  function nasil(adim, kapaninca) {
    temizle();
    const i = Math.max(0, Math.min(ADIM - 1, Math.floor(Number(adim)) || 0)), son = i === ADIM - 1, kr = kareler(i);
    const noktalar = Array.from({ length: ADIM }, (_, j) => '<b class="' + (j < i ? "g" : j === i ? "s" : "") + '"></b>').join("");
    const p = IC.panel('<div class="ad-sira"><span>' + esc(t("ogr.adim", { a: i + 1, b: ADIM })) + '</span><i class="noktalar" aria-hidden="true">' + noktalar + "</i></div>" +
      "<h2>" + esc(t("ogr.s." + i + ".b")) + "</h2>" +
      '<div class="resim' + (kr.buyuk ? " buyuk" : "") + '" id="n-resim" aria-hidden="true"></div>' +
      '<p class="ad-metin">' + esc(t("ogr.s." + i + ".m")) + "</p>" +
      '<div class="sira2">' + (i > 0 ? '<button class="dugme ikinci kucuk" data-n="geri" type="button">' + (document.documentElement.dir === "rtl" ? "▶ " : "◀ ") + esc(t("ogr.geri")) + "</button>" : "") +
      '<button class="dugme kucuk" data-n="ileri" type="button">' + "<span>" + esc(son ? t("ogr.bitir") : t("ogr.ileri")) + ' <span class="ok-i" aria-hidden="true">▶</span></span></button></div>' +
      (son ? '<button class="dugme ikinci kucuk" data-n="demo" type="button">🎬 ' + esc(t("menu.demo")) + "</button>" : "") +
      '<button class="mini-atla" data-n="atla" type="button">' + esc(t("ogr.atla")) + "</button>", '[data-n="ileri"]');
    const resim = p.querySelector("#n-resim");
    let k = IC.azHareket() ? kr.k.length - 1 : 0;
    resim.innerHTML = kr.k[k];
    if (!IC.azHareket() && kr.k.length > 1) kareZ = setInterval(() => { k = (k + 1) % kr.k.length; resim.innerHTML = kr.k[k]; }, kr.ms);
    const kapat = () => { temizle(); if (typeof kapaninca === "function") kapaninca(); else IC.menu(); };
    const git = a => {
      if (a === "geri") nasil(i - 1, kapaninca);
      else if (a === "ileri") { if (son) { temizle(); IC.ogrBitti(); IC.bolumAc(IC.S().max, {}); } else nasil(i + 1, kapaninca); }
      else if (a === "demo") { temizle(); demo(kapaninca); }
      else if (a === "atla") kapat();
    };
    p.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) { IC.audio(); IC.SFX.tik(); git(b.dataset.n); } });
    tusDinle = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapat(); }
      else if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) { e.preventDefault(); git("ileri"); }
      else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) { e.preventDefault(); if (i > 0) git("geri"); }
    };
    document.addEventListener("keydown", tusDinle, true);
  }

  // ---------- Örnek oynama ----------
  function demoBitir() {
    cancelAnimationFrame(demoRaf); demoRaf = 0;
    if (demoTus) { document.removeEventListener("keydown", demoTus, true); demoTus = null; }
    if (demoEl) { demoEl.remove(); demoEl = null; }
  }
  function demo(donus) {
    temizle(); demoBitir();
    if (!DM) { if (typeof donus === "function") donus(); return; }
    IC.panelKapat(); IC.demoFaz(true);
    const alan = document.getElementById("alan");
    demoEl = document.createElement("div"); demoEl.id = "demo-kap";
    demoEl.innerHTML = '<div id="demo-ust"><span id="demo-et">🎬 ' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + " ⏭</button></div>" +
      '<div id="demo-hud"><span>' + esc(t("hud.puan")) + ' <b id="d-puan">0</b></span><span>' + esc(t("hud.seri")) + ' <b id="d-seri">0</b></span><span id="d-can">♥♥♥</span></div>' +
      '<div class="d-oyun" id="d-oyun" aria-hidden="true"></div>' +
      '<div id="demo-alt"><p id="altyazi" aria-live="polite"></p></div><span id="parmak" aria-hidden="true">👆</span>';
    alan.appendChild(demoEl);
    const oyun = demoEl.querySelector("#d-oyun"), yazi = demoEl.querySelector("#altyazi"), parmak = demoEl.querySelector("#parmak");
    const D = DM.yeni(); let onceki = null, sonHtml = "", sonYazi = "", sonE = 0, sonCekilen = 0, sonSoru = 1;
    const t0 = performance.now();
    const son = neden => {
      demoBitir(); IC.demoFaz(false);
      if (neden !== "bitti") { if (typeof donus === "function") donus(); else IC.menu(); return; }
      const p = IC.panel("<h2>" + esc(t("demo.baslik")) + "</h2>" + '<p class="ad-metin" style="text-align:center">' + esc(t("demo.d11")) + "</p>" +
        '<button class="dugme" data-d="oyna" type="button">▶ ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" data-d="tekrar" type="button">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" data-d="menu" type="button">' + esc(t("sonuc.menu")) + "</button>", '[data-d="oyna"]');
      p.addEventListener("click", e => {
        const b = e.target.closest("[data-d]"); if (!b) return; IC.audio(); IC.SFX.tik();
        if (b.dataset.d === "oyna") IC.bolumAc(IC.S().max, {}); else if (b.dataset.d === "tekrar") demo(donus); else if (typeof donus === "function") donus(); else IC.menu();
      });
    };
    function ciz() {
      const q = D.soru === 1 ? DM.D1 : DM.D2, n = D.cekilen + D.soluk;
      const sinif = q.torbalar.map((_, i) => {
        let s = "";
        if (D.acik) s = i === q.gizli ? "dogru" : (D._e >= D.soru && i === 0 ? "yanlis" : "soluk");
        else if (D.vurgu === i) s = "v";
        if (D.cubuk && D.cubuk[i] >= 90) s += " esik";
        return s;
      });
      const h = gizli(D.acik ? q.gizli + 1 : null) + torbalar(q.torbalar, D.cubuk, sinif) + serit(q.dizi, n, { soluk: D.soluk, bayrak: D.bayrak, isaret: D.isaret, altin: D.soru === 1 });
      if (h !== sonHtml) { oyun.innerHTML = h; sonHtml = h; }
      if (D.yazi !== sonYazi) { yazi.textContent = t("demo." + D.yazi); sonYazi = D.yazi; }
      demoEl.classList.toggle("solma", !!D.gecis); demoEl.classList.toggle("sars", !!D.sars && !IC.azHareket());
      demoEl.querySelector("#d-puan").textContent = D.puan; demoEl.querySelector("#d-seri").textContent = D.seri;
      demoEl.querySelector("#d-can").textContent = "♥".repeat(D.can) + "♡".repeat(3 - D.can);
      if (D.parmak) {
        const hedef = oyun.querySelectorAll(".torba")[D.parmak.torba];
        if (hedef) { const a = hedef.getBoundingClientRect(), kb = demoEl.getBoundingClientRect(); parmak.style.transform = "translate(" + Math.round(a.left - kb.left + a.width / 2) + "px," + Math.round(a.top - kb.top + a.height * .62) + "px)"; }
        parmak.classList.add("goster"); parmak.classList.toggle("bas", !!D.parmak.bas);
      } else parmak.classList.remove("goster", "bas");
      // sesler (tek seferlik olaylar)
      if (D.soru !== sonSoru) { sonSoru = D.soru; sonCekilen = 0; }
      if (D.cekilen > sonCekilen) { sonCekilen = D.cekilen; IC.SFX.gerilim(D.cekilen - 1); }
      if (D._e !== sonE) { sonE = D._e; if (D._e === 1) { IC.SFX.dogru(1); IC.SFX.parilti(); } else { IC.SFX.yanlis(); IC.titre([60, 40, 60]); } }
    }
    function kare() {
      demoRaf = requestAnimationFrame(kare);
      if (document.hidden) { onceki = null; return; }
      const simdi = Math.floor(performance.now() - t0);
      if (onceki == null) { onceki = simdi; ciz(); return; }
      const dt = Math.min(250, simdi - onceki); onceki = simdi;
      if (dt > 0) { DM.tik(D, dt); ciz(); }
      if (D.bitti) son("bitti");
    }
    demoEl.querySelector("#demo-atla").addEventListener("click", () => { IC.audio(); son("atla"); });
    demoTus = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); son("atla"); } };
    document.addEventListener("keydown", demoTus, true);
    ciz();
    demoRaf = requestAnimationFrame(kare);
    if (window.HTIC._test) window.HTIC._test.demo = { D: () => D, ilerlet: ms => { DM.tik(D, ms); ciz(); if (D.bitti) son("bitti"); } };
  }
  function dur() { temizle(); if (demoEl) { demoBitir(); IC.demoFaz(false); } }

  window.HTOG = { nasil, demo, dur, kareler, ADIM };
})();
