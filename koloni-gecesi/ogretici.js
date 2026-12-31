"use strict";
// Koloni Gecesi · öğretici: (1) resimli, 11 adımlı "Nasıl oynanır?"  (2) otomatik örnek oyun (parmak imleci + altyazı, gerçek oyun motorunda)
// (3) ilk gecede bağlama duyarlı kısa balonlar. Oyuncunun ilerlemesine HİÇBİR ŞEY yazmaz; yalnızca "gösterildi" bayrakları S.ogr'a (mevcut alan) yazılır.
window.KOLONI_OGR = (() => {
  let H = null, K = null;
  const IPTAL = { iptal: true };
  const popc = x => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  const nl = s => H.esc(s).replace(/\n/g, "<br>");
  const el = (s, kok) => (kok || document).querySelector(s);

  // ================================================================ yardım resimleri (oyunun kendi çizim işlevleri; 224×176)
  function tuval() { const c = document.createElement("canvas"); c.width = 224; c.height = 176; c.className = "ill-tuval"; c.setAttribute("aria-hidden", "true"); H.arkaYap(1, c); const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return { c, x }; }
  function kapla(c, ek) { const d = document.createElement("div"); d.className = "ill-kap"; d.appendChild(c); if (ek) d.insertAdjacentHTML("beforeend", ek); return d; }
  const ornekG = () => { const g = K.graf(1), spec = { n: 1, lv: 1, ap: 3, t: [{ k: "bocek", giris: g.girisler[0], hp: 3, dmg: 1, gecik: 0 }] }, ants = K.kolOlustur(1).ants; return { g, spec, G: K.girdi(ants, spec, 1), ants }; };
  const yuzde = (x, y) => `left:${(x / 224 * 100).toFixed(2)}%;top:${(y / 176 * 100).toFixed(2)}%`;
  const parmak = (x, y) => `<span class="ill-parmak" aria-hidden="true" style="${yuzde(x, y)}">👆</span>`;
  const ok = (c, N) => { [[-3, 0, 7], [-2, 2, 5], [-1, 4, 3]].forEach(([dx, dy, w]) => H.Rr(c, N.x + dx, 12 + dy, w, 2, "#ff6a5a")); };
  function karincalar(c, oda, liste) { const N = H.NODES[oda]; liste.forEach((tr, j) => H.karincaCiz(c, N.x - 8 + (j % 3) * 7, N.y + 3 + (j > 2 ? 6 : 0), { tr, zafer: 0 }, j % 2 ? -1 : 1, j)); }
  const ILL = [
    () => { const { c, x } = tuval(), N = H.NODES[K.graf(1).girisler[0]]; H.bocekCiz(x, N.x + 10, 19, 1, 0); ok(x, N); karincalar(x, K.HOME, ["cesur", "guclu", "tatli"]); karincalar(x, K.EGG, ["isci", "hizli"]);
      H.noktaliCiz(x, [{ x: 96, y: 138 }, { x: 128, y: 138 }, { x: 128, y: 166 }, { x: 96, y: 166 }, { x: 96, y: 138 }], "#f2b84b", 0); return kapla(c); },
    () => { const { c } = tuval(), g = K.graf(1); let h = ""; g.dugum.forEach(id => { const N = H.NODES[id], dy = N.tip === "giris" || N.tip === "gecit" ? 8 : 15; h += `<span class="et${id === K.HOME || id === K.EGG ? " v" : ""}" style="${yuzde(N.x, N.y + dy)}">${H.esc(H.odaAd(id))}</span>`; }); return kapla(c, `<div class="ill-et">${h}</div>`); },
    () => { const { c, x } = tuval(), o = ornekG(), N = H.NODES[o.spec.t[0].giris]; H.bocekCiz(x, N.x + 10, 19, 1, 0); ok(x, N); H.yolCiz(x, K.onizle(o.G, 0), o.g, true, 0); return kapla(c); },
    () => { const { c, x } = tuval(), E = H.NODES[K.EGG], Hm = H.NODES[K.HOME]; karincalar(x, K.HOME, ["cesur", "guclu"]); H.noktaliCiz(x, [{ x: Hm.x, y: Hm.y + 8 }, { x: E.x, y: E.y - 4 }], "#f2b84b", 0);
      H.karincaCiz(x, E.x - 3, E.y + 5, { tr: "isci", zafer: 0 }, 1, 0); H.noktaliCiz(x, [{ x: E.x - 6, y: E.y + 1 }, { x: E.x + 8, y: E.y + 1 }, { x: E.x + 8, y: E.y + 14 }, { x: E.x - 6, y: E.y + 14 }, { x: E.x - 6, y: E.y + 1 }], "#7bd36b", 0); return kapla(c, parmak(E.x + 4, E.y + 12)); },
    () => { const { c, x } = tuval(), o = ornekG(), g = o.g, N = H.NODES[o.spec.t[0].giris], yol = K.onizle(o.G, 0)[0].yol; H.bocekCiz(x, N.x + 10, 19, 1, 0); H.yolCiz(x, K.onizle(o.G, 0), g, true, 0);
      let sec = g.mumkun[0]; for (let q = 1; q < yol.length; q++) { const e = g.mumkun.find(i => (K.EDGES[i].a === yol[q - 1] && K.EDGES[i].b === yol[q]) || (K.EDGES[i].b === yol[q - 1] && K.EDGES[i].a === yol[q])); if (e != null) sec = e; }
      g.mumkun.forEach(i => { if (i === sec) return; const p = H.ORTA[i]; H.noktaliCiz(x, [{ x: p.x - 5, y: p.y - 5 }, { x: p.x + 5, y: p.y - 5 }, { x: p.x + 5, y: p.y + 5 }, { x: p.x - 5, y: p.y + 5 }, { x: p.x - 5, y: p.y - 5 }], "#f2b84b", 0); });
      H.tasCiz(x, H.ORTA[sec], false); return kapla(c, parmak(H.ORTA[sec].x + 3, H.ORTA[sec].y + 6)); },
    () => `<div class="ill-html"><div class="ill-sira"><span class="rozetci">${H.esc(H.t("hamle"))} 3/3</span><span class="rozetci">${H.esc(H.t("hamle"))} 2/3</span><span class="rozetci biter">${H.esc(H.t("hamle"))} 0/3</span></div></div>`,
    () => `<div class="ill-html"><div class="baslat bitti ill-baslat">🌙 ${H.esc(H.t("geceyiBaslat"))}</div><div class="sabah"><div class="yildiz"><b>★</b><b>★</b>★</div><div class="satir">☀ ${H.esc(H.t("sabahBasl"))} · ${H.esc(H.t("ambarVar"))}</div></div></div>`,
    () => { const d = document.createElement("div"); d.className = "ill-html ill-oz"; K.OZELLIKLER.forEach(tr => { const b = document.createElement("div"); b.className = "ogr-oz"; const cv = document.createElement("canvas"); cv.width = 10; cv.height = 7; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; H.karincaCiz(x, 1, 1, { tr, zafer: 0 }, 1, 0); b.appendChild(cv); b.insertAdjacentHTML("beforeend", `<b>${H.esc(H.ozAd(tr))}</b><small>${H.esc(H.ozAciklama(tr))}</small>`); d.appendChild(b); }); return d; },
    () => `<div class="ill-html"><div class="ani-liste"><div class="k"><b>${H.esc(H.adG("Fındık"))}</b> · ${H.esc(H.ozAd("cesur"))} · ${H.esc(H.t("geceKisa", { n: 5 }))}<br>${H.esc(H.t("kisiler")[0].ani.split("{ad}").join(H.adG("Fındık")).split("{n}").join(5))} <i>(${H.esc(H.t("nedenler")[1])})</i></div></div></div>`,
    () => { const { c, x } = tuval(), o = ornekG(), N = H.NODES[o.spec.t[0].giris]; H.bocekCiz(x, N.x + 10, 19, 1, 0); H.yolCiz(x, K.onizle(o.G, 0), o.g, true, 0); karincalar(x, K.DEPO, ["cesur", "guclu", "tatli", "isci", "hizli", "kazici"]);
      for (let i = -7; i <= 7; i++) { H.Rr(x, 44 + i, 118 + i - 1, 3, 3, "#ff3a2a"); H.Rr(x, 44 + i, 118 - i - 1, 3, 3, "#ff3a2a"); } return kapla(c); },
    () => `<div class="ill-html"><button class="dugme" data-a="ornek">▶ ${H.esc(H.t("ornekOyun"))}</button></div>`
  ];

  // ================================================================ "Nasıl oynanır?" (sayfa sayfa)
  function nasilAc(geri, sayfa) {
    const L = H.t("nasilSayfa"); if (!Array.isArray(L)) return;
    let i = Math.max(0, Math.min(L.length - 1, sayfa | 0));
    function ciz(panel) {
      const p = L[i], son = i === L.length - 1;
      panel.innerHTML = `<h2>${H.esc(H.t("nasilBaslik"))} · ${H.esc(H.t("sayfaNo", { a: i + 1, b: L.length }))}</h2><div class="ill" id="ill"></div><h3 class="nasil-b">${i + 1}. ${H.esc(p.b)}</h3><div class="yazi">${nl(p.m)}</div>
        <div class="nokta-sira" aria-hidden="true">${L.map((_, j) => `<span class="${j === i ? "ac" : ""}"></span>`).join("")}</div>
        <div class="iki"><button class="dugme ikinci" data-n="geri"${i === 0 ? " disabled" : ""}>${H.esc(H.t("geriB"))}</button><button class="dugme" data-n="ileri"${son ? " disabled" : ""}>${H.esc(H.t("ileri"))}</button></div>
        ${son ? "" : `<button class="dugme ikinci" data-a="ornek">▶ ${H.esc(H.t("ornekOyun"))}</button>`}<button class="dugme ikinci" data-a="${geri}">${H.esc(H.t("kapat"))}</button>`;
      const r = ILL[i] ? ILL[i]() : null, yer = el("#ill", panel);
      if (typeof r === "string") yer.innerHTML = r; else if (r) yer.appendChild(r);
      if (i === 9 || i === 10) { /* resimli sayfa değil: ilk satır yeterli */ }
    }
    H.panelAc("", panel => {
      panel.classList.add("panel-nasil"); ciz(panel);
      panel.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (!b || b.disabled) return; i = Math.max(0, Math.min(L.length - 1, i + (b.dataset.n === "ileri" ? 1 : -1))); H.SFX.tik(); ciz(panel); panel.scrollTop = 0; });
    });
  }

  // ================================================================ örnek oyun
  let D = { aktif: false }, tokSay = 0, onbellek = null;
  const DEMO = { tohum: 0, n: 2 };   // 0 = çalışma anında ara (ilk uygun tohum); sabitlenmiş değer testten gelir
  // Örnek gece: tek böcek + en az bir tünel mührü içeren, çözücünün 3 yıldızlı planı. Çözücü genelde yalnız mühür ister; öğretmek için, hamle ve 3 yıldız korunuyorsa
  // yumurta odasına bir karınca da eklenir (böcek mühürde kalır, karıncaya ulaşmaz; simülasyonla doğrulanır).
  function demoGece() {
    if (onbellek) return onbellek;
    const dene = tohum => {
      const kol = K.kolOlustur(tohum), spec = K.geceUret(kol, DEMO.n), pl = spec.plan;
      if (!(spec.t.length === 1 && spec.t[0].k === "bocek" && pl && popc(pl.muhur) >= 1 && spec.en === 3)) return null;
      const G = K.girdi(kol.ants, spec, spec.lv), yer = kol.ants.map((_, i) => (pl.yer && pl.yer[i] != null ? pl.yer[i] : -1));
      if (!yer.some(y => y >= 0 && y !== K.HOME)) {
        const dene2 = yer.slice(); dene2[0] = K.EGG;
        if (K.maliyet(G, pl.muhur, dene2) <= spec.ap && K.simule(G, pl.muhur, dene2).yildiz === 3) return { kol, spec, plan: { muhur: pl.muhur, yer: dene2 }, ok: true };
      }
      return { kol, spec, plan: { muhur: pl.muhur, yer }, ok: true };
    };
    let r = DEMO.tohum ? dene(DEMO.tohum) : null;
    for (let t = 1; !r && t <= 60; t++) r = dene(t);
    onbellek = r; return r;
  }
  function katmanlar() {
    const alan = document.getElementById("alan");
    alan.insertAdjacentHTML("beforeend", `<div id="demo-kalkan" class="demo-kalkan"></div><div id="demo-yazi" class="demo-yazi" role="status" aria-live="polite"></div><button id="demo-atla" class="demo-atla" type="button">⏭ ${H.esc(H.t("dm_atla"))}</button><div id="parmak" class="parmak" aria-hidden="true"><span class="p-halka"></span><span class="p-el">👆</span></div>`);
    document.getElementById("sahne").classList.add("demo");
    el("#demo-atla").addEventListener("click", () => { demoKapat(); H.menuAc(); });
  }
  function temizle() {
    ["demo-kalkan", "demo-yazi", "demo-atla", "parmak"].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); });
    const s = document.getElementById("sahne"); if (s) s.classList.remove("demo");
  }
  function demoKapat() { if (D.aktif) { D.iptal = true; D.aktif = false; } temizle(); H.durdur(false); }
  const demoAktif = () => !!D.aktif;
  function demoBaslat(opt) {
    if (D.aktif) return;
    demoKapat(); balonKapat(); H.paneliKapat();
    D = { aktif: true, iptal: false, bitti: false, hiz: (opt && opt.hiz) || 1, tok: ++tokSay, yaziAnahtar: "", sabah: -1, adimlar: 0 };
    H.panelAc(`<h2>▶ ${H.esc(H.t("dm_baslik"))}</h2><p>${H.esc(H.t("hazirlaniyorAlt"))}</p>`);
    setTimeout(() => {
      if (D.iptal) return;
      const d = demoGece(); H.paneliKapat(); katmanlar(); H.planBaslat("demo", d.kol, d.spec);
      oyna(D.tok).catch(e => { if (e !== IPTAL) { D.hata = String((e && e.stack) || e); demoKapat(); H.menuAc(); } });
    }, 40);
  }
  // ---- yardımcılar
  const bekle = ms => { const tok = D.tok; return new Promise((res, rej) => setTimeout(() => (D.iptal || D.tok !== tok ? rej(IPTAL) : res()), Math.max(5, ms / D.hiz))); };
  function yaz(anahtar, deg) { D.yaziAnahtar = anahtar; const y = document.getElementById("demo-yazi"); if (y) { y.textContent = H.t(anahtar, deg); y.classList.remove("yeni"); void y.offsetWidth; y.classList.add("yeni"); } D.adimlar++; }
  function merkez(hedef) {   // hedef: Element ya da {oda} | {nokta:{x,y}} (tuval koordinatı) → #alan içi piksel
    const alan = document.getElementById("alan").getBoundingClientRect();
    if (hedef instanceof Element) { try { hedef.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { /* eski tarayıcı */ } const r = hedef.getBoundingClientRect(); return { x: r.left + r.width / 2 - alan.left, y: r.top + r.height / 2 - alan.top }; }
    const r = H.cv.getBoundingClientRect(), p = hedef.nokta || H.NODES[hedef.oda];
    return { x: r.left + p.x / 224 * r.width - alan.left, y: r.top + p.y / 176 * r.height - alan.top };
  }
  async function git(hedef) {
    const f = document.getElementById("parmak"); if (!f) throw IPTAL;
    const m = merkez(hedef); f.style.transitionDuration = (0.8 / D.hiz) + "s"; f.style.left = m.x + "px"; f.style.top = m.y + "px"; f.classList.add("gor");
    await bekle(900);
  }
  async function dokun(fn) { const f = document.getElementById("parmak"); if (f) f.classList.add("bas"); await bekle(260); if (D.iptal) throw IPTAL; fn(); await bekle(380); if (f) f.classList.remove("bas"); }
  async function bekleKosul(fn, ms) { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > (ms || 60000) / Math.max(1, D.hiz / 2)) throw new Error("demo zaman aşımı"); await bekle(150); } }
  // ---- senaryo
  async function oyna(tok) {
    const C = H.C(), spec = C.spec, pl = demoGece().plan, th = spec.t[0], giris = th.giris;
    await yaz("dm_basla"); await bekle(2600);
    await git({ oda: giris }); yaz("dm_tehdit", { t: H.t("th_" + th.k + "_ad"), giris: H.odaAd(giris), hedef: H.odaAd(th.k === "bocek" ? K.EGG : K.DEPO) }); await bekle(4200);
    await git(el("#hamle")); yaz("dm_hamle", { ap: spec.ap }); await bekle(3400);
    const kenarlar = []; K.EDGES.forEach((e, i) => { if ((pl.muhur >> i) & 1) kenarlar.push(i); });
    if (kenarlar.length) {
      yaz("dm_kapatGec"); await git(el('[data-a="m-kapat"]')); await dokun(() => el('[data-a="m-kapat"]').click()); await bekle(900);
      for (const i of kenarlar) { yaz("dm_kapat", { a: H.odaAd(K.EDGES[i].a), b: H.odaAd(K.EDGES[i].b) }); await git({ nokta: H.ORTA[i] }); await dokun(() => H.muhurDegistir(i)); await bekle(2800); }
    }
    const atanan = []; (pl.yer || []).forEach((y, i) => { if (y >= 0 && y !== K.HOME) atanan.push(i); });
    if (atanan.length) {
      yaz("dm_gonderGec"); await git(el('[data-a="m-gonder"]')); await dokun(() => el('[data-a="m-gonder"]').click()); await bekle(900);
      for (const i of atanan) {
        const a = C.kol.ants[i], oda = pl.yer[i];
        await git(el(`.kar[data-i="${i}"]`)); await dokun(() => el(`.kar[data-i="${i}"]`).click());
        yaz("dm_karinca", { ad: H.adG(a.ad), oz: H.ozAd(a.tr), oda: H.odaAd(oda), neden: H.ozAciklama(a.tr) });
        await git({ oda }); await dokun(() => H.odaDokun(oda)); await bekle(3400);
      }
    }
    yaz("dm_hazir", { k: H.maliyet(), ap: spec.ap }); await git(el(".baslat")); await bekle(2000);
    await dokun(() => el(".baslat").click());
    H.pbHiz(D.hiz > 1 ? 2.4 * D.hiz : 1.8);
    const f = document.getElementById("parmak"); if (f) f.classList.remove("gor");
    yaz("dm_gece");
    await bekleKosul(() => H.faz() === "sabah", 90000);
    await bekle(500);
    yaz("dm_sabah" + D.sabah); await bekle(5200);
    demoSon();
  }
  function demoSabah(y) { if (D.aktif) D.sabah = Math.max(0, Math.min(3, y | 0)); }
  function demoSon() {
    if (D.iptal) return;
    D.bitti = true; demoKapat();
    H.panelAc(`<h2>🎓 ${H.esc(H.t("dm_baslik"))}</h2><p>${H.esc(H.t("dm_son"))}</p><button class="dugme" data-o="oyna">🌙 ${H.esc(H.t("dm_oyna"))}</button><button class="dugme ikinci" data-o="tekrar">↺ ${H.esc(H.t("dm_tekrar"))}</button><button class="dugme ikinci" data-o="menu">🏠 ${H.esc(H.t("menu"))}</button>`, panel => {
      panel.addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (!b) return; if (b.dataset.o === "tekrar") { H.paneliKapat(); demoBaslat(); } else if (b.dataset.o === "oyna") { H.geceKur("kamp"); } else H.menuAc(); });
    });
  }
  // ilk açılışta bir kez öneri (yalnız hiç gece oynamamış oyuncuya)
  function oner() {
    const S = H.S();
    if (D.aktif || S.kol || (S.stat && S.stat.hayatta > 0) || (S.ogr && S.ogr.demo)) return;
    S.ogr = S.ogr || {}; S.ogr.demo = true; H.kaydet();
    H.panelAc(`<h2>🎓 ${H.esc(H.t("dm_baslik"))}</h2><p>${H.esc(H.t("dm_oner"))}</p><button class="dugme" data-o="izle">▶ ${H.esc(H.t("dm_izle"))}</button><button class="dugme ikinci" data-o="sonra">${H.esc(H.t("dm_sonra"))}</button>`, panel => {
      panel.addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (!b) return; if (b.dataset.o === "izle") demoBaslat(); else H.menuAc(); });
    });
  }

  // ================================================================ ilk gece balonları (bağlama duyarlı)
  let bal = null;
  function balonKapat() { if (bal) { bal.remove(); bal = null; } }
  function balonBitir() { const S = H.S(); S.ogr = S.ogr || {}; if (H.C() && H.C().mod === "kamp" && H.C().spec.n === 1) { ["bt", "bk", "bg", "bb"].forEach(k => { S.ogr[k] = true; }); H.kaydet(); } balonKapat(); }
  function balon() {
    const C = H.C(), S = H.S();
    if (D.aktif || !C || H.faz() !== "plan" || C.mod !== "kamp" || C.spec.n !== 1 || H.katmanAcik()) { balonKapat(); return; }
    const og = S.ogr = S.ogr || {};
    const muhur = popc(C.plan.muhur), atanan = C.plan.yer.some(y => y >= 0);
    let degisti = false; const bay = k => { if (!og[k]) { og[k] = true; degisti = true; } };
    if (muhur || atanan) bay("bt"); if (muhur) bay("bk"); if (atanan) bay("bg");
    let hedef = null, anahtar = null, kapatAnahtar = null;
    const g = K.graf(C.spec.lv), yol = (K.onizle(C.G, 0).find(o => o.yol) || {}).yol || [];
    let sec = -1; for (let q = 1; q < yol.length; q++) { const e = g.mumkun.find(i => (K.EDGES[i].a === yol[q - 1] && K.EDGES[i].b === yol[q]) || (K.EDGES[i].b === yol[q - 1] && K.EDGES[i].a === yol[q])); if (e != null) { sec = e; break; } }
    if (!og.bt) { hedef = { oda: C.spec.t[0].giris }; anahtar = "bl_tehdit"; kapatAnahtar = "bt"; }
    else if (!og.bk && sec >= 0) { if (H.mod() !== "kapat") { hedef = el('[data-a="m-kapat"]'); anahtar = "bl_kapatDugme"; } else { hedef = { nokta: H.ORTA[sec] }; anahtar = "bl_kapatTas"; } }
    else if (!og.bg) { if (C.sec < 0) { hedef = el(".kar-k .kar"); anahtar = "bl_gonder"; } else { hedef = { oda: K.EGG }; anahtar = "bl_oda"; } }
    else if (!og.bb) { hedef = el(".baslat"); anahtar = "bl_baslat"; kapatAnahtar = "bb"; }
    if (degisti) H.kaydet();
    if (!hedef || !anahtar) { balonKapat(); return; }
    if (!bal) { bal = document.createElement("div"); bal.className = "balon"; bal.setAttribute("role", "status"); document.getElementById("alan").appendChild(bal); }
    bal.innerHTML = `<span>${H.esc(H.t(anahtar))}</span>${kapatAnahtar ? `<button type="button" class="balon-tamam">${H.esc(H.t("bl_tamam"))}</button>` : ""}`;
    bal.dataset.k = kapatAnahtar || "";
    const b = bal.querySelector(".balon-tamam"); if (b) b.addEventListener("click", () => { og[kapatAnahtar] = true; H.kaydet(); balon(); });
    konumla(hedef);
  }
  function konumla(hedef) {
    if (!bal) return;
    const alan = document.getElementById("alan").getBoundingClientRect(); let tx, ty, th = 0;
    if (hedef instanceof Element) { const r = hedef.getBoundingClientRect(); tx = r.left + r.width / 2 - alan.left; ty = r.top - alan.top; th = r.height; }
    else { const r = H.cv.getBoundingClientRect(), p = hedef.nokta || H.NODES[hedef.oda]; tx = r.left + p.x / 224 * r.width - alan.left; ty = r.top + p.y / 176 * r.height - alan.top; th = 14; }
    const bw = Math.min(bal.offsetWidth, alan.width - 16), bh = bal.offsetHeight;
    const yukari = ty - bh - 12 >= 4;   // sığıyorsa hedefin üstünde, değilse altında
    const top = yukari ? ty - bh - 12 : ty + th + 12, left = Math.max(8, Math.min(alan.width - bw - 8, tx - bw / 2));
    bal.style.left = left + "px"; bal.style.top = Math.max(4, Math.min(alan.height - bh - 4, top)) + "px";
    bal.classList.toggle("alta", !yukari); bal.style.setProperty("--ok", Math.max(10, Math.min(bw - 10, tx - left)) + "px");
  }
  window.addEventListener("resize", () => { if (bal) balon(); });

  return {
    kur(hook) { H = hook; K = hook.K; },
    nasilAc, oner, demoBaslat, demoAktif, demoSabah, demoKapat, balon, balonKapat, balonBitir,
    durum: () => ({ aktif: !!D.aktif, bitti: !!D.bitti, adimlar: D.adimlar | 0, sabah: D.sabah, hata: D.hata || null, yazi: D.yaziAnahtar || "" }),
    demoGece: () => { const d = demoGece(); return d && { tohum: d.kol.tohum, n: d.spec.n, plan: d.plan, t: d.spec.t, ok: d.ok }; }, DEMO
  };
})();
