"use strict";
// Varil DaÄŸÄ± Â· Ã–rnek oynanÄ±ÅŸ (demo). GerÃ§ek oyun motorunda 1. ekranÄ± kendi kendine oynayan bir otopilot: parmak imleci ekrandaki dÃ¼ÄŸmelere
// basar, altyazÄ±lar anlatÄ±r. Oyuncunun kaydÄ±na, yÄ±ldÄ±zlarÄ±na ve Ã§ekirdek sayaÃ§larÄ±na HÄ°Ã‡BÄ°R ÅžEY yazmaz (oyun kipi "oto").
// Kare hÄ±zÄ±ndan baÄŸÄ±msÄ±z ve her seferinde aynÄ±dÄ±r: sabit 1/60 sn adÄ±m + tohumlu Math.random (yalnÄ±z demo sÃ¼resince).
function VDOrnek(api) {
  const { inp, t, ta, $ } = api;
  const TOHUM = 2, EKRAN = 1, MAKS_SN = 70;
  let akt = false, bitti = false, bekle = 0, sure = 0, olum = 0, olu = false, rastOrijinal = null, zip = 0, hav = 0, yaziNo = -1, hedefTus = null, deneme = 0, zamanlayici = null;
  const gorulen = [];
  const yazi = $("oto-yazi"), kap = $("oto"), parmak = $("parmak");

  function yaziGoster(i) {
    if (i === yaziNo || gorulen.indexOf(i) >= 0) return;   // her altyazÄ± bir kez, olay sÄ±rasÄ±yla
    yaziNo = i; gorulen.push(i);
    const m = ta("demoYazi")[i] || "";
    yazi.textContent = m; yazi.classList.remove("yeni"); void yazi.offsetWidth; yazi.classList.add("yeni");
  }
  function sifirla() { inp.l = inp.r = inp.u = inp.d = 0; inp.zip = 0; }
  function tusTara(k) { return k ? document.querySelector('.kb[data-k="' + k + '"]') : null; }

  // otopilot: bir adÄ±mda bir karar
  function adim(dt) {
    const L = api.L(), P = api.P(); if (!L || !P || bitti) return;
    sure += dt;
    if (P.dead) { if (!olu) { olu = true; olum++; } sifirla(); hedefTus = null; return; }
    olu = false;
    inp.l = inp.r = inp.u = inp.d = 0;
    zip = Math.max(0, zip - dt);
    if (sure < 2.2) { yaziGoster(0); hedefTus = null; return; }   // Ã¶nce amaÃ§ anlatÄ±lÄ±r
    let tus = null;
    if (P.climb) { inp.u = 1; tus = "u"; yaziGoster(3); hedefTus = tus; return; }
    if (P.f < 0) {   // havada: yÃ¶nÃ¼ korur
      if (hav) inp[hav > 0 ? "r" : "l"] = 1;
      hedefTus = zip > 0 ? "z" : hav ? (hav > 0 ? "r" : "l") : null; return;
    }
    if (P.f >= L.F) return;
    const f = P.f, q = L.floors[f], lad = L.lad.find(l => l.full && l.f === f);
    if (!lad) return;
    // hedef x: Ã§ekiÃ§ yakÄ±ndaysa (yoldaysa) Ã¶nce Ã§ekiÃ§, Ã§ekiÃ§ sÃ¼rerken yaklaÅŸan fÄ±Ã§Ä±ya yÃ¼rÃ¼, yoksa merdiven
    let hx = lad.x;
    const cek = api.items().find(it => !it.al && it.f === f);
    const yonde = cek && (cek.x - P.x) * (lad.x - P.x) >= -20 && Math.abs(cek.x - P.x) < 120;
    if (!L.cekicAldi && !(P.hammer > 0) && yonde) hx = cek.x;
    if (P.hammer > 0) {
      const v = api.barrels().filter(b => !b.sil && b.f === f && Math.abs(b.x - P.x) < 80).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
      if (v) hx = v.x; else hx = Math.abs(lad.x - P.x) < 3 ? P.x : lad.x;
    }
    const dx = hx - P.x, dir = Math.abs(dx) <= (hx === lad.x ? 2.5 : 3) ? 0 : Math.sign(dx);
    // fÄ±Ã§Ä± tehlikesi: gÃ¶reli hÄ±za gÃ¶re merkezden geÃ§mesine ~0,32 sn kala zÄ±pla
    if (!(P.hammer > 0)) {
      const vp = dir * 50 + q.conv;
      for (const b of api.barrels()) {
        if (b.sil || b._ap) continue;
        const inis = b.mod === "merd" && b.hf === f;   // bu kata merdivenden iniyor: iniÅŸ anÄ±ndan sayÄ±lÄ±r
        const ayni = b.f === f || inis || (b.f < 0 && Math.abs(b.y - P.y) < 16);
        if (!ayni) continue;
        const vb = inis ? (q.dir || 1) * b.hiz + q.conv : b.f >= 0 ? b.dir * b.hiz + q.conv : b.vx, rel = b.x - P.x, rv = vb - vp, ti = inis ? Math.max(0, (b.hedefY - b.y) / 50) : 0;
        if (rel * rv >= 0) { if (inis && Math.abs(rel) < 10 && ti < .4) { b._ap = 1; inp.zip = .14; zip = .3; hav = dir; yaziGoster(2); hedefTus = "z"; if (dir) inp[dir > 0 ? "r" : "l"] = 1; return; } continue; }
        const tt = -rel / rv + ti;
        if (tt > 0 && tt < .33 && Math.abs(rel) < 52) {
          b._ap = 1; inp.zip = .14; zip = .3; hav = dir; yaziGoster(2); hedefTus = "z";
          if (dir) inp[dir > 0 ? "r" : "l"] = 1;
          return;
        }
      }
    }
    if (P.hammer > 0) yaziGoster(4);
    if (dir) { inp[dir > 0 ? "r" : "l"] = 1; tus = dir > 0 ? "r" : "l"; if (!(P.hammer > 0)) yaziGoster(1); }
    else if (hx === lad.x && !(P.hammer > 0)) {
      // merdivenin Ã¼stÃ¼nde fÄ±Ã§Ä± geÃ§iyor ya da inecekse bekle (merdivende fÄ±Ã§Ä±yla karÅŸÄ±laÅŸmamak iÃ§in)
      const engel = api.barrels().some(b => !b.sil && ((b.mod === "merd" && b.hf === f && Math.abs(b.x - lad.x) < 14) || (b.f === f + 1 && (Math.abs(b.x - lad.x) < 30 || ((lad.x - b.x) * b.dir > 0 && Math.abs(lad.x - b.x) < 70)))));
      if (!engel) { inp.u = 1; tus = "u"; yaziGoster(3); }
    }
    hedefTus = tus;
  }

  // her Ã§izim karesi: dÃ¼ÄŸme vurgusu + parmak imleci (yalnÄ±z gÃ¶rsel)
  // altyazı yeri: tuvalin üstünde yer varsa üst, yoksa yan (geniş ekran), yoksa alt, en son tuvalin boş gökyüzü bandı
  function altyaziYerles() {
    const ar = $("alan").getBoundingClientRect(), cr = $("tuval").getBoundingClientRect(), s = cr.width / api.W, ust = cr.top - ar.top, alt = ar.bottom - cr.bottom, yan = (ar.width - cr.width) / 2;
    let k = "kaplama";
    if (yan >= 300) k = "yan"; else if (ust >= 64) k = "ust"; else if (alt >= 64) k = "alt";
    kap.dataset.yer = k;
    kap.style.top = k === "ust" ? "6px" : k === "kaplama" ? (ust + api.HUD * s + 6) + "px" : k === "yan" ? Math.max(8, ust + 40 * s) + "px" : "auto";
    kap.style.bottom = k === "alt" ? "6px" : "auto";
  }
  function cerceve() {
    altyaziYerles();
    const azH = api.ckx() && api.ckx().azHareket && api.ckx().azHareket();
    document.querySelectorAll(".kb.bas").forEach(b => { if (b.dataset.k !== hedefTus) b.classList.remove("bas"); });
    const b = tusTara(hedefTus || "r"), pr = b ? b.getBoundingClientRect() : null;
    if (!pr || !pr.width) { parmak.classList.add("gizli"); return; }
    parmak.classList.remove("gizli"); parmak.classList.toggle("az", !!azH);
    parmak.style.left = (pr.left + pr.width / 2) + "px"; parmak.style.top = (pr.top + pr.height * .55) + "px";
    parmak.classList.toggle("bas", !!hedefTus); parmak.style.opacity = hedefTus ? "1" : ".45";
    if (hedefTus && b) b.classList.add("bas");
  }

  // gerÃ§ek oyun yalnÄ±zca kazandÄ±ÄŸÄ±nda/kaybettiÄŸinde buraya gelir
  function bittiYap(kazandi) {
    if (bitti) return; bitti = true; sifirla(); hedefTus = null;
    if (kazandi) {
      yaziGoster(5);
      zamanlayici = setTimeout(sonPanel, 3200);
    } else {   // Ã¼Ã§ can da gitti (otopilot hata yaptÄ±): sessizce bir kez daha dene
      zamanlayici = setTimeout(() => { if (deneme < 2) baslat(TOHUM + 1 + deneme, true); else durdur(true); }, 1200);
    }
  }
  function sonPanel() {
    durdur(false); api.durum("bitti");
    api.paneliGoster(`<div class="panel"><div class="buyukemoji" aria-hidden="true">ðŸŽ¬</div><h2>${t("demoBitti")}</h2>
      <button class="pb" id="e-oyna" type="button">â–¶ ${t("oyna")}</button><button class="pb ikinci" id="e-tekrar" type="button">â†» ${t("tekrarIzle")}</button>
      <button class="pb ikinci" id="e-nasil" type="button">â“ ${t("nasil")}</button><button class="pb ikinci" id="e-menu" type="button">${t("menu")}</button></div>`);
    $("e-oyna").onclick = () => api.basla(Math.min(api.S().max, 100));
    $("e-tekrar").onclick = () => baslat();
    $("e-nasil").onclick = () => api.yardim().ac(0);
    $("e-menu").onclick = () => api.menu();
  }

  function baslat(tohum, tekrar) {
    clearTimeout(zamanlayici);
    if (!tekrar) deneme = 0; else deneme++;
    if (!rastOrijinal) rastOrijinal = Math.random;
    Math.random = api.tohumlu(typeof tohum === "number" ? tohum : TOHUM);
    akt = true; bitti = false; sure = 0; olum = 0; olu = false; zip = 0; hav = 0; yaziNo = -1; hedefTus = null; gorulen.length = 0;
    api.EK().demo = 1; api.ekKaydet();
    api.basla(EKRAN, { mod: "oto" });
    kap.classList.remove("gizli"); yazi.textContent = "";
  }
  // menÃ¼ye/oyuna dÃ¶nerken: kancalarÄ± kaldÄ±r, rastgeleyi geri ver. menuyeDon: kullanÄ±cÄ± atladÄ± â†’ menÃ¼
  function durdur(menuyeDon) {
    clearTimeout(zamanlayici); zamanlayici = null;
    if (rastOrijinal) { Math.random = rastOrijinal; rastOrijinal = null; }
    akt = false; api.oto(false); sifirla(); hedefTus = null;
    kap.classList.add("gizli"); parmak.classList.add("gizli");
    document.querySelectorAll(".kb.bas").forEach(b => b.classList.remove("bas"));
    if (menuyeDon === true) api.menu();
  }
  $("oto-atla").addEventListener("click", () => durdur(true));
  addEventListener("keydown", e => { if (akt && e.code === "Escape") durdur(true); });
  return {
    baslat, durdur, adim, cerceve, bitti: bittiYap,
    durum: () => ({ akt, bitti, sure, olum, yazilar: gorulen.slice(), deneme }),
    // test: tarayÄ±cÄ±da eÅŸzamanlÄ± koÅŸu (rAF beklemeden), sonuÃ§ Ã¶zeti dÃ¶ner
    kos: (tohum, maksSn) => {
      baslat(tohum); const limit = Math.round((maksSn || MAKS_SN) * 60); let n = 0;
      while (akt && !bitti && n++ < limit) window.VARIL.guncelle(1 / 60);
      const d = { bitti, sn: Math.round(sure * 10) / 10, olum, yazilar: gorulen.slice(), kalp: api.L().kalp, f: api.P().f, F: api.L().F };
      durdur(false); api.durum("menu"); return d;
    },
  };
}

