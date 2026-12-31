"use strict";
// Çift Parmak · ekran ikiye bölünür: bir yarıda SÜRÜKLE (kargoyu halkaya taşı), öbüründe DOKUN (parlayan hücre). İki el, tek dikkat.
// Motor saf (mantik.js); bu dosya kayıt, giriş (çok dokunuşlu/klavye), döngü, çizim ve paneller. Sunucu yok; her şey bu cihazda.
(function () {
  const $ = id => document.getElementById(id);
  const MT = CPMANTIK, PR = MT.PARAM, BT = CPBOT;
  const KEY = "cift-parmak-v1";
  const ROZET_ID = ["ilk", "uyum20", "zincir50", "temiz", "tuzak20", "diken5", "ters", "ayna", "usta", "antrenor"];
  const GOR = ["tut", "sol", "sag", "tuzak", "diken", "uzun", "gezgin", "ters"];
  const coarse = () => { try { return window.matchMedia("(pointer: coarse)").matches; } catch (e) { return false; } };

  // ---------- kayıt ----------
  function varsayilan() {
    return { v: 1, ses: true, tit: coarse(), dil: "", az: "oto", eller: "normal", hiz: 100, giris: "oto", kamp: { s: 1, y: {} }, ekY: 0, gor: {}, oyun: 0, enIyi: {},
      istat: { isabet: 0, hata: 0, uyum: 0, tuzakKacin: 0, dikenTur: 0, enIyiSeri: 0, enIyiUyum: 0 }, rozet: {}, antrenman: { sol: 0, sag: 0, cift: 0 } };
  }
  const say = (x, d) => (typeof x === "number" && isFinite(x) && x >= 0) ? Math.floor(x) : d;
  function temizle(o) {
    const d = varsayilan();
    if (!o || typeof o !== "object" || Array.isArray(o) || o.v !== 1) return d;
    d.ses = o.ses !== false; d.tit = typeof o.tit === "boolean" ? o.tit : d.tit;
    d.dil = typeof o.dil === "string" && DILLER.indexOf(o.dil) >= 0 ? o.dil : "";
    d.az = o.az === "ac" || o.az === "kapali" ? o.az : "oto"; d.eller = o.eller === "ters" ? "ters" : "normal";
    d.hiz = o.hiz === 75 || o.hiz === 60 ? o.hiz : 100; d.giris = o.giris === "dokun" || o.giris === "klavye" ? o.giris : "oto";
    if (o.kamp && typeof o.kamp === "object") {
      d.kamp.s = Math.max(1, Math.min(100000, say(o.kamp.s, 1)));
      if (o.kamp.y && typeof o.kamp.y === "object") Object.keys(o.kamp.y).slice(0, 2000).forEach(k => { const n = +k, v = say(o.kamp.y[k], 0); if (Number.isInteger(n) && n >= 1 && n <= 100000 && v >= 1 && v <= 3) d.kamp.y[n] = v; });
    }
    d.ekY = Math.min(100000, say(o.ekY, 0)); d.oyun = say(o.oyun, 0);
    if (o.gor && typeof o.gor === "object") GOR.forEach(k => { if (o.gor[k] === true) d.gor[k] = true; });
    if (o.enIyi && typeof o.enIyi === "object") Object.keys(o.enIyi).slice(0, 2000).forEach(k => { const n = +k, v = say(o.enIyi[k], 0); if (Number.isInteger(n) && n >= 1 && n <= 100000 && v > 0) d.enIyi[n] = Math.min(1e9, v); });
    if (o.istat && typeof o.istat === "object") Object.keys(d.istat).forEach(k => { d.istat[k] = Math.min(1e9, say(o.istat[k], 0)); });
    if (o.rozet && typeof o.rozet === "object") ROZET_ID.forEach(k => { if (o.rozet[k] === true) d.rozet[k] = true; });
    if (o.antrenman && typeof o.antrenman === "object") ["sol", "sag", "cift"].forEach(k => { d.antrenman[k] = Math.min(1e9, say(o.antrenman[k], 0)); });
    return d;
  }
  let S = (function () { try { return temizle(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return varsayilan(); } })();
  function kaydet() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* özel gezinme: sessizce geç */ } }
  const reduced0 = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const CK = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  const K = { hazir: false };   // cekim.js doldurur (çekirdek bağları); yoksa oyun yine çalışır
  const reduced = () => reduced0() || !!(K.hazir && CK.azHareket && (() => { try { return CK.azHareket(); } catch (e) { return false; } })());
  const az = () => S.az === "ac" ? true : S.az === "kapali" ? false : reduced();

  // ---------- dil ----------
  const dilKodu = () => { if (S.dil && DIL[S.dil]) return S.dil; const l = (navigator.language || "en").toLowerCase().split(/[-_]/)[0]; return DIL[l] ? l : "en"; };
  function t(k, v) {
    const L = DIL[dilKodu()] || DIL.en; let s = L[k]; if (s === undefined) s = DIL.en[k]; if (s === undefined) s = k;
    if (v) for (const a in v) s = s.split("{" + a + "}").join(v[a]);
    return s;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- ses / titreşim ----------
  let ac = null, izin = false;
  function ctxA() { if (!izin || !S.ses) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === "suspended") ac.resume().catch(() => {}); return ac; }
  function ton(f, d, tip, v, kay, pan) {
    const a = ctxA(); if (!a) return;
    try {
      const o = a.createOscillator(), g = a.createGain(), n = a.currentTime;
      o.type = tip || "square"; o.frequency.setValueAtTime(f, n); if (kay) o.frequency.linearRampToValueAtTime(kay, n + d);
      g.gain.setValueAtTime(v || .05, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g);
      if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(a.destination); } else g.connect(a.destination);
      o.start(n); o.stop(n + d + .02);
    } catch (e) { /* ses hatası oyunu durdurmaz */ }
  }
  const dizi = (a, ad, pan) => a.forEach((f, i) => setTimeout(() => ton(f, ad || .13, "square", .05, 0, pan), i * (ad ? ad * 800 : 105)));
  const SFX = {
    tik(p) { ton(700, .04, "square", .03, 0, p); }, ok(p) { ton(520, .06, "square", .05, 0, p); setTimeout(() => ton(780, .08, "square", .05, 0, p), 55); },
    teslim(p) { ton(440, .07, "triangle", .06, 660, p); }, hata() { ton(170, .2, "sawtooth", .05, 90); }, esle() { dizi([600, 900], .08); },
    say() { ton(440, .09, "square", .05); }, git() { ton(880, .22, "square", .06); }, vur() { ton(320, .1, "sawtooth", .04, 120); },
    zafer() { dizi([523, 659, 784, 1047, 1319]); }, yenilgi() { dizi([392, 330, 262, 196], .16); }, rozet() { dizi([784, 988, 1175, 1568], .1); }
  };
  const ilkDokunus = () => { izin = true; };
  document.addEventListener("pointerdown", ilkDokunus, { once: true, capture: true });
  document.addEventListener("keydown", ilkDokunus, { once: true, capture: true });
  function titre(p) { if (!S.tit) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* yok */ } }

  // ---------- durum ----------
  let basAfis = false, faz = "menu", dur = false, manuel = false, M = null, E = null, acc = 0, son = 0, geri = 0, sayma = 0, bitisT = 0, sonSay = 0, gercekMs = 0, klavyeKullanildi = false;
  const ptr = { sol: null, sag: null }, held = {}, tuslar = new Set();
  const bugun = () => { const d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  const rol = () => (M && E ? MT.rolYan(E.plan, E.t, M.eller) : { sol: "surukle", sag: "dokun" });
  let bosE = null;
  function bosDurum() { if (!bosE) bosE = MT.yeni(MT.demoPlan("sag")); return bosE; }

  // ---------- çizim: tek yan (oyun, öğretici ve demo ortak) ----------
  const SIM = { dokun: "◎", tuzak: "✖", uzun: "◔" };
  function tri(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y + r * .85); c.lineTo(x - r, y + r * .85); c.closePath(); }
  function cizSurukle(cv, st) {
    const w = cv.clientWidth, h = cv.clientHeight; if (w < 2 || h < 2) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext("2d"); c.setTransform(W / 100, 0, 0, H / 150, 0, 0);
    c.fillStyle = "#0c222b"; c.fillRect(0, 0, 100, 150);
    c.fillStyle = "rgba(255,255,255,.07)"; for (let x = 10; x < 100; x += 10) for (let y = 10; y < 150; y += 10) c.fillRect(x - .4, y - .4, .8, .8);
    const pl = st.plan, tt = st.t, renkKoru = document.documentElement.classList.contains("ck-renk-koru");
    pl.diken.forEach(d => {
      c.strokeStyle = "rgba(255,122,58,.28)"; c.lineWidth = .6; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(0, d.y); c.lineTo(100, d.y); c.stroke(); c.setLineDash([]);
      const p = MT.dikenKonumT(d, tt); tri(c, p.x, p.y, d.rs); c.fillStyle = "#ff7a3a"; c.fill(); c.lineWidth = 1; c.strokeStyle = "#000"; c.stroke();
      c.fillStyle = "#2a0e00"; c.fillRect(p.x - .5, p.y - 1.5, 1, 3); c.fillRect(p.x - .5, p.y + 2, 1, 1);
    });
    const r = pl.sol[st.hi];
    if (r && st.faz === "oyun") {
      if (tt >= r.t0) {
        const p = MT.konumT(r, tt), ic = Math.hypot(st.pad.x - p.x, st.pad.y - p.y) <= r.r, f = Math.max(0, Math.min(1, (r.t1 - tt) / (r.t1 - r.t0)));
        c.fillStyle = ic ? "rgba(90,224,90,.32)" : "rgba(90,224,90,.14)"; c.beginPath(); c.arc(p.x, p.y, r.r, 0, 7); c.fill();
        c.strokeStyle = ic ? "#b6ffb0" : "#5ae05a"; c.lineWidth = ic ? 1.8 : 1.2; c.stroke();
        c.strokeStyle = f < .25 ? "#ff5a4a" : "#ffd23f"; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, r.r + 2.6, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); c.stroke();
        if (st.dw > 0) { c.fillStyle = "rgba(255,210,63,.85)"; c.beginPath(); c.moveTo(p.x, p.y); c.arc(p.x, p.y, r.r * .6, -Math.PI / 2, -Math.PI / 2 + Math.min(1, st.dw / PR.dwell) * Math.PI * 2); c.closePath(); c.fill(); }
        c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = .5; c.beginPath(); c.moveTo(p.x - 2, p.y); c.lineTo(p.x + 2, p.y); c.moveTo(p.x, p.y - 2); c.lineTo(p.x, p.y + 2); c.stroke();
      } else if (r.t0 - tt < 700) {
        c.strokeStyle = "rgba(90,224,90,.4)"; c.lineWidth = 1; c.setLineDash([2, 2]); c.beginPath(); c.arc(r.x, r.y, r.r, 0, 7); c.stroke(); c.setLineDash([]);
      }
    }
    const pd = st.pad, gor = !(pd.dok > tt) || Math.floor(tt / 100) % 2 === 0;
    c.globalAlpha = gor ? 1 : .3;
    c.fillStyle = "rgba(0,0,0,.55)"; c.beginPath(); c.arc(pd.x + .6, pd.y + 1, PR.rPad, 0, 7); c.fill();
    c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(pd.x, pd.y, PR.rPad, 0, 7); c.fill(); c.lineWidth = .9; c.strokeStyle = "#000"; c.stroke();
    c.fillStyle = "#8a5a10"; c.fillRect(pd.x - 2, pd.y - 2, 4, 4); c.fillStyle = "#ffe9a0"; c.fillRect(pd.x - 1.4, pd.y - 1.4, 2.8, 2.8);
    if (renkKoru) { c.strokeStyle = "#fff"; c.lineWidth = .7; c.setLineDash([1.4, 1.4]); c.beginPath(); c.arc(pd.x, pd.y, PR.rPad + 2.4, 0, 7); c.stroke(); c.setLineDash([]); }
    c.globalAlpha = 1;
  }
  function tusEtiket(code) { return code.replace(/^Key|^Digit/, "").replace("Comma", ",").replace("Period", "."); }
  function cizIzgara(izg, st, opt) {
    const g = st.plan.sag, sig = g.kol + "x" + g.sat + "|" + (opt.yan || "") + "|" + (opt.kbd ? 1 : 0);
    if (izg.dataset.sig !== sig) {
      izg.dataset.sig = sig; izg.style.setProperty("--c", g.kol); izg.style.setProperty("--r", g.sat);
      let h = "";
      for (let i = 0; i < g.kol * g.sat; i++) {
        const k = opt.yan ? MT.hucreTusu(g.kol, g.sat, opt.yan, Math.floor(i / g.kol), i % g.kol) : null;
        h += `<button type="button" class="hucre bos" data-i="${i}" tabindex="-1"><span class="sim"></span><kbd>${k ? tusEtiket(k) : ""}</kbd></button>`;
      }
      izg.innerHTML = h;
    }
    const ol = g.olaylar;
    izg.querySelectorAll(".hucre").forEach((b, i) => {
      const ei = st.huc[i], e = ei >= 0 ? ol[ei] : null;
      let key = "x";
      if (e) {
        const k = Math.max(0, Math.min(1, 1 - (st.t - e.t) / e.omur)), tut = st.tut && st.tut.i === ei, hh = tut ? Math.min(1, st.tut.ms / PR.uzunSure) : 0;
        key = e.tip + "|" + Math.round(k * 50) + "|" + Math.round(hh * 30);
        if (b._s !== key) {
          b._s = key; b.className = "hucre " + e.tip + (tut ? " tut" : ""); b.style.setProperty("--k", k.toFixed(3)); b.style.setProperty("--h", hh.toFixed(3));
          b.firstChild.textContent = SIM[e.tip];
          b.setAttribute("aria-label", t(e.tip === "tuzak" ? "ar_hucre_tuzak" : e.tip === "uzun" ? "ar_hucre_uzun" : "ar_hucre", { n: i + 1 }));
        }
      } else if (b._s !== key) { b._s = key; b.className = "hucre bos"; b.firstChild.textContent = ""; b.style.removeProperty("--k"); b.setAttribute("aria-label", t("ar_hucre", { n: i + 1 })); }
    });
  }
  // host: .kutu (canvas.cv + .izg + .rol); rolAd: "surukle" | "dokun"
  function yanCiz(host, st, rolAd, opt) {
    opt = opt || {};
    const cv = host.querySelector(".cv"), izg = host.querySelector(".izg"); let rl = host.querySelector(".rol");
    if (!rl) { rl = document.createElement("div"); rl.className = "rol"; host.appendChild(rl); }
    const dr = rolAd === "surukle";
    cv.classList.toggle("gizli", !dr); izg.classList.toggle("gizli", dr);
    host.classList.toggle("pasif", !!opt.pasif); host.dataset.rol = rolAd;
    const rt = (dr ? "↔ " : "◎ ") + t(dr ? "g_surukle" : "g_dokun");
    if (rl.textContent !== rt) rl.textContent = rt;
    if (dr) cizSurukle(cv, st); else cizIzgara(izg, st, opt);
  }

  // ---------- yerleşim ----------
  function olcekle() {
    const A = $("alan"); if (!A) return;
    const W = A.clientWidth - 8 - 2 - 8, H = A.clientHeight - 8;
    const bw = Math.max(60, Math.floor(Math.min(W / 2, H * 100 / 150))), bh = Math.round(bw * 1.5);
    A.style.setProperty("--bw", bw + "px"); A.style.setProperty("--bh", bh + "px");
  }

  // ---------- ekran yazıları ----------
  const kat = $("katman");
  function afis(b, alt, sinif) { const a = $("afis"); a.className = sinif || ""; a.innerHTML = `<b>${esc(b)}</b>${alt ? `<small>${esc(alt)}</small>` : ""}`; a.setAttribute("aria-hidden", "true"); }
  function afisKapat() { const a = $("afis"); a.className = "gizli"; a.innerHTML = ""; }
  let durumT = null;
  function durumYaz(metin, sinif, ms) { const d = $("durum"); d.innerHTML = `<span class="${sinif || ""}">${esc(metin)}</span>`; clearTimeout(durumT); durumT = setTimeout(() => { d.innerHTML = ""; }, ms || 1100); }
  function ucuk(yan, metin) {
    if (az()) return;
    const h = $("kutu-" + yan), a = $("alan"); if (!h || !a) return;
    const r = h.getBoundingClientRect(), r0 = a.getBoundingClientRect(), e = document.createElement("div");
    e.className = "ucuk"; e.textContent = metin; e.style.left = (r.left - r0.left + r.width / 2) + "px"; e.style.top = (r.top - r0.top + r.height * .45) + "px";
    a.appendChild(e); setTimeout(() => { if (e.parentNode) e.parentNode.removeChild(e); }, 850);
  }
  function parla(yan, sinif) { if (az()) return; const h = $("kutu-" + yan); if (!h) return; h.classList.add(sinif); setTimeout(() => h.classList.remove(sinif), 220); }
  const yanOf = ro => { const r = rol(); return r.sol === ro ? "sol" : "sag"; };

  // ---------- HUD ----------
  let hudSon = "";
  function hudYaz() {
    let h = "";
    if (M && E) {
      const cark = 1 + Math.min(4, Math.floor(E.seri / 10)), kalan = Math.max(0, M.plan.sure - Math.floor(E.t / 1000));
      h = `<div class="hb pu"><small>${esc(t("h_puan"))}</small><b>${E.puan}</b></div>` +
        `<div class="hb can" aria-label="${esc(t("h_can"))} ${E.can}"><small>${esc(t("h_can"))}</small><b>${"♥".repeat(Math.min(E.can, 8))}${E.can > 8 ? "+" : ""}</b></div>` +
        `<div class="hb seri"><small>${esc(t("h_seri"))}</small><b>${E.seri}${cark > 1 ? `<em>×${cark}</em>` : ""}</b></div>` +
        `<div class="hb uy"><small>${esc(t("h_uyum"))}</small><b>${E.uyum}</b></div>` +
        `<div class="hb zm"><small>${esc(t("h_sure"))}</small><b${kalan <= 5 && faz === "oyun" ? ' class="az"' : ""}>${kalan}</b></div>`;
      const zi = $("zaman-ic"), yuz = Math.min(100, Math.round(E.t / (M.plan.sure * 10)));
      if (zi) { zi.style.width = yuz + "%"; $("zaman").setAttribute("aria-valuenow", String(yuz)); }
    }
    if (h !== hudSon) { hudSon = h; $("hud").innerHTML = h; }
  }

  // ---------- paneller ----------
  function panel(html, sinif) { kat.className = sinif || ""; kat.innerHTML = `<div class="panel">${html}</div>`; kat.classList.remove("gizli"); const b = kat.querySelector("[data-odak]") || kat.querySelector("button"); if (b && b.focus) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  function kapatPanel() { kat.className = "gizli"; kat.innerHTML = ""; }
  function sifirlaGiris() { ptr.sol = ptr.sag = null; Object.keys(held).forEach(k => delete held[k]); tuslar.clear(); }

  function menu() {
    faz = "menu"; dur = false; M = null; E = null; sifirlaGiris(); afisKapat(); $("durum").innerHTML = ""; $("sahne").className = "tek menu";
    if (K.hazir) CK.bekle(false);
    hudSon = ""; $("hud").innerHTML = ""; baslikYaz();
    const ck = K.hazir, nokta = e => ck && CK.yeniSayisi(e) > 0 ? `<i class="nk" aria-hidden="true"></i>` : "";
    const ikon = (a, ic, ad, e) => `<button class="dugme ikinci ikon" type="button" data-a="${a}"><span class="ic1" aria-hidden="true">${ic}</span><span class="ad1">${esc(ad)}</span>${e ? nokta(e) : ""}</button>`;
    const cm = ad => ck ? CK.metin(ad) : ad;
    const yapti = ck ? CK.seri().bugunCozuldu : false, seri = ck ? CK.seri().uzunluk : 0;
    panel(`<h1>${esc(t("baslik"))}</h1><p class="alt">${esc(t("altyazi"))}</p>` +
      `<button class="dugme" type="button" data-a="macera" data-odak>▶ ${esc(t("macera"))} · ${esc(t("bolumN", { n: Math.min(100, S.kamp.s) }))}</button>` +
      (ck ? `<button class="dugme ikinci" type="button" data-a="gunluk">📅 ${esc(t("gunluk"))} <span class="rozet">${yapti ? "✔ " : ""}🔥 ${seri}</span></button>` : "") +
      `<button class="dugme ikinci" type="button" data-a="antrenman">🎯 ${esc(t("antrenman"))}</button>` +
      `<div class="izgara4">` + (ck ? `${ikon("harita", "🗺️", cm("harita"), "harita")}${ikon("album", "📔", cm("album"), "album")}${ikon("rozetler", "🏅", cm("rozetler"), "rozetler")}${ikon("sandik", "🎁", cm("sandik"), "sandik")}` : "") +
      `${ikon("nasil", "❓", t("nasil"))}${ck ? ikon("susler", "🎀", cm("susler"), "susler") + ikon("ogretmen", "🎓", cm("ogretmen"), "ogretmen") : ""}${ikon("ayar", "⚙", t("ayarlar"))}</div>` +
      `<p class="kucukyazi">⭐ ${ck ? K.ilerleme().toplamYildiz : 0} · 🔥 ${S.istat.enIyiSeri} · 🙌 ${S.istat.enIyiUyum}</p>`, "menu");
    ikonSigdir();
  }
  // menü ikon etiketleri: kelime ortadan bölünmesin; en uzun kelime sığmazsa yazıyı küçült (en çok 9 px; yine sığmazsa normal boyutta tireli bölünür)
  function ikonSigdir() {
    document.querySelectorAll("#katman .dugme.ikon .ad1").forEach(el => {
      el.style.fontSize = ""; el.style.overflowWrap = "normal"; el.style.hyphens = "manual";
      let px = parseFloat(getComputedStyle(el).fontSize) || 11;
      while (px > 9 && el.scrollWidth > el.clientWidth + 0.5) { px -= 0.5; el.style.fontSize = px + "px"; }
      if (el.scrollWidth > el.clientWidth + 0.5) { el.style.overflowWrap = ""; el.style.hyphens = ""; el.style.fontSize = ""; }   // son çare: normal boyutta tireli/zorunlu bölme
    });
  }
  let anNo = 1;
  function antrenmanPanel() {
    anNo = Math.max(1, Math.min(anNo, Math.min(100, S.kamp.s)));
    panel(`<h2>🎯 ${esc(t("antrenman"))}</h2>` +
      `<p class="alt">${esc(t("an_bolum"))}</p><div class="stepper"><button class="dugme ikinci" type="button" data-a="anAz" aria-label="−">−</button><b>${esc(t("bolumN", { n: anNo }))}</b><button class="dugme ikinci" type="button" data-a="anArt" aria-label="+">+</button></div>` +
      `<button class="dugme" type="button" data-a="anBasla" data-v="sol" data-odak>👈 ${esc(t("an_sol"))}</button>` +
      `<button class="dugme" type="button" data-a="anBasla" data-v="sag">👉 ${esc(t("an_sag"))}</button>` +
      `<button class="dugme" type="button" data-a="anBasla" data-v="cift">🙌 ${esc(t("an_cift"))}</button>` +
      `<button class="dugme ikinci" type="button" data-a="menu">← ${esc(t("menu"))}</button>`, "menu");
  }
  let sifirOnay = false;
  function ayarPanel() {
    const seg = (a, v, ...ops) => `<div class="seg">${ops.map(o => `<button type="button" class="${String(v) === String(o[0]) ? "on" : ""}" data-a="${a}" data-v="${o[0]}">${esc(o[1])}</button>`).join("")}</div>`;
    panel(`<h2>⚙ ${esc(t("ayarlar"))}</h2>` +
      `<div class="satir"><span>${esc(t("ses"))}</span>${seg("ses", S.ses ? "1" : "0", ["1", t("acik")], ["0", t("kapali")])}</div>` +
      `<div class="satir"><span>${esc(t("tit"))}</span>${seg("tit", S.tit ? "1" : "0", ["1", t("acik")], ["0", t("kapali")])}</div>` +
      `<div class="satir"><span>${esc(t("eller"))}</span>${seg("eller", S.eller, ["normal", "◀ ↔ · ▶ ◎"], ["ters", "◀ ◎ · ▶ ↔"])}</div><p class="kucukyazi">${esc(t(S.eller === "ters" ? "eller_ters" : "eller_normal"))}</p>` +
      `<div class="satir"><span>${esc(t("hizAyar"))}</span>${seg("hiz", S.hiz, ["100", "100%"], ["75", "75%"], ["60", "60%"])}</div>` +
      `<div class="satir"><span>${esc(t("giris"))}</span>${seg("giris", S.giris, ["oto", t("giris_oto")], ["dokun", t("giris_dokun")], ["klavye", t("giris_klavye")])}</div>` +
      `<div class="satir"><span>${esc(t("azHareket"))}</span>${seg("az", S.az, ["oto", t("oto")], ["ac", t("acik")], ["kapali", t("kapali")])}</div>` +
      `<div class="satir"><label for="in-dil">${esc(t("dil"))}</label><select id="in-dil" dir="auto">${DILLER.map(c => `<option value="${c}"${c === dilKodu() ? " selected" : ""}>${esc(DIL_AD[c])}</option>`).join("")}</select></div>` +
      `<p class="kucukyazi">${esc(t("kb_sol"))}<br>${esc(t("kb_sag"))}<br>${esc(t("kb_duraklat"))}</p>` +
      (K.hazir ? `<button class="dugme ikinci" type="button" data-a="erisim">♿ ${esc(t("erisim"))}</button>` : "") +
      `<button class="dugme ikinci" type="button" data-a="sifirla">${sifirOnay ? "⚠ " + esc(t("eminMisin")) : esc(t("sifirla"))}</button>` +
      `<button class="dugme" type="button" data-a="menu" data-odak>← ${esc(t("menu"))}</button>`, "menu");
    document.querySelectorAll("#katman .seg").forEach(sg => { if ([...sg.children].some(b => b.scrollWidth > b.clientWidth + 1)) sg.classList.add("kol"); });   // sığmayan etiket: düğmeler alt alta
    const sel = $("in-dil"); if (sel) sel.addEventListener("change", () => { S.dil = sel.value; kaydet(); try { localStorage.setItem("cift-parmak-dil", S.dil); } catch (e) { /* yok */ } dilUygula(); ayarPanel(); });
  }
  function duraklat() {
    if (dur || !(faz === "oyun" || faz === "geri")) return;
    dur = true; sifirlaGiris(); $("sahne").classList.add("dur");
    panel(`<h2>⏸ ${esc(t("duraklatildi"))}</h2><button class="dugme" type="button" data-a="devam" data-odak>▶ ${esc(t("devamEt"))}</button><button class="dugme ikinci" type="button" data-a="yeniden">↻ ${esc(t("yeniden"))}</button><button class="dugme ikinci" type="button" data-a="menu">${esc(t("menuye"))}</button>`);
  }
  function devam() { if (!dur) return; dur = false; $("sahne").classList.remove("dur"); kapatPanel(); if (faz === "oyun") { sayma = 2000; } }

  // ---------- maç akışı ----------
  function baslikYaz() { $("ust-baslik").textContent = !M ? t("baslik") : M.mod === "gunluk" ? t("gunluk") : M.mod === "antrenman" ? t("antrenman") : t("bolumN", { n: M.no }); }
  function macKur(mod, o) {
    o = o || {}; kapatPanel(); sifirlaGiris();
    const no = Math.max(1, Math.min(100, Math.floor(Number(o.no)) || 1));
    let plan = MT.uret(no, { tohum: o.tohum != null ? o.tohum : undefined, ters: o.kural === "ters" });
    const eller = o.kural === "ayna" ? (S.eller === "ters" ? "normal" : "ters") : S.eller;
    let pasif = null;
    if (mod === "antrenman" && (o.an === "sol" || o.an === "sag")) {
      const rl = MT.rolYan(plan, 0, eller), gorev = rl[o.an];
      plan = MT.tek(plan, gorev); pasif = { sol: o.an !== "sol", sag: o.an !== "sag" };
    }
    basAfis = false; M = { mod, no, plan, eller, an: o.an || null, pasif, misafir: !!o.misafir, gunKey: o.gunKey || null, kural: o.kural || "normal", bitti: false, yeniRozet: [], oz: null, yildiz: 0 };
    E = MT.yeni(plan); acc = 0; geri = 3000; sonSay = 0; sayma = 0; gercekMs = 0; bitisT = 0; faz = "geri"; dur = false;
    $("sahne").className = "tek hazirlik"; hudSon = ""; baslikYaz(); afisKapat();
    afis("3", t("hazir"), "say"); sonSay = 3;
    if (K.turBasla) { try { K.turBasla("tur"); } catch (e) { /* çekirdek hatası oyunu bozmaz */ } }
    if (window.CPOgretici) { CPOgretici.balon("sol"); CPOgretici.balon("sag"); plan.mekanikler.forEach(x => { if (x === "diken" || x === "gezgin") CPOgretici.balon(x); }); }
    if (mod === "gunluk" && o.kural && o.kural !== "normal") durumYaz(t(o.kural === "ayna" ? "kuralAyna" : "kuralTers"), "u", 2600);
    sulAriaYaz();
  }
  function sulAriaYaz() { const r = rol(); $("yan-sol").setAttribute("aria-label", t("ar_sol") + ": " + t("ar_rol_" + r.sol)); $("yan-sag").setAttribute("aria-label", t("ar_sag") + ": " + t("ar_rol_" + r.sag)); }
  function komutUygula(k) { if (!E || faz !== "oyun" || dur) return []; const ev = MT.komut(E, k); olayIsle(ev); return ev; }

  function olayIsle(ev) {
    for (const e of ev) {
      const tur = e.tur;
      if (tur === "teslim") { SFX.teslim(yanOf("surukle") === "sol" ? -.6 : .6); titre(12); ucuk(yanOf("surukle"), "+20"); parla(yanOf("surukle"), "parla"); }
      else if (tur === "vurus") { SFX.ok(yanOf("dokun") === "sol" ? -.6 : .6); titre(8); ucuk(yanOf("dokun"), "+10"); }
      else if (tur === "uzunBitti") { SFX.ok(yanOf("dokun") === "sol" ? -.6 : .6); titre(14); ucuk(yanOf("dokun"), "+15"); }
      else if (tur === "uyum") { SFX.esle(); titre([10, 30, 14]); const u = document.querySelector("#hud .uy"); if (u && !az()) { u.classList.remove("pop"); void u.offsetWidth; u.classList.add("pop"); } durumYaz("🙌 " + t("h_uyum") + " ×" + e.zincir, "u", 900); }
      else if (tur === "kacti" || tur === "tuzakDokun" || tur === "uzunErken" || tur === "dikenVurdu") {
        SFX.hata(); titre([30, 40, 30]);
        const yn = tur === "dikenVurdu" ? yanOf("surukle") : yanOf("dokun"); parla(yn, "flash");
        if (tur === "kacti" && e.id !== undefined && K.hata) { try { K.hata(); } catch (er) { /* yok */ } }
        durumYaz(t(tur === "kacti" ? "hataKacti" : tur === "tuzakDokun" ? "hataTuzak" : tur === "uzunErken" ? "hataErken" : "hataDiken"), "k", 900);
      }
      else if (tur === "tuzakKacin") { SFX.tik(); }
      else if (tur === "can+") { SFX.rozet(); durumYaz("♥ +1", "i", 900); }
      else if (tur === "dogdu") { if (window.CPOgretici && (e.tip === "tuzak" || e.tip === "uzun")) CPOgretici.balon(e.tip); }
      else if (tur === "ters") { SFX.say(); afis(t("yerDegis"), t("yerDegisAlt"), "ters"); setTimeout(() => { if (faz === "oyun") afisKapat(); }, 1450); if (window.CPOgretici) CPOgretici.balon("ters"); }
      else if (tur === "tersGecti") { sifirlaGiris(); SFX.git(); sulAriaYaz(); afisKapat(); }
    }
  }

  function rozetVer(id) { if (S.rozet[id]) return; S.rozet[id] = true; if (M) M.yeniRozet.push(id); }
  function bitirMac() {
    if (!M || M.bitti) return;
    M.bitti = true; faz = "bitis"; bitisT = 0;
    const o = MT.ozet(E), basari = o.basari; M.oz = o; M.yildiz = o.yildiz; S.oyun++;
    const pl = M.plan, st = S.istat;
    st.isabet += o.isabet; st.hata += o.hata; st.uyum += o.uyum; st.tuzakKacin += E.tuzakKacin; st.enIyiSeri = Math.max(st.enIyiSeri, o.enIyiSeri); st.enIyiUyum = Math.max(st.enIyiUyum, o.enIyiUyum);
    if (basari && pl.diken.length) st.dikenTur++;
    if (basari && M.mod === "macera" && !M.misafir) {
      if (o.yildiz > (S.kamp.y[M.no] || 0)) S.kamp.y[M.no] = o.yildiz;
      if (M.no >= S.kamp.s) S.kamp.s = Math.min(100000, M.no + 1);
      if (o.puan > (S.enIyi[M.no] || 0)) { M.yeniRekor = true; S.enIyi[M.no] = o.puan; }
    }
    if (basari && M.mod === "antrenman" && M.an) S.antrenman[M.an]++;
    if (basari && M.mod === "macera" && !M.misafir) rozetVer("ilk");
    if (basari && o.uyum >= 20) rozetVer("uyum20");
    if (o.enIyiSeri >= 50) rozetVer("zincir50");
    if (basari && o.isabet >= 10 && o.hata === 0) rozetVer("temiz");
    if (st.tuzakKacin >= 20) rozetVer("tuzak20");
    if (st.dikenTur >= 5) rozetVer("diken5");
    if (basari && pl.ters) rozetVer("ters");
    if (basari && M.eller === "ters" && M.mod !== "antrenman") rozetVer("ayna");
    if (basari && M.mod === "macera" && !M.misafir && M.no > 50 && o.yildiz === 3) rozetVer("usta");
    if (S.antrenman.sol > 0 && S.antrenman.sag > 0 && S.antrenman.cift > 0) rozetVer("antrenor");
    kaydet();
    M.onceki = M.mod === "gunluk" && K.hazir && M.gunKey ? CK.gunlukSonuc(M.gunKey) : null;
    if (K.macBitti) { try { K.macBitti(M, basari); } catch (e) { /* çekirdek hatası oyunu bozmaz */ } }
    if (basari) { SFX.zafer(); titre([20, 40, 20, 40, 60]); afis(t("bolumTamam"), "", ""); } else { SFX.yenilgi(); titre([40, 60, 40]); afis(t("canBitti"), "", ""); }
    hudYaz();
  }
  function sonucPanel() {
    const o = M.oz, basari = o.basari;
    const yildiz = M.yildiz > 0 ? `<p class="yildizSatir" aria-label="${esc(t("yildizKaz", { n: M.yildiz }))}">${"⭐".repeat(M.yildiz)}${"☆".repeat(3 - M.yildiz)}<small>${esc(t("yildizKaz", { n: M.yildiz }))}</small></p>` : "";
    let not = "";
    if (M.mod === "gunluk" && K.hazir && M.gunKey === CK.bugun()) not = M.onceki ? t("gunZaten") : basari ? t("gunKayit") : "";
    const yr = M.yeniRozet.length ? `<div class="yeniRozet" role="status">🏅 ${M.yeniRozet.map(k => esc(t("r_" + k))).join(" · ")}</div>` : "";
    const sat = [["s_puan", o.puan], ["s_isabet", o.isabet], ["s_kacan", o.kacan], ["s_hata", o.hata], ["s_seri", o.enIyiSeri], ["s_uyum", o.uyum]].map(([k, v]) => `<tr><td>${esc(t(k))}</td><td>${v}</td></tr>`).join("");
    const sonraki = M.mod === "macera" && !M.misafir && basari && M.no < 100;
    panel(`<h2 class="${basari ? "" : "kay"}">${esc(t(basari ? "bolumTamam" : "canBitti"))}</h2>${yildiz}` +
      `<table class="tablo"><tbody>${sat}</tbody></table><p class="kucukyazi">${esc(t("s_dogruluk", { p: Math.round(o.dogruluk * 100) }))}${M.yeniRekor ? " · " + esc(t("s_yeniRekor")) : ""}</p>` +
      yr + (not ? `<p class="kucukyazi">${esc(not)}</p>` : "") +
      (sonraki ? `<button class="dugme" type="button" data-a="sonraki" data-odak>▶ ${esc(t("sonraki"))}</button>` : "") +
      `<button class="dugme${sonraki ? " ikinci" : ""}" type="button" data-a="revans"${sonraki ? "" : " data-odak"}>↻ ${esc(t("tekrarDene"))}</button>` +
      `<div class="cift"><button class="dugme ikinci kucuk" type="button" data-a="paylas">📤 ${esc(t("paylas"))}</button>${K.hazir && M.mod === "macera" ? `<button class="dugme ikinci kucuk" type="button" data-a="harita">🗺️ ${esc(CK.metin("harita"))}</button>` : `<button class="dugme ikinci kucuk" type="button" data-a="menu">${esc(t("menu"))}</button>`}</div>` +
      (K.hazir && M.mod === "macera" ? `<button class="dugme ikinci" type="button" data-a="menu">${esc(t("menu"))}</button>` : ""), "sonuc");
    faz = "mac";
  }
  function paylas() {
    const taban = location.href.split("#")[0].split("?")[0], link = taban + (M && M.mod === "macera" ? "?bolum=" + M.no : ""), metin = t("paylasMetin") + " " + link;
    if (navigator.share) navigator.share({ title: t("baslik"), text: t("paylasMetin"), url: link }).catch(() => {});
    else { try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(metin).then(() => durumYaz("✔", "i"), () => {}); } catch (e) { /* yok */ } }
  }

  // ---------- güncelleme ----------
  function klavyeGirdi() {
    const r = rol(); let vx = 0, vy = 0;
    const kume = (yan, kod) => { if (r[yan] !== "surukle" || (M && M.pasif && M.pasif[yan])) return; if (tuslar.has(kod[0])) vy -= 1; if (tuslar.has(kod[1])) vx -= 1; if (tuslar.has(kod[2])) vy += 1; if (tuslar.has(kod[3])) vx += 1; };
    kume("sol", MT.TUS.sol.yon); kume("sag", MT.TUS.sag.yon);
    return vx || vy ? { vx, vy } : null;
  }
  function guncelle(dt) {
    if (!M || !E || dur) return;
    if (faz === "geri") {
      geri -= dt * 1000;
      const g = klavyeGirdi(); if (g) { const m = Math.hypot(g.vx, g.vy) || 1; MT.komut(E, { t: "surukle", dx: g.vx / m * PR.klavyeHiz * dt, dy: g.vy / m * PR.klavyeHiz * dt }); }
      const n = Math.max(1, Math.ceil(geri / 1000));
      if (geri > 0 && n !== sonSay) { sonSay = n; SFX.say(); afis(String(n), t("hazir"), "say"); }
      if (geri <= 0) { faz = "oyun"; $("sahne").classList.remove("hazirlik"); afis(t("basla"), "", ""); basAfis = true; SFX.git(); acc = 0; }
      return;
    }
    if (faz === "oyun") {
      if (sayma > 0) { sayma -= dt * 1000; const n = Math.max(1, Math.ceil(sayma / 1000)); if (sayma > 0) afis(String(n), t("duraklatildi"), "say"); else afisKapat(); return; }
      if (basAfis && E.t >= 800) { basAfis = false; afisKapat(); }
      gercekMs += dt * 1000; acc += dt * 1000 * S.hiz / 100;
      const g = klavyeGirdi();
      while (acc >= PR.ADIM && E.faz !== "bitti") { acc -= PR.ADIM; olayIsle(MT.adim(E, PR.ADIM, g)); }
      if (E.faz === "bitti") bitirMac();
      return;
    }
    if (faz === "bitis") { bitisT += dt * 1000; if (bitisT >= (az() ? 1100 : 1700)) sonucPanel(); }
  }

  // ---------- giriş: çok dokunuşlu (Pointer Events), fare, klavye ----------
  function yanGiris(yan) {
    const el = $("kutu-" + yan);
    el.addEventListener("pointerdown", e => {
      if (!M || !E || dur || !(faz === "geri" || faz === "oyun") || (M.pasif && M.pasif[yan])) return;
      if (e.pointerType === "touch" && S.giris === "klavye") return;
      e.preventDefault();
      if (e.pointerType === "touch" && S.giris === "oto") document.body.classList.remove("kb");
      const rl = rol()[yan];
      try { el.setPointerCapture(e.pointerId); } catch (er) { /* yok */ }
      if (rl === "surukle") { if (!ptr[yan]) ptr[yan] = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }   // aynı yandaki ikinci parmak yok sayılır
      const b = e.target.closest ? e.target.closest(".hucre") : null; if (!b || faz !== "oyun") return;
      const i = +b.dataset.i; if (!held[e.pointerId]) { held[e.pointerId] = { yan, hucre: i }; komutUygula({ t: "bas", hucre: i }); }
    });
    el.addEventListener("pointermove", e => {
      const p = ptr[yan]; if (!p || e.pointerId !== p.id || !M || !E || dur) return;
      const w = el.clientWidth || 1, dx = (e.clientX - p.x) * 100 / w, dy = (e.clientY - p.y) * 100 / w; p.x = e.clientX; p.y = e.clientY;
      if (rol()[yan] === "surukle") MT.komut(E, { t: "surukle", dx, dy });
    });
    const birak = e => {
      const p = ptr[yan]; if (p && p.id === e.pointerId) ptr[yan] = null;
      const h = held[e.pointerId]; if (h) { delete held[e.pointerId]; komutUygula({ t: "birak", hucre: h.hucre }); }
    };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => el.addEventListener(n, birak));
    el.addEventListener("contextmenu", e => e.preventDefault());
  }
  ["sol", "sag"].forEach(yanGiris);

  const OYUN_TUS = new Set([].concat(MT.TUS.sol.yon, MT.TUS.sag.yon, [].concat(...MT.TUS.sol.hucre), [].concat(...MT.TUS.sag.hucre)));
  function kbGoster() { const ac_ = S.giris === "klavye" || (S.giris === "oto" && klavyeKullanildi); document.body.classList.toggle("kb", ac_); }
  document.addEventListener("keydown", e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.target && e.target.closest && e.target.closest(".ck-kok")) return;
    const c = e.code;
    if (c === "Escape" || c === "KeyP") { if (dur) devam(); else duraklat(); return; }
    if (c === "KeyR" && faz === "mac") { const b = kat.querySelector('[data-a="revans"]'); if (b) { b.click(); return; } }
    if (!M || !E || dur || !(faz === "geri" || faz === "oyun") || !OYUN_TUS.has(c)) return;
    if (S.giris === "dokun") return;
    e.preventDefault(); if (e.repeat) return;
    klavyeKullanildi = true; kbGoster();
    tuslar.add(c);
    const r = rol();
    for (const yan of ["sol", "sag"]) {
      if (r[yan] !== "dokun" || (M.pasif && M.pasif[yan])) continue;
      const i = MT.tusHucre(c, yan, E.plan.sag.kol, E.plan.sag.sat); if (i >= 0) komutUygula({ t: "bas", hucre: i });
    }
  });
  document.addEventListener("keyup", e => {
    const c = e.code; if (!tuslar.has(c)) return; tuslar.delete(c);
    if (!M || !E || dur) return;
    const r = rol();
    for (const yan of ["sol", "sag"]) { if (r[yan] !== "dokun") continue; const i = MT.tusHucre(c, yan, E.plan.sag.kol, E.plan.sag.sat); if (i >= 0) komutUygula({ t: "birak", hucre: i }); }
  });
  window.addEventListener("blur", () => { tuslar.clear(); if (faz === "oyun" || faz === "geri") duraklat(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && (faz === "oyun" || faz === "geri")) duraklat(); });
  if (window.ResizeObserver) new ResizeObserver(() => olcekle()).observe($("alan"));
  window.addEventListener("resize", olcekle); window.addEventListener("orientationchange", () => setTimeout(olcekle, 150));

  // ---------- paneller: tıklama ----------
  kat.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a !== "sifirla") sifirOnay = false;
    if (a === "macera") K.bolumAc ? K.bolumAc(S.kamp.s, {}) : macKur("macera", { no: S.kamp.s });
    else if (a === "gunluk") { if (K.hazir) CK.ac("gunluk"); }
    else if (a === "antrenman") antrenmanPanel();
    else if (a === "anAz") { anNo = Math.max(1, anNo - 1); antrenmanPanel(); }
    else if (a === "anArt") { anNo = Math.min(Math.min(100, S.kamp.s), anNo + 1); antrenmanPanel(); }
    else if (a === "anBasla") macKur("antrenman", { no: anNo, an: v });
    else if (a === "sonraki") K.bolumAc ? K.bolumAc(Math.min(100, M.no + 1), {}) : macKur("macera", { no: M.no + 1 });
    else if (a === "nasil") { if (window.CPOgretici) CPOgretici.ac(); }
    else if (a === "erisim") { if (K.hazir) CK.ac("ayarlar"); }
    else if (["harita", "album", "rozetler", "sandik", "susler", "bilgi", "ogretmen"].indexOf(a) >= 0) { if (K.hazir) CK.ac(a); }
    else if (a === "ayar") ayarPanel();
    else if (a === "menu") { dur = false; $("sahne").classList.remove("dur"); menu(); }
    else if (a === "devam") devam();
    else if (a === "yeniden" || a === "revans") { const m = M; dur = false; $("sahne").classList.remove("dur"); if (m) macKur(m.mod, { no: m.no, an: m.an, misafir: m.misafir, gunKey: m.gunKey, kural: m.kural, tohum: m.mod === "gunluk" ? m.plan.tohum : undefined }); }
    else if (a === "paylas") paylas();
    else if (a === "sifirla") { if (!sifirOnay) { sifirOnay = true; ayarPanel(); } else { try { localStorage.removeItem(KEY); } catch (er) { /* yok */ } S = varsayilan(); sifirOnay = false; dilUygula(); menu(); } }
    else if (a === "ses") { S.ses = v === "1"; kaydet(); ayarPanel(); }
    else if (a === "tit") { S.tit = v === "1"; kaydet(); ayarPanel(); if (S.tit) titre(30); }
    else if (a === "eller") { S.eller = v === "ters" ? "ters" : "normal"; kaydet(); ayarPanel(); }
    else if (a === "hiz") { S.hiz = +v === 75 ? 75 : +v === 60 ? 60 : 100; kaydet(); ayarPanel(); }
    else if (a === "giris") { S.giris = v; kaydet(); kbGoster(); ayarPanel(); }
    else if (a === "az") { S.az = v; kaydet(); ayarPanel(); }
    if (a !== "macera" && a !== "anBasla" && a !== "revans" && a !== "sonraki") SFX.tik();
  });
  $("b-duraklat").addEventListener("click", () => { if (dur) devam(); else duraklat(); });

  function dilUygula() {
    const L = dilKodu();
    document.documentElement.lang = L; document.documentElement.dir = L === "ar" ? "rtl" : "ltr"; document.title = t("baslik");
    $("b-ana-ad").textContent = t("ana"); $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").setAttribute("title", t("ana"));
    $("b-duraklat").setAttribute("aria-label", t("duraklat")); $("b-duraklat").setAttribute("title", t("duraklat")); $("zaman").setAttribute("aria-label", t("ar_sure"));
    baslikYaz(); hudSon = ""; sulAriaYaz(); if (K.hazir) { try { CK.dilDegisti(); } catch (e) { /* yok */ } }
  }

  // ---------- başlat ----------
  function dongu(ts) {
    const dt = Math.min(.1, (ts - son) / 1000 || 0); son = ts;
    if (!manuel) guncelle(dt);
    const st = E || bosDurum(), r = rol();
    yanCiz($("kutu-sol"), st, r.sol, { yan: "sol", pasif: M && M.pasif && M.pasif.sol, kbd: document.body.classList.contains("kb") });
    yanCiz($("kutu-sag"), st, r.sag, { yan: "sag", pasif: M && M.pasif && M.pasif.sag, kbd: document.body.classList.contains("kb") });
    hudYaz();
    requestAnimationFrame(dongu);
  }
  document.body.classList.toggle("kb", S.giris === "klavye");
  olcekle(); dilUygula(); menu();
  setTimeout(() => { if (faz === "menu" && !S.gor.tut && window.CPOgretici) CPOgretici.ilkSor(); }, 900);
  requestAnimationFrame(dongu);
  setTimeout(olcekle, 200);

  // test kancası
  window.CIFT = { B: MT, BOT: BT, S: () => S, M: () => M, E: () => E, faz: () => faz, dur: () => dur, macKur, komut: komutUygula, guncelle, menu, kaydet, temizle, t, dilUygula, dilKodu, K, SFX, panel, kapatPanel, yanCiz, ROZETLER: ROZET_ID, esc, duraklat, devam,
    manuel(v) { manuel = !!v; }, ileri(ms) { let k = ms; while (k > 0) { const d = Math.min(20, k); guncelle(d / 1000); k -= d; } },
    esc_() { if (dur) devam(); else duraklat(); }, olcekle, bitisBekle() { bitisT = 99999; guncelle(0); }, afisKapat, durumYaz, rol, ptr, tuslar, az, varsayilan, bitirMac,
    sifirla() { S = varsayilan(); kaydet(); } };
})();
