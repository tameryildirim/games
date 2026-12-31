"use strict";
// Eksik Parça · arayüz, ses ve akış. Oyun kuralları mantik.js içindedir (saf, testli); çizim ciz.js.
// Çekirdek bağlantısı cekim.js, öğretici + örnek oynama ogretici.js. Dışa açılan tek nesne: window.EPIC.
(function () {
  const EP = window.EP, Ciz = window.EPCiz;
  const KEY = EP.KAYIT_ANAHTAR;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COZULEN = ["", "★", "★★", "★★★"];

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = EP.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  function kaydet() {
    try {
      if (bozukHam != null) { if (depo.getItem(KEY + "-bozuk") == null) depo.setItem(KEY + "-bozuk", bozukHam); bozukHam = null; }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ---------- dil ----------
  EPDil.baslat();
  const t = (k, p) => EPDil.t(k, p);
  const kok = document.documentElement;
  const hucreAd = h => ["renk", "sekil", "boyut", "adet", "doku"].map(n => t("deger." + n + "." + h[n])).join(", ");

  // ---------- erişilebilirlik / hareket ----------
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ic = (f, ...a) => { try { return typeof EPIC[f] === "function" ? EPIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)

  // ---------- ses (WebAudio sentezi; harici dosya yok) ----------
  const Ses = {
    ac: null, mg: null, izin: false,
    baslat() {
      if (!this.izin) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended") this.ac.resume().catch(() => {});
    },
    askiya() { if (this.ac && this.ac.state === "running") this.ac.suspend().catch(() => {}); },
    ton(f, d, tip, v, gec, kay) {
      if (!this.ac || !S.ay.ses) return;
      const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
      o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
    },
    tik() { this.ton(880, .04, "square", .05); },
    dogru(z) { const f = 440 * Math.pow(2, Math.min(z, 12) / 12); this.ton(f, .09, "square", .1); this.ton(f * 1.5, .13, "square", .08, .07); },
    yanlis() { this.ton(200, .32, "sawtooth", .13, 0, 120); },
    zincirKir() { this.ton(330, .16, "triangle", .1, 0, 180); },
    kazan() { [523, 659, 784].forEach((f, i) => this.ton(f, .14, "square", .09, i * .1)); },
    kayip() { [392, 311, 233].forEach((f, i) => this.ton(f, .2, "triangle", .13, i * .15)); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.yanlis(); else if (tur === "kazan" || tur === "sandik") Ses.kazan(); else Ses.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- durum ----------
  let K = null, meta = null, faz = "menu", secim = null, fbZ = 0, balonZ = 0, oncekiOdak = null, cevapAn = 0;
  let sureT = 0, sureB = null, uretilenSay = null;
  const tahta = $("tahta"), secenekler = $("secenekler"), katman = $("katman"), kap = $("oyun-kap"), geriEl = $("geri"), mesaj = $("geri-bildirim");
  const sureAl = () => sureT + (sureB != null ? (performance.now() - sureB) / 1000 : 0);
  const sureDur = () => { sureT = sureAl(); sureB = null; };
  const sureSur = () => { if (sureB == null) sureB = performance.now(); };

  // ---------- yerleşim: --vh (iOS adres çubuğu) ----------
  function yerlestir() {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    kok.style.setProperty("--vh", Math.round(h) + "px");
  }
  window.addEventListener("resize", yerlestir); window.addEventListener("orientationchange", yerlestir);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", yerlestir);
  yerlestir();

  // ---------- metinler ----------
  function guncelleMetinler() {
    const rtl = EPDil.rtl();
    kok.lang = EPDil.kod(); kok.dir = rtl ? "rtl" : "ltr";
    document.title = t("ad");
    $("l-puan").textContent = t("hud.puan"); $("l-desen").textContent = t("hud.desen"); $("l-zincir").textContent = t("hud.zincir"); $("l-can").textContent = t("hud.can");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("b-ipucu-ad").textContent = t("oyun.ipucu"); $("b-ipucu").title = t("oyun.ipucuAlt");
    $("b-onay-ad").textContent = t("oyun.onayla");
    $("zincir").setAttribute("aria-label", t("hud.zincir"));
    tahta.setAttribute("aria-label", t("oyun.soru")); secenekler.setAttribute("aria-label", t("oyun.soru"));
    baslikGuncelle();
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (K && faz !== "menu") b = K.mod === "gunluk" ? t("oyun.gunEtiket") : K.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : t("bolumAd", { n: K.no });
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    // uzun başlıklar (ör. Rusça) üç noktayla kesilmesin: sığana kadar küçült
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }
  function hudGuncelle() {
    if (!K) return;
    $("v-puan").textContent = K.puan;
    $("v-desen").textContent = K.mod === "sonsuz" ? String(K.n + 1) : t("desenNo", { a: Math.min(EP.DESEN_SAYISI, K.n + 1), b: EP.DESEN_SAYISI });
    $("v-zincir").textContent = K.zincir;
    $("v-can").textContent = "♥".repeat(Math.max(0, K.can)) + "♡".repeat(Math.max(0, EP.CAN - K.can));
    const z = $("zincir"); z.setAttribute("aria-valuenow", K.zincir);
    $("zincir-ic").style.width = Math.min(100, Math.round(100 * Math.min(12, K.zincir) / 12)) + "%";
    $("zincir-x").textContent = K.zincir ? t("oyun.zincirX", { n: EP.carpan(K.zincir) }) : "";
    z.classList.toggle("sicak", K.zincir >= 3);
  }

  // ---------- çizim ----------
  function hucreEl(h, sinif, r, c, id) {
    const etiket = t("oyun.hucre", { r: r + 1, c: c + 1, ad: h ? hucreAd(h) : t("oyun.eksik") });
    return '<div class="hc ' + sinif + '" role="img" aria-label="' + esc(etiket) + '"' + (sinif.indexOf("eksik") >= 0 ? ' id="hc-eksik"' : "") + ">" +
      (h ? Ciz.hucreSvg(h, { id, gizle: true, renkKoru: renkKoru() }) : Ciz.bosSvg({ gizle: true })) + "</div>";
  }
  function tahtaCiz(d, dolgu, sinif) {
    let h = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (r === 2 && c === 2) h += hucreEl(dolgu || null, "eksik" + (dolgu ? " dolu " + (sinif || "") : ""), r, c, "c22");
      else h += hucreEl(d.grid[r][c], "", r, c, "c" + r + c);
    }
    tahta.innerHTML = h;
  }
  function eksikGuncelle(h, sinif) {
    const e = $("hc-eksik"); if (!e) return;
    e.className = "hc eksik" + (h ? " dolu " + (sinif || "") : "");
    e.innerHTML = h ? Ciz.hucreSvg(h, { id: "c22", gizle: true, renkKoru: renkKoru() }) : Ciz.bosSvg({ gizle: true });
    e.setAttribute("aria-label", t("oyun.hucre", { r: 3, c: 3, ad: h ? hucreAd(h) : t("oyun.eksik") }));
  }
  function seceneklerCiz(d) {
    secenekler.innerHTML = d.secenek.map((h, i) => {
      const el = K && K.elenen.indexOf(i) >= 0;
      return '<button type="button" class="secenek' + (el ? " soluk" : "") + '" data-i="' + i + '"' + (el ? " disabled" : "") + ' aria-label="' + esc(t("oyun.secenek", { n: i + 1, ad: hucreAd(h) })) + '">' +
        Ciz.hucreSvg(h, { id: "o" + i, gizle: true, renkKoru: renkKoru() }) + '<span class="no" aria-hidden="true">' + (i + 1) + "</span></button>";
    }).join("");
  }
  function araclarGuncelle() {
    const b = $("b-ipucu"), n = K ? K.ipucuHak : 0;
    $("b-ipucu-n").textContent = n > 0 ? "×" + n : "";
    b.disabled = !K || faz !== "oyun" || n <= 0 || K.elenen.length > 0;
    const o = $("b-onay"); o.classList.toggle("gizli", !S.ay.onay); o.disabled = secim == null || faz !== "oyun";
  }
  function mesajYaz(m, sinif) { mesaj.textContent = m || ""; mesaj.className = sinif || ""; }
  function ipucuMetin(m, sn) {   // kısa bağlamsal balon: geri bildirim satırında
    mesajYaz(m, "balon"); clearTimeout(balonZ);
    balonZ = setTimeout(() => { if (mesaj.className === "balon" && mesaj.textContent === m) mesajYaz(""); }, (sn || 3.4) * 1000);
  }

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
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu);
    document.body.classList.toggle("oyunda", !menu);
    $("b-dur").style.visibility = menu || faz === "sonuc" || faz === "demo" ? "hidden" : "visible";
    baslikGuncelle();
  }

  // ---------- menü ----------
  function ozetSatiri() {
    const toplam = Object.keys(S.y).length, p = [];
    p.push(t("menu.ilerleme", { a: toplam, b: EP.TOPLAM_BOLUM }));
    if (S.rekor) p.push(t("menu.rekor", { n: S.rekor }));
    if (S.enZincir) p.push(t("menu.enZincir", { n: S.enZincir }));
    return p.map(esc).join(" · ");
  }
  function menuAc() {
    faz = "menu"; clearTimeout(fbZ); kap.classList.add("gizli"); ic("bekle", false); ekranDuzeni();
    const ilk = S.max <= 1 && !Object.keys(S.y).length;
    let gun = "";
    try { const C = typeof Cekicilik !== "undefined" ? Cekicilik : null; if (C && C.gunlukSonuc(C.bugun())) gun = '<p class="alt gb">📅 ' + esc(t("menu.gunlukBitti")) + "</p>"; } catch (e) {}
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>▶ ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="sonsuz" type="button"><span>♾️ ' + esc(t("menu.sonsuz")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button></div>" +
      '<div class="ck-satir" id="ck-yer"></div>' + gun + '<p class="alt ozet">' + ozetSatiri() + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
  }

  // ---------- ayarlar ----------
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v) => '<div class="satir"><span>' + esc(ad) + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === EPDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === EPDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("onay", t("ay.onay"), S.ay.onay) +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button>", '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else if (K && (faz === "oyun" || faz === "geri") && (ad === "renkKoru")) { tahtaYenidenCiz(); }
  }
  function tahtaYenidenCiz() {
    if (!K || !K.desen) return;
    const dolgu = fbDurum && fbDurum.dolgu ? fbDurum.dolgu : (secim != null && S.ay.onay ? K.desen.secenek[secim] : null);
    tahtaCiz(K.desen, dolgu, fbDurum ? "otur" : "onizleme"); seceneklerCiz(K.desen); if (fbDurum) secenekDurumlari();
  }

  // ---------- koşu ----------
  let fbDurum = null;
  function basla(ayar) {
    ayar = ayar || {};
    clearTimeout(fbZ); clearTimeout(balonZ); fbDurum = null; secim = null;
    EPOGdur();
    ic("bekle", true);
    const a = { mod: ayar.mod || "bolum", no: ayar.no, tohum: ayar.tohum, gunluk: ayar.gunluk };
    if (a.mod === "sonsuz") a.bas = Date.now() >>> 0;   // rastgelelik kaynağı yalnız bu bir noktada (oturum tohumu)
    K = EP.kosuYeni(a);
    meta = { ayar: Object.assign({}, ayar), misafir: !!ayar.misafir, gecmis: !!ayar.gecmis, say: { dogru: 0, ikiKural: 0, ucKural: 0, dortKural: 0, ince: 0 }, sure: 0 };
    sureT = 0; sureB = null;
    panelKapat(); faz = "oyun"; ekranDuzeni(); kap.classList.remove("gizli");
    desenGoster(true);
  }
  function desenGoster(ilk) {
    const d = K.desen; secim = null; fbDurum = null; clearTimeout(fbZ);
    kap.classList.remove("fb"); geriEl.classList.add("gizli"); geriEl.innerHTML = "";
    tahtaCiz(d, null); seceneklerCiz(d); mesajYaz(""); hudGuncelle(); faz = "oyun"; araclarGuncelle();
    sureT = 0; sureB = performance.now();
    if (document.hidden) { duraklat(); return; }
    // bağlamsal balonlar (yalnız misafir olmayan, kayda yazılan koşuda; bir kez)
    if (!meta.misafir && K.mod === "bolum" && K.no === 1 && K.n === 0) balon("b1");
    if (ilk && !meta.misafir && K.mod === "bolum" && K.n === 0) yeniKavram();
  }
  function balon(id) {
    if (S.gorulen.balon[id]) return false;
    S.gorulen.balon[id] = 1; kaydet(); ipucuMetin(t("balon." + id), 4);
    if (id === "b1") setTimeout(() => { if (faz === "oyun" && !S.gorulen.balon.b2) { S.gorulen.balon.b2 = 1; kaydet(); ipucuMetin(t("balon.b2"), 3.4); } }, 4200);
    return true;
  }
  function yeniKavram() {
    const y = K.desen && K.mod === "bolum" ? EP.profil(K.no).yeni : null;
    if (!y || S.gorulen.balon["y_" + y]) return;
    S.gorulen.balon["y_" + y] = 1; kaydet();
    sureDur(); faz = "balon";
    panel('<h2>💡 ' + esc(t("yeni." + y).split(":")[0]) + '</h2><p>' + esc(t("yeni." + y)) + '</p><button class="dugme" data-a="anladim" type="button">' + esc(t("yeni.anladim")) + "</button>", '[data-a="anladim"]');
  }
  function cevapVer(i) {
    if (faz !== "oyun" || !K) return;
    const d = K.desen;
    if (K.elenen.indexOf(i) >= 0) return;
    if (S.ay.onay && secim !== i) { secim = i; secenekIsaret(); eksikGuncelle(d.secenek[i], "onizleme"); mesajYaz(t("oyun.onayIstem"), "balon"); araclarGuncelle(); Ses.tik(); return; }
    const sn = sureAl(), once = K.zincir;
    const r = EP.cevapla(K, i, sn);
    if (!r) return;
    sureDur(); meta.sure += sn; faz = "geri"; clearTimeout(balonZ);
    if (!meta.misafir) {
      S.ist.desen++; if (r.dogru) { S.ist.dogru++; } else S.ist.yanlis++;
      if (r.dogru) {
        if (d.k >= 2) S.sayac.ikiKural++; if (d.k >= 3) S.sayac.ucKural++; if (d.k >= 4) S.sayac.dortKural++; if (d.ince >= 1) S.sayac.ince++;
      }
      S.enZincir = Math.max(S.enZincir, K.enZincir);
      kaydet();
    }
    if (r.dogru) {
      meta.say.dogru++; if (d.k >= 2) meta.say.ikiKural++; if (d.k >= 3) meta.say.ucKural++; if (d.k >= 4) meta.say.dortKural++; if (d.ince >= 1) meta.say.ince++;
    }
    fbDurum = { r, i, dolgu: d.hedef }; cevapAn = performance.now();
    secim = null; eksikGuncelle(d.hedef, "otur"); secenekDurumlari(); hudGuncelle(); araclarGuncelle();
    if (r.dogru) {
      Ses.dogru(K.zincir); titre(12); if (K.zincir === 5 || K.zincir === 10 || K.zincir === 20) titre([20, 30, 20]);
      mesajYaz(t("oyun.dogru") + " +" + r.puan + (r.carpan > 1 ? " · " + t("oyun.zincirX", { n: r.carpan }) : "") + (r.hiz >= 30 ? " · " + t("oyun.hizli", { n: r.hiz }) : ""), "iyi");
      puanUc("+" + r.puan);
      if (!meta.misafir && K.mod === "bolum" && K.no === 1) balon("b3");
      fbZ = setTimeout(ilerle, r.bitti ? 1100 : 700);
    } else {
      Ses.yanlis(); if (once > 0) setTimeout(() => Ses.zincirKir(), 160); titre([60, 40, 60]);
      if (!azHareket()) { tahta.classList.remove("sars"); void tahta.offsetWidth; tahta.classList.add("sars"); }
      mesajYaz("");
      geriPaneliGoster(d, once);
      fbZ = setTimeout(ilerle, 4000);
    }
  }
  function secenekIsaret() { secenekler.querySelectorAll(".secenek").forEach(b => b.classList.toggle("secili", +b.dataset.i === secim)); }
  function secenekDurumlari() {
    if (!fbDurum) return;
    secenekler.querySelectorAll(".secenek").forEach(b => {
      const i = +b.dataset.i; b.classList.remove("secili", "dogru", "yanlis");
      if (i === K.desen.dogru || (fbDurum.r.dogru && i === fbDurum.i)) b.classList.add("dogru");
      else if (i === fbDurum.i) b.classList.add("yanlis");
    });
  }
  function puanUc(m) {
    if (azHareket()) return;
    const e = document.createElement("div"); e.className = "puanuc"; e.textContent = m; $("alan").appendChild(e); setTimeout(() => e.remove(), 800);
  }
  function geriPaneliGoster(d, once) {
    const names = [], chips = [];
    EP.kuralCipleri(d).forEach(c => { if (c.tur === "sabit") names.push(t("nit." + c.nit)); else chips.push('<li>' + esc(t("kural." + c.tur, { n: t("nit." + c.nit) })) + "</li>"); });
    if (names.length) chips.push('<li class="sbt">' + esc(t("kural.sabit", { n: names.join(" · ") })) + "</li>");
    let not = "";
    if (!meta.misafir && K.mod === "bolum" && K.no === 1 && !S.gorulen.balon.b4) { S.gorulen.balon.b4 = 1; kaydet(); not = '<p class="not">' + esc(t("balon.b4")) + "</p>"; }
    geriEl.innerHTML = '<div class="gb-ust"><b>' + esc(t("oyun.yanlis")) + "</b> · " + esc(t("oyun.dogruBuydu")) + (K.can > 0 ? " · ♥" + K.can : "") + (once > 0 ? " · " + esc(t("oyun.zincirKirildi")) : "") + "</div>" +
      '<div class="gb-b">' + esc(t("acikla.baslik")) + '</div><ul class="cipler">' + chips.join("") + "</ul>" + not +
      '<button class="dugme" data-a="devam" type="button">' + esc(t("oyun.sonraki")) + " ▶</button>";
    geriEl.classList.remove("gizli"); kap.classList.add("fb");
    const b = geriEl.querySelector("button"); if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    geriEl.setAttribute("role", "status");
  }
  function ilerle() {
    if (faz !== "geri" || !K) return;
    clearTimeout(fbZ);
    if (K.bitti) { bitir(); return; }
    desenGoster(false);
  }
  function ipucuAl() {
    if (faz !== "oyun" || !K || !EP.ipucuKullan(K)) return;
    secim = null; seceneklerCiz(K.desen); eksikGuncelle(null); mesajYaz(t("oyun.ipucuAlt"), "balon"); hudGuncelle(); araclarGuncelle(); Ses.tik();
    ic("ol", "ipucu", {});
  }

  // ---------- koşu sonu ----------
  function cekFlush() {
    if (!meta || meta.misafir) return;
    const s = meta.say;
    if (s.dogru) ic("ol", "dogru", { miktar: s.dogru });
    if (s.ikiKural) ic("ol", "ikiKural", { miktar: s.ikiKural });
    if (s.ucKural) ic("ol", "ucKural", { miktar: s.ucKural });
    if (s.dortKural) ic("ol", "dortKural", { miktar: s.dortKural });
    if (s.ince) ic("ol", "ince", { miktar: s.ince });
    meta.say = { dogru: 0, ikiKural: 0, ucKural: 0, dortKural: 0, ince: 0 };
  }
  const KART_SIRA = [["oruntu", 1], ["satir", 5], ["latin", 9], ["iki", 13], ["set", 25], ["ince", 37]];
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {};
      const en = S.bitti120 ? EP.TOPLAM_BOLUM : S.max - 1;
      for (const [id, esik] of KART_SIRA) if (en >= esik && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }
  function bitir() {
    faz = "sonuc"; sureDur(); clearTimeout(fbZ); fbDurum = null; ekranDuzeni();
    const yaz = !meta.misafir, sn = Math.round(meta.sure);
    let yeniRekor = false, tam = K.bitti === "tamam";
    if (K.mod === "sonsuz") {
      if (yaz) {
        S.ist.sonsuzKosu++; if (K.puan > S.rekor) { S.rekor = K.puan; yeniRekor = true; } S.enSonsuz = Math.max(S.enSonsuz, K.dogruSayisi); S.enZincir = Math.max(S.enZincir, K.enZincir); kaydet();
      }
      cekFlush(); ic("ol", "oyun", { miktar: 1 }); ic("yenile");
      Ses.kayip(); titre([80, 50, 80]);
    } else if (tam) {
      if (yaz && K.mod === "bolum") {
        const eski = S.y[K.no] || 0; S.y[K.no] = Math.max(eski, K.yildiz);
        if (K.no === S.max) S.max = Math.min(EP.TOPLAM_BOLUM, K.no + 1);
        if (K.no >= EP.TOPLAM_BOLUM) S.bitti120 = true;
        S.ist.bolum++;
      } else if (yaz && K.mod === "gunluk") S.ist.bolum++;
      if (yaz && K.hata === 0) S.sayac.kusursuz++;
      if (yaz) { S.enZincir = Math.max(S.enZincir, K.enZincir); kaydet(); }
      cekFlush();
      const o = { no: K.no, yildiz: K.yildiz, ipucu: K.ipucu, hamle: K.kayit.length, sure: sn };
      if (K.mod === "gunluk") o.gunluk = K.gunluk || true;
      if (meta.misafir) o.misafir = true;
      ic("ol", "bolumBitti", o);
      if (yaz && K.hata === 0) ic("ol", "kusursuz", {});
      if (yaz && K.mod === "bolum") kartTetik();
      ic("yenile");
      Ses.kazan(); titre(40);
    } else {
      cekFlush(); ic("ol", "tekrar", {}); Ses.kayip(); titre([80, 50, 80]);
    }
    kap.classList.add("gizli");
    sonucPaneli(yeniRekor);
    ic("bekle", false);
  }
  function sonucPaneli(yeniRekor) {
    const tam = K.bitti === "tamam", satirlar = [];
    const sat = (a, v) => '<li><span>' + esc(a) + "</span><b>" + esc(v) + "</b></li>";
    let baslik, yildiz = "", bt = "";
    if (K.mod === "sonsuz") {
      baslik = t("sonuc.sonsuzBitti"); satirlar.push(sat(t("sonuc.desenler"), K.dogruSayisi), sat(t("sonuc.puan"), K.puan), sat(t("sonuc.zincirEn"), K.enZincir));
      bt = '<button class="dugme" data-a="tekrarSonsuz" type="button">' + esc(t("sonuc.yenidenOyna")) + "</button>";
    } else if (tam) {
      baslik = K.mod === "gunluk" ? t("sonuc.gunTamam") : t("sonuc.bolumTamam");
      yildiz = '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + K.yildiz + "/3") + '">' + ["★", "★", "★"].map((s, i) => '<i class="' + (i < K.yildiz ? "ac" : "") + '">' + s + "</i>").join("") + "</div>";
      satirlar.push(sat(t("sonuc.puan"), K.puan), sat(t("sonuc.hata"), K.hata), sat(t("sonuc.zincirEn"), K.enZincir));
      if (K.mod === "bolum" && !meta.misafir && K.no < EP.TOPLAM_BOLUM) bt += '<button class="dugme" data-a="sonraki" type="button">' + esc(t("sonuc.sonraki")) + " ▶</button>";
      bt += '<button class="dugme ' + (bt ? "ikinci" : "") + '" data-a="tekrarKosu" type="button">' + esc(t("sonuc.yenidenOyna")) + "</button>";
    } else {
      baslik = t("sonuc.bolumBitmedi"); satirlar.push(sat(t("sonuc.puan"), K.puan), sat(t("sonuc.zincirEn"), K.enZincir));
      bt = '<button class="dugme" data-a="tekrarKosu" type="button">' + esc(t("sonuc.tekrar")) + "</button>";
    }
    panel("<h2>" + esc(baslik) + "</h2>" + yildiz + (yeniRekor ? '<div class="rekor">' + esc(t("sonuc.yeniRekor")) + "</div>" : "") + '<ul class="liste">' + satirlar.join("") + "</ul>" + bt +
      '<button class="dugme ikinci" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", ".dugme");
  }

  // ---------- duraklat ----------
  function duraklat() {
    if (faz !== "oyun" || !K) return;
    sureDur(); faz = "dur"; Ses.askiya();
    panel("<h2>" + esc(t("duraklat.baslik")) + '</h2><button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + '</button><button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + '</button><button class="dugme ikinci" data-a="kosuMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() { if (faz !== "dur" && faz !== "balon") return; panelKapat(); faz = "oyun"; Ses.baslat(); sureSur(); }
  function kosudanCik() { cekFlush(); ic("bekle", false); clearTimeout(fbZ); K = null; fbDurum = null; menuAc(); }

  // ---------- giriş ----------
  function altKur() {
    katman.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "sonsuz") basla({ mod: "sonsuz" });
      else if (a === "nasil") { if (window.EPOG) EPOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.EPOG) EPOG.demo(() => menuAc()); }
      else if (a === "ayar") ayarPaneli();
      else if (a === "menuyeDon") { clearTimeout(fbZ); K = K && faz === "sonuc" ? null : K; menuAc(); }
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "onay") { S.ay.onay = S.ay.onay ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "dilSec") { if (EPDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "devamEt") devamEt();
      else if (a === "yeniden") { const ay = meta.ayar; basla(ay); }
      else if (a === "kosuMenu") kosudanCik();
      else if (a === "anladim") devamEt();
      else if (a === "sonraki") bolumAc(K.no + 1, {});
      else if (a === "tekrarKosu") basla(meta.ayar);
      else if (a === "tekrarSonsuz") basla({ mod: "sonsuz" });
    });
    secenekler.addEventListener("pointerdown", e => {
      const b = e.target.closest(".secenek"); if (!b || b.disabled) return;
      e.preventDefault(); audio(); document.body.classList.remove("klavye"); cevapVer(+b.dataset.i);
    });
    secenekler.addEventListener("click", e => {   // klavye/ekran okuyucu: Enter ve Boşluk tıklama üretir (fare/dokunma zaten pointerdown ile işlendi)
      const b = e.target.closest(".secenek"); if (!b || b.disabled || e.detail !== 0) return; audio(); cevapVer(+b.dataset.i);
    });
    geriEl.addEventListener("click", e => { if (e.target.closest("[data-a=devam]")) { if (e.detail > 0 && performance.now() - cevapAn < 450) return; audio(); ilerle(); } });   // dokunuşun hayalet tıklaması, altta beliren "Devam"ı atlatmasın
    geriEl.addEventListener("pointerdown", () => clearTimeout(fbZ));
    kap.addEventListener("pointerdown", e => { if (faz === "geri" && fbDurum && fbDurum.r.dogru && !e.target.closest("button")) ilerle(); });
    $("b-ipucu").addEventListener("click", () => { audio(); ipucuAl(); });
    $("b-onay").addEventListener("click", () => { audio(); if (secim != null) cevapVer(secim); });
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (panelAcik()) { if (k === "Tab") odakTuzagi(e); return; }
      if (faz === "oyun") {
        document.body.classList.add("klavye");
        if (k >= "1" && k <= "4") { audio(); cevapVer(+k - 1); e.preventDefault(); }
        else if (k === "h" || k === "H") { audio(); ipucuAl(); }
        else if (k === "p" || k === "P" || k === "Escape") { duraklat(); }
        else if (k === "ArrowRight" || k === "ArrowLeft") {
          const l = [...secenekler.querySelectorAll(".secenek:not(:disabled)")]; if (!l.length) return;
          let i = l.indexOf(document.activeElement); i = i < 0 ? 0 : (i + (k === "ArrowRight" ? 1 : l.length - 1)) % l.length; l[i].focus(); e.preventDefault();
        }
      } else if (faz === "geri") {
        if (k === "n" || k === "N" || k === "Enter" || k === " ") { if (document.activeElement && document.activeElement.tagName === "BUTTON" && k !== "n" && k !== "N") return; ilerle(); e.preventDefault(); }
      }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape" && (faz === "menu" ? !!katman.querySelector('[data-a="menuyeDon"]') : faz === "dur")) { if (faz === "dur") devamEt(); else menuAc(); e.stopPropagation(); }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun") duraklat(); Ses.askiya(); } });
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }
  function EPOGdur() { try { if (window.EPOG && EPOG.dur) EPOG.dur(); } catch (e) {} }

  // ---------- çekirdek giriş noktaları ----------
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > EP.TOPLAM_BOLUM) return;
    ic("kapat"); audio();
    if (n > S.max) { if (o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true }); else basla({ mod: "bolum", no: Math.min(S.max, EP.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n });
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    basla({ mod: "gunluk", no: b.no, tohum: b.tohum, gunluk: b.anahtar, gecmis: !!b.gecmis });
  }
  function boot() {
    EPDil.baslat(); guncelleMetinler(); ekranDuzeni();
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    menuAc();
    if (!S.gorulen.ogr && !linkli && window.EPOG) EPOG.nasil(0, () => { S.gorulen.ogr = 1; kaydet(); menuAc(); }, true);
  }

  altKur();
  const EPIC = {
    S: () => S, kaydet, t, esc, dil: () => EPDil.kod(), basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, hucreAd, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); ekranDuzeni(); if (b) { kap.classList.add("gizli"); ic("bekle", true); } else ic("bekle", false); },
    _test: {
      dogruIndex: () => (K && K.desen ? K.desen.dogru : -1),
      yanlisIndex: () => (K && K.desen ? [0, 1, 2, 3].find(i => i !== K.desen.dogru && K.elenen.indexOf(i) < 0) : -1),
      durum: () => ({ faz, mod: K && K.mod, n: K && K.n, can: K && K.can, puan: K && K.puan, zincir: K && K.zincir, bitti: K && K.bitti, secim }),
      K: () => K
    }
  };
  window.EPIC = EPIC;
})();
