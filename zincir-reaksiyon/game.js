"use strict";
// Zincir Reaksiyon · tek kıvılcımla zincirleme patlama bulmacası (1–1000 seviye). Her seviye numaradan üretilir ve
// çözülebilirliği yapıyla garanti edilir (mantik.js). Bu dosya: kayıt, dil, ses, titreşim, tahta DOM, efektler, akış, ayarlar, menü.
(() => {
  const $ = id => document.getElementById(id);
  const KEY = ZR.KAYIT, UST = ZR.UST, TUR = ZR.TUR;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const HAK = 3, IPUCU_UST = 3;
  const OK = ["↑", "→", "↓", "←"];
  const ANAHTAR = (x, y) => x + "," + y;

  // ---------- kayıt ----------
  let bozukHam = null;
  function kayitOku() {
    let ham = null; try { ham = localStorage.getItem(KEY); } catch (e) {}
    if (ham == null) return ZR.kayitTemizle(null);
    try { return ZR.kayitTemizle(JSON.parse(ham)); } catch (e) { bozukHam = ham; return ZR.kayitTemizle(null); }
  }
  let S = kayitOku();
  const kaydet = () => {
    try {
      if (bozukHam !== null) { try { if (localStorage.getItem(KEY + "-bozuk") == null) localStorage.setItem(KEY + "-bozuk", bozukHam); } catch (e) {} bozukHam = null; }
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  };
  const DIL_ADLARI = { tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", es: "Español", pt: "Português", nl: "Nederlands", pl: "Polski", ru: "Русский", zh: "简体中文", ja: "日本語", ko: "한국어", ar: "العربية", hi: "हिन्दी", id: "Bahasa Indonesia" };
  const DIL_ANAHTAR = "zincir-reaksiyon-dil";   // oyun kaydından (zincir-reaksiyon-v1) ayrı
  let DILK = null;
  try { const k = localStorage.getItem(DIL_ANAHTAR); if (k && DIL_ADLARI[k]) DILK = k; } catch (e) {}
  if (!DILK && S.dil && DIL_ADLARI[S.dil]) DILK = S.dil;
  const dil = () => {
    if (DILK && DIL[DILK]) return DILK;
    const l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const x of l) { const k = String(x).toLowerCase().split(/[-_]/)[0]; if (DIL_ADLARI[k] && DIL[k]) return k; }
    return "en";
  };
  const t = (k, o) => { let s = (DIL[dil()] || DIL.en)[k]; if (s == null) s = DIL.en[k]; if (s == null) return k; if (typeof s !== "string") return s; if (o) for (const a in o) s = s.split("{" + a + "}").join(o[a]); return s; };
  const coreAz = () => { try { return !!(window.Cekicilik && Cekicilik.azHareket()); } catch (e) { return false; } };
  const azHareket = () => (S.az != null ? !!S.az : !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) || coreAz();

  // ---------- ses (WebAudio, müzik yok) ----------
  let ac = null, master = null, gurBuf = null;
  function sesKur() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination);
      const n = ac.sampleRate, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); let a = 12345;
      for (let i = 0; i < n; i++) { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; d[i] = a / 2147483648 - 1; }
      gurBuf = buf;
    } catch (e) { ac = null; }
  }
  function ton(f, s, tip, g, gec, f2) {
    if (!ac || !S.ses) return; const t0 = ac.currentTime + (gec || 0), o = ac.createOscillator(), gn = ac.createGain();
    o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + s);
    gn.gain.setValueAtTime(g || .08, t0); gn.gain.exponentialRampToValueAtTime(.0001, t0 + s); o.connect(gn); gn.connect(master); o.start(t0); o.stop(t0 + s + .03);
  }
  function gurultu(s, g, gec, f, tip) {
    if (!ac || !gurBuf || !S.ses) return; const t0 = ac.currentTime + (gec || 0), src = ac.createBufferSource(), gn = ac.createGain(), fl = ac.createBiquadFilter();
    src.buffer = gurBuf; fl.type = tip || "highpass"; fl.frequency.value = f || 3000; gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(.0001, t0 + s);
    src.connect(fl); fl.connect(gn); gn.connect(master); src.start(t0, 0); src.stop(t0 + s + .02);
  }
  const SFX = {
    tik() { ton(880, .04, "square", .05); },
    sec() { ton(520, .06, "triangle", .1); ton(700, .07, "triangle", .08, .05); },
    koy() { ton(300, .07, "square", .08, 0, 180); },
    kivilcim() { gurultu(.35, .14, 0, 4500); ton(1500, .25, "sawtooth", .03, 0, 3000); },
    patla(tur) { const f = 180 + 28 * Math.min(tur || 1, 10); ton(f, .28, "sawtooth", .16, 0, f / 3); gurultu(.3, .22, 0, 700, "lowpass"); },
    zincir() { [523, 659, 784, 1047].forEach((f, i) => ton(f, .22, "triangle", .12, i * .1)); },
    hata() { gurultu(.4, .12, 0, 2500); ton(260, .4, "sawtooth", .1, 0, 70); },
    yildiz() { ton(1200, .12, "triangle", .1); },
  };
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
  const titret = ms => { if (S.tit && !azHareket() && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

  // ---------- durum ----------
  let L = null, G = null, durum = "menu", ani = null, manuelMi = false, sonOpt = {}, CK = null, EG = null;
  const aralik = () => azHareket() ? .12 : (S.hiz === 2 ? 1.04 : .52);
  const yeniG = () => ({
    mod: "normal", gunluk: null, yerles: L.canta.map(() => null), dir: L.canta.map(() => 0), gecmis: [], secYuva: -1, sonYuva: -1, kivilcim: null, hak: HAK, ipucu: 0, atesSayisi: 0,
    msg: null, kaldi: [], koptu: [], view: null, imlec: { x: 0, y: 0 }, hintHucre: null, hintYuva: -1, sallan: null, son: null, bitti: false, t0: Date.now(),
  });
  const yerlesDizi = () => G.yerles.map((p, i) => p ? { i, x: p.x, y: p.y, dir: G.dir[i] } : null);
  const kullanilmayan = () => G.yerles.filter(p => !p).length;

  // ---------- arayüz ----------
  const katman = $("katman"), tahta = $("tahta"), canta = $("canta"), durumC = $("durum-cubugu");
  function panel(html) { katman.innerHTML = '<div class="panel">' + html + "</div>"; katman.classList.remove("gizli"); }
  function panelKapat() { katman.classList.add("gizli"); katman.innerHTML = ""; }
  const yildizStr = n => '<span class="yildiz">' + [1, 2, 3].map(i => (i <= n ? "<b>★</b>" : "★")).join("") + "</span>";
  const toplamPuan = () => Object.keys(S.puan || {}).reduce((a, k) => a + (Number(S.puan[k]) || 0), 0);
  const levelAd = () => !G || !L ? t("baslik") : (G.mod === "demo" ? t("demoEtiket") : t("seviye", { n: L.n }) + (G.mod === "gunluk" ? " 📅" : ""));
  function metinlerYenile() {
    $("ust-baslik").textContent = G && durum !== "menu" ? levelAd() : t("baslik");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("h-puan-e").textContent = t("hPuan"); $("h-sev-e").textContent = t("hSeviye"); $("h-hak-e").textContent = t("hHak");
    $("e-geri").textContent = t("geriAl"); $("e-dondur").textContent = t("dondur"); $("e-ipucu").textContent = t("ipucu"); $("e-atesle").textContent = t("atesle");
    tahta.setAttribute("aria-label", t("tahtaAd")); canta.setAttribute("aria-label", t("canta"));
    document.documentElement.lang = dil(); document.documentElement.dir = dil() === "ar" ? "rtl" : "ltr"; document.title = t("ad");
    document.body.classList.toggle("az", azHareket());
  }
  function menuAc() {
    ani = null; durum = "menu"; G = null; L = null; temizleFx(); $("sahne").classList.add("menuda"); metinlerYenile();
    panel(`<h1>${t("baslik")}</h1><p>${t("altyazi")}</p>
      <button class="dugme" data-a="oyna">▶ ${t("oyna")} · ${t("seviye", { n: Math.min(S.max, UST) })}</button>
      <button class="dugme ikinci" data-a="sec">${t("seviyeler")}</button>
      <button class="dugme ikinci" data-a="nasil">${t("nasil")}</button>
      <button class="dugme ikinci" data-e="demo">▶ ${t("demoIzle")}</button>
      <div class="menu-ck" id="menu-ck"></div>
      <button class="dugme ikinci" data-a="ayar">⚙ ${t("ayarlar")}</button>
      <a class="dugme ikinci" href="/">🏠 ${t("ana")}</a>`);
    const mc = $("menu-ck");
    if (mc && CK) ["gunluk", "harita", "album", "rozetler", "susler", "bilgi", "ogretmen"].forEach(e => mc.appendChild(CK.dugme(e, { etiket: true })));
    if (EG && !ilkGosterildi) { ilkGosterildi = true; EG.ilkMenu(); }
  }
  let ilkGosterildi = false;
  const nasilAc = () => { if (EG) EG.nasilAc(0); };
  const azEt = () => S.az == null ? t("otomatik") : S.az ? t("acik") : t("kapali");
  function ayarAc(geri) {
    panel(`<h2>⚙ ${t("ayarlar")}</h2>
      <div class="satir"><span>${t("ses")}</span><button class="dugme ikinci" data-a="ses">${S.ses ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("titresim")}</span><button class="dugme ikinci" data-a="tit">${S.tit ? t("acik") : t("kapali")}</button></div>
      <div class="satir"><span>${t("az")}</span><button class="dugme ikinci" data-a="az">${azEt()}</button></div>
      <div class="satir"><span>${t("hiz")}</span><button class="dugme ikinci" data-a="hiz">${t("hizDeger")[S.hiz === 2 ? 1 : 0]}</button></div>
      <div class="satir"><span>${t("dil")}</span><button class="dugme ikinci" data-a="dil">🌐 ${DIL_ADLARI[dil()]}</button></div>
      <button class="dugme" data-a="${geri === "dur" ? "durGeri" : "menu"}">${geri === "dur" ? t("devam") : t("kapat")}</button>`);
  }
  let sayfa = 0;
  function secAc(sf) {
    const top = Math.ceil(UST / 30); sayfa = clamp(sf == null ? Math.floor((Math.min(S.max, UST) - 1) / 30) : sf, 0, top - 1);
    let h = ""; for (let i = 1; i <= 30; i++) { const n = sayfa * 30 + i; if (n > UST) break; const kilit = n > S.max, y = S.yildiz[n] || 0;
      h += `<button class="izg-hucre${n === S.max ? " sira" : ""}" data-a="git" data-n="${n}" ${kilit ? "disabled" : ""} type="button">${n}<small>${kilit ? "🔒" : y ? "★".repeat(y) : "·"}</small></button>`; }
    panel(`<h2>${t("seviyeler")}</h2><div class="izgara">${h}</div>
      <div class="sayfalar"><button data-a="sf-" ${sayfa === 0 ? "disabled" : ""} aria-label="${t("nGeri")}">◀</button><span>${t("sayfa", { a: sayfa + 1, b: top })}</span><button data-a="sf+" ${sayfa >= top - 1 ? "disabled" : ""} aria-label="${t("nIleri")}">▶</button></div>
      <button class="dugme ikinci" data-a="menu">${t("kapat")}</button>`);
  }
  let dilGeri = null;
  function dilListeAc(geri) {
    dilGeri = geri;
    panel(`<h2>🌐 ${t("dil")}</h2><div class="dil-izgara">${Object.keys(DIL_ADLARI).map(k => `<button class="dugme ikinci${k === dil() ? " etkin" : ""}" data-a="dilSec" data-k="${k}" lang="${k}" dir="${k === "ar" ? "rtl" : "ltr"}">${DIL_ADLARI[k]}</button>`).join("")}</div>
      <button class="dugme" data-a="${geri === "dur" ? "ayarD" : "ayar"}">${t("kapat")}</button>`);
  }
  function dilSec(k) {
    if (!DIL_ADLARI[k] || !DIL[k]) return;
    DILK = k; try { localStorage.setItem(DIL_ANAHTAR, k); } catch (e) {}
    metinlerYenile(); if (CK) CK.dilDegisti();
    if (G && durum !== "menu" && durum !== "dur") render();
    ayarAc(dilGeri);
  }

  // ---------- tahta çizimi ----------
  function gorunum(r, k) {   // k. turdan sonraki görünüm: patlayanlar (kül + tur no), yanan bağlar
    const kul = {}, yanar = new Set(); let patla = new Set();
    for (let j = 0; j < k; j++) {
      const e = r.olaylar[j];
      e.patlayan.forEach(p => { kul[ANAHTAR(p.x, p.y)] = e.tur; yanar.delete(ANAHTAR(p.x, p.y)); });
      e.baglar.forEach(b => yanar.add(ANAHTAR(b.hx, b.hy)));
    }
    if (k > 0) patla = new Set(r.olaylar[k - 1].patlayan.map(p => ANAHTAR(p.x, p.y)));
    return { kul, yanar, patla, k };
  }
  function nesneHaritasi() {
    const m = new Map();
    L.zemin.forEach(o => m.set(ANAHTAR(o.x, o.y), { t: o.t, dir: o.dir | 0, placed: false }));
    G.yerles.forEach((p, i) => { if (p) m.set(ANAHTAR(p.x, p.y), { t: L.canta[i].t, dir: G.dir[i], placed: true, i }); });
    return m;
  }
  const turAd = tt => t("tur_" + tt);
  function cizTahta() {
    const W = L.W, H = L.H, m = nesneHaritasi(), V = G.view; let h = "";
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = ANAHTAR(x, y), o = m.get(k), cl = ["hucre"], im = G.imlec.x === x && G.imlec.y === y;
      if ((x + y) % 2) cl.push("dama");
      let ic2 = "", lab;
      const kulNo = V && V.kul[k];
      if (o && kulNo) {
        cl.push("kulhucre"); if (V.patla.has(k)) cl.push("patla");
        ic2 = `<span class="kulsm" aria-hidden="true">${TUR[o.t].simge}</span><span class="kul">${kulNo}</span>`;
        lab = turAd(o.t) + " · " + kulNo;
      } else if (o) {
        cl.push("t-" + o.t); if (o.placed) cl.push("yerlesti");
        const kiv = G.kivilcim && G.kivilcim.x === x && G.kivilcim.y === y;
        if (kiv) cl.push("kivilcim");
        if (V && V.yanar.has(k)) cl.push("yanar");
        if (G.kaldi.includes(k)) cl.push("kaldi"); if (G.koptu.includes(k)) cl.push("koptu");
        if (G.hintHucre && G.hintHucre.x === x && G.hintHucre.y === y) cl.push("ipucu-hedef");
        ic2 = `<span class="sm" aria-hidden="true">${TUR[o.t].simge}</span><i class="harf" aria-hidden="true">${TUR[o.t].harf}</i>` + (o.t === "roket" ? `<i class="ok" aria-hidden="true">${OK[o.dir]}</i>` : "")
          + (kiv ? '<b class="ates" aria-hidden="true">🔥</b>' : "") + (G.kaldi.includes(k) ? '<b class="uyari" aria-hidden="true">⚠</b>' : "");
        lab = t("hucreAd", { tur: turAd(o.t), x: x + 1, y: y + 1 }) + (o.t === "roket" ? ", " + t("yon")[o.dir] : "") + (kiv ? ", " + t("kivilcimAd") : "") + (o.placed ? ", " + t("yuvaYerlesti") : "");
      } else {
        cl.push("bos");
        if (G.hintHucre && G.hintHucre.x === x && G.hintHucre.y === y) cl.push("ipucu-hedef");
        lab = t("bosHucre", { x: x + 1, y: y + 1 });
      }
      if (G.sallan === k) cl.push("salla");
      h += `<button type="button" class="${cl.join(" ")}" role="gridcell" data-a="hucre" data-x="${x}" data-y="${y}" tabindex="${im ? 0 : -1}" aria-label="${lab}" title="${lab}">${ic2}</button>`;
    }
    tahta.style.setProperty("--W", W); tahta.style.setProperty("--H", H);
    tahta.innerHTML = h;
  }
  function cizCanta() {
    if (!L.canta.length) { canta.innerHTML = `<span class="bos-yazi">${t("bosCanta")}</span>`; return; }
    canta.innerHTML = L.canta.map((p, i) => {
      const yer = !!G.yerles[i], cl = ["yuva"]; if (yer) cl.push("yerlesti"); if (G.secYuva === i) cl.push("secili-yuva"); if (G.hintYuva === i) cl.push("ipucu-hedef");
      const lab = t("yuvaAd", { i: i + 1, tur: turAd(p.t) }) + (yer ? ", " + t("yuvaYerlesti") : "");
      return `<button type="button" class="${cl.join(" ")}" data-a="parca" data-i="${i}" aria-label="${lab}" title="${lab}"><span class="sm" aria-hidden="true">${TUR[p.t].simge}</span>${p.t === "roket" ? `<i class="ok" aria-hidden="true">${OK[G.dir[i]]}</i>` : ""}</button>`;
    }).join("");
  }
  function varsayilanDurum() {
    if (G.msg) return G.msg;
    if (!G.kivilcim) return G.yerles.some(p => !p) && L.canta.length ? t("d_parcaSec") : t("d_kivilcimSec");
    return t("d_hazir");
  }
  function render() {
    if (!G || !L) return;
    const ae = document.activeElement, odakVardi = ae && ae.classList && ae.classList.contains("hucre");
    metinlerYenile();
    $("h-puan").textContent = String(toplamPuan()); $("h-sev").textContent = G.mod === "demo" ? "—" : String(L.n);
    $("h-hak").textContent = "♥".repeat(Math.max(0, G.hak)) + "♡".repeat(Math.max(0, HAK - G.hak));
    $("h-kus").textContent = t("hKusursuz", { n: S.kusursuz });
    cizTahta(); cizCanta();
    durumC.textContent = durum === "atesleme" || durum === "izle" || durum === "son" ? (G.msg || "") : varsayilanDurum();
    const bos = durum !== "kurma";
    const eb = x => document.querySelector('#eylem [data-a="' + x + '"]');
    eb("atesle").classList.toggle("soluk", bos || !G.kivilcim); eb("atesle").setAttribute("aria-disabled", String(bos || !G.kivilcim));
    eb("geri").classList.toggle("soluk", bos || !(G.gecmis.length || G.kivilcim));
    const rk = rokettenSec();
    eb("dondur").classList.toggle("soluk", bos || rk < 0);
    eb("ipucu").classList.toggle("soluk", bos);
    if (odakVardi) { const c = tahta.querySelector('[tabindex="0"]'); if (c) c.focus({ preventScroll: true }); }
    if (durum === "izle") izleCiz();
    if (EG && durum === "kurma") EG.balon(L, G);
    olcekle();
  }
  function izleCiz() {
    const r = G.son.r, n = r.olaylar.length;
    canta.innerHTML = '<div class="tur-cipler">' + [0].concat(r.olaylar.map((e, i) => i + 1)).map(k => `<button type="button" class="${G.view && G.view.k === k ? "sec" : ""}" data-a="izleTur" data-k="${k}">${k}</button>`).join("")
      + `<button type="button" class="oynat" data-a="izleOyna" aria-label="${t("izle")}">▶</button><button type="button" class="kapat" data-a="izleKapat">${t("kapat")}</button></div>`;
    void n;
  }
  const duyur = m => { const d = $("duyuru"); if (d) d.textContent = m; };

  // ---------- ölçek (tahta hücre boyutu) ----------
  function olcekle() {
    const kap = $("tahtakap"); if (!kap || !L || durum === "menu") return;
    const W = L.W, H = L.H, w = kap.clientWidth, h = kap.clientHeight;
    const c = Math.max(24, Math.floor(Math.min((w - 14 - 3 * (W - 1)) / W, (h - 14 - 3 * (H - 1)) / H, 84)));
    tahta.style.setProperty("--c", c + "px");
    fxBoyut();
  }
  addEventListener("resize", olcekle);
  if (window.ResizeObserver) new ResizeObserver(() => olcekle()).observe($("tahtakap"));

  // ---------- efektler (tuval) ----------
  const fx = { c: $("fx"), g: null, w: 0, h: 0, dpr: 1, p: [], halka: [], bolt: [], yazi: [], flash: 0, shake: 0, havai: 0, havaiAra: 0, kir: false };
  function fxBoyut() {
    const kap = $("sahnekap"), w = kap.offsetWidth, h = kap.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w === fx.w && h === fx.h && dpr === fx.dpr && fx.g) return;
    fx.w = w; fx.h = h; fx.dpr = dpr; fx.c.width = Math.max(1, Math.round(w * dpr)); fx.c.height = Math.max(1, Math.round(h * dpr)); fx.g = fx.c.getContext("2d");
  }
  function hucreMerkez(x, y) {
    const el = tahta.querySelector(`[data-x="${x}"][data-y="${y}"]`); if (!el) return null;
    const r = el.getBoundingClientRect(), k = fx.c.getBoundingClientRect();
    return { x: r.left + r.width / 2 - k.left, y: r.top + r.height / 2 - k.top, c: r.width };
  }
  const RENK = ["#ffb02e", "#ff6a2e", "#ffd45e", "#fff6d0", "#ff8a4a"];
  function parca(x, y, adet, hiz, renk) {
    for (let i = 0; i < adet && fx.p.length < 400; i++) {
      const a = Math.random() * 6.283, v = hiz * (.35 + Math.random() * .65);
      fx.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .5 + Math.random() * .45, m: .95, r: 1.5 + Math.random() * 2.5, k: renk || RENK[(Math.random() * RENK.length) | 0] });
    }
  }
  function patlama(x, y, tur, say) {
    if (azHareket()) return;
    const m = hucreMerkez(x, y); if (!m) return;
    parca(m.x, m.y, 18, 190); fx.halka.push({ x: m.x, y: m.y, r: 0, mx: m.c * 1.4, l: .42, m: .42 });
    fx.flash = Math.max(fx.flash, .3); fx.shake = Math.max(fx.shake, 1.1 + .5 * Math.min(tur, 6));
    fx.yazi.push({ x: m.x, y: m.y - m.c * .3, s: "+" + 10 * tur, l: .9 });
    void say;
  }
  function bag(kx, ky, hx, hy) {
    if (azHareket()) return;
    const a = hucreMerkez(kx, ky), b = hucreMerkez(hx, hy); if (a && b) fx.bolt.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, l: .45, m: .45 });
  }
  function fxAdim(dt) {
    if (fx.havai > 0) {
      fx.havai -= dt; fx.havaiAra -= dt;
      if (fx.havaiAra <= 0) { fx.havaiAra = .22; const rk = "hsl(" + ((Math.random() * 360) | 0) + ",95%,62%)"; parca(fx.w * (.15 + .7 * Math.random()), fx.h * (.15 + .6 * Math.random()), 26, 150, rk); }
    }
    for (const p of fx.p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= .985; }
    fx.p = fx.p.filter(p => p.l > 0);
    fx.halka.forEach(h => { h.l -= dt; h.r = h.mx * (1 - h.l / h.m); }); fx.halka = fx.halka.filter(h => h.l > 0);
    fx.bolt.forEach(b => { b.l -= dt; }); fx.bolt = fx.bolt.filter(b => b.l > 0);
    fx.yazi.forEach(y => { y.l -= dt; y.y -= 26 * dt; }); fx.yazi = fx.yazi.filter(y => y.l > 0);
    fx.flash = Math.max(0, fx.flash - dt * 1.6);
    const kap = $("sahnekap");
    if (fx.shake > .05) { fx.shake *= Math.exp(-dt * 8); kap.style.transform = `translate(${((Math.random() - .5) * fx.shake * 2).toFixed(2)}px,${((Math.random() - .5) * fx.shake * 2).toFixed(2)}px)`; }
    else if (fx.shake > 0) { fx.shake = 0; kap.style.transform = ""; }
    fxCiz();
  }
  function fxCiz() {
    const g = fx.g; if (!g) return;
    const aktif = fx.p.length || fx.halka.length || fx.bolt.length || fx.yazi.length || fx.flash > 0;
    if (!aktif && !fx.kir) return;
    g.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0); g.clearRect(0, 0, fx.w, fx.h); fx.kir = !!aktif;
    if (fx.flash > 0) { g.fillStyle = "rgba(255,246,208," + (fx.flash * .5).toFixed(3) + ")"; g.fillRect(0, 0, fx.w, fx.h); }
    fx.bolt.forEach(b => {
      const k = 1 - b.l / b.m; g.strokeStyle = "rgba(255,176,46," + (1 - k * .6).toFixed(2) + ")"; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x1, b.y1); g.lineTo(b.x1 + (b.x2 - b.x1) * Math.min(1, k * 2.2), b.y1 + (b.y2 - b.y1) * Math.min(1, k * 2.2)); g.stroke();
      g.fillStyle = "#fff6d0"; g.beginPath(); g.arc(b.x1 + (b.x2 - b.x1) * Math.min(1, k * 2.2), b.y1 + (b.y2 - b.y1) * Math.min(1, k * 2.2), 4, 0, 7); g.fill();
    });
    fx.halka.forEach(h => { g.strokeStyle = "rgba(255,200,90," + (h.l / h.m).toFixed(2) + ")"; g.lineWidth = 4 * (h.l / h.m) + 1; g.beginPath(); g.arc(h.x, h.y, h.r, 0, 7); g.stroke(); });
    fx.p.forEach(p => { g.globalAlpha = Math.max(0, Math.min(1, p.l / p.m)); g.fillStyle = p.k; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.font = "bold 14px monospace"; g.textAlign = "center"; fx.yazi.forEach(y => { g.fillStyle = "rgba(255,240,200," + Math.min(1, y.l * 1.5).toFixed(2) + ")"; g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 3; g.strokeText(y.s, y.x, y.y); g.fillText(y.s, y.x, y.y); });
  }
  function temizleFx() { fx.p = []; fx.halka = []; fx.bolt = []; fx.yazi = []; fx.flash = 0; fx.shake = 0; fx.havai = 0; $("sahnekap").style.transform = ""; fxCiz(); }

  // ---------- kurma: giriş ----------
  const msgTemizle = () => { G.msg = null; G.kaldi = []; G.koptu = []; G.hintHucre = null; G.hintYuva = -1; G.sallan = null; };
  function rokettenSec() {
    const i = G.secYuva >= 0 ? G.secYuva : G.sonYuva;
    return i >= 0 && L.canta[i] && L.canta[i].t === "roket" ? i : -1;
  }
  function hucreTikla(x, y) {
    if (!G || durum !== "kurma" || x < 0 || y < 0 || x >= L.W || y >= L.H) return;
    const m = nesneHaritasi(), o = m.get(ANAHTAR(x, y)); msgTemizle(); G.imlec = { x, y };
    if (G.secYuva >= 0) {
      if (!o) {
        const i = G.secYuva; G.yerles[i] = { x, y }; G.gecmis.push(i); G.sonYuva = i; G.secYuva = -1; SFX.koy(); titret(8);
        duyur(t("duyuruKoydu", { tur: turAd(L.canta[i].t), x: x + 1, y: y + 1 }));
      } else { G.sallan = ANAHTAR(x, y); G.msg = t("d_bosKare"); SFX.hata(); }
      render(); return;
    }
    if (o && o.t !== "tuz") {
      G.kivilcim = { x, y }; SFX.tik(); titret(8); duyur(t("duyuruKivilcim", { x: x + 1, y: y + 1 }));
    }
    render();
  }
  function parcaSec(i) {
    if (!G || durum !== "kurma" || i < 0 || i >= L.canta.length) return;
    msgTemizle(); G.sonYuva = i;
    if (G.yerles[i]) {
      const p = G.yerles[i]; G.yerles[i] = null; G.gecmis = G.gecmis.filter(q => q !== i);
      if (G.kivilcim && G.kivilcim.x === p.x && G.kivilcim.y === p.y) G.kivilcim = null;
      G.secYuva = i; duyur(t("duyuruAldi", { tur: turAd(L.canta[i].t) })); SFX.sec();
    } else { G.secYuva = G.secYuva === i ? -1 : i; SFX.sec(); if (G.secYuva === i) G.msg = t("d_bosKare"); }
    render();
  }
  function kivilcimKoy(x, y) { if (!G || durum !== "kurma") return; G.secYuva = -1; hucreTikla(x, y); }
  function geriAl() {
    if (!G || durum !== "kurma") return; msgTemizle();
    if (G.gecmis.length) {
      const i = G.gecmis.pop(), p = G.yerles[i]; G.yerles[i] = null;
      if (p && G.kivilcim && G.kivilcim.x === p.x && G.kivilcim.y === p.y) G.kivilcim = null;
      duyur(t("duyuruAldi", { tur: turAd(L.canta[i].t) })); SFX.sec();
    } else if (G.kivilcim) { G.kivilcim = null; SFX.sec(); }
    G.secYuva = -1; render();
  }
  function dondur() {
    if (!G || durum !== "kurma") return; const i = rokettenSec(); if (i < 0) return;
    msgTemizle(); G.dir[i] = (G.dir[i] + 1) % 4; SFX.tik(); titret(8);
    duyur(t("yuvaAd", { i: i + 1, tur: turAd("roket") }) + ": " + t("yon")[G.dir[i]]); render();
  }
  function ipucuAl() {
    if (!G || durum !== "kurma") return;
    if (ZR.tahta(L, yerlesDizi(), G.kivilcim || { x: -1, y: -1 }).kazandi) { msgTemizle(); G.msg = t("d_hazir"); render(); return; }
    if (G.ipucu >= IPUCU_UST) { msgTemizle(); G.msg = t("d_ipucuYok"); render(); return; }
    msgTemizle(); G.ipucu++; if (CK && G.mod !== "demo") CK.ipucu();
    let hedef = null;
    for (const p of L.cozum.yerles) {
      const c = G.yerles[p.i], roket = L.canta[p.i].t === "roket", dogru = c && c.x === p.x && c.y === p.y && (!roket || G.dir[p.i] === p.dir);
      if (!dogru) { hedef = p; break; }
    }
    if (hedef) {
      if (L.canta[hedef.i].t === "roket") G.dir[hedef.i] = hedef.dir;   // ipucu roketin doğru yönünü de verir
      G.hintHucre = { x: hedef.x, y: hedef.y }; G.hintYuva = hedef.i;
      G.msg = t("d_ipucuParca", { tur: turAd(L.canta[hedef.i].t), x: hedef.x + 1, y: hedef.y + 1 });
    } else {
      G.hintHucre = { x: L.cozum.kivilcim.x, y: L.cozum.kivilcim.y };
      G.msg = t("d_ipucuKivilcim", { x: L.cozum.kivilcim.x + 1, y: L.cozum.kivilcim.y + 1 });
    }
    SFX.yildiz(); render();
  }

  // ---------- ateşleme ----------
  function atesle() {
    if (!G || durum !== "kurma") return;
    if (!G.kivilcim) { msgTemizle(); G.msg = t("d_kivilcimSec"); SFX.hata(); const b = document.querySelector('#eylem [data-a="atesle"]'); b.classList.remove("kirp"); void b.offsetWidth; b.classList.add("kirp"); render(); return; }
    msgTemizle(); G.secYuva = -1;
    const yer = yerlesDizi(), r = ZR.tahta(L, yer, G.kivilcim);
    G.atesSayisi++; G.son = { r, yer, kivilcim: { x: G.kivilcim.x, y: G.kivilcim.y }, kullanilmayan: kullanilmayan() };
    durum = "atesleme"; G.view = gorunum(r, 0); ani = { r, i: 0, bekle: .2, son: null, tekrar: false };
    SFX.kivilcim(); titret(14); render();
  }
  function oyna(i) {
    const r = ani.r, e = r.olaylar[i];
    G.view = gorunum(r, i + 1);
    G.msg = t("d_tur", { n: e.tur, m: e.patlayan.length });
    render();
    e.baglar.forEach(b => bag(b.kx, b.ky, b.hx, b.hy));
    e.patlayan.forEach(p => patlama(p.x, p.y, e.tur, e.patlayan.length));
    SFX.patla(e.tur); titret(12 + 6 * Math.min(e.tur, 6));
    if (e.patlayan.some(p => p.t === "dinamit") && CK && G.mod !== "demo" && !ani.tekrar) CK.siraKarti();
  }
  function atla() {
    if (!ani || (G && G.mod === "demo")) return;
    if (ani.i < ani.r.olaylar.length) { ani.i = ani.r.olaylar.length; G.view = gorunum(ani.r, ani.i); G.msg = t("d_tur", { n: ani.r.turSayisi, m: ani.r.olaylar[ani.r.olaylar.length - 1].patlayan.length }); render(); }
    ani.son = Math.min(ani.son == null ? .25 : ani.son, .25);
  }
  function animAdim(dt) {
    if (!ani) return;
    if (ani.son !== null) { ani.son -= dt; if (ani.son <= 0) atesBitir(); return; }
    ani.bekle -= dt;
    if (ani.bekle <= 0) {
      if (ani.i < ani.r.olaylar.length) { oyna(ani.i++); ani.bekle = aralik(); } else ani.son = azHareket() ? .15 : .55;
    }
  }
  function atesBitir() {
    const a = ani; ani = null; if (!a) return; const r = a.r;
    if (a.tekrar) { G.view = null; sonucPaneli(); return; }
    if (r.kazandi) { kazan(r); return; }
    G.hak--; if (G.mod === "demo") { /* örnek oyun da hakkı gösterir */ }
    if (G.hak <= 0) { kaybet(r); return; }
    const son = r.olaylar.length ? r.olaylar[r.olaylar.length - 1].patlayan : [];
    G.view = null; durum = "kurma"; G.kaldi = r.kalan.map(p => ANAHTAR(p.x, p.y)); G.koptu = son.map(p => ANAHTAR(p.x, p.y));
    G.msg = t("d_koptu") + " " + t("d_kalan", { n: r.kalan.length }); SFX.hata(); titret(90); render();
  }

  // ---------- sonuç ----------
  function kazan(r) {
    G.bitti = true; durum = "son"; G.view = gorunum(r, r.olaylar.length);
    const y = ZR.yildizHesapla(G.atesSayisi, G.ipucu), kayitli = G.mod === "normal" || G.mod === "tekrar";   // misafir, günlük ve örnek oyun ilerleme kaydına YAZMAZ
    const puan = ZR.puanHesapla(r.olaylar, y, G.son.kullanilmayan, S.kusursuz);
    G.sonuc = { yildiz: y, puan, enIyi: kayitli ? Math.max(S.puan[L.n] || 0, puan) : puan };
    if (kayitli) {
      S.yildiz[L.n] = Math.max(S.yildiz[L.n] || 0, y); S.puan[L.n] = Math.max(S.puan[L.n] || 0, puan);
      S.max = Math.max(S.max, Math.min(UST, L.n + 1));
      S.kusursuz = y === 3 ? S.kusursuz + 1 : 0; S.enKusursuz = Math.max(S.enKusursuz, S.kusursuz);
      S.ist.ates += G.atesSayisi; S.ist.patlayan += r.patlayanSayisi; S.ist.enZincir = Math.max(S.ist.enZincir, r.turSayisi); S.ist.cozulen++;
      kaydet();
    }
    SFX.zincir(); titret([30, 40, 30, 40, 90]); if (!azHareket()) { fx.havai = 1.6; fx.havaiAra = 0; }
    G.msg = t("d_hepsi"); render();
    if (G.mod === "demo") return;
    if (CK) CK.bolumBitti(L, G, G.mod, G.gunluk, { yildiz: y, ipucu: G.ipucu, ates: G.atesSayisi, sure: Math.round((Date.now() - G.t0) / 1000), tur: r.turSayisi, patlayan: r.patlayanSayisi, kusursuz: S.kusursuz });
    setTimeout(() => { if (durum === "son" && G.sonuc) sonucPaneli(); }, azHareket() ? 300 : 1300);
  }
  function sonucPaneli() {
    const r = G.son.r, y = G.sonuc ? G.sonuc.yildiz : 1, kayitli = G.mod === "normal" || G.mod === "tekrar";
    durum = "son";
    panel(`<h2>${t("kazandin")}</h2><div class="buyuk-yildiz">${yildizStr(y)}</div>
      <div class="sonuc">${t("kazandinAlt", { n: r.patlayanSayisi, t: r.turSayisi })}<br>${t("puan")}: ${G.sonuc.puan} <small>(${t("enIyi")}: ${G.sonuc.enIyi})</small><br>${t("zincirUzun", { n: r.turSayisi })}<br>${t("atesSay", { a: G.atesSayisi, h: HAK })} · ${t("ipucuSay", { n: G.ipucu })}</div>
      ${kayitli ? (L.n < UST ? `<button class="dugme" data-a="sonraki">▶ ${t("sonraki")}</button>` : `<p>${t("bitti")}</p>`) : `<button class="dugme" data-a="oyna">▶ ${t("oyna")} · ${t("seviye", { n: Math.min(S.max, UST) })}</button>`}
      <button class="dugme ikinci" data-a="izle">▶ ${t("izle")}</button>
      ${CK && G.mod !== "gunluk" ? `<button class="dugme ikinci" data-a="paylas">👫 ${CK.C.metin("arkadasaGonder")}</button>` : ""}
      <button class="dugme ikinci" data-a="yeniden">↻ ${t("yeniden")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`);
  }
  function kaybet(r) {
    G.bitti = true; durum = "son"; G.view = gorunum(r, r.olaylar.length); G.sonuc = null; G.msg = t("d_kalan", { n: r.kalan.length });
    if (G.mod === "normal" || G.mod === "tekrar") { S.kusursuz = 0; S.ist.ates += G.atesSayisi; S.ist.patlayan += r.patlayanSayisi; kaydet(); }
    SFX.hata(); titret(90); render();
    panel(`<h2>${t("kayip")}</h2><p>${t("kayipAlt")}</p><button class="dugme" data-a="yeniden">↻ ${t("tekrar")}</button><button class="dugme ikinci" data-a="izle">▶ ${t("izle")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`);
  }
  // son ateşlemeyi yeniden oynat (animasyon) / tur çipleriyle gez
  function izleBaslat() {
    if (!G || !G.son) return;
    panelKapat(); G.view = gorunum(G.son.r, 0); durum = "atesleme"; ani = { r: G.son.r, i: 0, bekle: .3, son: null, tekrar: true }; G.msg = null; render();
  }
  function izleAc() {
    if (!G || !G.son) return;
    panelKapat(); durum = "izle"; G.view = gorunum(G.son.r, G.son.r.olaylar.length); G.msg = t("d_tur", { n: G.son.r.turSayisi, m: G.son.r.olaylar[G.son.r.olaylar.length - 1].patlayan.length }); render();
  }
  function izleKapat() { durum = "son"; G.msg = null; G.view = gorunum(G.son.r, G.son.r.olaylar.length); render(); if (G.sonuc) sonucPaneli(); else kaybetPaneli(); }
  function kaybetPaneli() { panel(`<h2>${t("kayip")}</h2><p>${t("kayipAlt")}</p><button class="dugme" data-a="yeniden">↻ ${t("tekrar")}</button><button class="dugme ikinci" data-a="izle">▶ ${t("izle")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button>`); }
  function izleTur(k) {
    if (!G || !G.son || durum !== "izle") return; const r = G.son.r;
    G.view = gorunum(r, k); G.msg = k ? t("d_tur", { n: k, m: r.olaylar[k - 1].patlayan.length }) : "";
    render(); if (k) { r.olaylar[k - 1].baglar.forEach(b => bag(b.kx, b.ky, b.hx, b.hy)); r.olaylar[k - 1].patlayan.forEach(p => patlama(p.x, p.y, k, 1)); SFX.patla(k); }
  }

  // ---------- akış ----------
  // opt: { mod: normal|tekrar|misafir|gunluk, gunluk: "YYYY-AA-GG", ek: günlük tohumu, demo: true, dava: hazır seviye (örnek oyun) }
  function basla(n, opt) {
    opt = opt || {}; sonOpt = opt; sesKur(); ani = null; temizleFx(); duyur("");
    if (opt.dava) L = opt.dava; else { n = clamp(Math.floor(n) || 1, 1, UST); L = ZR.uret(n, opt.ek || 0); }
    G = yeniG(); durum = "kurma"; G.t0 = Date.now(); G.gunluk = opt.gunluk;
    G.mod = opt.demo ? "demo" : opt.mod === "gunluk" || opt.mod === "misafir" ? opt.mod : (L.n < S.max ? "tekrar" : L.n > S.max ? "misafir" : "normal");
    if (G.mod === "misafir") G.msg = t("d_misafir");
    $("sahne").classList.remove("menuda"); panelKapat();
    G.imlec = { x: 0, y: 0 };
    render();
    if (CK && G.mod !== "demo" && !L.ornek) CK.kartlariTetikle(L);
  }
  // haritadan / ?bolum= bağlantısından: eldeki ilerlemenin ötesindeki seviye misafir olarak oynanır (kayda yazılmaz)
  function bolumAc(no) {
    no = clamp(Math.floor(Number(no)) || 1, 1, UST);
    basla(no, { mod: no > S.max ? "misafir" : no < S.max ? "tekrar" : "normal" });
  }
  function durAc() { if (durum !== "kurma") return; durum = "dur"; panel(`<h2>${t("dur")}</h2><button class="dugme" data-a="devam">▶ ${t("devam")}</button><button class="dugme ikinci" data-a="yeniden">↻ ${t("yeniden")}</button><button class="dugme ikinci" data-a="ayarD">⚙ ${t("ayarlar")}</button><button class="dugme ikinci" data-a="menu">${t("menu")}</button><a class="dugme ikinci" href="/">🏠 ${t("ana")}</a>`); }
  function devam() { if (durum !== "dur") return; panelKapat(); durum = "kurma"; render(); }

  function tikTut(e) {
    const el = e.target.closest("[data-a]"); if (!el) return; const a = el.dataset.a; sesKur();
    switch (a) {
      case "hucre": hucreTikla(+el.dataset.x, +el.dataset.y); break;
      case "parca": parcaSec(+el.dataset.i); break;
      case "atesle": atesle(); break;
      case "geri": geriAl(); break;
      case "dondur": dondur(); break;
      case "ipucu": ipucuAl(); break;
      case "oyna": basla(Math.min(S.max, UST)); break;
      case "sec": SFX.tik(); secAc(); break;
      case "nasil": SFX.tik(); nasilAc(); break;
      case "ayar": SFX.tik(); ayarAc(); break;
      case "ayarD": ayarAc("dur"); break;
      case "menu": SFX.tik(); menuAc(); break;
      case "git": basla(+el.dataset.n); break;
      case "sf-": secAc(sayfa - 1); break;
      case "sf+": secAc(sayfa + 1); break;
      case "ses": S.ses = !S.ses; kaydet(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "tit": S.tit = !S.tit; kaydet(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "az": S.az = S.az == null ? true : S.az ? false : null; kaydet(); metinlerYenile(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "hiz": S.hiz = S.hiz === 2 ? 1 : 2; kaydet(); ayarAc(durum === "dur" ? "dur" : null); break;
      case "dil": dilListeAc(durum === "dur" ? "dur" : null); break;
      case "dilSec": dilSec(el.dataset.k); break;
      case "durGeri": durum = "kurma"; durAc(); break;
      case "devam": devam(); break;
      case "yeniden": if (CK && G && G.mod !== "demo") CK.tekrar(); basla(L.n, sonOpt); break;
      case "paylas": if (CK) CK.paylas(L.n); break;
      case "sonraki": basla(L.n + 1); break;
      case "izle": SFX.tik(); if (G && G.son) { if (G.son.r.olaylar.length) izleAc(); } break;
      case "izleTur": izleTur(+el.dataset.k); break;
      case "izleKapat": izleKapat(); break;
      case "izleOyna": izleKapat0(); break;
    }
  }
  function izleKapat0() { izleBaslat(); }
  $("alan").addEventListener("click", tikTut);
  $("b-dur").addEventListener("click", () => { sesKur(); if (durum === "kurma") durAc(); else if (durum === "dur") devam(); });
  document.addEventListener("pointerdown", e => { sesKur(); if (durum === "atesleme" && G && G.mod !== "demo" && !e.target.closest("#ust") && !e.target.closest("#katman")) atla(); }, true);

  // ---------- klavye ----------
  function imlecGit(x, y) {
    G.imlec = { x: clamp(x, 0, L.W - 1), y: clamp(y, 0, L.H - 1) };
    tahta.querySelectorAll(".hucre").forEach(c => c.setAttribute("tabindex", "-1"));
    const c = tahta.querySelector(`[data-x="${G.imlec.x}"][data-y="${G.imlec.y}"]`); if (c) { c.setAttribute("tabindex", "0"); c.focus({ preventScroll: true }); }
  }
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (EG && EG.durum().demoVar) return;
    const panelAcik = !katman.classList.contains("gizli");
    if (e.code === "KeyP" || e.code === "Escape") {
      if (panelAcik) { if (durum === "dur") devam(); return; }
      if (durum === "kurma") durAc(); else if (durum === "dur") devam(); return;
    }
    if (panelAcik || durum !== "kurma" || !G) return;
    const ae = document.activeElement, cell = ae && ae.classList && ae.classList.contains("hucre") ? ae : null;
    const dx = e.code === "ArrowLeft" ? -1 : e.code === "ArrowRight" ? 1 : 0, dy = e.code === "ArrowUp" ? -1 : e.code === "ArrowDown" ? 1 : 0;
    if (dx || dy) { e.preventDefault(); const cx = cell ? +cell.dataset.x : G.imlec.x, cy = cell ? +cell.dataset.y : G.imlec.y; imlecGit(cell ? cx + dx : cx, cell ? cy + dy : cy); return; }
    const m = /^(Digit|Numpad)([1-3])$/.exec(e.code);
    if (m) { parcaSec(+m[2] - 1); return; }
    if (e.code === "KeyR") dondur(); else if (e.code === "KeyA") atesle(); else if (e.code === "KeyU" || e.code === "Backspace") { e.preventDefault(); geriAl(); } else if (e.code === "KeyH") ipucuAl();
  });

  // ---------- zaman ----------
  function adim(dt) { animAdim(dt); fxAdim(dt); }
  let son = 0;
  function dongu(ts) {
    const dt = Math.min(.05, (ts - son) / 1000 || 0); son = ts;
    if (!manuelMi) adim(dt);
    requestAnimationFrame(dongu);
  }
  function ileri(ms) { let k = Math.max(0, ms) / 1000; while (k > 0) { const d = Math.min(.016, k); adim(d); k -= d; } }

  // ---------- test kancası + bağlantılar ----------
  const ic = {
    S: () => S, kaydet, t, dil, L: () => L, G: () => G, durum: () => durum, panel, panelKapat, katman, basla, bolumAc, menuAc, azHareket,
    bekle: b => { if (CK) CK.bekle(b); }, ayarUygula: () => { metinlerYenile(); if (G && durum !== "menu") render(); },
    aralik, ateslemeSure: () => (G && G.son ? G.son.r.olaylar.length * aralik() + 1.2 : 0) * 1000,
    sesCal: tur => { sesKur(); const f = { tik: SFX.tik, dokun: SFX.tik, ac: SFX.sec, kazan: SFX.zincir, hata: SFX.hata, sandik: SFX.yildiz }[tur]; if (f) f(); },
  };
  window.ZINCIR = {
    ZR, uret: ZR.uret, sim: ZR.sim, coz: ZR.coz, basla, bolumAc, menuAc, G: () => G, L: () => L, durum: () => durum, S: () => S, ates: atesle, atla,
    tikla: hucreTikla, parcaSec, kivilcimKoy, ipucuAl, geriAl, dondur, izleAc, izleBaslat, izleTur, CK: () => CK, EG: () => EG, DIL_ADLARI, dilSec, t, ileri, manuel: b => { manuelMi = !!b; },
    ani: () => ani, fx: () => fx, olcekle,
  };
  try { EG = typeof ZincirEgitim !== "undefined" ? ZincirEgitim.kur(ic) : null; } catch (e) { EG = null; window.zincirEgitimHata = String((e && e.stack) || e); }
  try { CK = typeof ZincirCekim !== "undefined" ? ZincirCekim.kur(ic) : null; } catch (e) { CK = null; window.zincirCekimHata = String((e && e.stack) || e); }
  metinlerYenile(); menuAc(); requestAnimationFrame(dongu);
})();
