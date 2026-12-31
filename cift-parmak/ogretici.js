"use strict";
// Çift Parmak · öğretici ("Nasıl oynanır?" 7 sayfa), örnek oynanış (gerçek motorda, gerçek zamanlı; bot kaydı yeniden oynatılır) ve ilk kez balonları.
(function () {
  const D = window.CIFT;
  if (!D) return;
  const MT = D.B, BT = D.BOT, t = (k, v) => D.t(k, v), esc = D.esc, S = () => D.S();
  const SINIR = 40000;   // örnek oynanış en çok 40 sn
  const SAYFA = ["amac", "sol", "sag", "uyum", "tehlike", "kontrol", "puan"];
  const DEMOLAR = { 2: "sol", 3: "sag", 4: "cift" };   // sayfa no (1'den) → örnek oynanış
  const API = { hiz: 1 };
  let nesil = 0, sayfa = 1, raf = 0;
  const kat = () => document.getElementById("katman");

  // ---- sayfa görselleri ----
  function gorsel(n) {
    const hu = (c, s) => `<span class="hucre ${c}" style="--k:.8"><span class="sim">${s}</span></span>`;
    if (n === 1) return `<div class="tut-ornek"><span class="hucre dokun" style="--k:1"><span class="sim">↔</span></span><span aria-hidden="true">+</span>${hu("dokun", "◎")}</div>`;
    if (n === 2) return `<div class="tut-ornek" aria-hidden="true"><span style="font-size:34px">⚪</span><span style="font-size:26px">→</span><span style="font-size:40px;color:#5ae05a">◎</span></div>`;
    if (n === 3) return `<div class="tut-ornek">${hu("dokun", "◎")}</div>`;
    if (n === 4) return `<div class="tut-ornek" aria-hidden="true"><span style="font-size:30px">↔</span><span>+</span><span style="font-size:30px">◎</span><span>=</span><span style="font-size:34px">🙌</span></div>`;
    if (n === 5) return `<div class="tut-ornek">${hu("tuzak", "✖")}<span class="diken" style="font-size:44px;color:#ff7a3a;text-align:center" aria-hidden="true">▲</span>${hu("uzun tut", "◔")}</div>`;
    if (n === 6) return `<div class="tut-ornek"><div class="kbk"><div class="kb3"><kbd></kbd><kbd>W</kbd><kbd></kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div><span>◀ ↔</span></div><div class="kbk"><div class="kb3"><kbd></kbd><kbd>↑</kbd><kbd></kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></div><span>↔ ▶</span></div></div>`;
    return `<div class="tut-ornek" aria-hidden="true"><span style="font-size:26px;color:#ff7a8a">♥♥♥</span><span style="font-size:26px">⭐⭐⭐</span></div>`;
  }
  function sayfaCiz() {
    const n = sayfa, son = n === SAYFA.length, d = DEMOLAR[n];
    let nok = ""; for (let i = 1; i <= SAYFA.length; i++) nok += `<i class="${i === n ? "on" : ""}"></i>`;
    D.panel(`<div class="tut-ust"><span>${esc(t("tut_adim", { a: n, b: SAYFA.length }))}</span><span class="tut-nokta" aria-hidden="true">${nok}</span></div>` +
      `<h2>${esc(t("tut_b" + n))}</h2>${gorsel(n)}<p>${esc(t("tut_t" + n))}</p>` +
      (d ? `<button class="dugme ikinci kucuk" type="button" data-o="demo" data-v="${d}">▶ ${esc(t("tut_izle"))}</button>` : "") +
      `<div class="cift tut-gezin"><button class="dugme ikinci" type="button" data-o="geri">← ${esc(t("tut_geri"))}</button>` +
      (son ? `<button class="dugme" type="button" data-o="bitir" data-odak>✔ ${esc(t("tut_bitir"))}</button>` : `<button class="dugme" type="button" data-o="ileri" data-odak>${esc(t("tut_ileri"))} →</button>`) + `</div>`, "menu");
  }
  function isaretle() { const s = S(); if (!s.gor.tut) { s.gor.tut = true; D.kaydet(); } }
  function ac() { demoDur(); sayfa = 1; isaretle(); sayfaCiz(); }

  // ---- örnek oynanış ----
  function demoDur() { nesil++; if (raf) cancelAnimationFrame(raf); raf = 0; }
  const YAZI = {
    sol: [[0, "d_sol1"], [3500, "d_sol2"], [8000, "d_sol3"]],
    sag: [[0, "d_sag1"], [3500, "d_sag2"], [9000, "d_sag3"]],
    cift: [[0, "d_cift1"], [4000, "d_cift2"]]
  };
  function demoCal(tip) {
    demoDur(); const my = nesil;
    const plan = MT.demoPlan(tip), kayit = BT.senaryo(plan, "bot"), E = MT.yeni(plan), PR = MT.PARAM;
    const kutu = id => `<div class="kutu" id="${id}"><canvas class="cv" aria-hidden="true"></canvas><div class="izg" aria-hidden="true"></div></div>`;
    D.panel(`<div class="demo"><div class="demo-ust"><b>${esc(t("tut_demo"))}</b><span id="dm-sn"></span></div>` +
      `<div class="dm-alan">${kutu("dm-sol")}${kutu("dm-sag")}</div>` +
      `<div class="demo-yazi" id="dm-yazi" role="status" aria-live="polite"></div>` +
      `<div class="parmak gizli" id="dm-el-sol" aria-hidden="true">👆</div><div class="parmak gizli" id="dm-el-sag" aria-hidden="true">👆</div>` +
      `<div class="cift demo-dugme"><button class="dugme ikinci" type="button" data-o="atla" data-odak>${esc(t("tut_atla"))}</button><button class="dugme" type="button" data-o="tekrar" data-v="${tip}">↻ ${esc(t("tut_tekrar"))}</button></div></div>`, "menu");
    const $ = id => document.getElementById(id), root = document.querySelector(".demo");
    const hS = $("dm-sol"), hG = $("dm-sag"), yz = $("dm-yazi"), elS = $("dm-el-sol"), elG = $("dm-el-sag"), sn = $("dm-sn");
    [elS, elG].forEach(e => { e.style.transition = "transform .14s linear"; });
    let ri = 0, acc = 0, son = performance.now(), yk = "", hedefG = null;
    const yaz = k => { if (k !== yk) { yk = k; yz.textContent = t(k); yz.classList.remove("yeni"); void yz.offsetWidth; yz.classList.add("yeni"); } };
    function imlec(el, x, y) { const r0 = root.getBoundingClientRect(); el.classList.remove("gizli"); el.style.transform = `translate(${Math.round(x - r0.left - 10)}px,${Math.round(y - r0.top - 4)}px)`; }
    function bas(el) { el.classList.remove("bas"); void el.offsetWidth; el.classList.add("bas"); }
    function kare() {
      if (my !== nesil || !document.body.contains(hS)) return;
      const now = performance.now(), dt = Math.min(100, now - son); son = now; acc += dt * API.hiz;
      while (acc >= PR.ADIM && E.faz !== "bitti" && E.t < SINIR) {
        acc -= PR.ADIM;
        if (E.faz !== "hazir") while (ri < kayit.length && kayit[ri].t <= E.t) {
          const r = kayit[ri++];
          if (tip !== "sag" || r.yan === "sag") if (tip !== "sol" || r.yan === "sol") {
            MT.komut(E, r.k);
            if (r.tur === "bas") { hedefG = { i: r.k.hucre, until: E.t + 450 }; D.SFX.ok(); }
          }
        }
        const ev = MT.adim(E, PR.ADIM, null);
        for (const e of ev) { if (e.tur === "teslim") D.SFX.teslim(-.6); if (e.tur === "uyum") D.SFX.esle(); }
      }
      const tt = E.t, yL = YAZI[tip];
      if (E.faz === "bitti" || tt >= SINIR) { yaz(tip === "cift" ? "d_cift4" : yL[yL.length - 1][1]); }
      else if (tip === "cift" && E.uyum > 0) yaz("d_cift3");
      else { let k = yL[0][1]; for (const [ms, key] of yL) if (tt >= ms) k = key; yaz(k); }
      sn.textContent = Math.floor(tt / 1000) + " " + t("sn");
      D.yanCiz(hS, E, "surukle", { yan: "sol", pasif: tip === "sag" });
      D.yanCiz(hG, E, "dokun", { yan: "sag", pasif: tip === "sol" });
      if (tip !== "sag" && E.faz === "oyun") { const r = hS.getBoundingClientRect(); imlec(elS, r.left + E.pad.x / 100 * r.width, r.top + E.pad.y / 150 * r.height); } else elS.classList.add("gizli");
      if (tip !== "sol" && hedefG && tt < hedefG.until) {
        const c = hG.querySelectorAll(".hucre")[hedefG.i];
        if (c) { const r = c.getBoundingClientRect(), nw = elG.classList.contains("gizli"); imlec(elG, r.left + r.width / 2, r.top + r.height / 2); if (nw || elG._h !== hedefG) { bas(elG); elG._h = hedefG; } }
      } else elG.classList.add("gizli");
      if (E.faz === "bitti" || tt >= SINIR) { elS.classList.add("gizli"); elG.classList.add("gizli"); raf = 0; return; }
      raf = requestAnimationFrame(kare);
    }
    raf = requestAnimationFrame(kare);
  }

  kat().addEventListener("click", e => {
    const b = e.target.closest("[data-o]"); if (!b) return; const a = b.dataset.o;
    if (a === "ileri") { sayfa = Math.min(SAYFA.length, sayfa + 1); sayfaCiz(); }
    else if (a === "geri") { if (sayfa <= 1) { demoDur(); D.menu(); } else { sayfa--; sayfaCiz(); } }
    else if (a === "bitir") { demoDur(); isaretle(); D.menu(); }
    else if (a === "demo" || a === "tekrar") demoCal(b.dataset.v);
    else if (a === "atla") { demoDur(); sayfaCiz(); }
    else if (a === "ilkEvet") ac();
    else if (a === "ilkSonra") { isaretle(); D.menu(); }
    D.SFX.tik();
  });

  function ilkSor() {
    if (D.faz() !== "menu") return;
    D.panel(`<h2>${esc(t("ilk_b"))}</h2><p>${esc(t("ilk_t"))}</p><button class="dugme" type="button" data-o="ilkEvet" data-odak>▶ ${esc(t("ilk_evet"))}</button><button class="dugme ikinci" type="button" data-o="ilkSonra">${esc(t("ilk_sonra"))}</button>`, "menu");
  }

  // ---- ilk kez balonları (tur başında / mekanik ilk göründüğünde; her tür bir kez) ----
  const kuyruk = []; let acik = null, bt = 0;
  function balon(tip) {
    const s = S();
    if (!s || s.gor[tip] === true || kuyruk.indexOf(tip) >= 0 || !/^(sol|sag|tuzak|diken|uzun|gezgin|ters)$/.test(tip)) return;
    if (D.faz() === "menu") return;
    s.gor[tip] = true; D.kaydet(); kuyruk.push(tip); sirada();
  }
  function sirada() {
    if (acik || !kuyruk.length) return;
    const tip = kuyruk.shift(), a = document.getElementById("alan"); if (!a) return;
    const el = document.createElement("div"); el.className = "balon"; el.setAttribute("role", "status"); el.textContent = t("bl_" + tip);
    a.appendChild(el); acik = el;
    bt = setTimeout(balonKapat, 3200);
  }
  function balonKapat() { clearTimeout(bt); if (acik && acik.parentNode) acik.parentNode.removeChild(acik); acik = null; setTimeout(sirada, 350); }
  const kilitBalon = () => {};

  Object.assign(API, { ac, ilkSor, demoCal, demoSira: () => DEMOLAR, balon, kilitBalon, balonKapat, SAYFA, DEMOLAR });
  window.CPOgretici = API;
})();
