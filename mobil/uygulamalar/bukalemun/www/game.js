"use strict";
// Bukalemun · bukalemun renkli şeritlerde yürür; her dokunuş rengini çarkta bir adım ilerletir, geri dönüş yoktur.
// Motor saf (mantik.js); bu dosya kayıt, durum makinesi, giriş (dokunma/fare/klavye), zaman bağlama, HUD ve paneller. Sunucu yok.
(function () {
  const $ = id => document.getElementById(id);
  const B = BKMANTIK, P = B.PARAM, BOT = BKBOT, CIZ = BKCIZ, SES = BKSES, D = BKDil, ADIM = P.ADIM;
  const KEY = "bukalemun-v1", TOPLAM = 100;
  const DOKUN_TUS = { Space: 1, Enter: 1, NumpadEnter: 1, ArrowUp: 1, ArrowRight: 1, KeyX: 1, KeyJ: 1 };
  const html = document.documentElement;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const kaba = () => { try { return window.matchMedia("(pointer: coarse)").matches; } catch (e) { return false; } };
  const sistemAz = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const t = (k, v) => D.t(k, v);

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk kayıt ilk kaydet()'te "-bozuk" anahtarına bir kez saklanır) ----------
  let S = null, hamBozuk = null;
  function yukle() {
    let ham = null;
    try { ham = localStorage.getItem(KEY); } catch (e) { ham = null; }
    hamBozuk = null;
    if (ham == null) { S = B.kayitVarsayilan(kaba()); return; }
    let o = null;
    try { o = JSON.parse(ham); } catch (e) { o = null; }
    S = B.kayitTemizle(o, kaba());
    // sürümü/biçimi tanınmayan ya da alanları düzeltilen kayıt: ilk kaydet()'te özgün metin yedeklenir (asla sessizce üzerine yazılmaz)
    if (!o || typeof o !== "object" || Array.isArray(o) || o.v !== 1 || B.kayitDegisti(o, S)) hamBozuk = ham;
  }
  // bozuk/yabancı kayıt yedeği: bukalemun-v1-bozuk, -bozuk2 … -bozuk9 (aynı metin iki kez yazılmaz; hiçbir yedek ezilmez, 9 dolarsa sonuncu güncellenir)
  function yedekle(ham) {
    let son = KEY + "-bozuk";
    for (let i = 1; i <= 9; i++) {
      const ad = KEY + (i === 1 ? "-bozuk" : "-bozuk" + i), var_ = localStorage.getItem(ad);
      son = ad;
      if (var_ === ham) return;
      if (var_ == null) { localStorage.setItem(ad, ham); return; }
    }
    localStorage.setItem(son, ham);
  }
  function kaydet() {
    try {
      if (hamBozuk != null) { yedekle(hamBozuk); hamBozuk = null; }
      const gk = Object.keys(S.gun).sort(); while (gk.length > 400) delete S.gun[gk.shift()];
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) { /* özel gezinme / dolu depo: oyun bellekte sürer */ }
  }

  // ---------- çekirdek kancaları (cekim.js doldurur; yoksa oyun yalın çalışır) ----------
  const K = { hazir: false, bekle() {}, turBitti() { return 0; }, ac() { return false; }, kapat() {}, dilDegisti() {}, azHareket() { return false; }, yeniSayisi() { return 0; },
    bugun: () => "", metin: k => k, toplamYildiz() { return 0; }, paylas: null, baglanti: null, bolumPaylas: null, katman() { return 0; }, parcacik() {} };

  // ---------- durum ----------
  let faz = "menu", dur = false, M = null, E = null, G = null, odul = 0, odulSerbest = true;
  let balonT = 0, birikim = 0, sonKare = 0, hazirBitis = 0, bitisT = 0, sonucT = 0, sonGiris = -1e9, klavye = false;
  let manuel = false, sahte = 0, sonPtr = null, tomurcukSira = false, kirli = false, panelAd = "", odakGeri = null, sarsT = -1e9, hudSon = "", sifirOnay = false;
  const sira = [], basili = new Set(), tuslar = new Set(), balonlar = [];
  let balonAcik = false;
  const simdi = () => (manuel ? sahte : performance.now());
  const az = () => (S.az === "ac" ? true : S.az === "kapali" ? false : (sistemAz() || !!K.azHareket()));
  const tuval = $("tuval"), ctx = tuval.getContext("2d"), alan = $("alan"), kat = $("katman");
  let TW = 0, TH = 0, sonY = null;

  function olcekle() {
    const w = alan.clientWidth, h = alan.clientHeight, dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    if (!w || !h) return;
    TW = w; TH = h;
    if (tuval.width !== Math.round(w * dpr) || tuval.height !== Math.round(h * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    ctx.setTransform(tuval.width / w, 0, 0, tuval.height / h, 0, 0);
  }
  function ayarOku(ipucu) {
    return { renkKoru: html.classList.contains("ck-renk-koru"), az: az(), karsitlik: html.classList.contains("ck-yuksek-karsitlik"), ipucu: ipucu || "yok" };
  }
  function gYeni(plan, ipucu) {
    return { plan, t: 0, i: 0, renk: plan.serit[0].renk, yon: 1, n: plan.serit[1].n, can: plan.can, pencere: 0, tomurcuk: 0, simdi: 0, efektler: [], bayrak: [],
      ayar: ayarOku(ipucu), bos: false, bitti: false, yonOku: (plan.mekanikler || []).indexOf("ters") >= 0, ziplaT: -1e9, isabetT: -1e9, iskaT: -1e9, sonYon: 0, sonIska: null, parmak: false, sus: susNesne };
  }
  let susNesne = null, menuG = null;

  // olaydan görsel duruma (oyun ve örnek oynama aynı işlevi kullanır)
  function gorselOlay(g, o, now) {
    const azH = g.ayar.az, ef = e => { e.t0 = now; g.efektler.push(e); if (g.efektler.length > 24) g.efektler.shift(); };
    if (o.tur === "dokun") { g.ziplaT = now; g.sonYon = B.mod(o.renk - o.onceki, g.n) === 1 ? 1 : -1; if (!azH) ef({ tur: "halka", cark: true, sure: 220, renk: "#fff" }); }
    else if (o.tur === "isabet") {
      g.isabetT = now;
      if (!azH) { ef({ tur: "yazi", metin: "+" + o.kazanc, sure: 650, px: o.altin ? 22 : 18, renk: o.altin ? "#ffe680" : "#fff" }); if (o.altin) ef({ tur: "isilti", sure: 520 }); else if (o.seri % 5 === 0) ef({ tur: "parca", adet: 10, sure: 480, renk: "#fff" }); }
    } else if (o.tur === "iska") {
      g.iskaT = now; g.sonIska = { t: now, etiket: o.etiket, sayi: o.sayi, yon: g.plan.serit[o.i].yon };
      if (azH) ef({ tur: "cerceve", sure: 260, renk: "#e11d2e" }); else if (!g.plan.canKilit) ef({ tur: "yaprak", sure: 900 });
    } else if (o.tur === "tomurcukPuan") { if (!azH) ef({ tur: "yazi", metin: "+" + o.puan, sure: 800, px: 20, renk: "#7dffa0", dx: 30 }); }
    else if (o.tur === "yaprak") { if (!azH) ef({ tur: "parca", adet: 14, sure: 600, renk: "#7dffa0" }); }
    else if (o.tur === "esik") { if (!azH) ef({ tur: "isilti", sure: 600 }); }
  }
  function gEsle(g, e, tt, now) {
    g.t = tt; g.i = e.i; g.renk = e.renk; g.yon = e.yon; g.n = e.n; g.can = e.can; g.pencere = e.pencere; g.tomurcuk = e.tomurcuk; g.simdi = now; g.bitti = e.faz !== "oyun";
    if (g.efektler.length) g.efektler = g.efektler.filter(x => now - x.t0 < x.sure);
  }
  function ciz() {
    if (!TW) olcekle();
    if (!TW) return;
    const g = G || menuG; if (!g) return;
    sonY = CIZ.sahne(ctx, TW, TH, g);
    const sp = simdi() - sarsT;
    tuval.style.transform = sp >= 0 && sp < 140 && !g.ayar.az ? "translate(" + (Math.sin(sp / 9) * 4).toFixed(1) + "px," + (Math.cos(sp / 7) * 3).toFixed(1) + "px)" : "";
  }

  // ---------- bildirimler ----------
  let durumZ = null;
  function durumYaz(metin, sinif, ms, alt) {
    const d = $("durum"); clearTimeout(durumZ);
    d.innerHTML = metin ? `<span class="${sinif || ""}">${esc(metin)}${alt ? `<small>${esc(alt)}</small>` : ""}</span>` : "";
    if (metin && ms) durumZ = setTimeout(() => { d.innerHTML = ""; }, ms);
  }
  function titre(p) { if (!S.tit) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* yok */ } }
  function egitimYaz(metin) { const e = $("egitim"); if (!metin) { e.className = "gizli"; e.innerHTML = ""; return; } e.className = ""; e.innerHTML = `<span id="eg-metin">${esc(metin)}</span>`; }
  function atlaDugme(goster) {
    let b = $("b-atla");
    if (!goster) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.id = "b-atla"; b.type = "button"; b.className = "dugme ikinci"; b.dataset.a = "atla"; alan.appendChild(b); }
    b.textContent = t("ogr.atla") + " ⏭";
  }
  function balonGoster() {
    const eski = $("balon"); if (eski) eski.remove();
    if (!balonlar.length) { balonAcik = false; return; }
    balonAcik = true; balonT = simdi();
    const b = document.createElement("div"); b.id = "balon"; b.className = "balon"; b.setAttribute("role", "dialog"); b.setAttribute("aria-live", "polite");
    b.innerHTML = `<p>${esc(t(balonlar[0]))}</p><button type="button" class="dugme" data-a="balon">${esc(t("yeni.anladim"))}</button>`;
    alan.appendChild(b);
  }
  function balonKapat(hepsi) {
    if (hepsi) balonlar.length = 0; else balonlar.shift();
    balonGoster();
    if (!balonAcik && faz === "hazir") hazirBitis = simdi() + 600;
  }

  // ---------- HUD ----------
  function baslikYaz() {
    $("ust-baslik").textContent = !M ? t("baslik") : M.kip === "gunluk" ? t("oyun.gunEtiket") : M.kip === "sonsuz" ? t("oyun.sonsuzEtiket") : M.kip === "egitim" ? t("ogr.baslik") : t("bolumAd", { n: M.no });
  }
  function yolIsaret() {
    const im = $("yol-im"); if (!M) { im.innerHTML = ""; return; }
    const L = M.plan.uzunluk, at = (o, s) => `<i style="left:${sinir(o * 100, 0, 100).toFixed(1)}%">${s}</i>`;
    im.innerHTML = M.kip === "bolum" ? at(M.plan.esik[0] / L, "★") + at(1, "🏁") : M.kip === "gunluk" ? M.plan.esik.map(e => at(e / L, "★")).join("") + at(1, "🏁") : M.kip === "sonsuz" && S.sonsuz.m > 0 ? at(1, "🚩") : "";
  }
  function hudYaz() {
    if (!M || !E) return;
    const kayma = M.plan.kayma || 0, mes = E.mesafe + kayma, L = M.plan.uzunluk;
    let rek = 0;
    for (const b of G.bayrak) { const k = b.i - E.i; if (b.tip !== "esik" && k > 0 && k <= 5) rek = k; }
    const seriGor = (S.gor.seri || E.carpan >= 2) && M.kip !== "egitim";
    const anahtar = [E.can, E.tomurcuk, mes, rek, E.seri, E.carpan, seriGor, D.kod()].join("|");
    if (anahtar === hudSon) return; hudSon = anahtar;
    let y = ""; for (let q = 0; q < P.canUst; q++) y += q < E.can ? "🍃" : `<span class="yok">🍃</span>`;
    $("v-yaprak").innerHTML = y;
    $("hb-yaprak").setAttribute("aria-label", t("ar.yaprak", { n: E.can }) + " · " + t("ar.tomurcuk", { a: E.tomurcuk, b: P.tomurcuk }));
    $("tm-dolu").style.strokeDashoffset = (106.8 * (1 - E.tomurcuk / P.tomurcuk)).toFixed(1);
    $("v-mesafe").textContent = L != null ? t("mesafeNo", { a: E.mesafe, b: L }) : String(mes);
    $("v-rekora").textContent = rek ? t("hud.rekora", { n: rek }) : "";
    $("hb-seri").classList.toggle("gizli", !seriGor);
    $("v-seri").textContent = E.seri + (E.carpan > 1 ? " " + t("carpan", { n: E.carpan }) : "");
    const yuzde = L != null ? E.i / L : mes / Math.max(50, S.sonsuz.m || 0, mes);
    $("yol-ic").style.width = sinir(yuzde * 100, 0, 100).toFixed(1) + "%"; $("yol").setAttribute("aria-valuenow", String(Math.round(sinir(yuzde, 0, 1) * 100)));
  }
  function hudPop(id) { if (az()) return; const e = $(id); e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); }

  // ---------- paneller ----------
  function panel(html_, sinif, ad) {
    if (kat.classList.contains("gizli")) odakGeri = document.activeElement;
    panelAd = ad || sinif || "panel";
    kat.className = sinif || ""; kat.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${html_}</div>`;
    const o = kat.querySelector("[data-odak]") || kat.querySelector("button, select, a");
    if (o) { try { o.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
  }
  function kapatPanel() {
    if (kat.classList.contains("gizli")) return;
    kat.className = "gizli"; kat.innerHTML = ""; panelAd = "";
    if (odakGeri && odakGeri.focus && document.contains(odakGeri)) { try { odakGeri.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
    odakGeri = null;
  }
  const panelAcik = () => !kat.classList.contains("gizli");
  function sifirlaGiris() { sira.length = 0; basili.clear(); tuslar.clear(); sonPtr = null; }

  function menu() {
    if (kirli) { kirli = false; kaydet(); }
    if (window.BKOgretici) window.BKOgretici.demoDur();
    faz = "menu"; dur = false; M = null; E = null; G = null; sifirlaGiris(); sonucGizle(); balonKapat(true); egitimYaz(""); atlaDugme(false); durumYaz("");
    odulBirak();
    $("sahne").className = "menu"; baslikYaz(); hudSon = ""; yolIsaret();
    if (!menuG) { menuG = gYeni(B.demoPlan("temel"), "yok"); menuG.bos = true; }
    menuG.ayar = ayarOku("yok"); menuG.sus = susNesne;
    const ck = K.hazir, s = S.kamp.s, bitti = s > TOPLAM, kilit = s < 6;
    const nokta = e => (ck && K.yeniSayisi(e) > 0 ? `<i class="nk" aria-hidden="true"></i>` : "");
    const ikon = (a, ic, ad, e) => `<button class="dugme ikinci ikon" type="button" data-a="${a}"><span class="ic1" aria-hidden="true">${ic}</span><span class="ad1">${esc(ad)}</span>${e ? nokta(e) : ""}</button>`;
    const cm = ad => (ck ? K.metin(ad) : ad);
    const bugun = ck ? K.bugun() : "", g = bugun && S.gun[bugun];
    let kus = 0; for (const k in S.kamp.y) if (S.kamp.y[k] === 3) kus++;
    const gecilen = Math.min(TOPLAM, s - 1);
    const sonsuzD = (odak) => `<button class="dugme${odak ? "" : " ikinci"}${kilit ? " kilitli" : ""}" type="button" data-a="sonsuz"${odak ? " data-odak" : ""}><span>♾️ ${esc(t("menu.sonsuz"))}</span><small>${kilit ? "🔒 " + esc(t("menu.kilit")) : esc(S.sonsuz.m > 0 ? t("menu.sonsuzRekor", { m: S.sonsuz.m }) : t("menu.sonsuzAlt"))}</small></button>`;
    const hizliN = Math.floor(S.sonsuz.m * .4 / 10) * 10;
    panel(`<h1>🦎 ${esc(t("baslik"))}</h1><p class="alt">${esc(t("altyazi"))}</p>` +
      (bitti ? sonsuzD(true) : `<button class="dugme" type="button" data-a="oyna" data-odak>▶ ${esc(S.gor.tut ? t("menu.devam", { n: s }) : t("menu.oyna"))}</button>`) +
      (bitti ? `<button class="dugme ikinci" type="button" data-a="oyna">▶ ${esc(t("menu.devam", { n: TOPLAM }))}</button>` : "") +
      (ck ? `<button class="dugme ikinci${kilit ? " kilitli" : ""}" type="button" data-a="gunluk"><span>📅 ${esc(t("menu.gunluk"))}</span><small>${kilit ? "🔒 " + esc(t("menu.kilit")) : esc(g ? t("menu.gunlukEnIyi", { m: g.m }) : t("menu.gunlukAlt"))}</small></button>` : "") +
      (bitti ? "" : sonsuzD(false)) +
      (!kilit && S.sonsuz.m >= 60 ? `<button class="dugme ikinci" type="button" data-a="hizli"><span>⏩ ${esc(t("menu.hizli", { n: hizliN }))}</span></button>` : "") +
      `<div class="izgara4">` + (ck ? `${ikon("ck-harita", "🗺️", cm("harita"), "harita")}${ikon("ck-album", "📔", cm("album"), "album")}${ikon("ck-rozetler", "🏅", cm("rozetler"), "rozetler")}${ikon("ck-sandik", "🎁", cm("sandik"), "sandik")}` : "") +
      `${ikon("nasil", "❓", t("menu.nasil"))}${ikon("demo", "🎬", t("menu.demo"))}${ck ? ikon("ck-susler", "🎀", cm("susler"), "susler") + ikon("ck-ogretmen", "🎓", cm("ogretmen"), "ogretmen") : ""}${ikon("ayar", "⚙", t("menu.ayarlar"))}</div>` +
      `<p class="kucukyazi"><span class="nw">${esc(t("menu.ilerleme", { a: gecilen, b: TOPLAM }))}</span> · <span class="nw">${esc(t("menu.kusursuz", { a: kus, b: TOPLAM }))}</span> · <span class="nw">${esc(t("menu.enSeri", { n: S.istat.enIyiSeri }))}${ck ? " · ⭐ " + K.toplamYildiz() : ""}</span></p>`, "menu", "menu");
    ikonSigdir(); olcekle();
  }
  // menü ikon etiketleri: kelime ortadan bölünmesin; sığmazsa yazı küçülür (en az 9 px)
  function ikonSigdir() {
    kat.querySelectorAll(".dugme.ikon .ad1").forEach(el => {
      el.style.fontSize = "";
      let px = parseFloat(getComputedStyle(el).fontSize) || 11;
      while (px > 9 && el.scrollWidth > el.clientWidth + .5) { px -= .5; el.style.fontSize = px + "px"; }
    });
  }
  function ayarPanel() {
    const seg = (a, v, ...ops) => `<div class="seg${ops.length > 2 ? " uc" : ""}">${ops.map(o => `<button type="button" class="${String(v) === String(o[0]) ? "on" : ""}" aria-pressed="${String(v) === String(o[0])}" data-a="${a}" data-v="${o[0]}">${esc(o[1])}</button>`).join("")}</div>`;
    const dilSec = `<select id="dil-sec" aria-label="${esc(t("ay.dil"))}">${Object.keys(D.adlar).map(k => `<option value="${k}"${k === D.kod() ? " selected" : ""}>${esc(D.adlar[k])}</option>`).join("")}</select>`;
    panel(`<h2>⚙ ${esc(t("ay.baslik"))}</h2>` +
      `<div class="satir"><span>${esc(t("ay.dil"))}</span>${dilSec}</div>` +
      `<div class="satir"><span>${esc(t("ay.ses"))}</span>${seg("ses", S.ses ? 1 : 0, [1, t("ay.acik")], [0, t("ay.kapali")])}</div>` +
      `<div class="satir"><span>${esc(t("ay.tit"))}</span>${seg("tit", S.tit ? 1 : 0, [1, t("ay.acik")], [0, t("ay.kapali")])}</div>` +
      `<div class="satir"><span>${esc(t("ay.hiz"))}</span>${seg("hiz", S.hiz, [100, t("ay.hizNormal")], [85, "85%"], [70, "70%"])}</div>` +
      `<div class="satir"><span>${esc(t("ay.az"))}</span>${seg("az", S.az, ["oto", t("ay.oto")], ["ac", t("ay.acik")], ["kapali", t("ay.kapali")])}</div>` +
      `<div class="satir dik"><span>${esc(t("ay.sayac"))}<small>${esc(t("ay.sayacAlt"))}</small></span>${seg("sayac", S.sayac, ["oto", t("ay.sayacOto")], ["ac", t("ay.acik")], ["kapali", t("ay.kapali")])}</div>` +
      (K.hazir ? `<button class="dugme ikinci" type="button" data-a="ck-ayarlar">♿ ${esc(t("ay.erisim"))}</button>` : "") +
      `<p class="kucukyazi klavye">${esc(t("ay.tuslar"))}</p>` +
      (sifirOnay ? `<p class="kucukyazi">${esc(t("ay.sifirNot"))}</p>` : "") +
      `<button class="dugme ikinci tehlike" type="button" data-a="sifirla">${esc(sifirOnay ? t("ay.emin") : t("ay.sifirla"))}</button>` +
      `<button class="dugme yapis" type="button" data-a="${dur ? "durPanel" : "menu"}" data-odak>← ${esc(dur ? t("duraklat.baslik") : t("menuAd"))}</button>`, "menu", "ayar");
    const sec = $("dil-sec"); if (sec) sec.onchange = () => { dilSecildi(sec.value); ayarPanel(); };
  }
  function durPanel() {
    panel(`<h2>⏸ ${esc(t("duraklat.baslik"))}</h2>` +
      `<button class="dugme" type="button" data-a="devam" data-odak>▶ ${esc(t("duraklat.devam"))}</button>` +
      `<button class="dugme ikinci" type="button" data-a="tekrar">↻ ${esc(t("duraklat.yeniden"))}</button>` +
      `<button class="dugme ikinci" type="button" data-a="ayar">⚙ ${esc(t("menu.ayarlar"))}</button>` +
      `<button class="dugme ikinci" type="button" data-a="menu">🏠 ${esc(t("duraklat.menu"))}</button>` +
      `<p class="kucukyazi">${esc(t("ay.tuslar"))}</p>`, "dur", "dur");
  }
  function duraklat() {
    if (dur || (faz !== "hazir" && faz !== "oyun") || !M) return;
    dur = true; sifirlaGiris(); $("sahne").classList.add("dur"); durPanel();
  }
  function devam() {
    if (!dur) return;
    dur = false; $("sahne").classList.remove("dur"); kapatPanel(); sifirlaGiris();
    hazirGir(900);
  }
  function hazirGir(ms) {
    faz = "hazir"; birikim = 0; hazirBitis = simdi() + ms; sonKare = simdi();
    durumYaz(t("oyun.hazir"), "hazir", 0);
    try { alan.focus({ preventScroll: true }); } catch (e) { /* yok */ }
  }

  // ---------- tur kurulumu ----------
  function macKur(kip, o) {
    o = o || {};
    if (kirli) { kirli = false; kaydet(); }
    K.kapat(); kapatPanel(); sonucGizle(); balonKapat(true); egitimYaz(""); sifirlaGiris();
    let plan, no = 0;
    if (kip === "bolum") { no = sinir(Math.floor(Number(o.no)) || 1, 1, TOPLAM); plan = B.uret(no); }
    else if (kip === "sonsuz") plan = B.uretSonsuz(o.tohum != null ? o.tohum >>> 0 : (Date.now() >>> 0), { kayma: o.kayma || 0 });
    else if (kip === "gunluk") { plan = o.plan || B.uretGunluk(o.bilgi || {}); no = plan.no; }
    else { kip = "egitim"; plan = o.plan || B.egitimPlan(B.uret(1).serit[0].renk); }
    M = { kip, no, misafir: !!o.misafir, plan, gunKey: o.gunKey || null, bilgi: o.bilgi || null, kayma: plan.kayma || 0, kaymaSec: o.kayma || 0, baglanti: !!o.baglanti,
      ipucu: B.ipucuDuzeyi(S.sayac, kip, no, S.kamp.s), oz: null, yavas: S.hiz < 100, bas: simdi(), yeniRekor: false, oncekiRekor: 0, usta: false, gun: null };
    E = B.yeni(plan); G = gYeni(plan, M.ipucu); hudSon = ""; dur = false; odulSerbest = false;
    // yoldaki bayraklar
    if (kip === "bolum") G.bayrak.push({ i: plan.esik[0], tip: "esik" });
    else if (kip === "gunluk") { plan.esik.forEach(e => G.bayrak.push({ i: e, tip: "esik" })); const g = M.gunKey && S.gun[M.gunKey]; if (g && g.m > 0 && g.m < plan.uzunluk) G.bayrak.push({ i: g.m, tip: "gun" }); }
    else if (kip === "sonsuz" && S.sonsuz.m - M.kayma > 0) G.bayrak.push({ i: S.sonsuz.m - M.kayma, tip: "rekor" });
    // ilk kez balonları (tur başında; "hazır" balon kapanana dek uzar)
    if (kip !== "egitim") {
      if (!S.gor.tut) balonlar.push("yeni.ilk");
      if (S.kamp.s >= 6 && !S.gor.sonsuz) { S.gor.sonsuz = true; kirli = true; if (kip === "bolum") balonlar.push("yeni.sonsuz"); }
      (plan.mekanikler || []).forEach(id => { if (B.MEKANIKLER.indexOf(id) >= 0 && !S.gor[id]) { S.gor[id] = true; kirli = true; balonlar.push("yeni." + id); } });
      if (tomurcukSira && !S.gor.tomurcuk) { S.gor.tomurcuk = true; kirli = true; balonlar.push("yeni.tomurcuk"); }
      tomurcukSira = false;
    }
    $("sahne").className = "oyun kip-" + kip; baslikYaz(); yolIsaret(); hudYaz();
    K.bekle(true);
    atlaDugme(kip === "egitim");
    if (kip === "egitim") egitimYaz(t("ogr.e.e1"));
    hazirGir(kip !== "egitim" && S.gor.tut && !balonlar.length ? 350 : 600);
    balonGoster();
    olcekle();
  }
  function tekrar() {
    if (!M) return;
    if (M.kip === "bolum") macKur("bolum", { no: M.no, misafir: M.misafir });
    else if (M.kip === "gunluk") macKur("gunluk", { bilgi: M.bilgi, plan: M.bilgi ? null : B.uretGunluk({ no: M.plan.no, z: M.plan.z, tohum: M.plan.tohum }), gunKey: M.gunKey });
    else if (M.kip === "sonsuz") macKur("sonsuz", { kayma: M.kaymaSec });
    else macKur("egitim");
  }
  function varsayilanEylem() {
    if (!M || !M.oz) return;
    if (M.misafir) return;
    if (M.kip === "bolum" && M.oz.basari) { if (M.no < TOPLAM) macKur("bolum", { no: M.no + 1 }); return; }
    tekrar();
  }
  const sonucHazir = () => faz === "sonuc" && !panelAcik() && simdi() - sonucT >= 280 && basili.size === 0 && tuslar.size === 0;

  // ---------- olaylar ----------
  function komutVer() {
    if (!E || E.faz !== "oyun") return;
    olayIsle(B.komut(E, { t: "dokun" }));
  }
  // sonsuz / günlük koşuda mekanik koşunun ortasında açılır: ilk görüşte tur durur, kısa açıklama balonu çıkar
  function ortaBalon(id) {
    if (!id || !M || M.kip === "egitim" || S.gor[id]) return;
    S.gor[id] = true; kirli = true; balonlar.push("yeni." + id);
  }
  function olayIsle(ev) {
    if (!ev || !ev.length) return;
    const now = simdi(), eg = M.kip === "egitim";
    for (const o of ev) {
      gorselOlay(G, o, now);
      if (o.tur === "dokun") { SES.cal("dokun", E.seri, o.sayi); titre(6); }
      else if (o.tur === "gec") durumYaz(t("oyun.gec", { ms: o.ms }), "uyari", 900);
      else if (o.tur === "isabet") {
        SES.cal("isabet", o.seri); titre(o.altin ? [10, 30, 14] : 10);
        if (o.altin) { SES.cal("altin"); durumYaz(t("oyun.altin"), "altin", 800); hudPop("hb-yaprak"); }
        else if (o.kilPayi) durumYaz(t("oyun.kilPayi"), "iyi", 700);
        else if (o.tamTur) durumYaz(t("oyun.turAtti"), "iyi", 900);
        else if (o.seri > 0 && o.seri % 10 === 0) durumYaz(t("oyun.seriN", { n: o.seri }), "iyi", 700);
        else if ($("durum").firstChild && !$("durum").querySelector(".hazir")) { /* önceki bildirim süresini tamamlar */ }
        if (eg) egitimYaz(t("ogr.e.e" + Math.min(4, o.i + 1)));
      } else if (o.tur === "carpan") { SES.cal("carpan"); hudPop("hb-seri"); if (!S.gor.seri && o.carpan >= 2) { S.gor.seri = true; kirli = true; } durumYaz(t("oyun.carpanN", { n: o.carpan }), "iyi", 800); }
      else if (o.tur === "yaprak") { SES.cal("yaprakGeri"); hudPop("hb-yaprak"); durumYaz(t("oyun.yaprakGeldi"), "iyi", 1100); }
      else if (o.tur === "tomurcukPuan") { SES.cal("esik"); hudPop("hb-yaprak"); }
      else if (o.tur === "seriKirildi") { M.kirilan = o.seri; }
      else if (o.tur === "iska") {
        SES.cal("iska"); if (!M.plan.canKilit) SES.cal("yaprak"); titre([30, 40, 30]); sarsT = now; hudPop("hb-yaprak");
        const ana = o.unuttun ? t("oyun.unuttun") : o.sayi === 1 ? t(o.etiket === "eksik" ? "oyun.eksik1" : "oyun.fazla1") : t(o.etiket === "eksik" ? "oyun.eksikN" : "oyun.fazlaN", { n: o.sayi });
        const alt = o.can === 1 && !M.plan.canKilit ? t("oyun.sonYaprak") : M.kirilan >= 5 ? t("oyun.seriKirildi", { n: M.kirilan }) : "";
        M.kirilan = 0;
        durumYaz(ana, "hata", 1300, alt);
        if (!S.gor.tomurcuk && !eg) tomurcukSira = true;
        if (eg) egitimYaz(t("ogr.e.e4"));
      } else if (o.tur === "ters") { G.yonOku = true; ortaBalon("ters"); SES.cal("ters"); durumYaz(t("oyun.tersOldu"), "uyari", 900); }
      else if (o.tur === "buyume") { ortaBalon(o.n === 5 ? "bes" : o.n === 6 ? "alti" : ""); SES.cal("buyume"); durumYaz(t("oyun.buyudu", { ad: t("renk." + (o.n - 1)) }), "uyari", 1300); }
      else if (o.tur === "esik") SES.cal("esik");
      else if (o.tur === "bekle") { if (eg && E.pencere > M.plan.serit[E.i + 1].k) egitimYaz(t("ogr.e.fazla", { n: o.eksik })); }
      else if (o.tur === "bitti") {
        if (eg) { egitimBitir(); return; }
        faz = "bitis"; bitisT = now + (az() ? 200 : 320); sifirlaGiris();
        if (o.basari && o.neden === "bitis") { SES.cal("zafer"); titre([20, 40, 20, 40, 60]); if (!az()) K.parcacik(alan); }
        else { SES.cal("yenilgi"); for (const b of G.bayrak) { if (b.i > E.i) { b.kalan = b.i - E.i; break; } } }
      }
    }
    if (balonlar.length && !balonAcik && faz === "oyun") { hazirGir(600); balonGoster(); }
    hudYaz();
  }
  function egitimBitir() {
    S.gor.tut = true; kaydet(); atlaDugme(false); egitimYaz("");
    macKur("bolum", { no: 1 });
    durumYaz(t("ogr.e.bitti"), "iyi", 1600);
  }

  // ---------- tur sonu ----------
  function kayitIsle(oz) {
    const is = S.istat;
    S.oyun++; is.isabet += oz.isabet; is.iska += oz.iska; is.dokunus += oz.dokunus; is.altin += oz.altin; is.eksik1 += oz.eksik1; is.fazla1 += oz.fazla1; is.unutma += oz.unutma;
    is.kilPayi += oz.kilPayi; is.geriGelen += oz.geriGelen; is.mesafe += E.mesafe; if (oz.enIyiSeri > is.enIyiSeri) is.enIyiSeri = oz.enIyiSeri;
    if (M.kip === "bolum") {
      if (oz.kusursuz) is.kusursuz++;
      if (oz.basari && !M.misafir) {
        if (oz.yildiz > (S.kamp.y[M.no] || 0)) S.kamp.y[M.no] = oz.yildiz;
        if (oz.puan > (S.enIyi[M.no] || 0)) { M.yeniRekor = (S.enIyi[M.no] || 0) > 0; S.enIyi[M.no] = oz.puan; }
        if (M.no + 1 > S.kamp.s) S.kamp.s = Math.min(TOPLAM + 1, M.no + 1);
      }
      if (oz.kusursuz && M.ipucu === "yok" && !S.gor.usta) { S.gor.usta = true; M.usta = true; }
    } else if (M.kip === "sonsuz") {
      const so = S.sonsuz; so.kosu++; M.oncekiRekor = so.m;
      if (oz.mesafe > so.m || (oz.mesafe === so.m && oz.puan > so.p)) { M.yeniRekor = so.m > 0 && oz.mesafe > so.m; so.m = oz.mesafe; so.p = oz.puan; }
    } else if (M.kip === "gunluk" && M.gunKey) {
      const sy = M.ipucu !== "yok" ? 1 : 0; let g = S.gun[M.gunKey];
      M.oncekiRekor = g ? g.m : 0;
      if (!g) g = S.gun[M.gunKey] = { m: oz.mesafe, p: oz.puan, d: 1, ilk: oz.mesafe, y: oz.yildiz, sy };
      else { g.d++; if (oz.mesafe > g.m || (oz.mesafe === g.m && oz.puan > g.p)) { M.yeniRekor = oz.mesafe > g.m; g.m = oz.mesafe; g.p = oz.puan; g.y = Math.max(g.y, oz.yildiz); g.sy = sy; } }
      M.gun = Object.assign({}, g);
    }
  }
  function sonucGoster() {
    const oz = B.ozet(E); M.oz = oz; M.sure = Math.round(E.t / 1000);
    kayitIsle(oz); kirli = false; kaydet();
    faz = "sonuc"; sonucT = simdi(); sonGiris = simdi(); durumYaz(""); $("sahne").classList.add("bitti");
    sonucCiz();
    const m = M, bitir = () => {
      if (M !== m || faz !== "sonuc") return;
      let n = 0; try { n = K.turBitti(m, oz) || 0; } catch (e) { n = 0; }
      if (n > 0) { odul += n; SES.cal("rozet"); sonucCiz(); const b = document.querySelector("#sonuc .odul"); if (b && !az()) b.classList.add("pop"); }
    };
    if (manuel) setTimeout(bitir, 0); else requestAnimationFrame(() => requestAnimationFrame(bitir));
  }
  const bolgeSonu = () => M && M.kip === "bolum" && M.oz && M.oz.basari && M.no % 20 === 0;
  function odulBirak() { odulSerbest = true; odul = 0; K.bekle(false); }
  function sonucGizle() { const s = $("sonuc"); s.className = "gizli"; s.innerHTML = ""; }
  function sonucCiz() {
    if (!M || !M.oz) return;
    const oz = M.oz, kip = M.kip, L = M.plan.uzunluk;
    const baslik = kip === "sonsuz" ? "sonuc.sonsuzBitti" : kip === "gunluk" ? (oz.neden === "bitis" ? "sonuc.gunTamam" : "sonuc.yaprakBitti")
      : oz.yildiz === 3 ? "sonuc.kusursuz" : oz.neden === "bitis" ? "sonuc.bolumTamam" : oz.yildiz === 1 ? "sonuc.ucuUcuna" : "sonuc.yaprakBitti";
    const yildiz = kip === "sonsuz" ? "" : `<span class="yz" aria-label="${oz.yildiz}/3">${"⭐".repeat(oz.yildiz)}<i>${"☆".repeat(3 - oz.yildiz)}</i></span>`;
    const not = [];
    if (M.yeniRekor) not.push(`<b class="rekor">${esc(t("sonuc.yeniRekor"))}</b>`);
    if (kip === "sonsuz") not.push(esc(t("sonuc.rekorSatir", { a: S.sonsuz.m, b: oz.mesafe + (M.kayma ? " ⏩" : "") })));
    if (kip === "gunluk" && M.gun) { not.push(esc(t("sonuc.rekorSatir", { a: M.gun.m, b: oz.mesafe }))); if (M.gun.d > 1) not.push(esc(t("sonuc.ilkDeneme", { m: M.gun.ilk }))); }
    if (M.usta) not.push(`<b class="rekor">${esc(t("oyun.usta"))}</b>`);
    const kl = oz.kalan;
    if (kl && kl.sayi > 0) not.push(esc(kl.tip === "iska" ? t("sonuc.kalanIska", { y: kl.yildiz, n: kl.sayi }) : kl.tip === "bitis" ? t("sonuc.kalanBitis", { y: kl.yildiz, n: kl.sayi })
      : kip === "bolum" ? t("sonuc.gecilmedi", { n: kl.sayi }) : t("sonuc.kalanYildiz", { y: kl.yildiz, n: kl.sayi })));
    const enB = Math.max(oz.unutma, oz.eksik1, oz.fazla1);
    if (enB > 0) not.push(esc(t(enB === oz.unutma ? "sonuc.teshisUnutma" : enB === oz.eksik1 ? "sonuc.teshisEksik" : "sonuc.teshisFazla")));
    const basarili = kip === "bolum" && oz.basari && !M.misafir && M.no < TOPLAM;
    const varsayilanVar = !M.misafir && !(kip === "bolum" && oz.basari && M.no >= TOPLAM);
    const ipucu = !varsayilanVar ? "" : t("sonuc." + (klavye ? "tus" : "dokun") + (basarili ? "Sonraki" : "Tekrar"));
    const d = (a, ic, ad, sinif, ek) => `<button type="button" class="dugme ${sinif || "ikinci"}" data-a="${a}" aria-label="${esc(ad)}" title="${esc(ad)}"><span aria-hidden="true">${ic}</span>${ek || ""}</button>`;
    const s = $("sonuc");
    s.className = oz.basari ? "iyi" : "kotu";
    s.innerHTML = `<div class="sn-bas"><b>${esc(t(baslik))}</b>${yildiz}</div>` +
      `<div class="sn-sat"><span title="${esc(t("sonuc.mesafe"))}">📏 ${L != null ? esc(t("mesafeNo", { a: E.mesafe, b: L })) : oz.mesafe}</span><span title="${esc(t("sonuc.seriEn"))}">🔥 ${oz.enIyiSeri}</span><span title="${esc(t("sonuc.puan"))}">🏆 ${oz.puan}</span><span title="${esc(t("sonuc.iska"))}">✖ ${oz.iska}</span></div>` +
      (not.length ? `<div class="sn-not">${not.slice(0, 3).map(x => `<p>${x}</p>`).join("")}</div>` : "") +
      `<div class="sn-dugme">${d("tekrar", "↻", t("sonuc.tekrar"), basarili ? "ikinci" : "")}${basarili ? d("sonraki", "▶", t("sonuc.sonraki"), "") : ""}` +
      `${K.hazir && kip === "bolum" ? d("ck-harita", "🗺️", t("sonuc.harita")) : ""}${d("menu", "🏠", t("sonuc.menu"))}${d("paylas", "📤", t("sonuc.paylas"))}` +
      `${odul > 0 ? d("odul", "🎁", t("sonuc.odul", { n: odul }), "ikinci odul", `<i>${odul}</i>`) : ""}</div>` +
      (ipucu ? `<p class="sn-ipucu">${esc(ipucu)}</p>` : "");
  }
  function paylasMetni() {
    const oz = M.oz;
    if (M.kip === "gunluk") {
      let tarih = M.gunKey || "";
      try { const p = tarih.split("-").map(Number); tarih = new Intl.DateTimeFormat(D.kod(), { day: "numeric", month: "long", year: "numeric" }).format(new Date(p[0], p[1] - 1, p[2], 12)); } catch (e) { /* anahtar kalır */ }
      const kare = []; const n = Math.ceil(oz.iz.length / 10);
      for (let q = 0; q < n; q++) kare.push(oz.iz.slice(q * 10, q * 10 + 10).every(x => x === 1) ? "🟩" : "🟨");
      if (oz.neden === "can") { if (oz.iz.length % 10 === 0 || !kare.length) kare.push("🟥"); else kare[kare.length - 1] = "🟥"; }
      const satir = ["🦎 " + t("ad") + " · " + t("paylas.gunBaslik") + " · " + tarih,
        "📏 " + E.mesafe + "/" + M.plan.uzunluk + " · 🔥 " + oz.enIyiSeri + " · " + "⭐".repeat(oz.yildiz) + "☆".repeat(3 - oz.yildiz) + (M.yavas ? " 🐢" : ""),
        kare.join("") + (oz.neden === "bitis" ? "👑" : "")];
      if (M.gun && M.gun.d > 1) satir.push(t("paylas.ilk", { m: M.gun.ilk }));
      return satir.join("\n");
    }
    if (M.kip === "sonsuz") return "🦎 " + t("paylas.sonsuz", { m: oz.mesafe, p: oz.puan }) + (M.kayma ? " ⏩" : "") + (M.yavas ? " 🐢" : "");
    return "🦎 " + t("ad") + " · " + t("bolumAd", { n: M.no }) + " · " + "⭐".repeat(oz.yildiz) + "☆".repeat(3 - oz.yildiz) + " · 🔥 " + oz.enIyiSeri;
  }
  function paylas() {
    if (!M || !M.oz) return;
    const metin = paylasMetni();
    if (K.hazir && K.paylas) {
      if (M.kip === "bolum" && M.oz.basari && K.bolumPaylas) { K.bolumPaylas(M.no); return; }
      K.paylas(metin, K.baglanti(M.kip === "gunluk" ? { gun: M.gunKey } : {})); return;
    }
    const tum = metin + "\n" + location.origin + location.pathname;
    try {
      if (navigator.share) { navigator.share({ text: tum }).catch(() => {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tum).then(() => durumYaz("📋", "iyi", 900), () => {});
    } catch (e) { /* paylaşım yok */ }
  }

  // ---------- zaman bağlama (şartname § 10.1) ----------
  function hazirIsle() { while (sira.length) { sira.shift(); komutVer(); } }
  function sonsuzUzat() { if (M.plan.uzunluk == null && M.plan.serit.length - 1 - E.i < 14) B.uzat(M.plan, P.DILIM); }
  function kare(now) {
    let dt = now - sonKare; const onceki = sonKare; sonKare = now;
    if (!M || !E) { if (menuG) { menuG.simdi = now; } ciz(); return; }
    if (faz === "sonuc") {
      if (!odulSerbest && !panelAcik() && bolgeSonu() && now - Math.max(sonucT, sonGiris) >= 900) { odulBirak(); sonucCiz(); }
    } else if (faz === "bitis") { if (now >= bitisT) sonucGoster(); }
    else if (dur) { /* zaman akmaz */ }
    else if (faz === "hazir") {
      hazirIsle();
      if (balonAcik) { hazirBitis = now + 600; if (now - balonT > 3200 && balonlar[0] !== "yeni.ilk") balonKapat(); }
      else if (now >= hazirBitis && faz === "hazir") { faz = "oyun"; birikim = 0; if ($("durum").querySelector(".hazir")) durumYaz(""); }
    } else if (faz === "oyun") {
      if (dt > 250) { hazirGir(900); hazirIsle(); }
      else {
        dt = sinir(dt, 0, 100);
        const hz = S.hiz / 100, bas = E.t + birikim;
        for (const d of sira) if (d.tau == null) d.tau = bas + sinir(d.ts - onceki, 0, dt) * hz;
        sira.sort((a, b) => a.tau - b.tau);
        birikim += dt * hz;
        if (E.bekle) { hazirIsle(); birikim = 0; }
        while (birikim >= ADIM && faz === "oyun" && E.faz === "oyun") {
          while (sira.length && sira[0].tau < E.t + ADIM && faz === "oyun") { sira.shift(); komutVer(); }
          if (faz !== "oyun" || E.faz !== "oyun") break;
          if (E.bekle) { birikim = 0; break; }
          olayIsle(B.adim(E, ADIM)); birikim -= ADIM;
          if (faz !== "oyun") break;
          sonsuzUzat();
        }
        if (E && E.bekle) birikim = 0;
      }
    }
    if (!M || !E || !G) { ciz(); return; }
    gEsle(G, E, E.t + (faz === "oyun" && !dur ? birikim : 0), now);
    G.parmak = M.kip === "egitim" && (faz === "hazir" || faz === "oyun") && !!M.plan.serit[E.i + 1] && B.eksik(M.plan.serit[E.i + 1].renk, E.renk, E.yon, E.n) > 0;
    hudYaz(); ciz();
  }
  function dongu() { if (!manuel) kare(performance.now()); requestAnimationFrame(dongu); }

  // ---------- giriş ----------
  function damga(e) { if (manuel) return sahte; const now = performance.now(), ts = e && e.timeStamp; return !ts || ts > now || now - ts > 1000 ? now : ts; }
  function dokunSira(ts) { sira.push({ ts, tau: null }); if (faz === "hazir") hazirIsle(); }
  function ptrDown(e) {
    if (e.button != null && e.button > 0) return;
    const h = e.target;
    if (h && h.closest && h.closest("#katman, #sonuc, button, a, select")) return;
    if (panelAcik()) return;
    e.preventDefault();
    SES.izinVer(); klavye = false;
    const now = simdi(), ts = damga(e), hazirdi = sonucHazir();
    if (e.pointerType === "touch" && ((e.width || 0) > 60 || (e.height || 0) > 60)) return;                       // avuç koruması
    if (sonPtr && ts - sonPtr.ts < 35 && Math.hypot(e.clientX - sonPtr.x, e.clientY - sonPtr.y) < 24) return;     // aynı parmağın çift teması
    sonPtr = { ts, x: e.clientX, y: e.clientY };
    if (e.pointerId != null) basili.add(e.pointerId);
    if (balonAcik) { balonKapat(); return; }
    if (dur) return;
    if (faz === "hazir" || faz === "oyun") {
      if (sonY && S.gor.cark < 3 && M.kip !== "egitim") {
        const r = alan.getBoundingClientRect(), c = sonY.cark;
        if (Math.hypot(e.clientX - r.left - c.x, e.clientY - r.top - c.y) <= c.r) { S.gor.cark++; kirli = true; durumYaz(t("oyun.herDokunus"), "uyari", 1200); }
      }
      dokunSira(ts);
    } else if (faz === "sonuc") { sonGiris = now; if (hazirdi) varsayilanEylem(); }
  }
  function ptrUp(e) { if (e.pointerId != null) basili.delete(e.pointerId); }
  function tusDown(e) {
    const h = e.target, kod = e.code;
    if (h && h.closest && h.closest(".ck-kok")) return;
    if (h && /^(INPUT|SELECT|TEXTAREA)$/.test(h.tagName || "")) return;
    if (K.katman() > 0) return;
    const now = simdi();
    if (panelAcik()) {
      if (kod === "Tab") { odakTuzagi(e); return; }
      if (dur && panelAd === "dur") { if (kod === "Escape" || kod === "KeyP") { e.preventDefault(); devam(); } else if (kod === "KeyR") { e.preventDefault(); tekrar(); } return; }
      if (kod === "Escape") { e.preventDefault(); if (dur) durPanel(); else if (faz === "sonuc") kapatPanel(); else menu(); }
      return;
    }
    if ((faz === "hazir" || faz === "oyun") && !dur) {
      if (DOKUN_TUS[kod]) {
        e.preventDefault(); e.stopPropagation();
        if (e.repeat) return;
        SES.izinVer(); klavye = true; tuslar.add(kod);
        if (balonAcik) { balonKapat(); return; }
        dokunSira(damga(e));
      } else if (kod === "Escape" || kod === "KeyP") { e.preventDefault(); duraklat(); }
      return;
    }
    if (faz === "sonuc") {
      if (kod === "KeyR") { e.preventDefault(); klavye = true; const hz = sonucHazir(); sonGiris = now; if (!e.repeat && hz) tekrar(); return; }
      if (kod === "Space" || kod === "Enter" || kod === "NumpadEnter") {
        if (h && h.closest && h.closest("#sonuc button")) return;
        e.preventDefault(); klavye = true;
        const hz = sonucHazir(); if (!e.repeat) tuslar.add(kod); sonGiris = now;
        if (!e.repeat && hz) { tuslar.clear(); varsayilanEylem(); }
      }
    }
  }
  function tusUp(e) { tuslar.delete(e.code); }
  function odakTuzagi(e) {
    const f = Array.from(kat.querySelectorAll("button, select, a[href], [tabindex='0']")).filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    const ilk = f[0], son = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === ilk || !kat.contains(a))) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && (a === son || !kat.contains(a))) { e.preventDefault(); ilk.focus(); }
  }

  function dilSecildi(k) {
    if (!D.ayarla(k)) return;
    S.dil = k; kaydet(); dilUygula();
  }
  function dilUygula() {
    html.lang = D.kod(); html.dir = D.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("l-yaprak").textContent = t("hud.yaprak"); $("l-mesafe").textContent = t("hud.mesafe"); $("l-seri").textContent = t("hud.seri");
    $("yol").setAttribute("aria-label", t("ar.yol")); alan.setAttribute("aria-label", t("ar.alan"));
    baslikYaz(); hudSon = ""; hudYaz();
    K.dilDegisti();
    if (faz === "sonuc") sonucCiz();
  }
  function ayarUygula() {
    html.classList.toggle("bk-az", az());
    const a = ayarOku(M ? M.ipucu : "yok");
    if (G) G.ayar = a; if (menuG) menuG.ayar = ayarOku("yok");
  }

  function eylem(a, v, dugme) {
    SES.izinVer();
    if (a !== "sifirla") sifirOnay = false;
    if (a === "balon") { balonKapat(); return; }
    if (a === "atla") { S.gor.tut = true; kaydet(); atlaDugme(false); egitimYaz(""); macKur("bolum", { no: 1 }); return; }
    if (a === "oyna") {
      if (!S.gor.tut && window.BKOgretici) { window.BKOgretici.elle(); return; }
      macKur("bolum", { no: Math.min(TOPLAM, S.kamp.s) }); return;
    }
    if (a === "sonsuz" || a === "hizli") {
      if (S.kamp.s < 6) { durumYaz("🔒 " + t("menu.kilit"), "uyari", 1400); return; }
      macKur("sonsuz", { kayma: a === "hizli" ? Math.floor(S.sonsuz.m * .4 / 10) * 10 : 0 }); return;
    }
    if (a === "gunluk") { if (S.kamp.s < 6) { durumYaz("🔒 " + t("menu.kilit"), "uyari", 1400); return; } K.ac("gunluk"); return; }
    if (a.indexOf("ck-") === 0) { if (faz === "sonuc") odulBirak(); K.ac(a.slice(3)); return; }
    if (a === "nasil") { if (window.BKOgretici) window.BKOgretici.ac(); return; }
    if (a === "demo") { if (window.BKOgretici) window.BKOgretici.demoCal(["temel", "hata", "seri"]); return; }
    if (a === "ayar") { ayarPanel(); return; }
    if (a === "durPanel") { durPanel(); return; }
    if (a === "menu") { dur = false; $("sahne").classList.remove("dur"); menu(); return; }
    if (a === "devam") { devam(); return; }
    if (a === "tekrar") { dur = false; $("sahne").classList.remove("dur"); tekrar(); return; }
    if (a === "sonraki") { if (M && M.kip === "bolum" && M.no < TOPLAM) macKur("bolum", { no: M.no + 1 }); return; }
    if (a === "paylas") { paylas(); return; }
    if (a === "odul") { odulBirak(); sonucCiz(); return; }
    if (a === "ses") { S.ses = v === "1"; kaydet(); if (S.ses) SES.cal("ok"); K.sesEsle && K.sesEsle(S.ses); ayarPanel(); return; }
    if (a === "tit") { S.tit = v === "1"; kaydet(); titre(20); ayarPanel(); return; }
    if (a === "hiz") { S.hiz = v === "85" ? 85 : v === "70" ? 70 : 100; kaydet(); ayarPanel(); return; }
    if (a === "az") { S.az = v === "ac" || v === "kapali" ? v : "oto"; kaydet(); ayarUygula(); ayarPanel(); return; }
    if (a === "sayac") { S.sayac = v === "ac" || v === "kapali" ? v : "oto"; kaydet(); if (M) { M.ipucu = B.ipucuDuzeyi(S.sayac, M.kip, M.no, S.kamp.s); ayarUygula(); } ayarPanel(); return; }
    if (a === "sifirla") {
      if (!sifirOnay) { sifirOnay = true; ayarPanel(); return; }
      sifirOnay = false; const dil = S.dil;
      try { localStorage.removeItem(KEY); } catch (e) { /* yok */ }
      S = B.kayitVarsayilan(kaba()); S.dil = dil; hamBozuk = null; dur = false; $("sahne").classList.remove("dur"); menu();
    }
  }

  const IC = {
    B, BOT, CIZ, K, P, TOPLAM,
    S: () => S, M: () => M, E: () => E, G: () => G, faz: () => faz, dur: () => dur, odul: () => odul,
    macKur, komut: komutVer, guncelle: () => kare(simdi()), menu, kaydet, t, dilUygula, dilSecildi, panel, kapatPanel, duraklat, devam, olcekle, tekrar, ayarUygula, ayarPanel, paylasMetni,
    sonucHazir, varsayilanEylem, gYeni, gorselOlay, gEsle, ayarOku, yerlesim: () => sonY, esc, az, durumYaz,
    manuel(v) { manuel = !!v; sahte = performance.now(); sonKare = sahte; },
    ileri(ms, kareMs) { kareMs = kareMs || 1000 / 60; if (!manuel) IC.manuel(true); let g = 0; while (g < ms - 1e-6) { const a = Math.min(kareMs, ms - g); sahte += a; g += a; kare(sahte); } },
    dokunZaman(ofsetMs) { sira.push({ ts: sahte + (ofsetMs || 0), tau: null }); if (faz === "hazir") hazirIsle(); },
    sonucBekle(ustMs) { let g = 0; const ust = ustMs || 300000; while (faz !== "sonuc" && g < ust) { IC.ileri(50, 16.67); g += 50; } return M ? M.oz : null; },
    sifirla() { S = B.kayitVarsayilan(kaba()); hamBozuk = null; },
    yukle() { yukle(); },
    ayar: (ad, v) => { if (v !== undefined) { S[ad] = v; ayarUygula(); } return S[ad]; },
    // çekirdek kancaları (cekim.js çağırır)
    bolumAc(no, o) {
      o = o || {};
      if (Number(no) > TOPLAM) { K.kapat(); menu(); return; }
      no = sinir(Math.floor(Number(no)) || 1, 1, TOPLAM);
      if (!S.gor.tut && o.kaynak === "baglanti") { K.kapat(); macKur("egitim"); return; }
      const misafir = !!o.misafir && !o.tekrar;
      if (!misafir && no > Math.min(TOPLAM, S.kamp.s)) no = Math.min(TOPLAM, S.kamp.s);
      K.kapat(); macKur("bolum", { no, misafir, baglanti: o.kaynak === "baglanti" });
    },
    gunlukBaslat(bilgi) {
      if (!bilgi || !bilgi.anahtar) return;
      const b = { anahtar: bilgi.anahtar, no: bilgi.no, z: bilgi.z, tohum: bilgi.tohum };
      K.kapat(); macKur("gunluk", { bilgi: b, plan: B.uretGunluk(b), gunKey: bilgi.anahtar, baglanti: true });
    },
    sesYaz(b) { S.ses = !!b; kaydet(); },
    sesCal(tur) { SES.izinVer(); SES.cal(tur === "hata" ? "iska" : tur === "kazan" || tur === "sandik" ? "rozet" : tur === "ac" ? "ok" : "tik"); },
    ayarDegisti() { ayarUygula(); },
    susDegisti(tak) { const em = x => (x && typeof x === "object" ? x.emoji || "" : ""); susNesne = tak && (tak.bas || tak.yuz || tak.boyun) ? { bas: em(tak.bas), yuz: em(tak.yuz), boyun: em(tak.boyun) } : null; if (G) G.sus = susNesne; if (menuG) menuG.sus = susNesne; },
    boot() {
      yukle();
      D.baslat(); if (S.dil && D.gecerli(S.dil) && S.dil !== D.kod()) D.ayarla(S.dil);
      SES.acikMi(() => !!S.ses);
      dilUygula(); ayarUygula(); olcekle();
      K.bekle(true);
      if (faz === "menu" && !M) menu();
      requestAnimationFrame(dongu);
    }
  };
  window.BUKA = IC;

  // ---------- dinleyiciler ----------
  alan.addEventListener("pointerdown", ptrDown, { passive: false });
  window.addEventListener("pointerup", ptrUp); window.addEventListener("pointercancel", ptrUp);
  alan.addEventListener("contextmenu", e => e.preventDefault());
  alan.addEventListener("touchstart", e => { if (!(e.target.closest && e.target.closest("#katman, button, a, select"))) e.preventDefault(); }, { passive: false });
  document.addEventListener("keydown", tusDown, true);
  document.addEventListener("keyup", tusUp, true);
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-a]");
    if (!b || (b.closest(".ck-kok"))) return;
    if ((faz === "hazir" || faz === "oyun") && !dur && b.closest("#ust")) return;
    eylem(b.dataset.a, b.dataset.v, b);
  });
  $("b-dur").addEventListener("click", () => { SES.izinVer(); if (dur) devam(); else duraklat(); });
  let sonYon = innerWidth >= innerHeight;
  const yonKontrol = () => { const y = innerWidth >= innerHeight; if (y !== sonYon) { sonYon = y; if (!manuel && M && M.kip !== "egitim" && (faz === "hazir" || faz === "oyun")) { sifirlaGiris(); duraklat(); } } };
  window.addEventListener("resize", () => { yonKontrol(); olcekle(); ciz(); });
  window.addEventListener("orientationchange", () => setTimeout(() => { yonKontrol(); olcekle(); ciz(); }, 150));
  document.addEventListener("visibilitychange", () => { if (document.hidden) { sifirlaGiris(); duraklat(); if (kirli) { kirli = false; kaydet(); } } });
  // tur sürerken 🏠'ye yanlışlıkla dokunmak turu silmesin: önce duraklatır, ikinci dokunuş çıkar
  $("b-ana").addEventListener("click", e => { if (M && !dur && (faz === "hazir" || faz === "oyun") && M.kip !== "egitim") { e.preventDefault(); duraklat(); } });
  window.addEventListener("pagehide", () => { if (kirli) { kirli = false; kaydet(); } });
  window.addEventListener("blur", () => { sifirlaGiris(); if (!manuel) duraklat(); });
})();
