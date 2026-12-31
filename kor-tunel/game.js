"use strict";
// Kör Tünel · arayüz, ses, giriş hunisi, rAF döngüsü, paneller, zamanlama ayarı ve kayıt yazma.
// Oyun kuralları mantik.js içindedir (saf, testli); çizim ciz.js. Çekirdek bağlantısı cekim.js, öğretici + örnek oynama ogretici.js.
// ZAMAN: sahne her karede (simdi − t0) ile kapalı biçimden çizilir; dokunuş anı olayın timeStamp'inden alınır. Kare hızı sonucu etkilemez.
// Dışa açılan tek nesne: window.KTIC.
(function () {
  const KT = window.KT, Ciz = window.KTCiz;
  const KEY = KT.KAYIT_ANAHTAR;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const SIMGE = { tam: "🎯", iyi: "✓", yakin: "≈", iska: "✗" }, KOTULUK = { tam: 0, iyi: 1, yakin: 2, iska: 3 };
  const ACIK_SURE = { tam: 500, iyi: 800, yakin: 1000, iska: 4500 };   // ıska: "hesap şuydu" okunsun (dokunuşla geçilir)

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = KT.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  function kaydet() {
    try {
      if (bozukHam != null) { if (depo.getItem(KEY + "-bozuk") == null) depo.setItem(KEY + "-bozuk", bozukHam); bozukHam = null; }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ---------- dil ----------
  KTDil.baslat();
  const t = (k, p) => KTDil.t(k, p);
  const kok = document.documentElement;
  let sayBicim = null, sayDil = "";
  function say(n) {   // rakamlar her dilde Latin; ondalık ayırıcı dile göre
    if (sayDil !== KTDil.kod()) { sayDil = KTDil.kod(); try { sayBicim = new Intl.NumberFormat(sayDil, { numberingSystem: "latn", maximumFractionDigits: 2, useGrouping: false }); } catch (e) { sayBicim = null; } }
    return sayBicim ? sayBicim.format(n) : String(n);
  }
  const ondalik = () => (say(1.5).replace(/[0-9]/g, "") || ",").charAt(0);

  // ---------- erişilebilirlik / hareket ----------
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ic = (f, ...a) => { try { return typeof KTIC[f] === "function" ? KTIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)

  // ---------- saat (test: sanal saat) ----------
  let saatF = null, sanalEk = 0;
  const sanal = () => !!saatF;
  const simdi = () => (saatF ? saatF() + sanalEk : performance.now());
  function olayZamani(e) {
    if (saatF) return simdi();   // sanal saatte timeStamp HİÇ kullanılmaz
    const n = performance.now(), ts = e && typeof e.timeStamp === "number" ? e.timeStamp : NaN, fark = n - ts;
    return fark >= 0 && fark < 5000 ? ts : n;
  }

  // ---------- ses (WebAudio sentezi; harici dosya yok) ----------
  const Ses = {
    ac: null, mg: null, izin: false, planli: [], gurultu: null,
    baslat() {
      if (!this.izin) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended") this.ac.resume().catch(() => {});
    },
    askiya() { if (this.ac && this.ac.state === "running") this.ac.suspend().catch(() => {}); },
    hazir() { return !!(this.ac && S.ay.ses); },
    ton(f, d, tip, v, gec, kay) {
      if (!this.hazir()) return;
      this.tonAt(this.ac.currentTime + (gec || 0), f, d, tip, v, kay, false);
    },
    tonAt(t0, f, d, tip, v, kay, izle) {   // mutlak ses zamanı; geçmişe düşen an atlanır
      if (!this.hazir()) return; const a = this.ac;
      if (t0 < a.currentTime - .005) return;
      t0 = Math.max(t0, a.currentTime);
      const o = a.createOscillator(), g = a.createGain();
      o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .12, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
      if (izle !== false) { const k = { o, g }; this.planli.push(k); o.onended = () => { const i = this.planli.indexOf(k); if (i >= 0) this.planli.splice(i, 1); }; }
    },
    gurultuTampon() {
      if (this.gurultu) return this.gurultu;
      const a = this.ac, n = Math.floor(a.sampleRate * 1.5), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      let x = 22222; for (let i = 0; i < n; i++) { x = (Math.imul(x, 1103515245) + 12345) | 0; d[i] = ((x >>> 8) & 0xffff) / 32768 - 1; }   // sabit tohumlu gürültü
      return (this.gurultu = b);
    },
    // yuvarlanma: döngülü gürültü → süzgeç → kazanç (→ yan). adimlar: [{ t: ses zamanı, tur: yol|duz|buz|camur|sus }]
    yuvarlan(adimlar, yan) {
      if (!this.hazir() || !adimlar.length) return; const a = this.ac;
      try {
        const k = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        k.buffer = this.gurultuTampon(); k.loop = true; g.gain.value = 0;
        k.connect(f); f.connect(g);
        if (yan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = yan; g.connect(p); p.connect(this.mg); } else g.connect(this.mg);
        const AYAR = { yol: ["bandpass", 420, 1, .05], duz: ["bandpass", 420, 1, .035], buz: ["bandpass", 1500, 4, .028], camur: ["lowpass", 170, .7, .05], sus: ["bandpass", 420, 1, 0] };
        const bas = Math.max(a.currentTime, adimlar[0].t), son = adimlar[adimlar.length - 1].t;
        if (son < a.currentTime) return;
        f.type = "bandpass";
        adimlar.forEach(s => {
          const y = AYAR[s.tur], tt = Math.max(a.currentTime, s.t);
          // süzgeç türü zamanlanamaz: çamur boğukluğu düşük merkez frekanslı bant geçirenle verilir
          f.frequency.setTargetAtTime(y[0] === "lowpass" ? 150 : y[1], tt, .015); f.Q.setTargetAtTime(y[2], tt, .015); g.gain.setTargetAtTime(y[3], tt, .02);
        });
        k.start(bas); k.stop(son + .3);
        const kyt = { o: k, g }; this.planli.push(kyt); k.onended = () => { const i = this.planli.indexOf(kyt); if (i >= 0) this.planli.splice(i, 1); };
      } catch (e) {}
    },
    planliDur(yumusak) {   // tünel iptali / saydamlaşma: hayalet ses kalmaz
      const a = this.ac, l = this.planli.splice(0);
      l.forEach(k => { try { if (a) { k.g.gain.cancelScheduledValues(a.currentTime); k.g.gain.setTargetAtTime(0, a.currentTime, yumusak ? .04 : .005); } k.o.onended = null; k.o.stop(a ? a.currentTime + (yumusak ? .14 : .02) : 0); } catch (e) {} });
    },
    tik() { this.ton(880, .04, "square", .05); },
    can(seri, yari) { const f = 880 * Math.pow(2, Math.min(seri, 12) / 12); this.ton(f, yari ? .2 : .45, "sine", yari ? .07 : .14); this.ton(f * 1.5, yari ? .2 : .45, "sine", yari ? .035 : .07); },
    yakin() { this.ton(440, .09, "triangle", .1); },
    iska(yon) { if (yon === "erken") this.ton(300, .28, "sawtooth", .12, 0, 160); else if (yon === "gec") this.ton(220, .32, "sawtooth", .12, 0, 110); else this.ton(180, .4, "sawtooth", .12, 0, 90); },
    komboKir() { this.ton(330, .16, "triangle", .1, .16, 180); },
    canGeri() { this.ton(659, .1, "square", .08); this.ton(988, .16, "square", .08, .1); },
    tempo() { this.ton(1000, .03, "square", .06); this.ton(1000, .03, "square", .06, .09); },
    kazan() { [523, 659, 784].forEach((f, i) => this.ton(f, .14, "square", .09, i * .1)); },
    kayip() { [392, 311, 233].forEach((f, i) => this.ton(f, .2, "triangle", .13, i * .15)); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.iska("gec"); else if (tur === "kazan" || tur === "sandik") Ses.kazan(); else Ses.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }
  // tünel zamanı (ms) → ses zamanı (sn); çıkış gecikmesi düşülür
  function acZaman(mutlakMs) { const a = Ses.ac; return a.currentTime + (mutlakMs - performance.now()) / 1000 - (a.outputLatency || a.baseLatency || 0); }

  // ---------- durum ----------
  let K = null, meta = null, faz = "menu", oncekiOdak = null;
  let t0 = null, okumaBas = 0, acikBas = 0, acikSure = 0, otoBasla = false, okumaSure = 600, okumaOneri = 1000, raf = 0, sonKare = 0, sonGiris = -1e9, ipucuZ = 0, rozetZ = 0;
  let ctx = null, olc = null, duzen = null, duzenAnahtar = "", tuvalG = 0, tuvalH = 0, sonAltFaz = "";
  const metro = { g0: 0, vurus: 0, sonK: -1 };
  const efekt = { halka: [], parcacik: [], sonT: 0 };
  const katman = $("katman"), kap = $("oyun-kap"), seritKap = $("serit-kap"), tuval = $("tuval"), mesaj = $("geri-bildirim"), bDokun = $("b-dokun"), ipucuEl = $("ipucu");
  const yazilir = () => !!(meta && !meta.misafir && K && K.mod !== "alistirma");

  // ---------- yerleşim: --vh (iOS adres çubuğu) ----------
  function yerlestir() {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    kok.style.setProperty("--vh", Math.round(h) + "px");
    duzenAnahtar = ""; tuvalG = 0;
  }
  window.addEventListener("resize", yerlestir); window.addEventListener("orientationchange", yerlestir);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", yerlestir);
  yerlestir();

  // ---------- metinler ----------
  function guncelleMetinler() {
    const rtl = KTDil.rtl();
    kok.lang = KTDil.kod(); kok.dir = rtl ? "rtl" : "ltr";
    document.title = t("ad");
    $("l-puan").textContent = t("hud.puan"); $("l-tunel").textContent = t("hud.tunel"); $("l-seri").textContent = t("hud.seri");
    $("v-can").setAttribute("aria-label", t("hud.can")); $("v-hak").setAttribute("aria-label", t("hud.hak"));
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("kombo").setAttribute("aria-label", t("hud.seri"));
    duzenAnahtar = ""; sonAltFaz = "";
    baslikGuncelle();
    if (K && faz === "oyun") { hudGuncelle(); ozetYaz(); dokunDugme(true); }
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (K && faz !== "menu" && K.mod !== "alistirma") b = K.mod === "gunluk" ? t("oyun.gunEtiket") : K.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : t("bolumAd", { n: K.no });
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    // uzun başlıklar (ör. Rusça) üç noktayla kesilmesin: sığana kadar küçült
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }
  function hudGuncelle() {
    if (!K) return;
    document.body.classList.toggle("hud-az", !S.gorulen.hud || K.mod === "alistirma");
    document.body.classList.toggle("cansiz", !K.canVar);
    $("v-puan").textContent = K.puan;
    const toplam = K.tuneller ? K.tuneller.length : 0;
    $("v-tunel").textContent = K.mod === "sonsuz" ? String(K.n + 1) : t("tunelNo", { a: Math.min(toplam, K.n + 1), b: toplam });
    $("v-seri").textContent = K.seri;
    $("v-can").textContent = K.canVar ? "♥".repeat(Math.max(0, K.can)) + "♡".repeat(Math.max(0, K.canUst - K.can)) : "";
    $("v-hak").textContent = "⏸" + K.iptalHak;
    const c = KT.carpan(K.kombo), kb = $("kombo");
    kb.setAttribute("aria-valuenow", K.kombo % 4);
    $("kombo-ic").style.width = (c >= 5 ? 100 : Math.round(100 * (K.kombo % 4) / 4)) + "%";
    $("kombo-x").textContent = c > 1 ? t("oyun.carpanX", { n: c }) : "";
    kb.classList.toggle("sicak", c >= 2);
  }
  function mesajYaz(html, sinif) { mesaj.innerHTML = html || ""; mesaj.className = sinif || ""; }
  function ipucuGoster(m, sn) {   // alt yazı (modal değil)
    clearTimeout(ipucuZ); ipucuEl.textContent = m; ipucuEl.classList.remove("gizli");
    if (sn) ipucuZ = setTimeout(() => { if (ipucuEl.textContent === m) ipucuEl.classList.add("gizli"); }, sn * 1000);
  }
  function ipucuGizle() { clearTimeout(ipucuZ); ipucuEl.classList.add("gizli"); ipucuEl.textContent = ""; }
  function balon(id, sn) {
    if (!K || meta.misafir || S.gorulen.balon[id]) return false;
    S.gorulen.balon[id] = 1; kaydet(); ipucuGoster(t("balon." + id), sn || 4);
    return true;
  }
  function rozetGoster(m, sn) { const e = $("rozet-final"); clearTimeout(rozetZ); e.textContent = m; e.classList.toggle("gizli", !m); if (m && sn) rozetZ = setTimeout(() => e.classList.add("gizli"), sn * 1000); }

  // ---------- paneller (modal) ----------
  function panel(html, odak) {
    if (!katman.classList.contains("acik")) oncekiOdak = document.activeElement;
    katman.classList.add("acik");
    katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>";
    const p = katman.firstChild, b = p.querySelector("h1, h2"); if (b) { if (!b.id) b.id = "p-baslik"; p.setAttribute("aria-labelledby", b.id); }
    const f = (odak && p.querySelector(odak)) || p.querySelector("button, a[href]"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    p.scrollTop = 0;
    return p;
  }
  function panelKapat() {
    katman.classList.remove("acik"); katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  const panelAcik = () => katman.classList.contains("acik");

  // ---------- ekran düzeni ----------
  function ekranDuzeni() {
    const menu = faz === "menu" || faz === "kalibrasyon";
    document.body.classList.toggle("menude", menu);
    document.body.classList.toggle("oyunda", !menu);
    document.body.classList.toggle("kartta", faz === "kart");   // kavram kartı arkasında eski HUD görünmesin
    document.body.classList.toggle("alistirmada", !!(K && K.mod === "alistirma" && !menu));
    $("b-dur").style.visibility = menu || faz === "sonuc" || faz === "demo" || faz === "kart" || (K && K.mod === "alistirma") ? "hidden" : "visible";
    baslikGuncelle();
  }

  // ---------- menü ----------
  function ozetSatiri() {
    const p = [t("menu.ilerleme", { a: Object.keys(S.y).length, b: KT.TOPLAM_BOLUM })];
    if (S.rekor) p.push(t("menu.rekor", { n: S.rekor }));
    if (S.enYakin != null) p.push(t("menu.enIyi", { n: S.enYakin }));
    if (S.enSeri) p.push(t("menu.enSeri", { n: S.enSeri }));
    return p.map(esc).join(" · ");
  }
  function menuAc() {
    donguDur(); Ses.planliDur(); faz = "menu"; K = null; kap.classList.add("gizli"); ipucuGizle(); ic("bekle", false); ekranDuzeni();
    const ilk = S.max <= 1 && !Object.keys(S.y).length, kilit = S.max < 11;
    let gun = "";
    try {
      const C = typeof Cekicilik !== "undefined" ? Cekicilik : null;
      if (C && C.gunlukSonuc(C.bugun())) gun = '<p class="alt gb">📅 ' + esc(t("menu.gunlukBitti")) + "</p>";
      else if (C) { const et = C.gunlukBilgi().etiket; gun = '<p class="alt gs">📅 ' + esc(t("menu.gunlukAlt", { ad: t("zorluk." + (et === "kolay" || et === "orta" ? et : "zor")) })) + "</p>"; }   // etiket çekirdeğin günlük paneliyle aynı
    } catch (e) {}
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>' + (KTDil.rtl() ? "◀" : "▶") + ' ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      '<div class="sira2"><button class="dugme ikinci kucuk' + (kilit ? " kilitli" : "") + '" data-a="sonsuz" type="button"' + (kilit ? ' aria-disabled="true"' : "") + "><span>" + (kilit ? "🔒 " + esc(t("menu.sonsuzKilit")) : "♾️ " + esc(t("menu.sonsuz"))) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button></div>" +
      '<div class="ck-satir" id="ck-yer"></div>' + gun + '<p class="alt ozet">' + ozetSatiri() + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
  }

  // ---------- ayarlar ----------
  function ayarPaneli() {
    if (faz === "kalibrasyon") { kalDur(); faz = "menu"; ekranDuzeni(); }
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v) => '<div class="satir"><span>' + esc(ad) + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === KTDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === KTDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    const kd = S.ay.kaydirma;
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("etiket", t("ay.etiket"), S.ay.etiket) +
      '<div class="satir"><span>' + esc(t("ay.zamanlama")) + '</span><button class="dugme ikinci kucuk" data-a="kalibrasyon" type="button"><bdi dir="ltr">' + esc(t("ay.zamanDeger", { n: (kd > 0 ? "+" : kd < 0 ? "−" : "") + Math.abs(kd) })) + "</bdi> ⏱</button></div>" +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button>", '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); if (!b) Ses.planliDur(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else { duzenAnahtar = ""; tuvalG = 0; if (K && faz === "oyun" && sanal()) cizKare(simdi()); }
  }

  // ---------- zamanlama ayarı (elle kalibrasyon): 600 ms'lik ışıklı + sesli metronom, 8 dokunuş ----------
  const KAL_VURUS = 600, KAL_SAYI = 8;
  let kal = null;
  function kalAc() {
    kalDur(); audio(); faz = "kalibrasyon"; ekranDuzeni();
    kal = { bas: simdi() + 400, dokunus: [], oneri: null, deger: S.ay.kaydirma, raf: 0, sonK: -1 };
    kalCiz();
    const adim = () => {
      if (!kal) return; kal.raf = requestAnimationFrame(adim);
      const s = simdi(), e = $("kal-isik"); if (!e) return;
      const ph = (((s - kal.bas) % KAL_VURUS) + KAL_VURUS) % KAL_VURUS;
      e.classList.toggle("yan", s >= kal.bas && ph < 120);
      if (!sanal() && Ses.hazir() && kal.oneri == null) {   // tıklar öne planlanır
        const pn = performance.now();
        for (let k = Math.max(kal.sonK + 1, Math.ceil((pn - kal.bas) / KAL_VURUS)); kal.bas + k * KAL_VURUS < pn + 200; k++) { kal.sonK = k; if (k >= 0) Ses.tonAt(acZaman(kal.bas + k * KAL_VURUS), 1000, .03, "square", .06, 0, false); }
      }
    };
    kal.raf = requestAnimationFrame(adim);
  }
  function kalDur() { if (kal) cancelAnimationFrame(kal.raf); kal = null; }
  function kalCiz() {
    const bitti = kal.oneri != null, v = kal.deger, isr = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);
    panel("<h2>" + esc(t("kal.baslik")) + "</h2><p>" + esc(t("kal.anlat")) + '</p><div class="kal-sahne"><div id="kal-isik"></div></div>' +
      (bitti ? '<p class="kal-oneri">' + esc(t("kal.oneri", { n: isr(kal.oneri) })) + "</p>" : '<p class="kal-say" id="kal-say"><bdi dir="ltr">' + esc(t("kal.kalan", { a: kal.dokunus.length, b: KAL_SAYI })) + "</bdi></p>") +
      (bitti ? "" : '<button class="dugme kal-dokun" id="kal-dokun" type="button">' + esc(t("oyun.dokun")) + "</button>") +
      '<div class="kal-deger"><button class="dugme ikinci kucuk" data-a="kalAzalt" type="button">' + esc(t("kal.azalt")) + '</button><b id="kal-v"><bdi dir="ltr">' + esc(t("ay.zamanDeger", { n: isr(v) })) + '</bdi></b><button class="dugme ikinci kucuk" data-a="kalArtir" type="button">' + esc(t("kal.artir")) + "</button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="kalSifirla" type="button">' + esc(t("kal.sifirla")) + '</button><button class="dugme ikinci kucuk" data-a="kalYeniden" type="button">' + esc(t("kal.yeniden")) + "</button></div>" +
      '<button class="dugme" data-a="kalKaydet" type="button">' + esc(t("kal.kaydet")) + "</button>", bitti ? '[data-a="kalKaydet"]' : "#kal-dokun");
    const d = $("kal-dokun");
    if (d) {
      d.addEventListener("pointerdown", e => { if (e.button > 0) return; e.preventDefault(); sonGiris = performance.now(); audio(); kalDokun(olayZamani(e)); });
      d.addEventListener("click", e => { if (e.detail !== 0 || performance.now() - sonGiris < 500) return; kalDokun(olayZamani(e)); });
    }
  }
  function kalDokun(s) {
    if (!kal || kal.oneri != null || s < kal.bas - KAL_VURUS / 2) return;
    let d = (((s - kal.bas) % KAL_VURUS) + KAL_VURUS) % KAL_VURUS; if (d > KAL_VURUS / 2) d -= KAL_VURUS;
    if (Math.abs(d) > 200 || (kal.sonT != null && s - kal.sonT < 300)) { kal.sonT = s; return; }   // ışığa bakmadan / çift dokunuş sayılmaz
    kal.sonT = s; kal.dokunus.push(d); titre(8);
    if (kal.dokunus.length >= KAL_SAYI) {   // ilk 2 atılır, kalan 6'nın medyanı
      const ks = kal.dokunus.slice(2), md = KT.medyan(ks), mad = KT.medyan(ks.map(x => Math.abs(x - md)));
      if (mad > 70) { kal.dokunus = []; kal.sonT = null; ipucuGoster(t("kal.tutarsiz"), 3); kalCiz(); return; }   // tutarsız: öneri üretme, tekrar dene
      kal.oneri = sinir(Math.round(md / 5) * 5, -120, 120); kal.deger = kal.oneri; kalCiz();
    } else { const e = $("kal-say"); if (e) e.innerHTML = '<bdi dir="ltr">' + esc(t("kal.kalan", { a: kal.dokunus.length, b: KAL_SAYI })) + "</bdi>"; }
  }

  // ---------- kavram kartları ----------
  function gorulmemis(l) { return l.filter(id => id && !S.gorulen.balon["y_" + id]); }
  function kartlariGoster(l, sonra) {
    if (!l.length) { sonra(); return; }
    faz = "kart"; ekranDuzeni();
    const isaretle = ids => { ids.forEach(id => { S.gorulen.balon["y_" + id] = 1; }); kaydet(); };
    const figDur = () => { try { if (window.KTOG) KTOG.figDur(); } catch (e) {} };
    if (l.length > 6) {   // (en çok 6 kavram var: hepsi kendi şekilli kartında gösterilir; özet yalnız yedek)
      panel("<h2>💡 " + esc(t("yeni.ozet")) + '</h2><ul class="maddeler">' + l.map(id => "<li>" + esc(t("yeni." + id)) + "</li>").join("") + '</ul><button class="dugme" data-a="anladim" type="button">' + esc(t("yeni.anladim")) + "</button>", '[data-a="anladim"]');
      kartSonra = () => { isaretle(l); sonra(); };
      return;
    }
    let i = 0;
    const goster = () => {
      const id = l[i];
      panel("<h2>💡 " + esc(t("yeni.ozet")) + '</h2><div id="k-fig" class="resim" aria-hidden="true"></div><p class="ad-metin">' + esc(t("yeni." + id)) + '</p><button class="dugme" data-a="anladim" type="button">' + esc(t("yeni.anladim")) + "</button>", '[data-a="anladim"]');
      try { if (window.KTOG) KTOG.figur(id, $("k-fig")); } catch (e) {}
      kartSonra = () => { figDur(); isaretle([id]); i++; if (i < l.length) goster(); else sonra(); };
    };
    goster();
  }
  let kartSonra = null;

  // ---------- koşu ----------
  function basla(ayar) {
    ayar = ayar || {};
    donguDur(); Ses.planliDur(); ipucuGizle(); rozetGoster("");
    try { if (window.KTOG && KTOG.dur) KTOG.dur(); } catch (e) {}
    ic("bekle", true);
    const mod = ayar.mod || "bolum";
    let gerekli = [];
    if (mod === "bolum") gerekli = gorulmemis([KT.profil(ayar.no).yeni]);
    else if (mod === "gunluk") gerekli = gorulmemis(KT.gerekenKavramlar(KT.profil(ayar.no)));
    panelKapat();
    kartlariGoster(gerekli, () => kosuBaslat(ayar));
  }
  function kosuBaslat(ayar) {
    const a = { mod: ayar.mod || "bolum", no: ayar.no, tohum: ayar.tohum, gunluk: ayar.gunluk };
    if (a.mod === "sonsuz") { a.bas = Date.now() >>> 0; a.lv0 = Math.max(1, S.max - 12); }   // rastgelelik kaynağı yalnız bu bir noktada (oturum tohumu)
    K = KT.kosuYeni(a);
    meta = { ayar: Object.assign({}, ayar), misafir: !!ayar.misafir, gecmis: !!ayar.gecmis, say: { tam: 0, sifir: 0, buzTam: 0, camurTam: 0, ikiTopTam: 0 }, bas: performance.now(), ilkDeneme: false, tekrar: ayar.tekrar | 0, eskiEnIyi: null };
    if (K.mod === "gunluk" && !meta.misafir && K.gunluk) {
      meta.ilkDeneme = !S.gunIlk[K.gunluk] || S.gunIlk[K.gunluk].d === "basladi";   // yarıda kalan ilk deneme yeniden ilk sayılır
      if (meta.ilkDeneme) { S.gunIlk[K.gunluk] = { d: "basladi" }; KT.gunIlkBudama(S); kaydet(); }
    }
    metro.vurus = 0; metro.sonK = -1;
    efekt.halka.length = 0; efekt.parcacik.length = 0;
    panelKapat(); faz = "oyun"; ekranDuzeni(); kap.classList.remove("gizli");
    tunelHazirla(false);
    donguBaslat();
  }
  function tunelHazirla(tekrar) {
    if (!K) return;
    // sonsuz: yeni profil yeni kavram getirdiyse önce kartı (okuma o sırada başlamaz)
    if (K.mod === "sonsuz" && !tekrar) {
      const g = gorulmemis(KT.gerekenKavramlar(KT.profil(K.tunel.no)));
      if (g.length) { kartlariGoster(g, () => { panelKapat(); faz = "oyun"; ekranDuzeni(); tunelGoster(false); }); return; }
    }
    tunelGoster(tekrar);
  }
  function tunelGoster(tekrar) {
    const T = K.tunel, s = simdi(), p = KT.profil(Math.max(1, T.no)), hSay = T.hedefler.length, iki = T.toplar.length > 1;
    t0 = null; acikBas = 0; okumaBas = s; sonAltFaz = ""; duzenAnahtar = "";
    otoBasla = K.mod === "alistirma" || ((K.mod === "bolum" || K.mod === "sonsuz") && T.no <= 10);
    okumaSure = 600 + 350 * (T.parcalar.length - 1);
    okumaOneri = otoBasla ? okumaSure : 1000 + 350 * (T.parcalar.length - 1) + 300 * (hSay - 1) + (iki ? 400 : 0);
    const v = 10 * T.toplar[0].adim;
    if (metro.vurus !== v) {
      const degisti = metro.vurus > 0;
      metro.vurus = v; metro.g0 = s; metro.sonK = -1;
      if (degisti && K.n > 0) { rozetGoster(t("oyun.tempo"), 2.2); Ses.tempo(); }
    } else if (tekrar) { metro.g0 = s; metro.sonK = -1; }
    meta.sessiz = T.no > 0 && p.sessiz;
    if (T.final && !tekrar) rozetGoster(t("oyun.final"), 0);
    else if (!T.final && $("rozet-final").textContent === t("oyun.final")) rozetGoster("");
    hudGuncelle(); ozetYaz(); mesajYaz(esc(t("oyun.oku")), "soluk"); dokunDugme(true);
    $("okuma-ic").style.width = "0%";
    if (!tekrar && K.n === 0) {
      if (K.mod === "alistirma") ipucuGoster(t(meta.tekrar ? "ilk.tekrar" : "ilk.dokun"), 0);
      else if (K.mod === "bolum" && !meta.misafir) {
        if (K.no === 1 && meta.ayar.ilk) ipucuGoster(t("ilk.say"), 5);
        else if (K.no === 3) balon("b1", 5);
        else if (K.no === 4) balon("yardimBitti", 5);
      }
    }
    if (sanal()) cizKare(s);
    if (document.hidden && !sanal()) duraklat();
  }
  function ozetYaz() {   // ekran okuyucu tünel özeti (görseldeki her sayıyla aynı)
    if (!K) return; const T = K.tunel, iki = T.toplar.length > 1, toplam = K.tuneller ? K.tuneller.length : K.n + 1;
    const cj = KTDil.kod() === "zh" || KTDil.kod() === "ja", ay = cj ? "、" : ", ", nk = cj ? "。" : ".";   // zh/ja: tam genişlik noktalama
    const ad = T.parcalar.map(q => t("oyun.parca", { n: say((q.son - q.bas) / KT.KARE), ad: t("zemin." + q.tur) })).join(ay) + nk + (cj ? "" : " ") +
      T.hedefler.map(h => (iki ? t("oyun.topAd." + h.top) + ": " : "") + t("oyun.hedefKare", { n: say(h.x / KT.KARE) })).join(ay) + nk;
    $("serit-ad").textContent = t("oyun.ozet", { a: K.n + 1, b: toplam, ad });
  }
  function dokunDugme(zorla) {
    if (!K) return;
    const af = K.faz === "hareket" && t0 != null ? KT.altFaz(K, simdi() - t0 - S.ay.kaydirma) : K.faz === "hareket" ? "gorunur" : K.faz;
    if (!zorla && af === sonAltFaz) return;
    sonAltFaz = af;
    bDokun.className = af === "okuma" ? "hazir" : af === "gorunur" ? "bekle" : af === "gizli" ? "dokun" : "gec";
    bDokun.textContent = af === "okuma" ? t("oyun.hazir") : af === "gorunur" ? t("oyun.bekleDugme") : af === "gizli" ? t("oyun.dokun") : "▶";
    bDokun.setAttribute("aria-label", af === "acik" ? t("sonuc.sonraki") : bDokun.textContent);
    if (af === "gizli" || af === "gorunur") { if (mesaj.className === "soluk") mesajYaz(""); }
  }
  function tunelBasla(s) {
    if (!K || K.faz !== "okuma" || K.bitti) return;
    KT.tunelBaslat(K);
    const v = metro.vurus;
    t0 = sanal() ? s : metro.g0 + Math.ceil((s + 150 - metro.g0) / v) * v;   // metronomun sonraki vuruşuna hizala
    sonKare = performance.now();
    bDokun.classList.remove("nabiz");
    if (K.mod === "bolum" && K.no === 1 && K.n === 0 && !meta.ayar.ilk) balon("b2", 4);
    sesPlanla();
    dokunDugme(true);
  }
  function sesPlanla() {   // bütün tünel sesleri t0'a göre ÖNCEDEN planlanır
    if (sanal() || !Ses.hazir() || !K) return;
    const T = K.tunel, iki = T.toplar.length > 1;
    T.toplar.forEach((b, i) => {
      if (!T.hedefler.some((h, j) => h.top === i && j >= K.bek)) return;   // bu topun çözülmemiş hedefi yoksa ses de yok
      for (let c = -T.on + KT.KARE; c < T.L; c += KT.KARE) {
        const kapsam = c <= 0 || (i === 0 && (T.yardim === 3 || (T.yardim === 2 && c < T.L / 2) || (T.yardim === 1 && c <= KT.KARE)));
        if (kapsam) Ses.tonAt(acZaman(t0 + KT.tKonum(T, i, c)), i ? 800 : 1200, .025, "square", .04);
      }
      Ses.tonAt(acZaman(t0 + KT.tKonum(T, i, 0)), 500, .12, "triangle", .07, 180);   // tünele giriş
      const adimlar = [{ t: acZaman(t0 + b.gecikme), tur: "yol" }];
      T.parcalar.forEach(q => adimlar.push({ t: acZaman(t0 + KT.tKonum(T, i, q.bas)), tur: q.tur }));
      adimlar.push({ t: acZaman(t0 + KT.tKonum(T, i, T.L)), tur: "sus" });
      Ses.yuvarlan(adimlar, iki ? (i ? .35 : -.35) : 0);
    });
  }
  function metroPlan(pn) {   // tur temposu: okuma ve saydam gösterimde hafif tık (gizli fazda susar)
    if (sanal() || !Ses.hazir() || !K || metro.vurus <= 0 || meta.sessiz) return;
    for (let k = Math.max(metro.sonK + 1, Math.ceil((pn - metro.g0) / metro.vurus)); metro.g0 + k * metro.vurus < pn + 200; k++) {
      const tb = metro.g0 + k * metro.vurus; metro.sonK = k;
      if (K.faz === "okuma" || K.faz === "acik" || (t0 != null && tb <= t0 + 1)) Ses.tonAt(acZaman(tb), 1000, .02, "square", .02, 0, false);
    }
  }

  // ---------- tek giriş hunisi ----------
  // hamMs: olay anı − t0 (yalnız hareket fazında anlamlı; test kaynağı göreli zamanı doğrudan verir)
  function girisDokun(kaynak, hamMs) {
    if (faz !== "oyun" || !K) return null;
    const s = simdi(), test = kaynak === "test";
    if (K.faz === "okuma") { if (!test && s - okumaBas < 250) return null; tunelBasla(s); if (!test) Ses.tik(); return null; }
    if (K.faz === "acik") { if (!test && s - acikBas < 300) return null; acikGec(); return null; }
    if (t0 == null) return null;
    const tMs = (hamMs != null ? hamMs : s - t0) - S.ay.kaydirma;
    if (tMs < 0 && !test) return null;   // hizalı başlangıç bekleniyor
    const r = KT.dokun(K, tMs);
    if (!r) return null;
    (r.kacanlar || []).forEach(q => sonucIsle(q));
    if (r.yut) { if (r.yut === "henuz") { ipucuGoster(t("oyun.henuz"), 1); titre(6); } }
    else sonucIsle(r);
    if (K.faz === "acik") acikBaslat();
    return r;
  }

  function sonucIsle(r) {
    const T = K.tunel, h = T.hedefler[r.h], isabet = r.sinif !== "iska";
    if (yazilir()) {
      S.ist.hedef++; S.ist[r.sinif]++;
      if (r.sinif === "tam") {
        meta.say.tam++;
        if (KT.ortusme(T, h.x, "buz") >= 5) meta.say.buzTam++;
        if (KT.ortusme(T, h.x, "camur") >= 5) meta.say.camurTam++;
        if (T.toplar.length > 1) meta.say.ikiTopTam++;
      }
      if (isabet && Math.abs(r.sapma) <= 5) { S.sayac.sifir++; meta.say.sifir++; }
      if (isabet) S.enYakin = S.enYakin == null ? Math.round(Math.abs(r.sapma)) : Math.min(S.enYakin, Math.round(Math.abs(r.sapma)));
      S.enSeri = Math.max(S.enSeri, K.enSeri);
      // sessiz otomatik kalibrasyon: yardım ışıklı tünellerdeki (bölüm 1–3) isabetlerin ham sapması, tek sefer
      if (isabet && T.yardim > 0 && S.ay.kayKaynak == null && S.ay.kayOrnek.length < 8) {
        S.ay.kayOrnek.push(sinir(Math.round(r.sapma + S.ay.kaydirma), -500, 500));
        if (S.ay.kayOrnek.length === 8) { const m = KT.medyan(S.ay.kayOrnek); if (Math.abs(m) >= 25) { S.ay.kaydirma = sinir(Math.round(m / 5) * 5, -60, 60); S.ay.kayKaynak = "oto"; } }
      }
    }
    const hudYeni = (r.sinif === "tam" || r.sinif === "iyi") && !S.gorulen.hud && K.mod !== "alistirma" && !meta.misafir;
    if (hudYeni) { S.gorulen.hud = 1; kaydet(); }
    hudGuncelle();
    if (faz !== "oyun") return;   // duraklatırken kesinleşen kaçışlar: ses/efekt yok
    if (r.sinif === "tam") { Ses.can(r.seri, false); titre(12); }
    else if (r.sinif === "iyi") { Ses.can(r.seri, true); titre(8); }
    else if (r.sinif === "yakin") { Ses.yakin(); titre(8); }
    else { Ses.iska(r.yon); if (r.seriKirildi) Ses.komboKir(); titre([60, 40, 60]); }
    if (isabet && r.seri > 0 && (r.seri === 3 || r.seri === 6 || r.seri === 10) && r.sinif !== "yakin") titre([20, 30, 20]);
    if (r.canGeri) { Ses.canGeri(); puanUc(t("oyun.canGeri"), "can"); }
    if (!azHareket()) {
      if (r.sinif === "tam") {
        efekt.halka.push({ x: h.x, serit: T.toplar.length > 1 ? h.top : 0, r: 6, a: 1 });
        if (duzen) { const sr = duzen.serit[T.toplar.length > 1 ? h.top : 0], px = duzen.X(h.x), py = sr.y + sr.h / 2; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; efekt.parcacik.push({ x: px, y: py, vx: Math.cos(a) * (60 + (i % 3) * 30), vy: Math.sin(a) * (60 + (i % 3) * 30), r: 2, a: 1 }); } }
      } else if (r.sinif === "iska") { seritKap.classList.remove("sars"); void seritKap.offsetWidth; seritKap.classList.add("sars"); }
      if (r.puan > 0) puanUc("+" + r.puan);
    }
    if (hudYeni) balon("b3", 4);
    if (r.sinif === "iska" && K.mod !== "alistirma") balon("b4", 4);
  }
  function puanUc(m, sinif) {
    if (azHareket()) return;
    const e = document.createElement("div"); e.className = "puanuc" + (sinif ? " " + sinif : ""); e.textContent = m; $("alan").appendChild(e); setTimeout(() => e.remove(), 800);
  }

  // ---------- saydam gösterim ----------
  function geriBildirimYaz() {
    const T = K.tunel, rs = K.sonuc.filter(Boolean); if (!rs.length) { mesajYaz(""); return; }
    let k = rs[0]; rs.forEach(r => { if (KOTULUK[r.sinif] > KOTULUK[k.sinif]) k = r; });
    const h = T.hedefler[k.h], m = k.sapma == null ? null : Math.abs(Math.round(k.sapma)), parca = [];
    let ad = k.sinif === "tam" ? (m <= 5 ? t("oyun.kusursuz") : t("oyun.tam")) : k.sinif === "iyi" ? t("oyun.iyi") : k.sinif === "yakin" ? t("oyun.yakin") : k.yon === "kacti" ? t("oyun.kacti") : t("oyun.iska");
    if (m != null) parca.push(t(k.yon === "erken" ? "oyun.erken" : "oyun.gec", { n: m }));
    if (k.sinif === "iyi") parca.push(t("oyun.tamaKaldi", { n: Math.round(k.ustSinifa) }));
    else if (k.sinif === "yakin") parca.push(t("oyun.isabeteKaldi", { n: Math.round(k.ustSinifa) }));
    else if (k.sinif === "iska" && m != null && m <= h.esik + 60) parca.push(t("oyun.kilPayi", { n: Math.round(k.ustSinifa) }));
    let alt = "";
    if (rs.length > 1) alt += '<span dir="ltr">' + rs.map(r => SIMGE[r.sinif]).join(" ") + "</span>";
    const puan = rs.reduce((a, r) => a + r.puan, 0);
    if (puan > 0 && K.mod !== "alistirma") alt += (alt ? " · " : "") + "+" + puan;
    if (k.sinif === "iska") {
      if (rs.some(r => r.seriKirildi)) alt += (alt ? " · " : "") + esc(t("oyun.seriKirildi"));
      if (K.canVar && !K.bitti) alt += (alt ? " · " : "") + esc(t("oyun.canKaldi", { n: K.can }));
      // kısa açıklama: hesap şuydu
      const v = KT.vuruslar(T, k.h), top = v.reduce((a, q) => a + q.vurus, 0);
      if (v.length) ipucuGoster(t("acikla.baslik") + " " + v.slice(0, 4).map(q => t("acikla.parca", { n: say(q.kare), ad: t("zemin." + q.tur), r: say(q.vurus) })).join(" + ") + (v.length > 1 ? " → " + t("acikla.toplam", { n: say(top) }) : ""), 0);
    }
    mesajYaz("<b>" + SIMGE[k.sinif] + " " + esc(ad) + "</b>" + (parca.length ? "<span class=\"det\">" + parca.map(esc).join(" · ") + "</span>" : "") + (alt ? "<small>" + alt + "</small>" : ""), "s-" + k.sinif);
  }
  function acikBaslat() {
    if (!K || K.faz !== "acik" || acikBas) return;
    const rs = K.sonuc.filter(Boolean); let enKotu = "tam"; rs.forEach(r => { if (KOTULUK[r.sinif] > KOTULUK[enKotu]) enKotu = r.sinif; });
    acikBas = simdi(); acikSure = ACIK_SURE[enKotu];
    Ses.planliDur(true);
    if (yazilir() && meta.sayilan !== K.n) { meta.sayilan = K.n; S.ist.tunel++; kaydet(); }
    if (!ipucuEl.classList.contains("gizli") && ipucuEl.textContent !== t("balon.b3") && ipucuEl.textContent !== t("balon.b4")) ipucuGizle();
    geriBildirimYaz(); dokunDugme(true); duzenAnahtar = "";
    if (sanal()) { cizKare(simdi()); if (K.bitti) acikGec(); }
  }
  function acikGec() {
    if (!K || K.faz !== "acik") return;
    acikBas = 0;
    if (K.mod === "alistirma") { alistirmaBitti(); return; }
    if (K.bitti) { bitir(); return; }
    ipucuGizle();
    KT.tunelSonraki(K);
    tunelHazirla(false);
  }
  function alistirmaBitti() {
    const iska = K.sonuc.some(r => r && r.sinif === "iska"), tk = meta.tekrar | 0;
    if (iska && tk < 2) { kosuBaslat({ mod: "alistirma", tekrar: tk + 1 }); return; }
    S.gorulen.ogr = 1; kaydet();
    basla({ mod: "bolum", no: 1, ilk: true });
  }

  // ---------- rAF döngüsü ----------
  function donguBaslat() { if (!raf) { efekt.sonT = performance.now(); sonKare = efekt.sonT; raf = requestAnimationFrame(dongu); } }
  function donguDur() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function dongu() {
    raf = requestAnimationFrame(dongu);
    if (faz !== "oyun" || !K) return;
    const pn = performance.now(), s = simdi();
    if (!sanal()) {
      if (K.faz === "hareket" && t0 != null && pn - sonKare > 1000) { sonKare = pn; duraklat(); return; }   // donma: iki kare arası > 1 sn
      sonKare = pn;
      if (K.faz === "okuma") {
        const sure = otoBasla ? okumaSure : okumaOneri, o = sinir((s - okumaBas) / sure, 0, 1);
        $("okuma-ic").style.width = Math.round(o * 100) + "%";
        if (otoBasla && s - okumaBas >= okumaSure) tunelBasla(s);
        else if (!otoBasla && o >= 1 && !azHareket()) bDokun.classList.add("nabiz");
      } else if (K.faz === "hareket" && t0 != null) {
        const l = KT.zamanIlerle(K, s - t0 - S.ay.kaydirma);
        if (l.length) { l.forEach(sonucIsle); if (K.faz === "acik") acikBaslat(); }
      } else if (K.faz === "acik") {
        if (!acikBas) acikBaslat();
        else if (s - acikBas >= acikSure) { acikGec(); if (faz !== "oyun" || !K) return; }
      }
      metroPlan(pn);
    }
    cizKare(s);
  }
  function cizKare(s) {
    if (!K || kap.classList.contains("gizli")) return;
    const T = K.tunel, g = Math.floor(seritKap.clientWidth); if (g < 50) return;
    const acik = K.faz === "acik", tMs = K.faz === "hareket" && t0 != null ? s - t0 : acik && t0 != null ? s - t0 : null;
    const M = KT.sahneModeli(T, tMs, { acik, sonuc: K.sonuc, etiket: !!S.ay.etiket });
    const buyuk = cls("ck-buyuk-yazi"), yatay = !!(window.matchMedia && matchMedia("(orientation: landscape) and (max-height: 480px)").matches);
    const anahtar = [K.n, T.tohum, acik, K.sonuc.filter(Boolean).length, g, buyuk, yatay, KTDil.kod(), S.ay.etiket].join("|");
    if (anahtar !== duzenAnahtar || !duzen) {
      if (!ctx || g !== tuvalG) { ctx = Ciz.kur(tuval, g, tuvalH || 150); olc = Ciz.olcucu(ctx); tuvalG = g; }
      duzen = KT.sahneDuzeni(M, { g, yazi: buyuk ? 13 : 11, olc, ond: ondalik(), yatay }); duzenAnahtar = anahtar;
      if (duzen.h !== tuvalH) { tuvalH = duzen.h; ctx = Ciz.kur(tuval, g, tuvalH); olc = Ciz.olcucu(ctx); }
    }
    // efektler
    const pn = performance.now(), dt = Math.min(.05, (pn - efekt.sonT) / 1000); efekt.sonT = pn;
    efekt.halka = efekt.halka.filter(h => { h.r += dt * 90; h.a -= dt * 2.4; return h.a > 0; });
    efekt.parcacik = efekt.parcacik.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 2.2; return p.a > 0; });
    Ciz.ciz(ctx, M, duzen, { renkKoru: renkKoru(), yuksek: cls("ck-yuksek-karsitlik"), halka: efekt.halka, parcacik: efekt.parcacik,
      parmak: K.mod === "alistirma" && !acik ? (azHareket() ? 0 : (pn % 1000) / 1000) : null });
    seritKap.classList.toggle("acik", acik);
    dokunDugme(false);
    // metronomun görsel karşılığı
    const nk = $("vurus-nokta"), af = sonAltFaz, gor = metro.vurus > 0 && af !== "gizli";
    nk.classList.toggle("sus", !gor);
    if (gor && !azHareket()) { const ph = (((s - metro.g0) % metro.vurus) + metro.vurus) % metro.vurus; nk.classList.toggle("yan", ph < 110); } else nk.classList.remove("yan");
  }

  // ---------- koşu sonu ----------
  function cekFlushGizli() { try { cekFlush(); if (yazilir()) kaydet(); } catch (e) {} }   // sekme kapanırsa koşu ortası rozet sayaçları kaybolmasın
  function cekFlush() {
    if (!meta || meta.misafir || !K || K.mod === "alistirma") return;
    const s = meta.say;
    Object.keys(s).forEach(k => { if (s[k]) ic("ol", k, { miktar: s[k] }); s[k] = 0; });
  }
  const KART_SIRA = [["hiz", 1], ["ikiKat", 3], ["yarim", 7], ["sayac", 13], ["bagil", 25], ["parca", 41]];
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {};
      const en = S.bitti120 ? KT.TOPLAM_BOLUM : S.max - 1;
      for (const [id, esik] of KART_SIRA) if (en >= esik && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }
  function bitir() {
    donguDur(); Ses.planliDur(); faz = "sonuc"; ekranDuzeni(); ipucuGizle(); rozetGoster("");
    const yaz = yazilir(), sn = Math.max(1, Math.round((performance.now() - meta.bas) / 1000)), tam = K.bitti === "tamam";
    let yeniRekor = false, ilkBant = false;
    if (yaz) { S.enSeri = Math.max(S.enSeri, K.enSeri); S.ist.iptal += K.iptal; }
    if (K.mod === "sonsuz") {
      if (yaz) { S.ist.sonsuzKosu++; if (K.puan > S.rekor) { yeniRekor = S.rekor > 0; S.rekor = K.puan; } S.enSonsuz = Math.max(S.enSonsuz, K.n); kaydet(); }
      cekFlush(); ic("ol", "oyun", { miktar: 1 }); ic("yenile");
      Ses.kayip(); titre([80, 50, 80]);
    } else if (tam) {
      const kusursuz = K.iska === 0 && K.iptal === 0;
      if (yaz && K.mod === "bolum") {
        const eski = S.y[K.no] || 0; ilkBant = !eski && KT.profil(K.no).bantFinali;
        S.y[K.no] = Math.max(eski, K.yildiz);
        meta.eskiEnIyi = S.eniyi[K.no] != null ? S.eniyi[K.no] : null;
        if (meta.eskiEnIyi == null || K.ort < meta.eskiEnIyi) { S.eniyi[K.no] = sinir(K.ort, 0, 500); yeniRekor = meta.eskiEnIyi != null; }
        if (K.no === S.max) S.max = Math.min(KT.TOPLAM_BOLUM, K.no + 1);
        if (K.no >= KT.TOPLAM_BOLUM) S.bitti120 = true;
        if (ilkBant) S.parilti = Math.min(1e7, (S.parilti || 0) + 3);
        S.ist.bolum++;
      } else if (yaz && K.mod === "gunluk") {
        S.ist.bolum++;
        if (meta.ilkDeneme && K.gunluk) S.gunIlk[K.gunluk] = { d: "bitti", ort: K.ort, tam: K.tamSay, hedef: K.hedefSay, yildiz: K.yildiz, satir: KT.paylasimSatiri(K), iptal: K.iptal };
      }
      if (yaz && kusursuz) S.sayac.kusursuz++;
      if (yaz) kaydet();
      cekFlush();
      const o = { no: K.no, yildiz: K.yildiz, ipucu: 0, hamle: Math.max(1, K.ort), sure: sn };
      if (K.mod === "gunluk") o.gunluk = K.gunluk || true;
      if (meta.misafir) o.misafir = true;
      ic("ol", "bolumBitti", o);
      if (yaz && kusursuz) ic("ol", "kusursuz", {});
      if (yaz && K.mod === "bolum") kartTetik();
      ic("yenile");
      Ses.kazan(); titre(40);
    } else {
      if (yaz) kaydet();
      cekFlush(); ic("ol", "tekrar", {}); Ses.kayip(); titre([80, 50, 80]);
    }
    kap.classList.add("gizli");
    sonucPaneli(yeniRekor);
    ic("bekle", false);
  }
  function dagilimHtml() {
    const noktalar = K.kayit.map(k => {
      const kacti = k.sapma == null, x = kacti ? 92 : 50 + sinir(k.sapma / 450, -1, 1) * 40;
      return '<i class="n-' + k.sinif + '" style="left:' + x.toFixed(1) + '%">' + (k.sinif === "iska" ? "✗" : "") + "</i>";
    }).join("");
    return '<div class="dag-b">' + esc(t("sonuc.dagilim")) + '</div><div class="dag" dir="ltr" aria-hidden="true"><span class="orta"></span>' + noktalar + '</div><div class="dag-alt" dir="ltr"><span>◀ ' + esc(t("sonuc.dagErken")) + "</span><span>" + esc(t("sonuc.dagGec")) + " ▶</span></div>";
  }
  function sonucPaneli(yeniRekor) {
    const tam = K.bitti === "tamam", satirlar = [], gun = K.mod === "gunluk";
    const sat = (a, v) => "<li><span>" + esc(a) + '</span><b dir="ltr">' + esc(v) + "</b></li>";
    let baslik, yildiz = "", bt = "", ek = "";
    const vurdu = K.kayit.some(k => k.sinif !== "iska");
    const ortKutu = K.hedefSay && vurdu ? '<div class="ort"><small>' + esc(t("sonuc.ort")) + '</small><b dir="ltr">' + esc(t("sonuc.ortDeger", { n: K.ort })) + "</b></div>" : "";
    const eg = KT.egilim(K);
    let icgoru = "";
    if (eg.n >= 6 && Math.abs(eg.medyan) >= 40) icgoru = '<p class="icgoru">' + esc(t(eg.medyan > 0 ? "sonuc.egilimGec" : "sonuc.egilimErken", { n: Math.abs(eg.medyan) })) + "</p>";
    satirlar.push(sat(t("sonuc.puan"), K.puan), sat(t("sonuc.tam"), t("sonuc.tamDeger", { a: K.tamSay, b: K.hedefSay })), sat(t("sonuc.seriEn"), K.enSeri));
    if (K.enYakin != null) satirlar.push(sat(t("sonuc.enYakin"), K.enYakin + " " + t("birim.ms")));
    satirlar.push(sat(t("sonuc.iska"), K.iska));
    if (K.mod === "sonsuz") {
      baslik = t("sonuc.kayip"); satirlar.unshift(sat(t("sonuc.tuneller"), K.n));
      bt = '<button class="dugme" data-a="tekrarKosu" type="button">' + esc(t("sonuc.yenidenOyna")) + "</button>";
    } else if (tam) {
      baslik = gun ? t("sonuc.gunTamam") : KT.profil(K.no).bantFinali ? t("sonuc.bantFinali") : t("sonuc.bolumTamam");
      yildiz = '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + K.yildiz + "/3") + '">' + ["★", "★", "★"].map((s, i) => '<i class="' + (i < K.yildiz ? "ac" : "") + '">' + s + "</i>").join("") + "</div>";
      ek = '<p class="alt olcut">' + esc(K.yildiz >= 3 ? t("sonuc.olcut3", { n: KT.yildizOlcut(K.hedefSay).isabet3 }) : K.yildiz === 2 ? t("sonuc.olcut3", { n: KT.yildizOlcut(K.hedefSay).isabet3 }) : t("sonuc.olcut2")) + "</p>";
      if (K.mod === "bolum" && meta.eskiEnIyi != null && K.ort < meta.eskiEnIyi) ek += '<p class="alt fark">' + esc(t("sonuc.enIyiFark", { a: "\u0001", b: "\u0002" })).replace("\u0001", '<bdi dir="ltr">' + esc(meta.eskiEnIyi) + "</bdi>").replace("\u0002", '<bdi dir="ltr">' + esc(K.ort) + "</bdi>") + "</p>";   // cümle yönünü dil belirler; yalnız sayılar LTR
      if (gun && !meta.ilkDeneme && !meta.misafir) ek += '<p class="alt">' + esc(t("sonuc.gunTekrar")) + "</p>";
      if (K.mod === "bolum" && !meta.misafir && K.no < KT.TOPLAM_BOLUM) bt += '<button class="dugme" data-a="sonraki" type="button">' + esc(t("sonuc.sonraki")) + (KTDil.rtl() ? " ◀" : " ▶") + "</button>";
      if (gun) bt += '<button class="dugme" data-a="paylas" type="button">📤 ' + esc(t("sonuc.paylas")) + "</button>";
      bt += '<button class="dugme ' + (bt ? "ikinci" : "") + '" data-a="tekrarKosu" type="button">' + esc(t("sonuc.yenidenOyna")) + "</button>";
    } else {
      baslik = t("sonuc.kayip");
      const top = K.tuneller ? K.tuneller.length : 0, kalan = Math.max(0, top - (K.n + 1));
      if (top) ek += '<div class="ilerleme" role="img" aria-label="' + esc(t("tunelNo", { a: K.n + 1, b: top })) + '"><div class="ilerleme-ic" style="width:' + Math.round(100 * (K.n + 1) / top) + '%"></div></div><p class="alt yakin-iska"><bdi dir="ltr">' + esc(t("tunelNo", { a: K.n + 1, b: top })) + "</bdi> — " + esc(t("sonuc.kalan", { n: kalan })) + "</p>";
      if (K.mod === "bolum" && !meta.misafir && S.eniyi[K.no] != null) ek += '<p class="alt">' + esc(t("sonuc.oncekiEn", { n: S.eniyi[K.no] })) + "</p>";
      bt = '<button class="dugme" data-a="tekrarKosu" type="button">' + esc(t("sonuc.tekrar")) + "</button>";
    }
    panel("<h2>" + esc(baslik) + "</h2>" + yildiz + (yeniRekor ? '<div class="rekor">' + esc(t("sonuc.yeniRekor")) + "</div>" : "") + ortKutu + (K.kayit.length ? dagilimHtml() : "") + icgoru +
      '<ul class="liste">' + satirlar.join("") + "</ul>" + ek + bt + '<button class="dugme ikinci" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", ".dugme");
    sonucAn = performance.now();
  }
  let sonucAn = 0;
  function paylasMetni() {
    if (!K || !K.gunluk) return "";
    const g = S.gunIlk[K.gunluk], ilk = g && g.d === "bitti";
    const v = ilk ? g : { ort: K.ort, tam: K.tamSay, hedef: K.hedefSay, yildiz: K.yildiz, satir: KT.paylasimSatiri(K), iptal: K.iptal };
    let tarih = K.gunluk;
    try { const p = K.gunluk.split("-").map(Number); tarih = new Intl.DateTimeFormat(KTDil.kod(), { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" }).format(new Date(p[0], p[1] - 1, p[2])); } catch (e) {}
    return ["🚇 " + t("paylas.baslik", { ad: t("ad") }), tarih,
      t("paylas.satir", { ms: v.ort, a: v.tam, b: v.hedef }) + " · " + ("⭐".repeat(v.yildiz) || "☆") + (v.iptal > 0 ? " · ⏸" + v.iptal : "") + (ilk ? "" : " · 🔁"), v.satir].join("\n");
  }
  function paylas() {
    try { const C = Cekicilik; return C.paylas(paylasMetni(), C.baglantiUret({ gun: K.gunluk })); } catch (e) { return null; }
  }

  // ---------- duraklat (hareket fazında: çözülmüş sonuç KALICI; koşu başına 1 bedelsiz tekrar hakkı) ----------
  const gunIlkKilit = () => !!(K && K.mod === "gunluk" && meta && meta.ilkDeneme);
  function duraklat() {
    if (faz !== "oyun" || !K || K.mod === "alistirma") return;
    let not = "";
    if (K.faz === "hareket") {
      faz = "dur";
      const r = KT.tunelIptal(K, t0 != null ? simdi() - t0 - S.ay.kaydirma : -1e9); Ses.planliDur(); t0 = r.tekrar ? null : t0;
      r.sonuclar.forEach(sonucIsle);
      not = '<p class="not">' + esc(r.tekrar ? t("duraklat.hakVar", { n: K.iptalHak }) : t("duraklat.hakYok")) + "</p>";
      hudGuncelle();
    }
    faz = "dur"; Ses.askiya(); ekranDuzeni();
    panel("<h2>" + esc(t("duraklat.baslik")) + "</h2>" + not + '<button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + "</button>" +
      (gunIlkKilit() ? "" : '<button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + "</button>") +
      '<button class="dugme ikinci" data-a="kosuMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() {
    if (faz !== "dur" || !K) return;
    panelKapat(); faz = "oyun"; ekranDuzeni(); Ses.baslat();
    const s = simdi(); metro.g0 = s; metro.sonK = -1; sonKare = performance.now();
    if (K.faz === "okuma") tunelGoster(true);
    else if (K.faz === "acik") { acikBas = 0; acikBaslat(); }
    donguBaslat();
  }
  function kosudanCik() { cekFlush(); if (yazilir()) kaydet(); ic("bekle", false); menuAc(); }
  function yenidenBasla() { if (!K || !meta || gunIlkKilit() || K.mod === "alistirma") return; cekFlush(); basla(meta.ayar); }

  // ---------- giriş ----------
  let rBas = -1e9;
  const DOKUN_TUS = k => k === " " || k === "Enter" || k === "ArrowDown" || k === "Spacebar";
  function altKur() {
    $("b-ana").addEventListener("click", e => {   // günlük ilk deneme sürerken yanlışlıkla ayrılmayı onayla
      if (!gunIlkKilit() || (faz !== "oyun" && faz !== "dur")) return;
      e.preventDefault();
      if (faz === "oyun") duraklat();
      panel("<h2>" + esc(t("duraklat.baslik")) + "</h2><p>" + esc(t("duraklat.gunOnay")) + '</p><button class="dugme" data-a="gunKal" type="button">' + esc(t("duraklat.hayir")) + '</button><a class="dugme ikinci" id="ana-git" href="/">' + esc(t("duraklat.evet")) + "</a>", '[data-a="gunKal"]');
    });
    katman.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (faz === "sonuc" && e.detail > 0 && performance.now() - sonucAn < 450) return;   // hayalet tıklama koruması
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "sonsuz") { if (S.max >= 11) basla({ mod: "sonsuz" }); }
      else if (a === "nasil") { if (window.KTOG) KTOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.KTOG) KTOG.demo(() => menuAc()); }
      else if (a === "ayar") ayarPaneli();
      else if (a === "menuyeDon") menuAc();
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "etiket") { S.ay.etiket = S.ay.etiket ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "dilSec") { if (KTDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "kalibrasyon") kalAc();
      else if (a === "kalAzalt" || a === "kalArtir") { if (kal) { kal.deger = sinir(kal.deger + (a === "kalArtir" ? 10 : -10), -120, 120); if (kal.oneri == null) kal.oneri = kal.deger; kalCiz(); } }
      else if (a === "kalSifirla") { if (kal) { kal.deger = 0; kal.oneri = 0; kalCiz(); } }
      else if (a === "kalYeniden") kalAc();
      else if (a === "kalKaydet") { if (kal) { S.ay.kaydirma = sinir(Math.round(kal.deger), -120, 120); S.ay.kayKaynak = "elle"; kaydet(); } ayarPaneli(); }
      else if (a === "devamEt") devamEt();
      else if (a === "yeniden") yenidenBasla();
      else if (a === "kosuMenu") {
        if (gunIlkKilit() && !b.dataset.onay) {
          panel("<h2>" + esc(t("duraklat.baslik")) + "</h2><p>" + esc(t("duraklat.gunOnay")) + '</p><button class="dugme" data-a="gunKal" type="button">' + esc(t("duraklat.hayir")) + '</button><button class="dugme ikinci" data-a="kosuMenu" data-onay="1" type="button">' + esc(t("duraklat.evet")) + "</button>", '[data-a="gunKal"]');
        } else kosudanCik();
      }
      else if (a === "gunKal") { faz = "oyun"; duraklat(); }
      else if (a === "anladim") { const f = kartSonra; kartSonra = null; if (f) f(); }
      else if (a === "sonraki") bolumAc(K.no + 1, {});
      else if (a === "tekrarKosu") basla(meta.ayar);
      else if (a === "paylas") paylas();
    });
    kap.addEventListener("pointerdown", e => {
      if (e.button > 0) return;
      e.preventDefault(); audio(); document.body.classList.remove("klavye"); sonGiris = performance.now();
      girisDokun("isaret", t0 != null ? olayZamani(e) - t0 : null);
    });
    kap.addEventListener("contextmenu", e => e.preventDefault());
    bDokun.addEventListener("click", e => {   // yalnız klavye / yardımcı teknoloji (fare ve dokunma pointerdown ile işlendi)
      if (e.detail !== 0 || performance.now() - sonGiris < 500) return;
      audio(); girisDokun("tik", t0 != null ? olayZamani(e) - t0 : null);
    });
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    $("b-dur").addEventListener("pointerdown", e => e.stopPropagation());
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (panelAcik()) { if (k === "Tab") odakTuzagi(e); return; }
      if (faz !== "oyun") return;
      document.body.classList.add("klavye");
      if (DOKUN_TUS(k)) {
        const o = document.activeElement;
        if (o && o !== bDokun && o !== document.body && (o.tagName === "BUTTON" || o.tagName === "A") && k !== "ArrowDown") return;   // 🏠 ve ⏸ kendi işini yapar
        e.preventDefault(); if (e.repeat) return;
        audio(); sonGiris = performance.now();
        girisDokun("klavye", t0 != null ? olayZamani(e) - t0 : null);
      }
      else if (k === "p" || k === "P" || k === "Escape") { duraklat(); e.preventDefault(); }
      else if (k === "r" || k === "R") { if (K && K.n >= 2 && K.mod !== "alistirma" && performance.now() - rBas > 1000) { rBas = performance.now(); ipucuGoster(t("duraklat.yeniden") + " (R)", 1.2); } else yenidenBasla(); }
    });
    document.addEventListener("keyup", e => {
      if (faz === "oyun" && !panelAcik() && DOKUN_TUS(e.key)) { const o = document.activeElement; if (!o || o === bDokun || o === document.body) { e.preventDefault(); sonGiris = performance.now(); } }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape") {
        if (faz === "dur") { devamEt(); e.stopPropagation(); e.preventDefault(); }
        else if (faz === "kalibrasyon") { ayarPaneli(); e.stopPropagation(); }
        else if (faz === "menu" && katman.querySelector('[data-a="menuyeDon"]')) { menuAc(); e.stopPropagation(); }
      }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    window.addEventListener("pagehide", cekFlushGizli);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { cekFlushGizli(); if (faz === "oyun" && !sanal()) { if (K && K.mod === "alistirma") { if (K.faz !== "okuma") kosuBaslat({ mod: "alistirma", tekrar: meta.tekrar | 0 }); } else duraklat(); } Ses.askiya(); } else if (faz !== "dur") Ses.baslat(); });
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }

  // ---------- çekirdek giriş noktaları ----------
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > KT.TOPLAM_BOLUM) return;
    ic("kapat"); audio();
    if (n > S.max) { if (o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true }); else basla({ mod: "bolum", no: Math.min(S.max, KT.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n });
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    basla({ mod: "gunluk", no: b.no, tohum: b.tohum, gunluk: b.anahtar, gecmis: !!b.gecmis });   // b.z ve b.r() KULLANILMAZ
  }
  function boot() {
    KTDil.baslat(); guncelleMetinler(); ekranDuzeni();
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    if (!S.gorulen.ogr && !linkli) basla({ mod: "alistirma" });   // ilk açılış: öğretici ve menü yok, doğrudan oynanabilir alıştırma tüneli
    else menuAc();
  }

  altKur();
  // ---------- test kancaları ----------
  function testBasla() { if (K && K.faz === "acik" && !K.bitti) acikGec(); if (K && faz === "oyun" && K.faz === "okuma") tunelBasla(simdi()); }
  const KTIC = {
    S: () => S, kaydet, t, esc, say, dil: k => { if (k != null && KTDil.ayarla(k)) { guncelleMetinler(); ic("dilDegisti"); if (faz === "menu" && panelAcik() && $("ck-yer")) menuAc(); } return KTDil.kod(); },
    basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz, ondalik, paylasMetni,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); ekranDuzeni(); if (b) { kap.classList.add("gizli"); ic("bekle", true); } else ic("bekle", false); },
    _test: {
      durum: () => ({ faz, mod: K && K.mod, no: K && K.no, n: K && K.n, can: K && K.can, puan: K && K.puan, seri: K && K.seri, kombo: K && K.kombo, iska: K && K.iska, bitti: K && K.bitti, kfaz: K && K.faz,
        altFaz: K ? sonAltFaz : null, t0, iptalHak: K && K.iptalHak, misafir: !!(meta && meta.misafir), ilkDeneme: !!(meta && meta.ilkDeneme), kaydirma: S.ay.kaydirma }),
      K: () => K,
      saat: f => { saatF = typeof f === "function" ? f : () => 0; sanalEk = 0; },          // sanal saat: rAF mantığı ilerletmez
      gercekSaat: () => { saatF = null; sanalEk = 0; },
      okumaGec: testBasla,                                                                   // okuma → hareket (saydam gösterimdeyse önce sonraki tünel)
      ilerle: tMs => {                                                                       // göreli zamanı o ana getirir: zamanIlerle + tek kare çizim
        testBasla(); if (!K || faz !== "oyun" || t0 == null) return [];
        if (saatF) sanalEk = t0 + tMs - saatF();
        const l = K.faz === "hareket" ? KT.zamanIlerle(K, tMs - S.ay.kaydirma) : [];
        l.forEach(sonucIsle); if (K.faz === "acik") acikBaslat();
        if (K && faz === "oyun") cizKare(simdi());
        return l;
      },
      dokunAt: tMs => { testBasla(); if (!K || faz !== "oyun" || t0 == null) return null; if (saatF) sanalEk = t0 + tMs - saatF(); const r = girisDokun("test", tMs); if (K && faz === "oyun") cizKare(simdi()); return r; },
      donma: () => { if (faz === "oyun" && K && K.faz === "hareket") duraklat(); },          // > 1 sn'lik kare boşluğunun tetiklediği yol
      hedefZamanlari: () => (K ? K.tunel.hedefler.map(h => ({ t: h.t, esik: h.esik, tam: h.tam, iyi: h.iyi, top: h.top, x: h.x })) : []),
      kaydirma: ms => { S.ay.kaydirma = sinir(Math.round(Number(ms) || 0), -120, 120); return S.ay.kaydirma; },
      kalDokun: ms => { if (kal) kalDokun(kal.bas + ms); return kal ? { n: kal.dokunus.length, oneri: kal.oneri, deger: kal.deger } : null; },
      planliSay: () => Ses.planli.length, ciz: () => { if (K && faz === "oyun") cizKare(simdi()); }, duzen: () => duzen
    }
  };
  window.KTIC = KTIC;
})();
