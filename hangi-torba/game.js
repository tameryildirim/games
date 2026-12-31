"use strict";
// Hangi Torba · arayüz, ses, döngü ve akış. Oyun kuralları mantik.js içindedir (saf, tam sayı, testli); çizim ciz.js.
// Çekirdek bağlantısı cekim.js, "Nasıl oynanır" + örnek oynama ogretici.js. Dışa açılan tek nesne: window.HTIC.
// Sızıntı kuralı: karar anına kadar aday torbalar gizli torbayı ele veren hiçbir sınıf/öznitelik/stil taşımaz.
(function () {
  const HT = window.HT, Ciz = window.HTCiz;
  const KEY = HT.KAYIT_ANAHTAR;
  const $ = id => document.getElementById(id);
  const esc = Ciz.esc;

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır; hiçbir zaman silinmez) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = HT.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  function kaydet() {
    try {
      if (bozukHam != null) { if (depo.getItem(KEY + "-bozuk") == null) depo.setItem(KEY + "-bozuk", bozukHam); bozukHam = null; }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ---------- dil ----------
  HTDil.baslat();
  const t = (k, p) => HTDil.t(k, p);
  const kok = document.documentElement;
  const renkAd = c => t("renk." + c);
  const torbaAd = tb => tb.map((n, c) => (n > 0 ? t("oyun.torbaIcerik", { n, ad: renkAd(c) }) : null)).filter(Boolean).join(", ");

  // ---------- erişilebilirlik / hareket ----------
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ic = (f, ...a) => { try { return typeof HTIC[f] === "function" ? HTIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)
  const CK = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);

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
    gerilim(n) { const f = 220 * Math.pow(2, Math.min(12, n) / 12); this.ton(f, .12, "triangle", .09, 0, f * 1.5); },
    otur() { this.ton(900, .04, "square", .06, 0, 600); },
    sonTik() { this.ton(660, .05, "square", .07); },
    dogru(z) { const f = 440 * Math.pow(2, Math.min(z, 12) / 12); this.ton(f, .09, "square", .1); this.ton(f * 1.5, .13, "square", .08, .07); },
    parilti() { this.ton(1320, .12, "sine", .08, .12); },
    cesur() { [660, 880, 1175].forEach((f, i) => this.ton(f, .07, "square", .08, i * .055)); },
    boing() { this.ton(300, .14, "sine", .1, .1, 600); },
    yanlis() { this.ton(200, .32, "sawtooth", .13, 0, 120); },
    seriKir() { this.ton(330, .16, "triangle", .1, .16, 180); },
    sarim(n) { this.ton(500 + 40 * n, .03, "sine", .04); },
    hazir() { this.ton(440, .04, "square", .07); this.ton(440, .04, "square", .07, .4); },
    kazan() { [523, 659, 784].forEach((f, i) => this.ton(f, .14, "square", .09, i * .1)); },
    altin() { this.kazan(); this.ton(1568, .3, "sine", .08, .32); },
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
  let K = null, meta = null, faz = "menu", sonSonuc = null, oncekiOdak = null, cevapAn = 0;
  let fbZ = 0, balonZ = 0, balonYapiskan = false, sarimZ = [], kipZ = 0, temaZ = 0, temaBekleyen = null;
  let oncekiMs = null, saatAcik = true, raf = 0, sonSn = -1, hazirBekle = false, atlaPid = null, kavramAcik = false;
  const t0 = performance.now(), misafirDn = {};
  const torbalar = $("torbalar"), serit = $("serit"), katman = $("katman"), kap = $("oyun-kap"), geriEl = $("geri"), mesaj = $("geri-bildirim");
  const gizliTorba = $("gizli-torba"), kipEl = $("kip"), cipEl = $("cip"), sonCubuk = $("son-cubuk"), sonIc = $("son-ic"), kavramEl = $("kavram"), ipucuEl = $("ipucu"), cikis = $("cikis");
  const bayrakUst = document.querySelector("#bayraklar .bayrak-ust"), bayrakAlt = document.querySelector("#bayraklar .bayrak-alt");
  const saySifir = () => ({ dogru: 0, tamZaman: 0, erken: 0, tuzakKacti: 0, hatasiz: 0, iadesiz: 0, dort: 0, kusursuz: 0 });
  const sinir = HT.sinir;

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
    const rtl = HTDil.rtl();
    kok.lang = HTDil.kod(); kok.dir = rtl ? "rtl" : "ltr";
    document.title = t("ad");
    $("l-puan").textContent = t("hud.puan"); $("l-soru").textContent = t("hud.soru"); $("l-seri").textContent = t("hud.seri");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("b-mercek-ad").textContent = t("oyun.mercek"); $("b-mercek").title = t("oyun.mercekAlt"); $("b-mercek").setAttribute("aria-label", t("oyun.mercek") + ": " + t("oyun.mercekAlt"));
    $("b-atla").setAttribute("aria-label", t("oyun.atla")); $("b-atla").title = t("oyun.atla");
    $("b-onay-ad").textContent = t("oyun.onayla");
    $("seri-cubuk").setAttribute("aria-label", t("hud.seri"));
    torbalar.setAttribute("aria-label", t("oyun.soru")); serit.setAttribute("aria-label", t("oyun.serit")); gizliTorba.setAttribute("aria-label", t("oyun.gizli"));
    baslikGuncelle();
    if (K && (faz === "oyun" || faz === "geri")) { yenidenCiz(); hudGuncelle(); }
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (K && faz !== "menu" && faz !== "demo") b = K.mod === "gunluk" ? t("oyun.gunEtiket") : K.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : K.mod === "antrenman" ? t("oyun.antEtiket") : t("bolumAd", { n: K.no }) + (S.ab[K.no] ? " 🚩" : "");
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }
  function hudGuncelle() {
    if (!K) return;
    const serbest = K.mod === "sonsuz" || K.mod === "antrenman", tavan = K.mod === "sonsuz" ? 8 : 5;
    $("v-puan").textContent = K.puan;
    $("v-soru").textContent = serbest ? String(K.n + 1) : t("soruNo", { a: Math.min(HT.SORU_SAYISI, K.n + 1), b: HT.SORU_SAYISI });
    $("v-seri").textContent = K.seri;
    const canli = K.mod === "bolum" || K.mod === "sonsuz";
    $("l-can").textContent = canli ? t("hud.can") : t("hud.hata");
    $("v-can").textContent = canli ? "♥".repeat(Math.max(0, K.can)) + "♡".repeat(Math.max(0, HT.CAN - K.can)) : (K.mod === "antrenman" ? "♾" : String(K.hata));
    const z = $("seri-cubuk"); z.setAttribute("aria-valuenow", Math.min(8, K.seri));
    $("seri-ic").style.width = Math.min(100, Math.round(100 * Math.min(8, K.seri) / 8)) + "%";
    $("seri-x").textContent = K.seri ? t("oyun.seriX", { n: HT.carpan(K.seri, tavan) }) : "";
    z.classList.toggle("sicak", K.seri >= 4);
  }

  // ---------- çizim ----------
  const bilyeIc = (renk, soluk) => Ciz.bilyeHtml(renk, { renkKoru: renkKoru(), soluk });
  function soruCiz() {
    const q = K.soru;
    torbalar.dataset.t = q.T; torbalar.style.setProperty("--T", q.T);
    torbalar.innerHTML = q.torbalar.map((tb, i) => Ciz.torbaHtml(tb, i, { etiket: t("oyun.torba", { n: i + 1, ad: torbaAd(tb) }), renkKoru: renkKoru() })).join("");
    let y = "", b = ""; for (let i = 0; i < q.N; i++) { y += '<li class="yuva"></li>'; b += "<i></i>"; }
    serit.innerHTML = y; serit.className = q.iadesiz ? "iadesiz" : ""; $("serit-kap").style.setProperty("--N", q.N);
    bayrakUst.innerHTML = b; bayrakAlt.innerHTML = b;
    gizliTorba.className = ""; gizliTorba.querySelector(".soru-isareti").textContent = "?";
    kipEl.className = q.iadesiz ? "iadesiz" : "";
    kipEl.innerHTML = '<span class="ik" aria-hidden="true">' + (q.iadesiz ? "⛔" : "↩") + "</span><span>" + esc(t(q.iadesiz ? "oyun.iadesiz" : "oyun.iadeli")) + "</span>";
    const c = q.ozel === "final" ? t("oyun.final") : q.ozel === "acilis" ? t("oyun.ucAc") : meta && meta.alistirma ? t("oyun.alistirmaEtiket") : "";
    cipEl.textContent = c; cipEl.className = c ? "dolu" + (q.ozel === "final" ? " final" : "") : "";
    cikis.innerHTML = "";
  }
  function bilyeKoy(i, renk, ucus, soluk) {
    const y = serit.children[i]; if (!y) return;
    y.innerHTML = bilyeIc(renk, soluk) + '<span class="sr">' + esc(t("oyun.bilye", { n: i + 1, ad: renkAd(renk) })) + "</span>";
    y.classList.add("dolu");
    if (ucus && !azHareket()) {
      const b = y.firstChild, a = gizliTorba.getBoundingClientRect(), h = y.getBoundingClientRect();
      b.style.setProperty("--dx", Math.round(a.left + a.width / 2 - (h.left + h.width / 2)) + "px");
      b.style.setProperty("--dy", Math.round(a.top + a.height * .3 - (h.top + h.height / 2)) + "px");
      b.classList.add("ucus");
      gizliTorba.classList.remove("salla"); void gizliTorba.offsetWidth; gizliTorba.classList.add("salla");
    }
  }
  // güven çubukları: duzey 0 kapalı · 1 soluk (yalnız dolgu) · 2 tam (yüzde + %90 çentiği)
  function cubukUygula(duzey, yz, nokta) {
    torbalar.dataset.c = duzey;
    torbalar.querySelectorAll(".torba").forEach((b, i) => {
      b.querySelector(".guven-ic").style.width = duzey && yz ? yz[i] + "%" : "0";
      b.querySelector(".guven-yuzde").textContent = duzey === 2 && yz ? yz[i] + "%" : "";
      b.classList.toggle("esik", duzey === 2 && !!nokta && nokta.w[i] * 10 >= 9 * nokta.W);   // çentik parlaması tam sayıya göre
    });
  }
  function cubukGuncelle() {
    if (!K || !K.soru) return;
    const g = HT.gorunen(K);
    cubukUygula(g.canli, g.yuzdeler, g.n > 0 ? K.soru.egri[g.n - 1] : null);
  }
  function araclarGuncelle() {
    const b = $("b-mercek"), nEl = $("b-mercek-n"), oyun = faz === "oyun" && K && !K.bitti;
    if (K) {
      const hak = K.ipucuHak, ant = K.mod === "antrenman", satilir = (K.mod === "bolum" || K.mod === "sonsuz") && meta && meta.yaz;
      nEl.textContent = hak > 0 ? "×" + hak : satilir ? "🔮" + HT.MERCEK_FIYAT : "";
      b.disabled = !oyun || ant || K.mercek || (K.soru && !!K.soru.rehber) || (hak <= 0 && !satilir);
      b.classList.toggle("gizli", ant);
    }
    const a = $("b-atla"); a.disabled = !K || !((faz === "oyun" && K.faz === "hazir") || faz === "geri");
    a.classList.toggle("nabiz", !a.disabled && !azHareket() && K.mod === "bolum" && S.ist.soru < 12);
    const o = $("b-onay"); o.classList.toggle("gizli", !S.ay.onay); o.disabled = !oyun || K.secim == null;
  }
  function mesajYaz(ana, sinif, ek) {
    mesaj.className = sinif || "";
    mesaj.innerHTML = ana ? "<b>" + esc(ana) + "</b>" + (ek ? "<small>" + esc(ek) + "</small>" : "") : "";
  }
  function yenidenCiz() {   // dil / renk körü ayarı değişince: aynı durumu yeniden çiz (animasyonsuz)
    if (!K || !K.soru) return;
    soruCiz();
    for (let i = 0; i < K.cekilen; i++) bilyeKoy(i, K.soru.dizi[i], false);
    if (faz === "geri" && sonSonuc) sonucCiz(sonSonuc, true); else { cubukGuncelle(); secimIsaret(); }
    araclarGuncelle();
  }

  // ---------- balon (bindirme; akışı durdurmaz) ----------
  function balonGoster(m, ms, yapiskan) {
    clearTimeout(balonZ); balonYapiskan = !!yapiskan;
    ipucuEl.textContent = m; ipucuEl.classList.remove("gizli");
    if (!yapiskan) balonZ = setTimeout(balonKapat, ms || 4000);
  }
  function balonKapat() { clearTimeout(balonZ); balonYapiskan = false; ipucuEl.classList.add("gizli"); ipucuEl.textContent = ""; }
  function balonBir(id) {
    if (!meta || !meta.yaz || !K || K.mod !== "bolum") return false;
    if (!HT.balonIsaretle(S, id)) return false;
    kaydet(); balonGoster(t("balon." + id), 4000);
    return true;
  }
  function kavramKapat() { if (!kavramAcik) return; kavramAcik = false; kavramEl.classList.add("gizli"); kavramEl.textContent = ""; }
  function parmakKaldir() { torbalar.querySelectorAll(".pr").forEach(e => e.remove()); }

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

  function ekranDuzeni() {
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu);
    document.body.classList.toggle("oyunda", !menu);
    document.body.classList.toggle("durakli", faz === "dur");
    $("b-dur").style.visibility = menu || faz === "sonuc" || faz === "demo" ? "hidden" : "visible";
    baslikGuncelle();
  }
  function temaUygula() { kok.dataset.tema = S.tema || "cam"; }

  // ---------- menü ----------
  function ozetSatiri() {
    const ist = HT.istatistik(S), p = [];
    p.push(t("menu.ilerleme", { a: ist.bolum, b: HT.TOPLAM_BOLUM }));
    if (ist.altin) p.push("🚩 " + t("menu.altin", { a: ist.altin, b: HT.TOPLAM_BOLUM }));
    if (S.rekor) p.push(t("menu.rekor", { n: S.rekor }));
    p.push("🔮 " + t("menu.kristal", { n: S.kristal }));
    let h = '<p class="alt ozet">' + p.map(esc).join(" · ") + "</p>";
    if (ist.ustalik != null) h += '<p class="alt ozet usta">🧠 ' + esc(t("menu.ustalik", { n: ist.ustalik })) + (ist.kiyas ? " · " + esc(t("menu.ustalikKiyas", { a: ist.kiyas.a, b: ist.kiyas.b })) + " " + (ist.kiyas.yon > 0 ? "↑" : ist.kiyas.yon < 0 ? "↓" : "→") : "") + "</p>";
    return h;
  }
  function gunlukSatiri() {
    const C = CK(); let bugun = null; try { bugun = C && C.bugun ? C.bugun() : null; } catch (e) {}
    if (!bugun) return "";
    const g = Object.prototype.hasOwnProperty.call(S.gun, bugun) ? S.gun[bugun] : null;
    const iki = '<div class="sira2"><button class="dugme ikinci kucuk" data-a="gunPaylas" type="button"><span>📤 ' + esc(t("menu.paylas")) + '</span></button><button class="dugme ikinci kucuk" data-a="gunAlistirma" type="button"><span>🎯 ' + esc(t("menu.alistirma")) + "</span></button></div>";
    if (g && g.b === 1) return '<p class="alt gb">📅 ' + esc(t("menu.gunlukBitti", { n: g.y })) + "</p>" + iki;
    if (g && g.k.length > 0) return '<p class="alt gb dv">📅 ' + esc(t("menu.gunlukDevam", { a: g.k.length, b: HT.SORU_SAYISI })) + "</p>";
    let cs = null; try { cs = C.gunlukSonuc(bugun); } catch (e) {}
    if (!g && cs) return '<p class="alt gb">📅 ' + esc(t("menu.gunlukCozuldu")) + " " + "★".repeat(sinir(Math.floor(Number(cs.yildiz) || 0), 0, 3)) + "</p>";   // ana kayıt varsayılana dönmüş: yüzde ve Paylaş yok
    return '<p class="alt gunalt">📅 ' + esc(t("menu.gunlukAlt")) + "</p>";
  }
  function menuAc() {
    faz = "menu"; zamanlariTemizle(); balonKapat(); kap.classList.add("gizli"); K = null; ic("bekle", false); ekranDuzeni();
    const ilk = S.max <= 1 && !Object.keys(S.y).length, pz = S.pz[S.max];
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>▶ ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span>" + (pz ? '<small class="dalt">' + esc(t("menu.enPuan", { n: pz })) + "</small>" : "") + "</button>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="sonsuz" type="button" title="' + esc(t("menu.sonsuzAlt")) + '"><span>♾️ ' + esc(t("menu.sonsuz")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="antrenman" type="button" title="' + esc(t("menu.antrenmanAlt")) + '"><span>🎓 ' + esc(t("menu.antrenman")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button></div>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button>" +
      '<div class="ck-satir" id="ck-yer"></div>' + gunlukSatiri() + ozetSatiri(), '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
  }

  // ---------- ayarlar ----------
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v, alt) => '<div class="satir"><span>' + esc(ad) + (alt ? '<small class="salt">' + esc(alt) + "</small>" : "") + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === HTDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === HTDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    const karolar = HT.TEMALAR.map(([id, fiyat]) => {
      const acik = S.temalar.indexOf(id) >= 0, secili = S.tema === id;
      return '<button class="dugme ikinci kucuk karo' + (secili ? " secili" : "") + (acik ? "" : " kilitli") + '" data-a="tema" data-v="' + id + '" data-onizle="' + id + '" type="button"' + (secili ? ' aria-current="true"' : "") + '><i class="orn" aria-hidden="true"></i><span>' + esc(t("ay.tema." + id)) + "</span>" +
        (acik ? "" : "<small>🔮 " + fiyat + "</small>") + "</button>";
    }).join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("onay", t("ay.onay"), S.ay.onay) + satir("sakin", t("ay.sakin"), S.ay.sakin, t("ay.sakinAlt")) +
      '<h2 class="k">' + esc(t("ay.gorunum")) + ' <small class="krs">🔮 ' + S.kristal + '</small></h2><div class="karolar">' + karolar + "</div>" +
      '<p class="alt tema-not" role="status">' + (temaBekleyen ? esc(t("ay.temaOnay")) : "") + "</p>" +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button>", temaBekleyen ? '[data-v="' + temaBekleyen + '"]' : '[data-a="menuyeDon"]');
  }
  function temaSec(id) {
    const kayitli = HT.TEMALAR.find(x => x[0] === id); if (!kayitli) return;
    clearTimeout(temaZ);
    if (S.temalar.indexOf(id) >= 0) { temaBekleyen = null; S.tema = id; kaydet(); temaUygula(); ayarPaneli(); return; }
    const fiyat = kayitli[1];
    if (S.kristal < fiyat) { temaBekleyen = null; ayarPaneli(); const n = katman.querySelector(".tema-not"); if (n) n.textContent = t("oyun.kristalYok") + " (" + t("ay.temaKilit", { n: fiyat }) + ")"; Ses.yanlis(); return; }
    if (temaBekleyen !== id) { temaBekleyen = id; ayarPaneli(); temaZ = setTimeout(() => { temaBekleyen = null; if (faz === "menu" && katman.querySelector(".karolar")) ayarPaneli(); }, 3500); return; }
    temaBekleyen = null; S.kristal -= fiyat; S.temalar.push(id); S.tema = id; kaydet(); temaUygula(); Ses.kazan(); ayarPaneli();
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else if (K && (faz === "oyun" || faz === "geri") && ad === "renkKoru") yenidenCiz();
  }

  // ---------- tur ----------
  function zamanlariTemizle() { clearTimeout(fbZ); sarimZ.forEach(clearTimeout); sarimZ = []; clearTimeout(kipZ); }
  function basla(ayar) {
    ayar = Object.assign({}, ayar || {});
    zamanlariTemizle(); balonKapat(); kavramKapat(); sonSonuc = null; hazirBekle = false;
    HTOGdur();
    ic("bekle", true);
    const mod = ["bolum", "gunluk", "sonsuz", "antrenman"].indexOf(ayar.mod) >= 0 ? ayar.mod : "bolum";
    if (ayar.rehber && S.gorulen.ogr) ayar.rehber = false;
    const a = { mod, no: ayar.no, tempo: S.ay.sakin ? 8 : 5, max: S.max, lv0: Math.max(1, S.max - 15) };
    const misafir = !!ayar.misafir;
    if (mod === "bolum") {
      const no = ayar.rehber ? 1 : sinir(Math.floor(Number(ayar.no)) || 1, 1, HT.TOPLAM_BOLUM);
      let dn;
      if (misafir) { dn = misafirDn[no] || 0; misafirDn[no] = dn + 1; }
      else { dn = S.dn[no] || 0; S.dn[no] = Math.min(9999, dn + 1); kaydet(); }   // her başlatma farklı 8 soru (ezber kırıcı)
      a.no = no; a.dn = dn; a.rehber = !!ayar.rehber;
    } else if (mod === "gunluk") { a.gunTohum = ayar.gunTohum >>> 0; a.gunluk = ayar.gunluk; a.devam = ayar.devam || null; }
    else a.bas = Date.now() >>> 0;   // rastgeleliğin TEK kaynağı (oturum tohumu)
    K = HT.turYeni(a);
    meta = { ayar, misafir, gecmis: !!ayar.gecmis, alistirma: !!ayar.alistirma, gunIlk: mod === "gunluk" && !ayar.alistirma && !misafir,
      yaz: !misafir && !ayar.alistirma && mod !== "antrenman", say: saySifir(), sure: 0, parmak: false };
    panelKapat(); faz = "oyun"; ekranDuzeni(); kap.classList.remove("gizli");
    if (K.bitti) { bitir(); return; }   // yarım günlük tur zaten 8 kareye ulaşmış
    soruGoster(true);
  }
  function soruGoster(ilk) {
    zamanlariTemizle(); sonSonuc = null; hazirBekle = false; sonSn = -1; meta.parmak = false;
    kap.classList.remove("fb", "kilitli", "sars"); geriEl.classList.add("gizli"); geriEl.innerHTML = ""; sonCubuk.classList.add("gizli"); sonIc.style.width = "100%";
    faz = "oyun"; oncekiMs = null;
    soruCiz(); cubukGuncelle(); hudGuncelle(); araclarGuncelle(); ekranDuzeni();
    mesajYaz(t("oyun.hazir"), "bilgi"); mesaj.dataset.tur = "hazir";
    const q = K.soru, p = HT.profil(K.no);
    if (ilk && meta.yaz && K.mod === "bolum" && !K.rehberli && p.yeni && !S.gorulen.balon["y_" + p.yeni]) {   // yeni kavram şeridi: hazırlığı 2 sn uzatır, modal değil
      if (HT.hazirlikEkle(K, HT.KAVRAM_MS)) { kavramEl.textContent = "💡 " + t("yeni." + p.yeni); kavramEl.classList.remove("gizli"); kavramAcik = true; HT.balonIsaretle(S, "y_" + p.yeni); kaydet(); }
    }
    if (q.iadesiz || p.iadesiz === 2) { kipEl.classList.add("buyuk"); kipZ = setTimeout(() => kipEl.classList.remove("buyuk"), 600); }
    if (q.rehber && q.rehber.id === "r3") balonGoster(t("rehber.r3"), 5000);
    else if (K.mod === "bolum" && K.no === 2 && K.n === 0) balonBir("b5");
    if (document.hidden) duraklat();
  }
  function cekimOlayi(o) {
    const q = K.soru;
    bilyeKoy(o.i, o.renk, true);
    Ses.gerilim(o.i); setTimeout(() => { Ses.otur(); titre(8); }, HT.ZIPLA_MS);
    cubukGuncelle();
    if (o.i === 0) {
      if (mesaj.dataset.tur === "hazir") { mesajYaz(""); mesaj.dataset.tur = ""; }
      if (meta.gunIlk) { const g = S.gun[K.gunluk]; if (g && g.b === 0) { g.a = Math.max(g.a, Math.min(8, K.n + 1)); kaydet(); } }   // sorunun bilyesi çıktı: ikinci kez "ilk deneme" olmaz
      if (!S.gorulen.ogr && !q.rehber) balonBir("b2");
      araclarGuncelle();
    }
    if (q.rehber && q.rehber.kilit && K.cekilen >= q.rehber.dur && !meta.parmak) {
      meta.parmak = true;
      setTimeout(() => {
        if (faz !== "oyun" || !K || K.soru !== q) return;
        const b = torbalar.querySelector('.torba[data-i="' + q.gizli + '"]');   // yalnız rehberin kilitli ilk sorusunda: doğru torba bilerek gösterilir
        if (b) b.insertAdjacentHTML("beforeend", '<span class="pr" aria-hidden="true">👆</span>');
        balonGoster(t("rehber.r1"), 0, true);
      }, HT.ZIPLA_MS + 120);
    }
  }
  function adim(dt) {
    if (!K || faz !== "oyun") return;
    const onceHazir = K.faz === "hazir";
    const ol = HT.ilerlet(K, dt);
    meta.sure += Math.max(0, Math.min(HT.DT_UST, dt));
    for (let i = 0; i < ol.length; i++) {
      const o = ol[i];
      if (o.tur === "cekim") cekimOlayi(o);
      else if (o.tur === "sonBasladi") { sonCubuk.classList.remove("gizli"); mesajYaz(t("oyun.sonBilye"), "uyari"); mesaj.dataset.tur = "son"; }
      else if (o.tur === "sureDoldu") { sonucIsle(o.sonuc); return; }
    }
    if (onceHazir && K.faz !== "hazir") { kavramKapat(); araclarGuncelle(); }
    if (K.faz === "son") {
      const kalan = HT.cekimAni(K, K.soru.N - 1) + HT.SON_MS - K.t;
      sonIc.style.width = Math.max(0, Math.min(100, Math.round(kalan * 100 / HT.SON_MS))) + "%";
      const sn = Math.ceil(kalan / 1000); if (sn !== sonSn) { if (sonSn !== -1) Ses.sonTik(); sonSn = sn; }
    }
    if (hazirBekle && K.t >= K.kilitT) { hazirBekle = false; kap.classList.remove("kilitli"); if (mesaj.dataset.tur === "hazirsay") { mesajYaz(""); mesaj.dataset.tur = ""; } }
  }
  // mutlak zamandan tam sayı dt: kesir kaybolmaz; 60/120/240 Hz'de tempo aynı
  function dongu() {
    raf = requestAnimationFrame(dongu);
    if (!saatAcik || faz !== "oyun" || !K || document.hidden) { oncekiMs = null; return; }
    const simdi = Math.floor(performance.now() - t0);
    if (oncekiMs == null) { oncekiMs = simdi; return; }
    const dt = simdi - oncekiMs; oncekiMs = simdi;
    if (dt > 0) adim(dt);
  }

  // ---------- karar ----------
  function secimIsaret() { torbalar.querySelectorAll(".torba").forEach(b => b.classList.toggle("secili", !!K && K.secim === +b.dataset.i)); }
  function torbaTitret(i) {
    const b = torbalar.querySelector('.torba[data-i="' + i + '"]'); if (!b || azHareket()) return;
    b.classList.remove("titre"); void b.offsetWidth; b.classList.add("titre");
  }
  function torbaBas(i) {
    if (faz !== "oyun" || !K || K.bitti) return;
    const q = K.soru;
    if (!(i >= 0 && i < q.T)) return;
    if (K.faz === "hazir" || K.cekilen < 1) { torbaTitret(i); balonGoster(t("oyun.onceBilye"), 1800); return; }   // hazırlıkta torbaya dokunmak karar da atlama da DEĞİL
    if (S.ay.onay && K.secim !== i) {
      if (HT.secimYap(K, i)) { secimIsaret(); mesajYaz(t("oyun.onayIstem"), "bilgi"); mesaj.dataset.tur = "onay"; araclarGuncelle(); Ses.tik(); }
      else if (q.rehber && q.rehber.kilit && i !== q.gizli) { torbaTitret(i); balonGoster(t("rehber.r1y"), 0, true); }
      return;
    }
    const r = S.ay.onay ? HT.onayla(K) : HT.kararVer(K, i);
    if (!r) {
      if (q.rehber && q.rehber.kilit && K.cekilen >= 1 && i !== q.gizli) { torbaTitret(i); balonGoster(t("rehber.r1y"), 0, true); Ses.tik(); }
      return;   // KORUMA / kilit: kazara dokunuş yok sayılır
    }
    sonucIsle(r);
  }
  function onayBas() { if (faz !== "oyun" || !K || K.secim == null) return; const r = HT.onayla(K); if (r) sonucIsle(r); }
  function sonucIsle(r) {
    const q = K.soru, s = meta.say;
    faz = "geri"; sonSonuc = r; cevapAn = performance.now(); hazirBekle = false;
    balonKapat(); parmakKaldir(); kavramKapat(); sonCubuk.classList.add("gizli"); kap.classList.remove("kilitli"); mesaj.dataset.tur = "";
    let degisti = false;
    if (K.rehberli && !S.gorulen.ogr) { S.gorulen.ogr = 1; degisti = true; }
    if (meta.yaz) {
      S.ist.soru++; if (r.dogru) S.ist.dogru++; else if (r.sureDoldu) S.ist.sureDoldu++; else S.ist.yanlis++;
      S.ist.kullanilan += r.n;
      if (r.dogru) {
        s.dogru++;
        if (r.g === 0) { S.ist.tamZaman++; s.tamZaman++; }
        if (r.erken && !q.rehber && (K.mod !== "bolum" || K.no >= 3)) { S.ist.erken++; s.erken++; }
        if (r.tuzak) { S.ist.tuzakKacti++; s.tuzakKacti++; }
        if (q.iadesiz) { S.sayac.iadesiz++; s.iadesiz++; }
        if (q.T === 4) { S.sayac.dort++; s.dort++; }
      }
      S.enSeri = Math.max(S.enSeri, K.enSeri);
      if (meta.gunIlk) {   // günlük ilk deneme SORU SORU yazılır
        const g = S.gun[K.gunluk];
        if (g && g.b === 0 && g.k.length === K.n && g.k.length < 8) { g.k += HT.kareKodu(r.g, r.dogru); g.o.push(r.oran); g.p = K.puan; g.m = K.ipucu > 0 ? 1 : 0; g.a = Math.max(g.a, K.n + 1); }
      }
      degisti = true;
    }
    if (degisti) kaydet();
    sonucCiz(r, false); hudGuncelle(); araclarGuncelle();
    // ses + titreşim + bağlamsal balonlar
    let bekle;
    if (r.dogru) {
      Ses.dogru(K.seri);
      if (r.g === 0) { Ses.parilti(); titre([15, 30, 15]); } else if (r.erken) { Ses.cesur(); titre([10, 20, 10, 20, 10]); } else titre(12);
      if (r.tuzak) Ses.boing();
      puanUc("+" + r.puan);
      if (q.rehber && q.rehber.id === "r2") balonGoster(t("rehber.r2"), 5000);
      else if (r.tuzak) balonBir("b6") || 0;
      else if (!K.rehberli) balonBir("b3");
      bekle = 1500;
    } else {
      Ses.yanlis(); if (r.seriOnce > 0) Ses.seriKir(); titre([60, 40, 60]);
      if (!azHareket()) { kap.classList.remove("sars"); void kap.offsetWidth; kap.classList.add("sars"); }
      if (q.rehber && q.rehber.id === "r2") balonGoster(t("rehber.r2"), 5000);
      bekle = 4000;
    }
    const sarimSure = sarimBaslat(r);
    if (r.dogru) fbZ = setTimeout(ilerle, Math.max(bekle, sarimSure + 700), true);   // yanlışta oyuncu "Devam"a basana kadar açıklama ekranda kalır
  }
  function bayrakKoy(r) { const e = bayrakUst.children[r.nIdeal - 1]; if (e) { e.innerHTML = Ciz.bayrakSvg({ altin: r.dogru && r.g === 0 }); e.classList.add("in"); } }
  // geri bildirim görünümü (aninda: animasyonsuz yeniden çizim)
  function sonucCiz(r, aninda) {
    const q = K.soru, altin = r.dogru && r.g === 0, anim = !aninda && !azHareket();
    kap.classList.add("fb");
    gizliTorba.classList.add("acik"); gizliTorba.querySelector(".soru-isareti").textContent = String(r.gizli + 1);
    torbalar.querySelectorAll(".torba").forEach(b => {
      const i = +b.dataset.i; b.classList.remove("secili");
      if (i === r.gizli) b.classList.add("dogru"); else if (i === r.karar) b.classList.add("yanlis"); else b.classList.add("soluk");
    });
    for (let i = K.cekilen; i < r.nIdeal; i++) bilyeKoy(i, q.dizi[i], false, true);   // "şunlar gelecekti": soluk
    r.belirleyici.forEach(i => { const y = serit.children[i]; if (y) y.classList.add("belirleyici"); });
    const ia = bayrakAlt.children[r.n - 1]; if (ia && !r.sureDoldu) ia.innerHTML = Ciz.isaretSvg({ altin });
    // ana satır
    let ana, ek = [], sinif;
    if (r.sureDoldu) { ana = t("oyun.sureDoldu"); sinif = "kotu"; }
    else if (!r.dogru) {
      sinif = "kotu";
      if (r.bekle === 1) { ana = t("oyun.bekle1"); sinif = "kotu vurgulu"; }
      else if (r.bekle >= 2) { ana = r.tuzak ? t("oyun.tuzak") : t("oyun.aceleci", { p: r.guven }); ek.push(t("oyun.bekleN", { k: r.bekle })); }
      else ana = t("oyun.yanlisTorba", { p: r.guvenGizli });
    } else {
      sinif = altin ? "iyi altin" : "iyi";
      ana = r.g === 0 ? t("oyun.tam") : r.g < 0 ? t("oyun.cesur", { k: -r.g, p: r.guven }) : r.g === 1 ? t("oyun.gec1") : t("oyun.gecN", { g: r.g });
      ana += kok.dir === "rtl" ? " \u2066+" + r.puan + "\u2069" : " +" + r.puan;
      if (r.tuzak) ek.push("⚠ " + t("oyun.tuzakKactin"));
      if (r.final) ek.push(t("oyun.final"));
      if (r.canGeri) ek.push(t("oyun.dalga", { n: Math.floor(K.dogruSayisi / 10) + 1 }));
      if (r.carpan > 1 && ek.length < 2) ek.push(t("oyun.seriX", { n: r.carpan }));
    }
    if (r.dogru) { mesajYaz("✓ " + ana, sinif, ek.join(" · ")); geriEl.classList.add("gizli"); }
    else {
      mesajYaz("");
      const canli = (K.mod === "bolum" || K.mod === "sonsuz") && !q.rehber, alt = [];
      alt.push("🚩 " + t("oyun.ideal") + ": " + r.nIdeal + (r.sureDoldu ? "" : " · ▲ " + t("oyun.sen") + ": " + r.n));
      if (canli) alt.push(t("oyun.canGitti"));
      if (r.seriOnce > 0) alt.push(t("oyun.seriKirildi"));
      let not = "";
      if (!aninda && meta.yaz && K.mod === "bolum" && !q.rehber && HT.balonIsaretle(S, "b4")) { kaydet(); not = '<p class="not">' + esc(t("balon.b4")) + "</p>"; }
      else if (!aninda && r.tuzak && meta.yaz && K.mod === "bolum" && HT.balonIsaretle(S, "b6")) { kaydet(); not = '<p class="not">⚠ ' + esc(t("balon.b6")) + "</p>"; }
      geriEl.className = sinif;
      geriEl.innerHTML = '<div class="gb-metin"><b class="gb-ana">✗ ' + esc(ana) + "</b>" + (ek.length ? '<span class="gb-ek">' + esc(ek.join(" · ")) + "</span>" : "") +
        '<span class="gb-alt">' + esc(t("oyun.dogruBuydu")) + ": " + (r.gizli + 1) + " · " + esc(alt.join(" · ")) + "</span>" + not + "</div>" +
        '<button class="dugme" data-a="devam" type="button">' + "<span>" + esc(t("oyun.sonraki")) + ' <span class="ok-i" aria-hidden="true">▶</span></span></button>';
      geriEl.setAttribute("role", "status");
      if (!aninda) { const b = geriEl.querySelector("button"); if (b && document.body.classList.contains("klavye")) { try { b.focus({ preventScroll: true }); } catch (e) {} } }
    }
    if (r.dogru && anim) sac(r.karar);
    if (aninda) { const ust = Math.max(r.n, r.nIdeal); cubukUygula(2, HT.yuzdeler(q.egri[ust - 1]), q.egri[ust - 1]); bayrakKoy(r); }
  }
  // geri sarım: güven çubuğu n = 1 → max(n, nIdeal), 140 ms/bilye; %90'ı geçtiği bilyede bayrak iner. Dönen: toplam süre (ms)
  function sarimBaslat(r) {
    const q = K.soru, ust = Math.max(r.n, r.nIdeal), canliydi = HT.gorunen(K).canli === 2;
    const son = () => { cubukUygula(2, HT.yuzdeler(q.egri[ust - 1]), q.egri[ust - 1]); bayrakKoy(r); serit.querySelectorAll(".sarim").forEach(e => e.classList.remove("sarim")); };
    if (azHareket() || (r.dogru && canliydi)) { son(); return 0; }
    for (let n = 1; n <= ust; n++) {
      sarimZ.push(setTimeout(() => {
        if (faz !== "geri" || sonSonuc !== r) return;
        cubukUygula(2, HT.yuzdeler(q.egri[n - 1]), q.egri[n - 1]);
        serit.querySelectorAll(".sarim").forEach(e => e.classList.remove("sarim"));
        const y = serit.children[n - 1]; if (y) y.classList.add("sarim");
        Ses.sarim(n);
        if (n === r.nIdeal) bayrakKoy(r);
        if (n === ust) sarimZ.push(setTimeout(() => { if (sonSonuc === r) serit.querySelectorAll(".sarim").forEach(e => e.classList.remove("sarim")); }, 300));
      }, 140 * n));
    }
    return 140 * ust;
  }
  function puanUc(m) {
    if (azHareket()) return;
    const e = document.createElement("div"); e.className = "puanuc"; e.textContent = m; $("alan").appendChild(e); setTimeout(() => e.remove(), 800);
  }
  // doğru kararda aday torba bilyelerini saçar (≤ 10 öğe, 600 ms)
  function sac(i) {
    const b = torbalar.querySelector('.torba[data-i="' + i + '"]'); if (!b) return;
    const kb = kap.getBoundingClientRect(); let h = "";
    b.querySelectorAll(".izgara .by").forEach((e, j) => {
      const r = e.getBoundingClientRect(), ac = (j * 137.5 + 20) * Math.PI / 180, uz = 46 + (j % 4) * 14;
      h += '<span class="by sacilan" style="left:' + Math.round(r.left - kb.left) + "px;top:" + Math.round(r.top - kb.top) + "px;width:" + Math.round(r.width) + "px;height:" + Math.round(r.height) + "px;--sx:" + Math.round(Math.cos(ac) * uz) + "px;--sy:" + Math.round(Math.sin(ac) * uz - 26) + 'px">' + e.innerHTML + "</span>";
    });
    cikis.innerHTML = h;
    setTimeout(() => { cikis.innerHTML = ""; }, 650);
  }
  function ilerle(zorla) {
    if (faz !== "geri" || !K) return;
    if (zorla !== true && performance.now() - cevapAn < 350) return;   // geri bildirimde atlama 350 ms sonra etkin
    zamanlariTemizle(); balonKapat();
    if (K.bitti) { bitir(); return; }
    if (!HT.sonraki(K)) { bitir(); return; }
    soruGoster(false);
  }
  function atla() {
    if (!K) return false;
    if (faz === "oyun" && K.faz === "hazir") { if (HT.atlaHazirlik(K)) { kavramKapat(); balonKapat(); Ses.tik(); araclarGuncelle(); return true; } return false; }
    if (faz === "geri") { if (performance.now() - cevapAn < 350) return false; ilerle(); return true; }
    return false;
  }
  function mercekAl() {
    if (faz !== "oyun" || !K || K.mercek || K.mod === "antrenman" || (K.soru && K.soru.rehber)) return;
    let ok = false;
    if (K.ipucuHak > 0) ok = HT.mercekKullan(K);
    else if ((K.mod === "bolum" || K.mod === "sonsuz") && meta.yaz) {   // ek mercek: 2 kristal (günlükte SATILMAZ)
      if (S.kristal >= HT.MERCEK_FIYAT) { ok = HT.mercekKullan(K, true); if (ok) { S.kristal -= HT.MERCEK_FIYAT; kaydet(); } }
      else { const b = $("b-mercek"); if (!azHareket()) { b.classList.remove("titre"); void b.offsetWidth; b.classList.add("titre"); } balonGoster(t("oyun.kristalYok"), 2000); Ses.yanlis(); return; }
    }
    if (!ok) return;
    if (meta.gunIlk) { const g = S.gun[K.gunluk]; if (g && g.b === 0) { g.m = 1; kaydet(); } }
    cubukGuncelle(); hudGuncelle(); araclarGuncelle(); Ses.tik(); balonGoster(t("oyun.mercekAlt"), 1800);
    if (meta.yaz) ic("ol", "ipucu", {});
  }

  // ---------- tur sonu ----------
  function cekFlush() {
    if (!meta || !meta.yaz) return;
    const s = meta.say;
    Object.keys(s).forEach(k => { if (s[k]) ic("ol", k, { miktar: s[k] }); });
    meta.say = saySifir();
  }
  const KART_SIRA = [["oran", 1], ["kanit", 3], ["yanilgi", 5], ["orneklem", 11], ["esik", 41], ["iadesiz", 61]];
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {};
      const en = S.bitti120 ? HT.TOPLAM_BOLUM : S.max - 1;
      for (const [id, esik] of KART_SIRA) if (en >= esik && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }
  function turSayaclari() {
    S.ist.tur++;
    if (K.hata === 0) { S.sayac.hatasiz++; meta.say.hatasiz++; }
    if (K.yuzde === 100) { S.sayac.kusursuz++; meta.say.kusursuz++; }
  }
  function bitir(elle) {
    faz = "sonuc"; zamanlariTemizle(); balonKapat(); sonSonuc = null; ekranDuzeni();
    const sn = Math.round(meta.sure / 1000), tam = K.bitti === "tamam", o = { yeniRekor: false, yeniEnIyi: false, ilkSonuc: null, elle: !!elle };
    if (K.mod === "antrenman") { Ses.kazan(); }
    else if (K.mod === "sonsuz") {
      if (meta.yaz) { S.ist.sonsuzTur++; if (K.puan > S.rekor) { S.rekor = K.puan; o.yeniRekor = true; } S.enSonsuz = Math.max(S.enSonsuz, K.dogruSayisi); S.enSeri = Math.max(S.enSeri, K.enSeri); kaydet(); }
      cekFlush(); if (meta.yaz) ic("ol", "oyun", { miktar: 1 }); ic("yenile");
      Ses.kayip(); titre([80, 50, 80]);
    } else if (K.mod === "gunluk") {
      const g = S.gun[K.gunluk];
      if (meta.gunIlk && g && g.b === 0) {
        while (g.k.length < 8) { g.k += "k"; g.o.push(0); }
        let top = 0; g.o.forEach(x => { top += x; });
        g.y = HT.yuzdeHesapla(top, 8); g.b = 1; g.p = K.puan; g.a = 8;
        if (!meta.gecmis) { HT.ustaEkle(S, g.y); S.kristal = Math.min(1e7, S.kristal + (g.y >= 90 ? 2 : 1)); S.enSeri = Math.max(S.enSeri, K.enSeri); }   // geçmiş gün alıştırma gibidir: ödül ve ustalık yok
        if (!meta.gecmis) turSayaclari(); kaydet();   // ÖNCE oyun kaydı, sonra çekirdek (TEK olay)
        cekFlush();
        ic("ol", "bolumBitti", { no: K.no, yildiz: Math.max(1, HT.yildizHesapla(g.y, g.m, true)), ipucu: g.m, hamle: K.kullanilan, sure: sn, gunluk: K.gunluk });
        ic("yenile");
      } else if (g) o.ilkSonuc = g.y;
      Ses.kazan(); titre(40);
    } else if (tam) {
      const no = K.no;
      if (meta.yaz) {
        const ilk = !S.y[no], eskiY = S.y[no] || 0, eskiYz = S.yz[no];
        S.y[no] = Math.max(eskiY, K.yildiz);
        if (eskiYz == null || K.yuzde > eskiYz) { S.yz[no] = K.yuzde; o.yeniEnIyi = eskiYz != null; }
        if (K.puan > (S.pz[no] || 0)) { S.pz[no] = K.puan; o.yeniRekor = !ilk; }
        if (K.yildiz === 3 && eskiY < 3) S.kristal = Math.min(1e7, S.kristal + 1);
        if (K.altin && !S.ab[no]) { S.ab[no] = 1; S.kristal = Math.min(1e7, S.kristal + 2); }
        if (ilk) HT.ustaEkle(S, K.yuzde);   // ustalık: yalnız bölümün İLK tamamlanışı
        if (no === S.max) S.max = Math.min(HT.TOPLAM_BOLUM, no + 1);
        if (no >= HT.TOPLAM_BOLUM) S.bitti120 = true;
        S.enSeri = Math.max(S.enSeri, K.enSeri);
        turSayaclari(); kaydet();
      }
      cekFlush();
      const e = { no, yildiz: K.yildiz, ipucu: K.ipucu, hamle: K.kullanilan, sure: sn };
      if (meta.misafir) e.misafir = true;
      ic("ol", "bolumBitti", e);
      if (meta.yaz) kartTetik();
      ic("yenile");
      if (K.altin) { Ses.altin(); titre([20, 40, 20, 40, 60]); } else { Ses.kazan(); titre(40); }
    } else {
      if (meta.yaz) { S.enSeri = Math.max(S.enSeri, K.enSeri); kaydet(); }
      cekFlush(); if (meta.yaz) ic("ol", "tekrar", {});
      Ses.kayip(); titre([80, 50, 80]);
    }
    kap.classList.add("gizli");
    sonucPaneli(o);
    // çekirdek pencereleri (bilgi kartı, rozet, sandık) sonuç ekranını ÖRTMESİN: menüye dönülünce (menuAc) bırakılır
  }
  const kareKod = e => (!e.dogru ? "k" : e.oran >= 100 ? "g" : e.oran >= 76 ? "s" : "t");
  function karelerHtml() {
    let pahali = -1, enAz = 100;
    K.kayit.forEach((e, i) => { if (e.oran < enAz) { enAz = e.oran; pahali = i; } });
    return '<div class="kareler" dir="ltr" aria-hidden="true">' + K.kayit.slice(-16).map((e, i0) => {
      const i = K.kayit.length > 16 ? i0 + K.kayit.length - 16 : i0, k = kareKod(e);
      return '<i class="kr k-' + k + (i === pahali ? " nabiz" : "") + '">' + (k === "k" ? "✗" : k === "g" ? "✓" : "+" + Math.max(1, e.g || (k === "s" ? 1 : 3))) + (e.tuzak ? '<b class="tz">⚠</b>' : "") + "</i>";
    }).join("") + "</div>";
  }
  function sonucPaneli(o) {
    const tam = K.bitti === "tamam", satirlar = [], no = K.no;
    // "Etiket: değer" biçimli sözlük satırını etiket ve değere ayırır (ayraç ':' ya da '：', yüzde işareti dile göre ön/arka)
    const bol = (k, n) => { const ham = t(k, { n }), im = t(k, { n: "@@" }), i = im.indexOf("@@"); const et = (i > 0 ? im.slice(0, i) : "").replace(/[\s:：%]+$/, ""); return et ? [et, ham.slice(et.length).replace(/^[\s:：]+/, "")] : [ham, ""]; };
    const sat = (a, v) => "<li><span>" + esc(a) + "</span><b>" + esc(v) + "</b></li>";
    const dg = (a, ad, ikinci) => '<button class="dugme' + (ikinci ? " ikinci" : "") + '" data-a="' + a + '" type="button">' + "<span>" + esc(ad).replace("▶", '<span class="ok-i" aria-hidden="true">▶</span>') + "</span></button>";
    let baslik, ust = "", bt = "", odak = ".dugme";
    const yildizlar = n => '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + n + "/3") + '">' + [0, 1, 2].map(i => '<i class="' + (i < n ? "ac" : "") + '">★</i>').join("") + "</div>";
    const ozet = HT.ozetle(K), yuzde = (K.mod === "bolum" && !tam) || K.mod === "sonsuz" || K.mod === "antrenman" ? ozet.yuzde : K.yuzde;
    if (K.mod === "antrenman") {
      baslik = t("sonuc.antBitti");
      satirlar.push(sat(t("sonuc.dogru"), K.dogruSayisi + "/" + K.kayit.length), sat(t("sonuc.bilye"), K.kullanilan + " / " + K.idealToplam));
      bt = dg("tekrarTur", t("sonuc.yenidenOyna")); odak = '[data-a="tekrarTur"]';
    } else if (K.mod === "sonsuz") {
      baslik = t("sonuc.sonsuzBitti");
      satirlar.push(sat(t("sonuc.dogru"), K.dogruSayisi), sat(t("sonuc.puan"), K.puan), sat(t("sonuc.seriEn"), K.enSeri), sat(t("sonuc.bilye"), K.kullanilan + " / " + K.idealToplam));
      if (S.rekor) ust += '<p class="alt">' + esc(t("menu.rekor", { n: S.rekor })) + "</p>";
      bt = dg("tekrarTur", t("sonuc.yenidenOyna")); odak = '[data-a="tekrarTur"]';
    } else if (K.mod === "gunluk") {
      baslik = t("sonuc.gunTamam");
      const g = S.gun[K.gunluk];
      ust = yildizlar(Math.max(1, K.yildiz));
      if (meta.alistirma || !meta.gunIlk) ust += '<p class="alt alis">' + esc(t("sonuc.alistirma", { n: o.ilkSonuc != null ? o.ilkSonuc : (g ? g.y : 0) })) + "</p>";
      satirlar.push(sat(t("sonuc.puan"), K.puan), sat(t("sonuc.hata"), K.hata), sat(t("sonuc.seriEn"), K.enSeri));
      if (K.idealToplam) satirlar.push(sat(t("sonuc.bilye"), K.kullanilan + " / " + K.idealToplam));
      if (g && g.b === 1) { bt += dg("gunPaylas", "📤 " + t("sonuc.paylas"), meta.alistirma); }
      bt += dg("tekrarTur", "🎯 " + (meta.alistirma ? t("sonuc.yenidenOyna") : t("menu.alistirma")), !meta.alistirma);
      odak = meta.alistirma ? '[data-a="tekrarTur"]' : '[data-a="gunPaylas"]';
    } else if (tam) {
      baslik = t("sonuc.bolumTamam");
      ust = yildizlar(K.yildiz) + (K.altin ? '<div class="rekor altin">🚩 ' + esc(t("sonuc.altin")) + "</div>" : "");
      satirlar.push(sat(t("sonuc.puan"), K.puan), sat(t("sonuc.seriEn"), K.enSeri), sat(t("sonuc.bilye"), K.kullanilan + " / " + K.idealToplam));
      if (!meta.misafir && S.pz[no]) { const b = bol("sonuc.enPuan", S.pz[no]); satirlar.push(sat(b[0], b[1])); }
      if (!meta.misafir && S.yz[no] != null) { const b = bol("sonuc.enIyi", S.yz[no]); satirlar.push(sat(b[0], b[1])); }
      const ileri = !meta.misafir && no < HT.TOPLAM_BOLUM, iyi = K.yildiz === 3 || o.yeniEnIyi;
      if (ileri) bt += dg("sonraki", t("sonuc.sonraki") + " ▶", !iyi);
      bt += dg("tekrarTur", "↻ " + t("sonuc.tekrar"), ileri && iyi);
      odak = iyi ? (ileri ? '[data-a="sonraki"]' : '[data-a="menuyeDon"]') : '[data-a="tekrarTur"]';
    } else {
      baslik = t("sonuc.bolumBitmedi");
      satirlar.push(sat(t("sonuc.puan"), K.puan), sat(t("sonuc.dogru"), K.dogruSayisi + "/" + K.kayit.length), sat(t("sonuc.seriEn"), K.enSeri));
      bt = dg("tekrarTur", "↻ " + t("sonuc.tekrar")); odak = '[data-a="tekrarTur"]';
    }
    let kaldi = "";
    if (tam && K.mod !== "antrenman") {
      if (K.yuzde >= 85 && K.yuzde <= 89) kaldi = t("sonuc.kaldi3", { n: 90 - K.yuzde }); else if (K.yuzde >= 65 && K.yuzde <= 69) kaldi = t("sonuc.kaldi2", { n: 70 - K.yuzde });
    }
    let hedef = "";
    if (K.mod === "bolum" && !meta.misafir && !kaldi) {
      const eski = S.yz[no], h = eski != null && eski > K.yuzde ? eski : (K.yuzde < 70 ? 70 : K.yuzde < 90 ? 90 : 0);
      if (h > K.yuzde && (!tam || K.yildiz < 3)) hedef = t("sonuc.hedef", { n: h });
    }
    if (hedef) kaldi = hedef;
    const rz = (o.yeniRekor ? '<div class="rekor">' + esc(t("sonuc.yeniRekor")) + "</div>" : "") + (o.yeniEnIyi ? '<div class="rekor">' + esc(t("sonuc.yeniEnIyi")) + "</div>" : "");
    const p = panel("<h2>" + esc(baslik) + "</h2>" + ust + rz +
      (K.kayit.length ? '<div class="ideal-yuzde">' + esc(t("sonuc.ideal", { n: yuzde })) + "</div>" : "") + (kaldi ? '<p class="kaldi">' + esc(kaldi) + "</p>" : "") +
      (K.kayit.length ? karelerHtml() : "") + (K.kayit.some(e => e.tuzak) ? '<p class="alt tzlej">⚠ ' + esc(t("oyun.tuzak")) + "</p>" : "") + '<ul class="liste">' + satirlar.join("") + "</ul>" + bt + dg("menuyeDon", t("sonuc.menu"), true), odak);
    if (K.altin && tam && K.mod === "bolum" && !azHareket()) { try { const C = CK(); if (C && C.parcacik) C.parcacik(p, { adet: 24 }); } catch (e) {} }
  }

  // ---------- duraklat (bedelli: çekim fazında bir bilyeye mal olur; panel alanı tamamen örter) ----------
  function duraklat() {
    if (faz !== "oyun" || !K) return;
    faz = "dur"; oncekiMs = null; Ses.askiya(); balonKapat(); ekranDuzeni();
    const bedelli = K.mod !== "antrenman" && !(K.soru && K.soru.rehber) && K.faz === "cekim";
    panel("<h2>" + esc(t("duraklat.baslik")) + "</h2>" +
      (bedelli ? '<p class="alt uyari">' + esc(t("duraklat.bedel")) + "</p>" : "") + (meta.gunIlk ? '<p class="alt uyari">' + esc(t("duraklat.gunUyari")) + "</p>" : "") +
      '<button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + "</button>" +
      (meta.gunIlk ? "" : '<button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + "</button>") +
      (K.mod === "antrenman" ? '<button class="dugme ikinci" data-a="antBitir" type="button">' + esc(t("duraklat.bitir")) + "</button>" : "") +
      '<button class="dugme ikinci" data-a="turMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() {
    if (faz !== "dur") return;
    panelKapat(); faz = "oyun"; ekranDuzeni(); Ses.baslat(); oncekiMs = null;
    if (HT.duraklatCezasi(K)) {   // sıradaki bilye ≤ 800 ms sonra çıkar; o bilye sayılana dek karar kilitli
      hazirBekle = true; kap.classList.add("kilitli"); mesajYaz(t("oyun.devamSay"), "hazirsay"); mesaj.dataset.tur = "hazirsay"; Ses.hazir();
    }
  }
  function turdanCik() { cekFlush(); ic("bekle", false); zamanlariTemizle(); K = null; sonSonuc = null; menuAc(); }
  function yenidenBaslat() {
    if (!meta || meta.gunIlk) return false;   // günlüğün ilk denemesinde baştan başlamak yok
    cekFlush(); basla(meta.ayar); return true;
  }

  // ---------- giriş ----------
  function altKur() {
    katman.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "sonsuz") basla({ mod: "sonsuz" });
      else if (a === "antrenman") basla({ mod: "antrenman" });
      else if (a === "nasil") { if (window.HTOG) HTOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.HTOG) HTOG.demo(() => menuAc()); }
      else if (a === "ayar") { temaBekleyen = null; ayarPaneli(); }
      else if (a === "menuyeDon") { temaBekleyen = null; clearTimeout(temaZ); menuAc(); }
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "onay") { S.ay.onay = S.ay.onay ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "sakin") { S.ay.sakin = S.ay.sakin ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "tema") temaSec(b.dataset.v);
      else if (a === "dilSec") { if (HTDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "devamEt") devamEt();
      else if (a === "yeniden") yenidenBaslat();
      else if (a === "antBitir") { panelKapat(); bitir(true); }
      else if (a === "turMenu") turdanCik();
      else if (a === "sonraki") bolumAc(K.no + 1, {});
      else if (a === "tekrarTur") { if (meta.ayar.mod === "gunluk") basla(Object.assign({}, meta.ayar, { alistirma: true, devam: null })); else basla(meta.ayar); }
      else if (a === "gunPaylas") { const C = CK(); ic("paylas", (K && K.gunluk) || (C && C.bugun())); }
      else if (a === "gunAlistirma") { const C = CK(); try { gunlukBaslat(C.gunlukBilgi(C.bugun())); } catch (x) {} }
    });
    // aday torba: pointerdown = karar (tek dokunuş). Çoklu dokunuşta yalnız ilk işaretçi.
    torbalar.addEventListener("pointerdown", e => {
      const b = e.target.closest(".torba"); if (!b) return;
      if (e.isPrimary === false) return;
      e.preventDefault(); audio(); document.body.classList.remove("klavye");
      if (atlaPid != null && e.pointerId === atlaPid) return;   // atlama üreten işaretçi kalkmadan karar üretemez
      torbaBas(+b.dataset.i);
    });
    torbalar.addEventListener("click", e => {   // klavye / ekran okuyucu (fare ve dokunma pointerdown ile işlendi)
      const b = e.target.closest(".torba"); if (!b || e.detail !== 0) return; audio(); torbaBas(+b.dataset.i);
    });
    // atlama bölgeleri: #b-atla, şerit, geri bildirim satırı (torba ve gizli torba bölgesi ASLA atlatmaz)
    const atlaIsaret = e => { if (e.isPrimary === false) return; audio(); if (atla()) { atlaPid = e.pointerId; e.preventDefault(); } };
    $("b-atla").addEventListener("pointerdown", atlaIsaret);
    $("b-atla").addEventListener("click", e => { if (e.detail === 0) { audio(); atla(); } });
    $("serit-kap").addEventListener("pointerdown", atlaIsaret);
    mesaj.addEventListener("pointerdown", atlaIsaret);
    const pidBirak = e => { if (e.pointerId === atlaPid) atlaPid = null; };
    document.addEventListener("pointerup", pidBirak, true); document.addEventListener("pointercancel", pidBirak, true);
    geriEl.addEventListener("click", e => { if (e.target.closest("[data-a=devam]")) { if (e.detail > 0 && performance.now() - cevapAn < 450) return; audio(); ilerle(true); } });   // hayalet tıklama "Devam"ı atlatmasın
    geriEl.addEventListener("pointerdown", e => { clearTimeout(fbZ); atlaPid = e.pointerId; });
    $("b-mercek").addEventListener("click", () => { audio(); mercekAl(); });
    $("b-onay").addEventListener("click", () => { audio(); onayBas(); });
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (panelAcik()) {
        if (k === "Tab") odakTuzagi(e);
        else if ((k === "r" || k === "R") && !e.repeat && (faz === "sonuc" || faz === "dur") && katman.querySelector('[data-a="tekrarTur"], [data-a="yeniden"]')) { audio(); if (faz === "sonuc") katman.querySelector('[data-a="tekrarTur"]').click(); else yenidenBaslat(); e.preventDefault(); }
        return;
      }
      if (faz === "oyun") {
        document.body.classList.add("klavye");
        const l = [...torbalar.querySelectorAll(".torba")];
        if (k >= "1" && k <= "4") { if (!e.repeat) { audio(); torbaBas(+k - 1); } e.preventDefault(); }
        else if (k === "h" || k === "H") { if (!e.repeat) { audio(); mercekAl(); } }
        else if (k === "p" || k === "P" || k === "Escape") duraklat();
        else if (k === "ArrowRight" || k === "ArrowLeft") {
          if (!l.length) return;
          let i = l.indexOf(document.activeElement); i = i < 0 ? 0 : (i + (k === "ArrowRight" ? 1 : l.length - 1)) % l.length; l[i].focus(); e.preventDefault();
        } else if (k === " " || k === "Enter") {
          if (e.repeat) { e.preventDefault(); return; }
          const od = l.indexOf(document.activeElement);
          if (K.faz === "hazir" && k === " ") { audio(); atla(); e.preventDefault(); }
          else if (od >= 0) { audio(); torbaBas(od); e.preventDefault(); }
        }
      } else if (faz === "geri") {
        if ((k === "n" || k === "N" || k === "Enter" || k === " ") && !e.repeat) { audio(); ilerle(); e.preventDefault(); }
      }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape" && (faz === "menu" ? !!katman.querySelector('[data-a="menuyeDon"]') : faz === "dur")) { if (faz === "dur") devamEt(); else menuAc(); e.stopPropagation(); e.preventDefault(); }
    });
    document.addEventListener("pointerdown", () => { document.body.classList.remove("klavye"); if (!balonYapiskan && !ipucuEl.classList.contains("gizli")) balonKapat(); }, true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun") duraklat(); Ses.askiya(); } else oncekiMs = null; });
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }
  function HTOGdur() { try { if (window.HTOG && HTOG.dur) HTOG.dur(); } catch (e) {} }

  // ---------- çekirdek giriş noktaları ----------
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > HT.TOPLAM_BOLUM) return;
    ic("kapat"); audio();
    if (n > S.max) { if (o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true }); else basla({ mod: "bolum", no: Math.min(S.max, HT.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n });
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    const anahtar = String(b.anahtar), temel = { mod: "gunluk", no: b.no, gunTohum: b.tohum >>> 0, gunluk: anahtar, gecmis: !!b.gecmis };
    const g = Object.prototype.hasOwnProperty.call(S.gun, anahtar) ? S.gun[anahtar] : null;
    if (!g) {
      let cs = null; try { const C = CK(); cs = C && C.gunlukSonuc ? C.gunlukSonuc(anahtar) : null; } catch (e) {}
      if (cs) { basla(Object.assign(temel, { alistirma: true })); return; }   // çekirdekte sonuç var (ana kayıt sıfırlanmış): alıştırma sayılır
      if (!HT.gunEkle(S, anahtar)) return;
      kaydet(); basla(temel); return;
    }
    g.d = Math.min(999, g.d + 1);
    if (g.b === 1) { kaydet(); basla(Object.assign(temel, { alistirma: true })); return; }
    if (g.a > g.k.length && g.k.length < 8) { g.k += "k"; g.o.push(0); }   // bilyesi çıkmış ama kararı yazılmamış soru yanar
    kaydet();
    basla(Object.assign(temel, { devam: { o: g.o.slice(), k: g.k, p: g.p, m: g.m } }));
  }
  function boot() {
    HTDil.baslat(); temaUygula(); guncelleMetinler(); ekranDuzeni();
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    if (!linkli && !S.gorulen.ogr) { basla({ mod: "bolum", no: 1, rehber: true }); return; }   // ilk açılış: panel yok, rehberli ilk soru
    menuAc();
  }

  altKur();
  temaUygula();
  raf = requestAnimationFrame(dongu);
  const HTIC = {
    S: () => S, kaydet, t, esc, dil: () => HTDil.kod(), basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz, torbaAd,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { if (!S.gorulen.ogr) { S.gorulen.ogr = 1; kaydet(); } },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); ekranDuzeni(); if (b) { kap.classList.add("gizli"); ic("bekle", true); } else ic("bekle", false); }
  };
  // test kancası yayında AÇIK DEĞİLDİR: yalnız ?test=1 ile bağlanır
  let testMi = false; try { testMi = new URLSearchParams(location.search).get("test") === "1"; } catch (e) {}
  if (testMi) HTIC._test = {
    K: () => K,
    durum: () => ({ faz, mod: K && K.mod, n: K && K.n, cekilen: K && K.cekilen, can: K && K.can, puan: K && K.puan, seri: K && K.seri, bitti: K && K.bitti, ic: K && K.faz }),
    gizli: () => (K && K.soru ? K.soru.gizli : -1),
    yanlis: () => (K && K.soru ? (K.soru.gizli + 1) % K.soru.T : -1),
    nIdeal: () => (K && K.soru ? K.soru.nIdeal : -1),
    saat: b => { saatAcik = !!b; oncekiMs = null; },
    ilerlet: ms => { let k = Math.max(0, Math.floor(ms)); while (k > 0 && faz === "oyun") { const d = Math.min(HT.DT_UST, k); adim(d); k -= d; } }
  };
  window.HTIC = HTIC;
})();
