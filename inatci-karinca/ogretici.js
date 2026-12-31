"use strict";
// İnatçı Karınca · "Nasıl oynanır?" (7 adım, canlı çizilmiş küçük tahtalar) ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosunu çizer).
// Bağlamsal balonlar ve tanıtımlar game.js içindedir. Burada oyuncu kaydına hiçbir şey yazılmaz (yalnız ogr=1 bayrağı game.js'te).
(function () {
  const IC = window.IKIC, IK = window.IK, Ciz = window.IKCiz, DEMO = window.IKDEMO;
  if (!IC || !IK || !Ciz) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => IKDil.t(k, p), esc = IC.esc;
  const katman = $("katman");
  const az = () => IC.azHareket();
  const harita = (w, h, z, a, s, k) => ({ w, h, z: z || new Array(w * h).fill(0), a, s, k: k || [], y: [] });

  // ---------- küçük tahta ----------
  // o: { tas, yol, esit, t (karınca konumu 0–1 | null), kadar, parmak:{c,bas}, kz:[kırmızı hücreler], soluk:[[yol],…], mt }
  function mini(H, o) {
    o = o || {};
    const tas = o.tas || [], r = IK.yolBul(H, tas), yol = o.yol || (r ? r.yol : []), esit = o.esit ? (r ? r.esit : []) : [], yak = IK.yakinlar(H, yol);
    let h = "";
    for (let c = 0; c < H.w * H.h; c++) {
      const x = c % H.w, y = Math.floor(c / H.w), z = H.z[c];
      let g = "";
      if (z === 1) g = IC.glif("kaya"); else if (z === 2) g = IC.glif("camur"); else if (z >= 3) g = IC.glif("tekyon", { yon: z - 3 });
      if (c === H.s) g = IC.glif("seker");
      if (H.k.indexOf(c) >= 0) g = IC.glif("kirinti", { durum: yol.indexOf(c) >= 0 ? "yolda" : (yak.indexOf(c) >= 0 && o.yakin !== false ? "yakin" : "bos") });
      if (tas.indexOf(c) >= 0) g += IC.glif("tas", { durum: "normal" });
      h += '<div class="hc' + ((x + y) % 2 ? " b2" : "") + ((o.kz || []).indexOf(c) >= 0 ? " kz" : "") + '">' + g +
        (o.parmak && o.parmak.c === c ? '<span class="pr' + (o.parmak.bas ? " bas" : "") + '">👆</span>' : "") + "</div>";
    }
    let ust = "";
    (o.soluk || []).forEach(p => { ust += Ciz.yolSvg(p, H.w, H.h, { soluk: true, karinca: false }); });
    if (yol.length && o.yolCiz !== false) ust += Ciz.yolSvg(yol, H.w, H.h, { kadar: o.kadar, esit: esit, t: o.t == null ? 0 : o.t, karinca: o.karinca !== false });
    return '<div class="mb" dir="ltr" style="grid-template-columns:repeat(' + H.w + ',var(--mt))">' + h + ust + "</div>";
  }
  const pulSira = (par, hak, dolu) => { let h = ""; for (let i = 0; i < hak; i++) h += '<span class="pul">' + IC.glif("pul", { kademe: i < par ? "altin" : "gri", dolu: i < dolu }) + "</span>"; return '<div class="pulsira">' + h + "</div>"; };

  // ---------- 7 adımlık figür kareleri ----------
  function kareler(i) {
    const D1 = DEMO.D1.H;
    switch (i) {
      case 0: {
        const H = harita(4, 4, [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 12, 3, []), n = IK.yolBul(H, []).yol.length, k = [];
        for (let j = 2; j <= n - 1; j++) k.push(mini(H, { kadar: j, karinca: true }));
        for (let j = 0; j <= 6; j++) k.push(mini(H, { t: j / 6 }));
        return { ms: 260, k };
      }
      case 1: {
        const H = harita(3, 3, null, 6, 2, []), A = [6, 3, 0, 1, 2], B = [6, 7, 8, 5, 2];
        const pus = y => '<div class="buyuk-e" style="width:56px;height:56px;margin:0 auto">' + IC.glif("pusula", { yanan: y }) + "</div>";
        return { ms: 800, k: [mini(H, { soluk: [A, B], yolCiz: false }) + pus(-1), mini(H, { soluk: [A, B], yolCiz: false }) + pus(0), mini(H, { soluk: [B], yol: A, esit: true }) + pus(1), mini(H, { yol: A, esit: true }) + pus(0)] };
      }
      case 2: {
        const H = harita(4, 4, null, 12, 3, []);
        return { ms: 900, k: [mini(H, { parmak: { c: 8 } }), mini(H, { parmak: { c: 8, bas: true }, tas: [8] }), mini(H, { tas: [8] }), mini(H, { tas: [8], t: .5 })] };
      }
      case 3: return { ms: 1300, k: [mini(D1, { tas: [] }), mini(D1, { tas: [20] }), mini(D1, { tas: [] }), mini(D1, { tas: [6], t: .5 })] };
      case 4: {
        const H = harita(3, 3, [0, 0, 0, 0, 1, 0, 0, 0, 0], 6, 2, []);
        return { ms: 1100, k: [pulSira(1, 3, 0) + mini(H, {}), pulSira(1, 3, 1) + mini(H, { tas: [3] }), pulSira(1, 3, 1) + mini(H, { tas: [3], parmak: { c: 7 } }), pulSira(1, 3, 1) + mini(H, { tas: [3], parmak: { c: 7, bas: true }, kz: [7] })] };
      }
      case 5: {
        const st = (n, a, s) => '<div class="sat"><div class="buyuk-e">' + "★".repeat(n) + "☆".repeat(3 - n) + "</div>" + pulSira(a, s, s) + "</div>";
        return { ms: 1500, k: [st(3, 1, 1) + st(2, 1, 2) + st(1, 1, 3), '<div class="buyuk-e">🐜✨</div><div class="cipsira"><span class="cip yan">' + esc(t("sonuc.altin")) + "</span></div>",
          '<div class="cipsira"><span class="cip">⏱ ' + esc(t("hud.sure")) + '</span><span class="cip yan">👆</span></div>'] };
      }
      default: return { ms: 1000, k: ['<div class="sat"><div class="buyuk-e">📅</div><div class="buyuk-e">🗺️</div><div class="buyuk-e">🏃</div></div><div class="sat"><span class="cip">📅 ' + esc(t("menu.gunluk")) + '</span><span class="cip">🗺️ 120</span><span class="cip">🏃 ' + esc(t("menu.maraton")) + "</span></div>"] };
    }
  }

  // ---------- Nasıl oynanır? ----------
  let nasilAktif = false, figZ = 0, nasilKapanis = null;
  const figDur = () => { clearInterval(figZ); figZ = 0; };
  function figBaslat(i) {
    figDur();
    const o = kareler(i), el = $("n-resim"); if (!el) return;
    let k = 0; const goster = () => { el.innerHTML = o.k[k]; };
    if (az()) { k = o.k.length - 1; goster(); return; }
    goster();
    figZ = setInterval(() => { if (!$("n-resim")) { figDur(); return; } k = (k + 1) % o.k.length; goster(); }, o.ms);
  }
  function nasil(adim, kapaninca) {
    adim = Math.max(0, Math.min(6, adim | 0)); nasilAktif = true; nasilKapanis = kapaninca || null;
    const n = 7, dg = [];
    for (let i = 0; i < n; i++) dg.push('<b class="' + (i < adim ? "g" : i === adim ? "s" : "") + '"></b>');
    const son = adim === n - 1;
    IC.panel('<div class="nasil2"><div class="ad-sira"><span>' + esc(t("ogr.adim", { a: adim + 1, b: n })) + '</span><i class="noktalar" aria-hidden="true">' + dg.join("") + "</i></div>" +
      '<div id="n-resim" class="resim" aria-hidden="true"></div><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + '</h2><p class="ad-metin">' + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '">' + (IKDil.rtl() ? "▶" : "◀") + " " + esc(t("ogr.geri")) + "</button>" : "") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + esc(son ? t("ogr.bitir") : t("ogr.ileri") + " " + (IKDil.rtl() ? "◀" : "▶")) + "</button></div>" +
      (son && DEMO ? '<button class="dugme ikinci kucuk" type="button" data-n="demo">🎬 ' + esc(t("menu.demo")) + "</button>" : "") +
      '<button class="mini-atla" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button></div>", '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figBaslat(adim);
  }
  function nasilKapat() { figDur(); nasilAktif = false; const f = nasilKapanis; nasilKapanis = null; IC.panelKapat(); if (f) f(); }
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || (!nasilAktif && !demoSon)) return;
    IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (nasilAktif) {
      if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis);
      else if (a === "bitir" || a === "atla") nasilKapat();
      else if (a === "demo") { const f = nasilKapanis; nasilKapanis = null; figDur(); nasilAktif = false; demo(f); }
    } else if (demoSon) {
      const f = demoSon; demoSon = null;
      if (a === "dOyna") { IC.panelKapat(); IC.demoFaz(false); IC.bolumAc(IC.S().max, {}); }
      else if (a === "dTekrar") demo(f);
      else if (a === "dMenu") { IC.panelKapat(); IC.demoFaz(false); f(); }
    }
  });
  document.addEventListener("keydown", e => {
    if (nasilAktif) {
      if (e.key === "Escape") { nasilKapat(); e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const ileri = (e.key === "ArrowRight") !== IKDil.rtl();
        const d = katman.querySelector(ileri ? '[data-n="ileri"],[data-n="bitir"]' : '[data-n="geri"]');
        if (d) { d.click(); e.preventDefault(); }
      }
    } else if (demoCalisiyor && e.key === "Escape") { demoBitir(true); e.preventDefault(); }
  });

  // ---------- Örnek oynama ----------
  let demoCalisiyor = false, demoRaf = 0, demoSon = null, demoDonus = null, D = null, sonImza = "";
  function demoDur() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoCalisiyor = false; const k = $("demo-kap"); if (k) k.remove(); }
  function demo(donus) {
    if (!DEMO) { if (donus) donus(); return; }
    demoDur(); demoDonus = donus || null; demoSon = null; IC.panelKapat(); IC.audio();
    IC.demoFaz(true);
    const k = document.createElement("div"); k.id = "demo-kap";
    k.innerHTML = '<div id="demo-ust"><span id="demo-et">' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + " " + (IKDil.rtl() ? "⏮" : "⏭") + "</button></div>" +
      '<div id="demo-hud"><span>★ <b id="d-puan">0</b></span><span id="d-tas"></span></div>' +
      '<div id="d-yer"></div><div id="demo-alt"><div id="altyazi" role="status" aria-live="polite"></div></div>';
    document.body.appendChild(k);
    $("demo-atla").addEventListener("click", () => { IC.audio(); demoBitir(true); });
    D = DEMO.yeni(); sonImza = ""; demoCalisiyor = true;
    let onceki = performance.now();
    const adim = ts => {
      if (!demoCalisiyor) return;
      const dt = Math.min(.1, Math.max(0, (ts - onceki) / 1000)); onceki = ts;
      if (!document.hidden) DEMO.tik(D, dt);
      demoCiz();
      if (D.bitti) { demoBitir(false); return; }
      demoRaf = requestAnimationFrame(adim);
    };
    demoRaf = requestAnimationFrame(adim);
  }
  function demoCiz() {
    const yer = $("d-yer"); if (!yer) return;
    const H = DEMO.D1.H, O = D.O, yol = O.yol, n = yol.length;
    const yerH = yer.clientHeight || 300, mt = Math.max(30, Math.min(56, Math.floor(Math.min((window.innerWidth - 48) / H.w, (yerH - 8) / H.h))));
    let kadar = null;
    if (D.t < 3 && !O.hamle) kadar = Math.max(1, Math.floor(D.t / 3 * (n - 1)) + 1);
    const tk = D.yuru == null ? 0 : D.yuru;
    const imza = [mt, O.tas.join(), kadar, D.yuru == null ? "" : Math.round(tk * 40), D.pusula ? 1 : 0, D.parmak ? D.parmak.c + ":" + (D.parmak.bas ? 1 : 0) : "", D.yakin.join(), D.vurgu ? 1 : 0, az() ? 1 : 0].join("|");
    if (imza !== sonImza) {
      sonImza = imza;
      yer.style.setProperty("--mt", mt + "px");
      const yak = D.yakin.length;
      let h = mini(H, { tas: O.tas, kadar: kadar == null ? undefined : kadar, t: D.yuru == null ? 0 : tk, esit: D.pusula, parmak: D.parmak, yakin: yak > 0 || O.yakin.length > 0 });
      if (D.pusula) h += '<div class="buyuk-e" style="position:absolute;right:14px;top:6px;width:48px;height:48px">' + IC.glif("pusula") + "</div>";
      yer.innerHTML = h;
    }
    $("d-puan").textContent = D.puan;
    $("d-tas").innerHTML = pulSira(1, 3, O.tas.length);
    const al = t("demo." + D.yazi); if ($("altyazi").textContent !== al) $("altyazi").textContent = al;
  }
  function demoBitir(atlandi) {
    const donus = demoDonus; demoDur();
    if (atlandi) { IC.demoFaz(false); if (donus) donus(); return; }
    demoSon = donus || (() => IC.menu());
    IC.SFX.kazan();
    IC.panel("<h2>" + esc(t("demo.baslik")) + "</h2><p>" + esc(t("demo.d8")) + '</p><button class="dugme" type="button" data-n="dOyna">' + (IKDil.rtl() ? "◀" : "▶") + " " + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" type="button" data-n="dTekrar">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" type="button" data-n="dMenu">' + esc(t("sonuc.menu")) + "</button>", '[data-n="dOyna"]');
  }

  window.IKOG = { nasil, demo, dur: () => { figDur(); nasilAktif = false; demoDur(); demoSon = null; if (document.body.classList.contains("demoda")) IC.demoFaz(false); } };
})();
