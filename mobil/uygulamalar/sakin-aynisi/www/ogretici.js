"use strict";
// Sakın Aynısı · "Nasıl oynanır?" (4 adım, canlı mini figürler) ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosunu çizer).
// Bağlamsal balonlar ve "yeni kavram" kartları game.js içindedir. Burada oyuncu kaydına hiçbir şey yazılmaz, çekirdeğe olay gitmez.
(function () {
  const IC = window.SAIC, SA = window.SA, Ciz = window.SACiz, DEMO = window.SADEMO;
  if (!IC || !SA || !Ciz || !DEMO) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => SADil.t(k, p), esc = IC.esc;
  const katman = $("katman"), TH = DEMO.TAHTA;
  const az = () => IC.azHareket();
  let figNo = 0;

  // mini tahta: o = { sira, yasak:[..]|null (null: son taştan hesapla), parmak, kirmizi, gor (sıra numaraları), hata }
  function mb(o) {
    const sira = o.sira || [], son = sira.length ? sira[sira.length - 1] : -1; let h = ""; figNo++;
    for (let i = 0; i < TH.n; i++) {
      const top = sira.indexOf(i) >= 0;
      const yasak = !top && (o.yasak ? o.yasak.indexOf(i) >= 0 : son >= 0 && !SA.uyum(TH.tas[son], TH.tas[i], 0));
      const c = "mt" + (top ? " top" + (i === son ? " son" : "") : "") + (yasak ? " yasak" : "") + (o.gor ? " gor" : "") + (o.kirmizi === i ? " kirmizi" : "") + (o.hata === i ? " hata" : "");
      h += '<div class="' + c + '">' + Ciz.tasSvg(TH.tas[i], { id: "m" + figNo + "_" + i, renkKoru: IC.renkKoru(), kalin: IC.kalin() }) + '<span class="kat">' + (yasak ? '<i class="x">✕</i>' : "") + (top ? '<i class="no">' + (sira.indexOf(i) + 1) + "</i>" : "") + "</span>" +
        (o.parmak === i ? '<span class="parmak">👆</span>' : "") + "</div>";
    }
    return '<div class="mb" dir="ltr" style="--K:3">' + h + "</div>";
  }
  const say = n => '<div class="msay">' + esc(t("sayac", { a: n, b: TH.n })) + "</div>";
  const [A, B, C, D_, E, F] = [0, 1, 2, 3, 4, 5];
  // adım → kare listesi (2–4 kare döngü; az harekette tek kare)
  const FIG = [
    [() => say(0) + mb({ sira: [], parmak: A, yasak: [] }), () => say(1) + mb({ sira: [A], yasak: [] }), () => say(1) + mb({ sira: [A], parmak: B, yasak: [] }), () => say(2) + mb({ sira: [A, B], yasak: [] })],
    [() => mb({ sira: [A] }), () => mb({ sira: [A], parmak: C, kirmizi: C }), () => mb({ sira: [A] }), () => mb({ sira: [A], parmak: B })],
    [() => say(5) + mb({ sira: [A, B, E, C, D_] }), () => say(5) + mb({ sira: [A, B, E, C, D_], kirmizi: F })],
    [() => mb({ sira: [A, B], gor: true, yasak: [] }), () => mb({ sira: [A, B, F], gor: true, yasak: [] }), () => mb({ sira: [A, B, F, E, C], gor: true, yasak: [] }), () => mb({ sira: DEMO.IYI, gor: true, yasak: [] })]
  ];
  const TEK = [1, 0, 1, 3];   // az harekette gösterilen kare

  // ---------- Nasıl oynanır ----------
  let nasilAktif = false, nasilKapanis = null, figZ = 0;
  function figDur() { clearInterval(figZ); figZ = 0; }
  function figBaslat(adim) {
    figDur();
    const r = $("n-resim"); if (!r) return;
    const kareler = FIG[adim]; let k = az() ? TEK[adim] : 0;
    r.innerHTML = kareler[k]();
    if (az()) return;
    figZ = setInterval(() => { const e = $("n-resim"); if (!e || !nasilAktif) { figDur(); return; } k = (k + 1) % kareler.length; e.innerHTML = kareler[k](); }, 950);
  }
  function nasil(adim, kapaninca) {
    const n = FIG.length; adim = Math.max(0, Math.min(n - 1, adim | 0));
    nasilAktif = true; nasilKapanis = kapaninca || nasilKapanis;
    const son = adim === n - 1, noktalar = FIG.map((_, i) => (i === adim ? "●" : "○")).join("");
    IC.panel('<div class="ad-sira"><span>' + esc(t("ogr.adim", { a: adim + 1, b: n })) + '</span><i class="noktalar" aria-hidden="true">' + noktalar + "</i></div>" +
      '<div id="n-resim" class="resim" aria-hidden="true"></div><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + "</h2><p>" + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      (adim === 1 ? '<div class="renk-not"><span>' + esc(t("ogr.renk")) + '</span><button type="button" data-n="erisim" aria-label="' + esc(t("menu.erisim")) + '">♿</button></div>' : "") +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '">◀ ' + esc(t("ogr.geri")) + "</button>" : "<span></span>") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + esc(son ? t("ogr.bitir") : t("ogr.ileri") + " ▶") + "</button></div>" +
      (son ? "" : '<button class="mini-atla" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button>"), '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figBaslat(adim);
  }
  function nasilKapat(neden) {
    figDur(); nasilAktif = false;
    const f = nasilKapanis; nasilKapanis = null;
    IC.panelKapat(); IC.ogrBitti();
    if (f) f(neden);
  }
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || !nasilAktif) return;
    IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis);
    else if (a === "bitir" || a === "atla") nasilKapat(a);
    else if (a === "erisim") { try { SAIC.ac("ayarlar"); } catch (x) {} }
  });
  document.addEventListener("keydown", e => {
    if (nasilAktif) {
      if (e.key === "Escape") { nasilKapat(); e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const ileri = (e.key === "ArrowRight") !== SADil.rtl();
        const d = katman.querySelector(ileri ? '[data-n="ileri"]' : '[data-n="geri"]');
        if (d) { d.click(); e.preventDefault(); }
      }
    } else if (demoAcik && e.key === "Escape") { dur(); IC.demoFaz(false); IC.menu(); e.preventDefault(); }
  });

  // ---------- Örnek oynama ----------
  let demoAcik = false, demoRaf = 0, D = null, islenen = 0, sonHtml = "", sonYazi = "", sonBitti = null;
  function demoDur() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoAcik = false; const k = $("demo-kap"); if (k) k.remove(); }
  function dur() { figDur(); if (nasilAktif) { nasilAktif = false; nasilKapanis = null; } demoDur(); }
  function demo() {
    dur(); IC.audio(); IC.demoFaz(true);
    const k = document.createElement("div"); k.id = "demo-kap";
    k.innerHTML = '<div id="demo-say" aria-hidden="true"></div><div id="d-tahta" aria-hidden="true"></div><div id="altyazi" role="status" aria-live="polite"></div><div id="demo-dg"></div>';
    $("alan").appendChild(k);
    k.addEventListener("click", e => {
      const b = e.target.closest("[data-d]"); if (!b) return; IC.audio(); IC.SFX.tik();
      if (b.dataset.d === "oyna") { dur(); IC.demoFaz(false); IC.bolumAc(IC.S().max, {}); }
      else demo();
    });
    D = DEMO.yeni(); islenen = 0; sonHtml = ""; sonYazi = ""; sonBitti = null; demoAcik = true;
    let onceki = 0;
    const adim = ts => {
      if (!demoAcik) return;
      const dt = onceki ? Math.min(.1, Math.max(0, (ts - onceki) / 1000)) : 0; onceki = ts;
      if (!document.hidden) DEMO.tik(D, dt);
      demoCiz();
      if (D.bitti) { demoRaf = 0; return; }
      demoRaf = requestAnimationFrame(adim);
    };
    demoCiz();
    demoRaf = requestAnimationFrame(adim);
  }
  function demoCiz() {
    const kap = $("demo-kap"); if (!kap) return;
    const yanip = D.kalanTas >= 0 && (az() || Math.floor(D.t * 3) % 2 === 0) ? D.kalanTas : -1;
    const o = { sira: D.sira, yasak: D.yasak, parmak: D.parmak, kirmizi: yanip, gor: D.geri >= 0 || D.zincir, hata: D.geri >= 0 ? DEMO.KOTU[D.geri] : -1 };
    const imza = JSON.stringify(o);
    if (imza !== sonHtml) { sonHtml = imza; $("d-tahta").innerHTML = mb(o); $("demo-say").textContent = t("sayac", { a: D.sira.length, b: TH.n }); }
    if (D.yazi !== sonYazi) { sonYazi = D.yazi; $("altyazi").textContent = t("demo." + D.yazi); }
    while (islenen < D.kayit.length) {
      const e = D.kayit[islenen++];
      if (e.olay === "topla") IC.SFX.topla(e.k, e.n);
      else if (e.olay === "cikmaz") { IC.SFX.neredeyse(); const th = $("d-tahta"); if (!az()) { th.classList.remove("sars"); void th.offsetWidth; th.classList.add("sars"); } }
      else if (e.olay === "kazandi") IC.SFX.kazan();
    }
    if (sonBitti !== D.bitti) {   // aynı anda en çok 2 düğme
      sonBitti = D.bitti;
      $("demo-dg").innerHTML = (D.bitti ? '<button class="dugme ikinci" type="button" data-d="tekrar">↻ ' + esc(t("demo.tekrar")) + "</button>" : "") + '<button class="dugme" type="button" data-d="oyna">▶ ' + esc(t("demo.oyna")) + "</button>";
    }
  }
  window.SAOG = { nasil, demo, dur, acik: () => nasilAktif || demoAcik, FIG };
})();
