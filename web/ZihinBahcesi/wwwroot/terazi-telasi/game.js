"use strict";
// Terazi Telaşı · arayüz, ses, giriş, döngü ve akış. Kurallar mantik.js'te (saf), çizim ciz.js'te. Çekirdek köprüsü cekim.js, öğretici/demo ogretici.js.
// Dışa açılan tek nesne: window.TT.
(function () {
  const TTM = window.TTM, Ciz = window.TTCiz;
  const KEY = TTM.KAYIT_ANAHTAR, PR = TTM.PARAM;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const kok = document.documentElement;
  const ic = (f, ...a) => { try { return typeof TT[f] === "function" ? TT[f](...a) : undefined; } catch (e) { return undefined; } };

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = TTM.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk, kaydediliyor = false;
  // Bozuk ya da yeni sürümden gelen ham kayıt: zaman damgalı yeni anahtara yazılır (hiçbir yedek ezilmez), en çok 3 yedek tutulur.
  function yedekle(ham) {
    const on = KEY + "-bozuk";
    depo.setItem(on + "-" + Date.now(), ham);
    try { const ks = []; for (let i = 0; i < depo.length; i++) { const k = depo.key(i); if (k && k.indexOf(on + "-") === 0) ks.push(k); } ks.sort(); while (ks.length > 3) depo.removeItem(ks.shift()); } catch (e) {}
  }
  function kaydet() {
    if (kaydediliyor) return; kaydediliyor = true;
    try {
      TTM.gunBuda(S.gun);
      if (bozukHam != null) { const hm = bozukHam; bozukHam = null; try { yedekle(hm); } catch (e) {} }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
    kaydediliyor = false;
  }

  // ---------- dil ----------
  TTDil.baslat();
  const t = (k, p) => TTDil.t(k, p);
  const yanAd = y => t(y > 0 ? "yan.sol" : "yan.sag");
  const ayrac = () => { const k = TTDil.kod(); return k === "fr" ? "\u00a0: " : k === "zh" || k === "ja" ? "：" : ": "; };

  // ---------- erişilebilirlik ----------
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------- ses (WebAudio sentezi) ----------
  const Ses = {
    ac: null, mg: null, izin: false,
    baslat() {
      if (!this.izin) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended") this.ac.resume().catch(() => {});
    },
    askiya() { if (this.ac && this.ac.state === "running") this.ac.suspend().catch(() => {}); },
    ton(f, d, tip, v, gec, kay, pan) {
      if (!this.ac || !S.ay.ses) return;
      try {
        const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
        o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .1, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
        o.connect(g);
        if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.mg); } else g.connect(this.mg);
        o.start(t0); o.stop(t0 + d + .02);
      } catch (e) {}
    },
    gurultu(d, v, gec) {
      if (!this.ac || !S.ay.ses) return;
      try {
        const a = this.ac, n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
        for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const s = a.createBufferSource(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
        s.buffer = b; g.gain.setValueAtTime(v || .15, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(g); g.connect(this.mg); s.start(t0);
      } catch (e) {}
    }
  };
  const SFX = {
    yon(y) { Ses.ton(y > 0 ? 660 : 880, .05, "square", .06, 0, 0, y > 0 ? -.5 : .5); },
    onay() { Ses.ton(300, .03, "square", .04); }, gec() { Ses.ton(140, .09, "triangle", .08); },
    kilit() { Ses.ton(520, .03, "square", .04); },
    kon(e) { const f = 150 + Math.min(9, Math.abs(e)) * 18; Ses.ton(f, .12, "triangle", .14, 0, f * .6); },
    hizli() { Ses.ton(300, .12, "sawtooth", .05, 0, 900); },
    gicirti() { Ses.ton(220, .3, "sawtooth", .05, 0, 120); },
    tehlike() { Ses.ton(110, .08, "sine", .16); Ses.ton(110, .08, "sine", .16, .14); },
    tam(c) { const f = 523 * Math.pow(2, Math.min(c, 5) / 12); Ses.ton(f, .35, "sine", .12); Ses.ton(f * 1.5, .35, "sine", .09, .06); },
    tam5() { Ses.ton(1046, .3, "sine", .1, .1); Ses.ton(1568, .3, "sine", .08, .16); },
    kilPayi() { Ses.ton(660, .08, "square", .06); Ses.ton(990, .1, "square", .06, .07); },
    donus() { [440, 660, 880].forEach((f, i) => Ses.ton(f, .1, "square", .06, i * .06)); },
    iriUyari() { Ses.ton(90, .15, "sine", .2); Ses.ton(90, .15, "sine", .2, .2); },
    sonTik() { Ses.ton(1200, .02, "square", .03); },
    daraldi() { Ses.ton(400, .2, "sawtooth", .06, 0, 200); }, genisledi() { Ses.ton(300, .2, "triangle", .08, 0, 600); },
    devril() { Ses.gurultu(.5, .25); Ses.ton(400, .6, "sawtooth", .12, 0, 60); [0, .12, .22].forEach(g => Ses.ton(900, .04, "square", .05, .35 + g)); },
    bitis() { [523, 659, 784].forEach((f, i) => Ses.ton(f, .15, "square", .09, i * .1)); },
    mukemmel() { [523, 659, 784, 1046, 1318].forEach((f, i) => Ses.ton(f, .16, "square", .09, i * .09)); },
    sayim() { Ses.ton(660, .1, "square", .06); }, yildiz() { Ses.ton(1100, .12, "sine", .1); },
    tik() { Ses.ton(880, .04, "square", .05); }
  };
  const ses = (ad, a) => { if (Ses.izin && Ses.ac && SFX[ad]) SFX[ad](a); };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") SFX.gec(); else if (tur === "kazan" || tur === "sandik") SFX.bitis(); else SFX.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- durum ----------
  let K = null, meta = null, faz = "menu", oncekiOdak = null, sayimT = 0, bitisT = 0, bitisZ = 0, demoSur = null, demoBitisCb = null, tanitBekle = null;
  let sonSan = 0, raf = 0, klavyeGorul = false, dusukYuk = false, durumT = 0, balonZ = 0, afisZ = 0;
  const oturumGorulen = {};
  const cv = $("cv"), ctx = cv.getContext("2d"), alan = $("alan"), katman = $("katman");
  const V = { aci: 0, aciH: 0, ky: { sol: { x: 0, v: 0 }, sag: { x: 0, v: 0 } }, sacilan: [], parca: [], halka: [], kizar: 0, parlak: 0, zip: 0, tamIsik: 0, altin: 0, sars: 0, puanG: 0, yan: 0, vurgu: 0, kilitYan: 0, gicT: 0, tehT: 0, parmak: null, ibre: 0, sikis: 0, W: 0, H: 0, Yk: "", Y: null, son: null };
  const panelAcik = () => katman.classList.contains("acik");
  const oyunda = () => faz === "oyun" || faz === "demo";

  // ---------- yerleşim ----------
  function yerlestir() { const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight; kok.style.setProperty("--vh", Math.round(h / 100 * 100) / 100 + "px"); }
  window.addEventListener("resize", yerlestir); if (window.visualViewport) window.visualViewport.addEventListener("resize", yerlestir); yerlestir();
  const fontAilesi = () => getComputedStyle(document.body).fontFamily || "sans-serif";
  function boyutla() {
    const w = alan.clientWidth, h = alan.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w < 2 || h < 2) return;
    if (V.W !== w || V.H !== h || cv.width !== Math.round(w * dpr)) { V.W = w; V.H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); V.Yk = ""; }
    ctx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
    cevirDenetle();
    uyandir();
  }
  // Yatay/çok kısa ekran: örtü yalnız koşu fazlarında (menü ve paneller yatayda da kullanılabilir); koşu ve geri sayım duraklatılır.
  const yatayMi = () => alan.clientHeight > 0 && alan.clientHeight < 240;
  function cevirDenetle() {
    const koşu = faz === "oyun" || faz === "sayim" || faz === "dur" || faz === "bitis";
    $("cevir").classList.toggle("gizli", !(yatayMi() && koşu));
    if (yatayMi() && (faz === "oyun" || faz === "sayim")) duraklat();
  }
  if (window.ResizeObserver) new ResizeObserver(boyutla).observe(alan); else window.addEventListener("resize", boyutla);

  function kademe() {
    const bolum = meta && meta.mod === "bolum" && !meta.misafir, no = meta ? meta.no : 0, kisa = bolum && no <= 3;
    return { puan: !kisa, carpan: !kisa || S.gorulen.zincir === 1 || no >= 4 && bolum || (meta && meta.mod !== "bolum"), yay: !(bolum && no <= 3) || S.gorulen.yay === 1 || !bolum, tekerlek: (bolum && no <= 5) || (meta && meta.mod === "demo") };
  }
  function iriIpucuMetin() {
    if (!K || S.gorulen.iriIpucu >= 3) return "";
    const p = TTM.onizleme(K).find(o => o.yuk.tip === "iri"); return p ? t("ipucu.iri", { k: p.yuk.e - K.sinir }) : "";
  }
  function yerlesimAl() {
    const kd = kademe(), P = K ? TTM.onizlemeSay(K) : 2, ip = iriIpucuMetin(), sinir = K ? K.sinir : 6;
    const key = [V.W, V.H, P, kd.yay, kd.tekerlek, ip, sinir, TTDil.kod(), cls("ck-buyuk-yazi"), renkKoru()].join("|");
    if (V.Yk !== key) {
      const f = fontAilesi();
      const olc = (m, px) => { ctx.font = "800 " + px + "px " + f; return ctx.measureText(m).width; };
      V.Y = Ciz.yerlesim(V.W, V.H, { onizleme: P, buyukYazi: cls("ck-buyuk-yazi"), renkKoru: renkKoru(), yayGorunur: kd.yay, tekerlek: kd.tekerlek && !(K && TTM.gizliMi(K)), olc,
        metin: { siradaki: t("hud.siradaki"), sinir: t("hud.sinir", { n: sinir }), fark: t("hud.fark"), sol: t("yan.solB"), sag: t("yan.sagB"), ipucu: ip } });
      V.Yk = key;
    }
    return V.Y;
  }

  // ---------- metinler / HUD ----------
  function guncelleMetinler() {
    kok.lang = TTDil.kod(); kok.dir = TTDil.rtl() ? "rtl" : "ltr"; document.title = t("ad");
    $("l-puan").textContent = t("hud.puan"); $("l-yuk").textContent = meta && meta.mod === "sonsuz" ? t("sonuc.dalga").toLocaleUpperCase(TTDil.kod()) : t("hud.yuk"); $("l-tam").textContent = t("hud.tam"); $("l-carpan").textContent = t("hud.carpan");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("b-goz").setAttribute("aria-label", t("hud.gozAt")); $("b-goz").title = t("hud.gozAt");
    $("b-sol-ad").textContent = t("yan.solB"); $("b-sag-ad").textContent = t("yan.sagB"); $("t-sol").textContent = "◀ " + t("yan.solB"); $("t-sag").textContent = t("yan.sagB") + " ▶";
    $("b-sol").setAttribute("aria-label", t("ar.solTus")); $("b-sag").setAttribute("aria-label", t("ar.sagTus")); $("b-hizli").setAttribute("aria-label", t("yan.hizli"));
    $("fitil").setAttribute("aria-label", t("ar.fitil")); $("cevir-ad").textContent = t("oyun.cevir"); $("b-demo-atla").textContent = t("demo.atla");
    cv.setAttribute("aria-label", t("ar.sahne"));
    baslikGuncelle(); tusGorunum(); hudGuncelle();
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (meta && faz !== "menu") b = meta.mod === "gunluk" ? t("oyun.gunEtiket") : meta.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : meta.mod === "demo" ? t("demo.baslik") : t("bolumAd", { n: meta.no });
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = "";
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; }
  }
  const hudSon = {};
  function yaz(id, v) { if (hudSon[id] !== v) { hudSon[id] = v; $(id).textContent = v; } }
  function hudGuncelle() {
    const kd = kademe();
    $("h-puan").classList.toggle("sakli", !kd.puan); $("h-carpan").classList.toggle("sakli", !kd.carpan); $("fitil").classList.toggle("sakli", !kd.carpan);
    $("b-goz").classList.toggle("gizli", !(K && TTM.gizliMi(K)));
    if (!K) return;
    $("b-goz").disabled = K.goz <= 0;
    yaz("v-puan", String(Math.round(V.puanG)));
    if (K.sonsuz) yaz("v-yuk", String(K.dalga + 1)); else yaz("v-yuk", t("yukNo", { a: Math.max(0, K.faz === "hazir" ? 0 : K.i + 1), b: K.dizi.length }));
    yaz("v-tam", K.sonsuz || !K.plan.hedef ? String(K.tam) : K.tam + "/" + K.plan.hedef);
    yaz("v-carpan", "×" + Math.max(1, Math.min(PR.CARPAN_UST, K.zincir)));
    $("h-carpan").classList.toggle("sicak", K.zincir >= 2);
    const f = $("fitil"), pen = TTM.PENCERE(K.zincir || 1), yanik = K.zincir >= 1 ? Math.max(0, Math.ceil(pen - K.bos - 1e-9)) : 0;
    [...f.children].forEach((i, n) => { i.classList.toggle("yanik", n < yanik); i.classList.toggle("yok", n >= pen); });
    f.classList.toggle("son", yanik === 1); f.setAttribute("aria-valuenow", String(yanik)); f.setAttribute("aria-valuemax", String(pen));
  }
  function zipla(id) { if (azHareket()) return; const e = $(id); e.classList.remove("zipla"); void e.offsetWidth; e.classList.add("zipla"); }
  // Tur görevi (yalnız macera bölümlerinde, misafir değilse): tur başı afişinde ve duraklat panelinde görünür.
  function gorevSatiri() { return K && K.plan && K.plan.gorev && meta && meta.mod === "bolum" && !meta.misafir ? "◌ " + t("gorev.baslik") + ayrac() + t("gorev." + K.plan.gorev) : ""; }
  function afis(m, sinif) {
    const a = $("afis"); a.className = ""; a.textContent = m; void a.offsetWidth; a.className = "goster " + (sinif || ""); a.setAttribute("aria-hidden", "true");
  }
  function durumYaz(m) { const d = $("durum"); d.textContent = m; clearTimeout(durumT); durumT = setTimeout(() => { d.textContent = ""; }, 1500); }
  function ipucuYaz(m, sn) {
    const e = $("ipucu"); e.textContent = m; e.classList.remove("gizli"); clearTimeout(balonZ);
    if (V.Y) e.style.top = Math.round(V.Y.serit.y + V.Y.serit.h * .46) + "px";   // yük şeridinin orta-alt kısmı: kefeleri ve düşen yükün başlangıcını örtmez
    if (sn) balonZ = setTimeout(() => e.classList.add("gizli"), sn * 1000);
  }
  function ipucuGizle() { clearTimeout(balonZ); $("ipucu").classList.add("gizli"); }
  function balon(id) {
    if (!meta || meta.mod !== "bolum" || meta.misafir || S.gorulen[id]) return false;
    S.gorulen[id] = 1; kaydet(); ipucuYaz(t("balon." + id), 4); return true;
  }
  function durumMetni() {
    if (!K) return "";
    if (TTM.gizliMi(K)) return t("hud.fark") + ": ?";
    return K.d === 0 ? t("ar.durumDenge") : t(K.d > 0 ? "ar.durumSol" : "ar.durumSag", { n: Math.abs(K.d) });
  }

  // ---------- tuş görünümü ----------
  function tusGorunum() {
    const tam = S.ay.tus === 1 || renkKoru() || (window.matchMedia && matchMedia("(pointer: fine)").matches) || klavyeGorul;
    kok.classList.toggle("tt-tus", !!tam); kok.classList.toggle("tt-klavye", klavyeGorul); setTimeout(boyutla, 0);
  }

  // ---------- paneller ----------
  function panel(html, odak, sinif) {
    if (!panelAcik()) oncekiOdak = document.activeElement;
    katman.classList.add("acik"); katman.classList.toggle("seffaf", sinif === "seffaf");
    katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>";
    const p = katman.firstChild, b = p.querySelector("h1, h2"); if (b) { if (!b.id) b.id = "p-baslik"; p.setAttribute("aria-labelledby", b.id); }
    const f = (odak && p.querySelector(odak)) || p.querySelector("button, a[href]"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    p.scrollTop = 0; return p;
  }
  function panelKapat() {
    katman.classList.remove("acik", "seffaf"); katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus && o !== document.body) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }
  function ekranDuzeni() {
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu); document.body.classList.toggle("oyunda", !menu); cevirDenetle();
    $("b-dur").style.visibility = menu || faz === "sonuc" || faz === "demo" || faz === "bitis" ? "hidden" : "visible";
    $("demo-cubuk").classList.toggle("gizli", faz !== "demo");
    $("altyazi").classList.toggle("gizli", faz !== "demo");
    baslikGuncelle();
  }

  // ---------- menü ----------
  const bugunAnahtar = () => { try { if (typeof Cekicilik !== "undefined") return Cekicilik.bugun(); } catch (e) {} const d = new Date(), z = n => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  function gunSatiri() {
    const b = bugunAnahtar(), g = S.gun[b];
    if (g && g.yildiz > 0) return t("menu.gunlukBitti", { a: g.tam, b: g.eniyi });
    try { if (typeof Cekicilik !== "undefined" && Cekicilik.gunlukSonuc(b)) return t("menu.gunlukBittiKisa"); } catch (e) {}
    return t("menu.gunlukAlt");
  }
  function menuAc() {
    stopDemo(); $("durum").textContent = ""; faz = "menu"; K = null; meta = null; ipucuGizle(); ic("bekle", false); ekranDuzeni();
    let yil = 0, bit = 0, kus = 0, ac = Object.keys(S.y).length;
    for (const k in S.y) yil += S.y[k]; for (const k in S.bit) bit++; for (const k in S.kus) kus++;
    const ilk = S.max <= 1 && !ac, o = [t("menu.ilerleme", { a: ac, b: TTM.TOPLAM_BOLUM }), t("menu.damgalar", { a: yil + "/" + TTM.TOPLAM_BOLUM * 3, b: bit + "/" + TTM.TOPLAM_BOLUM, k: kus + "/" + TTM.TOPLAM_BOLUM })];
    if (S.rekor) o.push(t("menu.rekor", { n: S.rekor }));
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>▶ ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      '<button class="dugme ikinci" data-a="gunluk" type="button"><span class="ic"><span>📅 ' + esc(t("menu.gunluk")) + "</span><small>" + esc(gunSatiri()) + "</small></span></button>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="sonsuz" type="button"><span class="ic"><span>♾️ ' + esc(t("menu.sonsuz")) + "</span><small>" + esc(t("menu.sonsuzAlt")) + "</small></span></button>" +
      '<button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button></div>" +
      '<div class="ck-satir" id="ck-yer"></div><p class="alt ozet">' + o.map(esc).join(" · ") + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer")); hudGuncelle(); uyandir();
  }

  // ---------- ayarlar ----------
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v) => '<div class="satir"><span>' + esc(ad) + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === TTDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === TTDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    const hizlar = [[100, "hizTam"], [75, "hiz75"], [60, "hiz60"]].map(([h, ad]) => '<button class="dugme ikinci kucuk' + (S.ay.hiz === h ? " secili" : "") + '" data-a="hiz" data-v="' + h + '" type="button">' + esc(t("ay." + ad)) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("tus", t("ay.tus"), S.ay.tus) +
      '<h2 class="k">' + esc(t("ay.hiz")) + '</h2><div class="sira2" style="grid-template-columns:repeat(3,1fr)">' + hizlar + '</div><p class="not">' + esc(t("ay.hizNot")) + "</p>" +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><p class="not">' + esc(t("ay.tuslar")) + '</p><button class="dugme yapis" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button>", '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else if (ad === "renkKoru" || ad === "buyukYazi") { tusGorunum(); V.Yk = ""; }
    uyandir();
  }

  // ---------- koşu kurma ----------
  function mekanikler(plan) {
    const l = [];
    for (const id of ["iri", "balon", "ikiz"]) if (plan.dizi.some(y => y.tip === id)) l.push(id);
    if (plan.onizleme === 1) l.push("tek"); if (plan.gizli) l.push("gizli");
    return l;
  }
  const gorulduMu = (m, id) => (m && m.mod === "bolum" && !m.misafir ? !!S.gorulen.yeni[id] : !!oturumGorulen[id]);
  function isaretle(m, id) { if (m && m.mod === "bolum" && !m.misafir) { S.gorulen.yeni[id] = 1; kaydet(); } else oturumGorulen[id] = 1; }

  function basla(ayar) {
    ayar = ayar || {}; stopDemo(); clearTimeout(bitisZ); ipucuGizle(); audio();
    const mod = ayar.mod || "bolum"; let plan = ayar.plan;
    const m = { mod, no: ayar.no || 0, misafir: !!ayar.misafir, gecmis: !!ayar.gecmis, gunluk: ayar.gunluk || null, ayar: { mod, no: ayar.no, misafir: ayar.misafir, gecmis: ayar.gecmis, gunluk: ayar.gunluk, tohum: ayar.tohum }, sonsuz: null, iriGor: {}, rekorOnce: 0, dalgaYeni: {} };
    if (!plan) {
      if (mod === "bolum") plan = TTM.uret(m.no);
      else if (mod === "gunluk") plan = TTM.gunlukUret(ayar.tohum >>> 0, ayar.no || 1);
      else { m.tohum = (ayar.tohum != null ? ayar.tohum : (Date.now() ^ (Math.random() * 4294967296)) >>> 0) >>> 0; m.dusme0 = TTM.profil(Math.max(1, S.max)).dusme; m.mx = Math.max(1, S.max); m.dalga = 0; plan = TTM.sonsuzParca(m.tohum, 0, m.dusme0, m.mx); }
    }
    if (mod === "sonsuz" && ayar.tohum == null && !m.tohum) m.tohum = 1;
    m.plan = plan; m.no = plan.no || m.no; meta = m; ic("bekle", true);
    const liste = mod === "sonsuz" ? [] : mekanikler(plan).filter(id => !gorulduMu(m, id));
    const baslat = () => {
      const lis = liste.slice();
      const sirayla = () => { if (!lis.length) { kosuKur(ayar); return; } tanitPaneli(lis.shift(), sirayla); };
      sirayla();
    };
    faz = "tanit"; panelKapat(); ekranDuzeni(); guncelleMetinler();
    if (ayar.baglantiYeni && !S.gorulen.ogr && window.TTOG) window.TTOG.nasil(0, () => { S.gorulen.ogr = 1; kaydet(); baslat(); }, { kisa: true });
    else baslat();
  }
  function tanitPaneli(id, devam) {
    isaretle(meta, id); tanitBekle = devam;
    panel('<h2>💡 ' + esc(t("yeni." + id).split(/[:!：！]/)[0]) + '</h2><canvas class="fig" id="tn-fig" aria-hidden="true"></canvas><p>' + esc(t("yeni." + id)) + '</p><button class="dugme" data-a="anladim" type="button">' + esc(t("yeni.anladim")) + "</button>", '[data-a="anladim"]');
    if (window.TTOG) window.TTOG.figur($("tn-fig"), id);
  }
  function kosuKur(ayar) {
    const plan = meta.plan, hiz = S.ay.hiz;
    const egitim = meta.mod === "bolum" && meta.no === 1 && !meta.misafir && S.gorulen.b1 === 0;
    K = TTM.kosuYeni(plan, { hiz, tekrar: !!ayar.tekrar, egitim, onceki: ayar.onceki || null, isaret: ayar.isaret == null ? -1 : ayar.isaret });
    V.puanG = 0; V.aci = V.aciH = 0; V.sacilan = []; V.parca = []; V.halka = []; V.kizar = V.parlak = V.tamIsik = V.altin = V.sars = V.zip = 0; V.parmak = null;
    V.ky.sol.x = V.ky.sol.v = V.ky.sag.x = V.ky.sag.v = 0; V.vurgu = 0; V.kilitYan = 0; V.gicT = V.tehT = 0;
    meta.say = { iriTur: plan.dizi.some(y => y.tip === "iri"), balonTur: plan.dizi.some(y => y.tip === "balon"), gizliTur: !!plan.gizli };
    meta.t0 = performance.now(); meta.gec = 0;
    panelKapat(); faz = "oyun"; ekranDuzeni(); guncelleMetinler(); V.Yk = ""; kok.classList.remove("tt-oyunbitti");
    cv.focus({ preventScroll: true });
    if (document.hidden) { duraklat(); return; }
    if (meta.mod === "bolum" && meta.no === 3 && !meta.misafir && !S.gorulen.b7) { S.gorulen.b7 = 1; kaydet(); ipucuYaz(t("balon.b7"), 4); V.rafVurgu = 4; }
    if (meta.mod === "bolum" && !meta.misafir) {
      if (meta.no === 4 && !S.gorulen.hz && S.gorulen.b7) balon("hz");
      else if (meta.no === 6 && !S.gorulen.ok) balon("ok");
    }
    sonSan = performance.now(); uyandir();
    if (yatayMi()) duraklat();
  }
  function bolumAc(no, o) {
    o = o || {}; const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > TTM.TOPLAM_BOLUM) return;
    ic("kapat"); audio();
    const yeni = !S.gorulen.ogr && o.kaynak === "baglanti";
    if (n > S.max) { if (o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true, baglantiYeni: yeni }); else basla({ mod: "bolum", no: Math.min(S.max, TTM.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n, baglantiYeni: yeni });
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    basla({ mod: "gunluk", no: b.no, tohum: b.tohum >>> 0, gunluk: b.anahtar, gecmis: !!b.gecmis, baglantiYeni: !S.gorulen.ogr });
  }
  const sonsuzBaslat = () => basla({ mod: "sonsuz" });

  // ---------- giriş ----------
  function komut(yan) {
    if (!K || (faz !== "oyun" && faz !== "demo")) return;
    if (faz === "demo") return;
    audio(); const o = yan === "hizli" ? TTM.hizliBirak(K) : yan === "goz" ? TTM.gozAt(K) : TTM.yonVer(K, yan);
    olayIsle(o); uyandir();
  }
  function yanKonum(x, el) { const r = el.getBoundingClientRect(); return x < r.left + r.width / 2 ? 1 : -1; }
  alan.addEventListener("pointerdown", e => {
    if (e.target.closest("#katman, #demo-cubuk, #cevir")) return;
    if (faz === "bitis") { e.preventDefault(); if (bitisT >= 550 || azHareket()) sonucuGoster(); return; }
    if (faz !== "oyun" || panelAcik()) return;
    e.preventDefault(); komut(yanKonum(e.clientX, alan));
  });
  $("tuslar").addEventListener("pointerdown", e => {
    const b = e.target.closest("button");
    if (faz !== "oyun" || panelAcik()) return;
    e.preventDefault();
    if (b) komut(b.id === "b-sol" ? 1 : b.id === "b-sag" ? -1 : "hizli"); else komut(yanKonum(e.clientX, $("tuslar")));
  });
  let sonKlavye = -1e9;
  $("tuslar").addEventListener("click", e => {   // klavye/ekran okuyucu etkinleştirmesi (gerçek dokunuş pointerdown ile zaten işlendi)
    const b = e.target.closest("button");
    if (e.detail !== 0 || !b || performance.now() - sonKlavye < 400 || faz !== "oyun" || panelAcik()) return;
    komut(b.id === "b-sol" ? 1 : b.id === "b-sag" ? -1 : "hizli");
  });
  alan.addEventListener("contextmenu", e => e.preventDefault()); $("tuslar").addEventListener("contextmenu", e => e.preventDefault());
  $("b-goz").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); komut("goz"); });
  $("b-goz").addEventListener("click", e => { if (e.detail === 0) komut("goz"); });
  $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
  $("b-demo-atla").addEventListener("click", () => { audio(); if (window.TTOG) window.TTOG.demoAtla(); });

  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (!klavyeGorul && ["ArrowLeft", "ArrowRight", "ArrowDown", " ", "a", "d", "s", "A", "D", "S"].indexOf(k) >= 0) { klavyeGorul = true; tusGorunum(); }
    if (panelAcik()) { if (k === "Tab") odakTuzagi(e); return; }
    if (document.querySelector(".ck-kok")) return;
    if (faz === "bitis") { if (bitisT >= 550 || azHareket()) sonucuGoster(); e.preventDefault(); return; }
    if (faz === "dur" && (k === "p" || k === "P" || k === "Escape")) { devamEt(); return; }
    if (faz !== "oyun") return;
    sonKlavye = performance.now();
    if (k === "ArrowLeft" || k === "a" || k === "A") { komut(1); e.preventDefault(); }
    else if (k === "ArrowRight" || k === "d" || k === "D") { komut(-1); e.preventDefault(); }
    else if (k === "ArrowDown" || k === "s" || k === "S" || k === " ") { komut("hizli"); e.preventDefault(); }
    else if (k === "g" || k === "G") { komut("goz"); e.preventDefault(); }
    else if (k === "p" || k === "P" || k === "Escape") { duraklat(); e.preventDefault(); }
    else if (k === "r" || k === "R") { yeniden(); e.preventDefault(); }
    if (e.target && e.target.tagName === "BUTTON" && (k === " " || k === "Enter")) { if (k === "Enter" && e.target.closest("#tuslar")) komut(e.target.id === "b-sol" ? 1 : e.target.id === "b-sag" ? -1 : "hizli"); e.preventDefault(); }
  });
  katman.addEventListener("keydown", e => {
    if (e.key === "Tab") odakTuzagi(e);
    else if ((e.key === "r" || e.key === "R") && faz === "sonuc") { e.preventDefault(); tekrarKos(); }
    else if (e.key === "Escape" && faz === "dur") { devamEt(); e.stopPropagation(); }
    else if (e.key === "Escape" && faz === "menu" && katman.querySelector('[data-a="menuyeDon"]')) { menuAc(); e.stopPropagation(); }
  });
  document.addEventListener("pointerdown", () => { if (klavyeGorul && !(window.matchMedia && matchMedia("(pointer: fine)").matches)) { klavyeGorul = false; tusGorunum(); } }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun" || faz === "sayim") duraklat(); Ses.askiya(); } });
  window.addEventListener("blur", () => { if (faz === "oyun" || faz === "sayim") duraklat(); });

  // ---------- duraklat ----------
  function duraklat() {
    if ((faz !== "oyun" && faz !== "sayim") || !K) return;
    faz = "dur"; Ses.askiya(); ipucuGizle();
    panel("<h2>" + esc(t("duraklat.baslik")) + "</h2>" + (gorevSatiri() ? '<div class="gorev">' + esc(gorevSatiri()) + "</div>" : "") + '<button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + '</button><button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + '</button><button class="dugme ikinci" data-a="kosuMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
    uyandir();
  }
  function devamEt() {
    if (faz !== "dur") return;
    if (yatayMi()) { cevirDenetle(); return; }   // yatayken örtü "telefonu dik çevir" der; dik çevrilince Devam çalışır
    panelKapat(); faz = "sayim"; sayimT = 1500; Ses.baslat(); V.sayimSon = 0; cv.focus({ preventScroll: true }); uyandir();
  }
  function yeniden() { if (!meta) return; const a = Object.assign({}, meta.ayar, { plan: meta.mod === "sonsuz" ? null : meta.plan, tekrar: true }); if (K && K.secimler.length && meta.mod !== "sonsuz") a.onceki = K.secimler.slice(); basla(a); }
  function kosudanCik() { ic("bekle", false); K = null; menuAc(); }

  // ---------- olaylar ----------
  function tamAnim(yanlar) {
    if (azHareket()) return;
    const Y = V.Y; if (!Y) return;
    for (const yan of [1, -1]) {
      const a = V.aci * Math.PI / 180, x = Y.pivot.x - yan * Math.cos(a) * Y.L, y = Y.pivot.y + yan * Math.sin(a) * Y.L + Y.ip;
      for (let i = 0; i < 9; i++) V.parca.push({ x: x + (Math.random() - .5) * 40, y: y - 6, vx: (Math.random() - .5) * 60, vy: -80 - Math.random() * 120, a: 1, r: 2 + Math.random() * 2.5, renk: ["#ffe27a", "#5ad67d", "#fff6dc"][i % 3], g: 60 });
    }
  }
  function olayIsle(ol) {
    if (!ol || !ol.length) return;
    for (const o of ol) {
      switch (o.tur) {
        case "hedef": if (meta.mod === "bolum" || meta.mod === "gunluk") afis(t("oyun.hedef", { n: o.n }) + (gorevSatiri() ? "\n" + gorevSatiri() : ""), "kucuk"); break;
        case "dogdu": {
          V.yan = o.yan; durumYaz(t("ar.dusen", { deger: TTM.yukMetin(K.yuk), yan: yanAd(K.yan) }));
          if (K.sonBolgeSay) ses("sonTik");
          const P = TTM.onizlemeSay(K), gir = K.dizi[K.i + P];
          if (gir && gir.tip === "iri") { ses("iriUyari"); meta.iriGor[K.i + P] = 1; V.rafVurgu = 2.5; }
          if (K.i === K.dizi.length - 1 && !K.sonsuz && meta.mod !== "demo") afis(t("oyun.sonYuk"), "kucuk");
          if (K.sonsuz && K.i >= K.dizi.length - 3) { meta.dalga = (meta.dalga || 0) + 1; TTM.planEkle(K, TTM.sonsuzParca(meta.tohum, meta.dalga, meta.dusme0, meta.mx)); }
          break;
        }
        case "yon": ses("yon", o.yan); titre(8); V.vurgu = 1; V.yan = o.yan; break;
        case "onay": ses("onay"); break;
        case "onKarar": ses("onay"); break;
        case "hizli": ses("hizli"); titre(8); break;
        case "gec": ses("gec"); V.kilitYan = 1; meta.gec++; if (!(K && K.hizli)) balon("b4"); break;
        case "kilit": ses("kilit"); V.kilitYan = .6; break;
        case "kondu": {
          const y = K.sonKoy; ses("kon", y ? y.e : 3); titre(12); V.ky[o.yan > 0 ? "sol" : "sag"].x = azHareket() ? 0 : 6; V.sikis = 1; durumYaz(durumMetni());
          if (K.sonsuz) V.sikis = 1;
          break;
        }
        case "kilPayi": ses("kilPayi"); afis(t("oyun.kilPayi"), "kucuk"); titre(30); balon("b3"); if (!S.gorulen.yay) { S.gorulen.yay = 1; kaydet(); } break;
        case "donus": ses("donus"); afis(t("oyun.donus"), "altin"); break;
        case "tam": {
          ses("tam", o.carpan); if (o.carpan >= 5) ses("tam5"); titre([20, 30, 40]);
          afis((o.carpan > 1 ? t("oyun.tamX", { n: o.carpan }) : t("oyun.tam")) + "\n+" + o.puan, "iyi c" + Math.min(5, o.carpan)); V.tamIsik = 1; V.parlak = 1; V.zip = 1; zipla("h-carpan"); zipla("h-puan"); zipla("h-tam");
          if (o.carpan >= 3 && !azHareket()) { V.halka.push({ r: 10, a: 1 }); if (o.carpan >= 5) V.altin = 1; }
          tamAnim(); balon("b2"); if (o.zincir >= 2) { balon("b6"); if (S.gorulen.zincir !== 1) { S.gorulen.zincir = 1; kaydet(); } }
          durumYaz(t("oyun.tam")); break;
        }
        case "zincirBitti": afis(t("oyun.zincirBitti"), "kucuk kotu"); break;
        case "sonBolge": K.sonBolgeSay = 1; afis(t("oyun.sonBolge", { n: o.kalan }), "kucuk"); break;
        case "gozAt": ses("onay"); break;
        case "daraldi": ses("daraldi"); afis(t("oyun.daraldi", { n: o.sinir }), "kucuk kotu"); V.Yk = ""; break;
        case "genisledi": ses("genisledi"); afis(t("oyun.genisledi", { n: o.sinir }), "kucuk iyi"); V.Yk = ""; break;
        case "dalga": if (o.n > 1) { afis(t("oyun.dalga", { n: o.n }), "altin"); if (!azHareket()) V.halka.push({ r: 10, a: 1 }); }
          if (K.sonsuz) { const p = meta.dalgaPlan && meta.dalgaPlan[o.n - 1]; void p; }
          break;
        case "devrildi": ses("devril"); titre([80, 50, 120]); sacil(); V.sars = azHareket() ? 0 : 5; break;
        case "bitti": bitisIsle(); break;
      }
    }
    hudGuncelle();
  }
  function sacil() {
    if (azHareket()) return;
    const Y = V.Y; if (!Y) return;
    [1, -1].forEach(yan => {
      const l = yan > 0 ? K.sol : K.sag, a = V.aci * Math.PI / 180;
      const x0 = Y.pivot.x - yan * Math.cos(a) * Y.L, y0 = Y.pivot.y + yan * Math.sin(a) * Y.L + Y.ip;
      l.slice(-6).forEach(it => V.sacilan.push({ yuk: it.yuk, yan, x: x0 + (Math.random() - .5) * 30, y: y0 - 10, vx: (Math.random() - .5) * 200 - yan * 60, vy: -120 - Math.random() * 120, rot: 0, vr: (Math.random() - .5) * 8, a: 1 }));
    });
  }

  // ---------- tur sonu ----------
  function otopsiSatiri(R, plan) {
    if (!R) return "";
    if (R.tur === "devrilme") {
      if (R.gec) return t("sonuc.otopsiGec", { deger: R.deger });
      if (R.digerYanKurtarir) return t("sonuc.otopsiDiger", { deger: R.deger, yan: yanAd(-R.yan), n: R.digerFark });
      if (R.hataAdim >= 0) return t("sonuc.otopsiAsil", { k: R.hataAdim + 1, deger: R.hataDeger, yan: yanAd(R.hataDogruYan) });
      return "";
    }
    if (R.tur === "kacan") return t("sonuc.otopsiKacan", { k: R.kacanAdim + 1, deger: R.kacanDeger, yan: yanAd(R.kacanDogruYan) });
    return "";
  }
  function bitisIsle() {
    if (faz === "bitis" || faz === "sonuc") return;
    const o = TTM.ozet(K), plan = meta.plan, mod = meta.mod;
    if (mod === "demo") { faz = "demo"; if (demoBitisCb) demoBitisCb(o); return; }
    faz = "bitis"; bitisT = 0; ekranDuzeni(); ipucuGizle();
    const yaz = !meta.misafir, devrildi = o.sebep === "devrildi", basari = o.basari;
    const R = TTM.otopsi(plan, K.secimler, { gecI: K.gecI, mod, son: K.sonKoy, izler: K.izler });
    let isaret = -1; if (mod !== "sonsuz") isaret = R.kacanAdim >= 0 ? R.kacanAdim : R.hataAdim >= 0 ? R.hataAdim : -1;
    const sn = Math.round(o.sureMs / 1000);
    const sonuc = { o, R, isaret, yeniRekor: false, bolumRekor: false, oncePuan: 0, ilk: !S.gorulen.sonuc, yildizKazan: false, gorevYeni: false };
    meta.sonuc = sonuc; meta.isaret = isaret;
    if (yaz) {
      if (mod === "bolum") {
        const no = meta.no; sonuc.oncePuan = S.puan[no] || 0;
        if (basari) {
          S.y[no] = Math.max(S.y[no] || 0, o.yildiz); if (no === S.max) S.max = Math.min(TTM.TOPLAM_BOLUM, no + 1); if (no >= TTM.TOPLAM_BOLUM) S.bitti100 = true;
          if (o.puan > sonuc.oncePuan) { S.puan[no] = Math.min(1e7, o.puan); sonuc.bolumRekor = sonuc.oncePuan > 0; }
          S.enTam[no] = Math.max(S.enTam[no] || 0, o.tam);
          if (o.sonTam) S.bit[no] = 1; if (o.kusursuz) S.kus[no] = 1;
          if (o.gorevTamam && !S.gor[no]) { S.gor[no] = 1; S.ekY = Math.min(100000, S.ekY + 1); sonuc.gorevYeni = true; }
        }
        if (no === 1) { S.gorulen.b1 = 1; S.gorulen.ogr = 1; }
      } else if (mod === "gunluk") {
        const g = S.gun[meta.gunluk] || { deneme: 0, tam: 0, eniyi: 0, puan: 0, yildiz: 0 };
        g.deneme++; g.eniyi = plan.eniyi || 0; g.tam = Math.max(g.tam, o.tam); g.puan = Math.max(g.puan, o.puan); g.yildiz = Math.max(g.yildiz, o.yildiz);
        if (!g.ilk) g.ilk = { tam: o.tam, yildiz: o.yildiz, serit: String(o.serit).slice(0, 40) };
        S.gun[meta.gunluk] = g; S.gorulen.ogr = 1;
      } else if (mod === "sonsuz") {
        sonuc.yeniRekor = o.puan > S.rekor; if (sonuc.yeniRekor) S.rekor = Math.min(1e9, o.puan); S.enDalga = Math.max(S.enDalga, o.dalga);
      }
      S.enZincir = Math.max(S.enZincir, o.enZincir);
      S.ist.tur++; if (devrildi) S.ist.devrilme++; S.ist.tam += o.tam; S.ist.yuk += o.konan; S.ist.kilPayi += o.kilPayi; if (o.sonTam) S.ist.sonTam++; if (o.kusursuz && basari) S.ist.kusursuz++;
      const sayIri = Object.keys(meta.iriGor).length; if (sayIri) S.gorulen.iriIpucu = Math.min(3, S.gorulen.iriIpucu + sayIri);
      kaydet();
      // çekirdek olayları (önce oyun kendi kaydını yazdı)
      if (o.tam) ic("ol", "tam", { miktar: o.tam }); if (o.kilPayi) ic("ol", "kilPayi", { miktar: o.kilPayi }); if (o.sonTam) ic("ol", "sonTam", {}); if (o.kusursuz && basari) ic("ol", "kusursuz", {});
      if (basari) { if (meta.say.iriTur) ic("ol", "iriTur", {}); if (meta.say.balonTur) ic("ol", "balonTur", {}); if (meta.say.gizliTur) ic("ol", "gizliTur", {}); }
    }
    if (mod === "bolum" && basari) ic("ol", "bolumBitti", { no: meta.no, yildiz: o.yildiz, ipucu: 0, hamle: 0, sure: sn, misafir: meta.misafir || undefined });
    else if (mod === "gunluk" && basari) ic("ol", "bolumBitti", { no: 0, yildiz: o.yildiz, ipucu: 0, hamle: 0, sure: sn, gunluk: meta.gunluk });
    else if (mod === "sonsuz") ic("ol", "oyun", {});
    else if (!basari) ic("ol", "tekrar", {});
    if (yaz && basari && mod !== "sonsuz") kartTetik(plan);
    ic("yenile");
    if (devrildi) { /* ses/titreşim devrildi olayında */ } else { ses(o.sonTam ? "mukemmel" : "bitis"); titre(40); konfeti(); V.altin = o.sonTam ? 1 : 0; }
    bitisZ = setTimeout(sonucuGoster, azHareket() ? 250 : devrildi ? 1500 : 900);
    uyandir();
  }
  function konfeti() {
    if (azHareket() || !V.Y) return;
    for (let i = 0; i < 40; i++) V.parca.push({ x: V.Y.pivot.x + (Math.random() - .5) * V.W * .5, y: V.Y.serit.y + 10, vx: (Math.random() - .5) * 120, vy: 30 + Math.random() * 120, a: 1, r: 2.5 + Math.random() * 2, renk: ["#ffd34d", "#5ad67d", "#4aa8ff", "#ff8a4a", "#e8598b"][i % 5], g: 120 });
  }
  function kartTetik(plan) {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {};
      const sira = []; if (meta.mod === "bolum" && meta.no === 4) sira.push("denge"); if (meta.mod === "bolum" && meta.no === 5) sira.push("fark");
      mekanikler(plan).forEach(m => sira.push(m));
      const id = sira.find(x => !gor[x]); if (id) ic("ol", "mekanik", { id });
    } catch (e) {}
  }
  function sonucuGoster() {
    if (faz !== "bitis") return;
    clearTimeout(bitisZ); faz = "sonuc"; ekranDuzeni(); V.sacilan = []; if (V.sars) V.sars = 0; if (K) { V.puanG = K.puan; hudGuncelle(); }
    const s = meta.sonuc, o = s.o, plan = meta.plan, mod = meta.mod, basari = o.basari, devrildi = o.sebep === "devrildi", H = [];
    let baslik, sinif = basari ? "iyi" : "kotu";
    if (mod === "sonsuz") baslik = t("sonuc.sonsuzBitti");
    else if (devrildi) { const kalan = K.dizi.length - K.secimler.length; baslik = Math.abs(K.d) - K.sinir === 1 ? t("sonuc.birFark") : kalan <= 3 && kalan > 0 ? t("sonuc.sonKalan", { n: kalan }) : t("sonuc.devrildi"); }
    else if (!basari) baslik = t("sonuc.hedefKaldi", { n: o.hedef - o.tam });
    else baslik = mod === "gunluk" ? t("sonuc.gunTamam") : o.sonTam ? t("sonuc.mukemmel") : t("sonuc.bolumTamam");
    H.push('<h2 class="' + sinif + '">' + esc(baslik) + "</h2>");
    if (mod !== "sonsuz") {
      const y = o.yildiz, no = meta.no;
      H.push('<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + y + "/3") + '">' + [0, 1, 2].map(i => '<i class="' + (i < y ? "ac" : "") + '">★</i>').join("") +
        (mod === "bolum" ? '<span class="damga" aria-hidden="true">' + (o.sonTam ? "🏁" : "") + (o.kusursuz ? "👑" : "") + "</span>" : "") + "</div>");
      H.push('<p>' + esc(t("sonuc.tam") + ayrac()) + "<b>" + esc(t("sonuc.tamEniyi", { a: o.tam, b: o.eniyi })) + '</b></p><p class="not">' + esc(t("sonuc.eniyiNot")) + "</p>");
      if (o.kusursuz) H.push('<p class="iyi">' + esc(t("sonuc.kusursuz")) + "</p>");
      if (basari && o.yildiz < 3) { const yk = TTM.yildizaKalan(o.yildiz, o.tam, o.eniyi); H.push('<p class="alt kalan">' + esc(t("sonuc.yildizaKalan", yk)) + "</p>"); }
      const ser = String(o.serit);
      H.push('<div class="serit" role="img" aria-label="' + esc(t("sonuc.yuk") + ": " + o.konan) + '">' + ser.split("").map((c, i) => '<i class="' + c + (i === s.isaret ? " isaret" : "") + '"></i>').join("") + "</div>");
    } else {
      H.push('<p>' + esc(t("sonuc.dalga") + ayrac()) + "<b>" + o.dalga + "</b></p>");
      if (!meta.misafir && !s.yeniRekor && S.rekor > 0) H.push('<p class="alt kalan">' + esc(t("sonuc.enIyi", { a: S.rekor, b: Math.max(0, S.rekor - o.puan) })) + "</p>");
      if (!meta.misafir && S.enDalga > 0) H.push('<p class="alt">' + esc(t("sonuc.enIyiDalga", { n: S.enDalga })) + "</p>");
    }
    const ot = otopsiSatiri(s.R, plan); if (ot) H.push('<p class="otopsi">' + esc(ot) + "</p>");
    if (devrildi && TTM.gizliMi(K) && s.R.izSon.length) H.push('<p class="alt">' + esc(t("sonuc.farkIzi", { iz: s.R.izSon.map(Math.abs).join(" → ") })) + "</p>");
    const li = [[t("sonuc.puan"), o.puan], [t("sonuc.zincirEn"), "×" + Math.max(1, o.enZincir)], [t("sonuc.kilPayi"), o.kilPayi], [t("sonuc.yuk"), o.konan]];
    if (mod === "sonsuz") li.push([t("sonuc.tam"), o.tam]);
    H.push('<ul class="liste">' + li.map(a => "<li><span>" + esc(a[0]) + "</span><b>" + esc(a[1]) + "</b></li>").join("") + "</ul>");
    if (mod === "bolum" && !meta.misafir && basari) { const mx = Math.max(o.puan, s.oncePuan, 1); if (s.oncePuan) H.push('<div class="cubuk" aria-hidden="true"><b style="width:' + Math.round(100 * o.puan / mx) + '%"></b>' + (s.oncePuan ? '<u style="left:' + Math.round(100 * s.oncePuan / mx) + '%"></u>' : "") + "</div>"); if (s.oncePuan && !s.bolumRekor) H.push('<p class="alt">' + esc(t("sonuc.oncekiEn", { n: s.oncePuan })) + "</p>"); if (s.bolumRekor) H.push('<div class="rekor">' + esc(t("sonuc.bolumRekor")) + "</div>"); }
    if (s.yeniRekor) H.push('<div class="rekor">' + esc(t("sonuc.yeniRekor")) + "</div>");
    if (plan.gorev && mod === "bolum" && !meta.misafir) H.push('<div class="gorev ' + (o.gorevTamam ? "ok" : "") + '">' + (o.gorevTamam ? "✓ " : "◌ ") + esc(t("gorev." + plan.gorev)) + (basari ? " — " + esc(t(o.gorevTamam ? "gorev.tamam" : "gorev.olmadi").replace(/\s+(\+\d+)\s+⭐/, "\u00a0$1\u00a0⭐")) : "") + "</div>");
    if (s.ilk && !meta.misafir) { H.push('<p class="alt">' + esc(t("sonuc.ilkYildiz")) + "</p>"); S.gorulen.sonuc = 1; kaydet(); }   // tek satır: günlük bulmaca duyurusu menüde zaten görünür
    // düğmeler
    const d = (a, m, ik) => '<button class="dugme' + (ik ? " ikinci" : "") + '" data-a="' + a + '" type="button">' + esc(m) + "</button>";
    const paylasim = '<button class="dugme ikinci kucuk" data-a="paylas" type="button" aria-label="' + esc(t("sonuc.paylas")) + '">📤 ' + esc(t(mod === "gunluk" ? "sonuc.paylas" : "sonuc.gonder")) + "</button>";
    const sonrakiVar = mod === "bolum" && !meta.misafir && meta.no < TTM.TOPLAM_BOLUM;
    if (mod === "sonsuz") H.push(d("tekrarKos", "↻ " + t("sonuc.yenidenOyna")));
    else if (mod === "gunluk") H.push(d("tekrarKos", "↻ " + t("sonuc.yenidenOyna")), paylasim);
    else if (!basari) H.push(d("tekrarKos", "↻ " + t("sonuc.tekrar")));
    else if (o.yildiz >= 3) H.push(sonrakiVar ? d("sonraki", t("sonuc.sonraki") + " ▶") : "", d("tekrarKos", t("sonuc.yenidenOyna"), sonrakiVar), paylasim);
    else H.push(d("tekrarKos", "↻ " + t("sonuc.ucIcin")), sonrakiVar ? d("sonraki", t("sonuc.sonraki") + " ▶", true) : "", paylasim);
    H.push('<div class="sira2">' + d("menuyeDon", t("sonuc.menu"), true) + (mod === "bolum" ? d("harita", "🗺️ " + t("sonuc.harita"), true) : "") + "</div>");
    panel(H.join(""), ".dugme");
    ic("bekle", false); uyandir();
  }
  function tekrarKos() {
    if (!meta) return; const a = Object.assign({}, meta.ayar, { tekrar: true });
    if (meta.mod !== "sonsuz") { a.plan = meta.plan; a.onceki = K ? K.secimler.slice() : null; a.isaret = meta.isaret; a.tohum = meta.ayar.tohum; }
    basla(a);
  }
  function paylas() {
    if (!meta) return;
    if (meta.mod === "gunluk") {
      const g = S.gun[meta.gunluk]; if (!g || !g.ilk) return;
      const kare = { g: "🟩", w: "⬜", y: "🟨", r: "🟥" };
      const s1 = "⚖️ " + t("paylas.ilk", { a: g.ilk.tam, b: g.eniyi }) + (g.deneme > 1 ? " · " + t("paylas.eniyi", { a: g.tam, b: g.eniyi }) + " · 🔁" + g.deneme : "") + (S.ay.hiz < 100 ? " · 🐢" : "");
      ic("paylasGunluk", meta.gunluk, s1 + "\n" + g.ilk.serit.split("").map(c => kare[c] || "⬜").join(""));
    } else ic("bolumPaylas", meta.no);
  }

  // ---------- katman tıklamaları ----------
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return; audio(); ses("tik"); const a = b.dataset.a;
    if (a === "oyna") bolumAc(S.max, {});
    else if (a === "gunluk") ic("ac", "gunluk");
    else if (a === "sonsuz") sonsuzBaslat();
    else if (a === "nasil") { if (window.TTOG) window.TTOG.nasil(0, () => menuAc()); }
    else if (a === "demo") { if (window.TTOG) window.TTOG.demo(() => menuAc()); }
    else if (a === "ayar") ayarPaneli();
    else if (a === "menuyeDon") menuAc();
    else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
    else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
    else if (a === "tus") { S.ay.tus = S.ay.tus ? 0 : 1; kaydet(); tusGorunum(); ayarPaneli(); }
    else if (a === "hiz") { S.ay.hiz = +b.dataset.v; kaydet(); ayarPaneli(); }
    else if (a === "dilSec") { if (TTDil.ayarla(b.dataset.v)) { V.Yk = ""; guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
    else if (a === "erisim") ic("ac", "ayarlar");
    else if (a === "devamEt") devamEt();
    else if (a === "yeniden") yeniden();
    else if (a === "kosuMenu") kosudanCik();
    else if (a === "anladim") { const f = tanitBekle; tanitBekle = null; if (f) f(); else if (faz === "dur") devamEt(); }
    else if (a === "sonraki") bolumAc(meta.no + 1, {});
    else if (a === "tekrarKos") tekrarKos();
    else if (a === "harita") ic("ac", "harita");
    else if (a === "paylas") paylas();
  });

  // ---------- demo desteği (ogretici.js sürer) ----------
  function demoKos(plan, surucu, bitisCb) {
    stopDemo(); audio(); ic("bekle", true); panelKapat();
    meta = { mod: "demo", no: 0, plan, misafir: true, ayar: {}, iriGor: {}, say: {} };
    K = TTM.kosuYeni(plan, { hiz: 100 }); demoSur = surucu; demoBitisCb = bitisCb; faz = "demo";
    V.puanG = 0; V.aci = V.aciH = 0; V.sacilan = []; V.parca = []; V.halka = []; V.kizar = V.parlak = V.tamIsik = V.altin = 0; V.parmak = null;
    V.ky.sol.x = V.ky.sol.v = V.ky.sag.x = V.ky.sag.v = 0; V.Yk = ""; ekranDuzeni(); guncelleMetinler(); sonSan = performance.now(); uyandir();
  }
  function stopDemo() { demoSur = null; demoBitisCb = null; V.parmak = null; if (faz === "demo") { faz = "menu"; } }
  function demoFaz(b) { if (b) { faz = "demo"; } else { demoSur = null; demoBitisCb = null; V.parmak = null; if (faz === "demo") faz = "menu"; } ekranDuzeni(); document.body.classList.toggle("demoda", !!b); if (!b) ic("bekle", false); }

  // ---------- döngü ----------
  const ihtiyac = () => (K && (faz === "oyun" || faz === "sayim" || faz === "demo" || faz === "bitis" || faz === "dur")) || V.sacilan.length || V.parca.length || V.halka.length || V.kizar > 0 || V.parlak > 0 || Math.abs(V.aci - V.aciH) > .05 || V.sars > 0;
  function uyandir() { if (!raf) { sonSan = performance.now(); raf = requestAnimationFrame(dongu); } }
  function dongu(ts) {
    raf = 0;
    const dt = Math.min(100, Math.max(0, ts - sonSan)); sonSan = ts;
    if (V.W < 2) boyutla();
    if (K && !document.hidden) {
      if (faz === "sayim") {
        const onceki = Math.ceil(sayimT / 500); sayimT -= dt; const yeni = Math.ceil(Math.max(0, sayimT) / 500);
        if (yeni !== onceki && sayimT > 0) { afis(String(Math.ceil(sayimT / 500) > 3 ? 3 : Math.ceil(sayimT / 500)), "altin"); ses("sayim"); }
        if (sayimT <= 0) { faz = "oyun"; sonSan = ts; if (yatayMi() || document.hidden || (document.hasFocus && !document.hasFocus())) duraklat(); }
      } else if (faz === "oyun" && !tanitBekle) {
        let ol = TTM.adim(K, dt);
        if (K.egitim) egitimBalonu();
        olayIsle(ol);
      } else if (faz === "demo" && demoSur) { olayIsle(demoSur(K, dt)); }
      if (faz === "bitis") bitisT += dt;
    }
    animGuncelle(dt);
    ciz(ts);
    if (ihtiyac()) raf = requestAnimationFrame(dongu);
  }
  function egitimBalonu() {
    if (K.faz !== "dusuyor" || !TTM.beklemede(K) && !(K.egitim && K.i < 2 && !K.bekBitti && K.tik >= Math.floor(K.T * 3 / 10))) { if (V.egBal) { V.egBal = 0; V.parmak = null; ipucuGizle(); } return; }
    if (!TTM.beklemede(K)) return;
    const id = K.i === 0 ? "b1" : "b5"; if (V.egBal !== id) { V.egBal = id; ipucuYaz(t("balon." + id)); }
  }
  function animGuncelle(dt) {
    const s = dt / 1000, az = azHareket();
    // kol açısı
    let hedef;
    if (K && K.faz === "bitti" && K.sebep === "devrildi") hedef = (K.d > 0 ? 1 : -1) * 26;   // devrilme açısı: alçalan kefe alt şeridin dışına taşmasın
    else if (K) { const S6 = K.sinir; hedef = K.d / S6 * 14; if (TTM.gizliMi(K) && !(V.goz > 0)) { const a = Math.abs(K.d); hedef = (K.d < 0 ? -1 : 1) * (a === 0 ? 0 : a <= S6 - 2 ? 7 : 14); } hedef = Math.max(-14, Math.min(14, hedef)); } else hedef = 0;
    V.aciH = hedef; V.aci = az ? hedef : V.aci + (hedef - V.aci) * Math.min(1, dt / 90);
    if (K && K.gozTik > 0) V.goz = 1; else V.goz = 0;
    // puan sayacı
    if (K) V.puanG = az ? K.puan : (K.puan - V.puanG < .6 ? K.puan : V.puanG + (K.puan - V.puanG) * Math.min(1, dt / 110));
    // kefe yayı
    for (const k of ["sol", "sag"]) { const p = V.ky[k]; p.v += (-260 * p.x - 14 * p.v) * s; p.x += p.v * s; if (Math.abs(p.x) < .02 && Math.abs(p.v) < .2) p.x = p.v = 0; }
    V.zip = Math.max(0, V.zip - s * 3); V.tamIsik = Math.max(0, V.tamIsik - s * 1.2); V.parlak = Math.max(0, V.parlak - s * 2.5); V.vurgu = Math.max(0, V.vurgu - s * 4); V.kilitYan = Math.max(0, V.kilitYan - s * 2.5);
    V.altin = faz === "sonuc" ? V.altin : Math.max(0, V.altin - s * .4); V.sars = Math.max(0, V.sars - s * 5); V.sikis = Math.max(0, V.sikis - s * 4);
    if (V.rafVurgu > 0) V.rafVurgu = Math.max(0, V.rafVurgu - s);
    // tehlike
    const gic = K ? TTM.GICIRTI(K.sinir) : 99, ad = K ? Math.abs(K.d) : 0, canli = K && (K.faz === "dusuyor" || K.faz === "ara") && (faz === "oyun" || faz === "demo");
    const kizHedef = canli && ad >= gic ? 1 : 0; V.kizar = az ? kizHedef * .8 : Math.max(0, V.kizar + (kizHedef - V.kizar) * Math.min(1, dt / 120) - (kizHedef ? 0 : s * .6)); if (!kizHedef && V.kizar < .02) V.kizar = 0;
    if (canli && ad >= gic) { V.gicT -= dt; if (V.gicT <= 0) { ses("gicirti"); V.gicT = 600; } } else V.gicT = 0;
    if (canli && ad === K.sinir) { V.tehT -= dt; if (V.tehT <= 0) { ses("tehlike"); titre(30); V.tehT = 900; } } else V.tehT = 0;
    // parçacıklar
    for (const p of V.parca) { p.x += p.vx * s; p.y += p.vy * s; p.vy += (p.g || 0) * s; p.a -= s * .9; }
    V.parca = V.parca.filter(p => p.a > 0);
    for (const p of V.sacilan) { p.x += p.vx * s; p.y += p.vy * s; p.vy += 700 * s; p.rot += p.vr * s; if (bitisT > 600) p.a = Math.max(0, p.a - s * 3); }
    V.sacilan = V.sacilan.filter(p => p.a > 0 && p.y < V.H + 40);
    for (const h of V.halka) { h.r += 260 * s; h.a -= s * 1.4; } V.halka = V.halka.filter(h => h.a > 0);
    if (faz === "bitis" && K && K.sebep === "devrildi" && azHareket()) V.parlak = 0;
  }
  function gorunum(ts) {
    const Y = yerlesimAl(), g = { Y, font: fontAilesi(), zaman: ts, azHareket: azHareket(), yuksekKarsitlik: cls("ck-yuksek-karsitlik"), renkKoru: renkKoru(), sinir: K ? K.sinir : 6, d: 0, aci: V.aci, sol: [], sag: [], oniz: [], kefeYay: { sol: V.ky.sol.x, sag: V.ky.sag.x }, parca: V.parca, sacilan: V.sacilan, dalgaHalka: V.halka, kizar: V.kizar, parlak: V.parlak, sars: V.sars, kilitYanik: V.kilitYan > .3, vurguYan: V.vurgu > .1 ? V.yan : 0, tamIsik: V.tamIsik > 0, farkZip: V.zip, altin: V.altin > .3, rafVurgu: V.rafVurgu > 0, kilitGoster: true };
    if (!K) { g.d = 0; return g; }
    const ortulu = faz === "dur" || faz === "sayim"; g.ortulu = ortulu; g.ortuMetin = faz === "dur" ? t("duraklat.baslik") : "";
    g.d = K.d; g.sol = K.sol; g.sag = K.sag; g.farkGizli = TTM.gizliMi(K) && !(K.gozTik > 0) && !V.tamIsik; if (TTM.gizliMi(K) && K.gozTik > 0) g.farkGizli = false;
    g.tehlike = K.faz !== "bitti" || K.sebep !== "devrildi" ? (Math.abs(K.d) === K.sinir ? 1 : Math.abs(K.d) >= TTM.GICIRTI(K.sinir) ? .5 : 0) : 1;
    g.titre = Math.abs(K.d) >= TTM.GICIRTI(K.sinir) ? 1.5 : 0;
    g.ibre = K.d;
    g.oniz = TTM.onizleme(K).map(o => ({ yuk: o.yuk, sikis: K.sonsuz ? V.sikis : 0, isaret: K.onceki && K.isaret === o.i }));
    if (K.onKarar) g.onKarar = K.onKarar;
    if (K.faz === "dusuyor") {
      g.dusen = { yuk: K.yuk, yan: K.yan, xo: K.yan, y: TTM.yKonum(K), i: K.i, kilitli: K.kilitli, hizli: K.hizli, hayalet: K.onceki && K.onceki[K.i] ? K.onceki[K.i] : 0, isaret: K.isaret === K.i && !!K.onceki, bekle: TTM.beklemede(K) };
      if (K.egitim && TTM.beklemede(K)) { const hafif = K.d > 0 ? -1 : K.d < 0 ? 1 : K.yan, yan = K.i === 0 ? (Math.floor(ts / 900) % 2 ? 1 : -1) : hafif; g.parmak = { x: yan > 0 ? V.W * .25 : V.W * .75, y: Y.serit.y + Y.serit.h * .55 }; }
      if (kademe().tekerlek && !TTM.gizliMi(K) && !V.egBal) {
        const nd = K.d + K.yan * K.yuk.e, a = Math.abs(nd); g.tekerlek = { yan: K.yan, tur: nd === 0 ? "iyi" : a > K.sinir ? "kotu" : "", metin: nd === 0 ? "→ 0 ✓" : a > K.sinir ? "→ " + a + " !" : t("ipucu.tekerlek", { n: a }) };
      }
    }
    if (K.faz === "bitti" && K.sebep === "devrildi" && K.sonKoy) g.halka = { i: K.sonKoy.i };
    const ip = iriIpucuMetin(); void ip;
    if (V.parmak) g.parmak = V.parmak;
    return g;
  }
  function ciz(ts) {
    if (V.W < 2) return;
    ctx.setTransform(cv.width / V.W, 0, 0, cv.height / V.H, 0, 0);
    Ciz.sahne(ctx, gorunum(ts));
  }

  // ---------- başlatma ----------
  function boot() {
    TTDil.baslat(); guncelleMetinler(); ekranDuzeni(); tusGorunum(); boyutla();
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    if (!S.gorulen.ogr && S.max <= 1 && !linkli) { bolumAc(1, {}); } else menuAc();
    if (!S.gorulen.ogr && !linkli) { /* ilk açılış doğrudan Bölüm 1 */ }
  }
  const TT = {
    S: () => S, kaydet, t, esc, dil: () => TTDil.kod(), basla, bolumAc, gunlukBaslat, sonsuzBaslat, sesCal, audio, sesYaz, ayarDegisti, susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    menu: menuAc, boot, panel, panelKapat, panelAcik, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz, SFX: { tik: () => ses("tik"), bitis: () => ses("bitis"), mukemmel: () => ses("mukemmel") },
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); }, demoFaz, demoKos, parmakKoy: p => { V.parmak = p; }, altyaziYaz: m => { $("altyazi").textContent = m || ""; },
    figurYaz: ad => ad, uyandir, ses, fontAilesi,
    _test: {
      K: () => K, durum: () => ({ faz, mod: meta && meta.mod, i: K && K.i, d: K && K.d, tam: K && K.tam, hedef: K && K.plan.hedef, puan: K && K.puan, zincir: K && K.zincir, basari: K && K.basari, sebep: K && K.sebep, kfaz: K && K.faz }),
      kur(p, opt) { opt = opt || {}; if (typeof p === "number") { basla(Object.assign({ mod: "bolum", no: p }, opt.ayar || {})); if (opt.egitim === false && K) K.egitim = false; return; } basla(Object.assign({ mod: "bolum", plan: p, no: p.no }, opt.ayar || {})); },
      komut, ilerlet(ms) { if (!K) return; const n = Math.ceil(ms / 20); for (let i = 0; i < n && K.faz !== "bitti"; i++) { olayIsle(TTM.adim(K, 20)); animGuncelle(20); } ciz(performance.now()); uyandir(); },
      tikeKadar(tt) { while (K && K.tikTop < tt && K.faz !== "bitti") olayIsle(TTM.adim(K, 20)); ciz(performance.now()); },
      bitir(sec) { let i = 0; while (K && K.faz !== "bitti" && i++ < 100000) { if (K.faz === "dusuyor" && K.tik === 1 && sec) TTM.yonVer(K, sec[K.i] || K.yan); olayIsle(TTM.adim(K, 20)); } }, hizAyarla(x) { S.ay.hiz = x; },
      yerlesim: () => V.Y, sonuc: () => meta && meta.sonuc, V
    }
  };
  window.TT = TT;
})();
