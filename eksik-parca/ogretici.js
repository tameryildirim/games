"use strict";
// Eksik Parça · "Nasıl oynanır?" (8 adım, canlı çizilmiş figürler) ve "Örnek oynamayı izle" oynatıcısı (demo.js senaryosunu çizer).
// Bağlamsal balonlar ve "yeni kavram" kartları game.js içindedir. Burada oyuncu kaydına hiçbir şey yazılmaz (yalnız ogr=1 bayrağı game.js'te).
(function () {
  const IC = window.EPIC, EP = window.EP, Ciz = window.EPCiz, DEMO = window.EPDEMO;
  if (!IC || !EP || !Ciz) return;
  const $ = id => document.getElementById(id);
  const t = (k, p) => EPDil.t(k, p), esc = IC.esc;
  const katman = $("katman");
  const hu = (renk, sekil, boyut, adet, doku) => ({ renk, sekil, boyut: boyut == null ? 1 : boyut, adet: adet || 0, doku: doku || 0 });
  const az = () => IC.azHareket();

  // ---------- küçük çizim yardımcıları ----------
  const parca = (h, id, ek) => '<div class="hc ' + (ek || "") + '">' + Ciz.hucreSvg(h, { id, gizle: true, renkKoru: IC.renkKoru() }) + "</div>";
  function mini(grid, o) {   // grid: 3×3 (son hücre null olabilir); o: { v:{tur,i}, dolgu, ghost, nabiz, id }
    o = o || {}; const id = o.id || "m"; let h = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      let vur = "";
      if (o.v && ((o.v.tur === "satir" && o.v.i === r) || (o.v.tur === "sutun" && o.v.i === c) || (o.v.tur === "esit" && o.v.f(r, c)))) vur = " v";
      const g = grid[r][c];
      if (g) h += parca(g, id + r + c, vur);
      else if (o.dolgu) h += parca(o.dolgu, id + "e", "eksik dolu otur");
      else if (o.ghost) h += parca(o.ghost, id + "e", "eksik dolu onizleme");
      else h += '<div class="hc eksik' + (o.nabiz && !az() ? " nabiz" : "") + '">' + Ciz.bosSvg({ gizle: true }) + "</div>";
    }
    return '<div class="mb" dir="ltr">' + h + "</div>";
  }
  function secenekler(l, o) {
    o = o || {};
    return '<div class="ms" dir="ltr">' + l.map((h, i) => '<div class="mo' + (o.dogru === i ? " dogru" : "") + (o.soluk && o.soluk.indexOf(i) >= 0 ? " soluk" : "") + '">' + Ciz.hucreSvg(h, { id: "s" + i, gizle: true, renkKoru: IC.renkKoru() }) +
      (o.parmak === i ? '<span class="pr' + (o.bas ? " bas" : "") + '">👆</span>' : "") + "</div>").join("") + "</div>";
  }
  const D1 = DEMO ? DEMO.D1 : null, D2 = DEMO ? DEMO.D2 : null;

  // ---------- 8 adımlık figür kareleri (her adım: kare dizisi, aralık ms) ----------
  function kareler(i) {
    const g1 = D1.grid;
    switch (i) {
      case 0: return { ms: 1100, k: [
        mini(g1, { nabiz: true, id: "f1a" }) + secenekler(D1.secenek),
        mini(g1, { nabiz: true, id: "f1b" }) + secenekler(D1.secenek, { parmak: 1 }),
        mini(g1, { dolgu: D1.hedef, id: "f1c" }) + secenekler(D1.secenek, { parmak: 1, bas: true, dogru: 1 })] };
      case 1: return { ms: 800, k: [0, 1, 2].map(r => mini(g1, { v: { tur: "satir", i: r }, id: "f2" + r })).concat([0, 1, 2].map(c => mini(g1, { v: { tur: "sutun", i: c }, id: "f2c" + c }))) };
      case 2: {
        const ad = ["renk", "sekil", "boyut", "adet", "doku"];
        return { ms: 800, k: ad.map((n, j) => '<div class="buyuk-parca">' + Ciz.hucreSvg(hu(1, 3, 2, 1, 0), { id: "f3", gizle: true, renkKoru: IC.renkKoru() }) + "</div>" +
          '<div class="cipsira">' + ad.map((m, q) => '<span class="cip' + (q === j ? " yan" : "") + '">' + esc(t("nit." + m)) + "</span>").join("") + "</div>") };
      }
      case 3: {
        const sat = [0, 1, 2].map(r => [0, 1, 2].map(c => hu(r, 0)));
        const sut = [0, 1, 2].map(r => [0, 1, 2].map(c => hu(1, c)));
        const lat = [0, 1, 2].map(r => [0, 1, 2].map(c => hu((r + c) % 3, 3)));
        const setp = [[hu(0, 0), hu(0, 0), hu(0, 0)], [hu(0, 0), hu(0, 1), hu(0, 2)], [hu(0, 2), hu(0, 2), hu(0, 2)]];
        const lst = [["satir", sat, "renk"], ["sutun", sut, "sekil"], ["latin", lat, "renk"], ["setSatir", setp, "sekil"]];
        return { ms: 1500, k: lst.map(([tur, gr, nit], j) => mini(gr, { id: "f4" + j }) + '<div class="ad-metin kisa">' + esc(t("kural." + tur, { n: t("nit." + nit) })) + "</div>") };
      }
      case 4: {
        const sadeRenk = g1.map(s => s.map(h => (h ? hu(h.renk, 0) : null)));
        const sadeSekil = g1.map(s => s.map(h => (h ? hu(1, h.sekil) : null)));
        return { ms: 1500, k: [
          mini(sadeRenk, { id: "f5a" }) + '<div class="cipsira"><span class="cip yan">' + esc(t("nit.renk")) + "</span></div>",
          mini(sadeSekil, { id: "f5b" }) + '<div class="cipsira"><span class="cip yan">' + esc(t("nit.sekil")) + "</span></div>",
          mini(g1, { dolgu: D1.hedef, id: "f5c" }) + '<div class="cipsira"><span class="cip">' + esc(t("nit.renk")) + '</span><span class="cip">' + esc(t("nit.sekil")) + "</span></div>"] };
      }
      case 5: {
        const f = z => '<div class="bar"><i style="width:' + Math.round(100 * Math.min(1, z / 6)) + '%;background:var(--iyi)"></i><b>' + (z ? esc(t("oyun.zincirX", { n: EP.carpan(z) })) : "") + "</b></div><div class=\"carp\"><b>" + z + "</b><small>" + esc(t("hud.zincir")) + "</small></div>";
        const kir = '<div class="bar"><i style="width:0;background:var(--kotu)"></i><b>' + esc(t("oyun.zincirKirildi")) + '</b></div><div class="carp"><b>0</b><small>' + esc(t("hud.zincir")) + "</small></div>";
        return { ms: 700, k: [0, 1, 2, 3, 4, 5, 6].map(f).concat([kir]) };
      }
      case 6: {
        const can = n => '<div class="can-e" aria-hidden="true">' + "♥".repeat(n) + "♡".repeat(3 - n) + "</div>";
        const yil = n => '<div class="buyuk-e" aria-hidden="true">' + "★".repeat(n) + "☆".repeat(3 - n) + "</div>";
        return { ms: 1300, k: [can(3) + yil(3), can(2) + yil(2) + "<div></div>" + secenekler(D1.secenek, { soluk: [0, 2] }), can(2) + yil(2) + '<div class="ad-metin kisa">💡 ' + esc(t("oyun.ipucuAlt")) + "</div>" + secenekler(D1.secenek, { soluk: [0, 3] })] };
      }
      default: return { ms: 1000, k: ['<div class="sat"><div class="buyuk-e">📅</div><div class="buyuk-e">🗺️</div></div><div class="sat"><span class="cip">📅 ' + esc(t("menu.gunluk")) + '</span><span class="cip">🗺️ 120</span></div>'] };
    }
  }

  // ---------- Nasıl oynanır? ----------
  let nasilAktif = false, figZ = 0, nasilKapanis = null;
  function figDur() { clearInterval(figZ); figZ = 0; }
  function figBaslat(i) {
    figDur();
    const o = kareler(i), el = $("n-resim"); if (!el) return;
    let k = 0; const goster = () => { el.innerHTML = o.k[k]; };
    if (az()) { k = o.k.length - 1; goster(); return; }   // azaltılmış hareket: durağan son kare
    goster();
    figZ = setInterval(() => { if (!$("n-resim")) { figDur(); return; } k = (k + 1) % o.k.length; goster(); }, o.ms);
  }
  function nasil(adim, kapaninca, otomatik) {
    adim = Math.max(0, Math.min(7, adim | 0)); nasilAktif = true; nasilKapanis = kapaninca || null;
    const n = 8, d = EPDil.d(), dg = [];
    for (let i = 0; i < n; i++) dg.push('<b class="' + (i < adim ? "g" : i === adim ? "s" : "") + '"></b>');
    const son = adim === n - 1;
    IC.panel('<div class="nasil2"><div class="ad-sira"><span>' + esc(t("ogr.adim", { a: adim + 1, b: n })) + '</span><i class="noktalar" aria-hidden="true">' + dg.join("") + "</i></div>" +
      '<div id="n-resim" class="resim" aria-hidden="true"></div><h2 id="n-b">' + esc(t("ogr.s." + adim + ".b")) + '</h2><p class="ad-metin">' + esc(t("ogr.s." + adim + ".m")) + "</p>" +
      '<div class="sira2">' + (adim > 0 ? '<button class="dugme ikinci" type="button" data-n="geri" data-i="' + (adim - 1) + '">◀ ' + esc(t("ogr.geri")) + "</button>" : "") +
      '<button class="dugme" type="button" data-n="' + (son ? "bitir" : "ileri") + '" data-i="' + (adim + 1) + '">' + esc(son ? t("ogr.bitir") : t("ogr.ileri") + " ▶") + "</button></div>" +
      (son && DEMO ? '<button class="dugme ikinci kucuk" type="button" data-n="demo">🎬 ' + esc(t("menu.demo")) + "</button>" : "") +
      '<button class="mini-atla" type="button" data-n="atla">' + esc(t("ogr.atla")) + "</button></div>", '[data-n="' + (son ? "bitir" : "ileri") + '"]');
    figBaslat(adim);
  }
  function nasilKapat(tamam) {
    figDur(); nasilAktif = false;
    const f = nasilKapanis; nasilKapanis = null;
    IC.panelKapat();
    if (tamam) IC.ogrBitti();
    if (f) f();
  }
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-n]"); if (!b || !nasilAktif && !demoSon) return;
    IC.audio(); IC.SFX.tik(); const a = b.dataset.n;
    if (nasilAktif) {
      if (a === "geri" || a === "ileri") nasil(+b.dataset.i, nasilKapanis);
      else if (a === "bitir") nasilKapat(true);
      else if (a === "atla") nasilKapat(true);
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
      if (e.key === "Escape") { nasilKapat(true); e.preventDefault(); }
      else if (gec) {
        const ileri = (e.key === "ArrowRight") !== EPDil.rtl();
        const dugme = katman.querySelector(ileri ? '[data-n="ileri"]' : '[data-n="geri"]');
        if (dugme) { dugme.click(); e.preventDefault(); }
      }
    } else if (demoCalisiyor && e.key === "Escape") { demoBitir(true); e.preventDefault(); }
  });

  // ---------- Örnek oynama ----------
  let demoCalisiyor = false, demoRaf = 0, demoSon = null, demoDonus = null, D = null, sonDesen = 0, sonSars = false;
  function demoDur() { cancelAnimationFrame(demoRaf); demoRaf = 0; demoCalisiyor = false; const k = $("demo-kap"); if (k) k.remove(); }
  function demo(donus) {
    if (!DEMO) { if (donus) donus(); return; }
    demoDur(); demoDonus = donus || null; demoSon = null; IC.panelKapat(); IC.audio();
    IC.demoFaz(true);
    const k = document.createElement("div"); k.id = "demo-kap";
    k.innerHTML = '<div id="demo-ust"><span id="demo-et">' + esc(t("demo.baslik")) + '</span><button id="demo-atla" type="button">' + esc(t("demo.atla")) + " ⏭</button></div>" +
      '<div id="demo-hud"><span>★ <b id="d-puan">0</b></span><span>🔗 <b id="d-zinc">0</b></span><span id="d-can">♥♥♥</span></div>' +
      '<div id="d-tahta" class="mb dt" dir="ltr"></div><div id="d-sec" class="ms" dir="ltr"></div><ul id="d-cipler" class="cipler gizli"></ul>' +
      '<div id="demo-alt"><div id="altyazi" role="status" aria-live="polite"></div></div><div id="parmak" aria-hidden="true">👆</div>';
    $("alan").appendChild(k);
    $("demo-atla").addEventListener("click", () => { IC.audio(); demoBitir(true); });
    D = DEMO.yeni(); sonDesen = 0; sonSars = false; demoCalisiyor = true;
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
    const des = D.desen === 1 ? D1 : D2, kap = $("demo-kap"); if (!kap) return;
    const tahta = $("d-tahta"), sec = $("d-sec");
    if (sonDesen !== D.desen) {
      sonDesen = D.desen;
      sec.innerHTML = des.secenek.map((h, i) => '<div class="mo" data-i="' + i + '">' + Ciz.hucreSvg(h, { id: "ds" + i, gizle: true, renkKoru: IC.renkKoru() }) + "</div>").join("");
    }
    // tahta: vurgu, hayalet, dolu
    const v = D.vurgu; let h = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      let vur = "";
      if (v && ((v.tur === "satir" && v.i === r) || (v.tur === "sutun" && v.i === c) || (v.tur === "cizgi" && D.desen === 2 && (r + c) % 3 === v.i))) vur = " v";
      const g = des.grid[r][c];
      if (g) h += parca(g, "dt" + r + c, vur);
      else h += D.dolu ? parca(des.hedef, "dte", "eksik dolu otur" + (v && v.tur === "hedef" ? " v" : "")) : D.ghost ? parca(des.hedef, "dte", "eksik dolu onizleme v") : '<div class="hc eksik' + (az() ? "" : " nabiz") + '">' + Ciz.bosSvg({ gizle: true }) + "</div>";
    }
    if (tahta.dataset.s !== h) { tahta.innerHTML = h; tahta.dataset.s = h; }
    sec.querySelectorAll(".mo").forEach(el => { const s = D.sec[el.dataset.i]; el.className = "mo" + (s ? " " + s : ""); });
    if (D.titre && !sonSars && !az()) { tahta.classList.remove("sars"); void tahta.offsetWidth; tahta.classList.add("sars"); IC.SFX.yanlis(); }
    if (!D.titre) sonSars = false; else sonSars = true;
    kap.classList.toggle("solma", !!D.gecis);
    $("d-puan").textContent = D.puan; $("d-zinc").textContent = D.zincir; $("d-can").textContent = "♥".repeat(D.can) + "♡".repeat(3 - D.can);
    const al = t("demo." + D.yazi); if ($("altyazi").textContent !== al) { $("altyazi").textContent = al; if (D.yazi === "d5") IC.SFX.dogru(0); }
    const cl = $("d-cipler");
    if (D.cipler) {
      if (cl.classList.contains("gizli")) {
        const adlar = [], liste = [];
        EP.kuralCipleri(D2).forEach(c => { if (c.tur === "sabit") adlar.push(t("nit." + c.nit)); else liste.push("<li>" + esc(t("kural." + c.tur, { n: t("nit." + c.nit) })) + "</li>"); });
        if (adlar.length) liste.push('<li class="sbt">' + esc(t("kural.sabit", { n: adlar.join(" · ") })) + "</li>");
        cl.innerHTML = liste.join(""); cl.classList.remove("gizli");
      }
    } else if (!cl.classList.contains("gizli")) cl.classList.add("gizli");
    // parmak
    const p = $("parmak");
    if (D.parmak) {
      const hedef = sec.querySelector('.mo[data-i="' + D.parmak.secenek + '"]');
      if (hedef) { const a = kap.getBoundingClientRect(), b = hedef.getBoundingClientRect(); p.style.transform = "translate(" + Math.round(b.left - a.left + b.width / 2) + "px," + Math.round(b.top - a.top + b.height * .55) + "px)"; p.classList.add("goster"); p.classList.toggle("bas", !!D.parmak.bas); }
    } else p.classList.remove("goster", "bas");
  }
  function demoBitir(atlandi) {
    const donus = demoDonus; demoDur();
    if (atlandi) { IC.demoFaz(false); if (donus) donus(); return; }
    // bitti: "Şimdi sen oyna" / "Tekrar izle" / Menü (oyuncu kaydına yazılmaz, çekirdeğe olay gönderilmez)
    demoSon = donus || (() => IC.menu());
    IC.SFX.kazan();
    IC.panel("<h2>" + esc(t("demo.baslik")) + "</h2><p>" + esc(t("demo.d9")) + '</p><button class="dugme" type="button" data-n="dOyna">▶ ' + esc(t("demo.oyna")) + '</button><button class="dugme ikinci" type="button" data-n="dTekrar">↻ ' + esc(t("demo.tekrar")) + '</button><button class="dugme ikinci" type="button" data-n="dMenu">' + esc(t("sonuc.menu")) + "</button>", '[data-n="dOyna"]');
  }

  window.EPOG = { nasil, demo, dur: () => { figDur(); nasilAktif = false; demoDur(); demoSon = null; if (document.body.classList.contains("demoda")) IC.demoFaz(false); } };
})();
