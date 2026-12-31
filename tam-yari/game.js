"use strict";
// Tam Yarı · arayüz, giriş, saat, ses, akış, kayıt yazma. Kurallar mantik.js (saf, testli), çizim ciz.js.
// Çekirdek köprüsü cekim.js, öğretici + örnek oynama ogretici.js. Dışa açılan tek nesne: window.TYIC.
// Rastgeleliğin ve duvar saatinin tek giriş noktası burasıdır (sonsuz/antrenman tohumu, oturum kimliği, tarih).
(function () {
  const TY = window.TY, Ciz = window.TYCiz;
  const KEY = TY.KAYIT_ANAHTAR, N = TY.SEKIL_SAYISI, KUYRUK_PAYI = 50, MX = TY.CIZGI_X, MY = TY.MERKEZ_Y;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sinir = TY.sinir;
  const CK = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);

  // ---------- saat (testte değiştirilebilir) ----------
  let saatF = null, damgaF = null, tarihF = null, telafiAcik = true;
  const simdi = () => (saatF ? saatF() : performance.now());
  const tarih = () => (tarihF ? tarihF() : new Date());
  function olayZamani(e) {
    const s = simdi(); let ts = damgaF ? damgaF(e) : (e ? e.timeStamp : NaN);
    if (saatF && !damgaF) return s;
    return Number.isFinite(ts) && s - ts >= 0 && s - ts <= 1500 ? ts : s;
  }

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = TY.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  const oturum = Date.now().toString(36) + Math.floor(Math.random() * 1e9).toString(36);
  const iki = n => (n < 10 ? "0" : "") + n;
  function gunBilgi() {
    const d = tarih(); let b = null;
    try { if (CK() && !tarihF) b = CK().bugun(); } catch (e) {}
    if (!b) b = d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate());
    const saat = d.getHours(), dun = TY.gunEkle(b, -1);
    return { bugun: b, dun, saat, sayilirlar: saat < 1 ? [b, dun] : [b] };
  }
  function kaydet() {
    try {
      TY.gunAcikEskiKapat(S, gunBilgi().sayilirlar);   // eski güne ait yarım günlük burada (yüklemede değil) kapanır
      TY.budama(S.ort, 800); TY.budama(S.gun, 800);
      if (bozukHam != null) { { const y = KEY + "-bozuk", y2 = y + "-2", y3 = y + "-3"; const o1 = depo.getItem(y), o2 = depo.getItem(y2); if (o2 != null) depo.setItem(y3, o2); if (o1 != null) depo.setItem(y2, o1); depo.setItem(y, bozukHam); } bozukHam = null; }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ---------- dil ve biçim ----------
  TYDil.baslat();
  const t = (k, p) => TYDil.t(k, p);
  const kok = document.documentElement;
  let nf = null, nf0 = null, nfKod = "";
  function nfKur() { const kod = TYDil.kod(); if (nfKod === kod) return; nfKod = kod; try { nf = new Intl.NumberFormat(kod + "-u-nu-latn", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); nf0 = new Intl.NumberFormat(kod + "-u-nu-latn", { maximumFractionDigits: 0 }); } catch (e) { nf = nf0 = null; } }
  const onda = v => { nfKur(); return nf ? nf.format(v / 10) : (v / 10).toFixed(1); };   // onda → "49,6"
  const tamSayi = v => { nfKur(); return nf0 ? nf0.format(v) : String(v); };
  function tarihYaz(anahtar) {
    try { const p = anahtar.split("-").map(Number); return new Intl.DateTimeFormat(TYDil.kod() + "-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date(p[0], p[1] - 1, p[2])); } catch (e) { return anahtar; }
  }

  // ---------- erişilebilirlik / hareket ----------
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const karsit = () => cls("ck-yuksek-karsitlik");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ic = (f, ...a) => { try { return typeof TYIC[f] === "function" ? TYIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)

  // ---------- ses (WebAudio sentezi; harici dosya yok) ----------
  const Ses = {
    ac: null, mg: null, izin: false, gb: null,
    baslat() {
      if (!this.izin || !S.ay.ses) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended") this.ac.resume().catch(() => {});
    },
    askiya() { if (this.ac && this.ac.state === "running") this.ac.suspend().catch(() => {}); },
    ton(f, d, tip, v, gec, kay) {
      if (!this.ac || !S.ay.ses) return;
      const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
      o.type = tip || "sine"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .12, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
    },
    gurultu(d, gec, v) {   // bant geçiren gürültü patlaması (makas)
      if (!this.ac || !S.ay.ses) return;
      const a = this.ac;
      if (!this.gb) { const n = Math.floor(a.sampleRate * .1), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); let s = 12345; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; x[i] = s / 0x3fffffff - 1; } this.gb = b; }
      const k = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
      k.buffer = this.gb; f.type = "bandpass"; f.frequency.value = 4500; f.Q.value = 1.2;
      g.gain.setValueAtTime(v || .3, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      k.connect(f); f.connect(g); g.connect(this.mg); k.start(t0); k.stop(t0 + d + .01);
    },
    tik() { this.ton(880, .03, "square", .04); },
    makas() { this.gurultu(.025, 0, .35); this.gurultu(.025, .045, .3); this.ton(2200, .03, "square", .05, .04, 900); },
    sayac() { for (let i = 0; i < 6; i++) this.ton(1200, .015, "square", .025, .06 * i); },
    kusursuz(seri) { const c = Math.pow(2, Math.min(8, Math.max(0, seri - 1)) / 12); [880, 1320, 1760].forEach((f, i) => this.ton(f * c, .28, "sine", .09, .1 + i * .06)); },
    tam() { [880, 1320, 1760, 2640].forEach((f, i) => this.ton(f, .45, "sine", .09, .1 + i * .07)); },
    yakin(f) { this.ton(f, .16, "triangle", .1, .1); },
    uzak() { this.ton(140, .18, "sawtooth", .12, .08, 90); },
    kacti() { this.ton(500, .26, "sine", .12, 0, 160); },
    erken() { this.ton(300, .02, "square", .06); },
    seriBitti() { this.ton(420, .14, "triangle", .08, .22, 240); },
    havuzAz() { this.ton(180, .04, "square", .06); },
    can() { this.ton(660, .1, "sine", .1, .3); this.ton(990, .14, "sine", .1, .4); },
    kazan() { [523, 659, 784].forEach((f, i) => this.ton(f, .16, "triangle", .1, i * .11)); },
    kayip() { [392, 311, 233].forEach((f, i) => this.ton(f, .2, "triangle", .12, i * .15)); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) { if (!Ses.izin) return; Ses.baslat(); if (tur === "hata") Ses.uzak(); else if (tur === "kazan" || tur === "sandik") Ses.kazan(); else Ses.tik(); }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- durum ----------
  // faz: menu | kayma | serbest | fb (sonuç canlandırması) | bekle (antrenman: düğme bekler) | dur | sonuc | demo
  let K = null, meta = null, faz = "menu", sek = null, son = null, bitis = null, basladi = false;
  let tBas = 0, devamAn = 0, donukTk = null, durSay = 0, durOnce = null, durTk = 0, hayaletBit = 0, el = null, kalanBuyutec = null, bantZ = 0, panelAn = 0, hedefOnce = -1, gbSayac = null, gbTut = null;
  let sb = null;   // serbest kesik: { bas, sure, gecen, p1, p2, pid, klav }
  let oncekiOdak = null, rovansEnIyi = {};
  const katman = $("katman"), kap = $("oyun-kap"), sahneKap = $("sahne-kap"), cv = $("cv"), gb = $("geri-bildirim"), bant = $("bant"), araclar = $("araclar"), alanEl = $("alan");
  let ctx = null, W = 0, desen = null, nokta = null;

  // ---------- yerleşim: --vh (iOS adres çubuğu) + tuval ----------
  function yerlestir() {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    kok.style.setProperty("--vh", Math.round(h) + "px");
    tuvalKur();
  }
  function tuvalKur() {
    const r = sahneKap.getBoundingClientRect(); if (!(r.width > 0)) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(100, Math.round(r.width * dpr));
    if (w !== W || !ctx) { W = w; cv.width = cv.height = w; ctx = cv.getContext("2d"); desen = Ciz.desenUret(ctx, w / 100 / (dpr), "#fff"); nokta = Ciz.noktaDesen(ctx, w / 100 / dpr, "#fff"); }
  }
  window.addEventListener("resize", yerlestir); window.addEventListener("orientationchange", yerlestir);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", yerlestir);
  try { new ResizeObserver(() => tuvalKur()).observe(sahneKap); } catch (e) {}

  // ---------- metinler ----------
  function guncelleMetinler() {
    kok.lang = TYDil.kod(); kok.dir = TYDil.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    $("l-havuz").textContent = t("hud.havuz"); $("l-seri").textContent = t("hud.seri"); $("l-puan").textContent = t("hud.puan");
    $("hb-seri").setAttribute("aria-label", t("hud.seri")); $("hb-puan").setAttribute("aria-label", t("hud.puan")); $("havuz").setAttribute("aria-label", t("hud.havuz"));
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("b-yeniden").setAttribute("aria-label", t("yeniden")); $("b-yeniden").title = t("yeniden");
    baslikGuncelle(); hedefOnce = -1; if (K && sek) { hedefGuncelle(false); hudGuncelle(); araclarGuncelle(); }
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (K && meta && faz !== "menu" && faz !== "demo") b = meta.mod === "gunluk" ? t("oyun.gunEtiket") : meta.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : meta.mod === "antrenman" ? t("oyun.antEtiket") : meta.mod === "rovans" ? t("oyun.rovansEtiket") : t("bolumAd", { n: meta.no });
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }
  const NOKTA_SINIF = { tam: "k", kusursuz: "k", kilpayi: "y", iyi: "y", uzak: "u", kacti: "x" };
  function hudGuncelle() {
    if (!K) return;
    const hv = $("havuz"), icEl = $("havuz-ic");
    if (K.havuzVar) {
      const o = sinir(K.havuz / Math.max(1, K.havuz0), 0, 1);
      icEl.style.width = Math.round(100 * Math.min(1, o)) + "%"; $("v-havuz").textContent = onda(Math.max(0, K.havuz));
      hv.setAttribute("aria-valuenow", Math.round(100 * o)); hv.classList.toggle("az", o < .25); hv.classList.remove("yok"); $("l-havuz").textContent = t("hud.havuz");
    } else {
      icEl.style.width = "0"; hv.classList.add("yok"); hv.classList.remove("az"); $("l-havuz").textContent = t("sonuc.toplam"); $("v-havuz").textContent = onda(K.toplamOnda);
    }
    const l = K.kesimler.slice(-N), bas = K.kesimler.length - l.length, onlu = meta.mod === "bolum" || meta.mod === "gunluk"; let h = "";
    for (let i = 0; i < N; i++) { const k = onlu ? K.kesimler[i] : l[i]; h += '<i class="' + (k ? NOKTA_SINIF[k.sinif] : (onlu && i === K.i && !K.bitti ? "s" : "")) + '"></i>'; }
    $("noktalar").innerHTML = h;
    $("v-seri").textContent = "×" + TY.carpan(K.seri); $("hb-seri").classList.toggle("sicak", K.seri >= 2); $("hb-seri").classList.toggle("altin", K.seri >= 5);
    $("v-puan").textContent = meta.mod === "sonsuz" ? tamSayi(meta.k0 + bas + l.length) + " · " + tamSayi(K.puan) : tamSayi(K.puan);
  }
  function hedefGuncelle(vurgu) {
    if (!sek) return;
    const h = sek.hedef, e = $("hedef"), svg = Ciz.hedefSvg(h.p, h.yuzde ? 0 : h.payda, { renkKoru: renkKoru(), id: "o" });
    $("hedef-pasta").innerHTML = svg.pasta; $("hedef-cubuk").innerHTML = svg.cubuk;
    $("hedef-kesir").textContent = h.yuzde ? "%" + Math.round(h.p * 100) : h.pay + "/" + h.payda;
    const n = Math.round(h.p * 100);
    e.setAttribute("aria-label", sek.kip === "serbest" ? t("oyun.hedefSerbest", { n, m: 100 - n }) : t("oyun.hedef", { n }));
    e.classList.toggle("final", !!sek.final);
    if (vurgu && hedefOnce !== -1 && hedefOnce !== h.binde) { e.classList.remove("vur"); void e.offsetWidth; e.classList.add("vur"); setTimeout(() => e.classList.remove("vur"), 420); }
    hedefOnce = h.binde;
  }
  function bantGoster(metin, sn, sinif) {
    clearTimeout(bantZ); bant.textContent = metin; bant.className = sinif || "";
    bantZ = setTimeout(() => { bant.className = "gizli"; }, (sn || 2.5) * 1000);
  }
  const bantGizle = () => { clearTimeout(bantZ); bant.className = "gizli"; };
  function balon(id, sn) {   // bağlamsal balon: bir kez; saati durdurmaz
    if (!meta || !meta.kayit || S.gorulen.balon[id]) return false;
    S.gorulen.balon[id] = 1; if (S.gorulen.ilk) kaydet();
    bantGoster(t("balon." + id), sn || 2.5, "balon"); return true;
  }
  function gbYaz(html, sinif) { gb.innerHTML = html || ""; gb.className = sinif || ""; }

  // ---------- paneller (modal) ----------
  function panel(html, odak, sinif) {
    if (!katman.classList.contains("acik")) oncekiOdak = document.activeElement;
    katman.classList.add("acik");
    katman.innerHTML = '<div class="panel ' + (sinif || "") + '" role="dialog" aria-modal="true">' + html + "</div>";
    const p = katman.firstChild, b = p.querySelector("h1, h2"); if (b) { if (!b.id) b.id = "p-baslik"; p.setAttribute("aria-labelledby", b.id); }
    const f = (odak && p.querySelector(odak)) || p.querySelector("button, a[href]"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    p.scrollTop = 0; panelAn = simdi();
    return p;
  }
  function panelKapat() {
    katman.classList.remove("acik"); katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus && o !== document.body) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  const panelAcik = () => katman.classList.contains("acik");
  function ekranDuzeni() {
    const menu = faz === "menu", b = document.body;
    b.classList.toggle("menude", menu); b.classList.toggle("oyunda", !menu);
    const kosu = faz === "kayma" || faz === "serbest" || faz === "fb" || faz === "bekle";
    $("b-dur").style.visibility = kosu ? "visible" : "hidden";
    $("b-yeniden").style.visibility = kosu && meta && meta.mod !== "gunluk" && meta.mod !== "rovans" ? "visible" : "hidden";
    baslikGuncelle();
  }

  // ---------- menü ----------
  const toplamTam = () => Object.keys(S.tam).reduce((a, k) => a + (S.tam[k] || 0), 0);
  function gozMetni() { const g = TY.gozAyari(S.son); return g.ortOnda == null ? null : onda(Math.round(g.ortOnda)) + " · " + t("unvan." + g.unvan); }
  function menuAc() {
    faz = "menu"; K = null; sek = null; son = null; bitis = null; sb = null; kap.classList.add("gizli"); bantGizle(); araclar.className = "gizli"; ic("bekle", false); ekranDuzeni();
    const ilk = S.max <= 1 && !Object.keys(S.y).length, g = gunBilgi(), p = [];
    p.push(t("menu.ilerleme", { a: Object.keys(S.y).length, b: TY.TOPLAM_BOLUM }));
    const gm = gozMetni(); if (gm) p.push(t("menu.gozAyari", { n: gm }));
    if (S.rekor.sonsuzKesim) p.push(t("menu.rekor", { n: S.rekor.sonsuzKesim }));
    let gun = "";
    if (S.gun[g.bugun]) gun = '<button class="gun-satir" data-a="gunPaylas" type="button">📅 ' + esc(t("menu.gunlukBitti", { n: onda(S.gun[g.bugun].s) })) + " · 📤</button>";
    else if (S.gunAcik && S.gunAcik.a === g.bugun) gun = '<p class="alt gs">📅 ' + esc(t("menu.gunlukSurer", { a: Math.min(N, S.gunAcik.k.length + 1), b: N })) + "</p>";
    const cekirdek = !!CK() && typeof TYIC.menuEk === "function";
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + '</h1><p class="rozetcik" dir="ltr"><span>✨ ' + tamSayi(S.kivilcim) + "</span><span>💎 " + tamSayi(toplamTam()) + "</span></p>" +
      '<button class="dugme" data-a="oyna" type="button"><span>▶ ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      (cekirdek ? "" : '<button class="dugme ikinci" data-a="gunluk" type="button"><span>📅 ' + esc(t("menu.gunluk")) + "</span></button>") +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="sonsuz" type="button"><span>♾️ ' + esc(t("menu.sonsuz")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="antrenman" type="button"><span>🎯 ' + esc(t("menu.antrenman")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="gelisim" type="button"><span>📈 ' + esc(t("menu.gelisim")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button></div>" +
      '<div class="ck-satir" id="ck-yer"></div>' + gun + '<p class="alt ozet">' + p.map(esc).join(" · ") + "</p>", '[data-a="oyna"]', "menu");
    ic("menuEk", $("ck-yer"), $("mk-yer"));
  }

  // ---------- ayarlar / antrenman / gelişim ----------
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v, yazi) => '<div class="satir"><span>' + esc(ad) + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button"' + (yazi ? "" : ' role="switch" aria-checked="' + (v ? "true" : "false") + '"') + ">" + esc(yazi || (v ? t("ay.acik") : t("ay.kapali"))) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === TYDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === TYDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("hiz", t("ay.hiz"), 1, t("ay.hiz" + S.ay.hiz)) +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<p class="alt klv">⌨ ' + esc(t("ay.klavye")) + "</p>" +
      '<button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button>", '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else if (ad === "renkKoru" && sek) hedefGuncelle(false);
  }
  function antrenmanPaneli() {
    const acik = Math.min(6, Math.floor((S.max - 1) / TY.BOLGE_BOY) + 1); let h = "";
    for (let i = 0; i < 6; i++) h += '<button class="dugme ikinci kucuk" data-a="antBasla" data-v="' + (i + 1) + '" type="button"' + (i < acik ? "" : " disabled") + ">" + (i < acik ? "" : "🔒 ") + esc(t("cek.bolge." + i)) + "</button>";
    panel("<h2>🎯 " + esc(t("ant.baslik")) + '</h2><p class="alt">' + esc(t("ant.bolge")) + " · " + esc(t("sonuc.rovansAlt")) + '</p><div class="diller">' + h + '</div><button class="dugme ikinci" data-a="menuyeDon" type="button">' + esc(t("kapat")) + "</button>", '[data-a="antBasla"]');
  }
  function grafikCiz(c2) {
    const v = TY.grafikVerisi(S.ort, gunBilgi().bugun, 14), x = c2.getContext("2d"), w = c2.width, h = c2.height, cs = getComputedStyle(kok);
    x.clearRect(0, 0, w, h); if (!v.length) return false;
    const en = Math.max(30, ...v.map(q => q.ort)) * 1.15, px = i => (v.length === 1 ? w / 2 : 24 + (w - 48) * i / (v.length - 1)), py = q => 26 + (h - 40) * (1 - q / en);
    x.strokeStyle = cs.getPropertyValue("--kenar2") || "#888"; x.lineWidth = 1; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(8, py(10)); x.lineTo(w - 8, py(10)); x.stroke(); x.setLineDash([]);
    x.strokeStyle = cs.getPropertyValue("--vurgu") || "#ffd166"; x.lineWidth = 3; x.lineJoin = "round"; x.beginPath(); v.forEach((q, i) => { if (i) x.lineTo(px(i), py(q.ort)); else x.moveTo(px(i), py(q.ort)); }); x.stroke();
    x.font = "bold 18px sans-serif"; x.textAlign = "center"; x.textBaseline = "bottom";
    v.forEach((q, i) => { x.fillStyle = cs.getPropertyValue("--vurgu") || "#ffd166"; x.beginPath(); x.arc(px(i), py(q.ort), 5, 0, 7); x.fill(); if (v.length <= 8 || i % 2 === (v.length - 1) % 2) { x.fillStyle = cs.getPropertyValue("--yazi") || "#fff"; x.fillText(onda(Math.round(q.ort)), px(i), py(q.ort) - 7); } });
    return true;
  }
  function gelisimPaneli(geri) {
    const g = TY.gozAyari(S.son);
    let h = "<h2>📈 " + esc(t("menu.gelisim")) + "</h2>";
    h += '<p class="unvan">' + esc(t("unvan." + g.unvan)) + (g.ortOnda != null ? ' <b dir="ltr">' + esc(onda(Math.round(g.ortOnda))) + "</b>" : "") + "</p>";
    if (g.ortOnda != null && g.sonrakiOnda != null) h += '<p class="alt">' + esc(t("yakin.unvana", { n: onda(Math.max(1, Math.ceil(g.ortOnda - g.sonrakiOnda))) })) + "</p>";
    h += '<div class="grafik"><canvas id="grafik" width="560" height="144" role="img" aria-label="' + esc(t("sonuc.grafik")) + '"></canvas><small>' + esc(t("sonuc.grafik")) + " · " + esc(t("sonuc.dahaIyi")) + '</small><p class="alt gizli" id="grafik-bos">' + esc(t("sonuc.grafikBos")) + "</p></div>";
    h += '<ul class="liste"><li><span>' + esc(t("sonuc.kesim")) + "</span><b>" + tamSayi(S.ist.kesim) + "</b></li><li><span>" + esc(t("sonuc.kusursuz")) + "</span><b>" + tamSayi(S.ist.kusursuz) + "</b></li><li><span>💎 " + esc(t("menu.tam", { n: "" }).replace(/[:：]\s*$/, "")) + "</span><b>" + tamSayi(S.ist.tam) + "</b></li><li><span>" + esc(t("sonuc.enSeri")) + "</span><b>" + tamSayi(S.rekor.seri) + "</b></li></ul>";
    panel(h + '<button class="dugme" data-a="' + (geri ? "sonucaDon" : "menuyeDon") + '" type="button">' + esc(t("tamam")) + "</button>", ".dugme");
    if (!grafikCiz($("grafik"))) { $("grafik").classList.add("gizli"); $("grafik-bos").classList.remove("gizli"); }
  }

  // ---------- tur başlatma ----------
  const kosuda = () => faz === "kayma" || faz === "serbest" || faz === "fb" || faz === "bekle";
  function turKur(plan, m, kip) {
    try { if (window.TYOG && TYOG.dur) TYOG.dur(); } catch (e) {}
    ic("bekle", true);
    K = TY.turYeni(plan, { hiz: m.hiz || S.ay.hiz, kip });
    meta = Object.assign({ misafir: false, kayit: false, ilk: false, resmi: false, gecmis: false, k0: 0, zs: Date.now(), say: { kesim: 0, kusursuz: 0, tam: 0, serbestKusursuz: 0 }, serbestGordu: false }, m);
    son = null; gbTut = null; bitis = bitis && m.mod === "rovans" ? bitis : null; kalanBuyutec = null; hedefOnce = -1; basladi = true;
    panelKapat(); kap.classList.remove("gizli"); document.body.classList.toggle("aracli", m.mod === "antrenman" || m.mod === "rovans");
    faz = "kayma"; ekranDuzeni(); yerlestir(); bantGizle(); gbYaz("");
  }
  function basla(ayar) {
    ayar = ayar || {}; const mod = ayar.mod || "bolum";
    if (mod === "bolum") {
      const no = sinir(Math.floor(Number(ayar.no)) || 1, 1, TY.TOPLAM_BOLUM), plan = TY.turUret({ mod: "bolum", no }), pr = TY.profil(no);
      const kayit = !ayar.misafir, ilk = kayit && no > S.ilkMax;
      turKur(plan, { mod, no, ayar, misafir: !!ayar.misafir, kayit, ilk, pr, ilkAcilis: !!ayar.ilkAcilis && !S.gorulen.ilk }, "bolum");
      if (ilk) S.ilkMax = no;   // bellekte; ilk kesimde kaydedilir (yüklemede yazım yok)
      if (meta.ilkAcilis) K.carp[0] = .6;
      else if (kayit && pr.yeni && !S.gorulen.balon["yeni-" + pr.yeni]) { S.gorulen.balon["yeni-" + pr.yeni] = 1; K.carp[0] = .75; meta.yeniBant = pr.yeni; }
    } else if (mod === "sonsuz") {
      const k0 = Math.min(30, Math.floor(S.rekor.sonsuzKesim / 4)), plan = TY.turUret({ mod: "sonsuz", tohum: Date.now() >>> 0, k0 });
      turKur(plan, { mod, ayar, kayit: true, ilk: true, k0 }, "sonsuz");
    } else if (mod === "antrenman") {
      const bolge = sinir(Math.floor(Number(ayar.bolge)) || 1, 1, 6), no = 10 + 20 * (bolge - 1), plan = TY.turUret({ mod: "antrenman", no, tohum: Date.now() >>> 0 });
      turKur(plan, { mod, no, ayar }, "antrenman");
    } else return;
    sekilBasla();
    if (meta.yeniBant) bantGoster(t("yeni." + meta.yeniBant), 2.2, "yeni");
    else if (mod === "bolum" && meta.pr.tur === "patron") bantGoster(t("oyun.patron"), 2.2, "yeni");
    else if (mod === "bolum" && meta.pr.tur === "nefes" && meta.no > 1) bantGoster(t("oyun.nefes"), 1.8, "yeni");
    if (meta.ilkAcilis) bantGoster(t("balon.b1"), 6, "balon");
  }
  function rovansBasla(i) {
    if (!bitis || !bitis.K.plan.sekiller[i]) return;
    const p = bitis.K.plan, ham = Object.assign({}, p.sekiller[i], { i: 0 });
    turKur({ v: 1, u: p.u, mod: "rovans", no: p.no, tohum: p.tohum, kip: "rovans", havuz0: 0, tavan: 0, korumali: false, sekiller: [ham] }, { mod: "rovans", no: bitis.meta.no, hiz: bitis.K.hiz, rovansI: i }, "rovans");
    sekilBasla();
  }
  function gunlukBaslat(b, o) {
    if (!b || !b.anahtar) return;
    o = o || {}; ic("kapat"); audio();
    const g = gunBilgi(), a = b.anahtar, sayilir = TY.gunSayilir(a, g.bugun, g.saat);
    if (TY.gunAcikEskiKapat(S, g.sayilirlar)) kaydet();
    const resmi = sayilir && !S.gun[a] && !o.rovans, gecmis = !sayilir && !o.rovans;
    const tohum = TY.karma(b.tohum >>> 0, TY.URETIM_SURUM, 0x47), plan = TY.turUret({ mod: "gunluk", no: b.no, tohum });
    let sur = null, hiz = S.ay.hiz;
    if (resmi) {
      sur = TY.gunAcikSurdur(S, a);
      if (sur) { hiz = S.gunAcik.h; S.gunAcik.k = sur.k.slice(); S.gunAcik.i = -1; S.gunAcik.o = oturum; }
      else S.gunAcik = { a, tohum: b.tohum >>> 0, no: b.no, k: [], h: hiz, i: -1, o: oturum, zs: Date.now() };
      kaydet();
    }
    turKur(plan, { mod: "gunluk", no: b.no, anahtar: a, bilgi: { anahtar: a, no: b.no, tohum: b.tohum }, kayit: resmi || gecmis, ilk: resmi, resmi, gecmis, hiz }, "gunluk");
    if (sur && sur.k.length) { TY.turSurdur(K, sur.k); if (!K.bitti) bantGoster(t("oyun.gunDevam", { a: K.i + 1, b: N }), 2.5, "yeni"); }
    else if (!resmi && !gecmis) bantGoster(t("oyun.antrenmanNot"), 3, "yeni");
    if (K.bitti) { bitir(); return; }
    sekilBasla();
  }
  function yerelGunluk() { const g = gunBilgi(), d = tarih(); gunlukBaslat({ anahtar: g.bugun, no: [75, 6, 14, 24, 38, 45, 55][d.getDay()], tohum: TY.tohumla("tam-yari|gunluk|" + g.bugun) }); }

  // ---------- şekil akışı ----------
  function sekilBasla() {
    if (!K || K.bitti) return;
    const p = K.plan;
    if (!p.sekiller[K.i]) p.sekiller[K.i] = TY.sekilPlanla({ mod: p.mod, no: p.no, tohum: p.tohum, i: K.i, k0: p.k0 || 0 });
    sek = TY.sekilAl(K); son = null; gbSayac = null; durSay = 0; donukTk = null; el = null; hayaletBit = 0;
    tBas = simdi(); devamAn = tBas;
    if (sek.kip === "kayan" && K.i === 0 && (meta.mod === "bolum" || meta.mod === "gunluk") && !meta.ilkAcilis) { tBas += 700; devamAn = tBas; }   // bölümün ilk şekli: 0,7 sn hazırlık
    if (sek.kip === "serbest") {
      faz = "serbest"; sb = { bas: tBas, sure: sek.sureMs * (document.body.classList.contains("klavye") ? 2 : 1), gecen: 0, p1: null, p2: null, pid: null, klav: null };
      gbYaz('<span class="ipucu">' + esc(t("oyun.serbestIpucu")) + "</span>", "bilgi");
      if (!meta.serbestGordu) meta.serbestGordu = true;
    } else { faz = "kayma"; sb = null; if (gbTut && !sek.final && simdi() < gbTut.bit) gbYaz(gbTut.html, gbTut.cls); else gbYaz(sek.final ? '<b class="final">★ ' + esc(t("oyun.final")) + "</b>" : "", sek.final ? "bilgi" : ""); }
    hedefGuncelle(true); hudGuncelle(); araclarGuncelle(); ekranDuzeni();
    try { const ae = document.activeElement; if (ae && ae !== document.body && ae.blur && !katman.contains(ae)) ae.blur(); } catch (e) {}
    if (meta.resmi && S.gunAcik) { S.gunAcik.i = K.i; kaydet(); }
    if (K.havuzVar && K.havuz < K.havuz0 * .25) Ses.havuzAz();
    if (meta.mod === "bolum" && meta.kayit && !meta.ilkAcilis && K.i === 1) balon("b2");
    if (document.hidden) duraklat(true);
  }
  function tkHesap(ts) { const x = ts - tBas; return donukTk != null ? Math.max(donukTk, x) : x; }
  function kayitIsle(r) {
    meta.say.kesim++; if (r.kusursuz) { meta.say.kusursuz++; if (r.kip === "serbest") meta.say.serbestKusursuz++; } if (r.sinif === "tam") meta.say.tam++;
    if (!meta.kayit) return;
    S.ist.kesim++; S.ist.toplamOnda += r.sapmaOnda; if (r.kusursuz) S.ist.kusursuz++; if (r.sinif === "tam") S.ist.tam++; if (r.sinif === "kacti") S.ist.kacan++; if (r.kip === "serbest") S.ist.serbest++;
    S.rekor.seri = Math.max(S.rekor.seri, K.enSeri); S.gorulen.ilk = 1;
    if (meta.mod === "sonsuz") {   // koşu ortasında kazara çıkışta rekor ve puan kaybolmasın (yeni-rekor kararı için eski değer saklanır)
      if (meta.eskiRekor == null) meta.eskiRekor = S.rekor.sonsuzKesim - 0;
      S.rekor.sonsuzKesim = Math.max(S.rekor.sonsuzKesim, (meta.k0 || 0) + K.kesimler.length); S.rekor.sonsuzPuan = Math.max(S.rekor.sonsuzPuan, K.puan);
    }
    if (r.sinif === "tam" && meta.mod === "bolum") S.tam[meta.no] = (S.tam[meta.no] || 0) + 1;
    if (meta.ilk) { S.son.push(r.sapmaOnda); while (S.son.length > 50) S.son.shift(); const g = gunBilgi().bugun, o = S.ort[g] || [0, 0]; S.ort[g] = [o[0] + r.sapmaOnda, o[1] + 1]; }
    if (meta.resmi && S.gunAcik) { S.gunAcik.k.push(r.sapmaOnda); S.gunAcik.i = -1; }
    kaydet();
  }
  const SINIF_SIMGE = { tam: "★", kusursuz: "◎", kilpayi: "≈", iyi: "✓", uzak: "✕", kacti: "—" };
  function sonucIsle(r) {
    const s0 = sek, az = azHareket();
    faz = "fb"; sb = null; el = null; hayaletBit = 0; kalanBuyutec = null;
    son = { r, sek: s0, t0: simdi(), sure: az ? 400 : r.sinif === "tam" ? 1300 : r.kusursuz ? 1000 : 800, tohum: ((K.plan.tohum >>> 0) ^ Math.imul(K.kesimler.length + 3, 2654435761)) >>> 0, bv: null };
    if (!r.kusursuz && r.sinif !== "kacti") son.bv = buyutecVeri(s0, r);
    kayitIsle(r);
    // geri bildirim satırı
    const kacti = r.sinif === "kacti"; let yon = "", ek = "";
    if (!r.kusursuz && !kacti) {
      if (r.kip === "kayan") { const n = Math.max(1, Math.round(Math.abs(r.farkMs))); yon = t(r.farkMs > 0 ? "yon.erken" : "yon.gec", { n }); }
      else yon = t("yon.kaydir", { n: Math.max(1, Math.round((r.farkBirim || 0) * sahneKap.getBoundingClientRect().width / 100)) });
      if (r.sinif === "kilpayi") ek = t("yakin.kusursuza", { n: onda(Math.max(1, r.kalanOnda)) });
    }
    if (!r.kusursuz && r.seriOnce >= 2) ek = t("yakin.seriBitti", { n: r.seriOnce });
    if (r.kusursuz && r.seri >= 2) ek = t("yakin.seriX", { n: TY.carpan(r.seri) });
    if (r.can) ek = t("oyun.can", { n: onda(r.can) });
    const sayi = kacti ? "" : '<b class="sayi" id="gb-sayi" dir="ltr">' + esc(onda(r.aBinde) + " / " + onda(r.bBinde)) + "</b>";
    gbYaz('<span class="ust"><i class="sm" aria-hidden="true">' + SINIF_SIMGE[r.sinif] + "</i> " + esc(t("sinif." + r.sinif)) + " " + sayi + (r.puan ? ' <em dir="ltr"' + (r.kusursuz ? "" : ' class="kucuk"') + ">+" + tamSayi(r.puan) + (!r.kusursuz && r.carpan > 1 ? " ×" + r.carpan : "") + "</em>" : "") + "</span>" +
      (yon || ek ? '<span class="alt2">' + (yon ? '<span dir="ltr">' + esc(yon) + "</span>" : "") + (yon && ek ? " · " : "") + esc(ek) + "</span>" : ""), "s-" + r.sinif);
    if (!kacti && !az) gbSayac = { a: r.aBinde, b: r.bBinde, bit: son.t0 + 360 };
    $("sonuc-yazi").textContent = kacti ? t("sinif.kacti") : t("oyun.sonuc", { a: onda(r.aBinde), b: onda(r.bBinde), n: onda(r.sapmaOnda) }) + " " + t("sinif." + r.sinif) + (yon ? " " + yon.replace(/[◀▶]\s*/, "") : "");
    // ses + titreşim
    if (kacti) { Ses.kacti(); titre([60, 40, 60]); }
    else {
      Ses.makas(); if (!az) Ses.sayac();
      if (r.sinif === "tam") { Ses.tam(); titre([20, 30, 20, 30, 40]); } else if (r.kusursuz) { Ses.kusursuz(r.seri); titre([15, 40, 25]); }
      else { titre(10); if (r.sinif === "kilpayi") Ses.yakin(660); else if (r.sinif === "iyi") Ses.yakin(520); else Ses.uzak(); }
    }
    if (!r.kusursuz && r.seriOnce >= 2) Ses.seriBitti();
    if (r.can) Ses.can();
    if (r.sinif === "tam" && !az) bantGoster("★ " + t("sinif.tam"), 1.3, "tam");
    // bağlamsal balonlar (birer kez)
    if (meta.mod === "bolum" && meta.kayit) {
      if (meta.ilkAcilis && K.kesimler.length === 1) bantGizle();
      if (kacti) balon("b5"); else if (r.kusursuz) balon("b3"); else if (!balon("b4") && r.dusOnda > 0) balon("b6");
    }
    if (meta.mod === "rovans") { const a = bitis ? bitis.K.plan.tohum + "|" + meta.rovansI : "x"; rovansEnIyi[a] = Math.min(rovansEnIyi[a] == null ? 999 : rovansEnIyi[a], r.sapmaOnda); }
    hudGuncelle(); araclarGuncelle(); ekranDuzeni();
    if ((meta.mod === "sonsuz" || meta.mod === "bolum" || meta.mod === "gunluk") && !K.bitti && !K.plan.sekiller[K.i]) { const p = K.plan; setTimeout(() => { if (K && K.plan === p && !p.sekiller[K.i]) p.sekiller[K.i] = TY.sekilPlanla({ mod: p.mod, no: p.no, tohum: p.tohum, i: K.i, k0: p.k0 || 0 }); }, 30); }
  }
  function sonGec() {
    if (faz !== "fb" || !son) return;
    if (meta.mod === "antrenman" || meta.mod === "rovans") { faz = "bekle"; return; }
    if (K.bitti) { bitir(); return; }
    gbTut = { html: gb.innerHTML, cls: gb.className, bit: simdi() + 1500 };
    kalanBuyutec = son.bv ? { bv: son.bv, sek: son.sek, r: son.r, bit: simdi() + 1600 } : null;
    sekilBasla();
  }
  function kesDene(ts) {
    if (faz === "fb") { if (son && simdi() - son.t0 >= 250) sonGec(); return; }
    if (faz !== "kayma" || !K) return;
    if (ts < devamAn) return;
    const r = TY.kesKayan(K, tkHesap(ts)); if (!r) return;
    if (r.yoksay) { Ses.erken(); if (!S.gorulen.balon.henuz || S.gorulen.balon.henuz < 2) { S.gorulen.balon.henuz = (S.gorulen.balon.henuz || 0) + 1; if (!meta.ilkAcilis) bantGoster(t("balon.henuz"), 1.6, "balon"); } return "erken"; }
    sonucIsle(r);
  }
  function kacir() { if (!K || K.bitti || (faz !== "kayma" && faz !== "serbest")) return; const r = TY.kacir(K); if (r) sonucIsle(r); }
  function serbestKes(x1, y1, x2, y2) {
    if (faz !== "serbest" || !K) return;
    const r = TY.kesSerbest(K, x1, y1, x2, y2); if (!r) return;
    if (r.iptal) { Ses.erken(); titre(8); if ((S.gorulen.balon.disari || 0) < 5) { S.gorulen.balon.disari = (S.gorulen.balon.disari || 0) + 1; bantGoster(t("oyun.disaridan"), 2.6, "balon"); } sahneKap.classList.remove("titre"); void sahneKap.offsetWidth; if (!azHareket()) sahneKap.classList.add("titre"); return; }
    sonucIsle(r);
  }
  // büyüteç: kesik ile ideal doğru arasını büyütür (merkez: iki çizginin ortası, ideal çizgideki en uzun kirişin ortası)
  function buyutecVeri(s, r) {
    const kayan = r.kip === "kayan", nx = kayan ? 1 : r.nx, ny = kayan ? 0 : r.ny, dK = kayan ? r.cKes : r.d, dI = kayan ? r.ideal.c : r.ideal.d, aci = kayan ? r.aci : 0;
    const hs = aci ? TY.dondur(s.halkalar, aci) : s.halkalar, tx = -ny, ty = nx; let enB = 0, enO = 0, b0 = null;
    for (let q = -40; q <= 40.01; q += .5) {
      const icde = q <= 40 && TY.icinde(hs, nx * dI + tx * q, ny * dI + ty * q);
      if (icde && b0 == null) b0 = q; else if (!icde && b0 != null) { if (q - b0 > enB) { enB = q - b0; enO = (q + b0) / 2; } b0 = null; }
    }
    const dc = Math.abs(dI - dK), mm = Math.min(sinir(10 / Math.max(.01, dc), 3, 12), Math.max(.4, 20 / Math.max(.01, dc))), om = (dK + dI) / 2;
    return { hs: s.halkalar, aci, kes: { nx, ny, d: dK }, ideal: { d: dI }, m: mm, mx: nx * om + tx * enO, my: ny * om + ty * enO };
  }

  // ---------- çizim ----------
  function desenHazir() { if (desen) return; try { const x = document.createElement("canvas").getContext("2d"); desen = Ciz.desenUret(x, 3, "#fff"); nokta = Ciz.noktaDesen(x, 3, "#fff"); } catch (e) {} }
  const cizO = ek => Object.assign({ renk: karsit() ? Ciz.KARSIT : Ciz.RENK, renkKoru: renkKoru(), desen, nokta, kalin: karsit() }, ek);
  // G: { sek, tk, son: { r, e, sure, tohum, bv }, sb: { p1, p2, oran, klav }, seri, parmak: { x, y, bas }, elIpucu, hayalet, kalanBv, erkenEl }
  function sahneCiz(c, G, az) {
    desenHazir();
    const s = G.sek, o = cizO({ seri: G.seri || 0, final: s && s.final, serbest: s && s.kip === "serbest" }), R = o.renk, sn = G.son;
    c.save();
    if (sn && !az && sn.r.sinif !== "kacti" && sn.e < 140) c.translate(1.2 * Math.sin(sn.e / 11) * (1 - sn.e / 140), 0);
    if (sn && sn.r.kusursuz && (az ? sn.e < 500 : sn.e < 420)) o.altinCerceve = true;
    Ciz.zemin(c, o);
    if (s) {
      const hs = s.halkalar;
      if (sn) {
        const r = sn.r, e = sn.e;
        if (r.sinif === "kacti") {
          if (s.kip === "kayan") { if (!az) { const k = TY.konum(s, Math.min(s.hareket.T, s.tKac + (s.hareket.T - s.tKac) * Math.min(1, e / 250))); Ciz.sekil(c, hs, k.cx, k.cy, k.aci, Object.assign({}, o, { alfa: Math.max(0, 1 - e / 300) })); } }
          else if (!az) Ciz.sekil(c, hs, MX, MY, 0, Object.assign({}, o, { boyama: false, alfa: Math.max(0, 1 - e / 300) }));
          Ciz.simge(c, "💨", 50, 56, 12, Math.max(0, 1 - e / 600));
        } else {
          const kayan = r.kip === "kayan", ey = !az && r.kusursuz && e < 500 ? e * .35 : !az && r.kusursuz ? 175 + (e - 500) : e;
          const ayr = az ? 5 : 6 * (1 - Math.exp(-ey / 130) * Math.cos(ey / 75)), egim = az ? 0 : 2 * (1 - Math.exp(-ey / 160));
          const kes = kayan ? { nx: 1, ny: 0, d: r.cKes } : { nx: r.nx, ny: r.ny, d: r.d }, cx = kayan ? r.cx : MX, cy = kayan ? r.cy : MY, aci = kayan ? r.aci : 0;
          const vy = kayan ? 1 : (r.aBinde === r.yanA ? -1 : 1);
          Ciz.parcalar(c, hs, cx, cy, aci, kes, ayr, egim, vy, o);
          if (!r.kusursuz) Ciz.dogru(c, cx, cy, kes, kayan ? r.ideal.c : r.ideal.d, R.hayalet, o.kalin ? .9 : .6, [1.6, 1.4], kayan ? 44 : 60);
          if (!az && e < 350) { const tx = -kes.ny, ty = kes.nx, px = cx + kes.nx * kes.d, py = cy + kes.ny * kes.d; Ciz.kivilcim(c, sn.tohum, e / 350, [px - tx * 30, py - ty * 30], [px + tx * 30, py + ty * 30], r.kusursuz ? R.altin : R.cizgi, r.kusursuz ? 18 : 12); }
          if (sn.bv) Ciz.buyutec(c, Object.assign({ x: 78, y: 12, boy: 20, renk: R, renkKoru: o.renkKoru, desen: o.desen }, sn.bv));
        }
      } else if (s.kip === "kayan") {
        const k = TY.konum(s, G.tk);
        Ciz.sekil(c, hs, k.cx, k.cy, k.aci, o);
        if (G.hayalet) Ciz.duz(c, k.cx + s.ideal.c, 20, k.cx + s.ideal.c, 92, R.hayalet, .6, [1.6, 1.4]);
        if (G.elIpucu && G.tk >= s.hareket.TG) { const n = az ? 0 : Math.sin(G.tk / 160); Ciz.simge(c, "👆", 50, 92 - 1.5 * n, 9, .95); }
      } else {
        Ciz.sekil(c, hs, MX, MY, 0, Object.assign({}, o, { boyama: false }));
        if (G.hayalet) Ciz.dogru(c, MX, MY, s.ideal, s.ideal.d, R.hayalet, .6, [1.6, 1.4], 60);
        const b = G.sb;
        if (b && b.p1 && b.p2) { const dx = b.p2.x - b.p1.x, dy = b.p2.y - b.p1.y, l = Math.hypot(dx, dy); if (l > .5) { Ciz.duz(c, b.p1.x - dx / l * 200, b.p1.y - dy / l * 200, b.p1.x + dx / l * 200, b.p1.y + dy / l * 200, "rgba(0,0,0,.55)", 1.5); Ciz.duz(c, b.p1.x - dx / l * 200, b.p1.y - dy / l * 200, b.p1.x + dx / l * 200, b.p1.y + dy / l * 200, R.cizgi, .7); } c.fillStyle = R.altin; c.beginPath(); c.arc(b.p1.x, b.p1.y, 1.3, 0, 7); c.fill(); }
        if (b && b.oran != null) Ciz.halka(c, 8, 22, 4.5, b.oran, b.oran < .25 ? R.gecen : R.altin);
      }
      if (G.kalanBv && !sn) Ciz.buyutec(c, Object.assign({ x: 78, y: 12, boy: 20, renk: R, renkKoru: o.renkKoru, desen: o.desen }, G.kalanBv));
      if (G.erkenEl) Ciz.simge(c, "✋", G.erkenEl.x, G.erkenEl.y, 8, G.erkenEl.a);
      if (G.parmak) Ciz.simge(c, "👆", G.parmak.x + 2, G.parmak.y + 5 - (G.parmak.bas ? 1.5 : 0), G.parmak.bas ? 10 : 11, 1);
    }
    c.restore();
  }
  // görüntü gecikmesi telafisi: son 30 rAF aralığının ortancası kadar öne çiz
  const araliklar = []; let rafOnce = 0, kareAraligi = 16.7;
  function kare(rafT) {
    requestAnimationFrame(kare);
    if (rafOnce) { const d = rafT - rafOnce; if (d > 0 && d < 200) { araliklar.push(d); if (araliklar.length > 30) araliklar.shift(); if (araliklar.length >= 30) { const l = araliklar.slice().sort((a, b) => a - b); kareAraligi = sinir(l[15], 8, 34); } } }
    rafOnce = rafT;
    dongu();
  }
  function dongu() {
    if (!K || !sek || !ctx || faz === "menu" || faz === "sonuc" || faz === "demo") return;
    const sim = simdi(), az = azHareket();
    // zaman aşımı kararları (gecikmeli: kuyruktaki dokunuşa pay)
    if (faz === "kayma") {
      const tk = tkHesap(sim);
      if (tk >= sek.tKac + KUYRUK_PAYI) {
        if (meta.ilkAcilis && K.kesimler.length === 0) { tBas = sim + 300; donukTk = null; devamAn = sim; }   // ilk şekil kaçırılamaz: geri sarar
        else kacir();
      }
    } else if (faz === "serbest" && sb) {
      if (sim - sb.bas >= sb.sure) {
        if (meta.kayit && !S.gorulen.balon.serbestEk && !sb.ek) { sb.ek = 1; S.gorulen.balon.serbestEk = 1; kaydet(); sb.bas = sim; bantGoster(t("oyun.serbestIpucu"), 4, "balon"); }   // ilk serbest kesik: bir kez ek süre, ceza yok
        else kacir();
      }
    } else if (faz === "fb" && son && sim - son.t0 >= son.sure) sonGec();
    if (!K || !sek || faz === "sonuc" || faz === "menu") return;
    // sayaç gibi dönen yüzdeler
    if (gbSayac) { const e = $("gb-sayi"); if (!e || sim >= gbSayac.bit) { if (e) e.textContent = onda(gbSayac.a) + " / " + onda(gbSayac.b); gbSayac = null; } else { const k = Math.floor((gbSayac.bit - sim) / 60) + 1, a = sinir(gbSayac.a + ((k * 37) % 23 - 11) * k, 0, 1000); e.textContent = onda(a) + " / " + onda(1000 - a); } }
    const G = { sek: son ? son.sek : sek, seri: K.seri };
    if (son) G.son = { r: son.r, e: sim - son.t0, sure: son.sure, tohum: son.tohum, bv: son.bv };
    else if (faz === "kayma" || (faz === "dur" && durOnce === "kayma")) {
      const tc = faz === "dur" ? durTk : tkHesap(sim + (telafiAcik && !saatF ? kareAraligi : 0));
      G.tk = meta.ilkAcilis || K.i === 0 ? Math.max(0, tc) : tc; G.elIpucu = !!meta.ilkAcilis && K.kesimler.length === 0; G.hayalet = sim < hayaletBit;
      if (el) { const a = 1 - (sim - el.t) / 300; if (a > 0) G.erkenEl = { x: el.x, y: el.y, a }; else el = null; }
    } else if (sb) {
      const gecen = faz === "dur" ? sb.gecen : sim - sb.bas; G.sb = { p1: sb.p1, p2: sb.p2, oran: 1 - gecen / sb.sure }; G.hayalet = sim < hayaletBit;
      if (sb.klav && sb.klav.gor) { const a = sb.klav.aci, nx = Math.cos(a), ny = Math.sin(a); G.sb.p1 = { x: MX + nx * sb.klav.kay + ny * 46, y: MY + ny * sb.klav.kay - nx * 46 }; G.sb.p2 = { x: MX + nx * sb.klav.kay - ny * 46, y: MY + ny * sb.klav.kay + nx * 46 }; }
    }
    if (gbTut && faz === "kayma" && sim >= gbTut.bit) { gbTut = null; if (!sek.final) gbYaz(""); }
    if (kalanBuyutec && !son) { if (sim < kalanBuyutec.bit) G.kalanBv = kalanBuyutec.bv; else kalanBuyutec = null; }
    ctx.setTransform(W / 100, 0, 0, W / 100, 0, 0);
    if (faz === "dur") { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 100, 100); return; }   // perde opak: şekil incelenemez
    sahneCiz(ctx, G, az);
  }

  // ---------- araç düğmeleri (antrenman / rövanş) ----------
  function araclarGuncelle() {
    if (!meta || (meta.mod !== "antrenman" && meta.mod !== "rovans")) { araclar.className = "gizli"; araclar.innerHTML = ""; return; }
    let h = "";
    if (faz === "fb" || faz === "bekle") {
      h += '<button type="button" class="arac" data-a="ayni">↻ ' + esc(t("oyun.ayniSekil")) + "</button>";
      h += meta.mod === "rovans" ? '<button type="button" class="arac" data-a="sonucaDon">' + TYDil.ok("geri") + ' ' + esc(t("oyun.sonucaDon")) + "</button>" : '<button type="button" class="arac" data-a="sonrakiSekil">' + TYDil.ok("ileri", true) + ' ' + esc(t("oyun.sonraki")) + "</button>";
    } else {
      h += '<button type="button" class="arac" data-a="hayalet"' + (S.kivilcim > 0 ? "" : " disabled") + ">👁 " + esc(t("oyun.hayalet")) + "</button>";
      if (meta.mod === "rovans") h += '<button type="button" class="arac" data-a="sonucaDon">' + TYDil.ok("geri") + ' ' + esc(t("oyun.sonucaDon")) + "</button>";
    }
    const a = bitis && meta.mod === "rovans" ? rovansEnIyi[bitis.K.plan.tohum + "|" + meta.rovansI] : null;
    araclar.innerHTML = (a != null ? '<small class="eniyi">' + esc(t("oyun.sekilEnIyi", { n: onda(a) })) + "</small>" : "") + '<div class="sira">' + h + "</div>"; araclar.className = "";
  }
  function ayniSekil() { if (!K || (faz !== "fb" && faz !== "bekle")) return; K.i = Math.max(0, K.i - 1); K.bitti = null; K.seri = 0; sekilBasla(); }

  // ---------- tur sonu ----------
  function cekFlush() {
    if (!meta || meta.misafir || meta.mod === "antrenman" || meta.mod === "rovans" || (meta.mod === "gunluk" && !meta.kayit)) return;
    const s = meta.say;
    ["kesim", "kusursuz", "tam", "serbestKusursuz"].forEach(a => { if (s[a]) ic("ol", a, { miktar: s[a] }); });
    meta.say = { kesim: 0, kusursuz: 0, tam: 0, serbestKusursuz: 0 };
  }
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {}, en = S.bitti120 ? TY.TOPLAM_BOLUM : S.max - 1;
      const l = [["yarim", en >= 1], ["kesir", en >= 4], ["alan", en >= 21], ["agirlik", en >= 41], ["yon", S.ist.serbest > 0], ["goz", S.ist.kusursuz >= 10]];
      for (const [id, kosul] of l) if (kosul && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }
  function bitir() {
    const mod = meta.mod, tamam = K.bitti === "tamam", oz = TY.ozet(K), sure = Math.max(1, Math.round((Date.now() - meta.zs) / 1000));
    faz = "sonuc"; sek = null; son = null; sb = null; kalanBuyutec = null; bantGizle(); ekranDuzeni();
    const pr = mod === "bolum" ? TY.profil(meta.no) : mod === "gunluk" ? TY.gunlukProfil(meta.no) : null;
    const v = { yildiz: pr ? TY.yildizHesapla(K.toplamOnda, oz.adet, pr, K.bitti) : 0, yeniRekor: false, eskiEnIyi: null, pr, oz, tamam, dun: null };
    if (mod === "bolum") {
      v.eskiEnIyi = S.eniyi[meta.no] != null ? S.eniyi[meta.no] : null;
      if (meta.kayit) {
        S.ist.tur++;
        if (tamam) {
          S.y[meta.no] = Math.max(S.y[meta.no] || 0, v.yildiz);
          if (v.eskiEnIyi == null || K.toplamOnda < v.eskiEnIyi) { v.yeniRekor = v.eskiEnIyi != null; S.eniyi[meta.no] = K.toplamOnda; }
          S.puan[meta.no] = Math.max(S.puan[meta.no] || 0, K.puan);
          if (meta.no === S.max) S.max = Math.min(TY.TOPLAM_BOLUM, meta.no + 1);
          if (meta.no >= TY.TOPLAM_BOLUM) S.bitti120 = true;
        }
        kaydet();
      }
      cekFlush();
      if (tamam && v.yildiz >= 1) {
        const o = { no: meta.no, yildiz: v.yildiz, ipucu: 0, hamle: N, sure }; if (meta.misafir) o.misafir = true;
        ic("ol", "bolumBitti", o);
        if (meta.kayit && K.kacan === 0 && v.yildiz === 3) ic("ol", "temizTur", {});
        if (meta.kayit) kartTetik();
      } else ic("ol", "tekrar", {});
      ic("yenile");
    } else if (mod === "gunluk") {
      const g = gunBilgi(); v.dun = S.gun[TY.gunEkle(meta.anahtar, -1)] || null; v.resmiKayit = S.gun[meta.anahtar] || null;
      if (meta.resmi) {
        S.gun[meta.anahtar] = { s: K.toplamOnda, k: K.kesimler.map(x => x.sapmaOnda), h: K.hiz }; S.gunAcik = null; S.ist.tur++; kaydet(); v.resmiKayit = S.gun[meta.anahtar];
        cekFlush(); ic("ol", "bolumBitti", { no: 0, yildiz: v.yildiz, ipucu: 0, hamle: 0, sure, gunluk: meta.anahtar }); ic("yenile");
      } else if (meta.gecmis) { cekFlush(); ic("ol", "bolumBitti", { no: 0, yildiz: v.yildiz, ipucu: 0, hamle: 0, sure, gunluk: meta.anahtar }); ic("yenile"); }
      void g;
    } else if (mod === "sonsuz") {
      v.derinlik = meta.k0 + oz.adet; v.eskiRekor = meta.eskiRekor != null ? meta.eskiRekor : S.rekor.sonsuzKesim;
      if (v.derinlik > v.eskiRekor) { v.yeniRekor = v.eskiRekor > 0; }
      S.rekor.sonsuzKesim = Math.max(S.rekor.sonsuzKesim, v.derinlik);
      S.rekor.sonsuzPuan = Math.max(S.rekor.sonsuzPuan, K.puan); S.ist.tur++; kaydet();
      cekFlush(); ic("ol", "oyun", { miktar: 1 }); ic("yenile");
    }
    if (tamam && (mod !== "bolum" || v.yildiz >= 1)) { Ses.kazan(); titre(40); } else { Ses.kayip(); titre([60, 40, 60]); }
    bitis = { K, meta, v };
    sonucPaneli();
  }
  function yakinSatir(b) {
    const K2 = b.K, m = b.meta, v = b.v;
    if (v.yeniRekor) return "🏆 " + t("sonuc.yeniRekor");
    if (m.mod === "bolum" && v.tamam && v.eskiEnIyi != null && K2.toplamOnda > v.eskiEnIyi && K2.toplamOnda - v.eskiEnIyi <= 20) return t("yakin.rekora", { n: onda(K2.toplamOnda - v.eskiEnIyi) });
    if (m.mod === "sonsuz" && v.eskiRekor > v.derinlik && v.eskiRekor - v.derinlik <= 3) return t("yakin.rekora", { n: v.eskiRekor - v.derinlik });
    if (v.pr && v.tamam && v.yildiz < 3) { const f = v.oz.ort - TY.yildizEsik(v.pr).E3; if (f > 0 && f <= 5) return t("yakin.yildiza", { n: onda(Math.max(1, Math.ceil(f))) }); }
    const g = TY.gozAyari(S.son); if (g.ortOnda != null && g.sonrakiOnda != null && m.kayit) return t("yakin.unvana", { n: onda(Math.max(1, Math.ceil(g.ortOnda - g.sonrakiOnda))) });
    return "";
  }
  const NOKTA_SEKIL = { k: "●", y: "◆", u: "▲", x: "✕" };
  function sonucPaneli() {
    if (!bitis) { menuAc(); return; }
    const b = bitis, K2 = b.K, m = b.meta, v = b.v, oz = v.oz, sat = (a, d) => "<li><span>" + esc(a) + '</span><b dir="ltr">' + esc(d) + "</b></li>", satirlar = [];
    K = K2; meta = m; faz = "sonuc"; kap.classList.add("gizli"); araclar.className = "gizli"; ekranDuzeni();
    let baslik, yildiz = "", bt = "", not = "";
    if (m.mod === "sonsuz") { baslik = t("sonuc.sonsuzBitti"); satirlar.push(sat(t("sonuc.derinlik"), tamSayi(v.derinlik)), sat(t("sonuc.puan"), tamSayi(K2.puan)), sat(t("sonuc.ort"), onda(Math.round(oz.ort))), sat(t("sonuc.enSeri"), tamSayi(K2.enSeri))); }
    else {
      baslik = m.mod === "gunluk" ? t("sonuc.gunTamam") : v.tamam ? t("sonuc.bolumTamam") : t("sonuc.havuzBitti");
      if (v.tamam) yildiz = '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + v.yildiz + "/3") + '">' + [0, 1, 2].map(i => '<i class="' + (i < v.yildiz ? "ac" : "") + '">★</i>').join("") + "</div>";
      satirlar.push(sat(t("sonuc.toplam"), onda(K2.toplamOnda)), sat(t("sonuc.ort"), onda(Math.round(oz.ort))), sat(t("sonuc.puan"), tamSayi(K2.puan)), sat(t("sonuc.kusursuz"), oz.kusursuz + "/" + oz.adet + (K2.tam ? "  💎" + K2.tam : "")));
    }
    if (m.mod === "gunluk") {
      if (!m.resmi && !m.gecmis && v.resmiKayit) not += '<p class="alt">' + esc(t("oyun.antrenmanNot")) + " · " + esc(t("menu.gunlukBitti", { n: onda(v.resmiKayit.s) })) + "</p>";
      if (m.baskaSekme) not += '<p class="alt">' + esc(t("oyun.gunBaskaSekme")) + "</p>";
      if (v.dun && v.resmiKayit) not += '<p class="alt">' + esc(t("sonuc.gunDun", { a: onda(v.dun.s), b: onda(v.resmiKayit.s) })) + "</p>";
    }
    const ys = yakinSatir(b), sonraki = m.mod === "bolum" && v.tamam && !m.misafir && m.no < TY.TOPLAM_BOLUM;
    if (sonraki) bt += '<button class="dugme" data-a="sonraki" type="button">' + esc(t("sonuc.sonraki")) + " " + TYDil.ok("ileri", true) + "</button>";
    if (m.mod === "gunluk") bt += (v.resmiKayit ? '<button class="dugme" data-a="gunPaylas" type="button">📤 ' + esc(t("sonuc.paylas")) + "</button>" : "") + '<button class="dugme ikinci" data-a="gunRovans" type="button">↻ ' + esc(t("sonuc.rovans")) + ' <small>(' + esc(t("sonuc.rovansAlt")) + ")</small></button>";
    else bt += '<button class="dugme ' + (sonraki ? "ikinci" : "") + '" data-a="tekrar" type="button">↻ ' + esc(t("sonuc.tekrar")) + "</button>";
    const noktalar = K2.kesimler.slice(0, m.mod === "sonsuz" ? 0 : N).map((k, i) => { const c = NOKTA_SINIF[k.sinif]; return '<button type="button" class="nk ' + c + '" data-a="rovans" data-v="' + i + '" aria-label="' + esc(t("sekilNo", { a: i + 1, b: N }) + ": " + onda(k.sapmaOnda)) + '"><i aria-hidden="true">' + NOKTA_SEKIL[c] + '</i><span dir="ltr">' + (k.sinif === "kacti" ? "—" : esc(onda(k.sapmaOnda))) + "</span></button>"; }).join("");
    panel("<h2>" + esc(baslik) + "</h2>" + yildiz + (ys ? '<div class="yakin">' + esc(ys) + "</div>" : "") + '<ul class="liste">' + satirlar.join("") + "</ul>" + not + bt +
      (noktalar ? '<div id="s-noktalar" dir="ltr">' + noktalar + '</div><p class="alt np">' + esc(t("sonuc.noktaIpucu")) + "</p>" : "") +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="gelisimS" type="button">📈 ' + esc(t("menu.gelisim")) + '</button><button class="dugme ikinci kucuk" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button></div>", sonraki ? '[data-a="sonraki"]' : '[data-a="tekrar"], [data-a="gunPaylas"], .dugme', "sonuc");
  }
  function gunPaylas(anahtar) {
    const a = anahtar || gunBilgi().bugun, k = S.gun[a]; if (!k) return;
    let seri = 0, ek = ""; try { seri = CK().seri().uzunluk; ek = " · " + CK().metin("gunun"); } catch (e) { ek = " · " + t("menu.gunluk"); }
    const metin = TY.paylasimMetni({ baslik: "✂️ " + t("ad") + ek, tarih: tarihYaz(a), toplamEtiket: t("paylas.toplam"), toplamMetin: onda(k.s), k: k.k, seri, hiz: k.h });
    try { if (CK() && CK().paylas) { CK().paylas(metin, CK().baglantiUret({ gun: a })); return; } } catch (e) {}
    try { if (navigator.share) navigator.share({ text: metin }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(metin).catch(() => {}); } catch (e) {}
  }

  // ---------- duraklat ----------
  function duraklat(otomatik) {   // otomatik: odak kaybı/gizlenme; ikinci-duraklatma cezasına sayılmaz
    if (!K || !kosuda()) return;
    const sim = simdi();
    if (faz === "kayma") {
      const tk = tkHesap(sim);
      if (tk >= sek.hareket.TG && !(meta.ilkAcilis && K.kesimler.length === 0)) { if (otomatik !== true) { durSay++; if (durSay >= 2) kacir(); } }
      durTk = tk;
    } else if (faz === "serbest" && sb) { sb.gecen = sim - sb.bas; sb.p1 = sb.p2 = null; sb.pid = null; if (otomatik !== true) { durSay++; if (durSay >= 2) kacir(); } }
    durOnce = faz; if (son) son.gecen = sim - son.t0;
    faz = "dur"; Ses.askiya();
    panel("<h2>" + esc(t("duraklat.baslik")) + '</h2><p class="alt">' + esc(t("duraklat.not")) + '</p><button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + "</button>" +
      (meta.mod === "gunluk" || meta.mod === "rovans" ? "" : '<button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + "</button>") +
      '<button class="dugme ikinci" data-a="' + (meta.mod === "gunluk" && meta.resmi ? "gunCik" : "kosuMenu") + '" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() {
    if (faz !== "dur") return;
    panelKapat(); Ses.baslat(); const sim = simdi(); faz = durOnce; devamAn = sim;
    if (faz === "kayma") {
      const TG = sek.hareket.TG;
      if (durTk < TG) { tBas = sim; donukTk = null; } else { donukTk = Math.max(TG, durTk - 600); tBas = sim + 400 - donukTk; }
    } else if (faz === "serbest" && sb) sb.bas = sim - sb.gecen;
    else if (son) son.t0 = sim - (son.gecen || 0);
    try { const ae = document.activeElement; if (ae && ae.blur && ae !== document.body) ae.blur(); } catch (e) {}
  }
  function kosudanCik() { cekFlush(); ic("yenile"); menuAc(); }
  function yenidenBasla() { if (!meta || meta.mod === "gunluk" || meta.mod === "rovans") return; const a = meta.ayar; cekFlush(); basla(a); }
  // Kazara dokunuşa karşı: koşu 3 kesimi geçtiyse ↻ / R önce duraklatıp onay ister (ilerleme sessizce kaybolmasın)
  function yenidenIste() {
    if (!meta || meta.mod === "gunluk" || meta.mod === "rovans" || !K) return;
    if (K.kesimler.length < 3 || !kosuda()) { yenidenBasla(); return; }
    duraklat(true);
    panel("<h2>" + esc(t("duraklat.yeniden")) + '</h2><p class="alt">' + esc(t("duraklat.yenidenSor")) + '</p><button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + '</button><button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + "</button>", '[data-a="devamEt"]');
  }

  // ---------- giriş ----------
  function sahneNokta(e) { const r = sahneKap.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; }
  function altKur() {
    katman.addEventListener("click", e => {
      const b = e.target.closest("[data-a]");
      if (!b) return;   // panel dışına dokunmak hiçbir şey yapmaz (yanlışlıkla tekrar başlatmasın)
      if (b.disabled) return; audio(); Ses.tik(); const a = b.dataset.a;
      if ((a === "tekrar" || a === "sonraki" || a === "rovans") && e.detail > 0 && simdi() - panelAn < 450) return;   // hayalet tıklama koruması
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "gunluk") yerelGunluk();
      else if (a === "sonsuz") basla({ mod: "sonsuz" });
      else if (a === "antrenman") antrenmanPaneli();
      else if (a === "antBasla") basla({ mod: "antrenman", bolge: +b.dataset.v });
      else if (a === "nasil") { if (window.TYOG) TYOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.TYOG) TYOG.demo(() => menuAc()); }
      else if (a === "ayar") ayarPaneli();
      else if (a === "gelisim") gelisimPaneli(false);
      else if (a === "gelisimS") gelisimPaneli(true);
      else if (a === "sonucaDon") sonucPaneli();
      else if (a === "menuyeDon") menuAc();
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "hiz") { S.ay.hiz = S.ay.hiz === 100 ? 75 : S.ay.hiz === 75 ? 60 : 100; kaydet(); ayarPaneli(); const f = katman.querySelector('[data-a="hiz"]'); if (f) f.focus(); }
      else if (a === "dilSec") { if (TYDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "devamEt" || a === "gunCikHayir") { if (a === "gunCikHayir") { faz = "dur"; } devamEt(); }
      else if (a === "yeniden") yenidenBasla();
      else if (a === "kosuMenu" || a === "gunCikEvet") kosudanCik();
      else if (a === "gunCik") panel("<h2>" + esc(t("duraklat.menu")) + "</h2><p>" + esc(t("duraklat.gunCik")) + '</p><button class="dugme" data-a="gunCikHayir" type="button">' + esc(t("duraklat.gunCikHayir")) + '</button><button class="dugme ikinci" data-a="gunCikEvet" type="button">' + esc(t("duraklat.gunCikEvet")) + "</button>", '[data-a="gunCikHayir"]');
      else if (a === "sonraki") bolumAc(bitis.meta.no + 1, {});
      else if (a === "tekrar") basla(bitis.meta.ayar);
      else if (a === "rovans") rovansBasla(+b.dataset.v);
      else if (a === "gunRovans") gunlukBaslat(bitis.meta.bilgi, { rovans: true });
      else if (a === "gunPaylas") gunPaylas(bitis ? bitis.meta.anahtar : null);
    });
    araclar.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (a === "ayni") ayniSekil();
      else if (a === "sonrakiSekil") { if (faz === "fb" || faz === "bekle") sekilBasla(); }
      else if (a === "sonucaDon") sonucPaneli();
      else if (a === "hayalet") { if (S.kivilcim > 0 && (faz === "kayma" || faz === "serbest")) { S.kivilcim--; kaydet(); hayaletBit = simdi() + 1200; araclarGuncelle(); } }
    });
    alanEl.addEventListener("pointerdown", e => {
      if (panelAcik() || !kosuda() || e.target.closest("button, a")) return;
      if (e.isPrimary === false || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault(); audio(); document.body.classList.remove("klavye");
      const ts = olayZamani(e);
      if (faz === "serbest" && sb) {
        if (simdi() - sb.bas < TY.SERBEST_KORUMA_MS || sb.pid != null) return;
        const p = sahneNokta(e); sb.p1 = p; sb.p2 = p; sb.pid = e.pointerId; sb.klav = null;
        try { alanEl.setPointerCapture(e.pointerId); } catch (x) {}
        return;
      }
      if (faz === "bekle") return;
      if (kesDene(ts) === "erken") { const p = sahneNokta(e); el = { x: p.x, y: p.y, t: simdi() }; }
    });
    alanEl.addEventListener("pointermove", e => {
      if (!sb || sb.pid !== e.pointerId || faz !== "serbest") return;
      let s = e; try { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (l && l.length) s = l[l.length - 1]; } catch (x) {}
      sb.p2 = sahneNokta(s);
    });
    const birak = (e, iptal) => {
      if (!sb || sb.pid !== e.pointerId) return;
      const p1 = sb.p1, p2 = iptal ? null : sahneNokta(e); sb.pid = null; sb.p1 = sb.p2 = null;
      try { alanEl.releasePointerCapture(e.pointerId); } catch (x) {}
      if (!iptal && faz === "serbest" && p1 && p2) serbestKes(p1.x, p1.y, p2.x, p2.y);
    };
    alanEl.addEventListener("pointerup", e => birak(e, false));
    alanEl.addEventListener("pointercancel", e => birak(e, true));
    alanEl.addEventListener("lostpointercapture", e => { if (sb && sb.pid === e.pointerId) birak(e, true); });
    alanEl.addEventListener("contextmenu", e => e.preventDefault());
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    $("b-yeniden").addEventListener("click", () => { audio(); if (kosuda()) yenidenIste(); });
    $("b-ana").addEventListener("click", e => { if (kosuda() && K && K.kesimler.length >= 3 && meta && meta.mod !== "antrenman") { e.preventDefault(); audio(); duraklat(true); } });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector(".ck-kok.ck-acik, .ck-kok[open]") || (e.target && e.target.closest && e.target.closest(".ck-kok"))) return;
      const k = e.key, kk = k.length === 1 ? k.toLowerCase() : k;
      if (panelAcik()) {
        if (k === "Tab") odakTuzagi(e);
        else if (faz === "sonuc" && kk === "r" && bitis && bitis.meta.mod !== "gunluk" && simdi() - panelAn >= 450) { audio(); basla(bitis.meta.ayar); }
        return;
      }
      if (!kosuda()) return;
      if (k === "Tab") { document.body.classList.add("klavye"); return; }
      const dugmede = document.body.classList.contains("klavye") && document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName);
      if (kk === "p" || k === "Escape") { duraklat(); e.preventDefault(); return; }
      if (kk === "r") { if (!e.repeat) yenidenIste(); return; }
      if (faz === "serbest" && sb && /^Arrow/.test(k)) {
        document.body.classList.add("klavye"); e.preventDefault();
        if (!sb.klav) { sb.klav = { aci: 0, kay: 0, gor: true }; if (sb.sure === sek.sureMs) sb.sure = sek.sureMs * 2; return; }
        const a = (e.shiftKey ? 1 : 5) * Math.PI / 180, d = e.shiftKey ? .2 : 1;
        if (k === "ArrowLeft") sb.klav.aci -= a; else if (k === "ArrowRight") sb.klav.aci += a; else if (k === "ArrowUp") sb.klav.kay = sinir(sb.klav.kay + d, -40, 40); else sb.klav.kay = sinir(sb.klav.kay - d, -40, 40);
        return;
      }
      if (k === " " || k === "Enter" || (kk === "n" && faz === "fb")) {
        if (dugmede && kk !== "n") return;   // odak Tab ile bir düğmeye geldiyse tuş o düğmeye gider
        e.preventDefault(); if (e.repeat) return; audio();
        if (faz === "serbest" && sb) { const q = sb.klav || { aci: 0, kay: 0 }, nx = Math.cos(q.aci), ny = Math.sin(q.aci); if (!sb.klav) { sb.klav = { aci: 0, kay: 0, gor: true }; return; } serbestKes(MX + nx * q.kay + ny * 46, MY + ny * q.kay - nx * 46, MX + nx * q.kay - ny * 46, MY + ny * q.kay + nx * 46); }
        else if (faz === "bekle") { if (meta.mod === "antrenman") sekilBasla(); else ayniSekil(); }
        else kesDene(olayZamani(e));
      }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape") { if (faz === "dur") { devamEt(); e.stopPropagation(); } else if (faz === "menu" && katman.querySelector('[data-a="menuyeDon"]')) { menuAc(); e.stopPropagation(); } else if (faz === "sonuc" && katman.querySelector('[data-a="sonucaDon"]')) { sonucPaneli(); e.stopPropagation(); } }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { duraklat(true); Ses.askiya(); } });
    window.addEventListener("blur", () => { if (kosuda() && !saatF) duraklat(true); });
    window.addEventListener("storage", e => {   // çok sekme: günlük başka oturumda yazıldıysa bu tur antrenmana döner
      if (!e || e.key !== KEY || !meta || meta.mod !== "gunluk" || !meta.resmi || !e.newValue) return;
      try { const y = JSON.parse(e.newValue); if ((y.gunAcik && y.gunAcik.a === meta.anahtar && y.gunAcik.o !== oturum) || (y.gun && y.gun[meta.anahtar])) { meta.resmi = false; meta.kayit = false; meta.ilk = false; meta.baskaSekme = true; S.gunAcik = y.gunAcik ? TY.kayitTemizle(y).gunAcik : null; if (y.gun && y.gun[meta.anahtar]) S.gun[meta.anahtar] = TY.kayitTemizle(y).gun[meta.anahtar]; bantGoster(t("oyun.gunBaskaSekme"), 4, "yeni"); } } catch (x) {}
    });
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
    let n = Math.floor(Number(no)); if (!Number.isFinite(n) || n < 1) return;
    n = Math.min(TY.TOPLAM_BOLUM, n);
    ic("kapat"); audio();
    if (n > S.max) { if (o.misafir || o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true }); else basla({ mod: "bolum", no: Math.min(S.max, TY.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n });
  }
  function boot() {
    TYDil.baslat(); guncelleMetinler(); yerlestir(); ekranDuzeni();
    requestAnimationFrame(kare);
    if (basladi) return;   // bağlantı (?bolum / ?gun) çekirdek kurulurken bir tur başlattı
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    if (!linkli && !S.gorulen.ilk && S.max === 1 && S.ist.kesim === 0) basla({ mod: "bolum", no: 1, ilkAcilis: true });   // ilk açılış: oynanabilir ilk şekil
    else menuAc();
  }

  altKur();
  const TYIC = {
    S: () => S, kaydet, t, esc, onda, tamSayi, dil: () => TYDil.kod(), basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, azHareket, karsit, titre, guncelleMetinler, ayarPaneli, faz: () => faz, sahneCiz, cizO, buyutecVeri, gunBilgi, oturum,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); ekranDuzeni(); if (b) { kap.classList.add("gizli"); ic("bekle", true); } else ic("bekle", false); },
    _test: {
      saat: f => { saatF = f || null; }, damga: f => { damgaF = f || null; }, tarih: f => { tarihF = f || null; }, telafi: b => { telafiAcik = !!b; },
      kare: () => dongu(), kes: ts => kesDene(ts == null ? simdi() : ts), serbestKes, duraklat, devamEt, kacir,
      durum: () => ({ faz, mod: meta && meta.mod, i: K && K.i, havuz: K && K.havuz, puan: K && K.puan, seri: K && K.seri, bitti: K && K.bitti, tBas, tk: faz === "kayma" ? tkHesap(simdi()) : null, resmi: meta && meta.resmi }),
      K: () => K, sek: () => sek, meta: () => meta, son: () => son, bitis: () => bitis, kareAraligi: () => kareAraligi
    }
  };
  window.TYIC = TYIC;
})();
