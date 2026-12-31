"use strict";
// Zincir Reaksiyon · eğitim: (1) adım adım "Nasıl oynanır?" (9 sayfa, resimli), (2) kendi kendine oynayan örnek oyun (parmak imleci + altyazı, Atla / Tekrar izle),
// (3) ilk seviyelerde bağlama duyarlı kısa balonlar. Oyuncunun kaydına (zincir-reaksiyon-v1) ve çekirdek verisine HİÇBİR ŞEY yazmaz;
// yalnız kendi bayraklarını "zincir-reaksiyon-egitim-v1" anahtarına yazar (örnek oyun görüldü mü, hangi balonlar gösterildi).
var ZincirEgitim = (() => {
  const ANAHTAR = "zincir-reaksiyon-egitim-v1";
  const SAYFA_SAYISI = 9;

  // Elle tasarlanmış örnek seviye (5x3). Doğru çözüm: parça (1,1), kıvılcım (0,1) → 5 tur. Yanlış deneme: parça (1,0) → yalnız ilk bomba patlar.
  function ornekSeviye() { return ZR.ornekSeviye(); }

  function kur(ic) {
    const $ = id => document.getElementById(id), t = ic.t;
    let E = { demo: 0, ogr: [] };
    try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k && typeof k === "object") E = Object.assign(E, k); } catch (e) {}
    if (!Array.isArray(E.ogr)) E.ogr = [];
    const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(E)); } catch (e) {} };

    // ------------------------------------------------------------ küçük şekil yardımcıları (tıklanmaz)
    // hücre: [emoji, sınıf, sağ-alt işaret, sol-üst işaret]
    const h = (e, c, i, u) => `<span class="eg-h ${c || ""}">${e || ""}${u ? "<u>" + u + "</u>" : ""}${i ? "<i>" + i + "</i>" : ""}</span>`;
    const izg = (cols, cells) => `<div class="eg-izg" style="grid-template-columns:repeat(${cols},38px)">${cells.map(c => (typeof c === "string" ? h(c) : h(c[0], c[1], c[2], c[3]))).join("")}</div>`;
    const B = "💣", _ = ["", "bos"], OKI = '<span class="eg-ok" aria-hidden="true">→</span>';

    // ------------------------------------------------------------ nasıl oynanır: 9 sayfa
    const SAYFALAR = [
      { t: "n1t", m: "n1", fig: () => `<div class="eg-satir">${h(B)}${OKI}${h(B)}${OKI}${h(B)}<span class="eg-ok">💥×3</span></div>` },
      { t: "n2t", m: "n2", fig: () => `<div class="eg-satir">${h(B, "", "", "🔥")}${h(B, "", "", "")}${h(B)}<span class="eg-btn">${t("atesle")}</span></div><div class="eg-satir">${h(B, "", "", "1")}${h(B, "", "", "2")}${h(B, "", "", "3")}</div>` },
      { t: "n3t", m: "n3", fig: () => izg(3, [["", "yok", "✗"], ["", "ok1", "✓"], ["", "yok", "✗"], ["", "ok1", "✓"], B, ["", "ok1", "✓"], ["", "yok", "✗"], ["", "ok1", "✓"], ["", "yok", "✗"]]) },
      { t: "n4t", m: "n4", fig: () => `<div class="eg-satir">${h(B)}${h("", "bos")}${h(B)}${OKI}${h(B)}${h(B, "ok1")}${h(B)}</div><div class="eg-satir"><span class="eg-ok">🎒</span>${h(B, "ok1")}<span class="eg-ok">↑</span></div>` },
      { t: "n5t", m: "n5", fig: () => `<div class="eg-satir">${izg(4, ["🧨", _, _, B])}</div>${izg(3, [B, _, _, _, "🛢️", _, _, _, B])}` },
      { t: "n6t", m: "n6", fig: () => izg(3, [B, "🧂", ["💣", "yok", "✗"]]) },
      { t: "n7t", m: "n7", fig: () => `<div class="eg-satir">${izg(4, [["🚀", "", "→"], _, _, B])}<span class="eg-btn">↻</span></div>${izg(4, [B, _, _, ["🚀", "yok", "→"]])}` },
      { t: "n8t", m: "n8", fig: () => `<div class="eg-satir">${h(B, "", "", "1")}${h(B, "", "", "2")}${h(B, "", "", "3")}${h("🧂", "")}</div>` },
      { t: "n9t", m: "n9", fig: () => `<div class="eg-satir"><span class="eg-can">♥♥♥</span><span class="eg-yildiz"><b>★★★</b></span><span class="eg-btn">${t("atesle")}</span></div>` },
    ];
    let sf = 0;
    function nasilAc(a) {
      sf = Math.max(0, Math.min(SAYFA_SAYISI - 1, a == null ? sf : a));
      const p = SAYFALAR[sf], dots = SAYFALAR.map((_x, i) => `<i class="${i === sf ? "on" : ""}"></i>`).join("");
      ic.panel(`<div class="eg-nasil"><h2>${t("nasil")}</h2><div class="eg-fig">${p.fig()}</div><h3>${t(p.t)}</h3><div class="yazi">${t(p.m)}</div>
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
      ic.panel(`<h2>💥 ${t("demoEtiket")}</h2><p>${t("demoSor")}</p><button class="dugme" data-e="ilkIzle">▶ ${t("demoBasla")}</button><button class="dugme ikinci" data-e="ilkAtla">${t("demoAtla")}</button>`);
      return true;
    }

    // ------------------------------------------------------------ örnek oyun (demo)
    let demoVar = false, demoBitti = false, jeton = null, kap = null;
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
    const yazi = m => { if (!kap) return; const y = kap.querySelector(".eg-yaz"); y.textContent = m; y.classList.remove("yeni"); void y.offsetWidth; y.classList.add("yeni"); };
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
    // ateşleme animasyonu bitene (kurma/sonuç durumuna dönene) kadar bekler; azaltılmış harekette de doğru çalışır
    async function animBekle(tok, ek) {
      await bk(tok, 300);
      for (let i = 0; i < 200 && ic.durum() === "atesleme"; i++) await new Promise((ok, no) => setTimeout(() => (tok.iptal ? no(0) : ok()), 100));
      await bk(tok, ek);
    }
    const hucreS = (x, y) => '#tahta [data-a="hucre"][data-x="' + x + '"][data-y="' + y + '"]';
    async function calistir(tok) {
      ic.basla(0, { dava: ornekSeviye(), demo: true });
      await bk(tok, 600);
      yazi(t("d1")); vurgu("#tahta", 3500); await bk(tok, 4500);
      yazi(t("d2")); await bk(tok, 4500);
      yazi(t("d3"));
      await dokun(tok, '#canta [data-a="parca"][data-i="0"]');
      await dokun(tok, hucreS(1, 0));
      yazi(t("d4"));
      await dokun(tok, hucreS(0, 1));
      await dokun(tok, '#eylem [data-a="atesle"]');
      await animBekle(tok, 800);
      const G = ic.G(); yazi(t("d5", { n: G && G.son ? G.son.r.kalan.length : 4 })); await bk(tok, 5200);
      yazi(t("d6"));
      await dokun(tok, '#canta [data-a="parca"][data-i="0"]');
      await dokun(tok, hucreS(1, 1));
      yazi(t("d7")); await bk(tok, 3200);
      yazi(t("d8"));
      await dokun(tok, '#eylem [data-a="atesle"]');
      await animBekle(tok, 1200);
      yazi(t("d9")); await bk(tok, 6500);
      yazi(t("d10"));
      const d = kap.querySelector(".eg-dugmeler");
      d.innerHTML = `<button type="button" class="eg-atla" data-d="tekrar">↻ ${t("demoTekrar")}</button><button type="button" class="eg-atla eg-ana" data-d="oyna">▶ ${t("demoOyna")}</button><button type="button" class="eg-atla" data-d="atla">${t("kapat")}</button>`;
      kap.querySelector(".eg-el").classList.remove("goster");
      kap.querySelector(".eg-blok").style.pointerEvents = "none";
      demoBitti = true;
    }

    // ------------------------------------------------------------ ilk seviyelerde bağlama duyarlı balonlar
    function balon(L, G) {
      const yer = $("balon-yeri"); if (!yer) return;
      const mevcut = yer.firstElementChild;
      const kapat = () => { if (mevcut) yer.innerHTML = ""; document.querySelectorAll(".eg-vurgu").forEach(x => x.classList.remove("eg-vurgu")); };
      if (demoVar || !L || !G || L.ornek || G.bitti || G.mod === "demo" || (L.n !== 1 && L.n !== 4)) return kapat();
      const id = L.n === 1 ? (G.kivilcim == null ? "o1" : "o2") : (G.yerles.some(p => p) ? "o4" : "o3");
      const hedef = id === "o1" ? document.querySelector('#tahta .hucre:not(.bos):not(.t-tuz)') : id === "o3" ? document.querySelector("#canta .yuva") : document.querySelector('#eylem [data-a="atesle"]');
      document.querySelectorAll(".eg-vurgu").forEach(x => x.classList.remove("eg-vurgu"));
      if (mevcut && mevcut.dataset.id === id) { if (hedef) hedef.classList.add("eg-vurgu"); return; }
      yer.innerHTML = "";
      if (E.ogr.includes(id)) return;
      const b = document.createElement("div"); b.className = "eg-balon"; b.dataset.id = id; b.setAttribute("role", "note");
      b.innerHTML = `<span>${t(id)}</span><button type="button" data-o="${id}">${t("oTamam")}</button>`;
      yer.appendChild(b); E.ogr.push(id); kaydet();
      if (hedef) hedef.classList.add("eg-vurgu");
      b.querySelector("button").addEventListener("click", e => { e.stopPropagation(); yer.innerHTML = ""; document.querySelectorAll(".eg-vurgu").forEach(x => x.classList.remove("eg-vurgu")); });
    }
    return { ornekSeviye, nasilAc, ilkMenu, demoBaslat, demoDurdur, balon, durum: () => ({ demoVar, demoBitti, E }), SAYFA_SAYISI };
  }
  return { kur, ornekSeviye, SAYFA_SAYISI };
})();
