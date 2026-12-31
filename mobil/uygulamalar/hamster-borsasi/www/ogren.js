"use strict";
// Hamster Borsası · öğretim katmanı: (1) adım adım resimli "Nasıl oynanır" rehberi, (2) kendi kendine oynayan örnek oynanış (parmak imleci + altyazı),
// (3) ilk oturumda bağlama duyarlı kısa balonlar. Örnek oynanış gerçek ekonomi motorunu (motor.js) AYRI bir pazar durumunda çalıştırır;
// oyuncunun kaydına, istatistiklerine, rozetlerine ve çekirdeğe HİÇBİR şey yazmaz.
window.HBOgren = (() => {
  let A = null, sayfaNo = 0, geriAct = "kapat", kosu = 0, bitti = false, sonSonuc = null;
  const $ = id => document.getElementById(id);
  const SAYFA = 11;

  // ───────────── resimli rehber ─────────────
  const ORNEK = { a: 8, n: 10, b: 12 };   // örnek işlem: 8'den 10 adet, 12'den sat (komisyon %6)
  function ornekHesap() {
    const c = ORNEK.a * ORNEK.n, e = Math.floor(ORNEK.b * (1 - .06)), g = e * ORNEK.n;
    return { a: ORNEK.a, n: ORNEK.n, c, b: ORNEK.b, e, g, k: g - c };
  }
  function resim(i) {
    const t = A.t;
    switch (i) {
      case 1: return `<span class="rh-e rh-ziplar">🐹</span><span class="rh-e rh-yuz">🪙</span><span class="rh-e rh-yuz d1">🪙</span><span class="rh-e rh-buyu">🏆</span>`;
      case 2: return `<span class="rh-dg al">${t("al")}</span><span class="rh-ok">⇄</span><span class="rh-dg sat">${t("sat")}</span>`;
      case 3: return `<svg class="rh-svg" viewBox="0 0 240 90" aria-hidden="true"><line x1="6" y1="45" x2="234" y2="45" stroke="#c9b08a" stroke-width="1.5" stroke-dasharray="4 4"/>
        <path d="M6 45 C30 -5 54 -5 78 45 S126 95 150 45 S198 -5 234 45" fill="none" stroke="#6fdc78" stroke-width="3"/>
        <circle class="rh-nokta" r="5" fill="#fff" cx="0" cy="0"/>
        <text x="40" y="84" fill="#8aff9a" font-size="11" text-anchor="middle">${t("ucuz")}</text><text x="40" y="12" fill="#ff9a8a" font-size="11" text-anchor="middle">${t("pahali")}</text>
        <text x="190" y="84" fill="#8aff9a" font-size="11" text-anchor="middle">${t("ucuz")}</text></svg>`;
      case 4: return `<span class="rh-e rh-sal">📢</span><span class="rh-pano">📈 ${t("hb_kitlik")}</span><span class="rh-pano az">📉 ${t("hb_bolluk")}</span>`;
      case 5: return `<span class="rh-e rh-mev m0">🌸</span><span class="rh-e rh-mev m1">☀️</span><span class="rh-e rh-mev m2">🍂</span><span class="rh-e rh-mev m3">❄️</span>`;
      case 6: return `<span class="rh-e">🎒</span><span class="rh-e">🏪</span><span class="rh-e">📒</span><span class="rh-e rh-ziplar">🐹</span>`;
      case 7: return `<span class="rh-e">📦</span><span class="rh-ok">➜</span><span class="rh-e rh-buyu">💰</span>`;
      case 8: return `<span class="rh-e">📅</span><span class="rh-e rh-buyu">⭐⭐⭐</span><span class="rh-e rh-ziplar">🔥</span>`;
      case 9: return `<span class="rh-e rh-sal">🌙</span><span class="rh-e rh-ziplar">🐹</span><span class="rh-ok">➜</span><span class="rh-e rh-buyu">💰</span>`;
      case 10: return `<span class="rh-e rh-sal">⚠️</span><span class="rh-e">🛑</span><span class="rh-e">📉</span>`;
      case 11: { const h = ornekHesap(); return `<div class="rh-hesap"><div>🛒 ${h.n} × ${h.a} = <b>${h.c}</b></div><div>📈 ${h.a} → ${h.b}</div><div>💰 ${h.n} × ${h.e} = <b>${h.g}</b></div><div class="son">✅ ${h.g} − ${h.c} = <b>+${h.k}</b></div></div>`; }
    }
    return "";
  }
  function rehber(geri) {
    geriAct = geri || geriAct; sayfaNo = 0; rehberCiz();
  }
  function rehberCiz() {
    const t = A.t, i = sayfaNo + 1, h = ornekHesap();
    const nokta = Array.from({ length: SAYFA }, (_, k) => `<i class="${k === sayfaNo ? "on" : ""}"></i>`).join("");
    A.panel(`<div class="rh"><div class="rh-resim">${resim(i)}</div><h2>${i}/${SAYFA} · ${t("rh." + i + ".b")}</h2><p>${t("rh." + i + ".m", h)}</p>
      <div class="rh-noktalar" aria-hidden="true">${nokta}</div>
      <div class="ikili"><button type="button" class="dugme ikinci" data-act="rhGeri" ${sayfaNo === 0 ? "disabled" : ""}>◀ ${t("rhGeri")}</button><button type="button" class="dugme" data-act="rhIleri" ${sayfaNo === SAYFA - 1 ? "disabled" : ""}>${t("rhIleri")} ▶</button></div>
      <div class="ikili"><button type="button" class="dugme ikinci" data-act="ornekAc">👆 ${t("ornekBas")}</button><button type="button" class="dugme ikinci" data-act="${geriAct}">${t("tamam")}</button></div></div>`);
  }
  function sayfa(d) { sayfaNo = Math.max(0, Math.min(SAYFA - 1, sayfaNo + d)); rehberCiz(); }

  // ───────────── örnek oynanış (demo) ─────────────
  function senaryo() {
    const H = A.H, s = H.yeni(20260101, "pazar"), gi = 0;
    let yedek = null;
    for (let t0 = 0; t0 < 600; t0++) {
      if (t0 >= 3) {
        const p0 = H.fiyat(s, gi), oran = p0 / H.MALLAR[gi].taban;
        let best = 0, bt = 0; for (let k = 2; k <= 12; k++) { const p = H.fiyat(s, gi, s.tick + k); if (p > best) { best = p; bt = k; } }
        if (oran <= .9 && best >= p0 * 1.3) return { s, gi, bekle: bt };
        if (!yedek && oran <= .96 && best >= p0 * 1.22) yedek = { tick: s.tick, bekle: bt };
      }
      H.adim(s);
    }
    const s2 = H.yeni(20260101, "pazar"); const y = yedek || { tick: 3, bekle: 8 };
    while (s2.tick < y.tick) H.adim(s2);
    return { s: s2, gi, bekle: y.bekle };
  }
  function parmak() {
    let el = $("ornek-el"); if (el) return el;
    el = document.createElement("div"); el.id = "ornek-el"; el.setAttribute("aria-hidden", "true"); el.textContent = "👆"; document.body.append(el); return el;
  }
  function kok() {
    let k = $("ornek"); if (k) return k;
    k = document.createElement("div"); k.id = "ornek"; k.setAttribute("role", "region");
    k.innerHTML = `<div id="ornek-yazi" role="status" aria-live="polite"></div><div class="ikili"><button type="button" class="dugme ikinci" data-oact="atla"></button><button type="button" class="dugme ikinci" data-oact="tekrar"></button></div>`;
    document.body.append(k);
    k.addEventListener("click", e => { const b = e.target.closest("[data-oact]"); if (!b) return; if (b.dataset.oact === "atla") kapat(true); else if (b.dataset.oact === "tekrar") ornek({ tekrar: true }); });
    return k;
  }
  const bek = (ms, hizli) => new Promise(r => setTimeout(r, hizli ? 0 : ms));
  function git(el) {
    const f = parmak(); if (!el) { f.classList.remove("ac"); return; }
    const r = el.getBoundingClientRect(); f.classList.add("ac");
    f.style.left = Math.round(r.left + r.width / 2 - 8) + "px"; f.style.top = Math.round(r.top + r.height / 2 - 4) + "px";
  }
  function dokun() { const f = parmak(); f.classList.remove("bas"); void f.offsetWidth; f.classList.add("bas"); }
  function yaziYaz(anahtar, v) {
    const e = $("ornek-yazi"); if (!e) return; e.textContent = A.t(anahtar, v); e.classList.remove("yeni"); void e.offsetWidth; e.classList.add("yeni");
  }
  function butonlar() {
    const k = kok(); k.querySelector('[data-oact="atla"]').textContent = (bitti ? "✓ " : "⏭ ") + A.t(bitti ? "ornekTamam" : "ornekAtla");
    k.querySelector('[data-oact="tekrar"]').textContent = "↺ " + A.t("ornekTekrar");
  }
  function kapat(atla) {
    kosu++; const G = A.G, once = G.ornekOnce;
    if (G.mod !== "ornek") return;
    const k = $("ornek"); if (k) k.remove(); const f = $("ornek-el"); if (f) f.remove();
    A.S().ornGor = 1; A.kaydet();
    G.ornek = null; G.mod = once ? once.mod : "menu"; G.donuk = true; G.son = Date.now();
    A.ciz(); if (G.mod === "menu") A.menuPaneli(); else A.duraklatPaneli();
  }
  async function ornek(o) {
    o = o || {}; const G = A.G, H = A.H;
    if (G.mod === "ornek") { kosu++; const k0 = $("ornek"); if (k0) k0.remove(); const f0 = $("ornek-el"); if (f0) f0.remove(); } else G.ornekOnce = { mod: G.mod };
    A.panelKapat();
    const run = ++kosu, hizli = !!o.hizli, iptal = () => run !== kosu || G.mod !== "ornek";
    const sc = senaryo(), s = sc.s, gi = sc.gi, ad = A.ad(gi);
    G.mod = "ornek"; G.donuk = true; G.ornek = s; G.acc = 0; bitti = false; sonSonuc = null;
    kok(); butonlar(); A.ciz();
    const malEl = sel => document.querySelector('#govde .mal[data-g="' + gi + '"] ' + sel);
    try {
      yaziYaz("d1"); git(null); await bek(3800, hizli); if (iptal()) return;
      yaziYaz("d2", { m: ad }); git(malEl("canvas.sp")); await bek(4200, hizli); if (iptal()) return;
      const p0 = H.fiyat(s, gi), alN = 10;
      yaziYaz("d3", { n: alN, m: ad, p: p0 }); git(malEl('[data-act="al"]')); await bek(1800, hizli); if (iptal()) return;
      dokun(); await bek(500, hizli); if (iptal()) return;
      const al = H.al(s, gi, alN); A.SFX.al(); A.ciz(); await bek(2200, hizli); if (iptal()) return;
      yaziYaz("d4"); git(malEl("canvas.sp"));
      for (let k = 0; k < sc.bekle; k++) { await bek(650, hizli); if (iptal()) return; H.adim(s); A.ciz(); git(malEl("canvas.sp")); }
      await bek(900, hizli); if (iptal()) return;
      const p1 = H.fiyat(s, gi);
      yaziYaz("d5", { p: p1 }); git(malEl('[data-act="sat"]')); await bek(2200, hizli); if (iptal()) return;
      dokun(); await bek(500, hizli); if (iptal()) return;
      const sat = H.sat(s, gi, s.stok[gi]); A.SFX.sat(); A.G.mutlu = .8; A.ciz();
      const kar = Math.round(sat.ok ? sat.gelir - (al.ok ? al.tutar : 0) : 0);
      sonSonuc = { al: al.ok, sat: sat.ok, alTutar: al.tutar, gelir: sat.gelir, kar, p0, p1, adet: al.adet };
      yaziYaz("d6", { k: kar }); git(null); await bek(3600, hizli); if (iptal()) return;
      yaziYaz("d7"); git(document.getElementById("tuvalKap")); await bek(4200, hizli); if (iptal()) return;
      yaziYaz("d8"); git(null); bitti = true; butonlar(); sonSonuc.bitti = true;
      A.S().ornGor = 1; A.kaydet();
    } catch (e) { sonSonuc = { hata: String(e && e.message || e) }; }
    window.__ornekSonuc = sonSonuc;
    return sonSonuc;
  }

  // ───────────── ilk açılışta öneri ve bağlama duyarlı balonlar ─────────────
  function ilkAcilis() {
    const S = A.S();
    if (S.ornGor || A.G.mod !== "menu") return;
    A.panel(`<h2>👆 ${A.t("ornekSorB")}</h2><p>${A.t("ornekSorM")}</p><button type="button" class="dugme" data-act="ornekAc">▶ ${A.t("ornekIzle")}</button><button type="button" class="dugme ikinci" data-act="ornekHayir">${A.t("ornekSimdiDegil")}</button>`);
  }
  const BIT = { siparis: 1, depo: 2, tezgah: 4, haber: 8 };
  function balon(ad) {
    const S = A.S(); if (S.og2 & BIT[ad]) return false;
    S.og2 |= BIT[ad]; A.kaydet(); A.ipucu(A.t("og_" + ad), 7); return true;
  }
  function tara() {   // pazar sürerken, durum değiştikçe: her balon yalnız BİR kez (kayıtta bayrak)
    const G = A.G, H = A.H;
    if (G.mod !== "pazar" || G.panel) return;
    const s = A.stGetir(), S = A.S(); if (!s || S.ogr < 3) return;
    if (!(S.og2 & BIT.siparis) && s.siparis.some(o => s.stok[o.gi] >= o.adet)) return void balon("siparis");
    if (!(S.og2 & BIT.depo) && H.stokTop(s) >= H.kapasite(s)) return void balon("depo");
    if (!(S.og2 & BIT.tezgah) && H.net(s) >= 160 && !s.up.depo && !s.up.tezgah) return void balon("tezgah");
    if (!(S.og2 & BIT.haber) && H.yaklasan(s.seed, s.tick).some(e => s.acik[e.gi])) {
      setTimeout(() => { if (A.G.mod === "pazar" && !A.G.panel) balon("haber"); }, 5600);
    }
  }

  function kur(a) {
    A = a;
    $("katman").addEventListener("click", e => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      if (b.dataset.act === "rhGeri") sayfa(-1); else if (b.dataset.act === "rhIleri") sayfa(1);
      else if (b.dataset.act === "ornekHayir") { A.S().ornGor = 1; A.kaydet(); A.menuPaneli(); }
    });
  }
  return { kur, kapat, rehber, sayfa, ornek, ilkAcilis, tara, ornekHesap, SAYFA, sonuc: () => sonSonuc };
})();
