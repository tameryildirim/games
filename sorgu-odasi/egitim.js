"use strict";
// Sorgu Odası · eğitim: (1) adım adım "Nasıl oynanır?" (10 sayfa, resimli), (2) kendi kendine oynayan örnek dava (parmak imleci + altyazı, Atla / Tekrar izle),
// (3) ilk davada bağlama duyarlı kısa balonlar. Oyuncunun kaydına (sorgu-odasi-v1) ve çekirdek verisine HİÇBİR ŞEY yazmaz;
// yalnız kendi bayraklarını "sorgu-odasi-egitim-v1" anahtarına yazar (örnek oyun görüldü mü, hangi balonlar gösterildi).
var SorguEgitim = (() => {
  const ANAHTAR = "sorgu-odasi-egitim-v1";
  const BALONLAR = ["o1", "o2", "o3", "o4"];
  const SAYFA_SAYISI = 10;

  // Elle tasarlanmış örnek dava: 3 şüpheli, kural R1 (yalnız suçlu yalan söyler). Tek çözüm: Mert. (testte çözücüyle doğrulanır)
  // Slot = şüpheli*3 + konu (0 alibi, 1 tanıklık, 2 kim yaptı). Mert yalancı; Selin ve Kaan dürüst.
  function ornekDava() {
    const kisi = (ad, rol, yer, gomlek, sapka, ek) => Object.assign({ ad, rol, yer, gomlek, ten: "#f1c6a0", sac: "#2a1a10", sapka, gozluk: false, biyik: false, sigara: false, atki: false, kravat: "#a02a2a" }, ek);
    const sup = [kisi("Mert", 0, 0, "#4a5a7a", 1, { biyik: true, sigara: true }), kisi("Selin", 3, 3, "#7a3a3a", 4, { ten: "#dba982" }), kisi("Kaan", 8, 2, "#3a6a52", 2, { gozluk: true, ten: "#b07a52" })];
    const s = (sp, t, p) => ({ sp, t, p, v: 0 });
    const st = [
      s(0, 0, { k: "N", a: 0 }), s(0, 1, { k: "A", a: 1 }), s(0, 2, { k: "E", a: 1, b: 2 }),
      s(1, 0, { k: "N", a: 1 }), s(1, 1, { k: "L", a: 0 }), s(1, 2, { k: "E", a: 0, b: 2 }),
      s(2, 0, { k: "N", a: 2 }), s(2, 1, { k: "N", a: 1 }), s(2, 2, { k: "E", a: 0, b: 1 }),
    ];
    return { n: 0, nS: 3, kural: { t: "R1", k: 0 }, sup, c: 0, m: 1, st, q: 4, par: 3, mstar: 3, tm: 9, nH: 3, dava: 0, tur: null, yeni: null, ornek: true };
  }
  const ORNEK_SLOTLAR = [1, 4, 7];   // tanıklıklar: üç ifade yeter

  function kur(ic) {
    const $ = id => document.getElementById(id), t = ic.t;
    let E = { demo: 0, ogr: [] };
    try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k && typeof k === "object") E = Object.assign(E, k); } catch (e) {}
    if (!Array.isArray(E.ogr)) E.ogr = [];
    const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(E)); } catch (e) {} };

    // ------------------------------------------------------------ şablondan örnek ifade (oyunla aynı çeviri kalıpları)
    const kalip = (key, a, b, v) => { const st = t("st"), arr = st[key] || []; const x = arr[(v || 0) % Math.max(1, arr.length)] || ""; return x.split("{a}").join(a || "").split("{b}").join(b || "").split("{y}").join(t("yerler")[0]); };
    const ifadeKutu = (ad, metin, renk) => `<div class="eg-ifade"><i style="background:${renk || "#4a5a7a"}"></i><div><b>${ad}</b><br>«${metin}»</div></div>`;

    // ------------------------------------------------------------ nasıl oynanır: 10 sayfa
    const SAYFALAR = [
      { t: "n1t", m: "n1", fig: () => `<div class="eg-yuzler"><span class="eg-yuz" style="background:#4a5a7a">🙂</span><span class="eg-yuz" style="background:#7a3a3a">😐</span><span class="eg-yuz eg-hedef" style="background:#3a6a52">🕵️</span><em class="eg-lup">🔎</em></div>` },
      { t: "n2t", m: "n2", fig: () => `<div class="eg-tuslar"><span class="eg-parmak">👆</span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>…</kbd><kbd>6</kbd> <kbd>P</kbd><kbd>Esc</kbd></div>` },
      { t: "n3t", m: "n3", fig: () => `<div class="eg-konular">${t("konu").map(k => `<span class="eg-konu">${k}<small>❓ −1</small></span>`).join("")}<span class="eg-sayac">❓ 3/4</span></div>` },
      { t: "n4t", m: "n4", fig: () => ["A", "N", "L", "H", "E", "S", "D"].map(k => ifadeKutu("Selin", kalip(k, "Mert", "Kaan", 0), "#7a3a3a")).join("") },
      { t: "n5t", m: "n5", fig: () => ["R1", "R2", "R3", "R4"].map(r => `<div class="eg-kural"><b>${r}</b> ${t("kural")[r].split("{k}").join("2")}</div>`).join("") },
      { t: "n6t", m: "n6", fig: () => `<div class="eg-defter"><span>${t("sucluMu")}<b>${t("sucluDeger")[1]} ✔</b></span><span>${t("soz")}<b>${t("sozDeger")[2]} 🤥</b></span><span>${t("sucluMu")}<b>${t("sucluDeger")[2]} ❗</b></span></div>` },
      { t: "n7t", m: "n7", fig: () => `<div class="eg-sucla"><span class="eg-btn">🔎 ${t("suclaBtn")}</span><span class="eg-can">♥♥♡</span><span class="eg-yildiz"><b>★★★</b></span></div>` },
      { t: "n8t", m: "n8", fig: () => `<div class="eg-buyuk">💡</div>` },
      { t: "n9t", m: "n9", fig: () => `<div class="eg-buyuk">⚠️</div>` },
      { t: "n10t", m: "d5", fig: () => `<div class="eg-kural"><b>⚖</b> ${t("kural").R1}</div>` + ifadeKutu("Mert", kalip("A", "Selin"), "#4a5a7a") + ifadeKutu("Selin", kalip("L", "Mert"), "#7a3a3a") + ifadeKutu("Kaan", kalip("N", "Selin"), "#3a6a52"), son: "d6" },
    ];
    let sf = 0;
    function nasilAc(a) {
      sf = Math.max(0, Math.min(SAYFA_SAYISI - 1, a == null ? sf : a));
      const p = SAYFALAR[sf], dots = SAYFALAR.map((_, i) => `<i class="${i === sf ? "on" : ""}"></i>`).join("");
      ic.panel(`<div class="eg-nasil"><h2>${t("nasil")}</h2><div class="eg-fig">${p.fig()}</div><h3>${t(p.t)}</h3><div class="yazi">${t(p.m)}${p.son ? "<br><br>" + t(p.son) : ""}</div>
        <div class="eg-dots" aria-hidden="true">${dots}</div><div class="eg-gez"><button class="dugme ikinci" data-e="geri" ${sf === 0 ? "disabled" : ""} aria-label="${t("nGeri")}">◀</button><span>${t("sayfa", { a: sf + 1, b: SAYFA_SAYISI })}</span><button class="dugme ikinci" data-e="ileri" ${sf === SAYFA_SAYISI - 1 ? "disabled" : ""} aria-label="${t("nIleri")}">▶</button></div>
        <button class="dugme" data-e="demo">▶ ${t("demoIzle")}</button><button class="dugme ikinci" data-a="menu">${t("kapat")}</button></div>`);
    }
    ic.katman.addEventListener("click", e => {
      const el = e.target.closest("[data-e]"); if (!el) return;
      const a = el.dataset.e;
      if (a === "ileri") nasilAc(sf + 1); else if (a === "geri") nasilAc(sf - 1);
      else if (a === "demo") demoBaslat();
      else if (a === "ilkIzle") demoBaslat();
      else if (a === "ilkAtla") { E.demo = 1; kaydet(); ic.menuAc(); }
    });

    // ------------------------------------------------------------ ilk açılış önerisi (bir kez)
    function ilkMenu() {
      if (E.demo || demoVar) return false;
      E.demo = 1; kaydet();
      ic.panel(`<h2>🕵️ ${t("demoEtiket")}</h2><p>${t("demoSor")}</p><button class="dugme" data-e="ilkIzle">▶ ${t("demoBasla")}</button><button class="dugme ikinci" data-e="ilkAtla">${t("demoAtla")}</button>`);
      return true;
    }

    // ------------------------------------------------------------ örnek oyun (demo)
    let demoVar = false, jeton = null, kap = null;
    function demoBaslat() {
      demoDurdur(true);
      jeton = { iptal: false }; demoVar = true; demoBitti = false; E.demo = 1; kaydet();
      kap = document.createElement("div"); kap.id = "eg-demo"; kap.className = "eg-demo";
      kap.innerHTML = `<div class="eg-blok"></div><div class="eg-alt" role="status" aria-live="polite"><div class="eg-yaz"></div><div class="eg-dugmeler"><button type="button" class="eg-atla" data-d="atla">${t("demoAtla")} ⏭</button></div></div><div class="eg-el" aria-hidden="true">👆</div>`;
      document.body.appendChild(kap);
      kap.addEventListener("click", e => { const d = e.target.closest("[data-d]"); if (!d) return; if (d.dataset.d === "atla") demoDurdur(); else if (d.dataset.d === "tekrar") demoBaslat(); else if (d.dataset.d === "oyna") { demoDurdur(true); ic.basla(Math.min(ic.S().max, 1000)); } });
      ic.bekle(true);
      calistir(jeton).catch(() => {});
    }
    function demoDurdur(sessiz) {
      if (jeton) jeton.iptal = true; jeton = null;
      if (kap) { kap.remove(); kap = null; }
      if (demoVar) { demoVar = false; ic.bekle(false); if (!sessiz) ic.menuAc(); }
    }
    const yazi = (m) => { if (!kap) return; const y = kap.querySelector(".eg-yaz"); y.textContent = m; y.classList.remove("yeni"); void y.offsetWidth; y.classList.add("yeni"); };
    const bk = (tok, ms) => new Promise((ok, no) => setTimeout(() => (tok.iptal ? no(0) : ok()), ic.azHareket() ? Math.min(ms, 350) : ms));
    const sec = s => document.querySelector(s);
    async function git(tok, el) {
      if (!el || !kap) return;
      try { el.scrollIntoView({ block: "nearest" }); } catch (e) {}
      const r = el.getBoundingClientRect(), f = kap.querySelector(".eg-el");
      f.style.left = Math.round(r.left + r.width / 2) + "px"; f.style.top = Math.round(r.top + r.height / 2) + "px"; f.classList.add("goster");
      await bk(tok, 800);
    }
    async function dokun(tok, s) {
      const el = sec(s); if (!el) return;
      await git(tok, el);
      const f = kap && kap.querySelector(".eg-el"); if (f) f.classList.add("tap");
      await bk(tok, 220);
      el.click();
      if (f) f.classList.remove("tap");
      await bk(tok, 500);
    }
    const vurgu = (s, ms) => { const el = sec(s); if (el) { el.classList.add("eg-vurgu"); setTimeout(() => el.classList.remove("eg-vurgu"), ms); } };
    const ifadeSoyle = (sl) => t("dIfade", { ad: ic.ad(ic.L(), ic.L().st[sl].sp), s: ic.ifadeMetni(sl) });
    async function calistir(tok) {
      ic.basla(0, { dava: ornekDava(), demo: true });
      await bk(tok, 600);
      yazi(t("d1")); vurgu(".kural", 3500); await bk(tok, 5200);
      yazi(t("d2"));
      await dokun(tok, '#masa [data-a="supheli"][data-i="0"]');
      await dokun(tok, '#masa [data-a="sor"][data-sl="1"]');
      yazi(ifadeSoyle(1)); await bk(tok, 4200);
      yazi(t("d3"));
      await dokun(tok, '#masa [data-a="supheli"][data-i="1"]');
      await dokun(tok, '#masa [data-a="sor"][data-sl="4"]');
      yazi(ifadeSoyle(4)); await bk(tok, 4200);
      yazi(t("d4"));
      await dokun(tok, '#masa [data-a="supheli"][data-i="2"]');
      await dokun(tok, '#masa [data-a="sor"][data-sl="7"]');
      yazi(ifadeSoyle(7)); await bk(tok, 4200);
      yazi(t("d5")); await bk(tok, 9500);
      yazi(t("d6")); await bk(tok, 5200);
      yazi(t("d7"));
      await dokun(tok, '#masa [data-a="supheli"][data-i="0"]');
      await dokun(tok, '#masa [data-a="isaretL"]');
      await dokun(tok, '#masa [data-a="isaretL"]');
      await bk(tok, 1200);
      yazi(t("d8"));
      await dokun(tok, '#masa [data-a="sucla"]');
      await dokun(tok, '#katman [data-a="onay"]');
      await bk(tok, 1600);
      yazi(t("d9"));
      const d = kap.querySelector(".eg-dugmeler");
      d.innerHTML = `<button type="button" class="eg-atla" data-d="tekrar">↻ ${t("demoTekrar")}</button><button type="button" class="eg-atla eg-ana" data-d="oyna">▶ ${t("demoOyna")}</button><button type="button" class="eg-atla" data-d="atla">${t("kapat")}</button>`;
      kap.querySelector(".eg-el").classList.remove("goster");
      kap.querySelector(".eg-blok").style.pointerEvents = "none";
      demoBitti = true;
    }
    let demoBitti = false;

    // ------------------------------------------------------------ ilk davada bağlama duyarlı balonlar
    function balon(L, G) {
      if (demoVar || !L || !G || L.n !== 1 || L.ornek || G.bitti) return;
      const ap = $("masa"); if (!ap || ap.querySelector(".eg-balon")) return;
      const adet = G.acik.length;
      const id = adet === 0 ? "o1" : adet === 1 ? "o2" : adet === 2 ? "o3" : "o4";
      if (E.ogr.includes(id)) return;
      const hedef = id === "o1" ? ap.querySelector('.konu[data-a="sor"]') : id === "o2" ? ap.querySelector(".kural") : id === "o3" ? ap.querySelector(".defter") : ap.querySelector(".suclaBtn");
      if (!hedef) return;
      const b = document.createElement("div"); b.className = "eg-balon"; b.setAttribute("role", "note");
      b.innerHTML = `<span>${t(id)}</span><button type="button" data-o="${id}">${t("oTamam")}</button>`;
      hedef.parentNode.insertBefore(b, hedef);
      b.querySelector("button").addEventListener("click", e => { e.stopPropagation(); E.ogr.push(id); kaydet(); b.remove(); });
    }
    return { ornekDava, ORNEK_SLOTLAR, nasilAc, ilkMenu, demoBaslat, demoDurdur, balon, durum: () => ({ demoVar, demoBitti, E }), SAYFA_SAYISI };
  }
  return { kur, ornekDava, ORNEK_SLOTLAR, SAYFA_SAYISI };
})();
