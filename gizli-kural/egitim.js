"use strict";
// Gizli Kural · eğitim: (1) "Nasıl oynanır?" (adım adım, resimli/animasyonlu, 16 dilde), (2) otomatik örnek oyun (parmak imleci + altyazı),
// (3) ilk bölümde bağlama duyarlı balonlar game.js'te (balon()). Örnek oyun ve ekranlar oyuncunun hiçbir kaydına yazmaz.
(function () {
  const IC = window.GKIC;
  if (!IC) return;
  const $ = id => document.getElementById(id);
  const t = IC.t, esc = IC.esc;
  const K = (c, s, n) => ({ c, s, n });

  // ================================================================ Nasıl oynanır? · resimler (canvas, 224×84 mantıksal piksel)
  const FW = 224, FH = 84;
  function metin(c, s, x, y, renk, px, hiza) {
    c.save(); c.fillStyle = renk; c.font = "800 " + px + "px sans-serif"; c.textBaseline = "middle"; c.textAlign = hiza || "center"; try { c.direction = "ltr"; } catch (e) {}
    c.fillText(s, x, y); c.restore();
  }
  const emoji = (c, e, x, y, px) => metin(c, e, x, y, "#000", px);
  const lamba = (c, x, y, v) => { IC.disk(c, x, y, 10, "#0b1424"); IC.disk(c, x, y, 8, v === null ? "#46586f" : v ? "#3ccf5a" : "#e8453c"); };
  const parmak = (c, x, y, tt) => emoji(c, "👆", x, y + 11 + Math.sin(tt * 5) * 3, 20);
  const kart = (c, x, y, k, st, sc) => IC.kartCiz(c, x, y, k, sc || 2, st || {});
  const kabulRed = (c, v, x, y, w) => IC.yazT(c, v ? t("kabulEt") : t("redEt"), x, y, v ? "#7dff9c" : "#ff8f86", 2, w);
  function makine(c, x, y, w, v, k1) {
    IC.R(c, x, y, w, 40, "#2a3b55"); IC.R(c, x, y, w, 2, "#4a6a99"); IC.R(c, x, y + 38, w, 2, "#16233a");
    IC.R(c, x + 6, y + 8, 25, 24, "#09101c");
    if (k1) kart(c, x + 8, y + 13, k1, { sel: false }, 1); else IC.yazT(c, "?", x + 16, y + 12, "#2c4a74", 2, 10);
    lamba(c, x + 48, y + 20, v);
  }
  function chip(c, s, x, y, renk, on) {
    c.save(); c.font = "800 11px sans-serif"; const w = c.measureText(s).width + 14; c.restore();
    c.fillStyle = on ? "#ffc54a" : "#264063"; c.fillRect(x, y - 9, w, 18); c.fillStyle = "#000"; c.fillRect(x, y - 9, w, 2); c.fillRect(x, y + 7, w, 2);
    metin(c, s, x + w / 2, y, on ? "#2b1d05" : renk || "#e8f1ff", 11);
    return w;
  }
  const FIG = [
    (c, tt) => { const v = (tt % 3) < 1.5; kart(c, 8, 22, K(0, 0, 3)); metin(c, "→", 62, 42, "#94a9c8", 16); makine(c, 76, 22, 92, v); kabulRed(c, v, 176, 36, 46); },
    (c, tt) => { const p = (tt % 3) > 1.2; [K(0, 0, 3), K(1, 1, 5), K(2, 2, 7), K(3, 3, 2)].forEach((k, i) => kart(c, 11 + i * 52, 22, k, { sel: i === 1 && p }));
      parmak(c, 11 + 52 + 23, p ? 34 : 38, tt); },
    (c, tt) => { const ph = tt % 3.2, v = ph > 1.4 ? true : null; makine(c, 8, 22, 92, v, K(0, 0, 3)); if (v) IC.yazT(c, t("kabulEt"), 106, 36, "#7dff9c", 2, 40);
      IC.R(c, 152, 26, 62, 32, "#e0a02c"); IC.R(c, 152, 26, 62, 3, "#ffd56a"); IC.yazT(c, t("sor"), 158, 38, "#2b1d05", 2, 50); parmak(c, 184, ph > 1 ? 44 : 50, tt); },
    (c, tt) => { IC.R(c, 6, 4, 212, 78, "#0a1526"); IC.R(c, 6, 4, 212, 1, "#2c4a74"); IC.yazT(c, t("deney"), 12, 8, "#5ad1ff", 1, 200);
      const l = [[K(0, 0, 3), 1], [K(1, 0, 5), 0], [K(0, 1, 4), 1], [K(1, 1, 2), 0], [K(2, 2, 7), 0], [K(0, 2, 1), 1], [K(2, 0, 6), 0], [K(1, 2, 8), 0]], n = Math.min(l.length, 2 + Math.floor(tt * 1.5) % 7);
      l.slice(0, n).forEach(([k, v], j) => { const x = 12 + (j % 4) * 51, y = 20 + ((j / 4) | 0) * 28; kart(c, x, y, k, {}, 1); IC.R(c, x + 23, y + 2, 9, 9, v ? "#2a9d44" : "#c8342b"); IC.glif(c, v ? IC.GL_OK : IC.GL_RED, 5, x + 25, y + 4, "#fff"); }); },
    (c, tt) => { const ph = tt % 4, on1 = ph > 1, on2 = ph > 2.6; let x = 8; x += chip(c, on1 ? t("renk")[0] : t("secilmedi"), x, 28, "#94a9c8", !on1) + 6;
      x += chip(c, t("ve"), x, 28, "#ffc54a") + 6; x += chip(c, on2 ? t("sekil")[0] : t("secilmedi"), x, 28, "#94a9c8", !on2) + 6;
      chip(c, t("degil"), 8, 58, "#e8453c"); chip(c, t("parca"), 8 + 60, 58, "#ffc54a"); chip(c, t("kontrol") + " ✓", 8 + 130, 58, "#7dff9c"); parmak(c, on2 ? 130 : on1 ? 44 : 30, on2 ? 60 : 30, tt); },
    (c, tt) => { kart(c, 8, 22, K(0, 0, 3), { sel: true, no: "1" }); metin(c, "+", 62, 42, "#94a9c8", 18); kart(c, 72, 22, K(0, 2, 8), { sel: true, no: "2" });
      const v = (tt % 3) < 1.5; lamba(c, 150, 42, v); kabulRed(c, v, 164, 36, 56); IC.yazT(c, t("a_ar"), 8, 70, "#94a9c8", 1, 208); },
    (c, tt) => { for (let i = 0; i < 3; i++) IC.glif(c, IC.GL_KALP, 7, 14 + i * 20, 8, i < 2 || (tt % 2) < 1 ? "#ff5a7a" : "#3a3550", 2);
      emoji(c, "💡", 24, 52, 22); metin(c, "→", 54, 52, "#94a9c8", 16); metin(c, "★★☆", 98, 52, "#ffc54a", 20); metin(c, "★★★", 178, 30, (tt % 1.6) < .8 ? "#ffd56a" : "#ffc54a", 26); IC.yazT(c, "0 ✗ · ≤ par", 130, 62, "#94a9c8", 1, 90); },
    (c, tt) => { const r = tt % 3; chip(c, t("renk")[0], 8, 12, "#e8f1ff", true);
      [K(0, 0, 3), K(0, 1, 4), K(1, 0, 5)].forEach((k, i) => kart(c, 8 + i * 52, 26, k, { bil: i < 2 ? 1 : 2, cfl: i === 2 && r > 1.5 }));
      metin(c, "✓", 186, 46, "#7dff9c", 34); },
    (c, tt) => { [K(0, 0, 3), K(1, 1, 6), K(2, 2, 9), K(3, 3, 2)].forEach((k, i) => kart(c, 11 + i * 52, 22, k, { sel: (Math.floor(tt * 1.2) % 4) === i })); },
    (c, tt) => { [K(0, 0, 3), K(0, 1, 4), K(0, 2, 1)].forEach((k, i) => kart(c, 10 + i * 52, 2, k, { bil: 1 })); [K(1, 0, 5), K(2, 1, 2)].forEach((k, i) => kart(c, 10 + i * 52, 42, k, { bil: 2 }));
      metin(c, "✓", 186, 22, "#7dff9c", 26); metin(c, "✗", 128, 62, "#ff8f86", 26); metin(c, "?", 186, 62, (tt % 1.4) < .7 ? "#ffc54a" : "#94a9c8", 26); },
    (c, tt) => { [K(0, 0, 3), K(0, 1, 4)].forEach((k, i) => kart(c, 4 + i * 50, 22, k, { bil: 1 })); kart(c, 104, 22, K(1, 0, 5), { bil: 2 });
      chip(c, "= " + t("renk")[0], 156, 42, "#2b1d05", (tt % 2) < 1.2); },
    (c, tt) => { kart(c, 24, 22, K(1, 1, 2), { bil: 2 }); metin(c, "≠", 88, 42, "#94a9c8", 24); chip(c, t("renk")[0], 112, 42, "#e8f1ff", true); emoji(c, "🔍", 184, 42 + Math.sin(tt * 3) * 3, 26); },
    (c, tt) => { emoji(c, "⚠️", 112 + Math.sin(tt * 4) * 3, 24, 30); kart(c, 8, 38, K(0, 0, 3), { bil: 1 }); kart(c, 170, 38, K(1, 1, 2), { bil: 2 }); metin(c, "?", 112, 58, "#ffc54a", 24); },
  ];

  function sayfalar() {
    const n = IC.tx("e.nasil") || [], ip = IC.tx("e.ipuclari") || [], h = IC.tx("e.hatalar") || [], et = IC.tx("e.etiketler") || ["", "", ""];
    const l = n.map((p, i) => ({ fig: i, et: et[0], b: p[0], x: p[1] }));
    ip.forEach((p, i) => l.push({ fig: 8 + i, et: et[1], b: "💡 " + p[0], x: p[1] }));
    l.push({ fig: 12, et: et[2], b: "⚠️ " + et[2], x: h.map(s => "• " + s).join("\n") });
    return l;
  }
  let nsayfa = 0, nasilRaf = 0;
  function nasil(i) {
    nsayfa = IC.clamp(i == null ? 0 : i, 0, 12);
    const l = sayfalar(), p = l[nsayfa], rtl = IC.dil() === "ar";
    IC.panel(`<div class="nasil"><div class="nasil-ust">${esc(p.et)} · ${nsayfa + 1}/${l.length}</div>
      <canvas id="nasil-fig" class="nasil-fig" width="${FW * 2}" height="${FH * 2}" aria-hidden="true"></canvas>
      <h2>${esc(p.b)}</h2><p>${esc(p.x).replace(/\n/g, "<br>")}</p>
      <div class="nasil-nav"><button class="dugme ikinci" id="n-geri" type="button" aria-label="${esc(t("geri"))}" ${nsayfa === 0 ? "disabled" : ""}>${rtl ? "▶" : "◀"}</button>
        <div class="noktalar" aria-hidden="true">${l.map((_, k) => `<i class="${k === nsayfa ? "on" : ""}"></i>`).join("")}</div>
        <button class="dugme ikinci" id="n-ileri" type="button" aria-label="${esc(t("ileri"))}" ${nsayfa === l.length - 1 ? "disabled" : ""}>${rtl ? "◀" : "▶"}</button></div>
      <button class="dugme" id="n-ornek" type="button">🎬 ${esc(t("ornek"))}</button><button class="dugme ikinci" id="n-kapat" type="button">${esc(t("menu"))}</button></div>`);
    $("n-geri").onclick = () => nasil(nsayfa - 1); $("n-ileri").onclick = () => nasil(nsayfa + 1);
    $("n-ornek").onclick = () => demoBaslat(); $("n-kapat").onclick = () => IC.menuAc();
    const cv = $("nasil-fig"), x = cv.getContext("2d"), f = FIG[p.fig];
    cancelAnimationFrame(nasilRaf);
    const ciz = ts => {
      if (!cv.isConnected) return;
      x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; x.fillStyle = "#0d1b2e"; x.fillRect(0, 0, FW, FH);
      try { f(x, IC.azHareket() ? 1.8 : ts / 1000); } catch (e) { console.error(e); }
      if (!IC.azHareket()) nasilRaf = requestAnimationFrame(ciz);
    };
    ciz(0); if (!IC.azHareket()) nasilRaf = requestAnimationFrame(ciz);
  }

  // ================================================================ Örnek oyun (demo)
  let kimlik = 0, durumD = "yok", kap = null, kalkan = null, el = null, yaziEl = null;
  window.GKIC.demoHiz = 1;   // test: küçük değer demoyu hızlandırır
  function demoUI() {
    if (kap) return;
    kalkan = document.createElement("div"); kalkan.id = "demo-kalkan"; kalkan.className = "gizli";
    kap = document.createElement("div"); kap.id = "demo-kap"; kap.className = "gizli";
    kap.innerHTML = `<div id="demo-yazi" role="status" aria-live="polite"></div><div id="demo-dugmeler"><button id="demo-atla" class="dugme ikinci" type="button"></button><button id="demo-tekrar" class="dugme ikinci" type="button"></button></div>`;
    el = document.createElement("div"); el.id = "demo-el"; el.className = "gizli"; el.setAttribute("aria-hidden", "true"); el.textContent = "👆";
    document.body.append(kalkan, kap, el);
    yaziEl = $("demo-yazi");
    $("demo-atla").onclick = () => { demoKapat(); IC.menuAc(); };
    $("demo-tekrar").onclick = () => demoBaslat();
  }
  function demoKapat() { kimlik++; durumD = "yok"; if (!kap) return; kalkan.classList.add("gizli"); kap.classList.add("gizli"); el.classList.add("gizli"); }
  function demoBolum() {
    const kartlar = [K(0, 0, 3), K(1, 0, 5), K(0, 1, 4), K(1, 1, 2), K(2, 2, 7), K(0, 2, 1), K(2, 0, 6), K(1, 2, 8)];
    const pool = ["c0", "c1", "c2", "s0", "s1", "s2"], fns = pool.map(id => IC.atomF(id, 4)), items = kartlar.map((_, i) => [i]);
    const am = fns.map(f => { let m = 0; items.forEach((it, i) => { if (f(kartlar[it[0]])) m |= 1 << i; }); return m; });
    const L = { n: 1, b: { yeni: null, tur: "normal", z: .1, r: Math.random }, z: .1, arity: 1, pool, neg: false, maxT: 1, th: 4, nC: 3, nS: 3, nMax: 8, cards: kartlar, items, pid: {}, am, full: 255, pay: 3 };
    L.rule = { op: "and", lit: [{ a: 0, g: false }] }; L.truth = IC.kuralMask(L, L.rule);
    L.H = IC.enumH(L); L.Q = []; L.par = 3; L.known0 = []; L.T = 6; L.nItems = 8;
    return L;
  }
  const hiz = () => Math.max(0.01, Number(IC.demoHiz) || 1);
  function demoBaslat() {
    demoUI(); const k = ++kimlik; durumD = "oynuyor";
    cancelAnimationFrame(nasilRaf);
    IC.basla(1, { L: demoBolum() });
    $("demo-atla").textContent = t("demoAtla"); $("demo-tekrar").textContent = t("demoTekrar");
    kalkan.classList.remove("gizli"); kap.classList.remove("gizli"); el.classList.add("gizli"); el.classList.toggle("az", IC.azHareket());
    yaziEl.textContent = "";
    demoOynat(k).catch(e => { if (e !== "iptal") console.error(e); });
  }
  async function demoOynat(k) {
    const bekle = ms => new Promise((ok, no) => setTimeout(() => (k !== kimlik ? no("iptal") : ok()), ms * hiz()));
    const capt = i => { yaziEl.textContent = (IC.tx("e.demo") || [])[i] || ""; };
    const git = (x, y) => { el.classList.remove("gizli"); el.style.left = (x - 20) + "px"; el.style.top = (y - 6) + "px"; };
    const merkez = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const tikla = async (xy, islem) => {
      git(xy[0], xy[1]); await bekle(900); el.classList.add("bas"); await bekle(180); islem(); await bekle(220); el.classList.remove("bas");
    };
    const kartKonum = i => {   // oyun tuvalindeki kart merkezi (ekran px) — game.js'teki kartKonum/pointer dönüşümünün tersi
      const cv = $("tuval"), r = cv.getBoundingClientRect(), x = 12 + (i % 4) * 51 + 23, y = 48 + ((i / 4) | 0) * 45 + 20;
      return [r.left + cv.clientLeft + x / 224 * cv.clientWidth, r.top + cv.clientTop + y / 288 * cv.clientHeight];
    };
    const sorgu = async i => { await tikla(kartKonum(i), () => IC.sec(i)); await bekle(500); await tikla(merkez($("a-sor")), () => $("a-sor").click()); await bekle(2200); };
    git(window.innerWidth - 60, window.innerHeight - 120);
    capt(0); await bekle(3800);
    capt(1); await sorgu(0); capt(2); await bekle(4200);
    capt(3); await sorgu(1); capt(4); await bekle(4200);
    capt(5); await sorgu(2); capt(6); await bekle(4600);
    capt(7); await sorgu(3);
    capt(8); await bekle(1200); await tikla(merkez($("a-kural")), () => $("a-kural").click()); await bekle(1600);
    capt(9); await bekle(1400);
    const chipEl = document.querySelector('.chip[data-a="0"]'); await tikla(merkez(chipEl), () => chipEl.click()); await bekle(900);
    await tikla(merkez($("k-ok")), () => $("k-ok").click());   // doğru kural → bitir(true) → örnek oyun sonu paneli
    await bekle(300);
  }
  IC.demoBitti = () => { durumD = "bitti"; if (!kap) return; kimlik++; kalkan.classList.add("gizli"); kap.classList.add("gizli"); el.classList.add("gizli"); };
  Object.assign(IC, { nasil: () => nasil(0), demoBaslat, demoDurum: () => durumD, demoIptal: demoKapat, nasilSayfa: i => nasil(i) });
})();
